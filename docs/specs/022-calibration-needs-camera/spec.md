---
type: Spec
title: "022: Kalibracja (Calibration) waits for the camera"
description: The steps of Kalibracja (Calibration) learn nothing without the camera, so with the camera off, refused or failed, before the steps or in the middle of one, the wizard does not go on - "Dalej" (Next) and "Pomiń ten krok" (Skip this step) are greyed out with a tooltip, "Włącz kamerę" (Turn on the camera) is the main button, nothing is said aloud, and the step starts again when the camera is back.
tags: [calibration, camera, accessibility]
status: stable
generated:
  by: agent:claude-opus-5-5
  at: 2026-12-05
---

# Goal

The author (2026-12-05, on the preview): when the camera is off at the start, or goes off in the middle, there is no
point in going through the calibration steps.

Today (spec 011, spec 014 R11):

- on the "Kamera" (Camera) step "Dalej" (Next) is always there, also after a refusal, an error, or "Wyłącz kamerę"
  (Turn off the camera);
- in a step with the camera off, the step goes on as if nothing happened: its instruction is said aloud, "Dalej"
  (Next) and "Pomiń ten krok" (Skip this step) work, and the status line only says "Kamera wyłączona." (Camera off.).
  The steps record no frames, so the result learns nothing, and the person in front of the camera blinks and turns
  the head for nothing.

# Scope

- `features/calibration/calibration-page.{ts,html,css}` and their spec.
- Two new strings in `en.json` and `pl.json`.
- The camera help dialog of spec 012 R4 (`features/counting/camera-help.ts`) is reused, not changed.
- The README features line.

# Rules

- **R1. The camera is on** when the tracker is `starting` or `running` (`cameraOn()`, as today). It is off when it is
  `idle` (never started, or turned off by hand) or `error` (refused, no camera, a failure).
- **R2. The "Kamera" (Camera) step goes on only with a working camera.** "Dalej" (Next) works only when the tracker
  is `running`; before that it is greyed out as in R3. While it is `starting`, the status line says so ("Włączam
  kamerę i wczytuję model…" (Starting the camera and loading the model…)); when it is off, "Włącz kamerę" (Turn on the
  camera) is the filled main button, in the row of buttons (one button for on and off, R8). In `error` it is not
  there (R5). "Wstecz" (Back) stays.
- **R3. A step waits while the camera is off.** On a calibration step (rest, blink, hand, nod, shake, head right),
  when the camera is off:
  - "Dalej" (Next) and "Pomiń ten krok" (Skip this step) stay in their place, **greyed out** (the author, 2026-12-05:
    greyed out, not hidden, with a tooltip). They use Material's `disabledInteractive`: styled as disabled and
    `aria-disabled="true"`, but they keep the focus and the pointer, so a press does nothing and the tooltip can show.
    "Włącz kamerę" (Turn on the camera) is the filled main button, except in `error` (R5); "Wstecz" (Back) stays;
  - a tooltip on both greyed buttons, on hover and on keyboard focus (`matTooltip`, which also describes the button
    with `aria-describedby`): "Najpierw włącz kamerę." (Turn on the camera first.);
  - a line in the card says why, for a phone, where there is no hover: "Kroki kalibracji potrzebują kamery. Włącz ją,
    żeby przejść dalej." (The calibration steps need the camera. Turn it on to go on.); in `error` only its first
    sentence, because there is nothing to turn on and the status line says why;
  - nothing is said aloud, and the step records nothing (its recording is already cleared, spec 014 R11);
  - finished steps keep their recordings, as today.
- **R4. Back on, the step starts again.** "Włącz kamerę" (Turn on the camera) on a step starts the camera, and the
  step records from its start and says its instruction again (spec 014 R6, as today). "Dalej" (Next) and "Pomiń ten
  krok" (Skip this step) work again, without the tooltip, as soon as the camera is `starting` or `running`.
- **R5. No camera button in error; a refused camera says what to do.** In `error` there is no "Włącz kamerę" (Turn
  on the camera): a retry fails at once with the same error, so on the preview it only flickered (the author,
  2026-12-06: no button in error). When the browser blocks the camera (`error() === 'denied'`), "Jak zezwolić na
  kamerę" (How to allow the camera) is the filled main button; it opens the camera help dialog of spec 012 R4 with the
  steps for this platform, and its "Spróbuj ponownie" (Try again) starts the camera. Allowed in the browser settings
  while the page is open (the permission becomes `granted`), the camera starts by itself, as in Liczenie (Counting).
  Other errors keep their text in the status line; "Wstecz" (Back) and then "Dalej" (Next) into the camera step start
  the camera again.
- **R6. "Wstecz" (Back) with the camera off** goes back as today; it says nothing aloud while the camera is off. The
  intro step does not need the camera. The result step is reached only from the last step, so with the camera on.
- **R7. A return from the background is not "off".** Spec 014 releases the camera while the page is hidden and starts
  it again on return; it is `starting` then, so a step does not flash the waiting state of R3.
