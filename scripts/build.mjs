// Copies the static site into dist/ for hosts that expect a build output folder (AWS Amplify).
// The site itself has no build step: these files are served exactly as they are.
import { cpSync, rmSync, mkdirSync, existsSync } from 'node:fs';

const out = 'dist';
const entries = ['index.html', 'privacy-policy.html', 'robots.txt', 'sitemap.xml', 'css', 'js', 'assets'];

rmSync(out, { recursive: true, force: true });
mkdirSync(out);
for (const entry of entries) {
  if (!existsSync(entry)) throw new Error(`Missing ${entry}`);
  cpSync(entry, `${out}/${entry}`, { recursive: true });
}
console.log(`Copied ${entries.length} entries to ${out}/`);
