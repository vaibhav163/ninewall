import { SITE } from "../config.js";

export function track(event, data = {}) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...data });
}

// EmailJS send (shared account, see config.js). Returns true on success,
// false on any failure — it never throws, so it can be used both as the
// fallback path and as a best-effort backup copy.
async function sendEmailJs({ name, phone, email, message, project, sourcePage }) {
  try {
    const res = await fetch(SITE.emailjs.apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service_id: SITE.emailjs.serviceId,
        template_id: SITE.emailjs.templateId,
        user_id: SITE.emailjs.publicKey,
        template_params: {
          from_name: name,
          phone,
          reply_to: email,
          project_interest: project,
          message,
          source_page: sourcePage,
        },
      }),
    });
    return res.ok;
  } catch (e) {
    return false;
  }
}

// Shared lead delivery. Exactly ONE backend lead is stored per submit, and
// the visitor's result follows the first path that works:
// 1) Backend API POST /api/enquiries (primary — leads are stored by the server)
//    On success, an EmailJS copy is ALSO sent as an email backup: the
//    server's leads file lives on the host's disk, which free hosting can
//    reset on restart/redeploy — the email copy is the safety net. A failed
//    backup email never changes the success result and never stores a
//    second lead.
// 2) If the API is unreachable: EmailJS (shared account, see config.js)
// 3) If both fail: return a WhatsApp fallback URL for the UI to show.
export async function sendLead({ name, phone, email = "", message = "", project = "", sourcePage = "" }) {
  const payload = { name, phone, email, message, project, sourcePage };
  // 1) Backend API
  try {
    const res = await fetch("/api/enquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      track("enquiry_submit", { project, method: "api" });
      // Backup email copy — best effort only; the result is already decided.
      await sendEmailJs(payload);
      return { ok: true, method: "api" };
    }
  } catch (e) {
    /* API unreachable — fall through to EmailJS */
  }
  // 2) EmailJS fallback (single attempt — the backup above only runs when
  // the API succeeded, so an enquiry is never emailed twice)
  if (await sendEmailJs(payload)) {
    track("enquiry_submit", { project, method: "emailjs" });
    return { ok: true, method: "emailjs" };
  }
  const text = encodeURIComponent(
    `Hi, I am ${name}. I am interested in ${project || "a project"} (via ${sourcePage || "Ninewall Realty website"}). Please call me on ${phone}.`
  );
  return { ok: false, whatsapp: `https://wa.me/${SITE.whatsapp}?text=${text}` };
}
