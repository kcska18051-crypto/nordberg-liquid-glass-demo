# Nordberg Liquid Glass Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and publish a separate, responsive Clean Commerce demonstration of the Nordberg landing page with controlled liquid-glass styling and stronger sales copy.

**Architecture:** Keep the project as a dependency-free static site. Replace the append-heavy page styling with one tokenized stylesheet, keep behavior in one focused JavaScript file, and use a small Node validation script for deterministic checks. The dedicated local clone is the isolation boundary; the original GitHub repository remains unchanged.

**Tech Stack:** Semantic HTML5, modern CSS with `backdrop-filter` fallback, vanilla JavaScript, Node.js built-ins for validation, GitHub Actions, GitHub Pages.

## Global Constraints

- Work only in `C:\Users\Admin\source\repos\nordberg-liquid-glass-demo`.
- Keep `kcska18051-crypto/test_nordberg-main-page` unchanged.
- Use the existing static HTML/CSS/JavaScript stack; add no framework or build step.
- Do not submit or transmit lead data.
- Use one consistent 24 px radius on the hero photograph.
- Support 1440, 1024, 768, 390, 320 px widths without horizontal overflow.
- Respect keyboard navigation, visible focus, contrast, and `prefers-reduced-motion`.
- Provide a non-blurred fallback when `backdrop-filter` is unavailable.
- Keep copy factual and based on claims already present in the original page.

## File Map

- Modify `index.html`: semantic page structure, commercial copy, navigation, product and proof content.
- Replace `css/style.css`: tokens, layout, liquid-glass system, component styling, responsive behavior, motion, fallbacks.
- Replace `js/script.js`: mobile menu, hero slider, reveal observer, counters, demonstration calculator state.
- Create `images/hero-service-glass.webp`: new generated hero asset without embedded text or logos.
- Create `tests/validate-page.mjs`: dependency-free structural and asset validation.
- Modify `.github/workflows/deploy-pages.yml`: add validation before Pages upload.
- Create `README.md`: comparison purpose, local preview, validation, and deployment notes.

---

### Task 1: Validation Harness and Isolated Branch

**Files:**
- Create: `tests/validate-page.mjs`
- Modify: `.github/workflows/deploy-pages.yml`

**Interfaces:**
- Consumes: repository-relative `index.html`, `css/style.css`, `js/script.js`, and `images/`.
- Produces: `node tests/validate-page.mjs` with exit code 0 on a valid build and non-zero on missing requirements.

- [ ] **Step 1: Create the implementation branch**

Run:

```powershell
git switch -c redesign/clean-commerce
```

Expected: `Switched to a new branch 'redesign/clean-commerce'`.

- [ ] **Step 2: Create the dependency-free validator**

Create `tests/validate-page.mjs`:

```js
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

if (failures.length) {
  console.error(failures.map((item) => `FAIL: ${item}`).join('\n'));
  process.exit(1);
}

console.log('PASS: static page structure and assets are valid');
```

- [ ] **Step 3: Run the validator to establish the baseline**

Run:

```powershell
node tests/validate-page.mjs
node --check js/script.js
```

Expected: both commands exit 0.

- [ ] **Step 4: Add validation to Pages**

Insert before “Configure Pages” in `.github/workflows/deploy-pages.yml`:

```yaml
      - name: Validate static site
        run: |
          node tests/validate-page.mjs
          node --check js/script.js
```

- [ ] **Step 5: Commit**

```powershell
git add tests/validate-page.mjs .github/workflows/deploy-pages.yml
git commit -m "test: validate static landing page"
```

---

### Task 2: Commercial Page Structure and Copy

**Files:**
- Modify: `index.html`
- Modify: `tests/validate-page.mjs`

**Interfaces:**
- Consumes: existing product data and repository-relative images.
- Produces: stable section IDs `#solutions`, `#equipment`, `#estimate`, `#process`, `#video`, `#proof`, and `#contacts`; primary CTA `[data-scroll-to-estimate]`.

- [ ] **Step 1: Add failing structural assertions**

Add after the existing HTML assertions in `tests/validate-page.mjs`:

