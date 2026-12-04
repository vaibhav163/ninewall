import React, { useCallback, useEffect, useRef, useState } from "react";

// Ninewall Realty — employee admin panel.
// Session token is kept in localStorage and sent as "Authorization: Bearer".
const TOKEN_KEY = "nw_admin_token";
const CITIES = [
  ["yamuna-expressway", "Yamuna Expressway"],
  ["noida", "Noida"],
  ["greater-noida", "Greater Noida"],
  ["ghaziabad", "Ghaziabad"],
  ["delhi", "Delhi"],
];
const PROJECT_STATUSES = ["New Launch", "Upcoming", "Under Construction", "Ready to Move"];
const LEAD_STATUSES = ["New", "Contacted", "Site Visit Done", "Closed", "Lost"];

let onUnauthorized = () => {};
async function api(path, opts = {}) {
  const token = localStorage.getItem(TOKEN_KEY);
  const res = await fetch(`/api/admin${path}`, {
    ...opts,
    headers: {
      ...(opts.body && !(opts.body instanceof FormData) ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(opts.headers || {}),
    },
    body: opts.body && !(opts.body instanceof FormData) && typeof opts.body !== "string" ? JSON.stringify(opts.body) : opts.body,
  });
  if (res.status === 401) { onUnauthorized(); throw new Error("Session expired — please log in again."); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

async function uploadImage(file) {
  const fd = new FormData();
  fd.append("image", file);
  return api("/upload", { method: "POST", body: fd });
}

function ImageUpload({ label, value, onChange, multiple = false }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const pick = async (e) => {
    const files = [...e.target.files];
    if (!files.length) return;
    setBusy(true); setErr("");
    try {
      const urls = [];
      for (const f of files) { const r = await uploadImage(f); urls.push(r.url); }
      onChange(multiple ? [...(value || []), ...urls] : urls[0]);
    } catch (ex) { setErr(ex.message); }
    setBusy(false);
    e.target.value = "";
  };
  return (
    <div>
      <label>{label} {busy && <small>(uploading…)</small>}</label>
      <input type="file" accept=".jpg,.jpeg,.png,.webp" multiple={multiple} onChange={pick} />
      {err && <div className="error">{err}</div>}
      {!multiple && value && <p><img className="thumb" src={value} alt="" /> <small>{value}</small></p>}
      {multiple && (value || []).length > 0 && (
        <p>{value.map((u) => <img key={u} className="thumb" src={u} alt="" style={{ marginRight: 6 }} />)}</p>
      )}
    </div>
  );
}

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(res.status === 429 ? "Too many wrong tries. Wait 15 minutes and try again." : "Wrong email or password.");
      localStorage.setItem(TOKEN_KEY, data.token);
      onLogin(data.user);
    } catch (ex) { setErr(ex.message); }
    setBusy(false);
  };
  return (
    <div className="login-wrap">
      <form className="login-card" onSubmit={submit}>
        <h1>Ninewall Realty</h1>
        <p className="sub">Employee Admin Panel — log in to manage projects, blogs, news, events and leads.</p>
        {err && <div className="error">{err}</div>}
        <label>Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
        <label>Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <p style={{ marginTop: 18 }}>
          <button className="btn btn-rust" type="submit" disabled={busy} style={{ width: "100%" }}>
            {busy ? "Logging in…" : "Log In"}
          </button>
        </p>
        <p className="sub" style={{ fontSize: "0.85rem" }}>Forgot your password? Ask the owner (admin) to reset it from the Employees section.</p>
      </form>
    </div>
  );
}

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [err, setErr] = useState("");
  useEffect(() => { api("/stats").then(setStats).catch((e) => setErr(e.message)); }, []);
  if (err) return <div className="error">{err}</div>;
  if (!stats) return <p>Loading…</p>;
  return (
    <div>
      <h1>Dashboard</h1>
      <div className="stat-grid">
        <div className="stat-card"><b>{stats.projects}</b><span>Projects</span></div>
        <div className="stat-card gold"><b>{stats.leads.total}</b><span>Total Leads / Enquiries</span></div>
        <div className="stat-card"><b>{stats.leads.byStatus["New"] || 0}</b><span>New Leads (call these first)</span></div>
        <div className="stat-card"><b>{stats.blogs}</b><span>Blogs</span></div>
        <div className="stat-card"><b>{stats.news}</b><span>News Items</span></div>
        <div className="stat-card"><b>{stats.events}</b><span>Events</span></div>
      </div>
      <div className="card">
        <h3 style={{ marginTop: 0 }}>Lead Status Summary</h3>
        <p>{LEAD_STATUSES.map((s) => <span key={s} style={{ marginRight: 14 }}><b>{s}:</b> {stats.leads.byStatus[s] || 0}</span>)}</p>
      </div>
      <div className="card">
        <h3 style={{ marginTop: 0 }}>Latest 10 Enquiries</h3>
        {stats.recentLeads.length === 0 && <p>No enquiries yet.</p>}
        <div className="table-wrap"><table><thead><tr><th>Date</th><th>Name</th><th>Phone</th><th>Project</th><th>Status</th></tr></thead>
          <tbody>{stats.recentLeads.map((l) => (
            <tr key={l.id}><td>{(l.receivedAt || "").slice(0, 10)}</td><td>{l.name}</td><td>{l.phone}</td><td>{l.project || "—"}</td>
            <td><span className={`badge ${(l.status || "New").toLowerCase()}`}>{l.status || "New"}</span></td></tr>
          ))}</tbody></table></div>
      </div>
      <div className="note"><b>Remember:</b> new projects, blogs, news and events are saved here instantly, but they appear on the public website only after the owner presses <b>Publish</b> (owner-only section).</div>
    </div>
  );
}

const emptyProject = {
  name: "", builder: "", city: "yamuna-expressway", area: "", location: "",
  type: "Residential", status: "Upcoming", config: "", price: "Price on Request",
  rera: "", verified: false, image: "", gallery: [], imageRepresentative: false,
  seoTitle: "", seoDescription: "", blocks: [],
};

