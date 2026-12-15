import React, { useEffect } from "react";
import PricingSection from "../PricingSection.jsx";
import useReveal from "./useReveal.js";

export default function PricingPage() {
  useReveal();
  useEffect(() => {
    document.title = "Pricing | Biz3X";
    return () => { document.title = "Biz3X | Business Operations. Digital Solutions. Growth."; };
  }, []);
  return (
    <div className="rd">
      <PricingSection />
      <section className="rd-pcta">
        <div className="rd-wrap">
          <h2>Not sure which package fits? Talk it through with us first.</h2>
          <a className="rd-btn" href="/#contact">Schedule a consultation</a>
        </div>
      </section>
    </div>
  );
}
