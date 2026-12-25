// Runs after `vite build`. The site is a single-page app, so without this every URL would serve the same
// empty shell. This writes a real HTML file for each public page (title, description, canonical, social tags,
// structured data and readable page content) so search engines and AI crawlers see the right content straight away.
// React replaces the fallback content as soon as the page loads, so visitors see no difference.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { routes, SITE, ORG_ID, EMAIL, pageUrl, urlFor } from "../src/seo/routes.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const template = readFileSync(join(dist, "index.html"), "utf8");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const url = urlFor;

// FAQ content for /faqs is read from the app source so the markup always matches what visitors see.
function appFaqs() {
  try {
    const src = readFileSync(join(root, "src/App.jsx"), "utf8");
    const start = src.indexOf("const faqs = [");
    const end = src.indexOf("\n];", start);
    const list = JSON.parse(src.slice(start + "const faqs = ".length, end + 2));
    return list.filter((f) => f.q && f.a).map((f) => [f.q, f.a]);
  } catch { return []; }
}

const trail = (r) => {
  const items = [["Home", "/"]];
  if (r.type === "service") items.push(["Services", "/#services"]);
  if (r.type === "industry") items.push(["Industries", "/#bundle"]);
  if (r.path !== "/") items.push([r.name || r.h1, r.path]);
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, p], i) => ({ "@type": "ListItem", position: i + 1, name, item: url(p) })),
  };
};

