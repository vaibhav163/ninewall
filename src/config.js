// ============ SITE CONFIG — edit everything from here ============
// DOMAIN: the domain is NOT finalized yet. Change it in THIS ONE PLACE
// (and in server/.env if the backend needs absolute URLs) when ready.
export const SITE = {
  siteName: "Ninewall Realty Private Limited",
  brand: "NINEWALL REALTY LIMITED",
  domain: "https://www.ninewall.in",
  phoneDisplay: "+91 8799756026",
  phone: "8799756026",
  phoneIntl: "918799756026",
  whatsapp: "918799756026",
  email: "",
  // EmailJS — fallback lead route, the shared account used on the user's
  // other real-estate sites. Primary lead route is the backend API
  // (POST /api/enquiries); EmailJS is used only if the API is unreachable.
  emailjs: {
    serviceId: "service_fkmfynb",
    templateId: "template_bdjcyq6",
    publicKey: "xLfYDZXLlR6IeQ-C6",
    apiUrl: "https://api.emailjs.com/api/v1.0/email/send",
  },
  ga4Id: "", // TODO: paste GA4 measurement ID (G-XXXXXXX)
  metaPixelId: "", // TODO: paste Meta Pixel ID
  images: {
    logo: "/images/site/logo.jpg",
    og: "/images/site/og.jpg",
    homeHero: "/images/site/rep-1.webp",
    // Homepage hero banner video — a 3.0s seamless loop (see
    // files/Hero-Video-Note-Ninewall.md for the source credit + how to
    // replace it). Swap these three paths to change the hero media.
    heroVideoWebm: "/videos/hero-luxury.webm",
    heroVideoMp4: "/videos/hero-luxury.mp4",
    heroPoster: "/images/site/hero-poster.webp",
  },
};

export const DOMAIN = SITE.domain;
export const PHONE = SITE.phone;
export const WA = SITE.whatsapp;
export const DISCLAIMER =
  "Ninewall Realty Private Limited is a real estate advisory company. Project information on this website is for general information only and may change without notice. Prices, availability and RERA registration details should be verified on the official UP RERA portal (up-rera.in) and with the respective developer before making any decision.";
