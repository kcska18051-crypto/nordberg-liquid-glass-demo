# Nordberg Liquid Glass Redesign

## Objective

Create a separate demonstration copy of the Nordberg landing page that feels more polished, contemporary, and commercially effective while preserving the original repository for comparison.

The page's primary conversion message is “Получить расчёт оснащения / консультацию инженера”. This demonstration does not submit or transmit lead data.

## Constraints

- Keep the existing static HTML, CSS, and JavaScript stack.
- Publish as a separate GitHub repository with GitHub Pages.
- Preserve the original repository unchanged.
- Do not connect forms, CRM systems, analytics, or external lead endpoints.
- Support desktop, tablet, and mobile layouts down to 320 px.
- Respect keyboard navigation, visible focus, contrast, and `prefers-reduced-motion`.
- Provide a usable fallback when `backdrop-filter` is unavailable.

## Visual Direction

The selected direction is **Clean Commerce with controlled Liquid Glass**.

The page remains light, familiar, and product-oriented. Liquid-glass effects are concentrated in the sticky header, hero information panel, proof points, and conversion blocks rather than applied to every card.

### Color tokens

- Ice: `#F4F9FC` — page background.
- White: `#FFFFFF` — product and content surfaces.
- Ink: `#102337` — primary text.
- Nordberg Blue: `#087FB0` — primary actions.
- Electric Cyan: `#5BD7F2` — glass highlights and atmospheric accents.
- Steel: `#DCE8EF` — borders and separators.

### Typography

- `Unbounded` for the hero statement and selected large figures.
- `Onest` for navigation, body copy, buttons, and product information.
- `IBM Plex Mono` for SKUs and technical specifications.

Font loading must include reliable system fallbacks.

### Signature element

A light glass “Получить расчёт оснащения” panel visually overlaps the hero composition without changing the photograph’s outline.

The hero photograph is a clean rectangular media surface with one consistent 24 px radius. It must not use an asymmetric mask, organic crop, or mismatched rounded corner.

## Page Structure

1. Compact sticky glass header with the logo, primary navigation, catalog access, phone, and main CTA.
2. Hero with the value proposition “Оснастим автосервис под ключ — от проекта до запуска”, supporting copy, primary CTA, and secondary catalog link.
3. Proof strip using existing defensible facts: 24-hour delivery message, 10-minute response message, EAC certification, and the toll-free support line.
4. Solutions grouped by customer task: opening a service center, expanding work bays, and replacing equipment.
5. Popular equipment and ready-to-consider combinations, with clear benefits and consistent product imagery.
6. Demonstration calculation panel that explains what an engineer considers without submitting personal data.
7. Process section: requirements, selection, delivery, and launch/support.
8. Video and product proof content.
9. Brand and certification section using concise factual copy.
10. Final consultation CTA with phone and catalog alternatives, without a lead submission endpoint.

## Copy Strategy

- Lead with the buyer’s outcome instead of a product category.
- Use active voice and specific verbs.
- Explain why an engineering calculation reduces selection risk.
- Separate benefits from unsupported marketing superlatives.
- Keep technical claims tied to information already present in the original page.
- Replace generic labels such as “Лучшие предложения” where a more specific customer-oriented heading improves clarity.
- Keep CTA vocabulary consistent: “Получить расчёт”, “Подобрать оборудование”, and “Смотреть каталог”.

## Image Direction

- Create one new wide hero visual in a bright professional service-bay style with cool blue accents and clear negative space for copy.
- Do not place generated text or logos inside raster images.
- Keep product photographs intact but normalize their presentation through consistent aspect ratios, scale, neutral cool backgrounds, and restrained shadows.
- Use a single cool-neutral grade across category and banner imagery.
- Decorative accents should be CSS-based light fields and glass highlights, not additional unrelated stock imagery.

## Motion and Interaction

- Use one coordinated page-load/hero moment and restrained scroll reveals.
- Use smooth 500–700 ms easing for section entrances and smaller 160–240 ms feedback for hover and focus states.
- Avoid heavy parallax and continuous looping motion.
- Keep layout stable while images and fonts load.
- Disable non-essential motion under `prefers-reduced-motion: reduce`.
- Preserve native scrolling and avoid JavaScript smooth-scroll hijacking.

## Responsive Behavior

- Desktop (1280 px and above): two-column hero, visible navigation, multi-column catalog and proof sections.
- Tablet (768–1279 px): simplified header, balanced two-column sections, reduced glass intensity.
- Mobile (320–767 px): compact header, CTA and value proposition visible immediately, stacked hero, swipeable product rails, minimum 44 px touch targets.
- At every width, prevent horizontal overflow and keep hero text readable over the media.

## Technical Architecture

- Refactor the existing append-heavy stylesheet into a clear token layer and component sections.
- Keep `index.html`, `css/style.css`, and `js/script.js` as the primary implementation files.
- Use semantic landmarks, headings, links, and buttons.
- Keep JavaScript limited to menu state, hero controls, reveal behavior, counters, and demonstration interactions.
- Avoid adding a build step or framework.
- Retain GitHub Pages deployment through Actions in the copied repository.

## Validation

- Inspect at 1440, 1024, 768, 390, and 320 px.
- Verify no horizontal overflow.
- Check hero crop, consistent 24 px corner radius, and glass fallbacks.
- Test keyboard focus and mobile navigation.
- Test hero controls and scroll reveals.
- Check reduced-motion behavior.
- Inspect browser console for errors.
- Confirm the published GitHub Pages URL loads assets from repository-relative paths.

## Out of Scope

- Real lead submission.
- CRM, email, Telegram, or analytics integration.
- E-commerce checkout and account functionality.
- Changes to the original repository.
