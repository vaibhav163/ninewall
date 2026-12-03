// Resolved page content + SEO meta for the public site.
//
// Source of truth at runtime: PAGE_CONTENT (src/data/content.js, generated
// from server/data/content.json — edited in the admin panel under
// "Page Content / SEO"). Every field is merged over DEFAULT_CONTENT
// (src/data/defaults.js): a field that is missing, not a string, or empty /
// whitespace-only in the panel data falls back to the hard-coded default,
// so a page can never render a blank title or an empty section.
import { PAGE_CONTENT } from "../data/content.js";
import { DEFAULT_CONTENT } from "../data/defaults.js";

const stored = PAGE_CONTENT && typeof PAGE_CONTENT === "object" ? PAGE_CONTENT : {};
const D = DEFAULT_CONTENT;

// A stored string wins only when it has real (non-whitespace) content.
const pick = (v, fallback) => (typeof v === "string" && v.trim() ? v : fallback);

function metaMap(storedMap, defaultMap) {
  const out = {};
  for (const [key, def] of Object.entries(defaultMap || {})) {
    const s = (storedMap && storedMap[key]) || {};
    out[key] = { title: pick(s.title, def.title), description: pick(s.description, def.description) };
  }
  return out;
}

function resolveFaqs() {
  const list = Array.isArray(stored.faqs) ? stored.faqs : [];
  const clean = list
    .filter((f) => f && typeof f.q === "string" && typeof f.a === "string" && f.q.trim() && f.a.trim())
    .map((f) => ({ q: f.q.trim(), a: f.a.trim() }));
  return clean.length ? clean : D.faqs;
}

function resolveWhyYamuna() {
  const list = Array.isArray(stored.home?.whyYamuna) ? stored.home.whyYamuna : [];
  return D.home.whyYamuna.map((def, i) => {
    const s = list[i] || {};
    return { title: pick(s.title, def.title), text: pick(s.text, def.text) };
  });
}

function resolveParagraphs() {
  const list = Array.isArray(stored.about?.paragraphs) ? stored.about.paragraphs : [];
  const clean = list.filter((p) => typeof p === "string" && p.trim());
  return clean.length ? clean : D.about.paragraphs;
}

function resolveAreas() {
  const out = {};
  for (const [slug, def] of Object.entries(D.areas)) {
    out[slug] = { intro: pick(stored.areas?.[slug]?.intro, def.intro) };
  }
  return out;
}

export const CONTENT = {
  meta: metaMap(stored.meta, D.meta),
  metaAreas: metaMap(stored.metaAreas, D.metaAreas),
  metaBuilders: metaMap(stored.metaBuilders, D.metaBuilders),
  home: {
    heroHeading: pick(stored.home?.heroHeading, D.home.heroHeading),
    heroHeadingAccent: pick(stored.home?.heroHeadingAccent, D.home.heroHeadingAccent),
    heroTagline: pick(stored.home?.heroTagline, D.home.heroTagline),
    heroSubheading: pick(stored.home?.heroSubheading, D.home.heroSubheading),
    whyYamuna: resolveWhyYamuna(),
  },
  areas: resolveAreas(),
  about: { paragraphs: resolveParagraphs() },
  contact: { intro: pick(stored.contact?.intro, D.contact.intro) },
  faqs: resolveFaqs(),
};

// Convenience: the homepage FAQ list (visible list + FAQPage JSON-LD).
export const HOME_FAQS = CONTENT.faqs;