```js
for (const id of ['solutions', 'equipment', 'estimate', 'process', 'video', 'proof', 'contacts']) {
  requireText(html, `id="${id}"`, `section #${id}`);
}
requireText(html, 'Оснастим автосервис под ключ', 'outcome-led hero');
requireText(html, 'Получить расчёт', 'primary conversion copy');
requireText(html, 'data-estimate-panel', 'demonstration estimate panel');
requireText(html, 'Смотреть каталог', 'secondary catalog action');
```

- [ ] **Step 2: Verify the test fails**

Run: `node tests/validate-page.mjs`

Expected: FAIL entries for the new section IDs and hero copy.

- [ ] **Step 3: Rebuild the document structure**

Use this exact top-level structure inside `<body>`:

```html
<header class="site-header glass" data-header>
  <div class="container header-inner">
    <button class="menu-button" type="button" aria-label="Открыть меню" data-menu-open>
      <span></span><span></span><span></span>
    </button>
    <a class="brand" href="#top" aria-label="Nordberg — главная">
      <img src="images/logo-nordberg.png" alt="Nordberg">
    </a>
    <nav class="desktop-nav" aria-label="Основная навигация">
      <a href="#solutions">Решения</a>
      <a href="#equipment">Оборудование</a>
      <a href="#process">Как работаем</a>
      <a href="#proof">О бренде</a>
    </nav>
    <a class="header-phone" href="tel:+78003010674">8 800 301 0674</a>
    <a class="button button--primary header-cta" href="#estimate">Получить расчёт</a>
  </div>
</header>

<div class="mobile-drawer" data-menu aria-hidden="true">
  <button class="mobile-drawer__backdrop" type="button" aria-label="Закрыть меню" data-menu-close></button>
  <nav class="mobile-drawer__panel" aria-label="Мобильная навигация">
    <button class="menu-close" type="button" data-menu-close>Закрыть</button>
    <a href="#solutions">Решения</a>
    <a href="#equipment">Оборудование</a>
    <a href="#process">Как работаем</a>
    <a href="#proof">О бренде</a>
    <a class="button button--primary" href="#estimate">Получить расчёт</a>
  </nav>
</div>

