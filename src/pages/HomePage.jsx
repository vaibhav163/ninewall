import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { PROJECTS } from "../data/projects.js";
import { CITIES, BUILDERS, JOURNEY, HOME_FAQS } from "../data/content.js";
import { NEWS, BLOGS, EVENTS } from "../data/editorial.js";
import ProjectCard from "../components/ProjectCard.jsx";
import { enquireProject } from "../components/Layout.jsx";
import { SITE } from "../config.js";
import { track } from "../lib/lead.js";

function EmiCalculator() {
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

export default function HomePage() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [city, setCity] = useState("");
  const featured = PROJECTS.filter((p) => p.city === "yamuna-expressway").slice(0, 6);
  const latest = PROJECTS.filter((p) => p.status === "New Launch" || p.status === "Upcoming").slice(0, 6);
  const search = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (city) params.set("city", city);
    navigate(`/projects?${params.toString()}`);
  };
  return (
    <>
      <section className="hero">
        <div className="hero-media" aria-hidden="true">
          <img className="hero-poster-img" src={SITE.images.heroPoster} alt="" />
          <video
            className="hero-video"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster={SITE.images.heroPoster}
          >
            <source src={SITE.images.heroVideoWebm} type="video/webm" />
            <source src={SITE.images.heroVideoMp4} type="video/mp4" />
          </video>
          <div className="hero-shade" />
        </div>
        <div className="hero-inner">
          <p className="hero-kicker">Main Focus: Yamuna Expressway · Jewar Airport Corridor</p>
          <h1>Find your home on the Yamuna Expressway — and across Noida, Greater Noida, Ghaziabad &amp; Delhi</h1>
          <p className="hero-sub">
            Projects from every major builder in our areas, with honest prices and RERA notes. No invented numbers — ever.
          </p>
          <div className="hero-ctas">
            <a
              className="btn btn-blue"
              href={`tel:+${SITE.phoneIntl}`}
              onClick={() => track("click_call", { location: "hero" })}
            >
              Call {SITE.phoneDisplay}
            </a>
            <a
              className="btn btn-wa"
              href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent("Hi, I am looking for a project. Please share details.")}`}
              target="_blank"
              rel="noreferrer"
              onClick={() => track("click_whatsapp", { location: "hero" })}
            >
              WhatsApp Us
            </a>
          </div>
          <form className="hero-search" onSubmit={search}>
            <select value={city} onChange={(e) => setCity(e.target.value)} aria-label="City">
              <option value="">All Areas</option>
              {CITIES.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search project, sector or builder…" aria-label="Search" />
            <button className="btn btn-blue" type="submit">
              Search
            </button>
          </form>
          <div className="chips">
            <span>Popular:</span>
            {["Sector 22D", "Jewar Airport", "Sector 150 Noida", "Pari Chowk", "Siddharth Vihar", "Plots"].map((c) => (
              <Link key={c} className="chip" to={`/projects?q=${encodeURIComponent(c.split(" ").slice(-1)[0] === "Noida" ? "Sector 150" : c)}`}>
                {c}
              </Link>
            ))}
          </div>
          <div className="chips">
            <span>Trending:</span>
            {PROJECTS.slice(0, 4).map((p) => (
              <Link key={p.slug} className="chip" to={`/projects/${p.slug}`}>
                {p.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <h2>Featured Projects — Yamuna Expressway First</h2>
        <div className="cards">
          {featured.map((p) => (
            <ProjectCard key={p.slug} p={p} onEnquire={(proj) => enquireProject(proj.slug)} />
          ))}
        </div>
        <p className="center">
          <Link className="btn btn-blue" to="/areas/yamuna-expressway">
            See all Yamuna Expressway projects →
          </Link>
        </p>
      </section>

      <section className="section alt">
        <h2>Why Yamuna Expressway?</h2>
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
        <h2>Latest &amp; Upcoming Projects</h2>
        <div className="cards">
          {latest.map((p) => (
            <ProjectCard key={p.slug} p={p} onEnquire={(proj) => enquireProject(proj.slug)} />
          ))}
        </div>
      </section>

      <section className="section alt">
        <h2>Explore by Area</h2>
        <div className="cards">
          {CITIES.map((c) => (
            <article className="pcard" key={c.slug}>
              <Link className="pcard-img area-img" to={`/areas/${c.slug}`}>
                <img
                  src={(PROJECTS.find((p) => p.city === c.slug && !p.imageRepresentative) || PROJECTS.find((p) => p.city === c.slug))?.image}
                  alt={c.name}
                  height="160"
                  loading="lazy"
                />
              </Link>
              <div className="pcard-body">
                <h3>
                  <Link to={`/areas/${c.slug}`}>{c.name}</Link>
                </h3>
                <p className="pcard-loc">{c.tagline}</p>
                <p>{c.desc}</p>
                <p className="pcard-rera">{PROJECTS.filter((p) => p.city === c.slug).length} projects listed</p>
                <Link className="btn btn-ghost" to={`/areas/${c.slug}`}>
                  View Projects →
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section">
        <h2>How We Work — 7 Simple Steps</h2>
        <ol className="journey">
          {JOURNEY.map(([t, d], i) => (
            <li key={t}>
              <span>{i + 1}</span>
              <b>{t}</b>
              <p>{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="section alt two-col">
        <EmiCalculator />
        <div>
          <h3>Builders We Work With</h3>
          <div className="builder-strip">
            {BUILDERS.map((b) => (
              <Link key={b.name} className="builder-tile" to="/builders" aria-label={b.name}>
                <img src={b.logo} alt={`${b.name} logo`} height="44" loading="lazy" />
              </Link>
            ))}
          </div>
          <p className="small">We also list projects from many other builders active in our areas, so you can compare widely.</p>
        </div>
      </section>

      <section className="section three-col-section">
        <div>
          <h3>Latest News</h3>
          {NEWS[0]?.coverImage && (
            <Link className="home-ed-img" to="/news">
              <img src={NEWS[0].coverImage} alt="" loading="lazy" height="140" />
            </Link>
          )}
          {NEWS.slice(0, 4).map((n) => (
            <p key={n.slug}>
              <Link to="/news">{n.title}</Link>
            </p>
          ))}
          <p>
            <Link to="/news">All news →</Link>
          </p>
        </div>
        <div>
          <h3>From the Blog</h3>
          {BLOGS[0]?.coverImage && (
            <Link className="home-ed-img" to={`/blogs/${BLOGS[0].slug}`}>
              <img src={BLOGS[0].coverImage} alt="" loading="lazy" height="140" />
            </Link>
          )}
          {BLOGS.slice(0, 4).map((b) => (
            <p key={b.slug}>
              <Link to={`/blogs/${b.slug}`}>{b.title}</Link>
            </p>
          ))}
          <p>
            <Link to="/blogs">All blogs →</Link>
          </p>
        </div>
        <div>
          <h3>Upcoming Events</h3>
          {EVENTS.map((e) => (
            <p key={e.slug}>
              <Link to="/events">{e.title}</Link> — {e.date || "Date to be announced"}
            </p>
          ))}
        </div>
      </section>

      <section className="section alt">
        <h2>Common Questions</h2>
        <div className="faq-list">
          {HOME_FAQS.map((f) => (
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
