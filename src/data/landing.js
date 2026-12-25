// SEO landing pages (added 2026-12-25, preview): site-wide 2/3/4/5 BHK,
// Residential and Commercial pages. Matches come ONLY from the recorded
// project data — BHK from the `config` text, Residential/Commercial from
// the recorded `type`. Nothing is invented: prices/RERA render exactly as
// stored on each project (Price on Request / verify on UP RERA where the
// record has none).
import { PROJECTS } from "./projects.js";

// BHK numbers recorded in a project's config text, e.g.
// "3 & 4 BHK apartments" -> [3,4]; "2–4 BR Apartments" -> [2,3,4];
// "1, 2, 3 & 4+ BHK residences" -> [1,2,3,4]; "3 & 3.5 BHK" -> [3].
export function projectBhks(p) {
  const s = String(p.config || "").toLowerCase();
  const out = new Set();
  for (const m of s.matchAll(/(\d)\s*[–—-]\s*(\d)\s*(?:bhk|br\b)/g)) {
    for (let i = Number(m[1]); i <= Number(m[2]); i++) out.add(i);
  }
  for (const m of s.matchAll(/([\d.,\s&+]+?)\s*(?:bhk|br\b)/g)) {
    for (const n of m[1].matchAll(/\d+(?:\.\d+)?/g)) {
      const v = parseFloat(n[0]);
      if (Number.isInteger(v)) out.add(v);
    }
  }
  return [...out];
}

const AREAS = "Yamuna Expressway, Noida, Greater Noida, Ghaziabad and Delhi";

function bhkPage(n) {
  return {
    slug: `${n}-bhk-flats`,
    path: `/${n}-bhk-flats`,
    label: `${n} BHK Flats`,
    h1: `${n} BHK Flats in Noida, Greater Noida & Yamuna Expressway`,
    title: `${n} BHK Flats in Noida, Greater Noida & Yamuna Expressway | Ninewall Realty`,
    desc: `Browse ${n} BHK flats and residences across ${AREAS} with Ninewall Realty — real listed projects, prices as published by developers or Price on Request, RERA details on every card. Call +91 8799756026.`,
    intro: `Every project below lists a ${n} BHK configuration in its recorded details. The list covers all our areas — Yamuna Expressway (our main focus), Noida, Greater Noida, Ghaziabad and Delhi — and every builder we track, not only our partner builders. Prices are shown exactly as published by the developer where available, otherwise Price on Request; RERA numbers are shown where recorded and marked for verification on the UP RERA portal where they are not.`,
    match: (p) => p.type !== "Commercial" && projectBhks(p).includes(n),
    emptyNote: `We do not currently list a project with a recorded ${n} BHK configuration.`,
  };
}

export const LANDING_PAGES = [
  bhkPage(2),
  bhkPage(3),
  bhkPage(4),
  bhkPage(5),
  {
    slug: "residential-projects",
    path: "/residential-projects",
    label: "Residential Projects",
    h1: "Residential Projects in Noida, Greater Noida & Yamuna Expressway",
    title: "Residential Projects in Noida, Greater Noida & Yamuna Expressway | Ninewall Realty",
    desc: `Browse residential projects — flats, apartments, villas and independent floors — across ${AREAS} with Ninewall Realty. Prices as published by developers or Price on Request. Call +91 8799756026.`,
    intro: `All residential projects our desk currently lists across Yamuna Expressway (our main focus), Noida, Greater Noida, Ghaziabad and Delhi — apartments, villas and independent floors from every builder we track. Prices are shown exactly as published by the developer where available, otherwise Price on Request; RERA numbers are shown where recorded and marked for verification on the UP RERA portal where they are not.`,
    match: (p) => p.type === "Residential",
    emptyNote: "We do not currently list a residential project.",
  },
  {
    slug: "commercial-projects",
    path: "/commercial-projects",
    label: "Commercial Projects",
    h1: "Commercial Projects in Noida, Greater Noida & Yamuna Expressway",
    title: "Commercial Projects in Noida, Greater Noida & Yamuna Expressway | Ninewall Realty",
    desc: `Browse commercial projects — retail shops, office spaces and commercial studios — across ${AREAS} with Ninewall Realty. Prices as published by developers or Price on Request. Call +91 8799756026.`,
    intro: `All commercial projects our desk currently lists across Yamuna Expressway (our main focus), Noida, Greater Noida, Ghaziabad and Delhi — retail, office spaces and commercial studios from every builder we track. Prices are shown exactly as published by the developer where available, otherwise Price on Request; RERA numbers are shown where recorded and marked for verification on the UP RERA portal where they are not. Commercial returns are never guaranteed — verify lease and possession terms in writing before booking.`,
    match: (p) => p.type === "Commercial",
    emptyNote: "We do not currently list a commercial project.",
  },
];

export const landingByPath = Object.fromEntries(LANDING_PAGES.map((l) => [l.path, l]));
export const landingMatches = (page) => PROJECTS.filter(page.match);

export function landingFaqs(page, count) {
  return [
    {
      q: `How many ${page.label.toLowerCase()} does Ninewall Realty currently list?`,
      a: count
        ? `This page currently lists ${count} matching project(s) across Yamuna Expressway, Noida, Greater Noida, Ghaziabad and Delhi. The list is generated from our live project data, so it changes as projects are added or updated.`
        : `We do not currently list a matching project on this page. Call us on +91 8799756026 — our desk covers more projects than any single listing page.`,
    },
    {
      q: "Are the prices on this page final?",
      a: "Prices are shown exactly as published by the developer where available; where a developer has not published a price, the card says Price on Request. Always confirm the current price, availability and payment terms with the developer before booking.",
    },
    {
      q: "How do I verify a project's RERA registration?",
      a: "Where we have recorded a RERA number it is shown on the project card. Where it is not recorded, the card asks you to verify on the official UP RERA portal (up-rera.in). Please verify every project's registration there before making any payment.",
    },
    {
      q: "How do I book a site visit?",
      a: "Call or WhatsApp Ninewall Realty on +91 8799756026, or use the enquiry form on this page and select the project you are interested in. Our Yamuna Expressway team will arrange the visit with you.",
    },
  ];
}
