import React, { useState } from "react";
import { SITE } from "../config.js";
import { PROJECTS } from "../data/projects.js";
import { sendLead } from "../lib/lead.js";

// Shared enquiry form: inline page forms and the lead popup use this.
// One submit -> one send path (API, else EmailJS, else WhatsApp link).
export default function EnquiryForm({ project = "", compact = false, onDone }) {
  const [f, setF] = useState({ name: "", phone: "", email: "", message: "", project, consent: true });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [waFallback, setWaFallback] = useState("");
  const [error, setError] = useState("");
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
      email: f.email.trim(),
      message: f.message.trim(),
      project: f.project,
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
      setF({ name: "", phone: "", email: "", message: "", project, consent: true });
      if (onDone) onDone();
    } else {
      setWaFallback(res.whatsapp);
    }
  }

  if (done) {
    return (
      <div className="form-done" role="status">
        <b>Thank you!</b> Your enquiry has been sent — our desk will call you back shortly.
      </div>
    );
  }
  return (
    <form className={compact ? "enquiry compact" : "enquiry"} onSubmit={submit} noValidate>
      <label className="fld full">
        <span>Project / Interest</span>
        <select value={f.project} onChange={set("project")}>
          <option value="">General Enquiry</option>
          {PROJECTS.map((p) => (
            <option key={p.slug} value={p.name}>
              {p.name} — {p.cityName}
            </option>
          ))}
        </select>
      </label>
      <label className="fld">
        <span>Your Name</span>
        <input value={f.name} onChange={set("name")} placeholder="Your Name" autoComplete="name" />
      </label>
      <label className="fld">
        <span>Mobile Number</span>
        <span className="phone-input">
          <em>+91</em>
          <input value={f.phone} onChange={set("phone")} placeholder="10-digit mobile" inputMode="numeric" autoComplete="tel" />
        </span>
      </label>
      <label className="fld">
        <span>Your Email Address</span>
        <input value={f.email} onChange={set("email")} placeholder="Your Email Address" type="email" autoComplete="email" />
      </label>
      <label className="fld">
        <span>Message</span>
        <input value={f.message} onChange={set("message")} placeholder="Message (optional)" />
      </label>
      <label className="consent full">
        <input type="checkbox" checked={f.consent} onChange={set("consent")} />
        <span>
          I agree to be contacted by Ninewall Realty over call, SMS, email and WhatsApp, overriding DNC/NDNC registration.
        </span>
      </label>
      {error && <p className="form-error full">{error}</p>}
      <button className="submit-btn full" type="submit" disabled={busy}>
        {busy ? "Sending…" : "Submit"}
      </button>
      {waFallback && (
        <p className="form-error full">
          We could not send the form right now.{" "}
          <a href={waFallback} target="_blank" rel="noreferrer">
            Send it on WhatsApp instead →
          </a>
        </p>
      )}
      <p className="form-note full">
        Or call us on <a href={`tel:+${SITE.phoneIntl}`}>{SITE.phoneDisplay}</a>
      </p>
    </form>
  );
}
