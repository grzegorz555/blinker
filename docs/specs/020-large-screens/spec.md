---
type: Spec
title: "020: Large screens - the pages use the width of a desktop display"
description: From 1600 px (the extra-large window class) the cards of Ustawienia (Settings), Zdania (Sentences) and Tablice (Boards) flow in up to 3 columns, Diagnostyka (Diagnostics) puts its two cards side by side, and Kalibracja (Calibration) shows a larger camera preview beside the step; below 1600 px nothing changes.
tags: [layout, frontend, accessibility]
status: stable
generated:
  by: agent:claude-opus-5-5
  at: 2026-12-01
---

# Goal

On a Full HD screen (1920×1080) every page except Liczenie (Counting) is a 640 px column at the left edge, with
about 1190 px of empty space on its right (measured 2026-12-01: `main` is 1832 px wide, the page 640 px).
Ustawienia (Settings) and Diagnostyka (Diagnostics) are 2.3 times the height of the screen, so a caregiver scrolls a
page that would fit side by side. Liczenie (Counting) already fills a large screen well (the author, 2026-12-01), and
a laptop up to 1440 px is fine as it is.

Decided by the author (2026-12-01):
- the new layout starts at **1600 px** of window width (the extra-large window size class, "desktop displays"); below
  it every page stays exactly as today;
- the pages made of cards get **one shared rule**: the cards flow in columns;
- Kalibracja (Calibration) shows the camera preview **beside the step, and larger**;
- O Blinkerze (About Blinker) **stays as it is**: a text page reads best in a narrow column.

# Scope

- One shared page rule in `src/styles.css` (a class on the page host), used by Ustawienia (Settings), Zdania
  (Sentences) and Tablice (Boards); their own `max-width: 40rem` moves into that rule.
- A grid for Diagnostyka (Diagnostics), with the same breakpoint, in its own CSS.
- The two-pane step in Kalibracja (Calibration).
- The frontend convention and the README.

# Rules

- **R1. Below 1600 px nothing changes.** The pages look and behave as today at 360, 390, 768, 1280 and 1440 px, in
  portrait and in landscape: one column at most 40rem wide. The breakpoint is the window width (a media query on the
  viewport), not the device, so a narrowed desktop window gets the column again.
- **R2. One shared page rule.** A page made of cards puts the class `page` on its host (`host: { class: 'page' }`).
  `src/styles.css` holds the host's whole layout: `display`, the gap between the cards, `max-width: 40rem` below
  1600 px, and the columns of R3 from 1600 px. The page's own `:host` rule loses these properties, because the
  component styles come after `styles.css` with the same specificity and would win, and `columns` has no effect on a
  grid container. A page's own CSS keeps only what is its own (the cards), so the component styles stay under their
  4 kB budget and the breakpoint lives in one place.
- **R3. From 1600 px the cards flow in columns.** CSS multi-column layout (`columns: 28rem 3`): columns at least 28rem
  wide, at most 3, so a column is never wider than about 40rem and a line of text stays readable. The page is at
  most 3 × 40rem plus the gaps wide and starts at the left edge, under the title, as today. A card is never split
  between columns (`break-inside: avoid`). The cards keep their order in the DOM, and the reading order and the Tab
  order go down the first column, then the second, the same order as on a phone (SC 1.3.2, SC 2.4.3).
- **R4. What spans all columns.** A message about the page as a whole (the store problem, an import error, the empty
  history line) and a control for the whole page ("Usuń historię" (Delete history) in Zdania (Sentences)) span all
  columns (`column-span: all`), in their place in the order.
- **R5. Diagnostyka (Diagnostics).** The camera bar keeps its `position: sticky` under the top bar and spans the whole
  width. It does not use the class `page`. The page has only two cards and a sticky bar, so it uses a grid with the same breakpoint instead of columns:
  the bar stays an ordinary grid item, exactly as today, and is not put through multi-column layout. The bar across, "Kamera" (Camera) in the first column and "Odczyty" (Readings) in the second,
  each at most 40rem. Kamera (Camera) is sticky too, under the bar, so the preview stays in view beside the readings
  that scroll (added in /work, for the author to review).
