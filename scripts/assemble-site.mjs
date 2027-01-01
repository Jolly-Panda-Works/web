#!/usr/bin/env node
/* Copies only the files that should be public into ./_site (the folder the
   Pages deployment uploads). Source templates, scripts, docs, email templates,
   workflows and the .git folder never reach the live site. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "_site");
const INCLUDE = [
  "index.html", "packages.html", "custom.html", "projects.html", "services", "projects", "fa", "assets", "css", "js", "data", "lang", "downloads",
  "manifest.json", "robots.txt", "sitemap.xml", ".nojekyll", "CNAME",
];

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
for (const name of INCLUDE) {
  const src = path.join(ROOT, name);
  if (fs.existsSync(src)) fs.cpSync(src, path.join(OUT, name), { recursive: true });
}
// search-engine ownership files in the repository root (Google Search Console "HTML file", Bing "BingSiteAuth.xml")
for (const f of fs.readdirSync(ROOT)) {
  if (/^google[0-9a-f]+\.html$/.test(f) || f === "BingSiteAuth.xml") fs.copyFileSync(path.join(ROOT, f), path.join(OUT, f));
}
// custom 404 (GitHub Pages serves /404.html for any unknown URL)
if (fs.existsSync(path.join(ROOT, "404.html"))) fs.copyFileSync(path.join(ROOT, "404.html"), path.join(OUT, "404.html"));
// Publish one versioned snapshot for all Jolly Panda products. Only the scheduled
// producer has access to the provider key. No request-time provider traffic.
const rates = path.join(OUT, "api", "v1", "rates");
fs.mkdirSync(rates, { recursive: true });
fs.copyFileSync(path.join(OUT, "data", "rate.json"), path.join(rates, "usd-irr.json"));
console.log("Assembled", OUT);
