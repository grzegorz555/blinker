---
type: Learning
title: A dialog's backdrop must finish fading within the dialog's exit animation
description: MatDialog removes the overlay when its own exit animation ends; the CDK backdrop fades for 400 ms, so it was cut off half-way and the dialog seemed to vanish.
tags: [ui, motion, angular-material]
status: stable
generated:
  by: agent:claude-opus-5-5
  at: 2026-11-29
---

# Context
The author saw the confirm dialog "vanish" instead of fading out. Sampling every frame showed the dialog fading for
75 ms (Material's default exit), then the whole overlay removed while the backdrop was still at about 60 % opacity:
the CDK backdrop transition is 400 ms.

# Lesson
`MatDialogRef.close()` starts the backdrop fade (`detachBackdrop`) and the dialog's exit animation together, then
disposes the overlay when the exit animation ends (https://material.angular.dev/components/dialog/api). Any fade
longer than the exit animation is cut off.

# How to apply
- Open every dialog with `DIALOG_MOTION` (`shared/dialog-motion.ts`: enter 200 ms, exit 150 ms).
- `styles.css` sets the backdrop transition to 150 ms (two classes, because the CDK adds its 400 ms rule later) and
  turns it off under `prefers-reduced-motion`; Material already skips the dialog animation there.
- `e2e/dialog-motion.e2e.ts` samples the frames: in the last frame with the overlay, the backdrop is ≤ 0.1.
