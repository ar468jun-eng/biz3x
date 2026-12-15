import React, { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";

// The nine live service pages, in the order they fan out from the hub.
export const fanServices = [
  ["Invoices & accounts", "invoice-processing-accounts-administration", "Invoice entry, purchase-order matching, expense categorisation and payables tracking."],
  ["Inventory & products", "inventory-product-management", "Product data, SKUs, supplier price lists, stock records and catalogue updates."],
  ["Virtual assistant", "virtual-assistant-back-office-support", "Inbox, calendar, vendor follow-ups, documents and everyday admin."],
  ["Data & reporting", "data-management-reporting", "Data clean-up, practical templates and management summaries."],
  ["Marketing & SEO", "digital-marketing-seo", "SEO, local search, social media, content and paid ads support."],
  ["Websites & software", "website-software-solutions", "Responsive websites, online storefronts, web apps and business dashboards."],
  ["E-commerce & orders", "e-commerce-order-processing-support", "Product listings, catalogue updates, order monitoring and customer enquiries."],
  ["Online platforms", "online-platform-management", "Accurate listings on delivery apps, marketplaces and booking platforms."],
  ["AI visibility & GEO", "ai-visibility-geo", "How ChatGPT, Gemini and Google's AI describe your business, and the fixes that help."],
];

// Desktop: rays fanning out from the B3X hub, drawn on a 1200x800 stage that
// is scaled to the container width. Phones: a simple stacked list (CSS swaps them).
export default function ServicesFan() {
  const boxRef = useRef(null);
  const [active, setActive] = useState(-1);
  const stageRef = useRef(null);

  useEffect(() => {
    const box = boxRef.current;
    const stage = stageRef.current;
    if (!box || !stage) return undefined;
    const fit = () => { stage.style.transform = `scale(${box.clientWidth / 1200})`; };
    fit();
    if (!("ResizeObserver" in window)) return undefined;
    const fanResize = new ResizeObserver(fit);
    fanResize.observe(box);
    return () => fanResize.disconnect();
  }, []);

  return (
    <>
      <div className="rd-fanbox rd-rv" ref={boxRef}>
        <div className="rd-fan" ref={stageRef} onMouseLeave={() => setActive(-1)}>
          {fanServices.map(([label, slug], i) => (
            <div className="rd-arm" key={slug} style={{ transform: `rotate(${-78 + i * (70.7 / (fanServices.length - 1))}deg)` }}>
              <a className={active === i ? "rd-ray rd-on" : "rd-ray"} href={`/services/${slug}`} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onBlur={() => setActive(-1)}>
                <b>{label}</b>
              </a>
            </div>
          ))}
          <div className="rd-ring" />
          <div className="rd-hub" />
          <div className="rd-hubtx" aria-live="polite">
            <span className="rd-logo-badge"><img src="/biz3x-logo-600.png" alt="Biz3X" width="115" height="40" /></span>
            {active < 0 ? (
              <>
                <h3>One partner. Nine services.</h3>
                <p>Point at a service to see it. Click to read more.</p>
              </>
            ) : (
              <>
                <h3>{fanServices[active][0]}</h3>
                <p>{fanServices[active][2]}</p>
                <a className="rd-hubgo" href={`/services/${fanServices[active][1]}`} tabIndex={-1}>Explore this service <ArrowRight size={18} /></a>
              </>
            )}
          </div>
        </div>
      </div>
      <div className="rd-svclist">
        {fanServices.map(([label, slug]) => (
          <a key={slug} href={`/services/${slug}`}>{label}<ArrowRight size={18} /></a>
        ))}
      </div>
    </>
  );
}
