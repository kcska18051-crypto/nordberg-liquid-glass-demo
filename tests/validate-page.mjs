import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const html = read('index.html');
const css = read('css/style.css');
const script = read('js/script.js');
const failures = [];

function requireText(source, value, label) {
  if (!source.includes(value)) failures.push(label);
}

function requireFile(path) {
  if (!existsSync(resolve(root, path))) failures.push(`missing asset: ${path}`);
}

requireText(html, '<main', 'semantic main landmark');
requireText(html, 'data-menu-open', 'mobile menu trigger');
requireText(css, ':root', 'CSS token layer');
requireText(css, 'prefers-reduced-motion', 'reduced motion rules');
requireText(script, 'IntersectionObserver', 'scroll reveal behavior');
requireFile('images/logo-nordberg.png');

for (const id of ['solutions', 'equipment', 'estimate', 'process', 'video', 'proof', 'contacts']) {
  requireText(html, `id="${id}"`, `section #${id}`);
}
requireText(html, 'РћСЃРЅР°СЃС‚РёРј Р°РІС‚РѕСЃРµСЂРІРёСЃ РїРѕРґ РєР»СЋС‡', 'outcome-led hero');
requireText(html, 'РџРѕР»СѓС‡РёС‚СЊ СЂР°СЃС‡С‘С‚', 'primary conversion copy');
requireText(html, 'data-estimate-panel', 'demonstration estimate panel');
requireText(html, 'РЎРјРѕС‚СЂРµС‚СЊ РєР°С‚Р°Р»РѕРі', 'secondary catalog action');

if (failures.length) {
  console.error(failures.map((item) => `FAIL: ${item}`).join('\n'));
  process.exit(1);
}

console.log('PASS: static page structure and assets are valid');