// ---- flexible content blocks -------------------------------------------
// Blocks are how the team ADDS new sections to a page (project page, area
// page, About page): each block has an optional heading, optional text,
// optional bullet points, and a POSITION — where on the page the section
// appears, so a new section can sit in the middle of a page, not only at
// the end. Blocks at the same position appear in list order.
// In the editor, bullets are typed as one-per-line text (bulletsText);
// the API stores them as a list (bullets). These helpers convert between
// the two shapes; fully empty blocks are dropped on save.
const PROJECT_BLOCK_POSITIONS = [
  ["after-overview", "After the About / overview text"],
  ["after-gallery", "After the photo gallery"],
  ["after-amenities", "After Features & Amenities"],
  ["after-location", "After Location Advantages (before the FAQs)"],
  ["end", "At the very end of the page"],
];
const PAGE_BLOCK_POSITIONS = [
  ["after-intro", "Near the top — after the intro text"],
  ["end", "At the end of the page"],
];
const blocksToEditor = (blocks) =>
  (Array.isArray(blocks) ? blocks : []).map((b) => ({
    heading: b?.heading || "",
    body: b?.body || "",
    bulletsText: (Array.isArray(b?.bullets) ? b.bullets : []).join("\n"),
    position: b?.position || "end",
  }));
const blocksToApi = (blocks) =>
  (Array.isArray(blocks) ? blocks : [])
    .map((b) => ({
      heading: String(b?.heading || "").trim(),
      body: String(b?.body || "").trim(),
      bullets: String(b?.bulletsText ?? (Array.isArray(b?.bullets) ? b.bullets.join("\n") : ""))
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      position: String(b?.position || "end"),
    }))
    .filter((b) => b.heading || b.body || b.bullets.length);

// Convert the Page Content payload between API shape and editor shape
// (only the blocks fields differ — area blocks + About blocks).
function contentBlocksConvert(c, fn) {
  const n = JSON.parse(JSON.stringify(c || {}));
  if (n.areas && typeof n.areas === "object")
    for (const slug of Object.keys(n.areas))
      n.areas[slug] = { ...(n.areas[slug] || {}), blocks: fn(n.areas[slug]?.blocks) };
  if (n.about && typeof n.about === "object") n.about.blocks = fn(n.about.blocks);
  return n;
}
const contentToEditor = (c) => contentBlocksConvert(c, blocksToEditor);
const contentToApi = (c) => contentBlocksConvert(c, blocksToApi);

