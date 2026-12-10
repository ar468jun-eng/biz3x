import React, { useEffect, useState } from "react";
import { supabase } from "./lib/supabase";
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2, ChevronDown, Mail, MessageCircle } from "lucide-react";

export const servicePages = [
  {
    "slug": "invoice-processing",
    "title": "Invoice Processing & Accounts Administration",
    "seoTitle": "Invoice Processing Services for Businesses | Biz3X",
    "description": "Organise invoice records, match purchase orders, categorise expenses and track accounts payable with practical administrative support from Biz3X.",
    "intro": "Invoice processing services help businesses keep invoice records organised, match invoices with purchase orders, categorise expenses and monitor accounts payable. Biz3X provides remote administrative support shaped around your existing processes and agreed scope.",
    "sectionTitle": "What this service helps with",
    "deliverables": [
      "Invoice data entry and document organisation",
      "Purchase order and invoice matching",
      "Expense categorisation using your agreed structure",
      "Accounts payable registers and due-date tracking",
      "Organised digital records for easier review"
    ],
    "benefits": [
      "A more organised invoice workflow",
      "Clearer visibility of outstanding payables",
      "Less repetitive administrative work",
      "Consistent records for your internal review"
    ],
    "processTitle": "Our process",
    "process": "We begin by understanding your invoice volume, current records and preferred tools. We then agree the workflow, access requirements and deliverables before starting administrative work. You remain responsible for financial approvals and professional accounting decisions.",
    "faq": [
      [
        "Does Biz3X provide accounting or tax advice?",
        "No. This service covers structured record entry and administrative organisation only. It is not licensed accounting, statutory auditing, legal advice or tax advisory work."
      ],
      [
        "Can you work with our existing spreadsheets or software?",
        "We can discuss your current tools and agree a suitable workflow and scope before work begins."
      ]
    ]
  },
  {
    "slug": "inventory-management",
    "title": "Inventory & Product Management",
    "seoTitle": "Inventory Management Services for Small Businesses | Biz3X",
    "description": "Organise SKU data, product catalogues, supplier price lists and stock movement records with remote inventory administration from Biz3X.",
    "intro": "Inventory and product management support helps keep product information consistent across your business. Biz3X can assist with SKU structures, catalogue updates, supplier price lists and digital stock movement records.",
    "sectionTitle": "What this service helps with",
    "deliverables": [
      "SKU and product data setup or cleanup",
      "Product catalogue and listing updates",
      "Supplier price-list maintenance",
      "Stock movement and inventory registers",
      "Product data consistency checks"
    ],
    "benefits": [
      "More consistent product information",
      "Clearer stock and catalogue records",
      "Easier product updates",
      "Better organised supplier information"
    ],
    "processTitle": "Our process",
    "process": "We review your current product records, catalogue structure and update routine. Together, we define the information to maintain, update frequency and reporting format.",
    "faq": [
      [
        "Can you work with our current inventory files?",
        "Yes. We can review your existing spreadsheets or product records and agree a practical update process."
      ],
      [
        "Do you physically count or store inventory?",
        "This service focuses on digital product information and records. Physical stocktaking or warehouse activity would need to be separately agreed."
      ]
    ]
  },
  {
    "slug": "virtual-assistant",
    "title": "Virtual Assistant & Back-Office Support",
    "seoTitle": "Virtual Assistant & Back-Office Support for Businesses | Biz3X",
    "description": "Get organised remote assistance for inboxes, calendars, reminders, vendor follow-ups and everyday administrative tasks.",
    "intro": "Virtual assistant and back-office support gives small businesses practical help with recurring administrative work. Biz3X can assist with inbox organisation, calendar coordination, reminders, vendor follow-ups and digital files.",
    "sectionTitle": "What this service helps with",
    "deliverables": [
      "Inbox sorting and follow-up tracking",
      "Calendar coordination and reminders",
      "Vendor and supplier follow-up administration",
      "Digital document and folder organisation",
      "Routine task lists and administrative updates"
    ],
    "benefits": [
      "More time for core business priorities",
      "Fewer overlooked follow-ups",
      "A more organised digital workspace",
      "Consistent day-to-day administrative support"
    ],
    "processTitle": "Our process",
    "process": "We discuss the tasks that take time, agree priorities and communication channels, and establish a clear routine for updates and follow-through.",
    "faq": [
      [
        "Can support be remote?",
        "Yes. Biz3X provides remote business support, with tasks and communication agreed in advance."
      ],
      [
        "Will you work with our existing tools?",
        "We can discuss your preferred email, calendar and document tools during the consultation."
      ]
    ]
  },
  {
    "slug": "data-management-reporting",
    "title": "Data Management & Reporting Services | Biz3X",
    "seoTitle": "Data Management and Reporting Services for Businesses | Biz3X",
    "description": "Organise business information with spreadsheet cleanup, practical templates, formulas and clear management summaries from Biz3X.",
    "intro": "Data management and reporting support helps turn scattered business information into organised, useful records. Biz3X can assist with spreadsheet cleanup, data consolidation, templates, formulas and recurring operational summaries.",
    "sectionTitle": "What this service helps with",
    "deliverables": [
      "Spreadsheet cleanup and data formatting",
      "Data consolidation and duplicate checks",
      "Templates, formulas and structured registers",
      "Recurring operational reports",
      "Weekly or monthly management summaries"
    ],
    "benefits": [
      "Cleaner, easier-to-use records",
      "More consistent reporting routines",
      "Better visibility into operational information",
      "Less time spent preparing recurring spreadsheets"
    ],
    "processTitle": "Our process",
    "process": "We identify the data sources, reporting questions and preferred format. We then agree the cleanup rules, template structure and reporting schedule.",
    "faq": [
      [
        "Can you create custom spreadsheet templates?",
        "Yes. Templates and formulas can be scoped around your workflow and reporting needs."
      ],
      [
        "Do you provide financial or statutory reporting advice?",
        "We provide data organisation and administrative reporting support, not licensed accounting, audit, tax or legal advice."
      ]
    ]
  },
  {
    "slug": "website-software-solutions",
    "title": "Website & Software Solutions",
    "seoTitle": "Website Development & Software Solutions for Small Businesses | Biz3X",
    "description": "Build a stronger digital foundation with responsive business websites, e-commerce storefronts, web applications and practical dashboards.",
    "intro": "Website and software solutions help businesses present their services, reach customers and simplify digital workflows. Biz3X can scope responsive websites, landing pages, e-commerce storefronts, web applications and business dashboards.",
    "sectionTitle": "What this service helps with",
    "deliverables": [
      "Responsive business website design and development",
      "Landing pages and enquiry or booking flows",
      "E-commerce storefront setup",
      "Custom web applications and dashboards",
      "Website content structure and launch support"
    ],
    "benefits": [
      "A clearer and more professional online presence",
      "A smoother experience across mobile and desktop",
      "Digital enquiry pathways for potential customers",
      "Tools shaped around your business process"
    ],
    "processTitle": "Our process",
    "process": "We discuss your audience, goals, content, functionality and integrations. You receive an agreed scope and proposal before design and development begin.",
    "faq": [
      [
        "Can you build a website for a small business?",
        "Yes. We can discuss a business website, landing page or e-commerce project based on your goals."
      ],
      [
        "Will the website work on mobile devices?",
        "Responsive behaviour across common screen sizes is included in the agreed website scope."
      ]
    ]
  },
  {
    "slug": "digital-marketing-seo",
    "title": "Digital Marketing & SEO",
    "seoTitle": "Digital Marketing & SEO Services for Small Businesses | Biz3X",
    "description": "Help customers discover your business through search optimisation, local search support, content and social media administration.",
    "intro": "Digital marketing and SEO support helps create a more structured approach to online visibility. Biz3X can assist with website optimisation, keyword and content planning, eligible local profile support, social media administration and paid campaign support.",
    "sectionTitle": "What this service helps with",
    "deliverables": [
      "Website SEO review and on-page recommendations",
      "Keyword and content planning",
      "Google Business Profile support where eligible",
      "Social media content planning and administration",
      "Google Ads and Meta Ads campaign support"
    ],
    "benefits": [
      "A more structured approach to online visibility",
      "Clearer website content and page targeting",
      "More consistent digital marketing activity",
      "Campaign work aligned to agreed goals"
    ],
    "processTitle": "Our process",
    "process": "We review your current digital presence, business goals and target audience. We then propose priorities, deliverables and a practical schedule.",
    "faq": [
      [
        "Can Biz3X guarantee search rankings?",
        "No. Search performance depends on many factors and rankings cannot be guaranteed. We focus on sound optimisation and ongoing improvement."
      ],
      [
        "Do advertising budgets include your service fees?",
        "Advertising spend and service fees are scoped separately in the proposal."
      ]
    ]
  },
  {
    "slug": "ecommerce-order-processing",
    "title": "E-Commerce & Order Processing Support",
    "seoTitle": "E-Commerce Management & Order Processing Support | Biz3X",
    "description": "Support your online store with product listings, catalogue updates, order monitoring, fulfilment coordination and customer enquiry administration.",
    "intro": "E-commerce and order processing support helps keep online store administration organised. Biz3X can assist with product listings, catalogue updates, order status monitoring, fulfilment coordination and customer enquiry administration.",
    "sectionTitle": "What this service helps with",
    "deliverables": [
      "Product listing creation and updates",
      "Product descriptions, attributes and catalogue organisation",
      "Pricing, bundles and promotion updates as agreed",
      "Order status monitoring and exception tracking",
      "Fulfilment coordination and customer enquiry administration"
    ],
    "benefits": [
      "More organised product listings",
      "Clearer order status visibility",
      "Consistent catalogue maintenance",
      "More structured customer and fulfilment follow-up"
    ],
    "processTitle": "Our process",
    "process": "We review your store platform, catalogue and order workflow, then agree access, responsibilities, communication and reporting requirements.",
    "faq": [
      [
        "Which e-commerce platforms can you support?",
        "Tell us which platform you use. We will confirm fit and access requirements before agreeing the scope."
      ],
      [
        "Do you physically pack or ship orders?",
        "The service covers digital order administration and fulfilment coordination. Physical handling or shipping is not included unless separately agreed."
      ]
    ]
  }
];

