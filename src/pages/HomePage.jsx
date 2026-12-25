import React, { useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { PROJECTS } from "../data/projects.js";
import { BLOGS } from "../data/editorial.js";
import { CONTENT } from "../lib/site-content.js";
import ProjectCard from "../components/ProjectCard.jsx";
import { enquireProject } from "../components/Layout.jsx";
import { SITE } from "../config.js";
import { sendLead } from "../lib/lead.js";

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

const svg = (paths) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {paths}
  </svg>
);
const I = {
  building: svg(<><path d="M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16" /><path d="M15 9h4v12" /><path d="M3 21h18" /><path d="M8 7h2M8 11h2M8 15h2M11 7h1M11 11h1M11 15h1" /></>),
  shop: svg(<><path d="M4 10v10h16V10" /><path d="M3 6l1.5-3h15L21 6c0 2-1.5 3-3 3-1.2 0-2.2-.6-3-1.5C14.2 8.4 13.2 9 12 9S9.8 8.4 9 7.5C8.2 8.4 7.2 9 6 9 4.5 9 3 8 3 6Z" /><path d="M9 20v-6h6v6" /></>),
  factory: svg(<><path d="M3 21V10l6 4v-4l6 4V6h6v15" /><path d="M3 21h18" /><path d="M7 17h2M12 17h2M17 17h2" /></>),
  leaf: svg(<><path d="M5 19C5 10 12 4 20 4c0 9-5 15-13 15" /><path d="M5 19c3-6 7-9 11-11" /></>),
  handshake: svg(<><path d="M3 12l4-4 5 5" /><path d="M21 12l-4-4-5 5" /><path d="M8 8l4-4 4 4" /><path d="M7 15l3 3a2 2 0 0 0 3 0l4-4" /></>),
  loan: svg(<><path d="M4 11 12 4l8 7" /><path d="M6 10v10h12V10" /><path d="M10 14h4M10 17h4" /></>),
  compass: svg(<><circle cx="12" cy="12" r="9" /><path d="m15 9-2 5-4 1 2-5Z" /></>),
  headset: svg(<><path d="M4 13a8 8 0 0 1 16 0" /><rect x="3" y="13" width="4" height="6" rx="2" /><rect x="17" y="13" width="4" height="6" rx="2" /><path d="M19 19a4 4 0 0 1-4 2h-2" /></>),
  chat: svg(<><path d="M4 5h16v11H9l-5 4Z" /><path d="M8 10h8M8 13h5" /></>),
  search: svg(<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>),
  pin: svg(<><path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11Z" /><circle cx="12" cy="10" r="2.6" /></>),
  doc: svg(<><path d="M7 3h7l5 5v13H7Z" /><path d="M14 3v5h5" /><path d="m10 15 2 2 4-4" /></>),
  key: svg(<><circle cx="8" cy="15" r="4.5" /><path d="m11.5 11.5 8-8M17 6l3 3M14.5 8.5l2.5 2.5" /></>),
  plan: svg(<><rect x="4" y="4" width="16" height="16" /><path d="M4 12h8V4M12 12v8M12 16h8" /></>),
};

const TABS = [
  { label: "Residential", icon: "building", type: "Residential" },
  { label: "Commercial", icon: "shop", type: "Commercial" },
  { label: "Industrial", icon: "factory", type: "" },
  { label: "Farmland", icon: "leaf", type: "" },
];

const STATUS_ORDER = { "New Launch": 0, Upcoming: 1, "Under Construction": 2, "Ready to Move": 3 };
const byStatus = (a, b) => (STATUS_ORDER[a.status] ?? 9) - (STATUS_ORDER[b.status] ?? 9);
const PINNED = ["eldeco-7-peaks-residences", "godrej-arden", "ace-verde"];
const FILTERS = ["All Projects", "New Launch", "Under Construction", "Ready to Move"];

const LOCATIONS = [
  { name: "Noida", img: "/images/site/redesign/loc-0.webp", to: "/areas/noida" },
  { name: "Greater Noida", img: "/images/site/redesign/loc-1.webp", to: "/areas/greater-noida" },
  { name: "Yamuna Expressway", img: "/images/site/redesign/loc-2.webp", to: "/areas/yamuna-expressway" },
  { name: "Gurugram", img: "/images/site/redesign/loc-3.webp", enquire: "Gurugram Projects" },
  { name: "Ghaziabad", img: "/images/site/redesign/loc-4.webp", to: "/areas/ghaziabad" },
];

const SERVICES = [
  ["handshake", "Property Consultation", "Compare homes by location, budget and layout."],
  ["loan", "Home Loan Guidance", "Understand loan options and monthly payments."],
  ["compass", "Vastu Consultation", "Review room placement and entrance direction."],
  ["headset", "Customer Support", "Schedule site visits and get booking updates."],
];

const STEPS = [
  ["chat", "Initial Consultation"],
  ["search", "Property Shortlist"],
  ["pin", "Site Visits"],
  ["doc", "Booking & Paperwork"],
  ["key", "Key Handover"],
];

const STATS = [
  ["building", "6", "DEVELOPERS"],
  ["pin", "5", "NCR LOCATIONS"],
  ["loan", "4", "PROPERTY TYPES"],
  ["headset", "4", "BUYER SERVICES"],
  ["key", "5", "STEPS TO HANDOVER"],
];

function SectionHead({ eyebrow, title }) {
  return (
    <div className="nw-sec-head">
      <p className="nw-eyebrow">
        <span aria-hidden="true" /> {eyebrow} <span aria-hidden="true" />
      </p>
      <h2>{title}</h2>
    </div>
  );
}

function CallbackForm() {
  const [f, setF] = useState({ name: "", phone: "", location: "", budget: "", message: "", consent: true });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [waFallback, setWaFallback] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });
  async function submit(e) {
    e.preventDefault();
    setError("");
    if (!f.name.trim()) return setError("Please enter your name.");
    if (!/^[6-9]\d{9}$/.test(f.phone.trim())) return setError("Please enter a valid 10-digit mobile number.");
    if (!f.consent) return setError("Please tick the consent box so we can contact you.");
    setBusy(true);
    const res = await sendLead({
      name: f.name.trim(),
      phone: f.phone.trim(),
      message: [f.location && `Preferred location: ${f.location}`, f.budget && `Budget: ${f.budget}`, f.message.trim()]
        .filter(Boolean)
        .join(" · "),
      project: "Callback Request",
      sourcePage: typeof window !== "undefined" ? window.location.pathname : "",
    });
    setBusy(false);
    if (res.ok) {
      try {
        sessionStorage.setItem("nw_lead_done", "1");
      } catch (err) {
        /* ignore */
      }
      setDone(true);
    } else {
      setWaFallback(res.whatsapp);
    }
  }
  if (done)
    return (
      <div className="callback-card">
        <div className="form-done" role="status">
          <b>Thank you!</b> Your callback request has been sent — our desk will call you shortly.
        </div>
      </div>
    );
  return (
    <form className="callback-card" onSubmit={submit} noValidate>
      <h3>
        Request a Callback <span className="callback-chat" aria-hidden="true">{I.chat}</span>
      </h3>
      <p className="callback-sub">Tell us what you&rsquo;re looking for.</p>
      <div className="callback-grid">
        <label className="fld">
          <span className="sr-only">Full Name</span>
          <input value={f.name} onChange={set("name")} placeholder="Full Name" autoComplete="name" />
        </label>
        <label className="fld">
          <span className="sr-only">Mobile Number</span>
          <span className="phone-input">
            <em>+91</em>
            <input value={f.phone} onChange={set("phone")} placeholder="Mobile Number" inputMode="numeric" autoComplete="tel" />
          </span>
        </label>
        <label className="fld">
          <span className="sr-only">Preferred Location</span>
          <select value={f.location} onChange={set("location")}>
            <option value="">Preferred Location</option>
            {["Noida", "Greater Noida", "Yamuna Expressway", "Gurugram", "Ghaziabad", "Delhi"].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="fld">
          <span className="sr-only">Budget</span>
          <select value={f.budget} onChange={set("budget")}>
            <option value="">Budget</option>
            {["Under ₹1 Cr", "₹1–2 Cr", "₹2–3 Cr", "₹3–5 Cr", "Above ₹5 Cr"].map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
        </label>
        <label className="fld full">
          <span className="sr-only">Your message (optional)</span>
          <textarea value={f.message} onChange={set("message")} placeholder="Your message (optional)" rows="3" />
        </label>
        <label className="consent full">
          <input type="checkbox" checked={f.consent} onChange={set("consent")} />
          <span>I agree to be contacted by Ninewall Realty over call, SMS, email and WhatsApp.</span>
        </label>
        {error && <p className="form-error full">{error}</p>}
        {waFallback && (
          <p className="form-error full">
            We could not send the form right now.{" "}
            <a href={waFallback} target="_blank" rel="noreferrer">
              Send it on WhatsApp instead →
            </a>
          </p>
        )}
        <button className="submit-btn full" type="submit" disabled={busy}>
          {busy ? "Sending…" : "Request a Callback →"}
        </button>
      </div>
    </form>
  );
}

export default function HomePage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState(TABS[0]);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("All Projects");
  const trackRef = useRef(null);
  const blogRef = useRef(null);

  const featured = useMemo(() => {
    let list;
    if (filter === "All Projects") {
      const pinned = PINNED.map((s) => PROJECTS.find((p) => p.slug === s)).filter(Boolean);
      const rest = PROJECTS.filter((p) => !PINNED.includes(p.slug)).sort(byStatus);
      list = [...pinned, ...rest];
    } else {
      list = PROJECTS.filter((p) => p.status === filter).sort(byStatus);
    }
    return list.slice(0, 12);
  }, [filter]);

  const search = (e) => {
    e.preventDefault();
    if (!tab.type) {
      enquireProject(`${tab.label} Enquiry`);
      return;
    }
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    params.set("type", tab.type);
    navigate(`/projects?${params.toString()}`);
  };
  const scrollBy = (ref, dir) => {
    if (ref.current) ref.current.scrollBy({ left: dir * ref.current.clientWidth * 0.9, behavior: "smooth" });
  };

  return (
    <>
      {/* ===== Hero (reference 1) ===== */}
      <section className="nw-hero">
        <div className="nw-hero-inner">
          <h1>
            REAL ESTATE CONSULTANTS
            <span>IN DELHI NCR</span>
          </h1>
          <p className="nw-hero-sub">Explore properties in Noida, Greater Noida and Gurugram</p>
          <div className="nw-tabs" role="tablist" aria-label="Property type">
            {TABS.map((t) => (
              <button
                key={t.label}
                type="button"
                role="tab"
                aria-selected={tab.label === t.label}
                className={tab.label === t.label ? "nw-tab active" : "nw-tab"}
                onClick={() => setTab(t)}
              >
                <span className="nw-tab-icon">{I[t.icon]}</span> {t.label}
              </button>
            ))}
          </div>
          <form className="nw-search" onSubmit={search} role="search">
            <label className="sr-only" htmlFor="nw-search-input">
              Search by project, builder or location
            </label>
            <input
              id="nw-search-input"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by project, builder or location"
            />
            <button type="submit" className="btn btn-green">
              {I.search} Search Now
            </button>
          </form>
          {!tab.type && (
            <p className="nw-hero-note">
              We don&rsquo;t list {tab.label.toLowerCase()} projects online yet — search and our desk will call you
              with current options.
            </p>
          )}
        </div>
        <img className="nw-hero-skyline" src="/images/site/redesign/hero-skyline.webp" alt="" />
      </section>

      {/* ===== Featured (reference 2) ===== */}
      <section className="nw-section nw-featured">
        <SectionHead eyebrow="RESIDENTIAL PROJECTS" title="Explore Featured Properties in Delhi NCR" />
        <div className="nw-pills" role="group" aria-label="Filter featured projects by status">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              className={filter === f ? "nw-pill active" : "nw-pill"}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="nw-carousel-wrap">
          <button type="button" className="nw-arrow left" aria-label="Previous projects" onClick={() => scrollBy(trackRef, -1)}>
            ‹
          </button>
          <div className="nw-carousel" ref={trackRef}>
            {featured.map((p) => (
              <ProjectCard key={p.slug} p={p} featured />
            ))}
          </div>
          <button type="button" className="nw-arrow right" aria-label="Next projects" onClick={() => scrollBy(trackRef, 1)}>
            ›
          </button>
        </div>
        <p className="center">
          <Link className="btn btn-gold nw-view-all" to="/projects">
            View All Projects →
          </Link>
        </p>
      </section>

      {/* ===== Locations (reference 3) ===== */}
      <section className="nw-section">
        <SectionHead eyebrow="DELHI NCR" title="Explore Properties by Location" />
        <div className="nw-locations">
          {LOCATIONS.map((l) =>
            l.to ? (
              <Link key={l.name} className="nw-loc-card" to={l.to}>
                <img src={l.img} alt="" loading="lazy" height="340" />
                <span className="nw-loc-label">
                  <span className="nw-loc-pin" aria-hidden="true">◎</span>
                  <b>{l.name}</b>
                  <span>
                    View Projects <span aria-hidden="true">→</span>
                  </span>
                </span>
              </Link>
            ) : (
              <button key={l.name} type="button" className="nw-loc-card" onClick={() => enquireProject(l.enquire)}>
                <img src={l.img} alt="" loading="lazy" height="340" />
                <span className="nw-loc-label">
                  <span className="nw-loc-pin" aria-hidden="true">◎</span>
                  <b>{l.name}</b>
                  <span>
                    View Projects <span aria-hidden="true">→</span>
                  </span>
                </span>
              </button>
            )
          )}
        </div>
      </section>

      {/* ===== Services (reference 4) ===== */}
      <section className="nw-section" id="services">
        <SectionHead eyebrow="OUR SERVICES" title="How Ninewall Helps Homebuyers" />
        <div className="nw-services">
          {SERVICES.map(([icon, title, text]) => (
            <div className="nw-service" key={title}>
              <span className="nw-circle">{I[icon]}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ===== How it works (reference 5) ===== */}
      <section className="nw-section">
        <SectionHead eyebrow="HOW NINEWALL WORKS" title="From First Call to Key Handover" />
        <ol className="nw-steps">
          {STEPS.map(([icon, title], i) => (
            <li className="nw-step" key={title}>
              <span className="nw-circle">
                <span className="nw-step-num">{i + 1}</span>
                {I[icon]}
              </span>
              <h3>{title}</h3>
            </li>
          ))}
        </ol>
      </section>

      {/* ===== Callback (reference 6) ===== */}
      <section className="nw-callback">
        <div className="nw-callback-inner">
          <CallbackForm />
          <div className="nw-callback-side">
            <p className="nw-eyebrow light">
              <span aria-hidden="true" /> NINEWALL REALTY <span aria-hidden="true" />
            </p>
            <h2>Looking for a home in Delhi NCR?</h2>
            <p>
              Our advisors can help you compare projects, review floor plans and arrange site visits around your
              schedule.
            </p>
            <div className="nw-callback-feats">
              <span>{I.building} Project Shortlist</span>
              <span>{I.plan} Layout Review</span>
              <span>{I.pin} Site Visits</span>
            </div>
            <p className="nw-callback-call">
              Or call us on{" "}
              <a href={`tel:+${SITE.phoneIntl}`}>{SITE.phoneDisplay}</a>
            </p>
          </div>
        </div>
      </section>

      {/* ===== Stats (reference 7) ===== */}
      <section className="nw-stats" aria-label="Ninewall at a glance">
        {STATS.map(([icon, num, label]) => (
          <div className="nw-stat" key={label}>
            <span className="nw-stat-icon">{I[icon]}</span>
            <b>{num}</b>
            <span>{label}</span>
          </div>
        ))}
      </section>

      {/* ===== Blogs (reference 8) ===== */}
      <section className="nw-section">
        <div className="nw-blog-head">
          <SectionHead eyebrow="OUR BLOG" title="Read Our Latest Blogs" />
          <span className="nw-blog-arrows">
            <button type="button" className="nw-arrow small" aria-label="Previous blogs" onClick={() => scrollBy(blogRef, -1)}>
              ‹
            </button>
            <button type="button" className="nw-arrow small" aria-label="Next blogs" onClick={() => scrollBy(blogRef, 1)}>
              ›
            </button>
          </span>
        </div>
        <div className="nw-blogs" ref={blogRef}>
          {BLOGS.slice(0, 4).map((b, i) => (
            <article className="nw-blog-card" key={b.slug}>
              <Link to={`/blogs/${b.slug}`}>
                <img src={`/images/site/redesign/blog-${i}.webp`} alt="" loading="lazy" height="200" />
              </Link>
              <div className="nw-blog-body">
                <p className="nw-blog-cat">{["LOCATION GUIDE", "HOME BUYING", "CONNECTIVITY", "BUYER CHECKLIST"][i]}</p>
                <h3>
                  <Link to={`/blogs/${b.slug}`}>{b.title}</Link>
                </h3>
                <p>{b.excerpt}</p>
                <Link className="btn btn-green" to={`/blogs/${b.slug}`}>
                  Read More →
                </Link>
              </div>
            </article>
          ))}
        </div>
        <p className="center">
          <Link className="btn btn-gold nw-view-all" to="/blogs">
            View All Blogs →
          </Link>
        </p>
      </section>

      {/* ===== FAQ (kept from existing homepage; matches FAQ schema) ===== */}
      <section className="nw-section nw-faq">
        <SectionHead eyebrow="QUESTIONS" title="Frequently Asked Questions" />
        <div className="faq-list">
          {CONTENT.faqs.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
