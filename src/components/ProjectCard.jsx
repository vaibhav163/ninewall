import React from "react";
import { Link } from "react-router-dom";

export default function ProjectCard({ p, onEnquire }) {
  return (
    <article className="pcard">
      <Link className="pcard-img" to={`/projects/${p.slug}`}>
        <img src={p.image} alt={`${p.name} — ${p.imageRepresentative ? "representative photo" : "project photo"}`} loading="lazy" height="240" />
        <span className="badge">{p.status}</span>
      </Link>
      <div className="pcard-body">
        <h3>
          <Link to={`/projects/${p.slug}`}>{p.name}</Link>
        </h3>
        <p className="pcard-loc">
          {p.location} · by {p.builder}
        </p>
        <div className="pcard-meta">
          <div>
            <b>Type</b>
            {p.type}
          </div>
          <div>
            <b>Price</b>
            {p.price}
          </div>
          {p.config ? (
            <div>
              <b>Config</b>
              {p.config}
            </div>
          ) : null}
          <div>
            <b>Status</b>
            {p.status}
          </div>
        </div>
        <p className="pcard-rera">{p.rera ? `RERA: ${p.rera}` : "RERA: Verify on UP RERA portal"}</p>
        <div className="pcard-actions">
          <Link className="btn btn-ghost" to={`/projects/${p.slug}`}>
            View Details
          </Link>
          <button className="btn btn-rust" type="button" onClick={() => onEnquire && onEnquire(p)}>
            Enquire →
          </button>
        </div>
      </div>
    </article>
  );
}
