import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { routes, homeFaqs, SITE, pageUrl } from "../src/seo/routes.js";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("every SEO route is listed in the sitemap, and the sitemap only lists real pages", () => {
  const xml = read("public/sitemap.xml");
  const listed = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  for (const r of routes) assert.ok(listed.includes(pageUrl(r)), `sitemap is missing ${r.path}`);
  const known = new Set(routes.map((r) => pageUrl(r)));
  for (const u of listed) {
    if (u.includes("/insights/")) continue; // articles are published from the admin area
    assert.ok(known.has(u), `sitemap lists ${u}, which has no SEO entry`);
  }
});

test("titles and descriptions are present and a sensible length", () => {
  for (const r of routes) {
    assert.ok(r.title && r.title.length <= 80, `title too long or missing: ${r.path}`);
    assert.ok(r.description && r.description.length >= 40 && r.description.length <= 200, `description length: ${r.path} (${r.description?.length})`);
    assert.ok(r.h1 && r.summary, `missing heading or summary: ${r.path}`);
  }
  assert.equal(new Set(routes.map((r) => r.title)).size, routes.length, "titles must be unique");
});

test("home FAQ markup matches the answers shown on the page", () => {
  const src = read("src/components/redesign/RedesignHome.jsx");
  for (const [q, a] of homeFaqs) {
    assert.ok(src.includes(q), `question not on the page: ${q}`);
    assert.ok(src.includes(a.slice(0, 45)), `answer text differs from the page: ${q}`);
  }
});

test("robots.txt points to the sitemap and keeps private pages out", () => {
  const robots = read("public/robots.txt");
  assert.match(robots, /Sitemap: https:\/\/biz3xglobal\.com\/sitemap\.xml/);
  assert.match(robots, /Disallow: \/insights\/manage/);
  assert.match(robots, /User-agent: OAI-SearchBot/);
  assert.match(robots, /User-agent: Claude-SearchBot/);
  assert.match(robots, /User-agent: PerplexityBot/);
});

test("llms.txt links every industry and service page", () => {
  const txt = read("public/llms.txt");
  for (const r of routes.filter((x) => x.type === "service" || x.type === "industry")) assert.ok(txt.includes(`${SITE}${r.path}`), `llms.txt is missing ${r.path}`);
  assert.ok(txt.includes(`${SITE}/pricing`));
});

test("pricing facts in the SEO text match the pricing component", () => {
  const src = read("src/components/PricingSection.jsx");
  for (const f of ["price: 399", "price: 599", '"$1,199"', '"$2,499"', '"From $2,999"', '"From $599"', "$49/month"]) assert.ok(src.includes(f), `pricing component lost ${f}`);
  const pricing = routes.find((r) => r.path === "/pricing");
  for (const f of ["$399", "$599", "$1,199", "$2,499", "$2,999", "$599", "$49"]) assert.ok(pricing.points.join(" ").includes(f), `SEO pricing text missing ${f}`);
});

test("web development page: prices and FAQs match the pricing source and the page component", async () => {
  const fs = await import("node:fs");
  const pricing = fs.readFileSync(new URL("../src/components/PricingSection.jsx", import.meta.url), "utf8");
  const page = fs.readFileSync(new URL("../src/components/redesign/WebDevelopmentPage.jsx", import.meta.url), "utf8");
  const { routes } = await import("../src/seo/routes.js");
  const r = routes.find((x) => x.path === "/web-development");
  assert.ok(r, "route exists");
  for (const price of ["$399", "$1,199", "$2,499", "From $2,999", "From $599"]) assert.ok(pricing.includes(`"${price}"`), `pricing has ${price}`);
  for (const [q] of r.faqs) assert.ok(page.includes(q), `component has FAQ: ${q}`);
  assert.ok(!/guarantee(d)? (rank|result|lead|sales)/i.test(r.summary + r.points.join(" ")) || /does not guarantee/i.test(r.points.join(" ")));
});

test("search engines are only ever pointed at the live domain", () => {
  assert.equal(SITE, "https://biz3xglobal.com");
  for (const f of ["index.html", "public/sitemap.xml", "public/robots.txt", "public/llms.txt", "src/seo/routes.js", "src/components/ServiceDetail.jsx", "src/components/InsightsBlog.jsx", "src/components/RestaurantOperations.jsx", "src/components/LiquorStoreOperations.jsx"]) {
    assert.ok(!read(f).includes("biz3x.pages.dev"), `${f} still points at the old address`);
  }
  for (const r of routes) assert.match(pageUrl(r), /\/$/, `${r.path} should use the trailing-slash address`);
});

test("website prices quoted in SEO text match the pricing page", () => {
  const text = JSON.stringify(routes);
  assert.ok(!text.includes("$299 ") && !/from \$299\b/.test(text), "old redesign price is still quoted");
  const guide = routes.find((r) => r.path === "/web-design-2027");
  const src = read("src/components/PricingSection.jsx");
  for (const price of guide.faqs[1][1].match(/\$[\d,]*\d/g)) assert.ok(src.includes(price), `pricing page does not list ${price}`);
});

test("every website type on the web development page has a published price", () => {
  const pricing = read("src/components/PricingSection.jsx");
  const page = read("src/components/redesign/WebDevelopmentPage.jsx");
  const kinds = page.slice(page.indexOf("const kinds = ["), page.indexOf("];", page.indexOf("const kinds = [")));
  const labels = [...kinds.matchAll(/, "([^"]+)"\],\n/g)].map((m) => m[1]);
  assert.equal(labels.length, 4);
  for (const l of labels) assert.ok(pricing.includes(`["${l}"`), `no price listed for ${l}`);
});