function BlocksEditor({ blocks, onChange, positions = PAGE_BLOCK_POSITIONS }) {
  const list = Array.isArray(blocks) ? blocks : [];
  const update = (i, field, v) => onChange(list.map((b, x) => (x === i ? { ...b, [field]: v } : b)));
  const add = () => onChange([...list, { heading: "", body: "", bulletsText: "", position: "end" }]);
  const remove = (i) => onChange(list.filter((_, x) => x !== i));
  const move = (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= list.length) return;
    const next = [...list];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  return (
    <div>
      {list.map((b, i) => (
        <div key={i} style={{ border: "1px solid #dbe5f0", borderRadius: 8, padding: 10, marginBottom: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
            <b>Section {i + 1}</b>
            <span style={{ display: "flex", gap: 6 }}>
              <button type="button" className="btn btn-ghost btn-small" onClick={() => move(i, -1)} disabled={i === 0}>↑ Up</button>
              <button type="button" className="btn btn-ghost btn-small" onClick={() => move(i, 1)} disabled={i === list.length - 1}>↓ Down</button>
              <button type="button" className="btn btn-danger btn-small" onClick={() => remove(i)}>Delete</button>
            </span>
          </div>
          <label>Where should this section appear?</label>
          <select value={b.position || "end"} onChange={(e) => update(i, "position", e.target.value)}>
            {positions.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
          <label>Heading <small>(optional)</small></label>
          <input value={b.heading} onChange={(e) => update(i, "heading", e.target.value)} maxLength={200} placeholder="e.g. Price Details" />
          <label>Text <small>(optional — leave a blank line between paragraphs)</small></label>
          <textarea value={b.body} onChange={(e) => update(i, "body", e.target.value)} maxLength={6000} style={{ minHeight: 90 }} />
          <label>Bullet Points <small>(optional — one point per line)</small></label>
          <textarea value={b.bulletsText} onChange={(e) => update(i, "bulletsText", e.target.value)} style={{ minHeight: 64 }} placeholder="One point per line" />
        </div>
      ))}
      <p><button type="button" className="btn btn-ghost btn-small" onClick={add}>+ Add Section</button></p>
    </div>
  );
}

function Projects({ user }) {
  const [items, setItems] = useState([]);
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState(null); // null | 'new' | project
  const [form, setForm] = useState(emptyProject);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const load = useCallback(() => { api("/projects").then((d) => setItems(d.projects)).catch((e) => setErr(e.message)); }, []);
  useEffect(load, [load]);
  const openNew = () => { setForm(emptyProject); setEditing("new"); setErr(""); };
  const openEdit = (p) => {
    setForm({
      ...emptyProject, ...p,
      rera: p.rera || "", gallery: p.gallery || [],
      seoTitle: p.seoTitle || "", seoDescription: p.seoDescription || "",
      blocks: blocksToEditor(p.blocks),
    });
    setEditing(p); setErr("");
  };
  const save = async (e) => {
    e.preventDefault(); setErr("");
    const body = { ...form, blocks: blocksToApi(form.blocks) };
    try {
      if (editing === "new") await api("/projects", { method: "POST", body });
      else await api(`/projects/${editing.slug}`, { method: "PUT", body });
      setMsg("Project saved. It will appear on the public website after the owner publishes.");
      setEditing(null); load();
    } catch (ex) { setErr(ex.message); }
  };
  const del = async (p) => {
    if (!window.confirm(`Delete project "${p.name}"? This cannot be undone.`)) return;
    try { await api(`/projects/${p.slug}`, { method: "DELETE" }); load(); } catch (ex) { setErr(ex.message); }
  };
  const filtered = items.filter((p) => `${p.name} ${p.builder} ${p.location} ${p.city}`.toLowerCase().includes(q.toLowerCase()));
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  return (
    <div>
      <div className="topbar"><h1>Projects ({items.length})</h1>
        <button className="btn btn-rust" onClick={openNew}>+ Add New Project</button></div>
      {msg && <div className="okmsg">{msg}</div>}
      {err && <div className="error">{err}</div>}
      <div className="search-row"><input placeholder="Search name, builder, location…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      <div className="table-wrap"><table>
        <thead><tr><th>Photo</th><th>Project</th><th>Builder</th><th>Area</th><th>Status</th><th>Price</th><th></th></tr></thead>
        <tbody>{filtered.map((p) => (
          <tr key={p.slug}>
            <td><img className="thumb" src={p.image} alt="" loading="lazy" /></td>
            <td><b>{p.name}</b><br /><small>{p.location}</small></td>
            <td>{p.builder}</td><td>{CITIES.find((c) => c[0] === p.city)?.[1] || p.city}</td>
            <td><span className="badge">{p.status}</span></td><td>{p.price}</td>
            <td><div className="row-actions">
              <button className="btn btn-blue btn-small" onClick={() => openEdit(p)}>Edit</button>
              {user.role === "admin" && <button className="btn btn-danger btn-small" onClick={() => del(p)}>Delete</button>}
            </div></td>
          </tr>
        ))}</tbody></table></div>
      {filtered.length === 0 && <p>No projects match your search.</p>}

      {editing && (
        <div className="modal-bg"><form className="modal" onSubmit={save}>
          <h2>{editing === "new" ? "Add New Project" : `Edit — ${editing.name}`}</h2>
          {err && <div className="error">{err}</div>}
          <div className="form-grid">
            <div><label>Project Name *</label><input value={form.name} onChange={(e) => set("name", e.target.value)} required /></div>
            <div><label>Builder Name *</label><input value={form.builder} onChange={(e) => set("builder", e.target.value)} required /></div>
            <div><label>Area / City *</label>
              <select value={form.city} onChange={(e) => set("city", e.target.value)}>
                {CITIES.map(([v, n]) => <option key={v} value={v}>{n}</option>)}
              </select></div>
            <div><label>Location (full, as shown on site) *</label><input value={form.location} onChange={(e) => set("location", e.target.value)} required /></div>
            <div><label>Area / Sector <small>(short label, optional)</small></label><input value={form.area} onChange={(e) => set("area", e.target.value)} /></div>
            <div><label>Type</label>
              <select value={form.type} onChange={(e) => set("type", e.target.value)}>
                {["Residential", "Commercial", "Plots", "Mixed Use"].map((t) => <option key={t}>{t}</option>)}
              </select></div>
            <div><label>Status</label>
              <select value={form.status} onChange={(e) => set("status", e.target.value)}>
                {PROJECT_STATUSES.map((t) => <option key={t}>{t}</option>)}
              </select></div>
            <div><label>Configuration <small>(e.g. 2, 3 &amp; 4 BHK)</small></label><input value={form.config} onChange={(e) => set("config", e.target.value)} /></div>
            <div><label>Price <small>(leave "Price on Request" if not published by builder)</small></label><input value={form.price} onChange={(e) => set("price", e.target.value)} /></div>
            <div><label>RERA Number <small>(only if verified from official documents — else leave blank)</small></label><input value={form.rera} onChange={(e) => set("rera", e.target.value)} /></div>
          </div>
          <label>Main Photo URL</label>
          <input value={form.image} onChange={(e) => set("image", e.target.value)} placeholder="/images/... or upload below" />
          <ImageUpload label="…or upload a main photo" value={form.image} onChange={(u) => set("image", u)} />
          <ImageUpload label="Gallery photos (optional, multiple)" multiple value={form.gallery}
            onChange={(urls) => set("gallery", urls)} />
          {form.gallery.length > 0 && <p><button type="button" className="btn btn-ghost btn-small" onClick={() => set("gallery", [])}>Clear gallery</button></p>}
          <label className="checkbox-row"><input type="checkbox" checked={form.verified} onChange={(e) => set("verified", e.target.checked)} /> Details verified from official builder documents</label>
          <label className="checkbox-row"><input type="checkbox" checked={form.imageRepresentative} onChange={(e) => set("imageRepresentative", e.target.checked)} /> Photo is representative (not the actual project photo)</label>
          {editing !== "new" && <p><small>Page address (cannot change): /projects/{editing.slug}</small></p>}
          <div style={{ borderTop: "1px solid #dbe5f0", marginTop: 14, paddingTop: 10 }}>
            <h3 style={{ margin: "0 0 4px" }}>🔎 SEO (optional)</h3>
            <p style={{ marginTop: 0 }}><small>The title and description Google shows for THIS project's page. <b>Leave blank to use the automatic text</b> — the page then keeps the title/description the website makes on its own.</small></p>
            <label>SEO Title <small>({(form.seoTitle || "").length} characters — Google usually shows about 50–60)</small></label>
            <input value={form.seoTitle} onChange={(e) => set("seoTitle", e.target.value)} maxLength={200} placeholder="Blank = automatic title" />
            <label>SEO Description <small>({(form.seoDescription || "").length} characters — Google usually shows about 150–160)</small></label>
            <textarea value={form.seoDescription} onChange={(e) => set("seoDescription", e.target.value)} maxLength={500} style={{ minHeight: 64 }} placeholder="Blank = automatic description" />
          </div>
          <div style={{ borderTop: "1px solid #dbe5f0", marginTop: 14, paddingTop: 10 }}>
            <h3 style={{ margin: "0 0 4px" }}>📄 Page Content Blocks</h3>
            <p style={{ marginTop: 0 }}><small>Add new sections to this page — new heading, new text, price details, anything. Each section can go in the middle of the page or at the end — pick its place in "Where should this section appear?".</small></p>
            <BlocksEditor blocks={form.blocks} onChange={(blocks) => set("blocks", blocks)} positions={PROJECT_BLOCK_POSITIONS} />
          </div>
          <p style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button className="btn btn-rust" type="submit">Save Project</button>
            <button className="btn btn-ghost" type="button" onClick={() => setEditing(null)}>Cancel</button>
          </p>
        </form></div>
      )}
    </div>
  );
}

// Generic section for Blogs / News / Events.
function ContentSection({ kind, title, hasBody, hasLocation, user }) {
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title: "", date: "", excerpt: "", body: "", location: "", coverImage: "" });
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const load = useCallback(() => { api(`/${kind}`).then((d) => setItems(d.items)).catch((e) => setErr(e.message)); }, [kind]);
  useEffect(load, [load]);
  const openNew = () => { setForm({ title: "", date: "", excerpt: "", body: "", location: "", coverImage: "" }); setEditing("new"); setErr(""); };
  const openEdit = (it) => {
    setForm({ title: it.title, date: it.date || "", excerpt: it.excerpt || "", body: (it.body || []).join("\n\n"), location: it.location || "", coverImage: it.coverImage || "" });
    setEditing(it); setErr("");
  };
  const save = async (e) => {
    e.preventDefault(); setErr("");
    const body = { ...form, date: form.date || null };
    try {
      if (editing === "new") await api(`/${kind}`, { method: "POST", body });
      else await api(`/${kind}/${editing.slug}`, { method: "PUT", body });
      setMsg(`${title} saved. It will appear on the public website after the owner publishes.`);
      setEditing(null); load();
    } catch (ex) { setErr(ex.message); }
  };
  const del = async (it) => {
    if (!window.confirm(`Delete "${it.title}"? This cannot be undone.`)) return;
    try { await api(`/${kind}/${it.slug}`, { method: "DELETE" }); load(); } catch (ex) { setErr(ex.message); }
  };
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  return (
    <div>
      <div className="topbar"><h1>{title} ({items.length})</h1>
        <button className="btn btn-rust" onClick={openNew}>+ Add New</button></div>
      {msg && <div className="okmsg">{msg}</div>}
      {err && <div className="error">{err}</div>}
      <div className="table-wrap"><table>
        <thead><tr><th>Title</th><th>Date</th>{hasLocation && <th>Location</th>}<th></th></tr></thead>
        <tbody>{items.map((it) => (
          <tr key={it.slug}><td><b>{it.title}</b><br /><small>{it.excerpt}</small></td>
            <td>{it.date || "To be announced"}</td>
            {hasLocation && <td>{it.location}</td>}
            <td><div className="row-actions">
              <button className="btn btn-blue btn-small" onClick={() => openEdit(it)}>Edit</button>
              {user.role === "admin" && <button className="btn btn-danger btn-small" onClick={() => del(it)}>Delete</button>}
            </div></td></tr>
        ))}</tbody></table></div>
      {items.length === 0 && <p>Nothing here yet — click “+ Add New”.</p>}
      {editing && (
        <div className="modal-bg"><form className="modal" onSubmit={save}>
          <h2>{editing === "new" ? `Add — ${title}` : `Edit — ${editing.title}`}</h2>
          {err && <div className="error">{err}</div>}
          <label>Title *</label>
          <input value={form.title} onChange={(e) => set("title", e.target.value)} required />
          <label>Date <small>(leave blank = “Date to be announced” — never guess a date)</small></label>
          <input type="date" value={form.date} onChange={(e) => set("date", e.target.value)} />
          {hasLocation && (<><label>Location</label><input value={form.location} onChange={(e) => set("location", e.target.value)} /></>)}
          <label>Short Summary (excerpt)</label>
          <input value={form.excerpt} onChange={(e) => set("excerpt", e.target.value)} />
          {hasBody && (<><label>Full Text <small>(leave one blank line between paragraphs)</small></label>
            <textarea value={form.body} onChange={(e) => set("body", e.target.value)} style={{ minHeight: 180 }} /></>)}
          <label>Cover Image URL (optional)</label>
          <input value={form.coverImage} onChange={(e) => set("coverImage", e.target.value)} placeholder="/uploads/... or upload below" />
          <ImageUpload label="…or upload a cover image" value={form.coverImage} onChange={(u) => set("coverImage", u)} />
          <p style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button className="btn btn-rust" type="submit">Save</button>
            <button className="btn btn-ghost" type="button" onClick={() => setEditing(null)}>Cancel</button>
          </p>
        </form></div>
      )}
    </div>
  );
}

function Leads({ user }) {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [selected, setSelected] = useState(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => {
    const qs = new URLSearchParams();
    if (search) qs.set("search", search);
    if (status) qs.set("status", status);
    api(`/leads?${qs}`).then((d) => setItems(d.leads)).catch((e) => setErr(e.message));
  }, [search, status]);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);
  const patch = async (id, body) => {
    try { const d = await api(`/leads/${id}`, { method: "PATCH", body }); setSelected(d.lead); load(); }
    catch (e) { setErr(e.message); }
  };
  const del = async (l) => {
    if (!window.confirm(`Delete lead of ${l.name}? This cannot be undone.`)) return;
    try { await api(`/leads/${l.id}`, { method: "DELETE" }); setSelected(null); load(); } catch (e) { setErr(e.message); }
  };
  const exportCsv = async () => {
    setBusy(true); setErr("");
    try {
      const token = localStorage.getItem(TOKEN_KEY);
      const res = await fetch("/api/admin/leads/export.csv", { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error("Export failed");
      const blob = await res.blob();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "ninewall-leads.csv";
      a.click();
      URL.revokeObjectURL(a.href);
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };
  return (
    <div>
      <div className="topbar"><h1>Leads / Enquiries ({items.length})</h1>
        <button className="btn btn-gold" onClick={exportCsv} disabled={busy}>{busy ? "Preparing…" : "⬇ Export CSV (Excel)"}</button></div>
      {err && <div className="error">{err}</div>}
      <div className="search-row">
        <input placeholder="Search name, phone, email…" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All Statuses</option>
          {LEAD_STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div className="table-wrap"><table>
        <thead><tr><th>Date</th><th>Name</th><th>Phone</th><th>Project</th><th>Status</th><th>Assigned To</th><th></th></tr></thead>
        <tbody>{items.map((l) => (
          <tr key={l.id}>
            <td>{(l.receivedAt || "").slice(0, 10)}</td><td><b>{l.name}</b></td>
            <td><a href={`tel:+91${l.phone}`}>{l.phone}</a></td><td>{l.project || "—"}</td>
            <td><span className={`badge ${(l.status || "New").toLowerCase()}`}>{l.status || "New"}</span></td>
            <td>{l.assignedTo || "—"}</td>
            <td><button className="btn btn-blue btn-small" onClick={() => setSelected(l)}>Open</button></td>
          </tr>
        ))}</tbody></table></div>
      {items.length === 0 && <p>No leads found.</p>}
      {selected && (
        <div className="modal-bg"><div className="modal">
          <h2>{selected.name} — {selected.phone}</h2>
          <p><b>Email:</b> {selected.email || "—"}<br /><b>Project:</b> {selected.project || "—"}<br />
          <b>Message:</b> {selected.message || "—"}<br /><b>Received:</b> {(selected.receivedAt || "").replace("T", " ").slice(0, 16)}<br />
          <b>From page:</b> {selected.sourcePage || "—"}</p>
          <p><a className="btn btn-blue btn-small" href={`tel:+91${selected.phone}`}>Call</a>{" "}
             <a className="btn btn-ghost btn-small" target="_blank" rel="noreferrer" href={`https://wa.me/91${selected.phone}`}>WhatsApp</a></p>
          <label>Status</label>
          <select value={selected.status || "New"} onChange={(e) => patch(selected.id, { status: e.target.value })}>
            {LEAD_STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <label>Assigned To (employee name)</label>
          <input value={selected.assignedTo || ""} onChange={(e) => setSelected({ ...selected, assignedTo: e.target.value })}
            onBlur={(e) => patch(selected.id, { assignedTo: e.target.value })} />
          <label>Notes</label>
          <textarea value={selected.notes || ""} onChange={(e) => setSelected({ ...selected, notes: e.target.value })}
            onBlur={(e) => patch(selected.id, { notes: e.target.value })} placeholder="e.g. Called, wants site visit on Sunday" />
          <p style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16 }}>
            <button className="btn btn-ghost" onClick={() => setSelected(null)}>Close</button>
            {user.role === "admin" && <button className="btn btn-danger" onClick={() => del(selected)}>Delete Lead</button>}
          </p>
        </div></div>
      )}
    </div>
  );
}

function Images({ user }) {
  const [items, setItems] = useState([]);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => { api("/images").then((d) => setItems(d.images)).catch((e) => setErr(e.message)); }, []);
  useEffect(load, [load]);
  const upload = async (e) => {
    const files = [...e.target.files];
    if (!files.length) return;
    setBusy(true); setErr("");
    try { for (const f of files) await uploadImage(f); setMsg("Image(s) uploaded."); load(); }
    catch (ex) { setErr(ex.message); }
    setBusy(false); e.target.value = "";
  };
  const copy = (url) => { navigator.clipboard?.writeText(url); setMsg(`Copied: ${url}`); };
  const del = async (img) => {
    if (!window.confirm(`Delete image ${img.name}?`)) return;
    try { await api(`/images/${encodeURIComponent(img.name)}`, { method: "DELETE" }); load(); } catch (e) { setErr(e.message); }
  };
  return (
    <div>
      <h1>Image Library</h1>
      <div className="note">Upload project photos here (JPG / PNG / WebP, max 5 MB each), then use the photo while adding or editing a project, blog, news or event. Uploaded photos are served at <b>/uploads/…</b> by the website server.</div>
      {msg && <div className="okmsg">{msg}</div>}
      {err && <div className="error">{err}</div>}
      <div className="card">
        <label>Upload new images {busy && <small>(uploading…)</small>}</label>
        <input type="file" accept=".jpg,.jpeg,.png,.webp" multiple onChange={upload} />
      </div>
      <div className="img-grid">{items.map((img) => (
        <div className="img-cell" key={img.name}>
          <img src={img.url} alt={img.name} loading="lazy" />
          <div className="url">{img.url}</div>
          <button className="btn btn-blue btn-small" onClick={() => copy(img.url)}>Copy URL</button>
          {user.role === "admin" && <button className="btn btn-danger btn-small" onClick={() => del(img)}>Delete</button>}
        </div>
      ))}</div>
      {items.length === 0 && <p>No uploaded images yet. (Photos that came with the website live in the site files, not here.)</p>}
    </div>
  );
}

function Employees({ user }) {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "staff" });
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const load = useCallback(() => { api("/employees").then((d) => setItems(d.employees)).catch((e) => setErr(e.message)); }, []);
  useEffect(load, [load]);
  const add = async (e) => {
    e.preventDefault(); setErr("");
    try {
      await api("/employees", { method: "POST", body: form });
      setMsg(`Employee added: ${form.email}. Share the password with them privately — never on a public group.`);
      setForm({ name: "", email: "", password: "", role: "staff" }); load();
    } catch (ex) { setErr(ex.message); }
  };
  const patch = async (emp, body) => { try { await api(`/employees/${emp.id}`, { method: "PATCH", body }); load(); } catch (e) { setErr(e.message); } };
  const resetPw = async (emp) => {
    const pw = window.prompt(`New password for ${emp.email} (min 10 characters):`);
    if (!pw) return;
    patch(emp, { password: pw });
    setMsg(`Password reset for ${emp.email}.`);
  };
  const del = async (emp) => {
    if (!window.confirm(`Remove employee ${emp.email}? They will not be able to log in.`)) return;
    try { await api(`/employees/${emp.id}`, { method: "DELETE" }); load(); } catch (e) { setErr(e.message); }
  };
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  return (
    <div>
      <h1>Employees</h1>
      <div className="note"><b>Admin</b> = owner: everything, including deleting and adding employees. <b>Staff</b> = can add/edit projects, blogs, news, events and work on leads — but cannot delete anything, manage employees or publish.</div>
      {msg && <div className="okmsg">{msg}</div>}
      {err && <div className="error">{err}</div>}
      <div className="table-wrap"><table>
        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th></th></tr></thead>
        <tbody>{items.map((emp) => (
          <tr key={emp.id}>
            <td><b>{emp.name}</b>{emp.id === user.id ? " (you)" : ""}</td><td>{emp.email}</td>
            <td><span className="badge">{emp.role}</span></td>
            <td>{emp.active ? "Active" : "Deactivated"}</td>
            <td><div className="row-actions">
              <button className="btn btn-ghost btn-small" onClick={() => resetPw(emp)}>Reset Password</button>
              <button className="btn btn-ghost btn-small" onClick={() => patch(emp, { role: emp.role === "admin" ? "staff" : "admin" })}>
                Make {emp.role === "admin" ? "Staff" : "Admin"}</button>
              {emp.id !== user.id && (<>
                <button className="btn btn-ghost btn-small" onClick={() => patch(emp, { active: !emp.active })}>{emp.active ? "Deactivate" : "Activate"}</button>
                <button className="btn btn-danger btn-small" onClick={() => del(emp)}>Delete</button>
              </>)}
            </div></td>
          </tr>
        ))}</tbody></table></div>
      <form className="card" onSubmit={add} style={{ marginTop: 18 }}>
        <h3 style={{ marginTop: 0 }}>Add New Employee</h3>
        {err && <div className="error">{err}</div>}
        <div className="form-grid">
          <div><label>Full Name *</label><input value={form.name} onChange={(e) => set("name", e.target.value)} required /></div>
          <div><label>Email (used for login) *</label><input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} required /></div>
          <div><label>Password (min 10 characters) *</label><input value={form.password} onChange={(e) => set("password", e.target.value)} required minLength={10} /></div>
          <div><label>Role</label>
            <select value={form.role} onChange={(e) => set("role", e.target.value)}>
              <option value="staff">Staff</option><option value="admin">Admin</option>
            </select></div>
        </div>
        <p><button className="btn btn-rust" type="submit">Add Employee</button></p>
      </form>
    </div>
  );
}

