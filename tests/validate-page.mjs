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

function requireCssDeclarations(selector, declarations, label) {
  const ruleStart = css.indexOf(`${selector} {`);
  const ruleEnd = ruleStart < 0 ? -1 : css.indexOf('}', ruleStart);
  const rule = ruleEnd < 0 ? '' : css.slice(ruleStart, ruleEnd);
  for (const declaration of declarations) {
    if (!rule.includes(declaration)) failures.push(`${label}: ${declaration}`);
  }
}

requireText(html, '<main', 'semantic main landmark');
requireText(html, 'data-menu-open', 'mobile menu trigger');
requireText(html, 'role="dialog"', 'mobile menu dialog role');
requireText(html, 'aria-modal="true"', 'mobile menu modal semantics');
requireText(html, 'data-page-content', 'page content inert targets');
requireText(css, ':root', 'CSS token layer');
requireText(css, 'prefers-reduced-motion', 'reduced motion rules');
requireText(script, 'IntersectionObserver', 'scroll reveal behavior');
for (const marker of ['setMenuOpen', 'setupReveals', 'estimateMessages', 'aria-pressed']) {
  requireText(script, marker, `script marker ${marker}`);
}
requireFile('images/logo-nordberg.png');
requireFile('images/hero-service-glass.webp');
requireText(html, 'images/hero-service-glass.webp', 'new hero image reference');

for (const token of ['--ice:', '--surface:', '--ink:', '--brand:', '--cyan:', '--steel:', '--radius-hero: 24px']) {
  requireText(css, token, `CSS token ${token}`);
}
requireText(css, '@supports not ((backdrop-filter', 'glass fallback');
requireText(css, '@media (prefers-reduced-motion: reduce)', 'reduced motion media query');
requireText(css, 'min-height: 44px', 'mobile touch target');
requireText(css, 'scroll-padding-top: 92px', 'sticky header anchor offset');
if (css.includes('--radius-hero: 20px')) failures.push('hero radius must remain 24px on mobile');

for (const [selector, display] of [
  ['.solution-grid a', 'display: inline-flex'],
  ['.product-card a', 'display: inline-flex'],
  ['.mobile-drawer__panel a', 'display: flex'],
]) {
  requireCssDeclarations(selector, [display, 'min-height: 44px', 'align-items: center'], `touch target ${selector}`);
}
requireCssDeclarations('.button--primary', ['background: var(--brand-dark)'], 'primary action contrast');
requireCssDeclarations('.estimate-options button[aria-pressed="true"]', ['background: var(--brand-dark)'], 'selected estimate contrast');
requireCssDeclarations('.button:focus-visible, button:focus-visible, a:focus-visible', ['outline: 3px solid var(--brand-dark)'], 'focus contrast');
for (const selector of ['.eyebrow', '.solution-grid article > span', '.product-card .sku']) {
  requireCssDeclarations(selector, ['color: var(--brand-dark)'], `small text contrast ${selector}`);
}
requireCssDeclarations('.brand', ['display: inline-flex', 'min-height: 44px', 'align-items: center'], 'header logo touch target');
requireCssDeclarations('.desktop-nav a, .header-phone', ['display: inline-flex', 'min-height: 44px', 'align-items: center'], 'header text touch targets');

for (const id of ['solutions', 'equipment', 'estimate', 'process', 'video', 'proof', 'contacts']) {
  requireText(html, `id="${id}"`, `section #${id}`);
}
requireText(html, 'Оснастим автосервис под ключ', 'outcome-led hero');
requireText(html, 'Получить расчёт', 'primary conversion copy');
requireText(html, 'data-estimate-panel', 'demonstration estimate panel');
requireText(html, 'data-equipment-combination', 'ready equipment combination');
requireText(html, 'Смотреть каталог', 'secondary catalog action');

for (const marker of ['getFocusableMenuItems', "event.key === 'Tab'", 'previouslyFocusedElement', '.inert = isOpen']) {
  requireText(script, marker, `modal menu behavior ${marker}`);
}

if (failures.length) {
  console.error(failures.map((item) => `FAIL: ${item}`).join('\n'));
  process.exit(1);
}

console.log('PASS: static page structure and assets are valid');
