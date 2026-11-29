// The (i) beside the page title of Liczenie (Counting): what Blinker is for, in one dialog (the author, 2026-11-28).
// MatDialog gives the dialog role, the focus trap, Esc, and the focus back on (i) when it closes:
// https://material.angular.dev/components/dialog/overview, https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
// The texts have no pronouns: Blinker may have more than one user (the author, 2026-11-28).
import { Component, ElementRef, inject, viewChild } from '@angular/core';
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

/** The (i) beside the page title: an icon with a full accessible name, on a filled circle so it stands out. */
@Component({
  selector: 'app-about-button',
  imports: [MatIconButton, TranslocoPipe],
  template: `
    <button
      matIconButton
      type="button"
      #trigger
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
    /* Beside the page title (the author, 2026-11-29: the icon in the card was too small to notice). A 36 px filled
       circle in the primary container colour; Material's touch target around it stays 48 px. */
    :host {
      display: inline-flex;
      flex: none;
    }
    .about-btn {
      --mat-icon-button-state-layer-size: 36px;
      --mat-icon-button-icon-size: 24px;
      --mat-icon-button-state-layer-color: var(--on-primary-container);
      --mat-icon-button-ripple-color: color-mix(
        in srgb,
        var(--on-primary-container) 16%,
        transparent
      );
      background-color: var(--primary-container);
      color: var(--on-primary-container);
    }
    .about-btn svg {
      width: 24px;
      height: 24px;
    }
  `,
})
export class AboutButton {
  private readonly dialog = inject(MatDialog);
  private readonly trigger = viewChild.required('trigger', { read: ElementRef<HTMLElement> });

  open(): void {
    this.dialog.open(AboutDialog, {
      autoFocus: 'first-tabbable',
      // The element itself, not the focus at open time: Safari does not focus a button on click.
      restoreFocus: this.trigger().nativeElement,
      maxWidth: '32rem',
    });
  }
}
