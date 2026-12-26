import React from "react";
import { ArrowRight, Check, Plus, Info } from "lucide-react";
import { foundingOffer, isFoundingOfferLive } from "../data/foundingOffer.js";
import "./pricing.css";

const monthlyPackages = [
  {
    name: "Small Business Growth",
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
      "AI visibility check every quarter (how ChatGPT, Gemini and Google AI describe your business)",
      "Monthly activity report",
    ],
  },
  {
    name: "Business Growth Plus",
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
      "Monthly AI visibility check, with competitor comparison",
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

export const websitePrices = [
  ["Landing Page", "$399"],
  ["Small Business Bundle", "$699", "recommended"],
  ["Business Professional Bundle (up to 5 pages)", "$1,199"],
  ["Corporate Bundle (up to 10 pages)", "$2,499"],
  ["E-Commerce Bundle", "From $2,999"],
  ["Website redesign", "From $599"],
];

// AI Visibility & GEO (service 09). Shared with the service page so prices never drift.
export const aiVisibilityPrices = [
  ["Free AI visibility snapshot", "Free", "3 questions, 3 AI assistants"],
  ["Generative Engine Optimisation (GEO)", "From $399", "one-time project"],
  ["AI Search Visibility & SEO Monitoring", "$79", "per month"],
];

export const aiNotes = [
  "AI answers are controlled by third parties and change often.",
  "Biz3X does not guarantee AI mentions, recommendations, rankings, leads or sales.",
  "GEO fixes to listings or your website are made only with your approval.",
  "Monthly monitoring focuses on visibility trends and practical SEO improvements; search and AI platforms control their own results.",
];

export const landingPageIncludes = [
  "Responsive, mobile-friendly design",
  "Business information and service details",
  "Contact and enquiry section",
  "WhatsApp and social media links",
  "Basic on-page SEO setup",
  "Website testing and deployment",
];

export const hostingIncludes = [
  "Website hosting",
  "SSL configuration",
  "Basic uptime monitoring",
  "Routine backups where supported by the hosting setup",
  "Basic technical support",
];

export const hostingNotes = [
  "Website hosting at $49/month is required for every website Biz3X builds.",
  "Hosting is billed separately from the Small Business Growth and Business Growth Plus packages.",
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

const FoundingOffer = () => (
  <aside className="pricing-founding rd-rv" id="founding-25" aria-labelledby="founding-25-title">
    <div className="pricing-founding-main">
      <h2 id="founding-25-title">{foundingOffer.name}: your landing page for {foundingOffer.price}</h2>
      <p>An introductory price for the first {foundingOffer.places} businesses that sign up. You get the same Landing Page we list below at {foundingOffer.regularPrice}, with the same hosting.</p>
      <p className="pricing-founding-ends">Ends <time dateTime={foundingOffer.endsAt}>{foundingOffer.endsLabel}</time>, or sooner if all {foundingOffer.places} places are taken.</p>
    </div>
    <div className="pricing-founding-buy">
      <p className="pricing-price"><strong>{foundingOffer.price}</strong><span>one-time build</span></p>
      <p className="pricing-founding-regular">Regular price <s>{foundingOffer.regularPrice}</s></p>
      <p className="pricing-founding-hosting">Plus required hosting at {foundingOffer.hosting}</p>
      <a className="rd-btn pricing-cta" href={foundingOffer.href} data-cta="pricing-founding-25">Claim the {foundingOffer.price} offer <ArrowRight size={16} /></a>
    </div>
    <p className="pricing-founding-terms">Offer closes at {foundingOffer.endsDetail}. Applies to the one-time Landing Page build only. Hosting is billed monthly, and domain registration is charged separately. All prices are in US dollars.</p>
  </aside>
);

export default function PricingSection() {
  const offerLive = isFoundingOfferLive();
  return (
    <section className="pricing-section" id="pricing" aria-labelledby="pricing-title">
      <div className="rd-wrap">
        <div className="rd-headcard rd-rv"><h1 className="pricing-title" id="pricing-title">Clear pricing. No surprises.</h1>
        <p className="rd-lede">Every package starts with a conversation about your business, so the work fits what you actually need. Monthly support packages, website projects with monthly hosting, and optional add-ons. All prices are in US dollars.</p></div>

        {offerLive && <FoundingOffer />}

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
                <div className={`pricing-addon-strip${pkg.featured ? " pricing-addon-blue" : ""}`}>
                  <Plus size={16} aria-hidden="true" />
                  <div>
                    <b>Add-on: Ads Management +$99/month</b>
                    <small>{pkg.name} + Ads Management = <strong>${pkg.adsTotal}/month</strong>, excluding ad spend</small>
                  </div>
                </div>
                <a className="rd-btn pricing-cta" href="#contact">Schedule a consultation <ArrowRight size={16} /></a>
                {(
                  <div className={`pricing-fill${pkg.featured ? " pricing-fill-dark" : ""}`} aria-hidden="true">
                    <div className="pricing-fill-in">
                      <div className="pricing-fill-top"><b>A monthly content plan</b><span>Illustration</span></div>
                      <div className="pricing-fill-grid">
                        {Array.from({ length: 28 }, (_, i) => <i key={i} className={i % 3 === 0 ? "reel" : i % 5 === 0 ? "gbp" : "post"} style={{ animationDelay: `${(i % 14) * 0.18}s` }} />)}
                      </div>
                      <div className="pricing-fill-key"><em className="post">Posts</em><em className="reel">Reels</em><em className="gbp">Google profile</em></div>
                    </div>
                  </div>
                )}
              </article>
            </div>
          ))}
        </div>
        <p className="pricing-note"><Info size={14} aria-hidden="true" /> The number of posts and Reels is a monthly total shared across your agreed social media platforms, with content adapted to each platform. They are not per-platform quantities.</p>

        {/* Ads management */}
        <div className="pricing-ads rd-rv">
          <div className="pricing-ads-main">
            <h3>Ads Management</h3>
            <figure className="ads-demo" aria-label="Illustration of an ad campaign being launched, optimised and reported on">
              <div className="ads-demo-top"><b>Campaign overview</b><span>Illustration</span></div>
              <svg viewBox="0 0 520 240" role="img" aria-hidden="true" preserveAspectRatio="none">
                <g className="ads-grid">{[40, 90, 140, 190].map((y) => <line key={y} x1="0" x2="520" y1={y} y2={y} />)}</g>
                <g className="ads-bars">{[62, 58, 70, 84, 96, 112, 126, 140].map((h, i) => <rect key={i} x={18 + i * 63} y={220 - h} width="34" height={h} rx="6" style={{ animationDelay: `${0.15 + i * 0.08}s` }} />)}</g>
                <path className="ads-area" d="M10 186 C70 182 110 176 150 168 S230 146 270 132 S350 98 390 86 S470 52 510 40 L510 220 L10 220 Z" />
                <path className="ads-line" pathLength="1" d="M10 186 C70 182 110 176 150 168 S230 146 270 132 S350 98 390 86 S470 52 510 40" />
                <g className="ads-pins">
                  <circle cx="30" cy="185" r="7" style={{ animationDelay: ".3s" }} />
                  <circle cx="270" cy="132" r="7" style={{ animationDelay: "1.1s" }} />
                  <circle cx="505" cy="42" r="8" style={{ animationDelay: "1.9s" }} />
                </g>
              </svg>
              <ol className="ads-steps">
                <li style={{ animationDelay: ".3s" }}><span>1</span>Launch</li>
                <li style={{ animationDelay: "1.1s" }}><span>2</span>Monitor &amp; optimise</li>
                <li style={{ animationDelay: "1.9s" }}><span>3</span>Report &amp; recommend</li>
              </ol>
              <figcaption>Illustration only. Results vary by business and are not guaranteed.</figcaption>
            </figure>
            <CheckList items={adsIncludes} />
          </div>
          <div className="pricing-ads-terms">
            <h4>Advertising terms</h4>
            <ul>{adsTerms.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
        </div>

        {/* Website development, with required monthly hosting */}
        <div className="pricing-onetime">
          <div className="pricing-group-head">
            <h3>Website development</h3>
            <span className="pricing-tag pricing-tag-onetime">One-time build fee</span>
            <span className="pricing-tag pricing-tag-addon">+ $49/month hosting</span>
          </div>
          <p className="pricing-group-lede">Every website has a one-time build fee plus required website hosting at $49/month.</p>
          <div className="pricing-onetime-layout">
            <ul className="pricing-price-list">
              {websitePrices.map(([label, price, badge]) => (
                <li key={label} className={badge === "recommended" ? "pricing-recommended-row" : ""}>
                  <span>{label}{badge === "recommended" && <em className="pricing-recommended-badge">Recommended Pack</em>}{offerLive && label === "Landing Page" && <a className="pricing-founding-row" href="#founding-25">{foundingOffer.price} with {foundingOffer.name}, until {foundingOffer.endsLabel}</a>}</span>
                  <b>{price}</b><small>one-time</small>
                </li>
              ))}
              <li className="pricing-host-row"><span>Website hosting (required)</span><b>$49</b><small>per month</small></li>
            </ul>
            <div className="pricing-includes-stack">
              <div className="pricing-includes-box pricing-starter-bundle">
                <span className="pricing-recommended-badge">Recommended Pack</span>
                <h4>Small Business Bundle — $699 one-time</h4>
                <p className="pricing-bundle-summary">A practical three-page website package for small businesses getting their digital presence started.</p>
                <CheckList items={[
                  "Up to 3 professionally designed pages: Home, About Us and Services / Products / Menu",
                  "Mobile-responsive design",
                  "Contact form for email enquiries",
                  "Click-to-call and WhatsApp buttons",
                  "Google Maps integration",
                  "Social media links",
                  "Basic on-page SEO",
                  "Sitemap, robots.txt and favicon",
                  "Basic analytics integration",
                  "Website testing and deployment",
                ]} />
                <p className="pricing-bundle-hosting"><strong>Required hosting: $49/month</strong> — billed separately. First 30 days of hosting are free. Domain registration and renewal are separate unless expressly included.</p>
                <a className="rd-btn pricing-cta" href="/checkout?packageKey=starter_bundle" style={{ marginTop: 18 }}>Buy Small Business Bundle — $699 <ArrowRight size={16} /></a>
              </div>
              <div className="pricing-includes-box">
                <h4>Landing Page includes</h4>
                <CheckList items={landingPageIncludes} />
              </div>
            </div>
          </div>
          <div className="pricing-hosting">
            <div className="pricing-hosting-main">
              <h4>Website hosting includes</h4>
              <CheckList items={hostingIncludes} />
            </div>
            <div className="pricing-hosting-notes">
              <h4>Please note</h4>
              <ul>{hostingNotes.map((n) => <li key={n}>{n}</li>)}</ul>
            </div>
          </div>
        </div>

        {/* AI Visibility & GEO */}
        <div className="pricing-onetime" id="ai-visibility-pricing">
          <div className="pricing-group-head">
            <h3>AI Search Visibility &amp; SEO Monitoring</h3>
            <span className="pricing-tag pricing-tag-onetime">Optional monthly add-on</span>
          </div>
          <p className="pricing-group-lede">Help customers find your business instead of scrolling past it. We work to improve your website’s Google search visibility and monitor supported AI search platforms. Our goal is to help your business climb towards Google’s first page with ongoing SEO improvements—not promise a ranking we cannot control. <a className="rd-ul rd-tealtx" href="/services/ai-visibility-geo">About this service →</a></p>
          <div className="pricing-onetime-layout">
            <ul className="pricing-price-list">
              {aiVisibilityPrices.map(([label, price, unit]) => (
                <li key={label}><span>{label}</span><b>{price}</b><small>{unit}</small></li>
              ))}
            </ul>
            <div className="pricing-includes-box">
              <h4>AI Search Visibility & SEO Monitoring includes</h4>
              <CheckList items={[
                  "Monitor keyword rankings and Google search visibility.",
                  "Identify technical SEO and indexing issues.",
                  "Improve website content and search readiness.",
                  "Track visibility across supported AI search platforms.",
                  "Receive regular progress reports and practical recommendations.",
                ]} />
            </div>
          </div>
          <div className="pricing-hosting-notes" style={{ marginTop: 24 }}>
            <h4>Please note</h4>
            <ul>{aiNotes.map((n) => <li key={n}>{n}</li>)}</ul>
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
          <a className="rd-ul rd-tealtx" href="#contact">Contact us for a custom quote →</a>
        </div>
      </div>
    </section>
  );
}
