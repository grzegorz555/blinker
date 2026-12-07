---
type: Spec
title: "023: Yes and no that he can give, and a hand on both sides"
description: His nod and shake were never detected (diagnostics, 2026-12-07) - the nod ends relative to its own peak and has a learnt window, the shake is learnt from its swings, not one big turn; Diagnostyka (Diagnostics) says why a nod or a shake did not count. A turn to his right is his right hand (+5), like the left; reading aloud is a second nod after a space, then a nod on "Przeczytać na głos?" (Read it aloud?).
tags: [signals, calibration, counting, diagnostics]
status: stable
generated:
  by: agent:claude-opus-5-5
  at: 2026-12-07
---

# Goal

The author (2026-12-07), after a session with a calibrated profile: his "tak" (yes) and "nie" (no) are not very clear
movements, and in the session **not one NOD or SHAKE was detected**: the only signals were two RIGHT. When he miscounts
he shakes his head at once, which should discard the number so he counts it again from 1. "Przeczytać na głos?" (Read
it aloud?) came too quickly. And **a turn to his right is his right hand: +5, like the left** (the author, 2026-12-07).

What the diagnostics show (profile: nod 4.2° down in 1.2 s, shake 19.6° in 1.5 s, hand 25° to his left, head right
29.9°):
- **Shake:** each side must pass 19.6° from neutral. His head movements in use peak at 9–14° to each side. The
  calibration took the 95th percentile of the whole shake recording, so one wide turn set the threshold at twice his
  real "no".
- **Nod:** a nod starts at 4.2° (fine for his small nod) but ends only when the pitch is back within 2.1° of neutral.
  After a nod his head rests a few degrees lower, so it never ends. Some of his nods also take longer than 1.2 s (one
  movement with pitch −14.2° took 2.5 s).
- **Head right:** both RIGHT were the head turned to his right for a long time (−43° for 3.8 s, he was looking at
  someone). Head right has no upper limit on how long it is held.
- **The head-movement report** gives verdicts for the hand only (`small`, `otherSide`), so it cannot say why a nod or
  a shake did not count.

The counting machine already does what he expects from a shake while counting (spec 006): the number is discarded and
the next blink is 1 again. That only needs the shake to be detected. It does not change.

# Scope

- `core/signals/detector.ts`, `fit.ts`, `profile.ts` and their specs.
- `core/counting/counting.ts` and its spec (the second nod).
- `features/calibration/calibration-page.*` (the right-hand step instead of the head-right step).
- `features/diagnostics/diagnostics-page.*` (the nod and shake verdicts).
- Strings in `en.json` and `pl.json`; `docs/interaction-model.md`, `docs/user-guide.md` (and their `.local.md`
  copies), README.

# Rules

## Yes: the nod
- **R1. A nod ends relative to its own peak.** A nod starts when the pitch moves away from neutral in his direction by
  the amplitude (as today). It ends when the pitch has come back from its peak by at least half of the way from
  neutral to the peak, so a head that settles a little lower than before still ends the nod. NOD is sent if it ended
  within the window and the yaw did not pass half the hand amplitude (spec 015, R3, as today).
- **R2. The nod window is learnt.** Kalibracja (Calibration) measures how long each of his nods in the nod step takes
  (from leaving neutral by the amplitude to coming back by R1). The window is 1.5 × the longest of them, clamped to
  1200–3000 ms. Without a measured nod the window stays as it was.

## No: the shake
- **R3. The shake amplitude is learnt from his swings.** In the shake step, Kalibracja (Calibration) finds each swing
  of the yaw (from one turning point to the next) and takes the median of the peaks to each side of neutral. The shake
  amplitude is half of that median, clamped as today. One wide turn no longer sets it.
- **R4. A shake is a swing from one side to the other.** A shake is sent when, within the window, the yaw has a peak on
  one side of neutral and then a peak on the other side, each at least the shake amplitude from neutral. This is today's
  rule, and with the amplitude of R3 it fits his real "no". A head that rests a little to one side still has to cross
  to the other side, so a glance at a hand and back is not a shake (spec 015, R2, as today).
- **R5. A shake while counting discards the number** (no change, spec 006): "Nie 3" (No 3), and the next blink counts
  from 1.