<main id="top">
  <section class="hero section-reveal" aria-labelledby="hero-title">
    <div class="container hero-grid">
      <div class="hero-copy glass">
        <p class="eyebrow">Инженерное оснащение СТО</p>
        <h1 id="hero-title">Оснастим автосервис под ключ — от проекта до запуска</h1>
        <p class="hero-lead">Подберём оборудование под площадь, поток автомобилей и бюджет. Вы получите понятный комплект без несовместимых позиций и лишних затрат.</p>
        <div class="hero-actions">
          <a class="button button--primary" href="#estimate" data-scroll-to-estimate>Получить расчёт оснащения</a>
          <a class="button button--secondary" href="#equipment">Смотреть каталог</a>
        </div>
      </div>
      <div class="hero-media">
        <img src="images/hero-service-generated.png" alt="Профессионально оснащённая зона автосервиса Nordberg">
      </div>
    </div>
  </section>

  <section class="proof-strip section-reveal" aria-label="Преимущества">
    <div class="container proof-grid">
      <article><strong>24 часа</strong><span>бережная доставка по России</span></article>
      <article><strong>10 минут</strong><span>среднее время ответа специалиста</span></article>
      <article><strong>ЕАС</strong><span>сертифицированное оборудование</span></article>
      <article><strong>8 800</strong><span>бесплатная линия поддержки</span></article>
    </div>
  </section>

  <section class="solutions section-reveal" id="solutions">
    <div class="container">
      <p class="eyebrow">Решения под задачу</p>
      <h2>Не отдельные станки — готовая рабочая система</h2>
      <div class="solution-grid">
        <article><span>01</span><h3>Открыть автосервис</h3><p>Соберём базовый комплект под планировку и стартовый бюджет.</p><a href="#estimate">Рассчитать запуск</a></article>
        <article><span>02</span><h3>Расширить количество постов</h3><p>Подберём оборудование под текущий поток и свободные зоны.</p><a href="#estimate">Рассчитать расширение</a></article>
        <article><span>03</span><h3>Обновить оборудование</h3><p>Поможем заменить изношенные позиции без остановки ключевых процессов.</p><a href="#estimate">Подобрать замену</a></article>
      </div>
    </div>
  </section>

  <section class="equipment section-reveal" id="equipment">
    <div class="container">
      <p class="eyebrow">Популярное оборудование</p>
      <h2>Проверенные позиции для ежедневной нагрузки</h2>
      <div class="product-rail" data-scroll-track="products">
        <article class="product-card">
          <img src="images/product-lift-n4120a.jpg" alt="Двухстоечный подъёмник Nordberg N4120A-4T">
          <div class="product-card__body"><span class="sku">N4120A-4T</span><h3>Двухстоечный подъёмник 4 т</h3><p>Для регулярной загрузки сервисного поста.</p><strong>199 080 ₽</strong><span class="stock">В наличии</span><a href="#estimate">Подробнее о модели</a></div>
        </article>
        <article class="product-card">
          <img src="images/product-lift-n4121h.jpg" alt="Двухстоечный подъёмник Nordberg N4121H-4T">
          <div class="product-card__body"><span class="sku">N4121H-4T</span><h3>Двухстоечный подъёмник 380 В</h3><p>Профессиональное решение для интенсивной работы.</p><strong>206 527 ₽</strong><span class="stock">В наличии</span><a href="#estimate">Подробнее о модели</a></div>
        </article>
        <article class="product-card">
          <img src="images/product-compressor-nc100.jpg" alt="Компрессор Nordberg NC100/360">
          <div class="product-card__body"><span class="sku">NC100/360</span><h3>Поршневой ременной компрессор</h3><p>Стабильная подача воздуха для рабочих зон.</p><strong>62 172 ₽</strong><span class="stock">В наличии</span><a href="#estimate">Подробнее о модели</a></div>
        </article>
        <article class="product-card">
          <img src="images/product-wrench-np16130.jpg" alt="Пневмогайковёрт Nordberg NP16130">
          <div class="product-card__body"><span class="sku">NP16130</span><h3>Пневмогайковёрт 3/4″, 1300 Н·м</h3><p>Инструмент для нагруженных крепёжных операций.</p><strong>18 174 ₽</strong><span class="stock">В наличии</span><a href="#estimate">Подробнее о модели</a></div>
        </article>
      </div>
    </div>
  </section>

  <section class="estimate section-reveal" id="estimate" data-estimate-panel>
    <div class="container estimate-shell glass">
      <div>
        <p class="eyebrow">Демонстрационный расчёт</p>
        <h2>Что инженер учтёт при подборе</h2>
        <p>Площадь, специализацию, количество постов, нагрузку и доступный бюджет.</p>
      </div>
      <div class="estimate-options" role="group" aria-label="Тип задачи">
        <button type="button" data-estimate-choice="launch">Открытие СТО</button>
        <button type="button" data-estimate-choice="expand">Расширение</button>
        <button type="button" data-estimate-choice="replace">Обновление</button>
      </div>
      <p class="estimate-result" aria-live="polite" data-estimate-result>Выберите задачу — покажем состав расчёта.</p>
    </div>
  </section>

  <section class="process section-reveal" id="process">
    <div class="container">
      <p class="eyebrow">Как проходит подбор</p>
      <h2>От задачи до готовой рабочей зоны</h2>
      <ol class="process-list">
        <li><strong>Разбираем задачу</strong><span>Фиксируем площадь, поток и специализацию.</span></li>
        <li><strong>Собираем комплект</strong><span>Проверяем совместимость и нагрузку.</span></li>
        <li><strong>Планируем поставку</strong><span>Согласуем очерёдность и сроки.</span></li>
        <li><strong>Поддерживаем запуск</strong><span>Остаёмся на связи после поставки.</span></li>
      </ol>
    </div>
  </section>

  <section class="video-section section-reveal" id="video">
    <div class="container">
      <p class="eyebrow">Оборудование в работе</p>
      <h2>Посмотрите на ключевые модели до выбора</h2>
      <div class="video-grid">
        <a class="video-card" href="https://www.youtube.com/c/AUTOSERVICEVIDEO"><img src="images/product-lift-n4120a.jpg" alt="Видеообзор двухстоечного подъёмника Nordberg"><span>Двухстоечные подъёмники</span></a>
        <a class="video-card" href="https://www.youtube.com/c/AUTOSERVICEVIDEO"><img src="images/product-wrench-np16130.jpg" alt="Видеообзор пневматического инструмента Nordberg"><span>Пневматический инструмент</span></a>
        <a class="video-card" href="https://www.youtube.com/c/AUTOSERVICEVIDEO"><img src="images/product-compressor-nc100.jpg" alt="Видеообзор компрессоров Nordberg"><span>Компрессоры для сервиса</span></a>
      </div>
    </div>
  </section>

  <section class="proof section-reveal" id="proof">
    <div class="container proof-layout">
      <div><p class="eyebrow">Nordberg</p><h2>Оборудование для тех, кто отвечает за результат</h2></div>
      <div><p>Продукция производится на заводах Китая и Тайваня и имеет международные и ЕАС сертификаты качества.</p><p>Регулярные улучшения повышают надёжность, производительность и эргономичность оборудования.</p></div>
    </div>
  </section>

  <section class="final-cta section-reveal" id="contacts">
    <div class="container final-cta__inner glass">
      <div><p class="eyebrow">Обсудить оснащение</p><h2>Начните с инженерного расчёта, а не со списка случайных покупок</h2></div>
      <div class="final-cta__actions"><a class="button button--primary" href="tel:+78003010674">Позвонить 8 800 301 0674</a><a class="button button--secondary" href="#equipment">Смотреть оборудование</a></div>
    </div>
  </section>
