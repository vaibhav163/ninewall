import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { PROJECTS } from "../data/projects.js";
import { CITIES, BUILDERS, HOME_FAQS } from "../data/content.js";
import { NEWS, BLOGS, EVENTS } from "../data/editorial.js";
import ProjectCard from "../components/ProjectCard.jsx";
import { enquireProject } from "../components/Layout.jsx";
import { SITE } from "../config.js";
import { sendLead, track } from "../lib/lead.js";

export function EmiCalculator() {
  const [amount, setAmount] = useState(5000000);
  const [rate, setRate] = useState(8.5);
  const [years, setYears] = useState(20);
  const emi = useMemo(() => {
    const r = rate / 1200;
    const n = years * 12;
    if (!r) return Math.round(amount / n);
    return Math.round((amount * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1));
  }, [amount, rate, years]);
  const fmt = (v) => "₹" + Number(v).toLocaleString("en-IN");
  return (
    <div className="emi-box">
      <h3>EMI Calculator</h3>
      <label>
        Loan Amount: <b>{fmt(amount)}</b>
        <input type="range" min="500000" max="30000000" step="100000" value={amount} onChange={(e) => setAmount(+e.target.value)} />
      </label>
      <label>
        Interest Rate: <b>{rate}%</b>
        <input type="range" min="6" max="14" step="0.1" value={rate} onChange={(e) => setRate(+e.target.value)} />
      </label>
      <label>
        Tenure: <b>{years} years</b>
        <input type="range" min="1" max="30" step="1" value={years} onChange={(e) => setYears(+e.target.value)} />
      </label>
      <p className="emi-result">
        Monthly EMI: <b>{fmt(emi)}</b>
      </p>
      <p className="small">Estimate only — actual EMI depends on the lender and your profile.</p>
    </div>
  );
}

/* ---------- small inline icons (white line style, currentColor) ---------- */
const I = {
  consult: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="10" cy="8" r="3.4" /><path d="M4.5 19.5c.6-3 2.8-4.5 5.5-4.5 1.5 0 2.8.5 3.8 1.4" /><path d="m15.5 12.5 2 2 3.5-3.8" /></svg>
  ),
  doc: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 3.5h7L19 8v12.5H7z" /><path d="M14 3.5V8h5" /><path d="M9.8 12.5h4.4M9.8 16h4.4" /></svg>
  ),
  loan: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 9.5 12 4l8 5.5" /><path d="M5.5 10v8M10 10v8M14 10v8M18.5 10v8M3.5 20.5h17" /></svg>
  ),
  support: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="13" rx="2" /><circle cx="9" cy="11" r="2" /><path d="M6 16.5c.5-1.7 1.6-2.5 3-2.5s2.5.8 3 2.5M15.5 9.5H18M15.5 13H18" /></svg>
  ),
  home: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m4 11 8-7 8 7" /><path d="M6.5 9.5V20h11V9.5" /><path d="M10 20v-5h4v5" /></svg>
  ),
  shield: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3.5 5 6v5.5c0 4.4 3 7.4 7 9 4-1.6 7-4.6 7-9V6z" /><path d="m9 11.8 2.2 2.2L15.5 9.5" /></svg>
  ),
  compare: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 4.5H4.5v15H8M16 4.5h3.5v15H16" /><path d="M8 12h8" /></svg>
  ),
  pin: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 21s-6.5-5.4-6.5-10.4A6.5 6.5 0 0 1 12 4a6.5 6.5 0 0 1 6.5 6.6C18.5 15.6 12 21 12 21Z" /><circle cx="12" cy="10.5" r="2.3" /></svg>
  ),
  filter: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 5.5h16l-6.2 7.2v5.6l-3.6 1.7v-7.3z" /></svg>
  ),
  chat: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 1 1-3.5-6.6L20 5l-.7 3.4c.4 1.1.7 2.3.7 3.6Z" /><path d="M8.5 11h7M8.5 14.5h4.5" /></svg>
  ),
  refresh: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.3-5.6" /><path d="M20 3.8v4h-4" /></svg>
  ),
};

/* ---------- Grand Projects slider (real featured projects) ---------- */
function grandText(p) {
  const t = `${p.name} is a ${p.type.toLowerCase()} project by ${p.builder} at ${p.location}, listed as ${p.status.toLowerCase()} in our ${p.cityName} coverage.${
    p.config ? ` It offers ${p.config}.` : ""
  } Talk to our desk for the current price list, payment plan and a site visit.`;
  return t.length > 240 ? t.slice(0, 237).trimEnd() + "…" : t;
}

