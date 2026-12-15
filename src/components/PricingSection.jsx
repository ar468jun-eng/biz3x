import React from "react";
import { ArrowRight, Check, Plus, Info } from "lucide-react";
import "./pricing.css";

const monthlyPackages = [
  {
    name: "Essential Support",
    price: 399,
    adsTotal: 498,
    summary: "Steady, professional upkeep for your social media, local search and website.",
    features: [
      "10 social media posts per month",
      "10 Reels or short videos per month",
      "Social media content planning and creative design",
      "Captions, hashtags, scheduling and publishing",
      "Google Business Profile management",
      "Standard local SEO and business listing updates",
      "Basic website maintenance and updates",
      "Monthly activity report",
    ],
  },
  {
    name: "Growth Support",
    price: 599,
    adsTotal: 698,
    featured: true,
    summary: "More content, enhanced optimisation and priority support for businesses ready to grow.",
    features: [
      "15 social media posts per month",
      "15 Reels or short videos per month",
      "Social media content planning and creative design",
      "Captions, hashtags, scheduling and publishing",
      "Google Business Profile management",
      "Enhanced local SEO and listing optimisation",
      "Enhanced website maintenance and content updates",
      "Monthly performance reporting",
      "Priority support",
    ],
  },
];

const adsIncludes = [
  "Google Ads and/or Meta Ads campaign management, according to the agreed scope",
  "Campaign monitoring and optimisation",
  "Performance reporting and recommendations",
];

const adsTerms = [
  "The $99 monthly charge is Biz3X's management fee.",
  "Advertising spend is not included.",
  "You pay Google, Meta or the relevant advertising platform for actual advertising spend.",
  "You approve the advertising budget before campaigns launch or budgets increase.",
  "Wherever supported, you pay advertising platforms directly through your own advertising account.",
  "Third-party charges, applicable taxes and payment-processing fees are additional.",
  "Biz3X does not guarantee leads, sales, clicks or conversions.",
];

const websitePrices = [
  ["Basic one-page business website", "$399"],
  ["5-page business website", "$1,199"],
  ["10-page business website", "$2,499"],
  ["E-commerce website", "From $2,999"],
  ["Website redesign", "From $299"],
];

const basicWebsiteIncludes = [
  "Responsive, mobile-friendly design",
  "Business information and service details",
  "Contact and enquiry section",
  "WhatsApp and social media links",
  "Basic on-page SEO setup",
  "Website testing and deployment",
];

const hostingIncludes = [
  "Website hosting",
  "SSL configuration",
  "Basic uptime monitoring",
  "Routine backups where supported by the hosting setup",
  "Basic technical support",
];

const hostingNotes = [
  "Hosting is optional and charged only to customers who purchase a website and choose Biz3X hosting.",
  "Hosting is not included in the Essential or Growth packages.",
  "Domain registration and renewal are charged separately unless expressly included.",
  "Hosting does not include unlimited development, content changes or advanced technical work.",
];

const additionalServices = [
  "E-commerce setup and management",
  "DoorDash and Uber Eats listing and menu management, where available and authorised",
  "Product catalogue and inventory data management",
  "Invoice processing and selected accounts administration",
  "Virtual assistant and back-office support",
  "Website and software development beyond listed packages",
  "Workflow automation and integrations",
  "SEO projects and specialised digital marketing",
];

const CheckList = ({ items, className = "" }) => (
  <ul className={`pricing-checklist ${className}`}>
    {items.map((item) => (
      <li key={item}><Check size={15} aria-hidden="true" /><span>{item}</span></li>
    ))}
  </ul>
);

