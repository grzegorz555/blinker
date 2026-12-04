---
type: Spec
title: "021: A calm background - a soft glow, and an eye on a large screen"
description: Every page except Liczenie (Counting) gets a soft glow in the primary color behind its cards instead of a plain white or dark page; from 1600×1000 px the outline of a large eye rises from the bottom edge on the right. CSS only, from the color tokens, gone in a Windows contrast theme; Liczenie (Counting) stays plain.
tags: [layout, frontend, accessibility, design]
status: stable
generated:
  by: agent:claude-opus-5-5
  at: 2026-12-04
---

# Goal

Since spec 020 a large screen shows the cards on a plain `--bg` page with a lot of empty room around them. The author
(2026-12-01): "na białym tle z tyłu, może jakieś przyjemne tło? coś w stylu jakichś obrazków cieniowych". Two rounds of
screenshots followed (three variants, then the chosen one refined); the author chose **variant B**: a soft glow, and
on a large screen the outline of an eye with lashes, which ties the page to what Blinker is about.

Decided with the author (2026-12-01, round 2):
- **Liczenie (Counting) stays plain.** The person who spells looks at that screen; in the round 2 screenshot the eye
  showed through the transparent signal buttons, which is noise for the eyes.
- The **eye only from 1600 px wide and 1000 px high**; below that, only the glow (a phone, a tablet, a laptop, a low
  desktop window). On a 1600×900 window the content scrolled over the eye and a piece of it showed between the cards.
- The glow is visible but calm (round 2 doubled it after round 1, where it was barely visible).

# Scope

- `src/app/app.css`: the background layer on the shell, and the top bar without its own background on these pages.
- The frontend convention and the README features line.

# Rules

- **R1. The glow.** On every page except Liczenie (Counting) the shell's background is `--bg` with two soft radial
  gradients over it: one in the top right corner in `--primary` (about 18 % strength), one at the bottom, a little
  right of the middle, in `--primary-container` (about 80 %), each fading to transparent. The values are the ones of
  round 2 (in the tasks); /work may tune them by a few percent, by eye, in light and dark.
- **R2. The background does not scroll.** The layer sits on `.shell`, not on `main`, so the content scrolls over a
  still background. The top bar is transparent on these pages, so the glow runs under it without an edge; `main`
  stays the only scroll area and nothing slides under the bar (spec 007).
- **R3. The eye.** From a window of at least 1600×1000 px (`(min-width: 1600px) and (min-height: 1000px)`), a
  `::before` layer on the shell shows the outline of an eye with five lashes, 40rem wide, its upper half rising from
  the bottom edge on the right (about 3rem from the right edge). It is an inline SVG used as a CSS `mask` (a `data:`
  URI, allowed by `img-src 'self' data:`), filled with `--primary` at about 10 %, so it follows the theme. It sits
  under the content (`z-index: -1` with `isolation: isolate` on the shell) and takes no pointer events.
- **R4. Liczenie (Counting) stays plain.** On a page with `fit` (the class `shell-fit`) there is no glow and no eye,
  and the top bar keeps `--bg`: exactly as today.
- **R5. Cards and dialogs stay opaque.** No card, list, field or dialog becomes transparent; text stays on its own
  surface, so every contrast ratio stays as it is (SC 1.4.3, SC 1.4.11). The background shows only between and around
  the cards.
- **R6. Decoration only.** No element, no text and no image in the DOM: the screen reader, the Tab order and the
  zoom do not change (SC 1.1.1 does not apply to a CSS background).
- **R7. Windows contrast themes.** With `forced-colors: active` there is no glow and no eye, and the page is plain
  `--bg`, as today. Not `prefers-reduced-transparency`: Chromium on Windows maps it to the system switch "Transparency
  effects", which is off on many PCs (the author's too), and the background is not a translucent layer over content
  (R5); it would vanish for them with no reason (changed in /work, 2026-12-04).
- **R8. Nothing else moves.** No new strings, no JavaScript, no new file and no new dependency; nothing is loaded from
  the network. The layout of spec 020 and the navigation rail (its own `--surface`) stay as they are.

# UI and accessibility notes

- WCAG 2.2 AA: text contrast is measured on the opaque cards (R5); the page title in the top bar is checked on the
  glow in light and dark (axe at 1920×1080 and on a phone), at least 4.5:1.
- Low contrast on purpose: the glow and the eye are a few percent away from `--bg`, no sharp edges, so they do not
  draw the eye from the content.
- No motion, so nothing for `prefers-reduced-motion`.

# Security and privacy notes

CSS only. The eye is an inline SVG in the stylesheet (`data:` URI); nothing is loaded, stored or sent. The CSP is not
changed.

# Acceptance criteria

- [ ] At 1920×1080 Ustawienia (Settings), Tablice (Boards), Zdania (Sentences), O Blinkerze (About Blinker),
      Kalibracja (Calibration) and Diagnostyka (Diagnostics) show the glow and the eye at the bottom right, in light
      and dark, as in the round 2 screenshots.
- [ ] At 1600×900, 1280×800 and 390×844 the same pages show only the glow, with no piece of the eye.
- [ ] Liczenie (Counting) looks exactly as before at every size.
- [ ] Scrolling a page moves the cards over a still background; the top bar shows no band of another color.
- [ ] With `forced-colors: active` the pages are plain, as before.
- [ ] axe has no violations at 1920×1080 and 390×844 in light and dark; the component style and the initial bundle
      stay under their budgets; `npm run verify -- --lighthouse` passes.

# Test plan

The background is CSS; jsdom has no layout or computed backgrounds, so the checks are in e2e.

E2E (Playwright + axe), `e2e/background.e2e.ts`, desktop-chromium with a fixed viewport per test:
- 1920×1080, Ustawienia (Settings): `.shell` has a `background-image` with a radial gradient (R1); the `::before`
  of `.shell` has a `mask-image` (R3); after scrolling `main`, the shell's background position is unchanged (R2).
- 1600×900, 1280×800 and 390×844: the gradient yes, the `::before` mask no (R3).
- 1920×1080, Liczenie (Counting): no gradient and no `::before` mask; the top bar's background is `--bg` (R4).
- `forced-colors: active` (`page.emulateMedia({ forcedColors: 'active' })`) at 1920×1080: no gradient, no mask (R7).
- axe in light and dark at 1920×1080 and 390×844.
- A screenshot per page at 1920×1080 in light and dark for the author's review (not compared to a baseline).

# Out of scope

- A background in Liczenie (Counting), in the dialogs or in the navigation rail.
- Other images (variants A and C of round 1), a choice of background in Ustawienia (Settings), or an animated
  background.
- Height-based layout rules other than the eye's threshold.

# References

- MDN, `mask` with an SVG image (Baseline widely available since 2023):
  https://developer.mozilla.org/en-US/docs/Web/CSS/mask
- MDN, `radial-gradient()`: https://developer.mozilla.org/en-US/docs/Web/CSS/gradient/radial-gradient
- MDN, `color-mix()` (Baseline widely available since 2023):
  https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/color-mix
- MDN, `forced-colors`: https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors
- MDN, `prefers-reduced-transparency` (why it is not used, R7):
  https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-transparency
- WCAG 2.2, Understanding SC 1.4.3 Contrast (Minimum):
  https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
