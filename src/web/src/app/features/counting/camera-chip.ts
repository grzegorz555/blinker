import { Component, ElementRef, input, output, viewChild, type AfterViewInit } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

/**
 * Spec 012, R4: whether the camera sees his face, as a small chip in the top app bar next to "Pauza" (Pause), so the
 * board keeps all its height. It holds the video the camera plays into: tiny and invisible, or a small preview when
 * "Podgląd kamery" (Camera preview) is on. Its text is a status (announced politely when it changes).
 */
@Component({
  selector: 'app-camera-chip',
  imports: [TranslocoPipe],
  template: `
    <span class="chip" role="status" data-testid="camera-status">
      <span class="preview" [class.shown]="preview()" [class.mirrored]="mirrored()">
        <video
          #video
          playsinline
          muted
          [attr.aria-label]="preview() ? ('diagnostics.preview' | transloco) : null"
          [attr.aria-hidden]="preview() ? null : 'true'"
        ></video>
      </span>
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z" />
        <circle cx="12" cy="12" r="3" />
        @if (problem()) {
          <path d="M3 3l18 18" />
        }
      </svg>
      @if (help()) {
        <!-- Spec 012, R4: without permission the status opens the help: how to allow the camera (the author,
             2026-11-29). The name starts with the visible text (SC 2.5.3). -->
        <button
          type="button"
          class="chip-help"
          data-testid="camera-help-open"
          aria-haspopup="dialog"
          [attr.aria-label]="
            (statusKey() | transloco) + ': ' + ('counting.camera.help.open' | transloco)
          "
          (click)="openHelp.emit()"
        >
          {{ statusKey() | transloco }}
          <svg
            aria-hidden="true"
            class="help-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17v.01" />
          </svg>
        </button>
      } @else {
        <span>{{ statusKey() | transloco }}</span>
      }
    </span>
  `,
  styleUrl: './camera-chip.css',
})
export class CameraChip implements AfterViewInit {
  readonly statusKey = input.required<string>();
  /** No face or an error: the icon is crossed out (never color alone). */
  readonly problem = input(false);
  readonly preview = input(false);
  readonly mirrored = input(true);
  /** The camera is blocked: the status becomes a button that opens the help (spec 012, R4). */
  readonly help = input(false);
  readonly openHelp = output();
  /** The video element, once it exists, for the camera to play into. */
  readonly ready = output<HTMLVideoElement>();
  private readonly video = viewChild.required<ElementRef<HTMLVideoElement>>('video');

  ngAfterViewInit(): void {
    this.ready.emit(this.video().nativeElement);
  }
}
