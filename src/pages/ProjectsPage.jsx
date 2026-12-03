import React, { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { PROJECTS } from "../data/projects.js";
import { CITIES } from "../data/catalog.js";
import { CONTENT } from "../lib/site-content.js";
import { builderSlug } from "../data/defaults.js";
import ProjectCard from "../components/ProjectCard.jsx";
import { enquireProject, showToast } from "../components/Layout.jsx";

const STATUSES = ["New Launch", "Under Construction", "Ready to Move", "Upcoming"];
const TYPES = ["Residential", "Commercial", "Plots"];

export default function ProjectsPage() {
  const [params, setParams] = useSearchParams();
  const [shortlist, setShortlist] = useState([]);
  const [compare, setCompare] = useState([]);
  const [sort, setSort] = useState("featured");
  const q = params.get("q") || "";
  const city = params.get("city") || "";
  const status = params.get("status") || "";
  const type = params.get("type") || "";
  const builders = useMemo(() => [...new Set(PROJECTS.map((p) => p.builder))].sort(), []);
  const rawBuilder = params.get("builder") || "";
  const builder = builders.find((b) => b.toLowerCase() === rawBuilder.toLowerCase()) || rawBuilder;
  // Builder views are this page with a ?builder= filter (there is no separate
  // builder page URL). When a partner builder is selected, use that builder's
  // own SEO title/description from the admin panel's Page Content / SEO
  // section; otherwise use the All Projects meta.
  useEffect(() => {
    const m = (builder && CONTENT.metaBuilders[builderSlug(builder)]) || CONTENT.meta.projects;
    document.title = m.title;
    const tag = document.querySelector('meta[name="description"]');
    if (tag) tag.setAttribute("content", m.description);
  }, [builder]);
  const set = (k, v) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v);
    else next.delete(k);
    setParams(next);
  };
  const results = useMemo(
    () =>
      PROJECTS.filter((p) => {
        if (city && p.city !== city) return false;
        if (status && p.status !== status) return false;
        if (type && p.type !== type) return false;
        if (builder && p.builder.toLowerCase() !== builder.toLowerCase()) return false;
        if (q) {
          const hay = `${p.name} ${p.location} ${p.builder} ${p.cityName}`.toLowerCase();
          if (!hay.includes(q.toLowerCase())) return false;
        }
        return true;
      }),
    [q, city, status, type, builder]
  );
  const sorted = useMemo(() => {
    const out = [...results];
    if (sort === "name-az") out.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "name-za") out.sort((a, b) => b.name.localeCompare(a.name));
    return out;
  }, [results, sort]);
  const toggle = (list, setList, slug, label) => {
    if (list.includes(slug)) setList(list.filter((s) => s !== slug));
    else {
      if (list.length >= 3) return showToast(`You can ${label} up to 3 projects`);
      setList([...list, slug]);
      showToast(label === "shortlist" ? "Added to shortlist" : "Added to compare");
    }
  };
  const compareProjects = compare.map((s) => PROJECTS.find((p) => p.slug === s)).filter(Boolean);
  return (
    <section className="section">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link> / <span>Projects</span>
      </nav>
      <h1>All Projects ({PROJECTS.length} Projects Found)</h1>
      <p>
        Projects across Yamuna Expressway, Noida, Greater Noida, Ghaziabad and Delhi. Prices shown exactly as
        published by developers where available — otherwise Price on Request.
      </p>
      <div className="listing-layout">
      <aside className="listing-side">
      <div className="filterrow">
        <label>
          Search
          <input value={q} onChange={(e) => set("q", e.target.value)} placeholder="Project, sector, builder…" />
        </label>
        <label>
          City / Area
          <select value={city} onChange={(e) => set("city", e.target.value)}>
            <option value="">All Areas</option>
            {CITIES.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Status
          <select value={status} onChange={(e) => set("status", e.target.value)}>
            <option value="">Any Status</option>
            {STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          Type
          <select value={type} onChange={(e) => set("type", e.target.value)}>
            <option value="">Any Type</option>
            {TYPES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          Builder
          <select value={builder} onChange={(e) => set("builder", e.target.value)}>
            <option value="">All Builders</option>
            {builders.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
        </label>
      </div>
      </aside>
      <div className="listing-main">
      <div className="sortbar">
        <p className="small">
          {results.length} project(s) found · Shortlisted: {shortlist.length} · Compare: {compare.length}
        </p>
        <label className="sortsel">
          Sort by
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="featured">Featured</option>
            <option value="name-az">Name A–Z</option>
            <option value="name-za">Name Z–A</option>
          </select>
        </label>
      </div>
      {results.length === 0 ? (
        <div className="empty-state">
          <h3>No projects match these filters</h3>
          <p>Try removing a filter, or call us — our desk covers more projects than any single listing page.</p>
          <button
            className="btn btn-blue"
            onClick={() => setParams(new URLSearchParams())}
            type="button"
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <div className="cards">
          {sorted.map((p) => (
            <div key={p.slug} className="card-wrap">
              <ProjectCard p={p} onEnquire={(proj) => enquireProject(proj.slug)} />
              <div className="card-tools">
                <button type="button" aria-pressed={shortlist.includes(p.slug)} onClick={() => toggle(shortlist, setShortlist, p.slug, "shortlist")}>
                  {shortlist.includes(p.slug) ? "♥ Shortlisted" : "♡ Shortlist"}
                </button>
                <button type="button" aria-pressed={compare.includes(p.slug)} onClick={() => toggle(compare, setCompare, p.slug, "compare")}>
                  {compare.includes(p.slug) ? "✓ In Compare" : "Compare"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      {compareProjects.length > 1 && (
        <div className="compare-table-wrap">
          <h2>Compare Projects</h2>
          <table className="compare-table">
            <thead>
              <tr>
                <th>Field</th>
                {compareProjects.map((p) => (
                  <th key={p.slug}>{p.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                ["Location", (p) => p.location],
                ["Builder", (p) => p.builder],
                ["Type", (p) => p.type],
                ["Status", (p) => p.status],
                ["Price", (p) => p.price],
                ["RERA", (p) => p.rera || "Verify on UP RERA portal"],
              ].map(([label, fn]) => (
                <tr key={label}>
                  <td>
                    <b>{label}</b>
                  </td>
                  {compareProjects.map((p) => (
                    <td key={p.slug}>{fn(p)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      </div>
      </div>
    </section>
  );
}
