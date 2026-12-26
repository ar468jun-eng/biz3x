import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { foundingOffer, isFoundingOfferLive } from "../src/data/foundingOffer.js";

test("the Founding 25 offer runs through January 2, 2027 (US Pacific) and then stops", () => {
  assert.equal(isFoundingOfferLive(new Date("2026-12-26T00:00:00Z")), true);
  assert.equal(isFoundingOfferLive(new Date("2027-01-02T23:59:59-08:00")), true);
  assert.equal(isFoundingOfferLive(new Date("2027-01-03T00:00:00-08:00")), false);
});

test("the offer's regular price and hosting match the published prices", () => {
  const src = readFileSync(new URL("../src/components/PricingSection.jsx", import.meta.url), "utf8");
  assert.ok(src.includes(`["Landing Page", "${foundingOffer.regularPrice}"]`));
  assert.ok(src.includes(`Website hosting at ${foundingOffer.hosting}`));
});

test("every page that sells the $99 offer stops at the same time, and none claims there is no limit", () => {
  const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
  assert.ok(read("public/web/index.html").includes(`Date.parse('${foundingOffer.endsAt}')`));
  for (const f of ["src/components/BusinessLaunchPage.jsx", "src/components/ConversionKit.jsx"]) assert.ok(read(f).includes("isFoundingOfferLive()"), f);
  for (const f of ["src/components/BusinessLaunchPage.jsx", "src/seo/routes.js"]) assert.ok(!read(f).includes("No artificial customer limit"), f);
});