// Page Content / SEO — edit page titles, descriptions and page text.
// Both owner and staff can edit here. Changes are saved instantly in the
// panel, and reach the public website when the owner presses Publish.
// Any field left EMPTY uses the website's built-in default text — a page
// can never go blank.
const META_PAGES = [
  ["home", "Homepage", "Address: / (the main page)"],
  ["projects", "All Projects page", "Address: /projects"],
  ["areasHub", "Areas hub", "Saved for the areas index page"],
  ["builders", "Builders page", "Address: /builders"],
  ["blogs", "Blogs page", "Address: /blogs"],
  ["news", "News page", "Address: /news"],
  ["events", "Events page", "Address: /events"],
  ["about", "About page", "Address: /about"],
  ["contact", "Contact page", "Address: /contact"],
];
const BUILDER_METAS = [
  ["ace-group", "Ace Group"],
  ["eldeco-group", "Eldeco Group"],
  ["ats-group", "ATS Group"],
  ["gaurs-group", "Gaurs Group"],
  ["godrej-properties", "Godrej Properties"],
  ["arihant-group", "Arihant Group"],
];

function MetaFields({ label, note, value, onChange }) {
  const v = value || { title: "", description: "" };
  return (
    <div style={{ borderTop: "1px solid #eef4fb", padding: "10px 0 4px" }}>
      <b>{label}</b>{note ? <><br /><small>{note}</small></> : null}
      <label>Page Title <small>({(v.title || "").length} characters — Google usually shows about 50–60)</small></label>
      <input value={v.title || ""} onChange={(e) => onChange("title", e.target.value)} maxLength={200} />
      <label>Meta Description <small>({(v.description || "").length} characters — Google usually shows about 150–160)</small></label>
      <textarea value={v.description || ""} onChange={(e) => onChange("description", e.target.value)} maxLength={500} style={{ minHeight: 64 }} />
    </div>
  );
}

