import React, { useMemo, useState } from "react";

/**
 * Reusable Biz3X demo-site cart.
 * Payment is intentionally disabled until the matching server-side unified
 * checkout endpoints are implemented and tested. Never calculate chargeable
 * amounts as the source of truth in the browser.
 */
const WEBSITE_OPTIONS = [
  { id: "basic", name: "Basic one-page website", price: 399 },
  { id: "five_page", name: "5-page website", price: 1199 },
  { id: "ten_page", name: "10-page website", price: 2499 },
  { id: "ecommerce", name: "E-commerce website", price: 2999 },
  { id: "redesign", name: "Website redesign", price: 499 },
];

const USD = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

export default function Biz3XDemoCheckout({
  apiBase = "https://biz3x-checkout.ar468jun.workers.dev",
  demoId = "makebybrittany",
  onCheckout,
}) {
  const [website, setWebsite] = useState("");
  const [ads, setAds] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const totals = useMemo(() => {
    const selectedWebsite = WEBSITE_OPTIONS.find((item) => item.id === website);
    const oneTime = selectedWebsite?.price || 0;
    const monthly = 599 + 49 * Boolean(selectedWebsite) + 99 * Number(ads);
    return { selectedWebsite, oneTime, monthly };
  }, [website, ads]);

  async function beginCheckout() {
    setBusy(true);
    setMessage("");
    try {
      const cart = {
        websitePackage: website || null,
        growthSupport: true,
        hosting: Boolean(website),
        adsManagement: ads,
        currency: "USD",
      };

      // Allow a host demo to override checkout (for example, automated tests).
      if (onCheckout) {
        await onCheckout(cart);
        return;
      }

      const response = await fetch(`${apiBase}/api/demo-checkout/create`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ demoId, cart }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result?.error || "PayPal Sandbox checkout could not be created.");
      }
      if (!result.approvalUrl || result.environment !== "sandbox") {
        throw new Error("PayPal did not return a valid Sandbox approval link.");
      }

      // PayPal hosts the secure approval experience. No card details touch this site.
      window.location.assign(result.approvalUrl);
    } catch (error) {
      setMessage(error?.message || "Checkout could not be started.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="biz3x-demo-checkout" aria-labelledby="biz3x-checkout-title">
      <style>{`
        .biz3x-demo-checkout{max-width:760px;margin:2rem auto;padding:clamp(1rem,3vw,2rem);border:1px solid #303030;border-radius:18px;background:#101010;color:#f5f5f5;font:inherit}
        .biz3x-demo-checkout h2{font-size:clamp(1.5rem,4vw,2rem);margin:0 0 .4rem}
        .biz3x-demo-checkout p{color:#b7b7b7}
        .biz3x-demo-checkout .b3x-option{display:flex;gap:1rem;align-items:center;justify-content:space-between;padding:1rem 0;border-bottom:1px solid #303030}
        .biz3x-demo-checkout label{display:flex;gap:.7rem;align-items:center;cursor:pointer}
        .biz3x-demo-checkout input{accent-color:#fff;width:18px;height:18px}
        .biz3x-demo-checkout .b3x-price{font-variant-numeric:tabular-nums;white-space:nowrap}
        .biz3x-demo-checkout .b3x-summary{margin-top:1.4rem;padding:1rem;background:#191919;border-radius:12px}
        .biz3x-demo-checkout .b3x-line{display:flex;justify-content:space-between;gap:1rem;padding:.45rem 0}
        .biz3x-demo-checkout .b3x-total{font-size:1.25rem;font-weight:700;border-top:1px solid #444;margin-top:.5rem;padding-top:.8rem}
        .biz3x-demo-checkout button{width:100%;margin-top:1rem;padding:1rem;border:0;border-radius:10px;background:#f5f5f5;color:#111;font-weight:700;cursor:pointer}
        .biz3x-demo-checkout button:disabled{opacity:.55;cursor:not-allowed}
        .biz3x-demo-checkout .b3x-note{font-size:.85rem;line-height:1.5}
      `}</style>

      <h2 id="biz3x-checkout-title">Build your service package</h2>
      <p>Choose your website and optional advertising management. Growth Support is included in every plan.</p>

      <h3>Website services · one-time</h3>
      {WEBSITE_OPTIONS.map((item) => (
        <div className="b3x-option" key={item.id}>
          <label>
            <input
              type="radio"
              name="biz3x-website"
              checked={website === item.id}
              onChange={() => setWebsite(item.id)}
            />
            <span>{item.name}{item.id === "redesign" ? <span className="b3x-note" style={{ display: "block" }}>Recommended to refresh your design and strengthen your digital presence. Optional — not required.</span> : null}</span>
          </label>
          <strong className="b3x-price">{USD.format(item.price)}</strong>
        </div>
      ))}
      <div className="b3x-option">
        <label>
          <input
            type="radio"
            name="biz3x-website"
            checked={!website}
            onChange={() => setWebsite("")}
          />
          <span>No website service</span>
        </label>
        <strong className="b3x-price">$0.00</strong>
      </div>

      <h3>Monthly services</h3>
      <div className="b3x-option">
        <div>
          <strong>Growth Support · mandatory</strong>
          <div className="b3x-note">Core monthly service package</div>
        </div>
        <strong className="b3x-price">$599.00/mo</strong>
      </div>
      {totals.selectedWebsite && (
        <div className="b3x-option">
          <div>
            <strong>Website hosting · mandatory with website</strong>
            <div className="b3x-note">Hosting and SSL</div>
          </div>
          <strong className="b3x-price">$49.00/mo</strong>
        </div>
      )}
      <div className="b3x-option">
        <label>
          <input
            type="checkbox"
            checked={ads}
            onChange={(event) => setAds(event.target.checked)}
          />
          <span>
            <strong>Ads Management · optional</strong>
            <span className="b3x-note" style={{ display: "block" }}>
              Google and/or Meta campaign management; ad spend is separate.
            </span>
          </span>
        </label>
        <strong className="b3x-price">+$99.00/mo</strong>
      </div>

      <div className="b3x-summary" aria-live="polite">
        <h3>Itemised order summary</h3>
        {totals.selectedWebsite && (
          <div className="b3x-line">
            <span>{totals.selectedWebsite.name} · one-time</span>
            <strong>{USD.format(totals.oneTime)}</strong>
          </div>
        )}
        <div className="b3x-line"><span>Growth Support · monthly</span><strong>$599.00</strong></div>
        {totals.selectedWebsite && (
          <div className="b3x-line"><span>Website hosting · monthly</span><strong>$49.00</strong></div>
        )}
        {ads && (
          <div className="b3x-line"><span>Ads Management · monthly</span><strong>$99.00</strong></div>
        )}
        <div className="b3x-line b3x-total">
          <span>One-time services due today</span>
          <strong>{USD.format(totals.oneTime)}</strong>
        </div>
        <div className="b3x-line b3x-total">
          <span>Recurring subscription</span>
          <strong>{USD.format(totals.monthly)}/month</strong>
        </div>
        <p className="b3x-note">
          Taxes, if applicable, will be shown before payment. The checkout must
          display the exact first charge and the recurring billing date before
          the customer authorises payment.
        </p>
      </div>

      <button type="button" onClick={beginCheckout} disabled={busy}>
        {busy ? "Preparing checkout…" : "Continue to secure checkout"}
      </button>
      {message && <p role="status" className="b3x-note">{message}</p>}
      <p className="b3x-note">
        Secure payment will be handled by PayPal. This component does not collect
        or store card details.
      </p>
    </section>
  );
}