</main>
```

- [ ] **Step 4: Keep the original product facts but rewrite labels**

Use the existing four representative products first: N4120A-4T, N4121H-4T, NC100/360, and NP16130. Each card must keep its existing price, availability, and repository image, while replacing generic button copy with `Подробнее о модели`.

- [ ] **Step 5: Run validation**

Run: `node tests/validate-page.mjs`

Expected: PASS.

- [ ] **Step 6: Commit**

```powershell
git add index.html tests/validate-page.mjs
git commit -m "feat: rebuild landing page sales structure"
```

---

### Task 3: Unified Hero and Image Treatment

**Files:**
- Create: `images/hero-service-glass.webp`
- Modify: `index.html`
- Modify: `tests/validate-page.mjs`

**Interfaces:**
- Consumes: image-generation output.
- Produces: 16:10 wide hero asset with no text or logos; HTML reference `images/hero-service-glass.webp`.

- [ ] **Step 1: Add a failing asset assertion**

Add:

```js
requireFile('images/hero-service-glass.webp');
requireText(html, 'images/hero-service-glass.webp', 'new hero image reference');
```

Run: `node tests/validate-page.mjs`

Expected: FAIL for the missing hero asset.

- [ ] **Step 2: Generate the hero image with the built-in image tool**

Use this prompt:

```text
Use case: ads-marketing
Asset type: wide landing-page hero for professional automotive workshop equipment
Primary request: a premium bright automotive service bay equipped with a two-post lift, compact compressor, tool cabinets, and diagnostic workspace; the space should look operational, orderly, and commercially credible
Style/medium: high-end editorial commercial photography, realistic materials, no CGI look
Composition/framing: wide 16:10 composition; equipment concentrated on the right half; clean negative space on the left; straight architectural lines; no curved or asymmetric mask
Lighting/mood: bright diffused daylight with restrained cool blue highlights
Color palette: ice white, Nordberg blue, steel gray, subtle cyan reflections
Constraints: no people, no readable brand marks, no text, no watermark, no duplicated equipment, no distorted tools
```

- [ ] **Step 3: Inspect and save non-destructively**

Inspect the generated image. Save the selected output as `images/hero-service-glass.webp` at approximately 1920×1200 with WebP quality 86. Do not overwrite any existing image.

- [ ] **Step 4: Run validation and commit**

```powershell
node tests/validate-page.mjs
git add images/hero-service-glass.webp index.html tests/validate-page.mjs
git commit -m "feat: add unified service-bay hero"
```

Expected: validator PASS and a commit containing the new binary asset.

---

### Task 4: Clean Commerce and Liquid-Glass CSS System

**Files:**
- Replace: `css/style.css`
- Modify: `tests/validate-page.mjs`

**Interfaces:**
- Consumes: section class names and data attributes from Task 2.
- Produces: tokens `--ice`, `--surface`, `--ink`, `--brand`, `--cyan`, `--steel`, `--radius-hero`; reusable `.glass`, `.button`, `.section-reveal`, and responsive component rules.

- [ ] **Step 1: Add failing CSS assertions**

Add:

```js
for (const token of ['--ice:', '--surface:', '--ink:', '--brand:', '--cyan:', '--steel:', '--radius-hero: 24px']) {
  requireText(css, token, `CSS token ${token}`);
}
requireText(css, '@supports not ((backdrop-filter', 'glass fallback');
requireText(css, '@media (prefers-reduced-motion: reduce)', 'reduced motion media query');
requireText(css, 'min-height: 44px', 'mobile touch target');
```

Run: `node tests/validate-page.mjs`

Expected: FAIL for the missing exact token set.

- [ ] **Step 2: Replace the stylesheet foundation**

Start `css/style.css` with:

```css
@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@500&family=Onest:wght@400;500;600;700&family=Unbounded:wght@500;600&display=swap');

:root {
  --ice: #f4f9fc;
  --surface: #ffffff;
  --ink: #102337;
  --muted: #526579;
  --brand: #087fb0;
  --brand-dark: #075d82;
  --cyan: #5bd7f2;
  --steel: #dce8ef;
  --success: #177c49;
  --radius-hero: 24px;
  --radius-card: 18px;
  --container: 1240px;
  --shadow-soft: 0 24px 70px rgba(25, 71, 102, 0.11);
  --ease-out: cubic-bezier(.2, .8, .2, 1);
}

* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  overflow-x: clip;
  color: var(--ink);
  background:
    radial-gradient(circle at 10% 2%, rgba(91, 215, 242, .14), transparent 28rem),
    var(--ice);
  font-family: "Onest", Arial, sans-serif;
  line-height: 1.55;
}
img { display: block; max-width: 100%; }
a { color: inherit; }
.container { width: min(calc(100% - 40px), var(--container)); margin-inline: auto; }
.glass {
  border: 1px solid rgba(255, 255, 255, .78);
  background: linear-gradient(145deg, rgba(255,255,255,.78), rgba(255,255,255,.52));
  box-shadow: var(--shadow-soft), inset 0 1px 0 rgba(255,255,255,.86);
  backdrop-filter: blur(22px) saturate(1.3);
  -webkit-backdrop-filter: blur(22px) saturate(1.3);
}
.eyebrow {
  margin: 0 0 12px;
  color: var(--brand);
  font: 500 .76rem/1.2 "IBM Plex Mono", monospace;
  letter-spacing: .14em;
  text-transform: uppercase;
}
h1, h2 { margin: 0; font-family: "Unbounded", "Onest", sans-serif; letter-spacing: -.035em; }
h1 { font-size: clamp(2.15rem, 4.4vw, 4.9rem); line-height: 1.02; }
h2 { font-size: clamp(1.7rem, 3vw, 3.1rem); line-height: 1.08; }
.button {
  display: inline-flex;
  min-height: 44px;
  align-items: center;
  justify-content: center;
  padding: 12px 18px;
  border: 1px solid transparent;
  border-radius: 12px;
  font-weight: 700;
  text-decoration: none;
  transition: transform 180ms var(--ease-out), box-shadow 180ms var(--ease-out), background 180ms ease;
}
.button--primary { color: white; background: linear-gradient(135deg, var(--brand-dark), var(--brand)); box-shadow: 0 14px 30px rgba(8,127,176,.22); }
.button--secondary { border-color: var(--steel); background: rgba(255,255,255,.68); }
.button:hover { transform: translateY(-2px); }
.button:focus-visible, button:focus-visible, a:focus-visible { outline: 3px solid rgba(91,215,242,.7); outline-offset: 3px; }
```

- [ ] **Step 3: Implement exact hero geometry**

```css
.hero { padding: 36px 0 28px; }
.hero-grid { display: grid; grid-template-columns: minmax(0, .92fr) minmax(480px, 1.08fr); align-items: stretch; }
.hero-copy {
  z-index: 2;
  margin: 42px -42px 42px 0;
  padding: clamp(28px, 4vw, 58px);
  border-radius: var(--radius-hero);
}
.hero-lead { max-width: 58ch; margin: 24px 0; color: var(--muted); font-size: clamp(1rem, 1.4vw, 1.18rem); }
.hero-actions { display: flex; flex-wrap: wrap; gap: 12px; }
.hero-media { min-height: 620px; overflow: hidden; border-radius: var(--radius-hero); background: var(--steel); }
.hero-media img { width: 100%; height: 100%; object-fit: cover; object-position: center; }
```

The image and its container must both use `var(--radius-hero)`; no pseudo-element may mask or round only one corner.

- [ ] **Step 4: Add the component and responsive rules**

Append the following component rules:

```css
.site-header { position: sticky; top: 0; z-index: 30; border-width: 0 0 1px; transition: box-shadow 220ms ease, background 220ms ease; }
.site-header.is-scrolled { box-shadow: 0 14px 46px rgba(25,71,102,.12); }
.header-inner { display: flex; min-height: 76px; align-items: center; gap: 24px; }
.brand img { width: 174px; height: auto; }
.desktop-nav { display: flex; margin-left: auto; gap: 24px; }
.desktop-nav a, .header-phone { font-weight: 600; text-decoration: none; }
.header-cta { margin-left: 4px; }
.menu-button { display: none; min-width: 44px; min-height: 44px; border: 1px solid var(--steel); border-radius: 12px; background: var(--surface); }
.menu-button span { display: block; width: 18px; height: 2px; margin: 3px auto; background: currentColor; }

section { padding: 84px 0; }
.proof-strip { padding: 18px 0 54px; }
.proof-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
.proof-grid article { padding: 22px; border: 1px solid rgba(220,232,239,.9); border-radius: var(--radius-card); background: rgba(255,255,255,.76); }
.proof-grid strong, .proof-grid span { display: block; }
.proof-grid strong { margin-bottom: 6px; font: 600 1.35rem/1.1 "Unbounded", sans-serif; }
.proof-grid span { color: var(--muted); }

.solution-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; margin-top: 34px; }
.solution-grid article { padding: 28px; border: 1px solid var(--steel); border-radius: var(--radius-card); background: var(--surface); box-shadow: 0 16px 45px rgba(25,71,102,.07); }
.solution-grid article > span { color: var(--brand); font: 500 .78rem/1 "IBM Plex Mono", monospace; }
.solution-grid h3 { margin: 30px 0 10px; font-size: 1.3rem; }
.solution-grid p { color: var(--muted); }
.solution-grid a { color: var(--brand-dark); font-weight: 700; }