function GrandSlider({ slides }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || slides.length < 2) return undefined;
    const t = setInterval(() => setI((v) => (v + 1) % slides.length), 6000);
    return () => clearInterval(t);
  }, [paused, slides.length]);
  if (!slides.length) return null;
  const p = slides[i];
  const go = (d) => {
    setPaused(true);
    setI((v) => (v + d + slides.length) % slides.length);
  };
  return (
    <div className="grand-wrap">
      <div className="grand">
        <img key={p.slug} src={p.image} alt={`${p.name} — ${p.imageRepresentative ? "representative photo" : "project photo"}`} />
        <span className="grand-count">
          {i + 1} / {slides.length}
        </span>
        <div className="grand-panel">
          <h3>{p.name}</h3>
          <p className="grand-loc">📍 {p.location}</p>
          <p className="grand-desc">{grandText(p)}</p>
          <div className="grand-chips">
            {p.config ? <span>{p.config}</span> : null}
            <span>{p.type}</span>
            <span>{p.status}</span>
          </div>
          <span className="grand-price">{p.price}</span>
          <br />
          <Link className="btn btn-green" to={`/projects/${p.slug}`}>
            View Project Details
          </Link>
        </div>
        <div className="grand-nav">
          <button type="button" aria-label="Previous project" onClick={() => go(-1)}>
            ‹
          </button>
          <button type="button" aria-label="Next project" onClick={() => go(1)}>
            ›
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Contact band form (existing sendLead pipeline) ---------- */
function ContactBandForm() {
  const [f, setF] = useState({ first: "", last: "", phone: "", email: "", req: "", consent: true });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [waFallback, setWaFallback] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });
  async function submit(e) {
    e.preventDefault();
    setError("");
    const name = `${f.first} ${f.last}`.trim();
    if (!name) return setError("Please enter your name.");
    if (!/^[6-9]\d{9}$/.test(f.phone.trim())) return setError("Please enter a valid 10-digit mobile number.");
    if (!f.consent) return setError("Please tick the consent box so we can contact you.");
    setBusy(true);
    const res = await sendLead({
      name,
      phone: f.phone.trim(),
      email: f.email.trim(),
      message: f.req.trim(),
      project: "",
      sourcePage: typeof window !== "undefined" ? window.location.pathname : "",
    });
    setBusy(false);
    if (res.ok) {
      try {
        sessionStorage.setItem("nw_lead_done", "1");
      } catch (err) {
        /* sessionStorage unavailable */
      }
      setDone(true);
    } else {
      setWaFallback(res.whatsapp);
    }
  }
  if (done) {
    return (
      <div className="form-done" role="status">
        <b>Thank you!</b> Your request has been sent — our desk will call you back shortly.
      </div>
    );
  }
  return (
    <form className="contact-form" onSubmit={submit} noValidate>
      <label>
        First Name
        <input value={f.first} onChange={set("first")} placeholder="First Name" autoComplete="given-name" />
      </label>
      <label>
        Last Name
        <input value={f.last} onChange={set("last")} placeholder="Last Name" autoComplete="family-name" />
      </label>
      <label>
        Phone
        <input value={f.phone} onChange={set("phone")} placeholder="+91 …" inputMode="numeric" autoComplete="tel" />
      </label>
      <label>
        Email
        <input value={f.email} onChange={set("email")} placeholder="Email" type="email" autoComplete="email" />
      </label>
      <label className="full">
        Your Requirement
        <textarea value={f.req} onChange={set("req")} rows="3" placeholder="Type here… e.g. 3 BHK on Yamuna Expressway, site visit this weekend" />
      </label>
      <label className="consent full">
        <input type="checkbox" checked={f.consent} onChange={set("consent")} />
        <span>I agree to be contacted by Ninewall Realty over call, SMS, email and WhatsApp, overriding DNC/NDNC registration.</span>
      </label>
      {error && <p className="form-error full">{error}</p>}
      <button className="submit-btn" type="submit" disabled={busy}>
        {busy ? "Sending…" : "➤ Send Request"}
      </button>
      {waFallback && (
        <p className="form-error full">
          We could not send the form right now.{" "}
          <a href={waFallback} target="_blank" rel="noreferrer">
            Send it on WhatsApp instead →
          </a>
        </p>
      )}
    </form>
  );
}

