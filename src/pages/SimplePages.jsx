import React from "react";
import { Link } from "react-router-dom";
import { PROJECTS } from "../data/projects.js";
import { CITIES, BUILDERS } from "../data/catalog.js";
import { NEWS, BLOGS, EVENTS } from "../data/editorial.js";
import ProjectCard from "../components/ProjectCard.jsx";
import ContentBlocks from "../components/ContentBlocks.jsx";
import EnquiryForm from "../components/EnquiryForm.jsx";
import { enquireProject } from "../components/Layout.jsx";
import { SITE, DISCLAIMER } from "../config.js";
import { CONTENT } from "../lib/site-content.js";

// Render an admin-editable paragraph, keeping the phone number as a tappable
// call link wherever it appears in the text (as on the original About page).
function paraWithPhone(text) {
  const parts = String(text).split(SITE.phoneDisplay);
  if (parts.length === 1) return text;
  return parts.flatMap((part, i) =>
    i === 0
      ? [part]
      : [
          <a key={i} href={`tel:+${SITE.phoneIntl}`}>
            {SITE.phoneDisplay}
          </a>,
          part,
        ]
  );
}

export function CityPage({ city }) {
  const list = PROJECTS.filter((p) => p.city === city.slug);
  return (
    <section className="section">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link> / <span>{city.name}</span>
      </nav>
      <h1>{city.h1}</h1>
      <p className="lead">{CONTENT.areas[city.slug].intro}</p>
      <p className="small">{list.length} projects listed · Prices as published by developers, otherwise Price on Request.</p>
      {/* Extra sections added from the admin panel for THIS area page,
          placed right after the intro (before the project list). */}
      <ContentBlocks blocks={CONTENT.areas[city.slug].blocks} position="after-intro" />
      <div className="cards">
        {list.map((p) => (
          <ProjectCard key={p.slug} p={p} onEnquire={(proj) => enquireProject(proj.slug)} />
        ))}
      </div>
      {/* Admin-added sections placed at the end of this area page.
          Empty list renders nothing. */}
      <ContentBlocks blocks={CONTENT.areas[city.slug].blocks} position="end" />
    </section>
  );
}

