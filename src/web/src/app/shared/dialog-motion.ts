/**
 * One motion for every dialog (the author, 2026-11-29: the dialog vanished instead of fading out). On close Material
 * removes the whole overlay when the exit animation ends, so the backdrop fade (styles.css) must end by then too;
 * before, the backdrop faded for 400 ms and was cut off at 75 ms. Material skips both under prefers-reduced-motion.
 * https://material.angular.dev/components/dialog/api, https://m3.material.io/styles/motion/easing-and-duration
 */
export const DIALOG_MOTION = {
  enterAnimationDuration: 200,
  exitAnimationDuration: 150,
} as const;