## A hand on both sides
- **R6. A turn to his right is his right hand: +5.** HAND is sent for a quick turn to either side and back, each side
  with its own learnt amplitude, inside the hand window (spec 015, R1–R2, now on both sides). A turn held longer than
  the window is not a hand (he is looking at something or someone), so a long look aside never counts.
- **R7. The face no longer sends RIGHT.** The detector has no head right. A shake is still told apart from a hand by
  the settle of spec 015 R2: after either hand side comes back, the other side past the shake amplitude within 300 ms
  makes it a shake.
- **R8. Kalibracja (Calibration) learns the right hand.** The "Głowa w prawo" (Head right) step becomes "Prawa ręka"
  (Right hand): "Spójrz na prawą rękę i wróć" (Glance at your right hand and come back), learnt like the left hand from
  the signed peak of the yaw. The left-hand step and the right-hand step must be on opposite sides: a right-hand step on
  the side of a learnt left hand is refused: the left-hand step on the side of a known right hand learns nothing, as head right refused the hand before. The step checks itself with "Wykryto
  n z k" (Detected n of k), as today.
- **R9. A stored profile keeps working.** The profile keeps `version: 1`. The `right` block now means his right hand
  (amplitude and side, with an optional `windowMs`; a missing one is the default 1500 ms). Its old `holdMs` is read and
  ignored. A stored head right already lies on his right side, so it works as the right hand at once, with its old
  amplitude, until he is calibrated again.

## Reading aloud: a second nod
- **R10. A second nod after a space asks to read.** While Blinker waits for a column, a nod without a number adds a
  space (as today). A nod when the sentence already ends with a space asks "Przeczytać na głos?" (Read it aloud?), and
  only a nod on that question reads it (as today). So: "tak" ends the word, a second "tak" ends the sentence, and a third
  "tak" reads it. A shake on the question goes back to writing (as today).
- **R11. Nothing to read says so.** A second nod with an empty sentence says "Nie ma nic do przeczytania" (Nothing to
  read) (`counting.nothingToSpeak`), as the read button does.
- **R12. The other ways to read stay.** The "Przeczytaj" (Read aloud) button, the board's read cell and the `r` key
  still ask or read as today. The `r` key and the "Głowa w prawo" (Head right) button of the signal panel stay for a
  switch or a caregiver.

## Diagnostyka (Diagnostics)
- **R13. A head movement says what it was.** The head-movement report (spec 015, R9) also says why a nod or a shake
  did or did not count, with new verdicts: `nod`, `nodSlow` (back after the window), `nodTurned` (the yaw passed half
  the hand), `shake`, `shakeOneSide` (only one side passed the amplitude), and `tooSoon` for any signal inside the
  quiet time. A movement that was neither is still `small` or `slow`; `otherSide` is gone, since both sides are hands.
  A movement is over once the head has been back for 300 ms, so a shake that crosses neutral in one frame is one
  movement. It starts at 6°, or at his nod or shake amplitude if that is smaller, so his small nod is reported. The
  copied text keeps its column layout, with these verdicts.

# UI and accessibility notes

- No new controls. The calibration step changes its title and instruction; the diagnostics table gets new verdict
  words. Both are plain text, already in a table or a `role="status"` line (SC 1.3.1, SC 4.1.3).
- The user guide says how to read aloud now: "tak" (yes) twice, then "tak" (yes) on the question.

# Risks

- Smaller shake thresholds bring the shake nearer to the hand. R4 keeps the rule that both sides must pass the
  amplitude, and the calibration steps check themselves ("Wykryto n z k" (Detected n of k)). The trial (stage 6)
  tunes it with him.
- A second nod after a space can ask to read when he wanted to add a second space. A double space has no use, and the
  question still needs a nod, so nothing is read by mistake.

# e2e paths (for the next e2e pass)

- Liczenie (Counting) with the keys: `n` after a letter adds a space; a second `n` asks "Przeczytać na głos?" (Read it
  aloud?); a third `n` reads.
- Kalibracja (Calibration): the "Prawa ręka" (Right hand) step is shown instead of "Głowa w prawo" (Head right).

# References

- MediaPipe Face Landmarker, the facial transformation matrix: https://ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker
- Spec 011 (the detector and the calibration), spec 015 (the hand by a head turn), spec 006 (the counting machine).
- WCAG 2.2, SC 1.3.1 Info and Relationships, SC 4.1.3 Status Messages: https://www.w3.org/TR/WCAG22/
