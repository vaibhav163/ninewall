// Site catalog data: cities, builders and the buying journey.
// Hand-maintained in code (not admin-editable). Page text, SEO meta and the
// homepage FAQs live in ./content.js (generated from the admin panel's
// Page Content / SEO section) with fallbacks in ./defaults.js.
export const CITIES = [
  {
    slug: "yamuna-expressway",
    name: "Yamuna Expressway",
    h1: "Projects on Yamuna Expressway",
    tagline: "Our main focus — the Jewar Airport corridor",
    desc: "Residential, commercial and plot projects along the Yamuna Expressway corridor near the upcoming Noida International Airport at Jewar, including Sector 22D, 22A, 25, 19 and 18.",
    intro:
      "The Yamuna Expressway corridor is where the Ninewall Realty team is based. The corridor connects Greater Noida to Agra and is anchored by the upcoming Noida International Airport at Jewar, the Film City belt and a series of planned residential sectors such as 22D, 22A, 25, 19 and 18. Our team covers projects from every builder active on this corridor — not only our partner builders — and will always tell you plainly which details are verified from official documents and which are still to be confirmed.",
  },
  {
    slug: "noida",
    name: "Noida",
    h1: "Projects in Noida",
    tagline: "Sector 150, Expressway sectors and central Noida",
    desc: "Apartments, villas and commercial projects across Noida — Sector 150, Sector 43, 44, 146, 152, 119, 93A and the Noida Expressway belt.",
    intro:
      "Noida's planned sector grid, metro network and expressway connectivity make it one of the most established residential markets in NCR. This page lists the Noida projects our desk actively covers, with prices and RERA details shown exactly as published by the developer where available, and clearly marked where they are still on request.",
  },
  {
    slug: "greater-noida",
    name: "Greater Noida",
    h1: "Projects in Greater Noida",
    tagline: "Full city coverage — Pari Chowk to Greater Noida West",
    desc: "All covered projects across Greater Noida — Sector 12, Pari Chowk, Omicron, Zeta, Alpha, Sector MU and Greater Noida West / Techzone.",
    intro:
      "We cover Greater Noida in full: the Pari Chowk and Knowledge Park side, the Omicron / Zeta / Alpha sectors, Sector 12 and MU, and the Greater Noida West (Noida Extension) and Techzone belt. Projects from every major builder active in the city are listed here, with honest pricing and RERA notes.",
  },
  {
    slug: "ghaziabad",
    name: "Ghaziabad",
    h1: "Projects in Ghaziabad",
    tagline: "Full city coverage — Siddharth Vihar to Raj Nagar Extension",
    desc: "All covered projects across Ghaziabad — Siddharth Vihar, Wave City / NH-24, Raj Nagar Extension, Indirapuram, Vaishali and Crossings Republik / NH-9.",
    intro:
      "We cover the whole of Ghaziabad: Siddharth Vihar on NH-24, Wave City, Raj Nagar Extension, the established Indirapuram and Vaishali neighbourhoods, and Crossings Republik on NH-9. Every project our desk covers in the city is listed here, whoever the builder is.",
  },
  {
    slug: "delhi",
    name: "Delhi",
    h1: "Projects in Delhi",
    tagline: "Premium residences in the capital",
    desc: "Covered residential projects in Delhi, including Connaught Place and Okhla.",
    intro:
      "Our Delhi coverage focuses on the premium residential projects our desk actively handles in the capital. Prices and RERA details are shown exactly as published by the developer.",
  },
];

export const BUILDERS = [
  { name: "Ace Group", logo: "/images/builders/ace-group.png", note: "Yamuna Expressway, Noida and Greater Noida projects" },
  { name: "Eldeco Group", logo: "/images/builders/eldeco-group.png", note: "Noida, Greater Noida and Yamuna Expressway projects" },
  { name: "ATS Group", logo: "/images/builders/ats-group.png", note: "Noida, Greater Noida and Yamuna Expressway projects" },
  { name: "Gaurs Group", logo: "/images/builders/gaurs-group.png", note: "Greater Noida, Ghaziabad and Yamuna City projects" },
  { name: "Godrej Properties", logo: "/images/builders/godrej-properties.svg", note: "Noida, Greater Noida and Delhi projects" },
  { name: "Arihant Group", logo: "/images/builders/arihant-group.png", note: "Greater Noida, Ghaziabad and Yamuna Expressway projects" },
];

export const JOURNEY = [
  ["Talk to Us", "Your budget, needs and purpose — home or investment."],
  ["Shortlist", "Projects matched to you, with honest notes."],
  ["Compare", "Prices, RERA status and locations side by side."],
  ["Site Visit", "Visit the shortlisted projects with our local team."],
  ["Verify", "RERA, documents and payment terms checked with you."],
  ["Book", "Booking and paperwork support, step by step."],
  ["After Booking", "Updates and support until possession."],
];