function PageContent() {
  const [content, setContent] = useState(null);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { api("/content").then((d) => setContent(contentToEditor(d.content || {}))).catch((e) => setErr(e.message)); }, []);
  const clone = (fn) => setContent((c) => { const n = JSON.parse(JSON.stringify(c || {})); fn(n); return n; });
  const setMeta = (map, key, field, v) => clone((n) => { n[map] = n[map] || {}; n[map][key] = { title: "", description: "", ...(n[map][key] || {}) }; n[map][key][field] = v; });
  const setHome = (field, v) => clone((n) => { n.home = n.home || {}; n.home[field] = v; });
  const setWhy = (i, field, v) => clone((n) => {
    n.home = n.home || {};
    const arr = Array.isArray(n.home.whyYamuna) ? n.home.whyYamuna : [];
    while (arr.length < 4) arr.push({ title: "", text: "" });
    arr[i] = { title: "", text: "", ...arr[i] }; arr[i][field] = v;
    n.home.whyYamuna = arr;
  });
  const setAreaIntro = (slug, v) => clone((n) => { n.areas = n.areas || {}; n.areas[slug] = { ...(n.areas[slug] || {}), intro: v }; });
  const setAreaBlocks = (slug, blocks) => clone((n) => { n.areas = n.areas || {}; n.areas[slug] = { intro: "", ...(n.areas[slug] || {}), blocks }; });
  const setAboutBlocks = (blocks) => clone((n) => { n.about = n.about || { paragraphs: [] }; n.about.blocks = blocks; });
  const setPara = (i, v) => clone((n) => { n.about = n.about || { paragraphs: [] }; n.about.paragraphs[i] = v; });
  const addPara = () => clone((n) => { n.about = n.about || { paragraphs: [] }; n.about.paragraphs = [...(n.about.paragraphs || []), ""]; });
  const delPara = (i) => clone((n) => { n.about.paragraphs = (n.about.paragraphs || []).filter((_, x) => x !== i); });
  const setFaq = (i, field, v) => clone((n) => { n.faqs = n.faqs || []; n.faqs[i] = { q: "", a: "", ...n.faqs[i] }; n.faqs[i][field] = v; });
  const addFaq = () => clone((n) => { n.faqs = [...(n.faqs || []), { q: "", a: "" }]; });
  const delFaq = (i) => clone((n) => { n.faqs = (n.faqs || []).filter((_, x) => x !== i); });
  const save = async () => {
    setBusy(true); setErr(""); setMsg("");
    try {
      const d = await api("/content", { method: "PUT", body: { content: contentToApi(content) } });
      setContent(contentToEditor(d.content));
      setMsg("Content saved. It will appear on the public website after the owner publishes.");
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };
  if (!content) return <div>{err ? <div className="error">{err}</div> : <p>Loading…</p>}</div>;
  const home = content.home || {};
  const why = [...(home.whyYamuna || [])];
  while (why.length < 4) why.push({ title: "", text: "" });
  const paras = content.about?.paragraphs || [];
  const faqs = content.faqs || [];
  const saveBtn = (
    <p><button className="btn btn-rust" onClick={save} disabled={busy} style={{ fontSize: "1.05rem", padding: "12px 26px" }}>
      {busy ? "Saving…" : "💾 Save All Content"}</button></p>
  );
  return (
    <div>
      <h1>Page Content / SEO</h1>
      <div className="note">
        From here you can change the <b>page titles, meta descriptions and page text</b> of the whole website —
        no code needed. Changes are saved in this panel immediately, and go live on the public website when the
        owner presses <b>Publish</b>. <b>Tip:</b> if you leave any field empty, the website automatically uses its
        built-in default text for that field — a page can never go blank.
      </div>
      {msg && <div className="okmsg">{msg}</div>}
      {err && <div className="error">{err}</div>}
      {saveBtn}

      <div className="card">
        <h3 style={{ marginTop: 0 }}>SEO — Page Titles &amp; Descriptions</h3>
        <p><small>These are the title and short description Google shows in search results for each page.</small></p>
        {META_PAGES.map(([key, label, note]) => (
          <MetaFields key={key} label={label} note={note} value={(content.meta || {})[key]} onChange={(f, v) => setMeta("meta", key, f, v)} />
        ))}
        <h4 style={{ marginBottom: 0 }}>Area Pages</h4>
        {CITIES.map(([slug, name]) => (
          <MetaFields key={slug} label={`${name} page`} note={`Address: /areas/${slug}`} value={(content.metaAreas || {})[slug]} onChange={(f, v) => setMeta("metaAreas", slug, f, v)} />
        ))}
        <h4 style={{ marginBottom: 0 }}>Builder Pages</h4>
        <p><small>A builder's projects open as a filtered project list — these titles and descriptions are used for that builder's view.</small></p>
        {BUILDER_METAS.map(([slug, name]) => (
          <MetaFields key={slug} label={`${name} projects`} note="" value={(content.metaBuilders || {})[slug]} onChange={(f, v) => setMeta("metaBuilders", slug, f, v)} />
        ))}
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Homepage</h3>
        <label>Main Heading (first line)</label>
        <input value={home.heroHeading || ""} onChange={(e) => setHome("heroHeading", e.target.value)} maxLength={200} />
        <label>Main Heading (gold second line)</label>
        <input value={home.heroHeadingAccent || ""} onChange={(e) => setHome("heroHeadingAccent", e.target.value)} maxLength={200} />
        <label>Small Line Under the Heading</label>
        <input value={home.heroTagline || ""} onChange={(e) => setHome("heroTagline", e.target.value)} maxLength={300} />
        <label>Intro Paragraph (under the heading)</label>
        <textarea value={home.heroSubheading || ""} onChange={(e) => setHome("heroSubheading", e.target.value)} maxLength={600} />
        <h4>“Why Yamuna Expressway?” Cards</h4>
        {why.slice(0, 4).map((c, i) => (
          <div key={i} style={{ borderTop: "1px solid #eef4fb", padding: "8px 0 2px" }}>
            <label>Card {i + 1} Title</label>
            <input value={c.title || ""} onChange={(e) => setWhy(i, "title", e.target.value)} maxLength={120} />
            <label>Card {i + 1} Text</label>
            <textarea value={c.text || ""} onChange={(e) => setWhy(i, "text", e.target.value)} maxLength={400} style={{ minHeight: 56 }} />
          </div>
        ))}
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Area Pages — Intro Text &amp; Extra Sections</h3>
        <p><small>The intro is the paragraph shown at the top of each area page, above its project list. Under it you can also <b>add new sections</b> to that area page — a new heading, text or bullet points, placed after the intro or at the end of the page.</small></p>
        {CITIES.map(([slug, name]) => (
          <div key={slug} style={{ borderTop: "1px solid #eef4fb", padding: "10px 0 4px" }}>
            <b>{name}</b>
            <label>Intro Text</label>
            <textarea value={(content.areas || {})[slug]?.intro || ""} onChange={(e) => setAreaIntro(slug, e.target.value)} maxLength={3000} />
            <label>Extra Sections on the {name} Page</label>
            <BlocksEditor blocks={(content.areas || {})[slug]?.blocks || []} onChange={(blocks) => setAreaBlocks(slug, blocks)} positions={PAGE_BLOCK_POSITIONS} />
          </div>
        ))}
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>About &amp; Contact Pages</h3>
        <h4>About Page — Paragraphs</h4>
        {paras.map((p, i) => (
          <div key={i}>
            <label>Paragraph {i + 1} {paras.length > 1 && <button type="button" className="btn btn-danger btn-small" style={{ marginLeft: 8 }} onClick={() => delPara(i)}>Remove</button>}</label>
            <textarea value={p} onChange={(e) => setPara(i, e.target.value)} maxLength={3000} />
          </div>
        ))}
        <p><button type="button" className="btn btn-ghost btn-small" onClick={addPara}>+ Add Paragraph</button></p>
        <h4>About Page — Extra Sections</h4>
        <p><small>Add new sections to the About page — a new heading, text or bullet points, placed after the first paragraph or at the end of the page.</small></p>
        <BlocksEditor blocks={content.about?.blocks || []} onChange={setAboutBlocks} positions={PAGE_BLOCK_POSITIONS} />
        <label>Contact Page — Intro Line</label>
        <textarea value={content.contact?.intro || ""} onChange={(e) => clone((n) => { n.contact = { intro: e.target.value }; })} maxLength={1000} style={{ minHeight: 56 }} />
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Homepage FAQs (Common Questions)</h3>
        <p><small>These questions show on the homepage and are also given to Google as FAQ data. Both the question and the answer are required for each one.</small></p>
        {faqs.map((f, i) => (
          <div key={i} style={{ borderTop: "1px solid #eef4fb", padding: "8px 0 2px" }}>
            <label>Question {i + 1} <button type="button" className="btn btn-danger btn-small" style={{ marginLeft: 8 }} onClick={() => delFaq(i)}>Delete Question</button></label>
            <input value={f.q || ""} onChange={(e) => setFaq(i, "q", e.target.value)} maxLength={300} />
            <label>Answer {i + 1}</label>
            <textarea value={f.a || ""} onChange={(e) => setFaq(i, "a", e.target.value)} maxLength={2000} />
          </div>
        ))}
        <p><button type="button" className="btn btn-ghost btn-small" onClick={addFaq}>+ Add Question</button></p>
      </div>

      {saveBtn}
      {msg && <div className="okmsg">{msg}</div>}
      {err && <div className="error">{err}</div>}
    </div>
  );
}