const EXPERIENCE = [
  { icon: I.consult, title: "Property Consultation", text: "Tell us your budget, purpose and timeline first — we understand what you actually need before showing a single project." },
  { icon: I.doc, title: "RERA & Document Checks", text: "RERA record, price list and payment terms checked with you from official documents before any booking decision." },
  { icon: I.loan, title: "Home Loan Assistance", text: "Help comparing home-loan offers and paperwork through our banking partners — final loan terms stay between you and the bank." },
  { icon: I.support, title: "Post-Purchase Support", text: "Booking paperwork support, project updates and a desk that still answers your call after the booking is done." },
];

const STEPS = [
  { icon: I.consult, title: "Client Consultation", text: "We understand your budget, family needs and investment horizon first." },
  { icon: I.doc, title: "Tailored Shortlist", text: "A short list matched to your requirements from all 232 projects we cover — no spam listings." },
  { icon: I.home, title: "Site Visits", text: "Guided visits with our local Yamuna Expressway team, at your pace and schedule.", hl: true },
  { icon: I.shield, title: "Verification & Loan Help", text: "RERA verification, price-list checks and home-loan comparison before you commit." },
  { icon: I.support, title: "Booking & After-Support", text: "Booking paperwork support and updates long after the booking, until possession." },
];

const WHY_CHOOSE = [
  { icon: I.doc, title: "Prices In Writing", tag: "No Invented Numbers", text: "Prices exactly as published by the developer — Price on Request where nothing is published, never a made-up figure." },
  { icon: I.shield, title: "RERA First", tag: "Verify Before You Book", text: "RERA details printed only from official builder documents, with a plain note where you should verify on the UP RERA portal yourself." },
  { icon: I.compare, title: "Every Builder Compared", tag: "Not One Builder's Stock", text: "Projects from every major builder active in our areas, compared side by side — so the shortlist serves you, not a sales target." },
  { icon: I.pin, title: "A Team On The Corridor", tag: "Yamuna Expressway Based", text: "Our main team works on the Yamuna Expressway — site visits and ground-level guidance from people who know the sectors." },
];

const SEARCH_TABS = [
  ["", "All"],
  ["Residential", "Residential"],
  ["Commercial", "Commercial"],
  ["Plots", "Plots"],
];

