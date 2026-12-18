import test from "node:test";
import assert from "node:assert/strict";

// Contract-level tests for the server-side price catalogue.
// Keep this catalogue in sync with worker/unified-checkout.js.
const WEBSITE = { basic:39900, five_page:119900, ten_page:249900, ecommerce:299900, redesign:29900 };
function total(cart = {}) {
  const website = cart.websitePackage ? WEBSITE[cart.websitePackage] : 0;
  if (cart.websitePackage && website === undefined) throw new Error("Invalid website package");
  return {
    oneTime: website,
    monthly: 59900 + (website ? 4900 : 0) + (cart.adsManagement === true ? 9900 : 0)
  };
}
test("Growth Support is always mandatory", () => {
  assert.deepEqual(total({}), { oneTime: 0, monthly: 59900 });
});
test("Ads is optional", () => {
  assert.equal(total({ adsManagement: true }).monthly, 69800);
});
test("Website adds one-time package and mandatory hosting", () => {
  assert.deepEqual(total({ websitePackage: "five_page" }), { oneTime: 119900, monthly: 64800 });
});
test("Website plus ads keeps one recurring total", () => {
  assert.deepEqual(total({ websitePackage: "five_page", adsManagement: true }), { oneTime: 119900, monthly: 74700 });
});
test("Unknown website package is rejected", () => {
  assert.throws(() => total({ websitePackage: "free_forever" }), /Invalid website package/);
});
