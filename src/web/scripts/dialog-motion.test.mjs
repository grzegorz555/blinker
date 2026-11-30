// Every popup of the app opens with the shared motion (the author, 2026-11-30: DIALOG_MOTION in every popup).
// Not through MAT_DIALOG_DEFAULT_OPTIONS in app.config.ts: importing that token puts all of @angular/material/dialog
// in the initial bundle (392 -> 506 kB, over the 500 kB budget), while the (i) of #79 loads MatDialog only on the
// first press. So each MatDialog.open spreads DIALOG_MOTION, and this guard fails when a new dialog forgets it.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const WEB = join(dirname(fileURLToPath(import.meta.url)), '..');
const APP = join(WEB, 'src', 'app');

/** Every source file of the app, without the tests. */
function sources(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const path = join(dir, e.name);
    if (e.isDirectory()) return sources(path);
    return e.name.endsWith('.ts') && !e.name.endsWith('.spec.ts') ? [path] : [];
  });
}

/** Each `.open(` call in a file that uses MatDialog, up to the end of its config object. */
export function dialogOpens(name, text) {
  if (!/\bMatDialog\b/.test(text)) return [];
  return [...text.matchAll(/\.open\s*(<[^>]*>)?\s*\(/g)].map((m) => {
    const end = text.indexOf('})', m.index);
    return { file: name, call: text.slice(m.index, end === -1 ? undefined : end + 2) };
  });
}

/** The files with a dialog opened without `...DIALOG_MOTION`. */
export function withoutMotion(opens) {
  return opens.filter((o) => !o.call.includes('...DIALOG_MOTION')).map((o) => o.file);
}

describe('DIALOG_MOTION in every dialog', () => {
  const opens = sources(APP).flatMap((f) =>
    dialogOpens(relative(APP, f).replaceAll('\\', '/'), readFileSync(f, 'utf8')),
  );

  it('finds the dialogs of the app, so the guard looks in the right place', () => {
    const files = opens.map((o) => o.file);
    assert.ok(files.includes('shared/confirm-dialog/confirm-dialog.ts'), files.join(', '));
    assert.ok(files.includes('features/counting/counting-page.ts'), files.join(', '));
  });

  it('every MatDialog.open in the app spreads DIALOG_MOTION', () => {
    assert.deepEqual(withoutMotion(opens), []);
  });

  it('catches a dialog without it, and ignores .open of other things (negative test)', () => {
    const bad = dialogOpens(
      'x.ts',
      'inject(MatDialog);\nthis.dialog.open<A, B>(A, {\n  data,\n  maxWidth: "1rem",\n});',
    );
    assert.deepEqual(withoutMotion(bad), ['x.ts']);
    const good = dialogOpens('y.ts', 'MatDialog;\nd.open(A, {\n  ...DIALOG_MOTION,\n  data,\n});');
    assert.deepEqual(withoutMotion(good), []);
    assert.deepEqual(dialogOpens('z.ts', 'window.open(url, {})'), []);
  });

  it('the exit ends together with the 150 ms backdrop fade of styles.css', () => {
    const motion = readFileSync(join(APP, 'shared', 'dialog-motion.ts'), 'utf8');
    assert.match(motion, /exitAnimationDuration: 150\b/);
    const styles = readFileSync(join(WEB, 'src', 'styles.css'), 'utf8');
    assert.match(
      styles,
      /\.cdk-overlay-container \.cdk-overlay-backdrop \{\s*transition-duration: 150ms;/,
    );
  });
});
