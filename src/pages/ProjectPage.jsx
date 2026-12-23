import React from "react";
import { Link } from "react-router-dom";
import { PROJECTS } from "../data/projects.js";
import { CITIES } from "../data/catalog.js";
import ProjectCard from "../components/ProjectCard.jsx";
import ContentBlocks from "../components/ContentBlocks.jsx";
import EnquiryForm from "../components/EnquiryForm.jsx";
import { EmiCalculator } from "./HomePage.jsx";
import { enquireProject } from "../components/Layout.jsx";
import { SITE } from "../config.js";
import { track } from "../lib/lead.js";

// Representative filler images (site stock) used to complete a project's
// gallery when the project has few official photos. They are always labelled
// as representative on the page — never presented as the project's own photos.
const FILLER_POOL = [
  "/images/content/living-luxury.webp",
  "/images/content/dining-luxury.webp",
  "/images/site/rep-1.webp",
  "/images/content/marble-living.webp",
  "/images/site/rep-3.webp",
  "/images/content/shelf-luxury.webp",
  "/images/site/rep-4.webp",
  "/images/content/tv-lounge-luxury.webp",
  "/images/site/rep-2.webp",
  "/images/content/window-living.webp",
  "/images/content/loft-living.webp",
];

// Indicative feature lists by project type — generic to the type, shown with
// an "indicative" note on the page; never a project's confirmed amenities.
const AMENITIES = {
  Residential: [
    "Lift",
    "Power backup",
    "Car parking",
    "Gated security",
    "Clubhouse",
    "Swimming pool",
    "Landscaped greens",
    "Kids' play area",
    "Walking / jogging track",
    "24×7 water supply",
  ],
  Plots: [
    "Plotted development",
    "Wide internal roads",
    "Gated entry",
    "Water & electricity utilities",
    "Street lighting",
    "Green / open spaces",
    "Clear, demarcated plots",
    "Authority-sector layout",
  ],
  Commercial: [
    "Retail frontage",
    "Visitor parking",
    "Power backup",
    "High-footfall zone",
    "Lift / escalator access",
    "Signage visibility",
    "Food & retail mix nearby",
    "Wide frontage roads",
  ],
};

// Qualitative location themes per area — taken only from the CITIES data
// (desc / intro / tagline) already on this site. No distances or timings.
const LOCATION_POINTS = {
  "yamuna-expressway": [
    "On the Yamuna Expressway corridor, which connects Greater Noida towards Agra",
    "In the influence zone of the upcoming Noida International Airport at Jewar",
    "Part of the planned YEIDA sector belt — Sectors 22D, 22A, 25, 19 and 18",
    "Near the Film City belt and other planned developments along the corridor",
  ],
  noida: [
    "In Noida's planned sector grid, with the metro network across the city",
    "Expressway-side sectors offer quick access to the Noida Expressway belt",
    "Established sectors come with lived-in markets, schools and daily services",
    "Sector 150 side is known for low-density development and green surroundings",
  ],
  "greater-noida": [
    "Covers the Pari Chowk and Knowledge Park side as well as Greater Noida West",
    "Wide, planned sector roads across the Omicron, Zeta, Alpha, MU and Sector 12 belts",
    "Greater Noida West / Techzone is one of NCR's largest housing belts",
    "A mix of ready, under-construction and new-launch projects to compare in person",
  ],
  ghaziabad: [
    "Belts along NH-24 and NH-9, including Siddharth Vihar and Wave City",
    "Raj Nagar Extension is a large planned residential belt of its own",
    "Indirapuram and Vaishali are established, fully lived-in neighbourhoods",
    "Crossings Republik offers a self-contained township-style setting",
  ],
  delhi: [
    "Residential pockets in the capital, including Connaught Place and Okhla",
    "Established neighbourhoods with mature social infrastructure",
    "City-wide metro and road connectivity typical of Delhi addresses",
  ],
};

export function projectFaqs(p) {
  return [
    {
      q: `What is the price of ${p.name}?`,
      a:
        p.price === "Price on Request"
          ? `The developer has not published a price for ${p.name} that we can quote here, so this page honestly shows Price on Request. Call or WhatsApp us on ${SITE.phoneDisplay} for the current price list.`
          : `${p.name} is published by the developer from ${p.price}. Final pricing, payment plans and availability are confirmed on enquiry.`,
    },
    {
      q: `Is ${p.name} RERA registered?`,
      a: p.rera
        ? `${p.name} carries the RERA registration ${p.rera}, as published in official builder documents. You can cross-check it on the official UP RERA portal (up-rera.in).`
        : `We have not printed a RERA number for ${p.name} because we could not verify one from official builder documents. Please verify the project's registration on the official UP RERA portal (up-rera.in) before booking.`,
    },
    {
      q: `Where is ${p.name} located?`,
      a: `${p.name} is located at ${p.location}. Our team can arrange a site visit and walk you through the locality in person.`,
    },
    {
      q: "How do I enquire?",
      a: `Use the enquiry form on this page, call us on ${SITE.phoneDisplay}, or message us on WhatsApp. Our desk will call you back with details.`,
    },
  ];
}