export function BuildersPage() {
  return (
    <section className="section">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link> / <span>Builders We Work With</span>
      </nav>
      <h1>Builders We Work With</h1>
      <p className="lead">
        Ninewall Realty works directly with these builders. Our listings, however, cover projects from every major builder
        active in our areas — compare widely before you decide.
      </p>
      <div className="cards">
        {BUILDERS.map((b) => {
          const count = PROJECTS.filter((p) => p.builder.toLowerCase() === b.name.toLowerCase()).length;
          return (
            <article className="pcard" key={b.name}>
              <div className="pcard-body">
                <div className="builder-logo-tile">
                  <img src={b.logo} alt={`${b.name} logo`} height="64" loading="lazy" />
                </div>
                <p>{b.note}</p>
                <p className="pcard-rera">{count} project(s) listed on this site</p>
                <Link className="btn btn-ghost" to={`/projects?builder=${encodeURIComponent(b.name)}`}>
                  View Projects →
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function NewsPage() {
  return (
    <section className="section">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link> / <span>News</span>
      </nav>
      <h1>News</h1>
      <div className="cards">
        {NEWS.map((n) => (
          <article className="pcard" key={n.slug}>
            {n.coverImage && (
              <div className="ecard-img">
                <img src={n.coverImage} alt="" loading="lazy" height="180" />
              </div>
            )}
            <div className="pcard-body">
              <p className="pcard-rera">{n.date || "Date to be announced"}</p>
              <h3>{n.title}</h3>
              <p>{n.excerpt}</p>
              {n.body.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function BlogsPage() {
  return (
    <section className="section">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link> / <span>Blogs</span>
      </nav>
      <h1>Blogs</h1>
      <div className="cards">
        {BLOGS.map((b) => (
          <article className="pcard" key={b.slug}>
            {b.coverImage && (
              <Link className="ecard-img" to={`/blogs/${b.slug}`}>
                <img src={b.coverImage} alt="" loading="lazy" height="180" />
              </Link>
            )}
            <div className="pcard-body">
              <h3>
                <Link to={`/blogs/${b.slug}`}>{b.title}</Link>
              </h3>
              <p>{b.excerpt}</p>
              <Link className="btn btn-ghost" to={`/blogs/${b.slug}`}>
                Read →
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function BlogPostPage({ blog }) {
  return (
    <section className="section narrow">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link> / <Link to="/blogs">Blogs</Link> / <span>{blog.title}</span>
      </nav>
      <h1>{blog.title}</h1>
      <p className="pcard-rera">{blog.date || "Date to be announced"}</p>
      {blog.coverImage && <img className="blog-hero" src={blog.coverImage} alt="" height="340" />}
      {blog.body.map((para, i) => (
        <p key={i}>{para}</p>
      ))}
      <p>
        Questions about a project mentioned here? Call us on{" "}
        <a href={`tel:+${SITE.phoneIntl}`}>{SITE.phoneDisplay}</a>.
      </p>
    </section>
  );
}

export function EventsPage() {
  return (
    <section className="section">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link> / <span>Upcoming Events</span>
      </nav>
      <h1>Upcoming Events</h1>
      <div className="cards">
        {EVENTS.map((e) => (
          <article className="pcard" key={e.slug}>
            <div className="pcard-body">
              <p className="pcard-rera">
                {e.date || "Date to be announced"} · {e.location}
              </p>
              <h3>{e.title}</h3>
              <p>{e.excerpt}</p>
              <button className="btn btn-rust" type="button" onClick={() => enquireProject(PROJECTS[0].slug)}>
                Register Interest →
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function AboutPage() {
  return (
    <section className="section narrow">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link> / <span>About Us</span>
      </nav>
      <h1>About Ninewall Realty Private Limited</h1>
      {CONTENT.about.paragraphs.map((para, i) => (
        <React.Fragment key={i}>
          <p>{paraWithPhone(para)}</p>
          {/* Admin-added sections placed after the first paragraph. */}
          {i === 0 && <ContentBlocks blocks={CONTENT.about.blocks} position="after-intro" />}
        </React.Fragment>
      ))}
      {/* Admin-added sections placed at the end of the About page.
          Empty list renders nothing. */}
      <ContentBlocks blocks={CONTENT.about.blocks} position="end" />
    </section>
  );
}

export function ContactPage() {
  return (
    <section className="section two-col">
      <div>
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link> / <span>Contact</span>
        </nav>
        <h1>Contact Us</h1>
        <p>
          Call or WhatsApp: <a href={`tel:+${SITE.phoneIntl}`}>{SITE.phoneDisplay}</a>
        </p>
        <p>{CONTENT.contact.intro}</p>
        <p>
          <a
            className="btn btn-blue"
            href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent("Hi, I have a property enquiry.")}`}
            target="_blank"
            rel="noreferrer"
          >
            Chat on WhatsApp
          </a>
        </p>
      </div>
      <div className="sticky-form">
        <h3>Send an Enquiry</h3>
        <EnquiryForm />
      </div>
    </section>
  );
}

export function PrivacyPage() {
  return (
    <section className="section narrow">
      <h1>Privacy Policy</h1>
      <p>
        Ninewall Realty Private Limited collects the details you share through enquiry forms on this website (name,
        mobile number, email and message) only to respond to your enquiry and share project information you asked for.
      </p>
      <p>
        By submitting a form you agree to be contacted over call, SMS, email and WhatsApp, overriding DNC/NDNC
        registration. We do not sell your personal details. You can ask us to delete your details at any time by calling{" "}
        {SITE.phoneDisplay}.
      </p>
      <p>
        This website uses cookies for basic functionality and, with your consent, for measuring enquiries. You can
        change your choice any time by clearing your browser cookies and revisiting the site.
      </p>
      <p className="small">{DISCLAIMER}</p>
    </section>
  );
}

export function NotFoundPage() {
  return (
    <section className="section narrow center">
      <h1>Page Not Found</h1>
      <p>The page you are looking for does not exist. Browse all projects instead:</p>
      <p>
        <Link className="btn btn-blue" to="/projects">
          View All Projects
        </Link>
      </p>
    </section>
  );
}
