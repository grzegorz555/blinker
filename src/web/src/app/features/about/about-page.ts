// O Blinkerze (About Blinker): what Blinker is for, as the last tab of the navigation (the author, 2026-11-30: a tab
// in the menu at the bottom is better than the (i) beside the title of Liczenie (Counting), which opened a dialog).
// The shell gives the page its h1 ("about.title"); the sections are h2.
// The texts have no pronouns: Blinker may have more than one user (the author, 2026-11-28).
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';

/** The signals in the order of the user guide; each key is `about.signal.<name>`. */
export const ABOUT_SIGNALS = ['blink', 'hand', 'nod', 'shake', 'right'] as const;

@Component({
  selector: 'app-about-page',
  imports: [RouterLink, TranslocoPipe],
  template: `
    <div class="about">
      <p>{{ 'about.intro' | transloco }}</p>
      <h2>{{ 'about.howTitle' | transloco }}</h2>
      <p>{{ 'about.how' | transloco }}</p>
      <h2>{{ 'about.signalsTitle' | transloco }}</h2>
      <ul data-testid="about-signals">
        @for (signal of signals; track signal) {
          <li>{{ 'about.signal.' + signal | transloco }}</li>
        }
      </ul>
      <h2>{{ 'about.privacyTitle' | transloco }}</h2>
      <p>{{ 'about.privacy' | transloco }}</p>
      <p>{{ 'about.more' | transloco }}</p>
      <!-- The places the text names, one tap away. They also give the scrolling main a stop for the keyboard (axe
           scrollable-region-focusable on a short phone, SC 2.1.1). -->
      <ul class="links">
        <li>
          <a routerLink="/calibration">{{ 'about.toCalibration' | transloco }}</a>
        </li>
        <li>
          <a routerLink="/settings">{{ 'about.toSettings' | transloco }}</a>
        </li>
      </ul>
    </div>
  `,
  styles: `
    /* A readable line length on a wide screen. */
    .about {
      max-width: 40rem;
    }
    h2 {
      margin: 1.25rem 0 0.25rem;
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
    li + li {
      margin-top: 0.25rem;
    }
    .links {
      margin-top: 0.75rem;
      padding: 0;
      list-style: none;
    }
    .links li + li {
      margin-top: 0;
    }
    /* A text link, underlined so it never relies on color (SC 1.4.1), 44 px high (the project's target size). */
    a {
      display: inline-flex;
      min-height: 2.75rem;
      align-items: center;
      color: var(--primary);
      font-weight: 600;
      text-decoration: underline;
      text-underline-offset: 0.2em;
    }
    /* An M3 state layer (frontend.md): the link colour at 8 % on hover and 10 % pressed. The padding gives the
       layer room around the text. https://m3.material.io/foundations/interaction/states/state-layers */
    a {
      margin-inline: -0.5rem;
      border-radius: 0.25rem;
      padding-inline: 0.5rem;
    }
    @media (hover: hover) {
      a:hover {
        background-image: linear-gradient(color-mix(in srgb, currentColor 8%, transparent) 0 0);
      }
    }
    a:active {
      background-image: linear-gradient(color-mix(in srgb, currentColor 10%, transparent) 0 0);
    }
    a:focus-visible {
      outline: 3px solid var(--highlight);
      outline-offset: 2px;
      border-radius: 0.25rem;
    }
  `,
})
export class AboutPage {
  protected readonly signals = ABOUT_SIGNALS;
}
