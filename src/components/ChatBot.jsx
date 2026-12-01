import React, { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { PROJECTS } from "../data/projects.js";
import { SITE } from "../config.js";
import { sendLead, track } from "../lib/lead.js";

// Simple rule-based chat assistant (no external AI service, no API keys).
// It is the fallback lead path for visitors who skip the popup/form: it asks
// area/project -> name -> 10-digit mobile, then sends ONE lead through the
// shared sendLead pipeline (backend API -> EmailJS -> WhatsApp fallback), so
// the lead lands in server/data/leads.json and shows in the admin panel with
// "Chatbot lead" in the message. Nothing else is stored — no transcripts.
const AREAS = ["Yamuna Expressway", "Noida", "Greater Noida", "Ghaziabad", "Delhi"];
const POPULAR = (() => {
  const pool = [
    ...PROJECTS.filter((p) => p.status === "New Launch"),
    ...PROJECTS.filter((p) => p.city === "yamuna-expressway"),
    ...PROJECTS,
  ];
  const seen = new Set();
  const out = [];
  for (const p of pool) {
    if (!seen.has(p.name)) {
      seen.add(p.name);
      out.push(p.name);
    }
    if (out.length >= 6) break;
  }
  return out;
})();

const GREETING = "Hello! Welcome to Ninewall Realty. Which area are you looking in?";

export default function ChatBot() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const [msgs, setMsgs] = useState([]);
  const [step, setStep] = useState("area"); // area | project | name | mobile | sending | done | failed
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [choice, setChoice] = useState("");
  const [userName, setUserName] = useState("");
  const startedRef = useRef(false);
  const failRef = useRef(0);
  const msgsRef = useRef(null);
  const timersRef = useRef([]);

  const later = (fn, ms) => {
    const t = setTimeout(fn, ms);
    timersRef.current.push(t);
    return t;
  };
  useEffect(() => () => timersRef.current.forEach(clearTimeout), []);

  // Teaser bubble: once per session, ~8s in, only if no lead was submitted
  // and no popup/modal is covering the screen at that moment.
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (sessionStorage.getItem("nw_teaser_seen") || sessionStorage.getItem("nw_lead_done")) return;
    let tries = 0;
    let t;
    const check = () => {
      tries += 1;
      if (sessionStorage.getItem("nw_lead_done")) return;
      if (document.querySelector(".simplepop-overlay") || document.querySelector(".popup-overlay") || document.querySelector(".chatwin")) {
        if (tries < 3) t = setTimeout(check, 7000);
        return;
      }
      sessionStorage.setItem("nw_teaser_seen", "1");
      setTeaser(true);
    };
    t = setTimeout(check, 8000);
    return () => clearTimeout(t);
  }, []);

  // Keep the latest message in view.
  useEffect(() => {
    const el = msgsRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [msgs, typing, open]);

  // Esc closes the chat window.
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open ]);

  const pushUser = (text) => setMsgs((m) => [...m, { from: "user", text }]);
  const botSay = (text, links) => {
    setTyping(true);
    later(() => {
      setTyping(false);
      setMsgs((m) => [...m, { from: "bot", text, links }]);
    }, 450);
  };

  const openChat = () => {
    setTeaser(false);
    setOpen(true);
    track("chat_open", {});
    if (!startedRef.current) {
      startedRef.current = true;
      setMsgs([{ from: "bot", text: GREETING }]);
      setStep("area");
    }
  };

  const restart = () => {
    setChoice("");
    setUserName("");
    setInput("");
    failRef.current = 0;
    setStep("area");
    setMsgs([{ from: "bot", text: GREETING }]);
  };

  async function submitLead(name, phone, interest) {
    setStep("sending");
    const res = await sendLead({
      name,
      phone,
      email: "",
      message: `Chatbot lead — interested in ${interest}`,
      project: interest,
      sourcePage: pathname,
    });
    if (res.ok) {
      try {
        sessionStorage.setItem("nw_lead_done", "1");
      } catch (err) {
        /* sessionStorage unavailable */
      }
      track("chat_lead_submit", { project: interest, method: res.method });
      botSay(`Thank you, ${name.split(" ")[0]}! Our team will call you shortly.`, [
        { label: "Call Now", href: `tel:+${SITE.phoneIntl}` },
        {
          label: "WhatsApp",
          href: `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent("Hi, I just shared my number on the Ninewall Realty chat. Please call me back.")}`,
        },
      ]);
      setStep("done");
    } else {
      botSay("Sorry, I could not send that right now. You can reach us instantly on WhatsApp or by call.", [
        { label: "WhatsApp", href: res.whatsapp },
        { label: "Call Now", href: `tel:+${SITE.phoneIntl}` },
      ]);
      setStep("failed");
    }
  }

  function matchArea(text) {
    const t = text.toLowerCase();
    if (t.includes("yamuna")) return "Yamuna Expressway";
    if (t.includes("greater noida") || t.includes("noida west") || t.includes("noida extension")) return "Greater Noida";
    if (t.includes("ghaziabad")) return "Ghaziabad";
    if (t.includes("delhi")) return "Delhi";
    if (t.includes("noida")) return "Noida";
    return null;
  }

  function advance(raw) {
    const text = raw.trim();
    if (!text) return;
    if (step === "done" || step === "failed") {
      if (/start again|restart/i.test(text)) restart();
      return;
    }
    if (step === "sending") return;
    pushUser(text);
    setInput("");

    if (step === "area") {
      if (/specific project|a project|project/i.test(text) && !matchArea(text)) {
        botSay("Sure — which project are you interested in? Tap one below, or type the project name.");
        setStep("project");
        return;
      }
      const area = matchArea(text);
      if (area) {
        setChoice(area);
        botSay(`Great — ${area} has several good options. May I have your name?`);
        setStep("name");
        return;
      }
      const proj = PROJECTS.find((p) => text.length >= 4 && p.name.toLowerCase().includes(text.toLowerCase()));
      if (proj) {
        setChoice(proj.name);
        botSay(`${proj.name} — good pick. May I have your name?`);
        setStep("name");
        return;
      }
      botSay("Please pick an area from the options below — or type a project name if you have one in mind.");
      return;
    }

    if (step === "project") {
      setChoice(text);
      botSay("May I have your name?");
      setStep("name");
      return;
    }

    if (step === "name") {
      if (text.replace(/[^a-zA-Z ]/g, "").trim().length < 2) {
        botSay("May I have your name, please?");
        return;
      }
      setUserName(text);
      botSay(`Thanks, ${text.split(" ")[0]}. And your 10-digit mobile number? Our team will call you back.`);
      setStep("mobile");
      return;
    }

    if (step === "mobile") {
      let digits = text.replace(/\D/g, "");
      if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
      if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
      if (!/^[6-9]\d{9}$/.test(digits)) {
        failRef.current += 1;
        if (failRef.current >= 3) {
          failRef.current = 0;
          botSay("That number still doesn't look right. You can also reach us directly — or type the number once more and I'll try again.", [
            { label: "Call Now", href: `tel:+${SITE.phoneIntl}` },
            {
              label: "WhatsApp",
              href: `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent("Hi, I am interested in a project. Please call me back.")}`,
            },
          ]);
        } else {
          botSay("That doesn't look like a valid 10-digit mobile number. Please check it and type it again.");
        }
        return;
      }
      submitLead(userName, digits, choice);
    }
  }

  const quickReplies =
    step === "area"
      ? [...AREAS, "A specific project"]
      : step === "project"
        ? POPULAR
        : step === "done" || step === "failed"
          ? ["Start again"]
          : [];
  const inputDisabled = step === "sending" || step === "done" || step === "failed";
  const placeholder =
    step === "name"
      ? "Type your name…"
      : step === "mobile"
        ? "10-digit mobile number"
        : step === "project"
          ? "Type a project name…"
          : "Type here…";

  return (
    <>
      {teaser && !open && (
        <div className="chatteaser" role="button" tabIndex={0} onClick={openChat}>
          <span>Chat with us — get prices &amp; site visit</span>
          <button
            type="button"
            aria-label="Dismiss"
            onClick={(e) => {
              e.stopPropagation();
              setTeaser(false);
            }}
          >
            ×
          </button>
        </div>
      )}
      {!open && (
        <button type="button" className="chatbtn" onClick={openChat} aria-label="Chat with Ninewall Realty">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
            <path
              fill="currentColor"
              d="M12 3C6.5 3 2 6.9 2 11.8c0 2.8 1.5 5.3 3.9 7L5.4 22l4.3-2.3c.7.2 1.5.3 2.3.3 5.5 0 10-3.9 10-8.8S17.5 3 12 3z"
            />
          </svg>
          <span>Chat</span>
        </button>
      )}
      {open && (
        <div className="chatwin" role="dialog" aria-label="Ninewall Realty chat">
          <div className="chatwin-head">
            <div>
              <b>Ninewall Realty</b>
              <small>Chat — we usually reply fast</small>
            </div>
            <button type="button" className="chatwin-close" aria-label="Close chat" onClick={() => setOpen(false)}>
              ×
            </button>
          </div>
          <div className="chatmsgs" ref={msgsRef}>
            {msgs.map((m, i) => (
              <div key={i} className={`chatmsg ${m.from}`}>
                <span>{m.text}</span>
                {m.links && (
                  <span className="chatmsg-links">
                    {m.links.map((l) => (
                      <a key={l.label} href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
                        {l.label}
                      </a>
                    ))}
                  </span>
                )}
              </div>
            ))}
            {typing && (
              <div className="chatmsg bot chattyping" aria-hidden="true">
                <span>•••</span>
              </div>
            )}
          </div>
          {quickReplies.length > 0 && (
            <div className="chatquick">
              {quickReplies.map((q) => (
                <button key={q} type="button" onClick={() => advance(q)}>
                  {q}
                </button>
              ))}
            </div>
          )}
          <form
            className="chatform"
            onSubmit={(e) => {
              e.preventDefault();
              advance(input);
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={placeholder}
              disabled={inputDisabled}
              inputMode={step === "mobile" ? "numeric" : "text"}
              autoComplete={step === "name" ? "name" : step === "mobile" ? "tel" : "off"}
              aria-label="Type your message"
            />
            <button type="submit" disabled={inputDisabled || !input.trim()}>
              Send
            </button>
          </form>
        </div>
      )}
    </>
  );
}