.equipment { background: rgba(255,255,255,.5); }
.product-rail { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-top: 34px; }
.product-card { overflow: hidden; border: 1px solid var(--steel); border-radius: var(--radius-card); background: var(--surface); box-shadow: 0 16px 45px rgba(25,71,102,.07); }
.product-card > img { width: 100%; aspect-ratio: 4 / 3; object-fit: contain; padding: 22px; background: linear-gradient(180deg,#fff,#edf7fb); }
.product-card__body { display: grid; gap: 9px; padding: 20px; }
.product-card h3, .product-card p { margin: 0; }
.product-card p { min-height: 3em; color: var(--muted); }
.product-card .sku { font: 500 .76rem/1 "IBM Plex Mono", monospace; color: var(--brand); }
.product-card .stock { color: var(--success); font-size: .86rem; }
.product-card a { color: var(--brand-dark); font-weight: 700; }

.estimate-shell { display: grid; grid-template-columns: 1.2fr .9fr; gap: 30px; padding: clamp(28px,5vw,64px); border-radius: 28px; }
.estimate-options { display: grid; gap: 10px; }
.estimate-options button { min-height: 52px; padding: 12px 16px; border: 1px solid var(--steel); border-radius: 12px; color: var(--ink); background: rgba(255,255,255,.74); font: 600 1rem/1.2 "Onest", sans-serif; text-align: left; }
.estimate-options button[aria-pressed="true"] { color: white; border-color: var(--brand); background: var(--brand); }
.estimate-result { grid-column: 1 / -1; margin: 0; padding-top: 18px; border-top: 1px solid rgba(16,35,55,.1); color: var(--muted); }

.process-list { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1px; margin: 34px 0 0; padding: 0; list-style: none; border-radius: var(--radius-card); overflow: hidden; background: var(--steel); }
.process-list li { min-height: 190px; padding: 28px; background: var(--surface); }
.process-list strong, .process-list span { display: block; }
.process-list strong { margin-bottom: 12px; }
.process-list span { color: var(--muted); }

.video-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; margin-top: 34px; }
.video-card { overflow: hidden; border: 1px solid var(--steel); border-radius: var(--radius-card); background: var(--surface); text-decoration: none; }
.video-card img { width: 100%; aspect-ratio: 16 / 10; object-fit: contain; padding: 20px; background: linear-gradient(180deg,#fff,#edf7fb); }
.video-card span { display: block; padding: 18px; font-weight: 700; }

.proof-layout, .final-cta__inner { display: grid; grid-template-columns: 1fr 1fr; gap: 46px; align-items: center; }
.proof-layout p { color: var(--muted); }
.final-cta__inner { padding: clamp(28px,5vw,64px); border-radius: 28px; }
.final-cta__actions { display: grid; gap: 12px; }

.mobile-drawer { position: fixed; inset: 0; z-index: 50; visibility: hidden; opacity: 0; transition: opacity 180ms ease, visibility 180ms ease; }
.mobile-drawer.is-open { visibility: visible; opacity: 1; }
.mobile-drawer__backdrop { position: absolute; inset: 0; border: 0; background: rgba(16,35,55,.42); }
.mobile-drawer__panel { position: absolute; top: 0; right: 0; display: grid; width: min(86vw,360px); height: 100%; align-content: start; gap: 18px; padding: 26px; background: var(--surface); box-shadow: -20px 0 60px rgba(16,35,55,.18); }
.mobile-drawer__panel a { font-size: 1.05rem; font-weight: 600; text-decoration: none; }
.menu-close { min-height: 44px; margin-left: auto; border: 1px solid var(--steel); border-radius: 12px; background: var(--surface); }
.menu-open { overflow: hidden; }

.section-reveal { opacity: 0; transform: translateY(24px); transition: opacity 650ms var(--ease-out), transform 650ms var(--ease-out); }
.section-reveal.is-visible { opacity: 1; transform: none; }

@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .glass { background: rgba(255,255,255,.96); }
}

@media (max-width: 900px) {
  .desktop-nav, .header-phone, .header-cta { display: none; }
  .menu-button { display: block; margin-left: auto; }
  .hero-grid { grid-template-columns: 1fr; }
  .hero-copy { margin: 0 0 -42px; }
  .hero-media { min-height: 420px; }
  .proof-grid, .process-list { grid-template-columns: repeat(2, 1fr); }
  .solution-grid { grid-template-columns: 1fr; }
  .product-rail { grid-template-columns: repeat(2, 1fr); }
  .video-grid { grid-template-columns: 1fr; }
  .estimate-shell, .proof-layout, .final-cta__inner { grid-template-columns: 1fr; }
}

@media (max-width: 560px) {
  :root { --radius-hero: 20px; }
  .container { width: min(calc(100% - 40px), var(--container)); }
  .hero { padding-top: 18px; }
  .hero-copy { margin-bottom: -22px; padding: 24px 20px; }
  .hero-media { min-height: 360px; }
  section { padding: 60px 0; }
  .proof-grid, .process-list { grid-template-columns: 1fr; }
  .product-rail { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; }
  .product-card { flex: 0 0 min(84vw, 310px); scroll-snap-align: start; }
}

@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  *, *::before, *::after { scroll-behavior: auto !important; transition-duration: .01ms !important; animation-duration: .01ms !important; animation-iteration-count: 1 !important; }
  .section-reveal { opacity: 1; transform: none; }
}
```

- [ ] **Step 5: Run checks and commit**

```powershell
node tests/validate-page.mjs
git diff --check
git add css/style.css tests/validate-page.mjs
git commit -m "feat: add clean commerce liquid glass system"
```

Expected: validator PASS and no whitespace errors.

---

### Task 5: Interaction, Motion, and Demonstration Calculator

**Files:**
- Replace: `js/script.js`
- Modify: `tests/validate-page.mjs`

**Interfaces:**
- Consumes: `[data-menu]`, `[data-menu-open]`, `[data-menu-close]`, `.section-reveal`, `[data-estimate-choice]`, `[data-estimate-result]`.
- Produces: accessible menu state, reveal classes, selected estimate option, and human-readable demonstration result.

- [ ] **Step 1: Add failing script assertions**

```js
for (const marker of ['setMenuOpen', 'setupReveals', 'estimateMessages', 'aria-pressed']) {
  requireText(script, marker, `script marker ${marker}`);
}
```

Run: `node tests/validate-page.mjs`

Expected: FAIL for the missing markers.

- [ ] **Step 2: Replace `js/script.js`**

```js
const body = document.body;
const header = document.querySelector('[data-header]');
const menu = document.querySelector('[data-menu]');
const menuOpen = document.querySelector('[data-menu-open]');
const menuClose = document.querySelectorAll('[data-menu-close]');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function updateHeader() {
  header?.classList.toggle('is-scrolled', window.scrollY > 12);
}

function setMenuOpen(isOpen) {
  if (!menu) return;
  menu.classList.toggle('is-open', isOpen);
  menu.setAttribute('aria-hidden', String(!isOpen));
  menuOpen?.setAttribute('aria-expanded', String(isOpen));
  body.classList.toggle('menu-open', isOpen);
}

menuOpen?.setAttribute('aria-expanded', 'false');
menuOpen?.addEventListener('click', () => setMenuOpen(true));
menuClose.forEach((button) => button.addEventListener('click', () => setMenuOpen(false)));
menu?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenuOpen(false)));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') setMenuOpen(false);
});

