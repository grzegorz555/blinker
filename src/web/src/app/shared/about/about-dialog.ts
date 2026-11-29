// The dialog behind the (i) beside the title of Liczenie (Counting): what Blinker is for (the author, 2026-11-28).
// Loaded only when the (i) is pressed (about-blinker.ts), so the start of the app does not carry it.
// MatDialog gives the dialog role, the focus trap, Esc, and the focus back on (i) when it closes:
// https://material.angular.dev/components/dialog/overview, https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
// The texts have no pronouns: Blinker may have more than one user (the author, 2026-11-28).
import { Component } from '@angular/core';
import { MatButton } from '@angular/material/button';
import {
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogTitle,
} from '@angular/material/dialog';
import { TranslocoPipe } from '@jsverse/transloco';

/** The signals in the order of the user guide; each key is `about.signal.<name>`. */
export const ABOUT_SIGNALS = ['blink', 'hand', 'nod', 'shake', 'right'] as const;

@Component({
  selector: 'app-about-dialog',
  imports: [
    MatButton,
    MatDialogActions,
    MatDialogClose,
    MatDialogContent,
    MatDialogTitle,
    TranslocoPipe,
  ],
  template: `
    <h2 mat-dialog-title>{{ 'about.title' | transloco }}</h2>
    <!-- On a short screen the text scrolls; the region takes the focus so the keyboard can scroll it (axe
         scrollable-region-focusable, SC 2.1.1). -->
    <mat-dialog-content tabindex="0" [attr.aria-label]="'about.title' | transloco">
      <p>{{ 'about.intro' | transloco }}</p>
      <h3>{{ 'about.howTitle' | transloco }}</h3>
      <p>{{ 'about.how' | transloco }}</p>
      <h3>{{ 'about.signalsTitle' | transloco }}</h3>
      <ul data-testid="about-signals">
        @for (signal of signals; track signal) {
          <li>{{ 'about.signal.' + signal | transloco }}</li>
        }
      </ul>
      <h3>{{ 'about.privacyTitle' | transloco }}</h3>
      <p>{{ 'about.privacy' | transloco }}</p>
      <p>{{ 'about.more' | transloco }}</p>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button matButton="filled" type="button" mat-dialog-close cdkFocusInitial>
        {{ 'common.close' | transloco }}
      </button>
    </mat-dialog-actions>
  `,
  styles: `
    h3 {
      margin: 1rem 0 0.25rem;
      font-size: 1rem;
      font-weight: 600;
    }
    p {
      margin: 0 0 0.5rem;
    }
    /* Tailwind's reset removes the bullets; the list keeps them, so it reads as a list. */
    ul {
      margin: 0;
      padding-inline-start: 1.25rem;
      list-style: disc;
    }
  `,
})
export class AboutDialog {
  protected readonly signals = ABOUT_SIGNALS;
}
