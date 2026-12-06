---
type: Task List
title: "022: Kalibracja (Calibration) waits for the camera - tasks"
description: Two tasks - the waiting state on the camera step and the calibration steps, with the focus kept; the camera help for a refused camera, the strings and the README.
tags: [calibration, camera, accessibility]
status: stable
generated:
  by: agent:claude-opus-5-5
  at: 2026-12-05
---

Branch: `feat/022-calibration-needs-camera`, after the author approves the spec. Gates: `npm run verify`. The e2e
checks go to `e2e/calibration.e2e.ts` in the next e2e pass.

- [x] **T1 [sonnet]: The wizard waits for the camera.** `calibration-page`: a `waiting` computed (a calibration step
      and the camera off), and on the camera step "Dalej" (Next) only when `running` (R2, R3). In the template: "Dalej" (Next) and "Pomiń ten krok" (Skip this step) greyed out while waiting
      (`disabledInteractive` with `[disabled]`, the click guarded in the handler) with `matTooltip` "Najpierw włącz
      kamerę." (Turn on the camera first.), "Włącz kamerę" (Turn on the camera) as the
      filled main button, the line of R3. `go()` says a step's instruction only with the camera on (R6). The focus kept
      on the camera button when it flips (R8). New keys
      `calibration.needsCamera` and `calibration.needsCameraShort` in en and pl. Tests: R2, R3, R4, R6, R8 in the page spec.
      _To understand:_ native `disabled` versus `aria-disabled`, and why a tooltip needs a focusable host.
- [x] **T2 [sonnet]: A refused camera says what to do; docs.** "Jak zezwolić na kamerę" (How to allow the camera)
      when the browser blocks the camera, opening `CameraHelp` with the platform and the permission, as Liczenie
      (Counting) does (R5); new key `calibration.howToAllow`. README: the features line. Tests: R5 in the page spec.
      _To understand:_ reusing a dialog component from another feature without moving it.