function setupReveals() {
  const sections = document.querySelectorAll('.section-reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    sections.forEach((section) => section.classList.add('is-visible'));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  sections.forEach((section) => observer.observe(section));
}

const estimateMessages = {
  launch: 'Для открытия СТО инженер учтёт планировку, специализацию, количество постов и стартовый бюджет.',
  expand: 'Для расширения инженер проверит свободные зоны, текущую нагрузку и совместимость нового оборудования.',
  replace: 'Для обновления инженер сопоставит характеристики старых и новых моделей и очерёдность замены.'
};

document.querySelectorAll('[data-estimate-choice]').forEach((button) => {
  button.setAttribute('aria-pressed', 'false');
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-estimate-choice]').forEach((item) => item.setAttribute('aria-pressed', 'false'));
    button.setAttribute('aria-pressed', 'true');
    const result = document.querySelector('[data-estimate-result]');
    if (result) result.textContent = estimateMessages[button.dataset.estimateChoice] ?? '';
  });
});

updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });
setupReveals();
```

- [ ] **Step 3: Run checks**

```powershell
node --check js/script.js
node tests/validate-page.mjs
```

Expected: both PASS.

- [ ] **Step 4: Browser interaction check**

Verify:

- mobile menu opens, closes, updates `aria-hidden` and `aria-expanded`;
- Escape closes the menu;
- each estimate option updates `aria-pressed` and the live result;
- reveal sections become visible;
- reduced-motion mode displays all sections immediately.

- [ ] **Step 5: Commit**

```powershell
git add js/script.js tests/validate-page.mjs
git commit -m "feat: add accessible landing interactions"
```

---

### Task 6: Responsive and Visual Quality Review

**Files:**
- Modify: `index.html` for any confirmed semantic or copy defect from the listed checks
- Modify: `css/style.css` for any confirmed overflow, crop, focus, fallback, or responsive defect from the listed checks
- Modify: `js/script.js` for any confirmed menu, estimate, reveal, or reduced-motion defect from the listed checks
- Create: `README.md`

**Interfaces:**
- Consumes: completed static page.
- Produces: validated responsive page and documented local workflow.

- [ ] **Step 1: Start the local server**

```powershell
python -m http.server 4173
```

Expected: page available at `http://127.0.0.1:4173/`.