export default function ServiceDetailPage({ service, onBack }) {
  const [requestType, setRequestType] = useState("Quote");
  const [form, setForm] = useState({ name:"", business:"", email:"", phone:"", message:"" });
  const [sent, setSent] = useState(false);
  const [emailNotice, setEmailNotice] = useState("");
  useEffect(() => {
    document.title = service.seoTitle;
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.href = `https://biz3x.pages.dev/services/${service.slug}`;
    const description = document.querySelector('meta[name="description"]');
    if (description) description.content = service.description;
    const setMeta = (property, content) => {
      let node = document.querySelector(`meta[property="${property}"]`);
      if (!node) { node = document.createElement("meta"); node.setAttribute("property",property); document.head.appendChild(node); }
      node.content = content;
    };
    setMeta("og:title", service.seoTitle);
    setMeta("og:description", service.description);
    setMeta("og:url", `https://biz3x.pages.dev/services/${service.slug}`);
    let schema = document.getElementById("service-jsonld");
    if (!schema) { schema = document.createElement("script"); schema.id="service-jsonld"; schema.type="application/ld+json"; document.head.appendChild(schema); }
    schema.textContent = JSON.stringify({"@context":"https://schema.org","@type":"Service","name":service.title,"description":service.description,"provider":{"@type":"Organization","name":"Biz3X","url":"https://biz3x.pages.dev/"},"url":`https://biz3x.pages.dev/services/${service.slug}`});
    return () => { document.title="Biz3X | Business Support Services & Digital Solutions"; if(schema) schema.remove(); };
  }, [service]);
  const update = (key) => (event) => setForm(old=>({...old,[key]:event.target.value}));
  const submit = async (event) => {
    event.preventDefault();
    if (!supabase) { setEmailNotice("The enquiry service is temporarily unavailable. Please email biz3xofficial@gmail.com."); return; }
    const { data: { user } } = await supabase.auth.getUser();
    const enquiry = { client_id: user?.id ?? null, contact_name: form.name.trim(), business_name: form.business.trim() || null, email: form.email.trim(), phone: form.phone.trim() || null, interested_services: [service.title], message: ("Request type: " + requestType + ". " + form.message.trim()).trim() };
    const { error } = await supabase.from("enquiries").insert(enquiry);
    if (error) { console.error("Biz3X service enquiry save failed:", error); setEmailNotice("We could not save your enquiry. Please try again or email biz3xofficial@gmail.com."); return; }
    setSent(true); setEmailNotice("Your request is saved. Sending an email notification…");
    try {
      const response = await fetch("https://formsubmit.co/ajax/biz3xofficial@gmail.com", { method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" }, body: JSON.stringify({ _subject: "Biz3X " + requestType + " request — " + service.title, _template: "table", _replyto: enquiry.email, request_type: requestType, service: service.title, name: enquiry.contact_name, business: enquiry.business_name || "Not provided", email: enquiry.email, phone: enquiry.phone || "Not provided", requirements: form.message.trim() || "No additional details" }) });
      const result = await response.json();
      if (!response.ok || String(result.success) !== "true") throw new Error(result.message || "FormSubmit did not accept the notification.");
      setEmailNotice("Your request has been saved and the Biz3X team has been notified by email.");
    } catch (notificationError) { console.error("Biz3X service email notification failed:", notificationError); setEmailNotice("Your request is safely saved in Biz3X. The email notification could not be sent, but your submission is in the Owner Module."); }
  };
  const goToForm = (type) => { setRequestType(type); document.getElementById("service-enquiry")?.scrollIntoView({behavior:"smooth"}); };
  return <main className="service-detail-page">
    <div className="service-detail-top"><button type="button" className="service-back" onClick={onBack}><ArrowLeft size={16}/> All services</button><span> BIZ3X / SERVICES / {service.title.toUpperCase()}</span></div>
    <section className="service-detail-hero">
      <div className="service-detail-eyebrow">BIZ3X SERVICE</div>
      <h1>{service.title}</h1>
      <p>{service.intro}</p>
      <div className="service-detail-actions">
        <button className="service-detail-primary" onClick={()=>goToForm("Consultation")}>Book a Free Consultation <ArrowRight size={17}/></button>
        <button className="service-detail-secondary" onClick={()=>goToForm("Quote")}>Request a Quote <ArrowUpRight size={17}/></button>
      </div>
      <div className="service-detail-image" aria-hidden="true"><span>BUSINESS GROWTH. SIMPLIFIED.</span><b>3X</b></div>
    </section>
    <section className="service-detail-content">
      <div><span className="service-detail-eyebrow">THE SUPPORT</span><h2>{service.sectionTitle}</h2><p>We shape the work around your business, existing tools and agreed priorities. The scope is confirmed with you before work begins.</p></div>
      <ul className="service-deliverables">{service.deliverables.map(item=><li key={item}><CheckCircle2 size={19}/>{item}</li>)}</ul>
    </section>
    <section className="service-detail-benefits"><span className="service-detail-eyebrow">THE VALUE</span><h2>How this can help your business</h2><div className="service-benefit-grid">{service.benefits.map(item=><div key={item}><CheckCircle2 size={18}/><span>{item}</span></div>)}</div></section>
    <section className="service-detail-process"><span className="service-detail-eyebrow">A CLEAR WAY FORWARD</span><h2>{service.processTitle}</h2><p>{service.process}</p></section>
    <section className="service-detail-faq"><span className="service-detail-eyebrow">GOOD TO KNOW</span><h2>Frequently asked questions</h2>{service.faq.map(([q,a])=><details key={q}><summary>{q}<ChevronDown size={18}/></summary><p>{a}</p></details>)}</section>
    <section className="service-detail-enquiry" id="service-enquiry"><div className="service-enquiry-copy"><span className="service-detail-eyebrow">LET'S TALK ABOUT THIS SERVICE</span><h2>Ready to take the next step?</h2><p>Tell us what you need. Choose a free consultation or request a tailored quote for {service.title.toLowerCase()}.</p><a href="mailto:biz3xofficial@gmail.com"><Mail size={17}/> biz3xofficial@gmail.com</a><a href="https://wa.me/918977944703?text=Hello%20Biz3X%20Team%2C%20I'm%20interested%20in%20your%20services.%20I'd%20like%20to%20know%20more." target="_blank" rel="noreferrer"><MessageCircle size={17}/> WhatsApp Biz3X</a></div>
      <form className="service-enquiry-form" onSubmit={submit}><label>I'm interested in<select value={requestType} onChange={e=>setRequestType(e.target.value)}><option>Quote</option><option>Consultation</option></select></label><label>Your name<input required value={form.name} onChange={update("name")} placeholder="Your name"/></label><label>Business name<input value={form.business} onChange={update("business")} placeholder="Business name"/></label><label>Email address<input required type="email" value={form.email} onChange={update("email")} placeholder="you@company.com"/></label><label>Phone number<input value={form.phone} onChange={update("phone")} placeholder="Include country code"/></label><label>What do you need help with?<textarea rows="4" value={form.message} onChange={update("message")} placeholder="Tell us about your requirements..."/></label><button type="submit">Send {requestType.toLowerCase()} request <ArrowRight size={17}/></button>{sent&&<small>Your email app should open with the service details. If it doesn't, email biz3xofficial@gmail.com.</small>}<small>Service selected: {service.title}</small></form>
    </section>
    <div className="service-detail-bottom"><button className="service-back" onClick={onBack}><ArrowLeft size={16}/> Back to all services</button><a href="/#contact">General enquiry <ArrowUpRight size={15}/></a></div>
  </main>;
}
