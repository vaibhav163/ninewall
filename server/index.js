// Ninewall Realty — Node + Express backend.
// Serves the JSON API (projects / news / blogs / events / enquiries), the
// employee admin panel (/admin, API under /api/admin/) and, when the frontend
// has been built, the prerendered site from ../dist.
//
// Run:  node server/index.js        (PORT env, default 4000)
// First admin: set ADMIN_EMAIL + ADMIN_PASSWORD env before first boot, or run
//   node server/create-admin.mjs   (see server/.env.example)
// Legacy leads endpoint GET /api/leads needs ADMIN_TOKEN env (x-admin-token).
import express from "express";
import cors from "cors";
import { existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { readJson, writeJson, dataDir, uploadsDir } from "./lib/data.mjs";
import { bootstrapAdminFromEnv, findSessionUser } from "./lib/auth.mjs";
import { registerAdmin } from "./admin.mjs";

const __dir = dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 4000;
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || "";

mkdirSync(dataDir, { recursive: true });
mkdirSync(uploadsDir, { recursive: true });
bootstrapAdminFromEnv();

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

// Security headers (helmet-style, manual — no extra dependency)
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "geolocation=(), microphone=(), camera=()");
  next();
});

app.get("/api/health", (req, res) =>
  res.json({ ok: true, service: "ninewall-realty-api", projects: readJson("projects.json", []).length })
);

// Public content APIs — files are re-read on every request, so admin-panel
// edits are visible here immediately (the prerendered public pages update
// on the next Publish / rebuild).
app.get("/api/projects", (req, res) => {
  const { city, status, type, builder, search } = req.query;
  let out = readJson("projects.json", []);
  if (city) out = out.filter((p) => p.city === city);
  if (status) out = out.filter((p) => p.status === status);
  if (type) out = out.filter((p) => p.type === type);
  if (builder) out = out.filter((p) => p.builder.toLowerCase() === String(builder).toLowerCase());
  if (search) {
    const q = String(search).toLowerCase();
    out = out.filter((p) => `${p.name} ${p.location} ${p.builder} ${p.cityName}`.toLowerCase().includes(q));
  }
  res.json({ count: out.length, projects: out });
});

app.get("/api/projects/:slug", (req, res) => {
  const p = readJson("projects.json", []).find((x) => x.slug === req.params.slug);
  if (!p) return res.status(404).json({ ok: false, error: "project_not_found" });
  res.json(p);
});

app.get("/api/news", (req, res) => {
  const news = readJson("news.json", []);
  res.json({ count: news.length, news });
});
app.get("/api/blogs", (req, res) => {
  const blogs = readJson("blogs.json", []);
  res.json({ count: blogs.length, blogs });
});
app.get("/api/events", (req, res) => {
  const events = readJson("events.json", []);
  res.json({ count: events.length, events });
});

app.post("/api/enquiries", (req, res) => {
  const { name = "", phone = "", email = "", message = "", project = "", sourcePage = "" } = req.body || {};
  if (!String(name).trim()) return res.status(400).json({ ok: false, error: "name_required" });
  if (!/^[6-9]\d{9}$/.test(String(phone).trim()))
    return res.status(400).json({ ok: false, error: "valid_10_digit_mobile_required" });
  const leads = readJson("leads.json", []);
  const lead = {
    id: `lead_${Date.now()}`,
    name: String(name).trim(),
    phone: String(phone).trim(),
    email: String(email).trim(),
    message: String(message).trim(),
    project: String(project).trim(),
    sourcePage: String(sourcePage).trim(),
    status: "New",
    notes: "",
    assignedTo: "",
    receivedAt: new Date().toISOString(),
  };
  leads.push(lead);
  writeJson("leads.json", leads);
  res.status(201).json({ ok: true, id: lead.id });
});

// Legacy leads endpoint: x-admin-token header (ADMIN_TOKEN env) OR an admin
// panel session (Authorization: Bearer <token>, admin role).
app.get("/api/leads", (req, res) => {
  const bearer = (req.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const sessionUser = bearer ? findSessionUser(bearer) : null;
  const viaSession = sessionUser && sessionUser.role === "admin";
  const viaToken = ADMIN_TOKEN && req.get("x-admin-token") === ADMIN_TOKEN;
  if (!viaSession && !viaToken) {
    if (!ADMIN_TOKEN && !bearer) return res.status(503).json({ ok: false, error: "admin_token_not_configured" });
    return res.status(401).json({ ok: false, error: "unauthorized" });
  }
  const leads = readJson("leads.json", []);
  res.json({ count: leads.length, leads });
});

// Admin panel API (/api/admin/*)
registerAdmin(app);

// Uploaded images
app.use("/uploads", express.static(uploadsDir));

// Admin panel UI (built by `npm run build:admin` into server/admin-dist).
// Registered unconditionally so a panel built after server start (Publish)
// is served without needing a restart.
const adminDist = join(__dir, "admin-dist");
app.use("/admin", express.static(adminDist));
app.get("/admin/*", (req, res, next) => {
  const index = join(adminDist, "index.html");
  if (!existsSync(index)) return next();
  res.sendFile(index);
});

// Serve the built frontend (prerendered static HTML) when dist exists.
const dist = join(__dir, "..", "dist");
if (existsSync(dist)) {
  app.use(express.static(dist));
  app.use((req, res, next) => {
    if (req.path.startsWith("/api/") || req.path.startsWith("/admin") || req.path.startsWith("/uploads")) return next();
    res.status(404).sendFile(join(dist, "404.html"));
  });
}

app.listen(PORT, () => console.log(`Ninewall API listening on http://localhost:${PORT}`));
