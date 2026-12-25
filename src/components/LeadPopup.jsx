import React, { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { PROJECTS } from "../data/projects.js";
import { LANDING_PAGES } from "../data/landing.js";
import { SITE } from "../config.js";
import { sendLead } from "../lib/lead.js";

// Simple lead popup (replaces popup v2, 2026-12-01): plain white card.
// Scope: homepage + project pages + SEO landing pages (2026-12-25, where
// it shows a minimalist photo header and the project dropdown is limited
// to that page's matching projects). Appears ~5s after the
// page opens, once per session (flag set only when it actually displays),
// never after any lead was already submitted this session ("nw_lead_done",
// shared with the chatbot and the enquiry forms), and not while the Enquire
// modal or the chat window is open.
const CONSENT_TEXT =
  "I agree to be contacted by Ninewall Realty over call, SMS, email and WhatsApp, overriding DNC/NDNC registration.";

export default function LeadPopup({ project = null, projects = null }) {
  const { pathname } = useLocation();
  const isLanding = LANDING_PAGES.some((l) => l.path === pathname.replace(/\/$/, ""));
  const inScope = pathname === "/" || isLanding || /^\/projects\/[a-z0-9-]+\/?$/.test(pathname);
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ name: "", phone: "", message: "", project: "", consent: true });
  const options = projects && projects.length ? projects : PROJECTS;
  const selected = options.find((p) => p.name === f.project) || project;
  const photo = isLanding ? (selected && !selected.imageRepresentative ? selected.image : SITE.images.homeHero) : null;
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [waFallback, setWaFallback] = useState("");
  const [error, setError] = useState("");
  const closeTimer = useRef(null);

  // Show timer, re-armed per in-scope page.
  useEffect(() => {
    setOpen(false);
    if (!inScope || typeof window === "undefined") return;
    if (sessionStorage.getItem("nw_popup_seen") || sessionStorage.getItem("nw_lead_done")) return;
    let retry = null;
    const tryShow = () => {
      if (sessionStorage.getItem("nw_popup_seen") || sessionStorage.getItem("nw_lead_done")) return;
      // Don't fight the Enquire modal or an open chat window — retry once.
      if (document.querySelector(".popup-overlay") || document.querySelector(".chatwin")) {
        retry = setTimeout(tryShow, 6000);
        return;
      }
      sessionStorage.setItem("nw_popup_seen", "1");
      setF((prev) => ({ ...prev, project: project ? project.name : prev.project }));
      setOpen(true);
    };
    const t = setTimeout(tryShow, 5000);
    return () => {
      clearTimeout(t);
      if (retry) clearTimeout(retry);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, inScope]);

  // Esc closes.
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open ]);

  useEffect(() => () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  }, []);

  if (!open || !inScope) return null;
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
      email: "",
      message: f.message.trim(),
      project: f.project,
      sourcePage: pathname,
    });
    setBusy(false);
    if (res.ok) {
      try {
        sessionStorage.setItem("nw_lead_done", "1");
      } catch (err) {
        /* sessionStorage unavailable */
      }
      setDone(true);
      closeTimer.current = setTimeout(() => setOpen(false), 2500);
    } else {
      setWaFallback(res.whatsapp);
    }
  }

  return (
    <div
      className="simplepop-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Enquire now"
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <div className="simplepop-card">
        <button className="simplepop-close" aria-label="Close" onClick={() => setOpen(false)}>
          ×
        </button>
        {photo && (
          <div className="simplepop-photo">
            <img src={photo} alt="" loading="lazy" />
          </div>
        )}
        <h3>{f.project || (project ? project.name : "Enquire Now")}</h3>
        <p className="simplepop-tag">Share your details — our team will call you back.</p>
        {done ? (
          <div className="form-done" role="status">
            <b>Thank you!</b> Your enquiry has been sent — our desk will call you back shortly.
          </div>
        ) : (
          <form className="simplepop-form" onSubmit={submit} noValidate>
            <label className="simplepop-fld">
              <span>Project / Interest</span>
              <select value={f.project} onChange={set("project")}>
                <option value="">General Enquiry</option>
                {options.map((p) => (
                  <option key={p.slug} value={p.name}>
                    {p.name} — {p.cityName}
                  </option>
                ))}
              </select>
            </label>
            <label className="simplepop-fld">
              <span>Your Name</span>
              <input value={f.name} onChange={set("name")} placeholder="Your Name" autoComplete="name" />
            </label>
            <label className="simplepop-fld">
              <span>Mobile Number</span>
              <span className="phone-input">
                <em>+91</em>
                <input
                  value={f.phone}
                  onChange={set("phone")}
                  placeholder="10-digit mobile"
                  inputMode="numeric"
                  autoComplete="tel"
                />
              </span>
            </label>
            <label className="simplepop-fld">
              <span>Message</span>
              <input value={f.message} onChange={set("message")} placeholder="Message (optional)" />
            </label>
            <label className="simplepop-consent">
              <input type="checkbox" checked={f.consent} onChange={set("consent")} />
              <span>{CONSENT_TEXT}</span>
            </label>
            {error && <p className="form-error">{error}</p>}
            <button className="submit-btn" type="submit" disabled={busy}>
              {busy ? "Sending…" : "Submit"}
            </button>
            {waFallback && (
              <p className="form-error">
                We could not send the form right now.{" "}
                <a href={waFallback} target="_blank" rel="noreferrer">
                  Send it on WhatsApp instead →
                </a>
              </p>
            )}
            <p className="form-note">
              Or call us on <a href={`tel:+${SITE.phoneIntl}`}>{SITE.phoneDisplay}</a>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
