import React, { useEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";

// The eight live service pages, in the order they fan out from the hub.
export const fanServices = [
  ["Invoices & accounts", "invoice-processing-accounts-administration"],
  ["Inventory & products", "inventory-product-management"],
  ["Virtual assistant", "virtual-assistant-back-office-support"],
  ["Data & reporting", "data-management-reporting"],
  ["Marketing & SEO", "digital-marketing-seo"],
  ["Websites & software", "website-software-solutions"],
  ["E-commerce & orders", "e-commerce-order-processing-support"],
  ["Online platforms", "online-platform-management"],
];

// Desktop: rays fanning out from the B3X hub, drawn on a 1200x800 stage that
// is scaled to the container width. Phones: a simple stacked list (CSS swaps them).
export default function ServicesFan() {
  const boxRef = useRef(null);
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
        <div className="rd-fan" ref={stageRef}>
          {fanServices.map(([label, slug], i) => (
            <div className="rd-arm" key={slug} style={{ transform: `rotate(${-82 + i * 10.6}deg)` }}>
              <a className="rd-ray" href={`/services/${slug}`}>
                <b>{label}</b>
                <i>Explore <ArrowRight size={16} /></i>
              </a>
            </div>
          ))}
          <div className="rd-ring" />
          <div className="rd-hub" />
          <div className="rd-hubtx">
            <img src="/b3x-logo.png" alt="" width="64" height="64" />
            <h3>One partner. Eight services.</h3>
            <p>Point at a service to see it. Click to read more.</p>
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