export default function HomePage() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [city, setCity] = useState("");
  const [type, setType] = useState("");
  const [insight, setInsight] = useState("blogs");
  const featured = PROJECTS.filter((p) => p.city === "yamuna-expressway").slice(0, 6);
  const latest = PROJECTS.filter((p) => p.status === "New Launch" || p.status === "Upcoming").slice(0, 6);
  const grandSlides = useMemo(() => {
    const yamuna = PROJECTS.filter((p) => p.city === "yamuna-expressway");
    const priced = yamuna.filter((p) => p.price !== "Price on Request" && !p.imageRepresentative);
    const rest = yamuna.filter((p) => !priced.includes(p));
    return [...priced, ...rest].slice(0, 4);
  }, []);
  const search = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (city) params.set("city", city);
    if (type) params.set("type", type);
    navigate(`/projects?${params.toString()}`);
  };
  const yamunaCount = PROJECTS.filter((p) => p.city === "yamuna-expressway").length;
  return (
    <>
      <section className="hero">
        <div className="hero-media" aria-hidden="true">
          <img className="hero-poster-img" src={SITE.images.heroPoster} alt="" />
          <video className="hero-video" autoPlay muted loop playsInline preload="metadata" poster={SITE.images.heroPoster}>
            <source src={SITE.images.heroVideoWebm} type="video/webm" />
            <source src={SITE.images.heroVideoMp4} type="video/mp4" />
          </video>
          <div className="hero-shade" />
        </div>
        <div className="hero-inner">
          <p className="hero-kicker">Ninewall Realty · Yamuna Expressway &amp; Delhi NCR</p>
          <h1>
            Homes, Plots &amp; Commercial Projects
            <span className="gold-line">Across NCR&apos;s Fastest-Growing Corridors</span>
          </h1>
          <p className="hero-sub2">Property guidance you can verify — prices and RERA, in writing</p>
          <p className="hero-sub">
            Projects from every major builder on the Yamuna Expressway and across Noida, Greater Noida, Ghaziabad and
            Delhi — shortlisted for your budget, compared honestly, with nothing invented.
          </p>
          <form className="hero-search" onSubmit={search}>
            <div className="hero-tabs" role="tablist" aria-label="Property type">
              {SEARCH_TABS.map(([v, label]) => (
                <button
                  key={label}
                  type="button"
                  role="tab"
                  aria-selected={type === v}
                  className={type === v ? "hero-tab active" : "hero-tab"}
                  onClick={() => setType(v)}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="hero-search-row">
              <select value={city} onChange={(e) => setCity(e.target.value)} aria-label="City">
                <option value="">All Areas</option>
                {CITIES.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type keywords… try 'Sector 22D', '3 BHK' or 'ACE'" aria-label="Search" />
              <button className="btn btn-gold" type="submit">
                Search Now
              </button>
            </div>
          </form>
          <div className="chips">
            <span>Popular:</span>
            {["Sector 22D", "Jewar Airport", "Sector 150 Noida", "Pari Chowk", "Siddharth Vihar", "Plots"].map((c) => (
              <Link key={c} className="chip" to={`/projects?q=${encodeURIComponent(c.split(" ").slice(-1)[0] === "Noida" ? "Sector 150" : c)}`}>
                {c}
              </Link>
            ))}
          </div>
          <div className="hero-stats" aria-label="Ninewall Realty in numbers">
            <div className="hero-stat">
              <b>{PROJECTS.length}</b>
              <span>Projects Listed</span>
            </div>
            <div className="hero-stat">
              <b>{yamunaCount}</b>
              <span>Yamuna Expressway Projects</span>
            </div>
            <div className="hero-stat">
              <b>{CITIES.length}</b>
              <span>Areas Covered</span>
            </div>
            <div className="hero-stat">
              <b>{BUILDERS.length}</b>
              <span>Builder Partners</span>
            </div>
          </div>
        </div>
      </section>

      <section className="partners-strip" aria-label="Builders we work with">
        <p className="sec-eyebrow">Our Elite Partners</p>
        <div className="partner-names">
          {BUILDERS.map((b) => (
            <Link key={b.name} to="/builders" aria-label={b.name}>
              <span>{b.name}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section alt">
        <div className="sec-head">
          <p className="sec-eyebrow">Featured Projects</p>
          <h2>Explore Featured Projects</h2>
          <p className="lead">Handpicked projects on the Yamuna Expressway — our home corridor — with prices and RERA notes shown exactly as published.</p>
        </div>
        <div className="cards">
          {featured.map((p) => (
            <ProjectCard key={p.slug} p={p} onEnquire={(proj) => enquireProject(proj.slug)} />
          ))}
        </div>
        <p className="center">
          <Link className="btn btn-green" to="/projects">
            View All {PROJECTS.length} Projects →
          </Link>
        </p>
      </section>

      <section className="section">
        <div className="sec-head">
          <p className="sec-eyebrow">Just In</p>
          <h2>Latest &amp; Upcoming Projects</h2>
        </div>
        <div className="cards">
          {latest.map((p) => (
            <ProjectCard key={p.slug} p={p} onEnquire={(proj) => enquireProject(proj.slug)} />
          ))}
        </div>
      </section>

      <section className="section alt">
        <div className="sec-head">
          <p className="sec-eyebrow">Explore Areas</p>
          <h2>Take a Stroll Around Your Surroundings</h2>
        </div>
        <div className="city-cards">
          {CITIES.map((c) => {
            const first = PROJECTS.find((p) => p.city === c.slug && !p.imageRepresentative) || PROJECTS.find((p) => p.city === c.slug);
            const count = PROJECTS.filter((p) => p.city === c.slug).length;
            return (
              <Link className="city-card" key={c.slug} to={`/areas/${c.slug}`}>
                <img src={first?.image} alt={c.name} height="190" loading="lazy" />
                <span className="city-card-body">
                  <b>{c.name}</b>
                  <span className="city-pill">{count} Projects Listed</span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="section">
        <div className="sec-head">
          <p className="sec-eyebrow">Experience Excellence</p>
          <h2>Our Experience</h2>
          <p className="lead">One desk from your first call to possession — this is what working with Ninewall actually includes.</p>
        </div>
        <div className="exp-grid">
          {EXPERIENCE.map((s) => (
            <div className="exp-item" key={s.title}>
              <div className="exp-circle">{s.icon}</div>
              <b>{s.title}</b>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section alt">
        <div className="sec-head">
          <p className="sec-eyebrow">Grand Projects</p>
          <h2>Your Gateway to Premium Living &amp; Investment</h2>
        </div>
        <GrandSlider slides={grandSlides} />
      </section>

      <section className="section">
        <div className="sec-head">
          <p className="sec-eyebrow">How Ninewall Works</p>
          <h2>From Planning to Possession</h2>
        </div>
        <div className="steps">
          {STEPS.map((s, i) => (
            <div className={s.hl ? "step hl" : "step"} key={s.title}>
              <div className="step-circle">
                <span className="step-num">{i + 1}</span>
                {s.icon}
              </div>
              <b>{s.title}</b>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
        <div className="stats-band" aria-label="Projects by area">
          {CITIES.map((c) => (
            <div className="sb-cell" key={c.slug}>
              <b>{PROJECTS.filter((p) => p.city === c.slug).length}</b>
              <span>{c.name} Projects</span>
            </div>
          ))}
        </div>
      </section>

      <section className="section alt">
        <div className="sec-head">
          <p className="sec-eyebrow">The Corridor</p>
          <h2>Why Yamuna Expressway?</h2>
        </div>
        <div className="why-grid">
          {[
            {
              title: "Jewar Airport",
              text: "The upcoming Noida International Airport anchors this corridor.",
              img: "/images/projects/gaur-aero-suites/hero.webp",
              alt: "Residential project near Jewar Airport on the Yamuna Expressway",
            },
            {
              title: "Expressway Connectivity",
              text: "Direct road links towards Noida, Greater Noida, Delhi and Agra.",
              img: "/images/site/rep-3.webp",
              alt: "Wide expressway-side avenue lined with residential towers",
            },
            {
              title: "Film City Belt",
              text: "Planned development around Sector 21 adds to the corridor's growth story.",
              img: "/images/site/rep-5.webp",
              alt: "Residential towers at sunset along the Yamuna Expressway corridor",
            },
            {
              title: "Team Based Here",
              text: "Our main team works on this corridor — local visits and ground guidance.",
              img: "/images/site/rep-1.webp",
              alt: "Residential building at street level on the Yamuna Expressway corridor",
            },
          ].map((w) => (
            <div className="why-card" key={w.title}>
              <img src={w.img} alt={w.alt} height="140" loading="lazy" />
              <div className="why-body">
                <b>{w.title}</b>
                <p>{w.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="sec-head">
          <p className="sec-eyebrow">Client Promises</p>
          <h2>Why Clients Choose Ninewall</h2>
          <p className="lead">No star ratings, no borrowed quotes — just the promises we work by, in writing.</p>
        </div>
        <div className="why-choose-grid">
          {WHY_CHOOSE.map((w) => (
            <div className="wc-card" key={w.title}>
              <span className="wc-avatar">{w.icon}</span>
              <b>{w.title}</b>
              <span className="wc-tag">{w.tag}</span>
              <p>{w.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section two-col">
        <EmiCalculator />
        <div className="promise-box">
          <h3>The Ninewall Promise</h3>
          <ul className="promise-list">
            <li><span aria-hidden="true">✓</span> Prices exactly as published by the developer — Price on Request where nothing is published, never an invented number.</li>
            <li><span aria-hidden="true">✓</span> RERA details printed only from official builder documents, with a plain note where you should verify on the UP RERA portal yourself.</li>
            <li><span aria-hidden="true">✓</span> Projects from every major builder in our areas — compared side by side, not just one builder's stock.</li>
            <li><span aria-hidden="true">✓</span> A local team on the Yamuna Expressway for site visits and ground-level guidance.</li>
          </ul>
        </div>
      </section>

      <section className="contact-band">
        <div className="contact-band-bg" aria-hidden="true">
          <img src="/images/site/rep-3.webp" alt="" loading="lazy" />
        </div>
        <div className="contact-band-inner">
          <div className="contact-form-card">
            <p>We will respond as soon as we receive your message.</p>
            <ContactBandForm />
          </div>
          <div className="contact-side">
            <h2>Talk to a property desk that shows its working.</h2>
            <p>
              Tell us what you are looking for and our Yamuna Expressway team will call back with a short, honest
              shortlist — current prices, RERA status and site-visit options, with nothing dressed up.
            </p>
            <div className="contact-feats">
              <div className="contact-feat">
                <span className="cf-icon">{I.refresh}</span>
                <b>Updated Projects</b>
              </div>
              <div className="contact-feat">
                <span className="cf-icon">{I.filter}</span>
                <b>Smart Filters</b>
              </div>
              <div className="contact-feat">
                <span className="cf-icon">{I.chat}</span>
                <b>Straight Answers</b>
              </div>
            </div>
            <div className="hero-ctas">
              <a className="btn btn-white" href={`tel:+${SITE.phoneIntl}`} onClick={() => track("click_call", { location: "contact-band" })}>
                ☎ Call {SITE.phoneDisplay}
              </a>
              <Link className="btn btn-gold" to="/contact">
                Visit Contact Page
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="sec-head">
          <p className="sec-eyebrow">Our Insights</p>
          <h2>Read Our Latest Guides &amp; Updates</h2>
        </div>
        <div className="insight-tabs" role="tablist" aria-label="Insights">
          {[
            ["blogs", "Blogs"],
            ["news", "News"],
            ["events", "Events"],
          ].map(([v, label]) => (
            <button key={v} type="button" role="tab" aria-selected={insight === v} className={insight === v ? "chip active" : "chip"} onClick={() => setInsight(v)}>
              {label}
            </button>
          ))}
        </div>
        {insight === "blogs" && (
          <div className="cards">
            {BLOGS.slice(0, 3).map((b) => (
              <article className="pcard insight-card" key={b.slug}>
                {b.coverImage && (
                  <Link className="ecard-img" to={`/blogs/${b.slug}`}>
                    <img src={b.coverImage} alt="" loading="lazy" height="180" />
                  </Link>
                )}
                <div className="pcard-body">
                  <p className="insight-date">Posted on: {b.date || "Ninewall Realty Blog"}</p>
                  <h3>
                    <Link to={`/blogs/${b.slug}`}>{b.title}</Link>
                  </h3>
                  <p>{b.excerpt}</p>
                  <Link className="btn-outline" to={`/blogs/${b.slug}`}>
                    Read More
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
        {insight === "news" && (
          <div className="cards">
            {NEWS.slice(0, 3).map((n) => (
              <article className="pcard insight-card" key={n.slug}>
                {n.coverImage && (
                  <Link className="ecard-img" to="/news">
                    <img src={n.coverImage} alt="" loading="lazy" height="180" />
                  </Link>
                )}
                <div className="pcard-body">
                  <p className="insight-date">Posted on: {n.date || "Date to be announced"}</p>
                  <h3>
                    <Link to="/news">{n.title}</Link>
                  </h3>
                  <p>{n.excerpt}</p>
                  <Link className="btn-outline" to="/news">
                    Read More
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
        {insight === "events" && (
          <div className="cards">
            {EVENTS.slice(0, 3).map((e) => (
              <article className="pcard insight-card" key={e.slug}>
                <div className="pcard-body">
                  <p className="insight-date">
                    {e.date || "Date to be announced"} · {e.location}
                  </p>
                  <h3>
                    <Link to="/events">{e.title}</Link>
                  </h3>
                  <p>{e.excerpt}</p>
                  <Link className="btn-outline" to="/events">
                    See Events
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
        <p className="center">
          <Link className="btn btn-ghost" to={insight === "blogs" ? "/blogs" : insight === "news" ? "/news" : "/events"}>
            View All {insight === "blogs" ? "Blogs" : insight === "news" ? "News" : "Events"} →
          </Link>
        </p>
      </section>

      <section className="section alt">
        <div className="sec-head">
          <p className="sec-eyebrow">Good To Know</p>
          <h2>Common Questions</h2>
        </div>
        <div className="faq-list">
          {HOME_FAQS.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="cta-band">
        <div className="cta-band-inner">
          <div>
            <h2>Confused between projects? Talk to our team first.</h2>
            <p>Free consultation, honest shortlist, site visits on the Yamuna Expressway and across NCR.</p>
          </div>
          <div className="hero-ctas">
            <a className="btn btn-gold" href={`tel:+${SITE.phoneIntl}`} onClick={() => track("click_call", { location: "cta-band" })}>
              Call {SITE.phoneDisplay}
            </a>
            <a
              className="btn btn-wa"
              href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent("Hi, I am looking for a project. Please share details.")}`}
              target="_blank"
              rel="noreferrer"
              onClick={() => track("click_whatsapp", { location: "cta-band" })}
            >
              WhatsApp Us
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
