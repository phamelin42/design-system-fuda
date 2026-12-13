import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(__dirname, '..', '..');
const tokens = JSON.parse(readFileSync(join(root, 'tokens', 'tokens.json'), 'utf8'));
const css = readFileSync(join(__dirname, 'tokens.css'), 'utf8');

const names: string[] = [
  'color',
  'spacing',
  'radius',
  'shadow',
  'border',
  'duration',
  'easing',
  'layer',
]
  .flatMap((family) => tokens[family].tokens)
  .map((token: { name: string }) => token.name);

describe('tokens.css', () => {
  it.each(names)('déclare --%s', (name) => {
    expect(css).toContain(`--${name}:`);
  });

  it('déclare une classe par style typographique', () => {
    const styles = tokens.type.groups.flatMap(
      (group: { styles: { name: string }[] }) => group.styles,
    );
    for (const style of styles) {
      expect(css).toContain(`.${style.name} {`);
    }
  });

  it('ne dépend jamais de prefers-color-scheme', () => {
    expect(css.replace(/\/\*[\s\S]*?\*\//g, '')).not.toContain('prefers-color-scheme');
  });

  it('redéclare les alias dans chaque thème', () => {
    const dark = css.slice(css.indexOf('[data-theme="dark"]'));
    expect(dark).toContain('--link: var(--asagi);');
  });

  it('voile : 32 % d’opacité, noir en Nuit (le violet clair atténuait peu le contenu dessous)', () => {
    const scrim = tokens.color.tokens.find((token: { name: string }) => token.name === 'scrim');
    expect(scrim.value).toEqual({ light: '#4A447052', dark: '#00000052' });
    // 0x52 / 255 = 32 % : même opacité dans les deux thèmes.
    expect(css).toContain('--scrim: #4A447052;');
    expect(css.slice(css.indexOf('[data-theme="dark"]'))).toContain('--scrim: #00000052;');
  });

  it('met la famille du signe degré en tête de --font-text seulement', () => {
    expect(tokens.type.families['text']).toMatch(/^"Fuda Degree", /);
    expect(css).toMatch(/--font-text: "Fuda Degree", /);
    // En Dela Gothic One, le « ° » natif (anneau épais) est correct : la police système le rendrait trop fin.
    expect(tokens.type.families['display']).not.toContain('Fuda Degree');
    expect(css).not.toMatch(/--font-display:[^;]*Fuda Degree/);
  });

  it('base.css déclare « Fuda Degree » pour U+00B0 seulement, sans télécharger de fichier', () => {
    const base = readFileSync(join(__dirname, 'base.css'), 'utf8');
    const faces = base.match(/@font-face\s*\{[^}]*"Fuda Degree"[^}]*\}/g) ?? [];
    expect(faces.length).toBeGreaterThanOrEqual(2);
    for (const face of faces) {
      expect(face).toContain('unicode-range: U+00B0;');
      expect(face).not.toMatch(/url\(/);
    }
  });
});
