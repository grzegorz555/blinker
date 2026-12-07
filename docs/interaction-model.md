---
type: Interaction Model
title: Signals, input modes and actions
description: Which face signals Blinker recognizes, the two input modes (scanning and counting) and the default mapping of signals to actions.
tags: [product, interaction, signals]
status: stable
generated:
  by: agent:claude-opus-5-5
  at: 2026-11-10
---

# Signals
Every signal has a **calibrated threshold**, so it is recognized only when it is clearly deliberate.
Blendshape names come from MediaPipe Face Landmarker (https://ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker).

| Signal | How it is detected | Status |
|---|---|---|
| `BLINK` (strong) | both `eyeBlinkLeft/Right` above the threshold, and either **strong** (his strong-blink cue past his calibrated level at some moment of the closure: the lids squeezed `eyeSquint*`, the cheeks raised `cheekSquint*` or the brows pulled down `browDown*`, whichever tells his strong blink from his ordinary one best) or long (at least ~0.6 s, calibrated). When the camera cannot tell them apart, the strong blink is off and only long blinks count. His deliberate blink is strong rather than long (the author, 2026-11-15); an ordinary blink (short, lids not squeezed) is **ignored as involuntary**. | confirmed; the squeeze level to measure with him |
| `VERY_LONG_CLOSE` | eyes closed for at least ~3 s | to confirm with him |
| `HEAD_NOD` | head pitch down and back up within a time window (facial transformation matrix) | **confirmed: he uses it today to confirm ("yes")** |
| `HEAD_LEFT` / `HEAD_RIGHT` | head yaw past the threshold, then back to neutral; both sides are his hands (`LOOK_AT_HAND`), so neither is a signal of its own (spec 015; the right since spec 023) | taken by the hands |
| `HEAD_SHAKE` | yaw left-right-left | **confirmed: he uses it today for "no"** |
| `LOOK_AT_HAND` | a quick turn of the head to his left and straight back, a little down (his glance at his left hand; detected as `HAND`, spec 015), or to his right (his right hand, spec 023); no hold, and the eyes are not used | **confirmed: he glances at either hand, it means "5" (counting only; the right hand: the author, 2026-12-07)** |
| `GAZE_UP` | `eyeLookUp*` held | possible |

**How Blinker detects them (spec 011, `core/signals/detector.ts`):** a pure function over the camera frames, with
hysteresis (a signal starts at its threshold and ends below 80 % of it) and a quiet time of 400 ms after each signal;
without a face every half-done signal is dropped.
- `BLINK`: both eyes closed, strong or for at least 600 ms, at most 2500 ms, sent when they open. A closure that starts
  while the head is turned past the hand amplitude to his left, or that is still going on when the hand is sent, is
  `atHand`, not a blink (spec 015, R5).
- `LOOK_AT_HAND` → `HAND` (spec 015, R1–R3; spec 023, R6–R7): the yaw goes past the learnt amplitude of one of his
  hands (left or right, each its own) and comes back to within half of it, at most the window after passing it (default
  1500 ms). There is no hold: a turn held longer
  than the window is not a hand (he is looking at something or someone). The pitch does not decide. The hand is sent
  after a 300 ms settle: a turn past the shake amplitude to the other side within the settle makes it a shake, and a sent hand
  clears the shake sides. A nod during which the yaw passed half the hand amplitude is not a nod (his glance tilts the
  head down). The eye rule (`eyeLookDown*`, the 400 ms hold) is gone.
- `HEAD_NOD` → `NOD` (spec 023, R1–R2): pitch away from his neutral by the amplitude (12°), and back to half of the
  nod's peak within the window (1.2 s), so a head that rests a little lower after the nod still nods. Calibration learns
  the direction, the amplitude, and the window (1.5 × his longest nod, 1.2–3 s).
- `HEAD_SHAKE` → `SHAKE` (spec 023, R3–R4): yaw past the amplitude (10°) to one side and then the other within 1.5 s.
  Calibration learns the amplitude as half the median peak of his swings, so one wide turn does not set it.
- `HEAD_RIGHT` is not a signal any more (spec 023, R7): a turn to his right is his right hand. A long look aside is
  nothing (it is past the hand window).
- Kalibracja (Calibration) learns each hand in its own step (spec 015, R8; spec 023, R8): the signed yaw peak gives the
  amplitude (half of it) and the side; the pitch past the amplitude gives the tilt of the left one. Nothing is learnt
  under 6°, and a left hand on the side of a known right hand is refused.
- The head-movement report (spec 015, R9; spec 023, R13) lists each head movement once it has been back for 300 ms,
  with its length, the signed peak yaw and pitch, the signal sent and a verdict: `hand`, `nod`, `shake`, `tooSoon` (one
  of them inside the quiet time), `slow` (a hand turn past the window), `nodSlow`, `nodTurned` (a nod with the head
  turned to a hand), `shakeOneSide` (past the shake amplitude on one side only) or `small`. A movement starts at 6°, or
  at his nod or shake amplitude if smaller. Diagnostyka (Diagnostics) and the calibration steps show it.

**From the camera to Liczenie (Counting) (spec 012):** with "Sterowanie kamerą w Liczeniu" (Camera control in
Counting) on, each detected signal goes to the counting machine exactly like a button press, and a short tone confirms
it (a high blip for +1, a lower one for +5, rising for yes, falling for no, a long one for finish), so he hears that
Blinker counted it. When the column is taken, a soft rising chime (C-E-G) tells him he can give the row (spec 012, R7;
"Dźwięk: teraz wiersz" (Sound: now the row), on by default). The top bar says whether the camera sees his face ("Brak twarzy" (No face) after 1.5 s). A
caregiver holding the phone towards him chooses the rear camera.

Kalibracja (Calibration) learns his thresholds (`core/signals/fit.ts`): halfway between his value at rest and the
median of his deliberate movements, clamped to safe ranges; a step without a clear movement keeps the old value. The
numbers in brackets are the defaults until he is calibrated; the first session with him (stage 6) checks them.
| `SWITCH` | Space key, on-screen button or Bluetooth switch | always available (caregiver, tests, accessibility) |

# Input modes
The board is the same in both modes. The mode decides **how a column or a row number is chosen**.

**Decided by the author on 2026-11-11:**
- **Counting (mode B) is the default mode**, because it is how he communicates today.
- **The proof of concept (PoC) is counting only:** `LONG_BLINK` (+1), `LOOK_AT_HAND` (+5), and `HEAD_NOD` / `HEAD_SHAKE` to confirm or reject each number. Scanning (mode A) is built and tested **after** the PoC.

## Mode A: scanning (after the PoC)
The app highlights the columns one by one at a configurable pace (optionally with an audio cue).
`LONG_BLINK` selects the highlighted column. The app then scans the rows inside that column, and `LONG_BLINK` selects the cell.

## Mode B: counting (default, and the PoC; how he works today; confirmed by the author on 2026-11-11)
This mode copies the way a caregiver works with him today: he gives a **number**, the caregiver says it aloud, and he
confirms it with a nod or rejects it by shaking his head. Blinker takes the caregiver's role.

1. **Column first, then row.** The column numbers (1–7) are printed above the paper board and the row numbers (1–5) on its left.
2. While he gives a number:
   - each `LONG_BLINK` adds **1**;
   - `LOOK_AT_HAND` adds **5**, so he doesn't have to blink five times (7 = hand + 2 blinks). He turns his **head to his left hand, a little down, and straight back** (author, 2026-11-17), or to his right hand (author, 2026-12-07, spec 023); calibration learns each side.
3. When no signal comes for a short while (configurable), **the pause takes the number** (spec 009, the default): the
   column is fixed and he gives the row the same way; the pause after the row adds the letter, and Blinker **says only
   the letter** ("K"). Blinking again is the next letter; a shake right after it undoes it, so he gives it again.
4. With "Potwierdzaj kolumnę i wiersz skinieniem" (Confirm the column and the row with a nod) on, Blinker asks instead,
   on screen (and aloud with "Mów pytania i komunikaty" (Say the questions and notices) on): "Column 4?":
   - `HEAD_NOD` = yes: the column is fixed, and he gives the row number the same way ("Row 2?");
   - `HEAD_SHAKE` = no: the number is discarded and he gives it again.
5. After the row, Blinker says the letter ("K") and appends it to the text. Undo is still one signal away.

`LOOK_AT_HAND` = 5 is used **only in counting**. In scanning it means nothing (decided on 2026-11-11), so a glance at
his hand can never make the scan jump.

**How he gives numbers (author, 2026-11-12):** he gives a number by **blinking**, and today **the caregiver
confirms it** (says it aloud and waits for his answer). In Blinker the confirmation should be done **with his head**
(`HEAD_NOD` / `HEAD_SHAKE`, steps 3–4 above), so no caregiver is needed.

**He listens, he does not read (author, 2026-11-14):** he knows the digits and which letter is under each column and
row, and he **puts words together by ear**, not by reading. The screen shows the sentence in big letters for the
people around him, and the prompts small (spec 008). **The voice says only the chosen letter, and the whole sentence
when he asks for it** (author, 2026-11-14, spec 009): questions and notices are shown and announced to screen
readers, and said aloud only with "Mów pytania i komunikaty" (Say the questions and notices) on.

**Shortcuts by head (spec 008):**
- **space** = a nod without a number while Blinker waits for a column;
- **undo** = a shake while Blinker waits for a column (right after a letter: the letter starts over; it also brings
  back a cleared sentence);
- **read aloud** = a second nod after a space (the sentence is done), then a nod on "Przeczytać na głos?" (Read it
  aloud?) (spec 023, R10; head right is his right hand now);
- **new sentence** = a nod on "Nowe zdanie?" (New sentence?), which Blinker asks when a reading ends; a shake keeps
  the sentence, a blink or a hand goes on with it.

**Still open:**
- The pace and the pauses between signals, and what happens after a miscount: tuned during the trial (stage 6).
- How long the pause before "Column 4?" should be: we tune it during the trial with him (stage 6).
- Whether the pause alone (spec 009, the default) or the nod per number suits him better: the setting is there, the
  trial (stage 6) decides.

# Default actions (all remappable in settings)

| Signal | While scanning or counting | In a yes/no question |
|---|---|---|
| `LONG_BLINK` | select (scanning) / +1 (counting) | — |
| `LOOK_AT_HAND` | +5 (counting only; ignored in scanning) | — |
| `HEAD_NOD` | confirm the number Blinker asked about (with the nod confirmation on); **without a number, while Blinker waits for a column: a space** (the end of a word; author, 2026-11-13); **after a space: ask "Read it aloud?"** (spec 023) | **yes** |
| `HEAD_SHAKE` | **no / back one step (−1)**: in counting, discard the number (being given or asked about), so he counts it again from 1; otherwise from rows back to columns, and at columns delete the last character (a turn to either side alone is a hand, not a "no") | **no** |
| `VERY_LONG_CLOSE` | pause or resume input (rest mode) | — |

The board can also contain **action cells** (space, delete, read aloud, clear). That way he can do everything
with `LONG_BLINK` alone on a day when head movements are not reliable.

# Safety rules
- The sentence is never read aloud or cleared without a yes/no confirmation; a chosen letter is said at once and
  undone by one shake.
- Undo is always one signal away.
- The current state ("scanning columns", "column 3: rows", "paused") is always visible and can be heard.
