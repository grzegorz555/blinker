// The (i) beside the title of Liczenie (Counting) and its dialog: what Blinker is for (the author, 2026-11-28).
import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { translocoTesting } from '../../../testing/transloco';
import { DIALOG_MOTION } from '../dialog-motion';
import { AboutButton } from './about-blinker';

describe('AboutButton and AboutDialog', () => {
  async function render() {
    await TestBed.configureTestingModule({
      imports: [AboutButton, translocoTesting()],
    }).compileComponents();
    const fixture = TestBed.createComponent(AboutButton);
    fixture.detectChanges();
    await fixture.whenStable();
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    return { fixture, button };
  }
  const dialog = () => document.querySelector<HTMLElement>('mat-dialog-container');

  // Close the dialogs while the injector lives, then drop the overlay.
  afterEach(async () => {
    TestBed.inject(MatDialog).closeAll();
    await new Promise((r) => setTimeout(r, 300));
    document.querySelectorAll('.cdk-overlay-container').forEach((e) => e.remove());
  });

  it('is an icon button with a full name, announced as opening a dialog; the icon is decorative', async () => {
    const { button } = await render();
    expect(button.getAttribute('aria-label')).toBe('About Blinker');
    expect(button.getAttribute('aria-haspopup')).toBe('dialog');
    expect(button.querySelector('svg')!.getAttribute('aria-hidden')).toBe('true');
  });

  it('opens a dialog labelled by its title, with how it works, the five signals and privacy', async () => {
    const { button } = await render();
    button.click();
    await vi.waitFor(() => expect(dialog()?.getAttribute('role')).toBe('dialog'));
    const el = dialog()!;
    expect(el.getAttribute('role')).toBe('dialog');
    const title = el.querySelector('h2')!;
    expect(title.textContent?.trim()).toBe('About Blinker');
    expect(el.getAttribute('aria-labelledby')).toBe(title.id);
    expect([...el.querySelectorAll('h3')].map((h) => h.textContent?.trim())).toEqual([
      'How it works',
      'Signals',
      'Privacy',
    ]);
    expect(el.querySelectorAll('[data-testid="about-signals"] li')).toHaveLength(5);
    expect(el.textContent).toContain('First the column, then the row.');
    expect(el.textContent).toContain('Everything stays on this device.');
  });

  it('has one Close button, marked for the first focus, that closes it', async () => {
    const { button } = await render();
    button.click();
    await vi.waitFor(() => expect(dialog()?.getAttribute('role')).toBe('dialog'));
    const buttons = [...dialog()!.querySelectorAll('button')];
    expect(buttons.map((b) => b.textContent?.trim())).toEqual(['Close']);
    expect(buttons[0]!.hasAttribute('cdkFocusInitial')).toBe(true);
    buttons[0]!.click();
    await new Promise((r) => setTimeout(r, 300));
    expect(dialog()).toBeNull();
  });

  it('opens with the shared dialog motion, so the backdrop fades out with it (#81)', async () => {
    const { button } = await render();
    const spy = vi.spyOn(TestBed.inject(MatDialog), 'open');
    button.click();
    await vi.waitFor(() => expect(spy).toHaveBeenCalled());
    expect(spy.mock.calls[0]![1]).toMatchObject(DIALOG_MOTION);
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
