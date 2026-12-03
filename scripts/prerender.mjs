// Prerender every route to a real static HTML file in dist/ (clean URLs:
// /projects/<slug> -> dist/projects/<slug>/index.html), and generate
// sitemap.xml + robots.txt from the same route list.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { render, allRoutes } from "../dist-ssr/entry-server.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const DOMAIN = "https://www.ninewall.in"; // placeholder — must match src/config.js

const manifest = JSON.parse(readFileSync(join(dist, ".vite", "manifest.json"), "utf-8"));
const entry = manifest["index.html"];
const clientJs = entry.file;
const cssFiles = entry.css || [];

const routes = allRoutes();
for (const route of routes) {
  const { head, file, html } = render(route.path);
  const cssLinks = cssFiles.map((f) => `<link rel="stylesheet" href="/${f}">`).join("");
  const doc =
    `<!DOCTYPE html>\n<html lang="en"><head>\n${head}${cssLinks}</head>` +
    `<body>\n<div id="root">${html}</div>\n` +
    `<script type="module" src="/${clientJs}"></script>` +
    `</body></html>\n`;
  const out = join(dist, file);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, doc, "utf-8");
}
console.log(`prerendered ${routes.length} routes`);

// Sitemap (exclude the 404 route)
const today = new Date().toISOString().slice(0, 10);
const urls = routes.filter((r) => r.path !== "/404");
const sm =
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls
    .map((r) => `  <url><loc>${DOMAIN}${r.path}</loc><lastmod>${today}</lastmod></url>`)
    .join("\n") +
  `\n</urlset>\n`;
writeFileSync(join(dist, "sitemap.xml"), sm, "utf-8");
console.log(`sitemap.xml: ${urls.length} URLs`);

writeFileSync(
  join(dist, "robots.txt"),
  `User-agent: *\nAllow: /\n\nSitemap: ${DOMAIN}/sitemap.xml\n`,
  "utf-8"
);
console.log("robots.txt written");
