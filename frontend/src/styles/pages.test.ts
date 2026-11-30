// Story 7.3: «alike on all pages» is a matter of CSS that jsdom does not apply, so this reads the
// sources: every heading takes its look from pages.css, and no page draws its own.
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC_DIR = join(dirname(fileURLToPath(import.meta.url)), '..');

function sources(extension: string): [string, string][] {
  return ['components', 'routes'].flatMap((dir) =>
    readdirSync(join(SRC_DIR, dir))
      .filter((name) => name.endsWith(extension) && !name.includes('.test.'))
      .map((name): [string, string] => [name, readFileSync(join(SRC_DIR, dir, name), 'utf8')]),
  );
}

// The welcome page's own large heading, on its colour surface (Story 7.1).
const OWN_HEADING = ['WelcomeIntro.tsx', 'WelcomeIntro.css'];

describe('shared page looks', () => {
  const headings = sources('.tsx')
    .filter(([name]) => !OWN_HEADING.includes(name))
    .flatMap(([name, source]) =>
      [...source.matchAll(/<h([12])\b(?:=>|[^>])*>/g)].map((m) => ({ name, level: m[1], tag: m[0] })),
    );

  it('gives every h1 the shared title class', () => {
    const h1 = headings.filter((heading) => heading.level === '1');
    expect(h1.length).toBeGreaterThan(10);
    expect(h1.filter((heading) => !heading.tag.includes('page__title'))).toEqual([]);
  });

  it('gives every visible h2 a shared heading class', () => {
    const h2 = headings.filter((heading) => heading.level === '2');
    expect(h2.length).toBeGreaterThan(8);
    // Hidden headings, the status card's small heading on its colour surface, and «Logg inn»,
    // which is as large as a title since the welcome heading is the h1 there.
    const other = /page__subtitle|visually-hidden|home-screen__status-title|page__title/;
    expect(h2.filter((heading) => !other.test(heading.tag))).toEqual([]);
  });

  it('draws no page title or subtitle outside pages.css', () => {
    const css = sources('.css').filter(([name]) => !OWN_HEADING.includes(name));
    expect(css.length).toBeGreaterThan(15);
    // The selector of every rule that uses a heading size.
    const own = css.flatMap(([name, source]) =>
      [...source.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{[^{}]*var\(--font-size-(?:display|title)\)/g)].map(
        (m) => `${name} ${m[1].trim()}`,
      ),
    );
    // The header wordmark and the home screen's three numbers are not headings.
    expect(own.sort()).toEqual(['AppShell.css .app-shell__brand', 'HomePage.css .home-screen__number']);
  });

  it('is loaded before the pages, so a page may add to a shared class', () => {
    const main = readFileSync(join(SRC_DIR, 'main.tsx'), 'utf8');
    const shared = main.indexOf("import './styles/pages.css';");
    expect(shared).toBeGreaterThan(-1);
    expect(shared).toBeLessThan(main.indexOf("from './App';"));
  });
});
