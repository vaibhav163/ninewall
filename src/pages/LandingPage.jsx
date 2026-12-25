import React from "react";
import { Link } from "react-router-dom";
import { CITIES } from "../data/catalog.js";
import { LANDING_PAGES, landingMatches, landingFaqs } from "../data/landing.js";
import ProjectCard from "../components/ProjectCard.jsx";
import { enquireProject } from "../components/Layout.jsx";
import { SITE } from "../config.js";

// SEO landing page (2/3/4/5 BHK, Residential, Commercial) in the existing
// CityPage design: breadcrumbs, H1, intro, honest count, real project
// cards, FAQ, internal links to the other landing + area pages, and
// working call / WhatsApp / enquire CTAs. Zero matches render an honest
// empty state with alternatives — never invented projects.
export default function LandingPage({ page }) {
  const list = landingMatches(page);
  const others = LANDING_PAGES.filter((l) => l.slug !== page.slug);
  const byArea = CITIES.map((c) => ({ city: c, n: list.filter((p) => p.city === c.slug).length })).filter(
    (x) => x.n > 0
  );
  const waText = encodeURIComponent(`Hi, I am interested in ${page.label}. Please share details.`);
  return (
    <section className="section">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link> / <Link to="/projects">Projects</Link> / <span>{page.label}</span>
      </nav>
      <h1>{page.h1}</h1>
      <p className="lead">{page.intro}</p>
      <p className="small">
        {list.length} project(s) listed · Prices as published by developers, otherwise Price on Request.
      </p>
      {byArea.length > 0 && (
        <p className="landing-areas">
          {byArea.map(({ city, n }) => (
            <Link key={city.slug} className="landing-chip" to={`/areas/${city.slug}`}>
              {city.name} ({n})
            </Link>
          ))}
        </p>
      )}
      <div className="landing-ctas">
        <a className="btn btn-gold" href={`tel:+${SITE.phoneIntl}`}>
          Call {SITE.phoneDisplay}
        </a>
        <a className="btn btn-wa" href={`https://wa.me/${SITE.whatsapp}?text=${waText}`} target="_blank" rel="noreferrer">
          WhatsApp Us
        </a>
        {list.length > 0 && (
          <button className="btn btn-ghost" type="button" onClick={() => enquireProject(list[0].slug)}>
            Enquire Now
          </button>
        )}
      </div>
      {list.length === 0 ? (
        <div className="empty-state">
          <h3>No matching projects listed right now</h3>
          <p>
            {page.emptyNote} Our desk covers more projects than any single listing page — call or WhatsApp us on{" "}
            {SITE.phoneDisplay} and we will shortlist options for you, or browse the alternatives below.
          </p>
          <p className="landing-ctas landing-ctas-center">
            <a className="btn btn-gold" href={`tel:+${SITE.phoneIntl}`}>
              Call {SITE.phoneDisplay}
            </a>
            <a
              className="btn btn-wa"
              href={`https://wa.me/${SITE.whatsapp}?text=${waText}`}
              target="_blank"
              rel="noreferrer"
            >
              WhatsApp Us
            </a>
            <Link className="btn btn-ghost" to="/projects">
              View All Projects
            </Link>
          </p>
        </div>
      ) : (
        <div className="cards">
          {list.map((p) => (
            <ProjectCard key={p.slug} p={p} onEnquire={(proj) => enquireProject(proj.slug)} />
          ))}
        </div>
      )}
      <h2>Popular Searches</h2>
      <p className="landing-areas">
        {others.map((l) => (
          <Link key={l.slug} className="landing-chip" to={l.path}>
            {l.label}
          </Link>
        ))}
        <Link className="landing-chip" to="/projects">
          All Projects
        </Link>
      </p>
      <h2>Frequently Asked Questions</h2>
      {landingFaqs(page, list.length).map((f) => (
        <div key={f.q} className="landing-faq">
          <h3>{f.q}</h3>
          <p>{f.a}</p>
        </div>
      ))}
      <p>
        Talk to our team on <a href={`tel:+${SITE.phoneIntl}`}>{SITE.phoneDisplay}</a> for current availability,
        site visits and honest, RERA-checked guidance.
      </p>
    </section>
  );
}
