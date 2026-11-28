// The (i) in the question card of Liczenie (Counting): what Blinker is for, in one dialog (the author, 2026-11-28).
// MatDialog gives the dialog role, the focus trap, Esc, and the focus back on (i) when it closes:
// https://material.angular.dev/components/dialog/overview, https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
// The texts have no pronouns: Blinker may have more than one user (the author, 2026-11-28).
import { Component, inject } from '@angular/core';
import { MatButton, MatIconButton } from '@angular/material/button';
import {
  MatDialog,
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

/** The (i) button in the question card: an icon with a full accessible name. */
@Component({
  selector: 'app-about-button',
  imports: [MatIconButton, TranslocoPipe],
  template: `
    <button
      matIconButton
      type="button"
      class="about-btn"
      data-testid="about-open"
      [attr.aria-label]="'about.open' | transloco"
      aria-haspopup="dialog"
      (click)="open()"
    >
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v6M12 7.5v.01" />
      </svg>
    </button>
  `,
  styles: `
    /* In the question card of Liczenie (Counting): at its end, centred, so the card keeps its height. The circle is
       36 px; the touch target stays 48 px. */
    :host {
      position: absolute;
      inset-inline-end: 0.25rem;
      top: 50%;
      transform: translateY(-50%);
    }
    .about-btn {
      --mat-icon-button-state-layer-size: 36px;
      --mat-icon-button-icon-size: 22px;
      color: inherit;
    }
    .about-btn svg {
      width: 22px;
      height: 22px;
    }
  `,
})
export class AboutButton {
  private readonly dialog = inject(MatDialog);

  open(): void {
    this.dialog.open(AboutDialog, {
      autoFocus: 'first-tabbable',
      restoreFocus: true,
      maxWidth: '32rem',
    });
  }
}
