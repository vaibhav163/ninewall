// Admin panel API for Ninewall Realty — everything under /api/admin/.
// Auth: POST /api/admin/login returns a session token; send it as
// "Authorization: Bearer <token>" on every admin call.
// Roles: "admin" (owner) can do everything incl. deletes, employees, publish.
//        "staff" can add/edit content and work leads, but cannot delete,
//        manage employees or publish.
import { Router } from "express";
import multer from "multer";
import { execFile } from "node:child_process";
import { existsSync, readdirSync, unlinkSync } from "node:fs";
import { extname, join, basename } from "node:path";
import { randomUUID } from "node:crypto";
import { readJson, writeJson, slugify, uniqueSlug, uploadsDir, rootDir } from "./lib/data.mjs";
import {
  getUsers, saveUsers, createUser, publicUser, verifyPassword, hashPassword,
  createSession, destroySession, requireAuth, requireAdmin,
} from "./lib/auth.mjs";
import { syncFrontend } from "./sync.mjs";
import { syncToGitHub } from "./github-sync.mjs";

export const CITIES = ["yamuna-expressway", "noida", "greater-noida", "ghaziabad", "delhi"];
export const CITY_NAMES = {
  "yamuna-expressway": "Yamuna Expressway",
  noida: "Noida",
  "greater-noida": "Greater Noida",
  ghaziabad: "Ghaziabad",
  delhi: "Delhi",
};
const LEAD_STATUSES = ["New", "Contacted", "Site Visit Done", "Closed", "Lost"];
const DEFAULT_PROJECT_IMAGE = "/images/site/hero.svg";

// ---- login rate limiting: lock an IP after 10 failed logins in 15 minutes
const loginFails = new Map(); // ip -> {count, firstAt}
function loginLocked(ip) {
  const rec = loginFails.get(ip);
  if (!rec) return false;
  if (Date.now() - rec.firstAt > 15 * 60 * 1000) { loginFails.delete(ip); return false; }
  return rec.count >= 10;
}
function noteLoginFail(ip) {
  const rec = loginFails.get(ip) || { count: 0, firstAt: Date.now() };
  rec.count += 1;
  loginFails.set(ip, rec);
}

// Run the frontend sync after a content write; report honestly if it failed.
function sync(res) {
  try {
    syncFrontend();
    return true;
  } catch (e) {
    console.error("[ninewall] frontend sync failed:", e.message);
    return false;
  }
}

const asBodyArray = (body) => {
  if (Array.isArray(body)) return body;
  return String(body || "").split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
};