function Publish() {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const run = async () => {
    if (!window.confirm("Publish now? This rebuilds the public website with all saved projects, blogs, news and events. It can take a few minutes.")) return;
    setBusy(true); setResult(null);
    try { const d = await api("/publish", { method: "POST", body: {} }); setResult({ ok: true, log: d.log, sync: d.sync }); }
    catch (e) { setResult({ ok: false, log: e.message }); }
    setBusy(false);
  };
  return (
    <div>
      <h1>Publish Website</h1>
      <div className="note">
        <b>How it works:</b> everything your team saves in this panel (projects, blogs, news, events and the
        Page Content / SEO text) is stored immediately and is visible in the system — but the public,
        Google-ready pages are pre-built pages.
        Pressing <b>Publish</b> rebuilds those public pages with the latest content. Until you publish, the public
        website keeps showing the previous version. If the owner has set up <b>GitHub sync</b> (see the Admin Panel
        Guide), Publish also saves the latest content into the website code repository, so a server restart or
        redeploy can never roll your content back. Leads are never copied to GitHub — they stay private.
      </div>
      <div className="note">
        <b>On some hosting plans</b> the server cannot rebuild the site itself. If Publish shows an error here,
        the saved content is NOT lost — the owner can publish by building from the code repository instead
        (see the Admin Panel Guide).
      </div>
      <p><button className="btn btn-rust" onClick={run} disabled={busy} style={{ fontSize: "1.1rem", padding: "14px 28px" }}>
        {busy ? "Publishing… please wait (can take a few minutes)" : "🚀 Publish Latest Content"}</button></p>
      {result && (result.ok
        ? <><div className="okmsg">Published successfully. The public website now shows the latest content.</div>
          {result.sync && (result.sync.status === "synced"
            ? <div className="okmsg">☁️ GitHub sync: the latest content was also saved to the code repository (commit {result.sync.commit}, {result.sync.files} files).</div>
            : result.sync.status === "skipped"
              ? <div className="note">☁️ GitHub sync skipped: no GitHub token is set on the server, so this content was not copied to the code repository. The owner can set it up once — see the Admin Panel Guide.</div>
              : <div className="error">☁️ GitHub sync failed: {result.sync.error} — your content is safe in this panel and live on the website, but it was not copied to the code repository.</div>)}
          <pre className="log">{result.log}</pre></>
        : <><div className="error">Publish failed: {result.log}</div></>)}
    </div>
  );
}

