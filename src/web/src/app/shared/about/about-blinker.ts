// The (i) beside the page title of Liczenie (Counting): what Blinker is for, in one dialog (the author, 2026-11-28).
// MatDialog gives the dialog role, the focus trap and Esc: https://material.angular.dev/components/dialog/overview,
// https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/. The shell renders this button, so the dialog and MatDialog
// are loaded only on the first press, and the initial bundle stays small (https://angular.dev/guide/performance).
import { Component, ElementRef, Injector, inject, viewChild } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { DIALOG_MOTION } from '../dialog-motion';

/** The (i) beside the page title: an icon with a full accessible name, on a filled circle so it stands out. */
@Component({
  selector: 'app-about-button',
  imports: [TranslocoPipe],
  template: `
    <button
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
    /* Beside the page title (the author, 2026-11-29: the icon in the card was too small to notice): a 36 px filled
       circle in the primary container colour. A plain button, not matIconButton: the shell is in the initial bundle,
       and Material's button would add about 84 kB to it. The hover and press layer follows M3 (8 % and 10 %):
       https://m3.material.io/foundations/interaction/states/state-layers */
    :host {
      display: inline-flex;
      flex: none;
    }
    .about-btn {
      position: relative;
      display: inline-grid;
      place-items: center;
      width: 36px;
      height: 36px;
      border: 0;
      border-radius: 50%;
      padding: 0;
      background-color: var(--primary-container);
      color: var(--on-primary-container);
      cursor: pointer;
    }
    /* The touch target is 48 px, wider than the circle (SC 2.5.8; the project asks 44 px). */
    .about-btn::before {
      content: '';
      position: absolute;
      inset: -6px;
    }
    .about-btn::after {
      content: '';
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background-color: currentColor;
      opacity: 0;
      transition: opacity 150ms;
    }
    @media (hover: hover) {
      .about-btn:hover::after {
        opacity: 0.08;
      }
    }
    .about-btn:focus-visible::after,
    .about-btn:active::after {
      opacity: 0.1;
    }
    .about-btn:focus-visible {
      outline: 3px solid var(--highlight);
      outline-offset: 2px;
    }
    .about-btn svg {
      width: 24px;
      height: 24px;
    }
  `,
})
export class AboutButton {
  private readonly injector = inject(Injector);
  private readonly trigger = viewChild.required('trigger', { read: ElementRef<HTMLElement> });

  async open(): Promise<void> {
    const [{ MatDialog }, { AboutDialog }] = await Promise.all([
      import('@angular/material/dialog'),
      import('./about-dialog'),
    ]);
    this.injector.get(MatDialog).open(AboutDialog, {
      // The backdrop fade must end before Material removes the overlay (#81), like every other dialog.
      ...DIALOG_MOTION,
      autoFocus: 'first-tabbable',
      // The element itself, not the focus at open time: Safari does not focus a button on click.
      restoreFocus: this.trigger().nativeElement,
      maxWidth: '32rem',
    });
  }
}
