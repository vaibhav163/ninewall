import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { SITE, DISCLAIMER } from "../config.js";
import { PROJECTS } from "../data/projects.js";
import { CITIES } from "../data/content.js";
import EnquiryForm from "./EnquiryForm.jsx";
import LeadPopup from "./LeadPopup.jsx";
import ChatBot from "./ChatBot.jsx";
import { track } from "../lib/lead.js";

function EnquiryModal({ project, onClose }) {
  if (!project) return null;
  const showPhoto = !project.imageRepresentative;
  return (
    <div className="popup-overlay" role="dialog" aria-modal="true" aria-label={`Enquire about ${project.name}`}>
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
          <h3>{project.name}</h3>
          <p className="popup-tag">{project.location} — share your details and our team will call you back.</p>
          <EnquiryForm compact project={project.name} onDone={() => setTimeout(onClose, 2500)} />
        </div>
      </div>
    </div>
  );
}

function CookieConsent() {
  const [show, setShow] = useState(false);
  const [prefs, setPrefs] = useState(false);
  useEffect(() => {
    if (typeof window !== "undefined" && !localStorage.getItem("nw_cookie_consent")) setShow(true);
  }, []);
  if (!show) return null;
  const save = (val) => {
    localStorage.setItem("nw_cookie_consent", val);
    setShow(false);
  };
  return (
    <div className="cookie-bar" role="region" aria-label="Cookie consent">
      <p>We use cookies to improve your experience and measure enquiries. See our Privacy Policy for details.</p>
      {prefs ? (
        <div className="cookie-actions">
          <button className="btn btn-ghost" onClick={() => save("essential")}>
            Essential only
          </button>
          <button className="btn btn-blue" onClick={() => save("all")}>
            Accept all
          </button>
        </div>
      ) : (
        <div className="cookie-actions">
          <button className="btn btn-ghost" onClick={() => setPrefs(true)}>
            Preferences
          </button>
          <button className="btn btn-blue" onClick={() => save("all")}>
            Accept
          </button>
        </div>
      )}
    </div>
  );
}

