import { SITE } from "../config.js";

export function track(event, data = {}) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...data });
}

// Shared lead delivery with EXACTLY ONE successful send path per submit:
// 1) Backend API POST /api/enquiries (primary — leads are stored by the server)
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
      return { ok: true, method: "api" };
    }
  } catch (e) {
    /* API unreachable — fall through to EmailJS */
  }
  // 2) EmailJS fallback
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
    if (res.ok) {
      track("enquiry_submit", { project, method: "emailjs" });
      return { ok: true, method: "emailjs" };
    }
  } catch (e) {
    /* fall through to WhatsApp */
  }
  const text = encodeURIComponent(
    `Hi, I am ${name}. I am interested in ${project || "a project"} (via ${sourcePage || "Ninewall Realty website"}). Please call me on ${phone}.`
  );
  return { ok: false, whatsapp: `https://wa.me/${SITE.whatsapp}?text=${text}` };
}
