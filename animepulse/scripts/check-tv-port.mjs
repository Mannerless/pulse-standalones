// Static checks for the Fire TV port: player fullscreen, window sizing, TV layout.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

const app = read('public/app.js');
const css = read('public/styles.css');
const tvCss = read('public/tv.css');
const tvJs = read('public/tv.js');
const server = read('server.mjs');
const html = read('public/index.html');

const failures = [];
function assert(cond, msg) {
  if (!cond) failures.push(msg);
}

assert(app.includes("mk('button', 'dl-player-fs', '⛶ Fullscreen')"), 'downloads player is missing a Fullscreen button');
assert(app.includes("ev.key === 'f' || ev.key === 'F'"), 'downloads player is missing the F-key fullscreen hook');
assert(app.includes('Fullscreen failed:'), 'fullscreen errors are not surfaced via toast');
assert(app.includes('window.__animePulseHandleBack'), 'page Back handler for the Fire TV wrapper is missing');
assert(!/requestFullscreen\?\.\(\)\.catch\(\(\) => \{\}\)/.test(app), 'theater fullscreen still swallows errors');
assert(!css.includes('max-height: 78vh'), 'downloads player media still has the 78vh cap');
assert(!css.includes('min(1100px, 94vw)'), 'downloads player box is still capped at 1100px');
assert(css.includes('.dl-player-media { width: 100%; height: 100%; max-height: none;'), 'downloads player media is not full viewport');
assert(css.includes('z-index: 10050'), 'toast is not stacked above the downloads player overlay');
assert(tvCss.includes('max-width: min(1600px, 96vw)'), 'TV theater modal still uses the 820px cap');
assert(tvCss.includes('@media (max-height: 800px)'), 'TV CSS is missing a 720p / short-viewport rule');
assert(tvJs.includes("'summary'"), 'TV D-pad selector is missing Downloads summary rows');
assert(server.includes('wantMaximize'), 'full window pin does not restore maximize');
assert(server.includes('targetH = target.height'), 'full window pin still subtracts panel height');
assert(html.includes('btn-player-fullscreen'), 'theater header is missing a Fullscreen button');
assert(tvCss.includes('#owner-console-btn'), 'TV mode still leaves the owner console button over player controls');

if (failures.length) {
  console.error('Fire TV port checks failed:');
  for (const f of failures) console.error(' - ' + f);
  process.exit(1);
}
console.log('Fire TV port checks passed (16 assertions).');