- **R8. The focus is never lost.** When "Wyłącz kamerę" (Turn off the camera) becomes "Włącz kamerę" (Turn on the
  camera) and back, the focus stays on that button. "Dalej" (Next) and "Pomiń ten krok" (Skip this step) never go
  away, so when the camera fails while the focus is on one of them, the focus stays there. When an error takes the
  camera button away while it has the focus, the focus goes to "Jak zezwolić na kamerę" (How to allow the camera), or
  to the step heading for another error (SC 2.4.3).
- **R9. Nothing else moves.** Liczenie (Counting) and Diagnostyka (Diagnostics), their camera buttons and the
  signals do not change. A face out of view with the camera on is not "off": the step goes on, with "Nie widzę
  twarzy" (I cannot see a face) as today.

# UI and accessibility notes

- The line of R3 is plain text in the card; the change is announced by the status line, which is already
  `role="status"` and says "Kamera wyłączona." (Camera off.) (SC 4.1.3). The line is not a second live region.
- Greyed out, not natively `disabled`: a natively disabled button cannot be focused and gets no pointer events, so
  its tooltip would never show and a keyboard user would not learn why. `disabledInteractive` keeps both, and
  `aria-disabled` tells a screen reader the button is unavailable. The tooltip text is short and repeats what the
  line says; the line stays, because a tooltip does not show on touch (SC 1.4.13: the tooltip can be dismissed with
  Escape, stays while hovered, and does not cover the line).
- The greyed buttons keep the contrast of Material's disabled style; WCAG does not require contrast for an inactive
  control (SC 1.4.3 and 1.4.11 exempt it), and the line in the card carries the information.
- Touch targets and the button order stay as on the other steps: the main action last, as today.

# Security and privacy notes

No change: nothing new is stored or sent. The camera starts only on a press of a button (spec 014 R13).

# Acceptance criteria

- [x] On the "Kamera" (Camera) step, after a refusal or "Wyłącz kamerę" (Turn off the camera), "Dalej" (Next) is
      greyed out and a press does nothing; "Włącz kamerę" (Turn on the camera) is the main button. With the camera
      running, "Dalej" (Next) works.
- [x] In the blink step, "Wyłącz kamerę" (Turn off the camera) greys out "Dalej" (Next) and "Pomiń ten krok" (Skip
      this step), shows the line of R3, and nothing is said aloud; the focus is on "Włącz kamerę" (Turn on the camera).
- [x] Hovering or tabbing to a greyed button shows "Najpierw włącz kamerę." (Turn on the camera first.).
- [x] "Włącz kamerę" (Turn on the camera) makes "Dalej" (Next) and "Pomiń ten krok" (Skip this step) work again, and
      the step's instruction is said again.
- [x] With the camera blocked there is no "Włącz kamerę" (Turn on the camera); "Jak zezwolić na kamerę" (How to allow
      the camera) opens the camera help, and allowing the camera in the browser starts it.
- [x] Hiding and showing the page in a step does not show the waiting state.
- [x] axe passes on the waiting state; `npm run verify` passes.

# Test plan

Unit (Vitest), `calibration-page.spec.ts`, with the fake tracker:

- R2: on the camera step, "Dalej" (Next) has `aria-disabled="true"` for `idle`, `error` and `starting`, and a click
  does not move on; for `running` it works.
- R3: on a step, `idle` and `error` make "Dalej" (Next) and "Pomiń ten krok" (Skip this step) `aria-disabled`, still
  focusable, with the tooltip text, and a click does nothing; they show the line, and `idle` the main "Włącz kamerę"
  (Turn on the camera), `error` no camera button; `starting` and `running` do not.
- R4: "Włącz kamerę" (Turn on the camera) on a step clears its recording and says its instruction once.
- R5: a refused camera shows "Jak zezwolić na kamerę" (How to allow the camera), which opens the camera help; another
  error does not show it; neither has a camera button; the permission becoming `granted` starts the camera.
- R6: "Wstecz" (Back) into a step with the camera off says nothing.
- R8: after "Wyłącz kamerę" (Turn off the camera), the focus is on "Włącz kamerę" (Turn on the camera), and back; an
  error while the camera button has the focus moves it to the help (refused) or the heading (another error).

E2E (Playwright + axe), the next e2e pass, `e2e/calibration.e2e.ts`: with the camera permission not granted, the
camera step has "Dalej" (Next) greyed out with its tooltip on hover, and axe passes; in Chromium with the fake camera,
turning it off in a step greys out "Dalej" (Next) and turning it on makes it work again.

# Out of scope

- Waiting for a face in view before a step goes on (the face is often out of view for a moment; to decide after the
  first session).
- Changes to the camera help dialog itself.

# References

- WCAG 2.2, Understanding SC 2.4.3 Focus Order: https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html
- WCAG 2.2, Understanding SC 4.1.3 Status Messages:
  https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html
- WCAG 2.2, Understanding SC 1.4.13 Content on Hover or Focus:
  https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html
- Angular Material, `disabledInteractive` on a button ("it can prevent users from finding out why the button is
  disabled (e.g. via tooltip)"): https://material.angular.dev/components/button/api
- Angular Material tooltip: https://material.angular.dev/components/tooltip/overview
- WCAG 2.2, Understanding SC 3.3.2 Labels or Instructions (say what is needed to go on):
  https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html
- Spec 014 (the camera button, R6 and R11) and spec 012 R4 (the camera help).
