---
type: Task List
title: "020: Large screens - tasks"
description: Three tasks - the shared page rule with columns for Ustawienia (Settings), Zdania (Sentences) and Tablice (Boards); the grid of Diagnostyka (Diagnostics); the two-pane step of Kalibracja (Calibration) with the docs.
tags: [layout, frontend, accessibility]
status: stable
generated:
  by: agent:claude-opus-5-5
  at: 2026-12-01
---

Branch: `feat/020-large-screens`. The author approved the spec on 2026-12-01. Gates: `npm run verify -- --lighthouse`. The e2e path is
`e2e/large-screens.e2e.ts` (written in the e2e pass of 2026-12-05). Check every task by hand at 1280×800 (unchanged) and 1920×1080.

- [x] **T1 [sonnet]: The shared page rule and the columns.** The class `page` in `src/styles.css`: the host's `display`, the gap and
      `max-width: 40rem` below 1600 px, `columns: 28rem 3` with `break-inside: avoid` on the cards and `column-span: all` on the page
      messages from 1600 px (R1–R4). Ustawienia (Settings), Zdania (Sentences) and Tablice (Boards) put `page` on
      their host and drop these from their own `:host` (R2). The rule in `docs/conventions/frontend.md` (a check at 1920 px next
      to 360–1280). Tests: the three page specs (the host class).
      _To understand:_ CSS multi-column layout versus a grid, and why the DOM order decides the reading and Tab order.
- [x] **T2 [sonnet]: Diagnostyka (Diagnostics) in a grid.** No class `page`: the host keeps its own grid and `max-width`;
      from 1600 px a grid with the camera bar across and Kamera (Camera) beside Odczyty (Readings), each at most 40rem; the
      bar stays sticky (R5). Tests: the page spec (the bar before the cards in the DOM).
      _To understand:_ what a sticky element sticks to (its scroll container and its containing block).
- [x] **T3 [sonnet]: Kalibracja (Calibration), the preview beside the step, and the README.** From 1600 px the step
      card is two panes: the text and buttons on the left, the preview on the right up to 40rem, at the top; the
      intro and result steps unchanged (R6); the page's own `max-width` grows to 82rem only from 1600 px. README: the features line about large screens. Tests: the calibration
      spec (the preview in the card, after the text, hidden on the intro and the result).
      _To understand:_ placing an item in a grid area without changing its place in the DOM.
