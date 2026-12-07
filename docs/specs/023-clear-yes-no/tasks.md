---
type: Task List
title: "023: Yes and no that he can give, and a hand on both sides - tasks"
description: Four tasks - the nod and shake in the detector and the calibration, the right hand instead of head right, the second nod that asks to read, and the diagnostics verdicts with the docs.
tags: [signals, calibration, counting, diagnostics]
status: approved
generated:
  by: agent:claude-opus-5-5
  at: 2026-12-07
---

Branch: `feat/023-clear-yes-no`, after the author approves the spec. Gates: `npm run verify`. The e2e checks go to
`e2e/counting.e2e.ts` and `e2e/calibration.e2e.ts` in the next e2e pass.

- [ ] **T1 [opus]: Yes and no in the detector and the calibration.** `detector.ts`: the nod keeps its peak and ends
      when the pitch has come back by half of it (R1). `fit.ts`: the nod window from his nods (R2); the shake amplitude
      from the median of his swing peaks (R3). Tests: a recording built from the numbers of the 2026-12-07 diagnostics
      (nods that settle 3° lower, a 2-second nod, shakes of ±11° with one 40° turn in the shake step) gives NOD and
      SHAKE; a glance at the hand is still not a shake (R4).
      _To understand:_ an absolute threshold against a threshold relative to the movement's own peak.
- [ ] **T2 [opus]: A hand on both sides.** `profile.ts`: `right` is the right hand, an optional `windowMs`, the old
      `holdMs` ignored (R9). `detector.ts`: HAND on either side with its own amplitude and the window, no RIGHT, the
      settle of spec 015 R2 for both sides (R6, R7). `fit.ts` and `calibration-page`: the "Prawa ręka" (Right hand) step,
      the opposite-side rule (R8); new strings in en and pl. Tests: a turn to his right and back is HAND; a long look to
      the right is nothing; a shake is not a hand on either side; a stored profile with `holdMs` still validates (R9).
      _To understand:_ keeping a stored format working when the meaning of a field changes.
- [ ] **T3 [sonnet]: A second nod asks to read.** `counting.ts`: in `column.waiting` and `column.rejected`, a nod on a
      sentence ending with a space goes to `speak.asking` (R10); an empty sentence says `counting.nothingToSpeak` (R11).
      The `r` key and the signal panel button stay (R12). Tests: the table rows for both states; three nods after a
      letter read the sentence.
      _To understand:_ why the transition table makes this a two-line change.
- [ ] **T4 [sonnet]: Diagnostyka (Diagnostics) and the docs.** `detector.ts`: the nod and shake verdicts in the head
      report (R13); `diagnostics-page` and the copied text show them; strings in en and pl. `docs/interaction-model.md`
      (the signal table, the shortcuts, the default actions), `docs/user-guide.md`, their `.local.md` copies, README.
      Tests: each new verdict from a recording.
      _To understand:_ a report that explains a "no" is what lets us tune him without a camera at hand.