- **R6. Kalibracja (Calibration): the preview beside the step.** From 1600 px the step card becomes two panes: the
  step's text and buttons on the left (at most 40rem), the camera preview on the right, up to 40rem wide (it is
  22rem today) and at the top of the card. The card is at most 82rem wide. On the steps without a preview ("Co się
  stanie" (What will happen) and the result) the card is the same as below 1600 px. The heading, the text and the
  buttons keep their DOM order and the focus behaves as today (the heading gets the focus on each step). The
  preview keeps its 4:3 ratio, so at 40rem it is 30rem (480 px) high and fits a 1600×900 window.
- **R7. Nothing else moves.** No new strings, no change to Liczenie (Counting), O Blinkerze (About Blinker), the
  navigation rail, the top bar or the dialogs. No new dependency and no JavaScript for the layout.

# UI and accessibility notes

- WCAG 2.2 AA: the order in the DOM does not change, so the reading and focus order stay meaningful (SC 1.3.2,
  SC 2.4.3); the visual order follows the columns from top to bottom, as WCAG describes for multi-column documents.
- No horizontal scrolling at any width (SC 1.4.10 is met below 1600 px as today; above, the columns only add room).
- Focus rings stay visible: a card's focus outline is not clipped by the column box (check with Tab through each page
  at 1920×1080).
- Wider fonts: the CI font (DejaVu Sans) is wider than Segoe UI; the e2e checks also run with Verdana
  ([knowledge](../../knowledge/layout-fits-with-a-wider-font.md)).
- The main area stays the only scroll area ([knowledge](../../knowledge/sticky-bar-covers-controls.md)).

# Security and privacy notes

CSS only. Nothing new is loaded, stored or sent.

# Acceptance criteria

- [ ] At 1280×800 and 1440×900 every page is pixel for pixel as before (the page content is 640 px wide).
- [ ] At 1920×1080 Ustawienia (Settings) shows its groups in 3 columns, none split, in the DOM order down the
      columns; the page is much shorter than 2.3 screens.
- [ ] At 1920×1080 Tablice (Boards) and Zdania (Sentences) show their cards side by side; the messages and "Usuń
      historię" (Delete history) span the width.
- [ ] At 1920×1080 Diagnostyka (Diagnostics) shows Kamera (Camera) beside Odczyty (Readings), and the camera bar stays
      under the top bar while the page scrolls.
- [ ] At 1920×1080 Kalibracja (Calibration) shows the preview beside the step, larger than 22rem; the intro and result
      steps look as before.
- [ ] Tab order on every page is the same as at 1280 px.
- [ ] No horizontal overflow and no axe violations at 1920×1080 and 2560×1440, also with Verdana.
- [ ] The component styles stay under the 4 kB budget; `npm run verify -- --lighthouse` passes.

# Test plan

Unit (Vitest), per rule:
- R2: each of the four page specs checks that the host has the class `page`.
- R6: the calibration spec checks that the preview is still inside the step card and after the step's text in the
  DOM, on the camera steps, and hidden on the intro and the result.
- The layout itself is CSS; jsdom has no layout, so the widths are tested in e2e.

E2E (Playwright + axe), `e2e/large-screens.e2e.ts`, desktop-chromium only (a fixed viewport per test):
- 1280×800 and 1440×900: each page's content is at most 640 px wide (R1).
- 1920×1080 and 2560×1440: the cards of Ustawienia (Settings) have at least 2 different `left` positions; no card's
  box crosses a column edge (R3); a spanning element is as wide as the page (R4); Diagnostyka (Diagnostics): the two
  cards side by side, the bar still at the top after scrolling `main` (R5); Kalibracja (Calibration) on the camera
  step: the preview to the right of the heading and wider than 352 px (R6).
- At each size: no horizontal scroll (`main.scrollWidth <= main.clientWidth`), axe without violations, and the same
  checks with Verdana.
- The Tab order on Ustawienia (Settings) at 1920×1080 equals the one at 1280×800 (the list of focused names).

# Out of scope

- A list-detail layout (a list with the selected item beside it) for Tablice (Boards) or Zdania (Sentences); it
  needs selection and a way back on a phone, and is a feature, not a layout.
- Liczenie (Counting), O Blinkerze (About Blinker), the navigation rail (it stays a rail, not a drawer), the
  spec 004 mock-ups.
- Height-based breakpoints.

# References

- Window size classes, with extra-large at 1600 dp and up for desktop displays:
  https://developer.android.com/develop/ui/compose/layouts/adaptive/use-window-size-classes (the same classes as
  the M3 layout guidance, https://m3.material.io/foundations/layout/applying-layout/window-size-classes, which
  `app.css` already cites).
- MDN, `column-span` (Baseline widely available since 2020):
  https://developer.mozilla.org/en-US/docs/Web/CSS/column-span
- MDN, `break-inside` (Baseline widely available since 2019):
  https://developer.mozilla.org/en-US/docs/Web/CSS/break-inside
- WCAG 2.2, Understanding SC 1.3.2 Meaningful Sequence (its example 1 is a multi-column document):
  https://www.w3.org/WAI/WCAG22/Understanding/meaningful-sequence.html
- WCAG 2.2, Understanding SC 2.4.3 Focus Order: https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html
- WCAG 2.2, Understanding SC 1.4.10 Reflow: https://www.w3.org/WAI/WCAG22/Understanding/reflow.html
