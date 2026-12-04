---
type: Task List
title: "021: A calm background - tasks"
description: Two tasks - the glow and the eye on the shell, with Liczenie (Counting) and the contrast themes left plain; the e2e checks and the docs.
tags: [layout, frontend, accessibility, design]
status: draft
generated:
  by: agent:claude-opus-5-5
  at: 2026-12-04
---

Branch: `feat/021-background`, after the author approves the spec. Gates: `npm run verify -- --lighthouse`. Check by
hand at 390×844, 1280×800, 1600×900 and 1920×1080, in light and dark, and Liczenie (Counting) at each.

- [ ] **T1 [sonnet]: The glow and the eye on the shell.** In `src/app/app.css`, for `.shell:not(.shell-fit)`: the
      background of R1, the transparent top bar (R2), the eye of R3 in `@media (min-width: 1600px) and
      (min-height: 1000px)`, none of it with `forced-colors: active` or `prefers-reduced-transparency: reduce` (R7).
      The round 2 prototype, to start from:

      ```css
      background-color: var(--bg);
      background-image:
        radial-gradient(60rem 42rem at 100% 0%, color-mix(in oklch, var(--primary) 18%, transparent), transparent 70%),
        radial-gradient(50rem 38rem at 65% 110%, color-mix(in oklch, var(--primary-container) 80%, transparent), transparent 70%);
      /* the eye, on ::before */
      background-color: color-mix(in oklch, var(--primary) 10%, transparent);
      mask: url("data:image/svg+xml,<eye>") no-repeat right 3rem bottom -11rem / 40rem auto;
      ```

      The eye: `viewBox="0 0 200 120"`, stroke 3, round caps; the outline `M10 60 Q100 -10 190 60 Q100 130 10 60 Z`,
      the iris `circle r=26` and the pupil `r=10` filled at (100, 60), the lashes
      `M40 34 L32 20 M70 20 L66 5 M100 15 L100 0 M130 20 L134 5 M160 34 L168 20`.
      Tests: none in Vitest (jsdom has no layout); see T2.
      _To understand:_ `isolation: isolate` and a `z-index: -1` pseudo-element as a layer under the content.
- [ ] **T2 [sonnet]: E2E and docs.** `e2e/background.e2e.ts` per the test plan (R1–R4, R7, axe, review
      screenshots). `docs/conventions/frontend.md`: the background lives on the shell, never on a card, and Liczenie
      (Counting) stays plain. README: the features line.
      _To understand:_ why a computed `background-image` is the way to test a CSS background in Playwright.