- [ ] **Step 2: Inspect desktop and tablet**

Inspect 1440×1000, 1024×900, and 768×1024. Confirm:

- no horizontal overflow;
- the hero image has four equal corners;
- the glass panel does not obscure equipment;
- navigation remains reachable;
- headings do not wrap into orphaned single words;
- product images share aspect ratio and scale.

- [ ] **Step 3: Inspect mobile**

Inspect 390×844 and 320×700. Confirm:

- CTA is visible within the first screen or immediately below the hero statement;
- all tap targets are at least 44 px high;
- product rail swipes without page-level horizontal scroll;
- mobile menu is keyboard operable;
- hero media remains legible and is not asymmetrically cropped.

- [ ] **Step 4: Check fallbacks and motion**

Temporarily disable `backdrop-filter` and verify opaque readable surfaces. Emulate `prefers-reduced-motion: reduce` and confirm no animated entrance blocks content.

- [ ] **Step 5: Run technical checks**

```powershell
node tests/validate-page.mjs
node --check js/script.js
git diff --check
```

Expected: all commands PASS.

- [ ] **Step 6: Write README**

Document:

```markdown
# Nordberg Liquid Glass Demo

Separate demonstration redesign of the Nordberg landing page.

## Local preview

`python -m http.server 4173`

Open <http://127.0.0.1:4173/>.

## Validation

`node tests/validate-page.mjs`

## Notes

- Static demonstration only.
- Lead submission and CRM integrations are intentionally out of scope.
- The original repository remains unchanged.
```

- [ ] **Step 7: Commit**

```powershell
git add index.html css/style.css js/script.js README.md
git commit -m "docs: document redesigned landing demo"
```

---

### Task 7: Create Comparison Repository and Publish Pages

**Files:**
- Verify: `.github/workflows/deploy-pages.yml`
- No source changes expected unless deployment validation finds an issue.

**Interfaces:**
- Consumes: validated local branch.
- Produces: public repository `kcska18051-crypto/nordberg-liquid-glass-demo` and a GitHub Pages URL.

- [ ] **Step 1: Confirm clean state**

```powershell
git status --short
git log --oneline -6
```

Expected: empty status output and the redesign commits visible.

- [ ] **Step 2: Create the new public repository and push**

```powershell
gh repo create kcska18051-crypto/nordberg-liquid-glass-demo --public --description "Clean Commerce liquid-glass redesign demo for the Nordberg landing page" --source . --remote comparison --push
```

Expected: GitHub returns the new repository URL and pushes the current branch.

- [ ] **Step 3: Set the default branch to main**

If the pushed branch is `redesign/clean-commerce`, create and push `main`:

```powershell
git switch -C main
git push -u comparison main
gh repo edit kcska18051-crypto/nordberg-liquid-glass-demo --default-branch main
```

- [ ] **Step 4: Enable Pages with GitHub Actions**

```powershell
gh api --method POST repos/kcska18051-crypto/nordberg-liquid-glass-demo/pages -f build_type=workflow
```

If Pages already exists, verify instead:

```powershell
gh api repos/kcska18051-crypto/nordberg-liquid-glass-demo/pages
```

- [ ] **Step 5: Trigger and monitor deployment**

```powershell
gh workflow run deploy-pages.yml --repo kcska18051-crypto/nordberg-liquid-glass-demo --ref main
gh run list --repo kcska18051-crypto/nordberg-liquid-glass-demo --workflow deploy-pages.yml --limit 1
```

Wait for the run to complete successfully:

```powershell
gh run watch --repo kcska18051-crypto/nordberg-liquid-glass-demo --exit-status
```

- [ ] **Step 6: Verify published output**

Open:

```text
https://kcska18051-crypto.github.io/nordberg-liquid-glass-demo/
```

Check desktop and mobile hero, relative image paths, menu behavior, estimate demo, and console errors.

- [ ] **Step 7: Final comparison links**

Report:

- Original: `https://kcska18051-crypto.github.io/test_nordberg-main-page/`
- Redesign: `https://kcska18051-crypto.github.io/nordberg-liquid-glass-demo/`
- Repository: `https://github.com/kcska18051-crypto/nordberg-liquid-glass-demo`