export default function Layout({ children, popupProject = null }) {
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
      if (p) setModal(p);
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
  return (
    <>
      <div className="top-banner">
        <div className="topbar-inner">
          <p className="topbar-latest">
            <span>RERA-Checked Projects</span> · Honest Prices · Yamuna Expressway Specialists
          </p>
          <p className="topbar-contact">
            <span className="topbar-areas">Yamuna Expressway · Noida · Greater Noida · Ghaziabad · Delhi</span>
            <a href={`tel:+${SITE.phoneIntl}`} onClick={() => track("click_call", { location: "topbar" })}>
              ☎ {SITE.phoneDisplay}
            </a>
          </p>
        </div>
      </div>
      <header className="site-header">
        <Link className="brand" to="/" onClick={() => setMenuOpen(false)}>
          <span className="brand-badge">
            <img src={SITE.images.logo} alt="Ninewall Realty Limited logo" height="44" />
          </span>
          <span className="brand-text">
            <b>Ninewall Realty</b>
            <small>Private Limited</small>
          </span>
        </Link>
        <nav className={`main-nav${menuOpen ? " open" : ""}`} aria-label="Main">
          <Link to="/projects" onClick={() => setMenuOpen(false)}>Projects</Link>
          <Link to="/areas/yamuna-expressway" onClick={() => setMenuOpen(false)}>Yamuna Expressway</Link>
          <Link to="/areas/greater-noida" onClick={() => setMenuOpen(false)}>Greater Noida</Link>
          <Link to="/areas/ghaziabad" onClick={() => setMenuOpen(false)}>Ghaziabad</Link>
          <Link to="/builders" onClick={() => setMenuOpen(false)}>Builders</Link>
          <Link to="/news" onClick={() => setMenuOpen(false)}>News</Link>
          <Link to="/blogs" onClick={() => setMenuOpen(false)}>Blogs</Link>
          <Link to="/events" onClick={() => setMenuOpen(false)}>Events</Link>
          <Link to="/contact" onClick={() => setMenuOpen(false)}>Contact</Link>
        </nav>
        <a
          className="btn btn-ghost-light header-call"
          href={`tel:+${SITE.phoneIntl}`}
          onClick={() => track("click_call", { location: "header" })}
        >
          ☎ {SITE.phoneDisplay}
        </a>
        <button
          className="btn btn-gold header-enquire"
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent("nw-enquire", { detail: PROJECTS[0].slug }))}
        >
          Enquire Now
        </button>
        <button
          className="nav-toggle"
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </header>
      {menuOpen && <div className="nav-backdrop" aria-hidden="true" onClick={() => setMenuOpen(false)} />}
      <main>{children}</main>
      <footer className="site-footer">
        <div className="footer-cta">
          <div className="footer-cta-text">
            <b>Talk to our Yamuna Expressway team</b>
            <span>Site visits, honest prices and RERA-checked guidance — no obligation.</span>
          </div>
          <div className="footer-cta-actions">
            <a
              className="btn btn-gold"
              href={`tel:+${SITE.phoneIntl}`}
              onClick={() => track("click_call", { location: "footer" })}
            >
              Call {SITE.phoneDisplay}
            </a>
            <button
              className="btn btn-ghost-light"
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("nw-enquire", { detail: PROJECTS[0].slug }))}
            >
              Enquire →
            </button>
          </div>
        </div>
        <div className="footer-grid">
          <div className="footer-brand">
            <span className="brand-badge footer-logo">
              <img src={SITE.images.logo} alt="Ninewall Realty Limited logo" height="52" />
            </span>
            <b className="footer-brand-name">Ninewall Realty Private Limited</b>
            <p>
              Real estate advisory for the Yamuna Expressway corridor and across Noida, Greater Noida, Ghaziabad and
              Delhi — honest prices, RERA notes, and a local team on the corridor.
            </p>
            <p className="footer-contact-line">
              Call:{" "}
              <a href={`tel:+${SITE.phoneIntl}`} onClick={() => track("click_call", { location: "footer" })}>
                {SITE.phoneDisplay}
              </a>
              <br />
              WhatsApp:{" "}
              <a
                href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent("Hi, I am interested in a project. Please share details.")}`}
                target="_blank"
                rel="noreferrer"
                onClick={() => track("click_whatsapp", { location: "footer" })}
              >
                Chat with us
              </a>
              <br />
              Areas served: Yamuna Expressway · Noida · Greater Noida · Ghaziabad · Delhi
            </p>
            <div className="footer-brand-actions">
              <a className="btn btn-gold" href={`tel:+${SITE.phoneIntl}`}>
                Call Now
              </a>
              <a
                className="btn btn-wa"
                href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent("Hi, I am interested in a project. Please share details.")}`}
                target="_blank"
                rel="noreferrer"
              >
                WhatsApp
              </a>
            </div>
          </div>
          <nav aria-label="Quick links">
            <b>Quick Links</b>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/projects">All Projects</Link></li>
              <li><Link to="/builders">Builders We Work With</Link></li>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/news">News</Link></li>
              <li><Link to="/blogs">Blogs</Link></li>
              <li><Link to="/events">Upcoming Events</Link></li>
              <li><Link to="/contact">Contact</Link></li>
              <li><Link to="/privacy-policy">Privacy Policy</Link></li>
              <li>
                <a href="/admin">Admin Login</a>
              </li>
            </ul>
          </nav>
          <nav aria-label="Top areas">
            <b>Top Areas</b>
            <ul>
              {CITIES.map((c) => (
                <li key={c.slug}>
                  <Link to={`/areas/${c.slug}`}>Projects in {c.name}</Link>
                </li>
              ))}
              {PROJECTS.filter((p) => p.city === "yamuna-expressway")
                .slice(0, 3)
                .map((p) => (
                  <li key={p.slug}>
                    <Link to={`/projects/${p.slug}`}>{p.name}</Link>
                  </li>
                ))}
            </ul>
          </nav>
          <nav aria-label="Contact us">
            <b>Contact Us</b>
            <ul>
              <li>
                Call:{" "}
                <a href={`tel:+${SITE.phoneIntl}`} onClick={() => track("click_call", { location: "footer-contact" })}>
                  {SITE.phoneDisplay}
                </a>
              </li>
              <li>
                <a
                  href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent("Hi, I am interested in a project. Please share details.")}`}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => track("click_whatsapp", { location: "footer-contact" })}
                >
                  Chat on WhatsApp
                </a>
              </li>
              <li>Main team: Yamuna Expressway corridor</li>
              <li>Open all days — call or WhatsApp any time</li>
            </ul>
          </nav>
        </div>
        <div className="footer-bottom">
          <p className="footer-copy">
            © {new Date().getFullYear()} Ninewall Realty Private Limited. All rights reserved. · Made for buyers
            across NCR.
          </p>
          <p className="disclaimer">{DISCLAIMER}</p>
        </div>
      </footer>
      <div className="sticky-trio">
        <a href={`tel:+${SITE.phoneIntl}`} onClick={() => track("click_call", { location: "sticky" })}>
          Call Now
        </a>
        <button type="button" onClick={() => window.dispatchEvent(new CustomEvent("nw-enquire", { detail: PROJECTS[0].slug }))}>
          Enquire
        </button>
        <a
          href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent("Hi, I am interested in a project. Please share details.")}`}
          target="_blank"
          rel="noreferrer"
          onClick={() => track("click_whatsapp", { location: "sticky" })}
        >
          WhatsApp
        </a>
      </div>
      <a
        className="wa-float"
        href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent("Hi, I am interested in a project. Please share details.")}`}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat with Ninewall Realty on WhatsApp"
        onClick={() => track("click_whatsapp", { location: "float" })}
      >
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12.04 2a9.9 9.9 0 0 0-8.4 15.2L2 22l4.9-1.6A10 10 0 1 0 12.04 2Zm5.8 14.1c-.2.7-1.4 1.3-2 1.4-.5.1-1.2.2-3.9-.8-3.3-1.3-5.4-4.7-5.6-4.9-.1-.2-1.3-1.8-1.3-3.4 0-1.6.8-2.4 1.1-2.7.3-.3.7-.4.9-.4h.7c.2 0 .5 0 .8.6l1 2.3c.1.2.1.4 0 .6l-.5.7-.5.6c-.2.2-.3.4-.1.7.2.3.9 1.5 2 2.4 1.4 1.2 2.5 1.6 2.9 1.7.3.2.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.3 1.1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.3Z" />
        </svg>
      </a>
      <LeadPopup project={popupProject} />
      <ChatBot />
      <EnquiryModal project={modal} onClose={() => setModal(null)} />
      <CookieConsent />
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
