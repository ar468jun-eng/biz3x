// Page copy shared by the React pages and the build step (scripts/prerender-seo.mjs), so the HTML that search
// engines read is always the same text visitors see. Plain JavaScript only: no JSX, so Node can import it.

export const WEB_DESIGN_2027_PUBLISHED = "2026-12-24";

export const webDesign2027 = {
  h1: "Web design in 2027: what works for small businesses",
  intro: "The web design trends that matter most in 2027 are the practical ones: fast pages, clear answers, easy booking and a look that feels like your business. Here is what to use, what to skip and what a small business website costs.",
  trends: [
    ["Speed first", "Most local customers arrive on a phone, often on mobile data. Compress photos, limit pop-ups and avoid heavy sliders. A simple page that opens quickly beats an impressive one that keeps people waiting."],
    ["Large type, calm colors", "Big, readable headlines on a quiet background with one accent color. It looks current, works on small screens and points the eye at the button you want people to tap."],
    ["Real photos, human details", "With so many AI-made sites looking alike, your own food, shop, team and work stand out. A few honest photos do more than a page of stock images."],
    ["Clear answers for Google and AI search", "People now ask ChatGPT, Gemini and Google AI for recommendations. Put your hours, location, services and prices in plain text with sensible headings, so people and machines can both read them."],
    ["Accessible by default", "Strong contrast, real text instead of text inside images, labels on every form field and buttons big enough to tap. It helps every visitor, not only those using assistive technology."],
    ["One clear next step", "Call, book, order or get directions. Choose the action that matters most and keep it visible on every page, especially on a phone."],
  ],
  skip: [
    "Homepage sliders. Most visitors never see the second slide.",
    "Video backgrounds and heavy 3D effects that slow the page on a phone.",
    "PDF-only menus and price lists, which are hard to read on a phone.",
    "Copying a trend that does not suit your customers.",
  ],
  industries: [
    ["Restaurant website design", "/industries/restaurants", "A text menu with prices, opening hours, a tap-to-call button and direct links to order or reserve."],
    ["Salon website design", "/industries/salons", "A service menu, photos of your own work and one clear booking link that matches your Google profile."],
    ["Liquor store website design", "/industries/liquor-stores", "Hours, location, featured products and events, with age and advertising rules for your state kept in mind."],
    ["Grocery store website design", "/industries/grocery", "Weekly offers, departments, delivery options and accurate holiday hours."],
    ["Convenience store website design", "/industries/convenience-stores", "A simple page with hours, services such as fuel or parcel pickup, and directions."],
  ],
  checklist: [
    "It opens quickly on a phone using mobile data.",
    "Your phone number, address and hours are on the first screen or one tap away.",
    "Each main service has its own heading or page, written in the words customers use.",
    "Every page has a unique title and description.",
    "Your name, address and phone number match your Google Business Profile.",
    "Forms work, and someone checks where the messages go.",
    "Prices, menus and holiday hours are up to date for 2027.",
  ],
  faqs: [
    ["What are the main web design trends for 2027?", "For small businesses, the useful web design trends for 2027 are faster pages, large readable type, calm colors with one accent, real photos, accessible design, and clear text answers that Google and AI assistants can read."],
    ["How much does a small business website cost in 2027?", "At Biz3X, a landing page is $399, a website of up to 5 pages is $1,199, a website of up to 10 pages is $2,499, an e-commerce website starts from $2,999 and a redesign starts from $599. Hosting is $49 per month and is required. Domain registration is separate unless your proposal includes it."],
    ["Do I need to redesign my website in 2027?", "Not always. If your site opens quickly on a phone, shows correct details and brings in calls or bookings, small updates may be enough. A redesign makes sense when it is slow, hard to use on a phone, difficult to update or no longer matches your business."],
    ["Will a new website get me to the top of Google?", "Nobody can promise that. Good structure, clear content and accurate business details give search engines what they need, but rankings also depend on your competition, location and reviews."],
  ],
};

export const virtualAssistant = {
  h1: "Virtual assistant services for small business",
  intro: "Remote virtual administrative assistant support for the inbox, calendar, vendor follow-ups, data entry and paperwork that compete with your time and attention.",
  tasks: [
    ["Inbox and calendar", "Sort email, draft replies for your approval, book appointments and send reminders."],
    ["Vendor and customer follow-ups", "Chase quotes, confirm deliveries and keep a simple list of who needs a reply."],
    ["Data entry and documents", "Enter supplier invoices, update spreadsheets, format documents and file them where your team can find them."],
    ["Online listings and store admin", "Update delivery menus, product listings, prices and opening hours from information you approve."],
    ["Research and summaries", "Compare suppliers, gather information and prepare short weekly updates."],
  ],
  industries: [
    ["Restaurants", "/industries/restaurants", "Delivery menu updates, supplier invoices and customer enquiries."],
    ["Liquor stores", "/industries/liquor-stores", "Vendor invoices, product data and price-list updates."],
    ["Salons", "/industries/salons", "Booking profiles, service menus and message follow-ups."],
    ["Online stores", "/services/e-commerce-order-processing-support", "Product listings, order queues and returns administration."],
  ],
  costFactors: [
    "Hours or task volume each month",
    "The type of work, from data entry to platform management",
    "How quickly you need replies, and in which time zone",
    "The tools and accounts involved",
  ],
  costNote: "Virtual assistants are usually priced by the hour, by a monthly plan or by the project. Biz3X quotes virtual assistant support for your tasks, and agrees the scope and price in writing before any work begins.",
  faqs: [
    ["What does a virtual assistant do for a small business?", "A virtual assistant handles repeatable admin remotely: email, scheduling, follow-ups, data entry, document filing, listing updates and simple reports. You set the priorities and keep the final decisions."],
    ["How much does a virtual assistant cost?", "It depends on the hours or task volume, the type of work and the response times you need. Biz3X does not use one flat price for virtual assistant support. Tell us the tasks and we will send a written quote before you commit."],
    ["What is the difference between a virtual assistant and back-office support?", "A virtual assistant usually covers day-to-day admin such as email and scheduling. Back-office support services go further into processes such as invoice processing, inventory records and reporting. Biz3X can combine both in one agreed scope."],
    ["Do you work with businesses in the US and the UK?", "Yes. Biz3X works remotely with small businesses in both countries. Working hours and response times are agreed in your proposal."],
    ["Is it safe to give a virtual assistant access to my accounts?", "Share access through staff or delegate roles instead of passwords wherever a platform allows it, and give only the permissions the work needs. Payments, contracts and other sensitive approvals stay with you."],
  ],
};

// The same content as simple sections, used for the HTML written at build time and for llms-full.txt.
export const webDesign2027Sections = [
  { h: "6 web design trends for 2027 worth using", items: webDesign2027.trends.map(([t, x]) => [t, x]) },
  { h: "What to skip", items: webDesign2027.skip.map((x) => ["", x]) },
  { h: "Website design ideas by business type", items: webDesign2027.industries.map(([t, href, x]) => [t, x, href]) },
  { h: "2027 website checklist", items: webDesign2027.checklist.map((x) => ["", x]) },
];
export const virtualAssistantSections = [
  { h: "What a virtual assistant can do for you", items: virtualAssistant.tasks },
  { h: "How much does a virtual assistant cost?", p: virtualAssistant.costNote, items: virtualAssistant.costFactors.map((x) => ["", x]) },
  { h: "Virtual assistant support by business type", items: virtualAssistant.industries.map(([t, href, x]) => [t, x, href]) },
];
