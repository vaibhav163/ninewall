import React from "react";
import { Link } from "react-router-dom";
import { enquireProject } from "./Layout.jsx";

// Reference-style card: photo with Featured badge, name, location, config,
// price, View Details (outline) + Enquire Now (deep green). Facts render
// exactly as recorded in project data — Price on Request where unverified.
export default function ProjectCard({ p, featured = false }) {
  return (
    <article className="pcard">
      <Link className="pcard-img" to={`/projects/${p.slug}`}>
        <img src={p.image} alt={`${p.name} — ${p.imageRepresentative ? "representative photo" : "project photo"}`} loading="lazy" height="240" />
        {featured && <span className="pcard-featured">★ Featured</span>}
        <span className="badge status-pill">{p.status}</span>
      </Link>
      <div className="pcard-body">
        <h3>
          <Link to={`/projects/${p.slug}`}>{p.name}</Link>
        </h3>
        <p className="pcard-loc">
          <span aria-hidden="true">◎</span> {p.location}
        </p>
        <p className="pcard-config">
          <span aria-hidden="true">▭</span> {p.config || p.type}
        </p>
        <p className="pcard-price">{p.price}</p>
        <p className="pcard-rera">{p.rera ? `RERA: ${p.rera}` : "RERA: Verify on UP RERA portal"} · by {p.builder}</p>
        <div className="pcard-actions">
          <Link className="btn btn-outline" to={`/projects/${p.slug}`}>
            View Details
          </Link>
          <button className="btn btn-green" type="button" onClick={() => enquireProject(p.slug)}>
            Enquire Now
          </button>
        </div>
      </div>
    </article>
  );
}
