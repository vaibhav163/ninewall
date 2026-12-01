import React from "react";
import { Link } from "react-router-dom";

// Dark reference-style card anatomy: photo with a green type pill (top-left),
// gold status pill (top-right) and a RERA strip along the photo bottom; body
// with white name, location, a 3-column spec grid (fields that exist in the
// data only), price in green, and a full-width gold "More Details" button.
export default function ProjectCard({ p, onEnquire }) {
  const ribbonClass = p.type === "Commercial" ? "ribbon ribbon-red" : p.type === "Plots" ? "ribbon ribbon-gold" : "ribbon";
  return (
    <article className="pcard">
      <Link className="pcard-img" to={`/projects/${p.slug}`}>
        <img src={p.image} alt={`${p.name} — ${p.imageRepresentative ? "representative photo" : "project photo"}`} loading="lazy" height="220" />
        <span className={ribbonClass}>{p.type}</span>
        <span className="badge status-pill">{p.status}</span>
        <span className="pcard-rera-strip">{p.rera ? `RERA: ${p.rera}` : "RERA: Verify on UP RERA portal"}</span>
      </Link>
      <div className="pcard-body">
        <h3>
          <Link to={`/projects/${p.slug}`}>{p.name}</Link>
        </h3>
        <p className="pcard-loc">
          <span aria-hidden="true">📍</span> {p.location}
        </p>
        <div className="pcard-specs">
          <div className="spec">
            <b>Config</b>
            <span>{p.config || "On Request"}</span>
          </div>
          <div className="spec">
            <b>Locality</b>
            <span>{p.area || p.cityName}</span>
          </div>
          <div className="spec">
            <b>Status</b>
            <span>{p.status}</span>
          </div>
        </div>
        <p className="pcard-price">{p.price}</p>
        <p className="pcard-builder">by {p.builder}</p>
        <div className="pcard-actions">
          <Link className="btn btn-gold" to={`/projects/${p.slug}`}>
            More Details
          </Link>
        </div>
      </div>
    </article>
  );
}