export default function PricingSection() {
  return (
    <section className="pricing-section" id="pricing" aria-labelledby="pricing-title">
      <div className="section-wrap">
        <div className="section-heading">
          <div>
            <div className="eyebrow"><span className="eyebrow-line" /> SERVICES &amp; PRICING</div>
            <h2 id="pricing-title">Clear pricing.<br /><span>Practical support.</span></h2>
          </div>
          <p>Monthly support packages for small businesses, one-time website projects and optional add-ons. All prices are in US dollars.</p>
        </div>

        {/* Monthly packages */}
        <div className="pricing-group-head">
          <h3>Monthly support packages</h3>
          <span className="pricing-tag pricing-tag-monthly">Billed monthly</span>
        </div>
        <div className="pricing-package-grid">
          {monthlyPackages.map((pkg) => (
            <div className="pricing-package-col" key={pkg.name}>
              <article className={`pricing-card${pkg.featured ? " pricing-card-featured" : ""}`}>
                <h4>{pkg.name}</h4>
                <p className="pricing-price"><strong>${pkg.price}</strong><span>/month</span></p>
                <p className="pricing-summary">{pkg.summary}</p>
                <CheckList items={pkg.features} />
                <a className="button button-primary pricing-cta" href="#contact">Get started <ArrowRight size={16} /></a>
              </article>
              <div className="pricing-addon-strip">
                <Plus size={16} aria-hidden="true" />
                <div>
                  <b>Optional Ads Management: +$99/month</b>
                  <small>{pkg.name} + Ads Management = <strong>${pkg.adsTotal}/month</strong>, excluding ad spend</small>
                </div>
              </div>
            </div>
          ))}
        </div>
        <p className="pricing-note"><Info size={14} aria-hidden="true" /> The number of posts and Reels is a monthly total shared across your agreed social media platforms, with content adapted to each platform. They are not per-platform quantities.</p>

        {/* Ads management */}
        <div className="pricing-ads">
          <div className="pricing-ads-main">
            <span className="pricing-tag pricing-tag-addon">Optional add-on</span>
            <h3>Ads Management</h3>
            <p className="pricing-price"><strong>+$99</strong><span>/month management fee</span></p>
            <CheckList items={adsIncludes} />
            <div className="pricing-totals">
              <div><span>Essential + Ads Management</span><b>$498/month</b><small>excluding ad spend</small></div>
              <div><span>Growth + Ads Management</span><b>$698/month</b><small>excluding ad spend</small></div>
            </div>
          </div>
          <div className="pricing-ads-terms">
            <h4>Advertising terms</h4>
            <ul>{adsTerms.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
        </div>

        {/* Website development */}
        <div className="pricing-onetime">
          <div className="pricing-group-head">
            <h3>Website development</h3>
            <span className="pricing-tag pricing-tag-onetime">One-time fee</span>
          </div>
          <p className="pricing-group-lede">These are one-time development fees, not monthly charges.</p>
          <div className="pricing-onetime-layout">
            <ul className="pricing-price-list">
              {websitePrices.map(([label, price]) => (
                <li key={label}><span>{label}</span><b>{price}</b><small>one-time</small></li>
              ))}
            </ul>
            <div className="pricing-includes-box">
              <h4>Basic one-page website includes</h4>
              <CheckList items={basicWebsiteIncludes} />
            </div>
          </div>
        </div>

        {/* Hosting */}
        <div className="pricing-hosting">
          <div className="pricing-hosting-main">
            <div className="pricing-group-head">
              <h3>Website hosting</h3>
              <span className="pricing-tag pricing-tag-addon">Optional</span>
            </div>
            <p className="pricing-price"><strong>$49</strong><span>/month</span></p>
            <CheckList items={hostingIncludes} />
          </div>
          <div className="pricing-hosting-notes">
            <h4>Please note</h4>
            <ul>{hostingNotes.map((n) => <li key={n}>{n}</li>)}</ul>
          </div>
        </div>

        {/* Additional services */}
        <div className="pricing-custom">
          <div className="pricing-group-head">
            <h3>Additional Services — Custom Quotes</h3>
          </div>
          <ul className="pricing-custom-grid">
            {additionalServices.map((s) => <li key={s}>{s}</li>)}
          </ul>
          <a className="text-link" href="#contact">Contact us for a custom quote <ArrowRight size={16} /></a>
        </div>
      </div>
    </section>
  );
}