export default function ProjectPage({ p }) {
  const related = PROJECTS.filter((x) => x.city === p.city && x.slug !== p.slug).slice(0, 3);
  const city = CITIES.find((c) => c.slug === p.city);
  // Gallery: official project photos first (hero + gallery files), then
  // clearly-labelled representative fillers until there are at least 5.
  const official = [p.image, ...(p.gallery || [])].map((src) => ({ src, rep: false }));
  const usedFiller = official.length < 5;
  let gallery = official.slice(0, 6);
  if (usedFiller) {
    const seed = [...p.slug].reduce((a, ch) => a + ch.charCodeAt(0), 0);
    const rotated = FILLER_POOL.map((_, i) => FILLER_POOL[(seed + i) % FILLER_POOL.length]);
    for (const src of rotated) {
      if (gallery.length >= 6) break;
      if (!gallery.some((g) => g.src === src)) gallery.push({ src, rep: true });
    }
  }
  const amenities = AMENITIES[p.type] || AMENITIES.Residential;
  const locationPoints = LOCATION_POINTS[p.city] || [];
  const overview = `${p.name} is a ${p.type.toLowerCase()} project by ${p.builder} at ${p.location}. It is currently listed as ${p.status.toLowerCase()} in our coverage of ${p.cityName}. ${
    p.config ? `The project offers ${p.config}. ` : ""
  }This page shows only details we can stand behind: ${
    p.price === "Price on Request"
      ? "the developer has not published a price we can quote, so the price is shown as Price on Request"
      : `the developer-published price is ${p.price}`
  }, and ${
    p.rera ? `the RERA registration ${p.rera} from official builder documents` : "RERA details are to be verified on the official UP RERA portal, and this page says so plainly"
  }. For the current price list, availability and a site visit, talk to our desk on ${SITE.phoneDisplay}.`;
  return (
    <>
      <section className="proj-hero">
        <img src={p.image} alt={`${p.name} — ${p.imageRepresentative ? "representative photo" : "project photo"}`} height="340" />
        <div className="proj-thumbs" aria-hidden="true">
          {gallery.slice(0, 4).map((g, i) => (
            <img key={i} src={g.src} alt="" loading="lazy" height="90" />
          ))}
        </div>
        <div className="proj-hero-text">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link> / <Link to="/projects">Projects</Link> /{" "}
            <Link to={`/areas/${p.city}`}>{p.cityName}</Link> / <span>{p.name}</span>
          </nav>
          <h1>{p.name}</h1>
          <p>
            {p.location} · by {p.builder}
          </p>
          <span className="badge static">{p.status}</span>{" "}
          <span className="badge static gold">{p.price}</span>
          {p.imageRepresentative && <p className="small">Photo: representative imagery of similar developments.</p>}
        </div>
      </section>
            <section className="section titlebar-wrap">
        <div className="titlebar">
          <div className="titlebar-price">
            <span>Price</span>
            <b>{p.price}</b>
          </div>
          <div className="titlebar-item">
            <span>RERA</span>
            <b>{p.rera || "Verify on UP RERA portal"}</b>
          </div>
          <div className="titlebar-item">
            <span>Status</span>
            <b>{p.status}</b>
          </div>
          <div className="titlebar-item">
            <span>Configuration</span>
            <b>{p.config || "On Request"}</b>
          </div>
          <button className="btn btn-navy" type="button" onClick={() => enquireProject(p.slug)}>
            Contact →
          </button>
        </div>
      </section>
      <section className="section proj-grid">
        <div className="proj-main">
          <h2>Overview — Project Information</h2>
          <table className="info-table">
            <tbody>
              <tr>
                <th>Project</th>
                <td>{p.name}</td>
              </tr>
              <tr>
                <th>Builder</th>
                <td>{p.builder}</td>
              </tr>
              <tr>
                <th>Location</th>
                <td>{p.location}</td>
              </tr>
              <tr>
                <th>Type</th>
                <td>{p.type}</td>
              </tr>
              <tr>
                <th>Status</th>
                <td>{p.status}</td>
              </tr>
              <tr>
                <th>Configuration</th>
                <td>{p.config || "On Request"}</td>
              </tr>
              <tr>
                <th>Price</th>
                <td>{p.price}</td>
              </tr>
              <tr>
                <th>RERA</th>
                <td>{p.rera || "Verify on UP RERA portal (up-rera.in)"}</td>
              </tr>
              <tr>
                <th>Possession</th>
                <td>{p.possession || "On Request — as per developer / RERA record"}</td>
              </tr>
            </tbody>
          </table>
          <h2>About {p.name}</h2>
          <p>{overview}</p>
          {city && (
            <p>
              {p.cityName} — {city.tagline.charAt(0).toLowerCase() + city.tagline.slice(1)}. {city.desc}
            </p>
          )}
          <p>
            If you are considering {p.name}, our desk can arrange a site visit, share the current price list on a call,
            and walk you through the RERA record and payment terms before you decide — no obligation to book.
          </p>
          {/* Admin-added sections placed after the About / overview text. */}
          <ContentBlocks blocks={p.blocks} position="after-overview" />
          <h2>Highlights</h2>
          <ul>
            <li>
              {p.type} project by {p.builder} at {p.location}
            </li>
            <li>Status: {p.status}</li>
            {p.config && <li>Configuration: {p.config}</li>}
            <li>Price: {p.price}</li>
            <li>{p.rera ? `RERA: ${p.rera}` : "RERA: verify on the official UP RERA portal before booking"}</li>
          </ul>
          <h2>Gallery</h2>
          <div className="gallery">
            {gallery.map((g, i) => (
              <img
                key={i}
                src={g.src}
                alt={g.rep ? `Representative image — not a photo of ${p.name}` : `${p.name} gallery image ${i + 1}`}
                loading="lazy"
                height="220"
              />
            ))}
          </div>
          {(p.imageRepresentative || usedFiller) && (
            <p className="small">
              Some images above are representative imagery of similar developments, shown so you can judge the style of
              the area. For actual project photos, ask our desk on a call or during your site visit.
            </p>
          )}
          {/* Admin-added sections placed after the photo gallery. */}
          <ContentBlocks blocks={p.blocks} position="after-gallery" />
          <h2>Features &amp; Amenities</h2>
          <p className="small">
            Indicative — amenities vary by project; please confirm with the developer during your site visit.
          </p>
          <ul className="amenity-grid">
            {amenities.map((a) => (
              <li key={a}>
                <span aria-hidden="true">✓</span> {a}
              </li>
            ))}
          </ul>
          {/* Admin-added sections placed after Features & Amenities. */}
          <ContentBlocks blocks={p.blocks} position="after-amenities" />
          <h2>Price &amp; Payment Plans</h2>
          <p>
            {p.price === "Price on Request"
              ? `The developer has not published a price for ${p.name} that we can quote here, so this page honestly shows Price on Request. Call or WhatsApp us on ${SITE.phoneDisplay} and our desk will share the current price list, payment plan and availability on a call — no invented numbers.`
              : `${p.name} is published by the developer from ${p.price}. Final pricing, floor-wise charges, payment plans and availability change from time to time and are confirmed by our desk on enquiry.`}
          </p>
          <p>Planning a home loan for this project? Use the EMI calculator on this page to estimate your monthly payment before you book.</p>
          <h2>Location Advantages</h2>
          <p>
            {p.name} is located at {p.location}, within our {p.cityName} coverage area. What generally works in favour
            of this side of the city:
          </p>
          <ul className="loc-list">
            {locationPoints.map((pt) => (
              <li key={pt}>{pt}</li>
            ))}
          </ul>
          <p>
            Localities here are judged by our team on the ground — road connectivity, everyday services and the stage of
            surrounding development — rather than on brochure claims. Tell our desk what matters to you (commute,
            schools, rental demand or long-term holding) and we will walk you through how this location fits, honestly.
          </p>
          {/* Admin-added sections placed after Location Advantages,
              before the FAQs. */}
          <ContentBlocks blocks={p.blocks} position="after-location" />
          <h2>Frequently Asked Questions</h2>
          <div className="faq-list">
            {projectFaqs(p).map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
          {/* Extra sections added from the admin panel for THIS project
              (heading / text / bullets) placed at the end of the page.
              Empty list renders nothing. */}
          <ContentBlocks blocks={p.blocks} position="end" />
        </div>
        <aside className="proj-side">
          <div className="sticky-form">
            <h3>Enquire about {p.name}</h3>
            <EnquiryForm project={p.name} />
          </div>
          <div className="side-emi">
            <EmiCalculator />
          </div>
        </aside>
      </section>
      <section className="section site-visit-band">
        <div>
          <h2>Book a Site Visit for {p.name}</h2>
          <p>See the project and the locality in person with our team — no charge, no obligation to book.</p>
        </div>
        <div className="hero-ctas">
          <a
            className="btn btn-blue"
            href={`tel:+${SITE.phoneIntl}`}
            onClick={() => track("click_call", { location: "site-visit-band" })}
          >
            Call {SITE.phoneDisplay}
          </a>
          <a
            className="btn btn-wa"
            href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(`Hi, I want to book a site visit for ${p.name}. Please share details.`)}`}
            target="_blank"
            rel="noreferrer"
            onClick={() => track("click_whatsapp", { location: "site-visit-band" })}
          >
            WhatsApp
          </a>
          <button className="btn btn-rust" type="button" onClick={() => enquireProject(p.slug)}>
            Enquire →
          </button>
        </div>
      </section>
      {related.length > 0 && (
        <section className="section alt">
          <h2>More Projects in {p.cityName}</h2>
          <div className="cards">
            {related.map((r) => (
              <ProjectCard key={r.slug} p={r} onEnquire={(proj) => enquireProject(proj.slug)} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
