// O Blinkerze (About Blinker): the last tab of the navigation, what Blinker is for (the author, 2026-11-30).
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { routes } from '../../app.routes';
import { translocoTesting } from '../../../testing/transloco';
import { ABOUT_SIGNALS, AboutPage } from './about-page';

describe('AboutPage', () => {
  async function render() {
    await TestBed.configureTestingModule({
      imports: [AboutPage, translocoTesting()],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(AboutPage);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('has its own route, loaded on demand, with a title and the shell heading', async () => {
    const route = routes.find((r) => r.path === 'about')!;
    expect(route.title).toBe('titles.about');
    expect(route.data).toEqual({ heading: 'about.title' });
    expect(await route.loadComponent!()).toBe(AboutPage);
  });

  it('shows how it works, the five signals and privacy under h2 sections (the shell has the h1)', async () => {
    const root = await render();
    expect(root.querySelector('h1')).toBeNull();
    expect([...root.querySelectorAll('h2')].map((h) => h.textContent?.trim())).toEqual([
      'How it works',
      'Signals',
      'Privacy',
    ]);
    expect(root.querySelectorAll('[data-testid="about-signals"] li')).toHaveLength(
      ABOUT_SIGNALS.length,
    );
    expect(ABOUT_SIGNALS).toHaveLength(5);
    expect(root.textContent).toContain('First the column, then the row.');
    expect(root.textContent).toContain('Everything stays on this device.');
  });

  it('links to the two places the text names, Kalibracja (Calibration) and Ustawienia (Settings)', async () => {
    const root = await render();
    const links = [...root.querySelectorAll('a')];
    expect(links.map((a) => a.textContent?.trim())).toEqual([
      'Go to Calibration',
      'Go to Settings',
    ]);
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['/calibration', '/settings']);
    expect(root.querySelectorAll('button')).toHaveLength(0);
  });

  it('uses no pronouns for the person in either language (more than one user, the author 2026-11-28)', async () => {
    const pl = (await import('../../../../public/i18n/pl.json')).default.about;
    const en = (await import('../../../../public/i18n/en.json')).default.about;
    const texts = (o: object): string[] =>
      Object.values(o).flatMap((v) => (typeof v === 'string' ? [v] : texts(v as object)));
    for (const t of texts(pl))
      expect(t).not.toMatch(/(^|\s)(jego|jej|jemu|go|on|ona)(\s|[.,;:]|$)/i);
    for (const t of texts(en)) expect(t).not.toMatch(/\b(his|her|him|he|she)\b/i);
  });
});
