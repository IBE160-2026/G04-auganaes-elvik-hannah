// Story 7.3: layout rules jsdom cannot see (it does no layout), so this reads the sources: a page
// that widens the shell widens the header with main, the sign-in card, and the menu's breakpoint.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC_DIR = join(dirname(fileURLToPath(import.meta.url)), '..');
const ROUTES_DIR = join(SRC_DIR, 'routes');
const read = (path: string) => readFileSync(join(SRC_DIR, path), 'utf8');

describe('wide pages', () => {
  it.each([
    ['Portfolio.css', 'portfolio'],
    ['AuthForm.css', 'auth-welcome'],
    ['HomePage.css', 'home-screen'],
  ])('%s widens the header and main together', (file, page) => {
    const css = readFileSync(join(ROUTES_DIR, file), 'utf8');
    const rule = new RegExp(
      `\\.app-shell:has\\(\\.${page}\\) \\.app-shell__header-inner,\\s*` +
        `\\.app-shell__main:has\\(\\.${page}\\) \\{\\s*max-width: var\\(--layout-wide-max-width\\);`,
    );
    expect(css).toMatch(rule);
  });
});

describe('sign-in and register card', () => {
  const css = read('routes/AuthForm.css');
  /** The declarations of the rule with exactly this selector, or '' when there is none. */
  const rule = (selector: string) => css.split(`${selector} {`)[1]?.split('}')[0] ?? '';

  it('puts the form in a white card', () => {
    const card = rule('.auth-welcome .auth-page');
    expect(card).toContain('background: var(--color-surface-raised);');
    expect(card).toContain('box-shadow: var(--shadow-card);');
    expect(card).toContain('padding: var(--space-5);');
  });

  it('stretches the button to the width of the form', () => {
    expect(rule('.auth-welcome .auth-form .primary-button-group')).toContain('align-items: stretch;');
  });
});

describe('menu breakpoint', () => {
  it('moves the menu in AppShell.tsx at the width where TabBar.css restyles it', () => {
    const shell = read('components/AppShell.tsx');
    const em = shell.match(/const DESKTOP_EM = (\d+);/)?.[1];
    expect(em).toBeDefined();
    expect(shell).toContain('const DESKTOP = `(min-width: ${DESKTOP_EM}em)`;');
    const queries = [...read('components/TabBar.css').matchAll(/@media ([^{]+) \{/g)].map((m) => m[1]);
    expect(queries).toContain(`(min-width: ${em}em)`);
    for (const query of queries) expect(query.startsWith(`(min-width: ${em}em)`)).toBe(true);
  });

  it('keeps the underline on the current desktop entry in forced colors', () => {
    const css = read('components/TabBar.css');
    const block = css.split('and (forced-colors: active) {')[1]?.split('\n}')[0] ?? '';
    expect(block).toContain("[aria-current='page']");
    expect(block).toContain('text-decoration: underline;');
  });
});
