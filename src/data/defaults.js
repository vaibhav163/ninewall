// Hard-coded DEFAULT page content + SEO meta for Ninewall Realty.
//
// These are the exact strings the website shipped with. The admin panel's
// "Page Content / SEO" section (server/data/content.json, generated into
// ./content.js) can override any of them; any field left empty or missing
// there falls back to the value here (see src/lib/site-content.js), so a
// page can never render a blank title or an empty section.
import { CITIES, BUILDERS } from "./catalog.js";

export const builderSlug = (name) =>
  String(name || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export const DEFAULT_CONTENT = {
  meta: {
    home: {
      title: "Ninewall Realty — Projects on Yamuna Expressway, Noida, Greater Noida, Ghaziabad & Delhi",
      description:
        "Ninewall Realty Private Limited: compare projects from every major builder on the Yamuna Expressway (main focus), Noida, Greater Noida, Ghaziabad and Delhi. Honest prices, RERA notes, site visits. Call +91 8799756026.",
    },
    projects: {
      title: "All Projects — Yamuna Expressway, Noida, Greater Noida, Ghaziabad, Delhi | Ninewall Realty",
      description:
        "Search and filter all covered projects by city, builder, status and type. Prices as published by developers, otherwise Price on Request.",
    },
    areasHub: {
      title: "Projects by Area — Yamuna Expressway, Noida, Greater Noida, Ghaziabad & Delhi | Ninewall Realty",
      description:
        "Browse covered projects by area — Yamuna Expressway, Noida, Greater Noida, Ghaziabad and Delhi — with prices as published by developers and RERA notes.",
    },
    builders: {
      title: "Builders We Work With — Ace, Eldeco, ATS, Gaurs, Godrej, Arihant | Ninewall Realty",
      description:
        "Ninewall Realty works directly with Ace Group, Eldeco Group, ATS Group, Gaurs Group, Godrej Properties and Arihant Group — and lists projects from every major builder in its areas.",
    },
    blogs: {
      title: "Blogs — Yamuna Expressway & NCR Property Guides | Ninewall Realty",
      description:
        "Honest guides on buying on the Yamuna Expressway, Jewar Airport corridor and RERA checks before booking.",
    },
    news: {
      title: "News | Ninewall Realty",
      description:
        "News and announcements from Ninewall Realty Private Limited — Yamuna Expressway, Noida, Greater Noida, Ghaziabad and Delhi real estate.",
    },
    events: {
      title: "Upcoming Events | Ninewall Realty",
      description:
        "Upcoming site-visit weekends and buyer meets by Ninewall Realty. Dates to be announced — register your interest.",
    },
    about: {
      title: "About Ninewall Realty Private Limited",
      description:
        "Ninewall Realty Private Limited is a real estate advisory company based on the Yamuna Expressway corridor, covering Noida, Greater Noida, Ghaziabad and Delhi.",
    },
    contact: {
      title: "Contact Ninewall Realty — +91 8799756026",
      description:
        "Call or WhatsApp Ninewall Realty on +91 8799756026 for projects on Yamuna Expressway, Noida, Greater Noida, Ghaziabad and Delhi.",
    },
  },
  metaAreas: Object.fromEntries(
    CITIES.map((c) => [c.slug, { title: `${c.h1} | Ninewall Realty`, description: c.desc }])
  ),
  metaBuilders: Object.fromEntries(
    BUILDERS.map((b) => [builderSlug(b.name), { title: `${b.name} Projects | Ninewall Realty`, description: b.note }])
  ),
  home: {
    heroHeading: "Homes, Plots & Commercial Projects",
    heroHeadingAccent: "Across NCR's Fastest-Growing Corridors",
    heroTagline: "Property guidance you can verify — prices and RERA, in writing",
    heroSubheading:
      "Projects from every major builder on the Yamuna Expressway and across Noida, Greater Noida, Ghaziabad and Delhi — shortlisted for your budget, compared honestly, with nothing invented.",
    whyYamuna: [
      { title: "Jewar Airport", text: "The upcoming Noida International Airport anchors this corridor." },
      { title: "Expressway Connectivity", text: "Direct road links towards Noida, Greater Noida, Delhi and Agra." },
      { title: "Film City Belt", text: "Planned development around Sector 21 adds to the corridor's growth story." },
      { title: "Team Based Here", text: "Our main team works on this corridor — local visits and ground guidance." },
    ],
  },
  areas: Object.fromEntries(CITIES.map((c) => [c.slug, { intro: c.intro }])),
  about: {
    paragraphs: [
      "Ninewall Realty Private Limited is a real estate advisory company whose main team is based on the Yamuna Expressway corridor. We help buyers compare projects across the Yamuna Expressway, Noida, Greater Noida, Ghaziabad and Delhi — from every major builder active in these areas, not only the builders we work with directly (Ace, Eldeco, ATS, Gaurs, Godrej and Arihant).",
      "Our rule is simple: we print only what we can verify. Prices come from developer-published price lists or stay \"Price on Request\"; RERA numbers come from official builder documents or stay marked for verification on the UP RERA portal. No promised returns, no invented numbers.",
      "Talk to our desk on +91 8799756026 (call or WhatsApp).",
    ],
  },
  contact: {
    intro: "Main focus area: Yamuna Expressway corridor. We also cover Noida, Greater Noida, Ghaziabad and Delhi.",
  },
  faqs: [
    {
      q: "Which are the best locations to buy property in Noida?",
      a: "Noida Expressway, Greater Noida West and Yamuna Expressway are among the most popular locations for residential property and real estate investment. Ninewall Realty covers all three, with our main team based on the Yamuna Expressway corridor.",
    },
    {
      q: "What types of properties are available for sale?",
      a: "We help buyers explore 2, 3 and 4 BHK flats, luxury apartments, residential plots and commercial properties from leading builders across Noida, Greater Noida, Ghaziabad, Delhi and the Yamuna Expressway.",
    },
    {
      q: "Is Yamuna Expressway a good location for property investment?",
      a: "Yamuna Expressway offers promising investment potential due to infrastructure development, connectivity to the upcoming Noida International Airport at Jewar and upcoming residential projects along the corridor. Our team can walk you through the sectors and projects in detail.",
    },
    {
      q: "How can I get the latest property prices and floor plans?",
      a: "Contact our property experts on +91 8799756026 to get the latest price lists, floor plans, brochures, payment plans and RERA details for any project listed on this website.",
    },
    {
      q: "How can I schedule a property site visit?",
      a: "Simply contact us through phone, WhatsApp or our website enquiry form to arrange a site visit and property consultation at a time that suits you.",
    },
  ],
};
