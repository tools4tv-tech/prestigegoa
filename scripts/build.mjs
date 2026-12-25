// Builds the static site into dist/ for hosts that expect a build output folder (AWS Amplify).
// Step 1 stamps every local CSS/JS link in the HTML pages with a content hash (?v=…), so a
// changed file always gets a new URL and browsers/CDNs can't serve a stale cached copy.
// The stamp is written into the source HTML too, so GitHub Pages (which serves the repo
// as-is) gets it as well. Step 2 copies the site into dist/.
import { cpSync, rmSync, mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const out = 'dist';
const pages = ['index.html', 'privacy-policy.html', 'thank-you.html'];
const entries = [...pages, 'favicon.ico', 'robots.txt', 'sitemap.xml', 'css', 'js', 'assets'];

const hash = (file) => createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 10);
for (const page of pages) {
  const before = readFileSync(page, 'utf8');
  const after = before.replace(/((?:href|src)=")((?:css|js)\/[\w.-]+\.(?:css|js))(?:\?v=[\w]+)?"/g,
    (m, attr, file) => (existsSync(file) ? `${attr}${file}?v=${hash(file)}"` : m));
  if (after !== before) { writeFileSync(page, after); console.log(`Stamped asset versions in ${page}`); }
}

rmSync(out, { recursive: true, force: true });
mkdirSync(out);
for (const entry of entries) {
  if (!existsSync(entry)) throw new Error(`Missing ${entry}`);
  cpSync(entry, `${out}/${entry}`, { recursive: true });
}
console.log(`Copied ${entries.length} entries to ${out}/`);
