import { SITE, DOMAIN } from "../config.js";

export function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function buildHead({ title, desc, path, ogImage, robots, lds = [] }) {
  const robotsMeta = robots || "index, follow, max-image-preview:large, max-snippet:-1";
  const og = ogImage || DOMAIN + SITE.images.og;
  const ldHtml = lds
    .map((ld) => `<script type="application/ld+json">${JSON.stringify(ld)}</script>`)
    .join("");
  return `<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="${esc(robotsMeta)}">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${DOMAIN}${path}">
<meta property="og:type" content="website"><meta property="og:site_name" content="${esc(SITE.siteName)}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${DOMAIN}${path}"><meta property="og:image" content="${esc(og)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${esc(og)}">
<link rel="icon" href="/favicon.ico?v=20261221" sizes="any">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16.png?v=20261221">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png?v=20261221">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=20261221">
<link rel="manifest" href="/site.webmanifest?v=20261221">
${ldHtml}`;
}

export function breadcrumbLd(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: DOMAIN + path,
    })),
  };
}

export function faqLd(faqs) {
  if (!faqs || !faqs.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}