function graphFor(r, faqs) {
  const page = {
    "@type": r.path === "/about/" ? "AboutPage" : r.path === "/faqs" ? "FAQPage" : "WebPage",
    "@id": `${pageUrl(r)}#webpage`, url: pageUrl(r), name: r.title, description: r.description,
    isPartOf: { "@id": `${SITE}/#website` }, about: { "@id": ORG_ID }, inLanguage: "en",
  };
  const g = [page];
  if (r.path !== "/") g.push(trail(r));
  if (r.type === "service") g.push({ "@type": "Service", name: r.name, description: r.description, url: url(r.path), provider: { "@id": ORG_ID }, serviceType: r.name, areaServed: ["United States", "United Kingdom"] });
  if (r.type === "offer") g.push({ "@type": "Service", name: "Biz3X Business Launch", serviceType: "Business landing page design and hosting", description: r.description, url: pageUrl(r), provider: { "@id": ORG_ID }, areaServed: "Worldwide", offers: { "@type": "Offer", price: "99.00", priceCurrency: "USD", url: pageUrl(r), description: "One-time $99 setup fee. Hosting subscription of $49 per month billed through PayPal." } });
  if (r.type === "guide") g.push({ "@type": "Article", headline: r.h1, description: r.description, datePublished: r.published, dateModified: r.published, image: `${SITE}/og-image.png`, author: { "@id": ORG_ID }, publisher: { "@id": ORG_ID }, mainEntityOfPage: { "@id": `${pageUrl(r)}#webpage` } });
  if (r.type === "industry") g.push({ "@type": "Service", name: `Business support for ${r.name.toLowerCase()}`, description: r.description, url: url(r.path), provider: { "@id": ORG_ID }, areaServed: ["United States", "United Kingdom"] });
  if (faqs.length) {
    const fq = { "@type": "FAQPage", mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
    if (page["@type"] === "FAQPage") page.mainEntity = fq.mainEntity; else g.push(fq);
  }
  return g;
}

// Longer page copy, written as real headings and lists.
const sectionHtml = (s) => `<h2>${esc(s.h)}</h2>${s.p ? `<p>${esc(s.p)}</p>` : ""}<ul>${s.items.map(([t, x, href]) => `<li>${t ? `<strong>${href ? `<a href="${href}">${esc(t)}</a>` : esc(t)}</strong>: ` : ""}${esc(x)}</li>`).join("")}</ul>`;
const sectionText = (s) => `\n### ${s.h}\n${s.p ? `${s.p}\n` : ""}${s.items.map(([t, x]) => `- ${t ? `${t}: ` : ""}${x}`).join("\n")}\n`;

function fallback(r, faqs) {
  const links = (list) => list.map(([t, p]) => `<li><a href="${p}">${esc(t)}</a></li>`).join("");
  const services = routes.filter((x) => x.type === "service").map((x) => [x.name, x.path]);
  const industries = routes.filter((x) => x.type === "industry").map((x) => [x.name, x.path]);
  return `<div id="root"><div style="max-width:880px;margin:0 auto;padding:32px 20px;font-family:Inter,Arial,sans-serif;color:#0B1D3A;line-height:1.6">` +
    `<header><a href="/" style="font-weight:700;font-size:22px;color:#0B1D3A;text-decoration:none">Biz3X</a><nav aria-label="Main"><ul style="display:flex;flex-wrap:wrap;gap:16px;list-style:none;padding:0"><li><a href="/#services">Services</a></li><li><a href="/pricing">Pricing</a></li><li><a href="/web-development">Website design</a></li><li><a href="/web-design-2027">Web design 2027</a></li><li><a href="/insights">Insights</a></li><li><a href="/about/">About</a></li><li><a href="/faqs">FAQs</a></li></ul></nav></header>` +
    `<main><h1>${esc(r.h1)}</h1><p>${esc(r.summary)}</p>` +
    (r.points ? `<ul>${r.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>` : "") +
    (r.sections || []).map(sectionHtml).join("") +
    (faqs.length ? `<h2>Frequently asked questions</h2>${faqs.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join("")}` : "") +
    `<h2>Services</h2><ul>${links(services)}</ul><h2>Industries we support</h2><ul>${links(industries)}</ul>` +
    `<p><a href="/#contact">Schedule a consultation</a> or email <a href="mailto:${EMAIL}">${EMAIL}</a>.</p></main>` +
    `<footer><p>Biz3X. Simplify. Strengthen. Scale. Remote support for small businesses in the US and the UK.</p></footer></div></div>`;
}

function build(r) {
  const faqs = r.faqsFromApp ? appFaqs() : (r.faqs || []);
  let html = template;
  const set = (re, val) => { html = html.replace(re, val); };
  set(/<title>[\s\S]*?<\/title>/, `<title>${esc(r.title)}</title>`);
  set(/<meta name="description" content="[^"]*"\s*\/>/, `<meta name="description" content="${esc(r.description)}" />`);
  set(/<link rel="canonical" href="[^"]*"\s*\/>/, `<link rel="canonical" href="${pageUrl(r)}" />`);
  set(/<meta property="og:title" content="[^"]*"\s*\/>/, `<meta property="og:title" content="${esc(r.title)}" />`);
  set(/<meta property="og:description" content="[^"]*"\s*\/>/, `<meta property="og:description" content="${esc(r.description)}" />`);
  set(/<meta property="og:url" content="[^"]*"\s*\/>/, `<meta property="og:url" content="${pageUrl(r)}" />`);
  set(/<meta name="twitter:title" content="[^"]*"\s*\/>/, `<meta name="twitter:title" content="${esc(r.title)}" />`);
  set(/<meta name="twitter:description" content="[^"]*"\s*\/>/, `<meta name="twitter:description" content="${esc(r.description)}" />`);
  // Keep the site-wide Organization and WebSite data, replace the page node with this page's own.
  set(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/, (_m, body) => {
    const data = JSON.parse(body);
    const keep = data["@graph"].filter((n) => n["@type"] !== "WebPage");
    return `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": [...keep, ...graphFor(r, faqs)] })}</script>`;
  });
  set(/<div id="root">.*<\/div>/, () => fallback(r, faqs));
  return html;
}

let n = 0;
for (const r of routes) {
  const dir = r.path === "/" ? dist : join(dist, r.path.replace(/^\/|\/$/g, ""));
  if (r.path !== "/") mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), build(r));
  n += 1;
}

// llms-full.txt: the same readable content for every page in one file, for AI assistants.
const parts = [`# Biz3X: full site content\n\n> Biz3X is a remote business operations and digital growth partner for small businesses in the US and the UK. Contact: ${EMAIL}\n`];
for (const r of routes) {
  const faqs = r.faqsFromApp ? appFaqs() : (r.faqs || []);
  parts.push(`\n## ${r.h1}\nURL: ${pageUrl(r)}\n\n${r.summary}\n` + (r.points ? "\n" + r.points.map((p) => `- ${p}`).join("\n") + "\n" : "") + (r.sections || []).map(sectionText).join("") + (faqs.length ? "\n" + faqs.map(([q, a]) => `Q: ${q}\nA: ${a}`).join("\n\n") + "\n" : ""));
}
writeFileSync(join(dist, "llms-full.txt"), parts.join(""));
console.log(`SEO: wrote ${n} static pages and llms-full.txt (${appFaqs().length} FAQs read from the app)`);
