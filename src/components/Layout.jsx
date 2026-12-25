import React, { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { SITE, DISCLAIMER } from "../config.js";
import { PROJECTS } from "../data/projects.js";
import { CITIES, BUILDERS } from "../data/catalog.js";
import { LANDING_PAGES } from "../data/landing.js";
import EnquiryForm from "./EnquiryForm.jsx";
import LeadPopup from "./LeadPopup.jsx";
import ChatBot from "./ChatBot.jsx";
import { track } from "../lib/lead.js";

function EnquiryModal({ modal, onClose }) {
  if (!modal) return null;
  const project = modal.project;
  const title = project ? project.name : modal.title;
  const showPhoto = project && !project.imageRepresentative;
  return (
    <div className="popup-overlay" role="dialog" aria-modal="true" aria-label={`Enquire about ${title}`}>
      <div className="popup-card">
        <button className="popup-close" aria-label="Close" onClick={onClose}>
          ×
        </button>
        {showPhoto && (
          <div className="popup-photo">
            <img src={project.image} alt="" loading="lazy" />
          </div>
        )}
        <div className="popup-body">
          <h3>{title}</h3>
          <p className="popup-tag">
            {project ? `${project.location} — ` : ""}share your details and our team will call you back.
          </p>
          <EnquiryForm compact project={project ? project.name : title} onDone={() => setTimeout(onClose, 2500)} />
        </div>
      </div>
    </div>
  );
}

const waLink = (text) => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;

export default function Layout({ children, popupProject = null, popupProjects = null }) {
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);
  useEffect(() => {
    const handler = (e) => {
      const p = PROJECTS.find((x) => x.slug === e.detail);
      if (p) setModal({ project: p });
      else if (typeof e.detail === "string" && e.detail) setModal({ title: e.detail });
    };
    const toastHandler = (e) => {
      setToast(e.detail);
      setTimeout(() => setToast(""), 2600);
    };
    window.addEventListener("nw-enquire", handler);
    window.addEventListener("nw-toast", toastHandler);
    return () => {
      window.removeEventListener("nw-enquire", handler);
      window.removeEventListener("nw-toast", toastHandler);
    };
  }, []);
  const close = () => setMenuOpen(false);
  return (
    <>
      <header className="site-header">
        <Link className="brand" to="/" onClick={close} aria-label="Ninewall Realty — Home">
          <img className="brand-mark" src="/images/site/redesign/nw-logo.webp" alt="" height="46" />
          <span className="brand-divider" aria-hidden="true" />
          <span className="brand-text">
            <b>NINEWALL</b>
            <small>R E A L T Y</small>
          </span>
        </Link>
        <nav className="main-nav" aria-label="Main">
          <NavLink to="/" end className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
            Home
          </NavLink>
          <span className="nav-drop">
            <button type="button" className="nav-link nav-drop-btn" aria-haspopup="true">
              Cities <span aria-hidden="true">⌄</span>
            </button>
            <span className="nav-menu" role="menu">
              {CITIES.map((c) => (
                <Link key={c.slug} to={`/areas/${c.slug}`} role="menuitem">
                  {c.name}
                </Link>
              ))}
              <button type="button" role="menuitem" onClick={() => enquireProject("Gurugram Projects")}>
                Gurugram
              </button>
            </span>
          </span>
          <span className="nav-drop">
            <button type="button" className="nav-link nav-drop-btn" aria-haspopup="true">
              Projects <span aria-hidden="true">⌄</span>
            </button>
            <span className="nav-menu" role="menu">
              <Link to="/projects" role="menuitem">All Projects</Link>
              <Link to="/residential-projects" role="menuitem">Residential Projects</Link>
              <Link to="/commercial-projects" role="menuitem">Commercial Projects</Link>
              {LANDING_PAGES.filter((l) => l.slug.includes("bhk")).map((l) => (
                <Link key={l.slug} to={l.path} role="menuitem">
                  {l.label}
                </Link>
              ))}
              <Link to="/builders" role="menuitem">Builders</Link>
            </span>
          </span>
        </nav>
        <button
          className="nav-toggle"
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
        >
          {menuOpen ? "✕" : "☰"}
        </button>
        <Link className="btn btn-green header-contact" to="/contact" onClick={close}>
          Contact Us
        </Link>
        {menuOpen && (
          <nav className="mobile-menu" aria-label="All pages">
            <Link to="/" onClick={close}>Home</Link>
            <Link to="/projects" onClick={close}>All Projects</Link>
            {CITIES.map((c) => (
              <Link key={c.slug} to={`/areas/${c.slug}`} onClick={close}>
                Projects in {c.name}
              </Link>
            ))}
            <button type="button" onClick={() => { close(); enquireProject("Gurugram Projects"); }}>
              Gurugram Projects
            </button>
            {LANDING_PAGES.map((l) => (
              <Link key={l.slug} to={l.path} onClick={close}>
                {l.label}
              </Link>
            ))}
            <Link to="/builders" onClick={close}>Builders</Link>
            <Link to="/news" onClick={close}>News</Link>
            <Link to="/blogs" onClick={close}>Blogs</Link>
            <Link to="/events" onClick={close}>Upcoming Events</Link>
            <Link to="/about" onClick={close}>About Us</Link>
            <Link to="/contact" onClick={close}>Contact Us</Link>
            <a href={`tel:+${SITE.phoneIntl}`} onClick={() => track("click_call", { location: "menu" })}>
              Call {SITE.phoneDisplay}
            </a>
          </nav>
        )}
      </header>
      {menuOpen && <div className="nav-backdrop" aria-hidden="true" onClick={close} />}
      <main>{children}</main>
      <footer className="site-footer">
        <div className="footer-grid">
          <div className="footer-brand">
            <span className="footer-brand-row">
              <img className="brand-mark footer-mark" src="/images/site/redesign/nw-logo.webp" alt="" height="46" />
              <span className="brand-divider light" aria-hidden="true" />
              <span className="brand-text light">
                <b>NINEWALL</b>
                <small>R E A L T Y</small>
              </span>
            </span>
            <p>Real estate consultancy for homebuyers across Delhi NCR.</p>
            <p className="footer-site">
              <span aria-hidden="true">◎</span> www.ninewall.in
            </p>
            <p className="footer-contact-line">
              Call:{" "}
              <a href={`tel:+${SITE.phoneIntl}`} onClick={() => track("click_call", { location: "footer" })}>
                {SITE.phoneDisplay}
              </a>
            </p>
          </div>
          <nav aria-label="Quick links">
            <b>Quick Links</b>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/projects">All Projects</Link></li>
              <li><Link to="/#services">Our Services</Link></li>
              <li><Link to="/blogs">Blog</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
            </ul>
          </nav>
          <nav aria-label="Locations">
            <b>Locations</b>
            <ul>
              <li><Link to="/areas/noida">Noida</Link></li>
              <li><Link to="/areas/greater-noida">Greater Noida</Link></li>
              <li><Link to="/areas/yamuna-expressway">Yamuna Expressway</Link></li>
              <li>
                <button type="button" className="footer-link-btn" onClick={() => enquireProject("Gurugram Projects")}>
                  Gurugram
                </button>
              </li>
              <li><Link to="/areas/ghaziabad">Ghaziabad</Link></li>
              <li><Link to="/areas/delhi">Delhi</Link></li>
            </ul>
          </nav>
          <nav aria-label="Developers">
            <b>Developers</b>
            <ul>
              {BUILDERS.map((b) => (
                <li key={b.name}>
                  <Link to={`/projects?builder=${encodeURIComponent(b.name)}`}>
                    {b.name.replace(" Group", "").replace(" Properties", " Properties")}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="footer-touch">
            <b>Get in Touch</b>
            <button
              className="btn btn-gold footer-callback"
              type="button"
              onClick={() => enquireProject("Callback Request")}
            >
              ☎ Request a Callback
            </button>
            <button
              className="btn btn-outline-light"
              type="button"
              onClick={() => enquireProject("Site Visit Booking")}
            >
              ▦ Book a Site Visit
            </button>
            <a
              className="footer-wa"
              href={waLink("Hi, I am interested in a project. Please share details.")}
              target="_blank"
              rel="noreferrer"
              onClick={() => track("click_whatsapp", { location: "footer" })}
            >
              Chat on WhatsApp
            </a>
          </div>
        </div>
        <img className="footer-skyline" src="/images/site/redesign/footer-skyline.webp" alt="" loading="lazy" />
        <div className="footer-more">
          <Link to="/news">News</Link>
          <Link to="/events">Upcoming Events</Link>
          {LANDING_PAGES.map((l) => (
            <Link key={l.slug} to={l.path}>
              {l.label}
            </Link>
          ))}
          <a href="/admin">Admin Login</a>
        </div>
        <div className="footer-bottom">
          <p className="disclaimer">
            Disclaimer: Ninewall Realty is an independent real estate consultancy. Project details and prices are
            subject to change. Please confirm them with the developer before booking. {DISCLAIMER}
          </p>
          <div className="footer-legal">
            <span>© {new Date().getFullYear()} Ninewall Realty. All rights reserved.</span>
            <span className="footer-legal-links">
              <Link to="/privacy-policy">Privacy Policy</Link> | <Link to="/privacy-policy">Terms of Use</Link>
              <button
                type="button"
                className="back-top"
                aria-label="Back to top"
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              >
                ↑
              </button>
            </span>
          </div>
        </div>
      </footer>
      <div className="sticky-trio">
        <a href={`tel:+${SITE.phoneIntl}`} onClick={() => track("click_call", { location: "sticky" })}>
          Call Now
        </a>
        <button type="button" onClick={() => enquireProject("General Enquiry")}>
          Enquire
        </button>
        <a
          href={waLink("Hi, I am interested in a project. Please share details.")}
          target="_blank"
          rel="noreferrer"
          onClick={() => track("click_whatsapp", { location: "sticky" })}
        >
          WhatsApp
        </a>
      </div>
      <a
        className="wa-float"
        href={waLink("Hi, I am interested in a project. Please share details.")}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat with Ninewall Realty on WhatsApp"
        onClick={() => track("click_whatsapp", { location: "float" })}
      >
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12.04 2a9.9 9.9 0 0 0-8.4 15.2L2 22l4.9-1.6A10 10 0 1 0 12.04 2Zm5.8 14.1c-.2.7-1.4 1.3-2 1.4-.5.1-1.2.2-3.9-.8-3.3-1.3-5.4-4.7-5.6-4.9-.1-.2-1.3-1.8-1.3-3.4 0-1.6.8-2.4 1.1-2.7.3-.3.7-.4.9-.4h.7c.2 0 .5 0 .8.6l1 2.3c.1.2.1.4 0 .6l-.5.7-.5.6c-.2.2-.3.4-.1.7.2.3.9 1.5 2 2.4 1.4 1.2 2.5 1.6 2.9 1.7.3.2.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.3 1.1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.3Z" />
        </svg>
      </a>
      <LeadPopup project={popupProject} projects={popupProjects} />
      <ChatBot />
      <EnquiryModal modal={modal} onClose={() => setModal(null)} />
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </>
  );
}

export function enquireProject(slug) {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("nw-enquire", { detail: slug }));
}
export function showToast(msg) {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("nw-toast", { detail: msg }));
}
