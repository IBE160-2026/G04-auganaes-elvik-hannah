// Story 7.1 (FR-26): text on the welcome surface keeps 4.5:1 along the whole gradient (WCAG 1.4.3).
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const STYLES_DIR = dirname(fileURLToPath(import.meta.url));
const tokens = readFileSync(join(STYLES_DIR, 'tokens.css'), 'utf8');
const surface = readFileSync(join(STYLES_DIR, '../components/WelcomeIntro.css'), 'utf8');

function color(name: string): number[] {
  const hex = tokens.match(new RegExp(`--color-${name}:\\s*#([0-9A-Fa-f]{6});`))?.[1];
  if (!hex) throw new Error(`no token --color-${name}`);
  return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
}

function luminance(rgb: number[]): number {
  const [r, g, b] = rgb.map((value) => {
    const c = value / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: number[], b: number[]): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

describe('home screen status card contrast (Story 7.2)', () => {
  it('uses the same checked gradient and text colour as the welcome surface', () => {
    const card = readFileSync(join(STYLES_DIR, '../routes/HomePage.css'), 'utf8');
    const block = card.match(/\n\.home-screen__status \{([^}]*)\}/)?.[1] ?? '';
    expect(block).toMatch(/linear-gradient\(160deg, var\(--color-primary\), var\(--color-welcome-end\)\)/);
    expect(block).toMatch(/\n {2}color: var\(--color-on-primary\);/);
    expect(card.match(/\.home-screen__(status|number)[\w-]* \{[^}]*(?<![\w-])(color|opacity):/g)).toHaveLength(1);
  });
});

describe('welcome surface contrast', () => {
  it('uses the two gradient tokens and the on-primary text colour that are checked here', () => {
    // Exactly these two stops, and no other text colour or fading anywhere on the surface.
    expect(surface).toMatch(/linear-gradient\(160deg, var\(--color-primary\), var\(--color-welcome-end\)\)/);
    const block = surface.match(/\n\.welcome-intro \{([^}]*)\}/)?.[1] ?? '';
    expect(block).toMatch(/\n {2}color: var\(--color-on-primary\);/);
    expect(surface.match(/(?<![\w-])(color|opacity):/g)).toHaveLength(1);
  });

  it('is at least 4.5:1 at every step of the gradient', () => {
    const text = color('on-primary');
    const from = color('primary');
    const to = color('welcome-end');
    const ratios = Array.from({ length: 21 }, (_, step) =>
      contrast(
        text,
        from.map((value, i) => value + ((to[i] - value) * step) / 20),
      ),
    );
    expect(Math.min(...ratios)).toBeGreaterThanOrEqual(4.5);
  });
});
