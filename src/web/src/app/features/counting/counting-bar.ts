import { Component, input, output } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { TranslocoPipe } from '@jsverse/transloco';
import { CameraChip } from './camera-chip';

/**
 * The actions of Liczenie (Counting) in the top app bar (spec 007, R2, R4; spec 014, R10): the camera chip, "Kamera"
 * (Camera) and "Pauza" (Pause). Both buttons are toggles with a constant label and the state in aria-pressed. Its own
 * component, so its styles stay out of the counting page budget; the page keeps the state and the logic.
 */
@Component({
  selector: 'app-counting-bar',
  imports: [CameraChip, MatButton, TranslocoPipe],
  templateUrl: './counting-bar.html',
  styleUrl: './counting-bar.css',
})
export class CountingBar {
  /** The camera setting is on: the chip and "Kamera" (Camera) are shown. */
  readonly cameraOn = input.required<boolean>();
  /** The camera is off by hand ("Kamera" (Camera) not pressed). */
  readonly cameraOff = input.required<boolean>();
  readonly statusKey = input.required<string>();
  readonly problem = input(false);
  readonly detail = input<string | null>(null);
  readonly preview = input(false);
  readonly mirrored = input(true);
  readonly paused = input.required<boolean>();
  /** The camera is blocked: the chip status opens the help (camera-help.ts). */
  readonly help = input(false);

  /** The chip's video element is ready for the camera. */
  readonly ready = output<HTMLVideoElement>();
  readonly toggleCamera = output();
  readonly togglePause = output();
  readonly openHelp = output();
}