function Account({ user }) {
  const [cur, setCur] = useState("");
  const [next, setNext] = useState("");
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const save = async (e) => {
    e.preventDefault(); setErr("");
    try {
      await api("/change-password", { method: "POST", body: { currentPassword: cur, newPassword: next } });
      setMsg("Password changed."); setCur(""); setNext("");
    } catch (ex) { setErr(ex.message); }
  };
  return (
    <div>
      <h1>My Account</h1>
      <div className="card">
        <p><b>Name:</b> {user.name}<br /><b>Email:</b> {user.email}<br /><b>Role:</b> {user.role}</p>
      </div>
      <form className="card" onSubmit={save}>
        <h3 style={{ marginTop: 0 }}>Change My Password</h3>
        {msg && <div className="okmsg">{msg}</div>}
        {err && <div className="error">{err}</div>}
        <label>Current Password</label>
        <input type="password" value={cur} onChange={(e) => setCur(e.target.value)} required />
        <label>New Password (min 10 characters)</label>
        <input type="password" value={next} onChange={(e) => setNext(e.target.value)} required minLength={10} />
        <p><button className="btn btn-rust" type="submit">Change Password</button></p>
      </form>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [page, setPage] = useState("dashboard");
  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }, []);
  useEffect(() => { onUnauthorized = logout; }, [logout]);
  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) { setChecking(false); return; }
    api("/me").then((d) => setUser(d.user)).catch(() => localStorage.removeItem(TOKEN_KEY)).finally(() => setChecking(false));
  }, []);
  const doLogout = async () => {
    try { await api("/logout", { method: "POST", body: {} }); } catch { /* token already gone */ }
    logout();
  };
  if (checking) return <div className="login-wrap"><p>Loading…</p></div>;
  if (!user) return <Login onLogin={setUser} />;
  const nav = [
    ["dashboard", "🏠 Dashboard"],
    ["projects", "🏢 Projects"],
    ["blogs", "📝 Blogs"],
    ["news", "📰 News"],
    ["events", "📅 Events"],
    ["content", "📝 Page Content / SEO"],
    ["leads", "📞 Leads / Enquiries"],
    ["images", "🖼 Images"],
    ...(user.role === "admin" ? [["employees", "👥 Employees"], ["publish", "🚀 Publish"]] : []),
    ["account", "🔐 My Account"],
  ];
  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">NINEWALL <span>REALTY</span></div>
        <div className="who">{user.name} · {user.role}</div>
        <nav>{nav.map(([key, label]) => (
          <button key={key} className={`nav-btn ${page === key ? "active" : ""}`} onClick={() => setPage(key)}>{label}</button>
        ))}</nav>
        <p><button className="btn btn-ghost btn-small" onClick={doLogout}>Log Out</button></p>
      </aside>
      <main className="main">
        {page === "dashboard" && <Dashboard />}
        {page === "projects" && <Projects user={user} />}
        {page === "blogs" && <ContentSection kind="blogs" title="Blogs" hasBody user={user} />}
        {page === "news" && <ContentSection kind="news" title="News" hasBody user={user} />}
        {page === "events" && <ContentSection kind="events" title="Events" hasLocation user={user} />}
        {page === "content" && <PageContent />}
        {page === "leads" && <Leads user={user} />}
        {page === "images" && <Images user={user} />}
        {page === "employees" && user.role === "admin" && <Employees user={user} />}
        {page === "publish" && user.role === "admin" && <Publish />}
        {page === "account" && <Account user={user} />}
      </main>
    </div>
  );
}
