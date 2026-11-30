// Spec 012, R4: how to allow the camera when the browser blocks it (the author, 2026-11-29: "Bez zgody" (No
// permission) should say what to do). The steps depend on the platform; when the browser would simply ask again
// ("prompt"), one line and "Spróbuj ponownie" (Try again) are enough. When it cannot ask again ("denied", or a retry
// that failed), a retry would change nothing (the author, 2026-11-30): only the steps, the reload hint and "Zamknij"
// (Close).
import { Component, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogTitle,
} from '@angular/material/dialog';
import { TranslocoPipe } from '@jsverse/transloco';
import type { CameraPermission, HelpPlatform } from '../../core/vision/camera-permission';

export interface CameraHelpData {
  readonly platform: HelpPlatform;
  readonly permission: CameraPermission;
  /** "Spróbuj ponownie" (Try again) has just failed: the browser still blocks the camera, so the steps show. */
  readonly stillBlocked?: boolean;
}

/** The id of the line that says the camera is still blocked; the dialog is described by it (the opener sets it). */
export const STILL_BLOCKED_ID = 'camera-help-still-blocked';

/** The dialog closes with this when the person asks to try the camera again. */
export const RETRY = 'retry';

/** Three steps per platform: `counting.camera.help.<platform>.<1..3>`. */
export const HELP_STEPS = [1, 2, 3] as const;

@Component({
  selector: 'app-camera-help',
  imports: [
    MatButton,
    MatDialogActions,
    MatDialogClose,
    MatDialogContent,
    MatDialogTitle,
    TranslocoPipe,
  ],
  template: `
    <h2 mat-dialog-title>{{ 'counting.camera.help.title' | transloco }}</h2>
    <mat-dialog-content tabindex="0" [attr.aria-label]="'counting.camera.help.title' | transloco">
      @if (data.stillBlocked) {
        <p class="still-blocked" [id]="stillBlockedId" data-testid="camera-help-still-blocked">
          {{ 'counting.camera.help.stillBlocked' | transloco }}
        </p>
      }
      <p>{{ 'counting.camera.help.intro' | transloco }}</p>
      @if (data.permission === 'prompt' && !data.stillBlocked) {
        <p data-testid="camera-help-prompt">{{ 'counting.camera.help.prompt' | transloco }}</p>
      } @else {
        <ol data-testid="camera-help-steps">
          @for (step of steps; track step) {
            <li>{{ 'counting.camera.help.' + data.platform + '.' + step | transloco }}</li>
          }
        </ol>
        <p data-testid="camera-help-reload">{{ 'counting.camera.help.reload' | transloco }}</p>
        <p>{{ 'counting.camera.help.system.' + data.platform | transloco }}</p>
      }
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      @if (canRetry) {
        <button matButton type="button" mat-dialog-close>
          {{ 'counting.camera.help.close' | transloco }}
        </button>
        <button matButton="filled" type="button" [mat-dialog-close]="retry" cdkFocusInitial>
          {{ 'counting.camera.help.retry' | transloco }}
        </button>
      } @else {
        <button matButton="filled" type="button" mat-dialog-close cdkFocusInitial>
          {{ 'counting.camera.help.close' | transloco }}
        </button>
      }
    </mat-dialog-actions>
  `,
  styles: `
    p {
      margin: 0 0 0.5rem;
    }
    .still-blocked {
      font-weight: 600;
    }
    /* Tailwind's reset removes the numbers; the steps keep them, so the order reads. */
    ol {
      margin: 0 0 0.5rem;
      padding-inline-start: 1.25rem;
      list-style: decimal;
    }
    li + li {
      margin-top: 0.25rem;
    }
  `,
})
export class CameraHelp {
  protected readonly data = inject<CameraHelpData>(MAT_DIALOG_DATA);
  protected readonly steps = HELP_STEPS;
  protected readonly retry = RETRY;
  protected readonly stillBlockedId = STILL_BLOCKED_ID;
  protected readonly canRetry = canRetry(this.data);
}

/**
 * Whether "Spróbuj ponownie" (Try again) can change anything: the browser asks again ("prompt"), or it cannot say
 * ("unknown", Firefox), where one retry shows the answer. Blocked ("denied") or a retry that just failed: no.
 */
export function canRetry(data: CameraHelpData): boolean {
  return !data.stillBlocked && (data.permission === 'prompt' || data.permission === 'unknown');
}
