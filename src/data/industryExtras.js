// Shared content for the five industry landing pages: pain points, real Biz3X work and FAQs.
// Plain strings only, because scripts/prerender-seo.mjs (via src/seo/routes.js) also reads the FAQs
// to write FAQPage structured data. Keep claims to verified facts: no results, rankings or guarantees.

// Only facts Arjun confirmed on 2026-12-16. Do not add outcomes or other clients without his approval.
export const proofWork = [
  {
    tag: "Retail · Knoxville, Tennessee",
    name: "Meg's Wine & Spirits",
    text: "Biz3X runs their social media and paid ads, and processes their supplier invoices.",
    services: ["Social media", "Paid ads", "Invoice processing"],
    stat: "76+",
    statLabel: "invoices processed",
  },
  {
    tag: "Website & lead management",
    name: "Vasati Group",
    text: "Biz3X built and hosts their website, manages the leads it brings in and runs their cold-calling.",
    services: ["Website build", "Hosting", "Lead management", "Cold calling"],
  },
];

const costFaq = [
  "How much does it cost?",
  "Monthly support packages start at $399 per month for Essential Support and $599 per month for Growth Support. Website builds start at $399, and Ads Management is an optional add-on with ad spend paid directly to the platform. Every price is listed on our pricing page, and your proposal confirms the exact scope and price before you commit.",
];
const termFaq = [
  "How long do I need to commit for?",
  "Ongoing monthly support starts with an initial six-month engagement, so the work has time to show progress. Your exact terms are confirmed in your proposal and agreement before any work begins.",
];

export const industryExtras = {
  restaurants: {
    label: "restaurant",
    pains: [
      ["Menus out of sync", "A price changes in the restaurant but not on DoorDash, Uber Eats or your website, and guests notice."],
      ["Catering enquiries slip", "Event and catering requests sit in an inbox during a busy service and go cold."],
      ["Posting falls behind", "Specials and new dishes never make it to Instagram or Facebook because nobody has the time."],
    ],
    faqs: [
      ["Can you update our menus on DoorDash, Uber Eats and Grubhub?", "Yes. With access you authorize, we update approved menu items, prices, modifiers, hours and photos on the delivery platforms you use. Your team approves price and menu changes before they go live."],
      ["Do you need to be on site?", "No. Biz3X works remotely, using the tools and logins you choose to share. Nothing changes in your kitchen or front of house."],
      costFaq,
      termFaq,
    ],
  },
  "liquor-stores": {
    label: "liquor store",
    pains: null,
    faqs: [
      ["Can you enter supplier invoices and new deliveries into our POS?", "Yes, where your POS allows remote access. We enter received quantities, costs and new items from the invoices you send, and your team approves price changes. Invoice processing is part of our ongoing work for Meg's Wine & Spirits in Knoxville, Tennessee, where we have processed 76+ invoices."],
      ["Can you post our weekly deals and new arrivals?", "Yes. We plan and publish social posts around your offers and new stock, and you approve them first. Posts and any ads are set up to follow each platform's rules for alcohol, such as age restrictions."],
      costFaq,
      termFaq,
    ],
  },
  "convenience-stores": {
    label: "convenience store",
    pains: [
      ["Wrong hours on Google", "A customer drives over at 10 pm because Google says you're open. You closed at 9."],
      ["Vendor paperwork piles up", "Invoices from a dozen vendors wait in a drawer until the weekend, and costs drift out of date."],
      ["No time for online", "New products arrive every week, but the website and social pages still show last year."],
    ],
    faqs: [
      ["Our hours on Google are wrong. Can you fix that?", "Yes. With manager access to your Google Business Profile, we update regular and holiday hours, photos and store details, and keep them in step with your website and other listings."],
      ["Can you handle our vendor invoices?", "Yes. We enter vendor invoices, match them to purchase orders and track payables, with your team approving the final figures. This is record entry and organization, not licensed accounting or tax advice."],
      costFaq,
      termFaq,
    ],
  },
  grocery: {
    label: "grocery",
    pains: [
      ["Catalog drift", "Prices and stock on delivery apps no longer match the shelf, and customers order items you don't have."],
      ["Supplier invoices stack up", "Every delivery brings paperwork, and keeping costs current falls to the end of a long day."],
      ["Weekly offers go unseen", "You run good deals, but nobody outside the store hears about them."],
    ],
    faqs: [
      ["Can you keep our products accurate on delivery apps?", "Yes. With access you authorize, we update product listings, prices, availability and store details on the grocery delivery platforms you choose to use, following the changes your team approves."],
      ["We carry thousands of items. Can you keep up?", "We agree a realistic scope with you first, such as weekly price-list updates or new-item setup, and prioritize the products that matter most. Larger catalogs are scoped and priced to match."],
      costFaq,
      termFaq,
    ],
  },
  salons: {
    label: "salon",
    pains: [
      ["Booking details out of date", "Your service menu or prices changed, but your booking page and Google profile didn't."],
      ["Instagram goes quiet", "Your best work never gets posted because the chair is always full."],
      ["Messages and reviews wait", "Booking requests and reviews sit unanswered until after closing."],
    ],
    faqs: [
      ["Can you manage our booking profile and Instagram?", "Yes. We keep service menus, hours and booking links accurate on the platforms you use, and plan and post content around your work and availability. You approve anything customer-facing."],
      ["Will you reply to our reviews?", "Yes, using reply guidance you agree with us. Anything sensitive, such as a complaint about a service, comes to you first."],
      costFaq,
      termFaq,
    ],
  },
};
