# Ninewall Realty Private Limited — Website

React frontend (prerendered to static HTML for SEO) + Node/Express backend API.

## Structure

- `src/` — React frontend (Vite 5 + React 18 + react-router-dom 6)
- `src/config.js` — **the one place for site settings**: domain, phone, EmailJS keys, images
- `src/data/projects.js` — project inventory (also seeded to `server/data/projects.json`)
- `src/data/content.js` — cities, builders, news, blogs, events, FAQs
- `server/` — Express backend (`server/index.js`), JSON data store in `server/data/`
- `scripts/prerender.mjs` — prerenders every route + generates `sitemap.xml` and `robots.txt`

## Domain (not finalized yet)

The domain is a placeholder: **https://example.com**. When the real domain is ready,
change it in **one place** — `SITE.domain` in `src/config.js` — and in
`scripts/prerender.mjs` (the `DOMAIN` constant used for the sitemap), then rebuild.

## Run the frontend (dev)

```bash
npm install
npm run dev        # Vite dev server; /api is proxied to localhost:4000
```

## Run the backend

```bash
cd server
npm install
ADMIN_TOKEN=your-long-random-token node index.js   # or: node server/index.js from root after install
# PORT env optional, default 4000
```

From the project root you can also run `npm run server` (uses the server folder's
dependencies — install them once with `cd server && npm install`).

### API

- `GET /api/health`
- `GET /api/projects?city=&status=&type=&builder=&search=`
- `GET /api/projects/:slug`
- `GET /api/news` · `GET /api/blogs` · `GET /api/events`
- `POST /api/enquiries` — body `{ name, phone, email, message, project, sourcePage }`;
  validates name + 10-digit Indian mobile; saves the lead to `server/data/leads.json`
- `GET /api/leads` — admin only, header `x-admin-token: <ADMIN_TOKEN>`.
  **Never hardcode or commit the token.** Set it only in the host environment.

### Enquiry flow (frontend)

One submit = one successful send: the form first POSTs to `/api/enquiries`.
If the backend is unreachable it falls back to the shared EmailJS account
(keys in `src/config.js`), and if that also fails it offers a WhatsApp link.

## Build + prerender (production)

```bash
npm install
npm run build      # builds client + SSR bundle, prerenders all routes into dist/,
                   # and writes dist/sitemap.xml + dist/robots.txt
```

## Deployment options

1. **All-in-one (simplest):** build the frontend, then run the backend —
   Express serves `dist/` and the API on one Node host.
2. **Split:** deploy `dist/` to Vercel (security headers are in `vercel.json`)
   and run `server/` on any Node host; point `/api` at the backend
   (reverse proxy / rewrite) so the enquiry form reaches it. Without the API,
   forms automatically fall back to EmailJS.

## Data honesty rules (keep these when editing)

- Prices and RERA numbers are printed only where verified from official builder
  documents (entries flagged `verified` in the data). Everything else stays
  **Price on Request** / **RERA: Verify on UP RERA portal**. Never invent prices,
  RERA numbers, possession dates or return/appreciation claims.
- Photos flagged `imageRepresentative: true` are representative imagery only.

## Admin Panel (employees)

A full admin panel lives in `admin/` (its own small Vite + React app) and is
served by the backend at **`/admin`** once built (`npm run build` builds it
into `server/admin-dist/` automatically, after the public site).

Employees can manage: projects, blogs, news, events, images, and leads /
enquiries. The owner (role `admin`) additionally manages employees, deletes
content and publishes.

- **First admin:** set `ADMIN_EMAIL` + `ADMIN_PASSWORD` (10+ chars) in the
  server environment before the first boot — the account is created
  automatically — or run `ADMIN_EMAIL=... ADMIN_PASSWORD=... node server/create-admin.mjs`.
  Passwords are stored scrypt-hashed; sessions expire in 12 hours.
- **Content flow:** panel saves go to `server/data/*.json` and are synced to
  `src/data/` automatically (see `server/sync-to-frontend.mjs`). The public
  API shows changes instantly; the prerendered public pages update on
  **Publish** (Admin Panel → Publish, owner only) or the next `npm run build`.
- Full instructions: `Admin-Panel-Guide-Ninewall.md` (delivered with the site).