export function registerAdmin(app) {
  const r = Router();

  // ---------------- auth ----------------
  r.post("/login", (req, res) => {
    const ip = req.ip || "unknown";
    if (loginLocked(ip)) return res.status(429).json({ ok: false, error: "too_many_attempts_try_later" });
    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");
    const user = getUsers().find((u) => u.email === email);
    if (!user || user.active === false || !verifyPassword(password, user.passwordHash)) {
      noteLoginFail(ip);
      return res.status(401).json({ ok: false, error: "invalid_email_or_password" });
    }
    loginFails.delete(ip);
    const token = createSession(user);
    res.json({ ok: true, token, user: publicUser(user) });
  });

  r.post("/logout", requireAuth, (req, res) => {
    destroySession(req.sessionToken);
    res.json({ ok: true });
  });

  r.get("/me", requireAuth, (req, res) => res.json({ ok: true, user: publicUser(req.user) }));

  r.post("/change-password", requireAuth, (req, res) => {
    const { currentPassword = "", newPassword = "" } = req.body || {};
    if (!verifyPassword(currentPassword, req.user.passwordHash))
      return res.status(400).json({ ok: false, error: "current_password_wrong" });
    if (String(newPassword).length < 10)
      return res.status(400).json({ ok: false, error: "new_password_min_10_chars" });
    const users = getUsers();
    const u = users.find((x) => x.id === req.user.id);
    u.passwordHash = hashPassword(newPassword);
    saveUsers(users);
    res.json({ ok: true });
  });

  // ---------------- stats ----------------
  r.get("/stats", requireAuth, (req, res) => {
    const leads = readJson("leads.json", []);
    const leadsByStatus = {};
    for (const s of LEAD_STATUSES) leadsByStatus[s] = 0;
    for (const l of leads) leadsByStatus[l.status || "New"] = (leadsByStatus[l.status || "New"] || 0) + 1;
    const recentLeads = [...leads].sort((a, b) => String(b.receivedAt).localeCompare(String(a.receivedAt))).slice(0, 10);
    res.json({
      ok: true,
      projects: readJson("projects.json", []).length,
      blogs: readJson("blogs.json", []).length,
      news: readJson("news.json", []).length,
      events: readJson("events.json", []).length,
      leads: { total: leads.length, byStatus: leadsByStatus },
      recentLeads,
    });
  });

  // ---- flexible content blocks (shared by projects, area pages, About) ----
  // A block is { heading, body, bullets, position }: every part is optional,
  // but a block with all three content parts empty is dropped. Blocks are
  // how the team ADDS new sections to a page (new heading, new text, price
  // details, offers…) without touching code. `position` chooses WHERE on
  // the page the section appears — the team can drop a new section into
  // the middle of a page, not only at the end. Blocks at the same position
  // render in list order. Unknown/missing position falls back to "end",
  // so pages whose blocks predate positions render exactly as before.
  // Cleaned here so stored data is always sane.
  const PROJECT_BLOCK_POSITIONS = ["after-overview", "after-gallery", "after-amenities", "after-location", "end"];
  const PAGE_BLOCK_POSITIONS = ["after-intro", "end"];
  const BLOCK_CAPS = { heading: 200, body: 6000, bullet: 300, bullets: 40, blocks: 20 };
  function cleanBlocks(input, positions = PAGE_BLOCK_POSITIONS) {
    if (input === undefined || input === null) return { blocks: [] };
    if (!Array.isArray(input)) return { error: "blocks_must_be_a_list" };
    if (input.length > BLOCK_CAPS.blocks) return { error: `blocks_max_${BLOCK_CAPS.blocks}` };
    const out = [];
    for (const b of input) {
      if (!b || typeof b !== "object" || Array.isArray(b)) return { error: "block_must_be_an_object" };
      const heading = typeof b.heading === "string" ? b.heading.trim() : "";
      const body = typeof b.body === "string" ? b.body.trim() : "";
      if (heading.length > BLOCK_CAPS.heading) return { error: "block_heading_too_long" };
      if (body.length > BLOCK_CAPS.body) return { error: "block_body_too_long" };
      const bullets = [];
      if (b.bullets !== undefined && b.bullets !== null) {
        if (!Array.isArray(b.bullets)) return { error: "block_bullets_must_be_a_list" };
        for (const line of b.bullets) {
          const s = typeof line === "string" ? line.trim() : "";
          if (!s) continue;
          if (s.length > BLOCK_CAPS.bullet) return { error: "block_bullet_too_long" };
          bullets.push(s);
        }
        if (bullets.length > BLOCK_CAPS.bullets) return { error: `block_bullets_max_${BLOCK_CAPS.bullets}` };
      }
      if (!heading && !body && bullets.length === 0) continue; // fully empty block — drop it
      const position = typeof b.position === "string" && positions.includes(b.position) ? b.position : "end";
      out.push({ heading, body, bullets, position });
    }
    return { blocks: out };
  }

  // ---------------- projects CRUD ----------------
  const readProjects = () => readJson("projects.json", []);
  function projectFromBody(body, existing = null) {
    const p = { ...(existing || {}) };
    const str = (k) => (body[k] !== undefined ? String(body[k]).trim() : p[k]);
    p.name = str("name");
    p.builder = str("builder");
    p.city = str("city");
    p.area = body.area !== undefined ? String(body.area).trim() : p.area || p.location || "";
    p.location = str("location");
    p.type = str("type") || "Residential";
    p.status = str("status") || "Upcoming";
    p.config = str("config") || "";
    p.price = str("price") || "Price on Request";
    p.rera = body.rera !== undefined ? (String(body.rera).trim() || null) : p.rera ?? null;
    p.verified = body.verified !== undefined ? !!body.verified : !!p.verified;
    p.gallery = Array.isArray(body.gallery) ? body.gallery.filter(Boolean) : p.gallery || [];
    p.image = str("image") || DEFAULT_PROJECT_IMAGE;
    p.imageRepresentative = body.imageRepresentative !== undefined ? !!body.imageRepresentative : !!p.imageRepresentative;
    p.cityName = CITY_NAMES[p.city] || p.cityName || "";
    if (!p.area) p.area = p.location;
    // Per-project SEO overrides (optional): blank = the page keeps its
    // automatic title/description. Only set when the field is sent, so
    // records that predate these fields stay untouched.
    if (body.seoTitle !== undefined) p.seoTitle = String(body.seoTitle).trim().slice(0, 200);
    if (body.seoDescription !== undefined) p.seoDescription = String(body.seoDescription).trim().slice(0, 500);
    // Flexible page-content blocks (optional): extra sections for this
    // project's page, each with a position on the page. Empty list = page
    // exactly as before.
    const blocksIn = body.blocks !== undefined ? body.blocks : p.blocks;
    if (blocksIn !== undefined) {
      const cleaned = cleanBlocks(blocksIn, PROJECT_BLOCK_POSITIONS);
      if (cleaned.error) p.__blocksError = cleaned.error;
      else p.blocks = cleaned.blocks;
    }
    return p;
  }
  function validateProject(p) {
    if (p.__blocksError) return p.__blocksError;
    if (!p.name) return "name_required";
    if (!p.builder) return "builder_required";
    if (!CITIES.includes(p.city)) return "city_must_be_one_of_the_5_areas";
    if (!p.location) return "location_required";
    return null;
  }

  r.get("/projects", requireAuth, (req, res) => {
    const projects = readProjects();
    res.json({ ok: true, count: projects.length, projects });
  });

  r.post("/projects", requireAuth, (req, res) => {
    const projects = readProjects();
    const p = projectFromBody(req.body || {});
    const err = validateProject(p);
    if (err) return res.status(400).json({ ok: false, error: err });
    delete p.__blocksError;
    p.slug = uniqueSlug(req.body.slug || p.name, projects);
    projects.push(p);
    writeJson("projects.json", projects);
    res.status(201).json({ ok: true, project: p, synced: sync(res) });
  });

  r.put("/projects/:slug", requireAuth, (req, res) => {
    const projects = readProjects();
    const i = projects.findIndex((x) => x.slug === req.params.slug);
    if (i < 0) return res.status(404).json({ ok: false, error: "project_not_found" });
    const p = projectFromBody(req.body || {}, projects[i]);
    const err = validateProject(p);
    if (err) return res.status(400).json({ ok: false, error: err });
    delete p.__blocksError;
    p.slug = projects[i].slug; // slug never changes on edit (URLs/SEO stay stable)
    projects[i] = p;
    writeJson("projects.json", projects);
    res.json({ ok: true, project: p, synced: sync(res) });
  });

  r.delete("/projects/:slug", requireAuth, requireAdmin, (req, res) => {
    const projects = readProjects();
    const next = projects.filter((x) => x.slug !== req.params.slug);
    if (next.length === projects.length) return res.status(404).json({ ok: false, error: "project_not_found" });
    writeJson("projects.json", next);
    res.json({ ok: true, synced: sync(res) });
  });

  // ---------------- blogs / news / events CRUD ----------------
  function contentCrud(kind, file, extraFields) {
    const read = () => readJson(file, []);
    r.get(`/${kind}`, requireAuth, (req, res) => {
      const items = read();
      res.json({ ok: true, count: items.length, items });
    });
    r.post(`/${kind}`, requireAuth, (req, res) => {
      const items = read();
      const b = req.body || {};
      if (!String(b.title || "").trim()) return res.status(400).json({ ok: false, error: "title_required" });
      const item = {
        slug: uniqueSlug(b.slug || b.title, items),
        title: String(b.title).trim(),
        date: b.date ? String(b.date).trim() : null,
        excerpt: String(b.excerpt || "").trim(),
      };
      for (const f of extraFields) item[f] = b[f] !== undefined ? b[f] : undefined;
      if (item.body !== undefined) item.body = asBodyArray(item.body);
      if (item.coverImage === undefined) delete item.coverImage;
      items.push(item);
      writeJson(file, items);
      res.status(201).json({ ok: true, item, synced: sync(res) });
    });
    r.put(`/${kind}/:slug`, requireAuth, (req, res) => {
      const items = read();
      const i = items.findIndex((x) => x.slug === req.params.slug);
      if (i < 0) return res.status(404).json({ ok: false, error: "not_found" });
      const b = req.body || {};
      if (b.title !== undefined && !String(b.title).trim()) return res.status(400).json({ ok: false, error: "title_required" });
      const item = { ...items[i] };
      if (b.title !== undefined) item.title = String(b.title).trim();
      if (b.date !== undefined) item.date = b.date ? String(b.date).trim() : null;
      if (b.excerpt !== undefined) item.excerpt = String(b.excerpt).trim();
      for (const f of extraFields) if (b[f] !== undefined) item[f] = f === "body" ? asBodyArray(b[f]) : b[f];
      items[i] = item;
      writeJson(file, items);
      res.json({ ok: true, item, synced: sync(res) });
    });
    r.delete(`/${kind}/:slug`, requireAuth, requireAdmin, (req, res) => {
      const items = read();
      const next = items.filter((x) => x.slug !== req.params.slug);
      if (next.length === items.length) return res.status(404).json({ ok: false, error: "not_found" });
      writeJson(file, next);
      res.json({ ok: true, synced: sync(res) });
    });
  }
  contentCrud("blogs", "blogs.json", ["body", "coverImage"]);
  contentCrud("news", "news.json", ["body", "coverImage"]);
  contentCrud("events", "events.json", ["location", "coverImage"]);

  // ---------------- page content + SEO (both roles may edit) ----------------
  // Stored in server/data/content.json and synced to src/data/content.js on
  // every save. Any field may be left EMPTY — the public site then falls
  // back to its built-in default text (src/data/defaults.js), so a cleared
  // field can never blank out a page. Publish stays owner-only.
  const CONTENT_META_KEYS = ["home", "projects", "areasHub", "builders", "blogs", "news", "events", "about", "contact"];
  const CONTENT_BUILDER_SLUGS = ["ace-group", "eldeco-group", "ats-group", "gaurs-group", "godrej-properties", "arihant-group"];
  const CAPS = { title: 200, description: 500, heroLine: 200, heroTagline: 300, heroSub: 600, cardTitle: 120, cardText: 400, intro: 3000, paragraph: 3000, contactIntro: 1000, faqQ: 300, faqA: 2000 };

  // Returns the cleaned string, or null when invalid (wrong type / too long).
  const cleanStr = (v, max) => (typeof v === "string" && v.length <= max ? v : null);
  function cleanMetaMap(input, allowedKeys, label) {
    if (input === undefined) return {};
    if (!input || typeof input !== "object" || Array.isArray(input)) return { error: `${label}_must_be_an_object` };
    const out = {};
    for (const [key, val] of Object.entries(input)) {
      if (!allowedKeys.includes(key)) return { error: `unknown_${label}: ${key}` };
      if (!val || typeof val !== "object" || Array.isArray(val)) return { error: `${label}_${key}_must_be_an_object` };
      const title = val.title === undefined ? "" : cleanStr(val.title, CAPS.title);
      const description = val.description === undefined ? "" : cleanStr(val.description, CAPS.description);
      if (title === null) return { error: `${label}_${key}_title_too_long_or_not_text` };
      if (description === null) return { error: `${label}_${key}_description_too_long_or_not_text` };
      out[key] = { title, description };
    }
    return out;
  }
  function validateContent(b) {
    if (!b || typeof b !== "object" || Array.isArray(b)) return { error: "content_must_be_an_object" };
    const out = {};
    for (const [field, label] of [["meta", "meta"], ["metaAreas", "area_meta"], ["metaBuilders", "builder_meta"]]) {
      const allowed = field === "meta" ? CONTENT_META_KEYS : field === "metaAreas" ? CITIES : CONTENT_BUILDER_SLUGS;
      const cleaned = cleanMetaMap(b[field], allowed, label);
      if (cleaned.error) return cleaned;
      out[field] = cleaned;
    }
    // Homepage text blocks
    const home = {};
    if (b.home !== undefined) {
      if (!b.home || typeof b.home !== "object" || Array.isArray(b.home)) return { error: "home_must_be_an_object" };
      for (const [k, cap] of [["heroHeading", CAPS.heroLine], ["heroHeadingAccent", CAPS.heroLine], ["heroTagline", CAPS.heroTagline], ["heroSubheading", CAPS.heroSub]]) {
        const v = b.home[k] === undefined ? "" : cleanStr(b.home[k], cap);
        if (v === null) return { error: `home_${k}_too_long_or_not_text` };
        home[k] = v;
      }
      const cards = b.home.whyYamuna === undefined ? [] : b.home.whyYamuna;
      if (!Array.isArray(cards) || cards.length > 4) return { error: "why_yamuna_max_4_cards" };
      home.whyYamuna = [];
      for (const c of cards) {
        if (!c || typeof c !== "object") return { error: "why_yamuna_card_must_be_an_object" };
        const title = cleanStr(c.title ?? "", CAPS.cardTitle);
        const text = cleanStr(c.text ?? "", CAPS.cardText);
        if (title === null || text === null) return { error: "why_yamuna_card_too_long_or_not_text" };
        home.whyYamuna.push({ title, text });
      }
    }
    out.home = home;
    // Area page intros
    const areas = {};
    if (b.areas !== undefined) {
      if (!b.areas || typeof b.areas !== "object" || Array.isArray(b.areas)) return { error: "areas_must_be_an_object" };
      for (const [slug, val] of Object.entries(b.areas)) {
        if (!CITIES.includes(slug)) return { error: `unknown_area: ${slug}` };
        const intro = cleanStr(val?.intro ?? "", CAPS.intro);
        if (intro === null) return { error: `area_${slug}_intro_too_long_or_not_text` };
        // Extra content blocks for the area page (positioned: after the
        // intro or at the end of the page).
        const areaBlocks = cleanBlocks(val?.blocks, PAGE_BLOCK_POSITIONS);
        if (areaBlocks.error) return { error: `area_${slug}_blocks_invalid: ${areaBlocks.error}` };
        areas[slug] = { intro, blocks: areaBlocks.blocks };
      }
    }
    out.areas = areas;
    // About paragraphs + extra content blocks for the About page
    // (positioned: after the first paragraph or at the end of the page)
    let paragraphs = [];
    let aboutBlocks = { blocks: [] };
    if (b.about !== undefined) {
      if (!b.about || typeof b.about !== "object" || Array.isArray(b.about)) return { error: "about_must_be_an_object" };
      const list = b.about.paragraphs === undefined ? [] : b.about.paragraphs;
      if (!Array.isArray(list) || list.length > 8) return { error: "about_max_8_paragraphs" };
      for (const p of list) {
        const v = cleanStr(p, CAPS.paragraph);
        if (v === null) return { error: "about_paragraph_too_long_or_not_text" };
        paragraphs.push(v);
      }
      aboutBlocks = cleanBlocks(b.about.blocks, PAGE_BLOCK_POSITIONS);
      if (aboutBlocks.error) return { error: `about_blocks_invalid: ${aboutBlocks.error}` };
    }
    out.about = { paragraphs, blocks: aboutBlocks.blocks };
    // Contact intro
    let contactIntro = "";
    if (b.contact !== undefined) {
      if (!b.contact || typeof b.contact !== "object" || Array.isArray(b.contact)) return { error: "contact_must_be_an_object" };
      const v = cleanStr(b.contact.intro ?? "", CAPS.contactIntro);
      if (v === null) return { error: "contact_intro_too_long_or_not_text" };
      contactIntro = v;
    }
    out.contact = { intro: contactIntro };
    // Homepage FAQs — every entry must have a non-empty question AND answer.
    const faqs = [];
    if (b.faqs !== undefined) {
      if (!Array.isArray(b.faqs) || b.faqs.length > 20) return { error: "faqs_max_20_items" };
      for (const f of b.faqs) {
        if (!f || typeof f !== "object") return { error: "faq_must_be_an_object" };
        const q = typeof f.q === "string" ? f.q.trim() : "";
        const a = typeof f.a === "string" ? f.a.trim() : "";
        if (!q || !a) return { error: "faq_question_and_answer_both_required" };
        if (q.length > CAPS.faqQ || a.length > CAPS.faqA) return { error: "faq_too_long" };
        faqs.push({ q, a });
      }
    }
    out.faqs = faqs;
    return { content: out };
  }

  r.get("/content", requireAuth, (req, res) => {
    res.json({ ok: true, content: readJson("content.json", {}) });
  });

  r.put("/content", requireAuth, (req, res) => {
    const { content, error } = validateContent(req.body?.content ?? req.body);
    if (error) return res.status(400).json({ ok: false, error });
    writeJson("content.json", content);
    res.json({ ok: true, content, synced: sync(res) });
  });

  // ---------------- image upload / library ----------------
  const storage = multer.diskStorage({
    destination: uploadsDir,
    filename: (req, file, cb) => {
      const ext = extname(file.originalname).toLowerCase();
      cb(null, `img-${Date.now()}-${randomUUID().slice(0, 8)}${ext}`);
    },
  });
  const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
      const okTypes = ["image/jpeg", "image/png", "image/webp"];
      const okExts = [".jpg", ".jpeg", ".png", ".webp"];
      if (okTypes.includes(file.mimetype) && okExts.includes(extname(file.originalname).toLowerCase())) return cb(null, true);
      cb(new Error("only_jpg_png_webp_images_allowed"));
    },
  });

  r.post("/upload", requireAuth, (req, res) => {
    upload.single("image")(req, res, (err) => {
      if (err) {
        const msg = err.code === "LIMIT_FILE_SIZE" ? "image_too_large_max_5mb" : err.message;
        return res.status(400).json({ ok: false, error: msg });
      }
      if (!req.file) return res.status(400).json({ ok: false, error: "no_image_file_sent" });
      res.status(201).json({ ok: true, url: `/uploads/${req.file.filename}`, name: req.file.filename, size: req.file.size });
    });
  });

  r.get("/images", requireAuth, (req, res) => {
    const names = existsSync(uploadsDir)
      ? readdirSync(uploadsDir).filter((n) => /\.(jpe?g|png|webp)$/i.test(n)).sort().reverse()
      : [];
    res.json({ ok: true, images: names.map((name) => ({ name, url: `/uploads/${name}` })) });
  });

  r.delete("/images/:name", requireAuth, requireAdmin, (req, res) => {
    const name = basename(req.params.name);
    const p = join(uploadsDir, name);
    if (!existsSync(p)) return res.status(404).json({ ok: false, error: "image_not_found" });
    unlinkSync(p);
    res.json({ ok: true });
  });

  // ---------------- leads ----------------
  const readLeads = () => readJson("leads.json", []).map((l) => ({ status: "New", notes: "", assignedTo: "", ...l }));

  r.get("/leads", requireAuth, (req, res) => {
    const { search = "", status = "", project = "" } = req.query;
    let out = readLeads();
    if (status) out = out.filter((l) => (l.status || "New") === status);
    if (project) out = out.filter((l) => String(l.project || "").toLowerCase().includes(String(project).toLowerCase()));
    if (search) {
      const q = String(search).toLowerCase();
      out = out.filter((l) => `${l.name} ${l.phone} ${l.email} ${l.message}`.toLowerCase().includes(q));
    }
    out.sort((a, b) => String(b.receivedAt).localeCompare(String(a.receivedAt)));
    res.json({ ok: true, count: out.length, leads: out });
  });

  r.patch("/leads/:id", requireAuth, (req, res) => {
    const leads = readLeads();
    const l = leads.find((x) => x.id === req.params.id);
    if (!l) return res.status(404).json({ ok: false, error: "lead_not_found" });
    const b = req.body || {};
    if (b.status !== undefined) {
      if (!LEAD_STATUSES.includes(b.status)) return res.status(400).json({ ok: false, error: "invalid_status" });
      l.status = b.status;
    }
    if (b.notes !== undefined) l.notes = String(b.notes);
    if (b.assignedTo !== undefined) l.assignedTo = String(b.assignedTo);
    writeJson("leads.json", leads);
    res.json({ ok: true, lead: l });
  });

  r.delete("/leads/:id", requireAuth, requireAdmin, (req, res) => {
    const leads = readLeads();
    const next = leads.filter((x) => x.id !== req.params.id);
    if (next.length === leads.length) return res.status(404).json({ ok: false, error: "lead_not_found" });
    writeJson("leads.json", next);
    res.json({ ok: true });
  });

  const csvCell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  r.get("/leads/export.csv", requireAuth, (req, res) => {
    const leads = readLeads().sort((a, b) => String(a.receivedAt).localeCompare(String(b.receivedAt)));
    const header = ["id", "receivedAt", "name", "phone", "email", "project", "message", "sourcePage", "status", "notes", "assignedTo"];
    const rows = leads.map((l) => header.map((h) => csvCell(l[h])).join(","));
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", "attachment; filename=ninewall-leads.csv");
    res.send([header.join(","), ...rows].join("\n") + "\n");
  });

  // ---------------- employees (admin only) ----------------
  r.get("/employees", requireAuth, requireAdmin, (req, res) => {
    res.json({ ok: true, employees: getUsers().map(publicUser) });
  });

  r.post("/employees", requireAuth, requireAdmin, (req, res) => {
    const { name = "", email = "", password = "", role = "staff" } = req.body || {};
    const em = String(email).trim().toLowerCase();
    if (!String(name).trim()) return res.status(400).json({ ok: false, error: "name_required" });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) return res.status(400).json({ ok: false, error: "valid_email_required" });
    if (String(password).length < 10) return res.status(400).json({ ok: false, error: "password_min_10_chars" });
    if (!["admin", "staff"].includes(role)) return res.status(400).json({ ok: false, error: "invalid_role" });
    if (getUsers().some((u) => u.email === em)) return res.status(409).json({ ok: false, error: "email_already_exists" });
    const user = createUser({ name, email: em, password, role });
    res.status(201).json({ ok: true, employee: publicUser(user) });
  });

  r.patch("/employees/:id", requireAuth, requireAdmin, (req, res) => {
    const users = getUsers();
    const u = users.find((x) => x.id === req.params.id);
    if (!u) return res.status(404).json({ ok: false, error: "employee_not_found" });
    const b = req.body || {};
    if (b.name !== undefined && String(b.name).trim()) u.name = String(b.name).trim();
    if (b.role !== undefined && ["admin", "staff"].includes(b.role)) {
      if (u.role === "admin" && b.role !== "admin" && users.filter((x) => x.role === "admin" && x.active !== false).length <= 1)
        return res.status(400).json({ ok: false, error: "cannot_demote_last_admin" });
      u.role = b.role;
    }
    if (b.active !== undefined) {
      if (b.active === false && u.id === req.user.id) return res.status(400).json({ ok: false, error: "cannot_deactivate_self" });
      if (b.active === false && u.role === "admin" && users.filter((x) => x.role === "admin" && x.active !== false).length <= 1)
        return res.status(400).json({ ok: false, error: "cannot_deactivate_last_admin" });
      u.active = !!b.active;
    }
    if (b.password !== undefined) {
      if (String(b.password).length < 10) return res.status(400).json({ ok: false, error: "password_min_10_chars" });
      u.passwordHash = hashPassword(b.password);
    }
    saveUsers(users);
    res.json({ ok: true, employee: publicUser(u) });
  });

  r.delete("/employees/:id", requireAuth, requireAdmin, (req, res) => {
    const users = getUsers();
    const u = users.find((x) => x.id === req.params.id);
    if (!u) return res.status(404).json({ ok: false, error: "employee_not_found" });
    if (u.id === req.user.id) return res.status(400).json({ ok: false, error: "cannot_delete_self" });
    if (u.role === "admin" && users.filter((x) => x.role === "admin").length <= 1)
      return res.status(400).json({ ok: false, error: "cannot_delete_last_admin" });
    saveUsers(users.filter((x) => x.id !== u.id));
    res.json({ ok: true });
  });

  // ---------------- publish (admin only) ----------------
  let publishing = false;
  r.post("/publish", requireAuth, requireAdmin, (req, res) => {
    if (publishing) return res.status(409).json({ ok: false, error: "publish_already_running" });
    publishing = true;
    // Rebuilds the prerendered public site from the synced src/data.
    // On hosts without build tools or a writable filesystem this will fail —
    // the error is returned honestly; then build from the repo instead.
    execFile("npm", ["run", "build"], { cwd: rootDir, timeout: 10 * 60 * 1000, maxBuffer: 16 * 1024 * 1024 }, async (err, stdout, stderr) => {
      publishing = false;
      const out = `${stdout || ""}\n${stderr || ""}`.split("\n").filter(Boolean);
      const log = out.slice(-40).join("\n");
      if (err) return res.status(500).json({ ok: false, error: "build_failed", log });
      // Rebuild succeeded — also copy the latest content into the GitHub
      // repo (if GITHUB_TOKEN is set) so a host restart/redeploy can never
      // roll panel content back. A sync failure never fails the publish;
      // it is reported in the response and shown on the Publish page.
      // Leads/users/sessions are never synced (see github-sync.mjs).
      const sync = await syncToGitHub().catch((e) => ({ status: "failed", error: String(e && e.message || e) }));
      if (sync.status === "failed") console.error("[ninewall] GitHub sync failed:", sync.error);
      res.json({ ok: true, log, sync });
    });
  });

  app.use("/api/admin", r);
}
