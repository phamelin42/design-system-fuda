import { readFileSync } from 'node:fs';
import { join } from 'node:path';

interface Token {
  name: string;
  value: string | Record<string, string>;
  usage: string;
}

const tokens = JSON.parse(
  readFileSync(join(__dirname, '..', '..', 'tokens', 'tokens.json'), 'utf8'),
);
const colors: Token[] = tokens.color.tokens;
const themes: string[] = tokens.color.themes.map((theme: { id: string }) => theme.id);

/** Résout un token en couleur hex pour un thème (suit les alias `{x}`). */
function resolve(name: string, theme: string): string {
  const token = colors.find((t) => t.name === name)!;
  const value =
    typeof token.value === 'string' ? token.value : (token.value[theme] ?? token.value[themes[0]]);
  const alias = value.match(/^\{(.+)\}$/);
  return alias ? resolve(alias[1], theme) : value;
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const linear = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/** Les fonds nommés dans la note d'un token : « … sur `surface`, `surface-raised` et `shu-soft` ». */
function backgroundsOf(usage: string): string[] {
  const sentence = usage.match(/\bsur (?:un remplissage )?((?:`[\w-]+`(?:,| et| ou| \(|\s)*)+)/);
  if (!sentence) return [];
  return [...sentence[1].matchAll(/`([\w-]+)`/g)]
    .map((m) => m[1])
    .filter((name) => colors.some((c) => c.name === name));
}

// focus est un bord : 3:1 suffit. line-strong a sa propre marge plus bas (3,5:1). Les autres portent du texte : 4.5:1.
const NON_TEXT = new Set(['line-strong', 'focus']);

const pairs = colors
  .filter((token) => !token.name.startsWith('scrim'))
  .flatMap((token) =>
    backgroundsOf(token.usage).map((background) => ({ token: token.name, background })),
  );

describe('contrastes des tokens', () => {
  it('trouve des paires à vérifier', () => {
    expect(pairs.length).toBeGreaterThan(20);
  });

  for (const theme of themes) {
    it.each(pairs)(`$token sur $background (${theme})`, ({ token, background }) => {
      const ratio = contrast(resolve(token, theme), resolve(background, theme));
      expect(ratio).toBeGreaterThanOrEqual(NON_TEXT.has(token) ? 3 : 4.5);
    });
  }
});

// Marges confortables (revue de design de Jeanette, A11) : les paires du texte des puces douces étaient à
// 0,06 point du seuil. Texte à 4,7:1 au moins, composants (bord de case, piste et pétale du switch éteint) à 3,5:1.
const SOFT_TEXT = [
  ['enji-press', 'enji-soft'],
  ['tokiwa-press', 'tokiwa-soft'],
  ['asagi', 'asagi-soft'],
  ['fuji', 'fuji-soft'],
  ['sakura-deep', 'sakura-soft'],
  ['yamabuki-text', 'yamabuki-soft'],
  ['ink-muted', 'surface-sunken'],
  ['on-sky', 'sky'],
];
const COMPONENT = [
  ['line-strong', 'surface'],
  ['line-strong', 'surface-raised'],
  ['line-strong', 'surface-sunken'],
];

describe('marges de contraste', () => {
  for (const theme of themes) {
    it.each(SOFT_TEXT)(`%s sur %s : au moins 4,7:1 (${theme})`, (token, background) => {
      expect(contrast(resolve(token, theme), resolve(background, theme))).toBeGreaterThanOrEqual(
        4.7,
      );
    });
    // En Nuit, line-strong sur surface-raised passe à 3,24:1 : la carte plus claire (revue V15) coûte 0,4 point
    // de marge, le seuil WCAG 1.4.11 (3:1) reste tenu avec 0,2 point de marge.
    it.each(COMPONENT)(`%s sur %s : au moins 3,5:1 (${theme})`, (token, background) => {
      const min = theme === 'dark' && background === 'surface-raised' ? 3.2 : 3.5;
      expect(contrast(resolve(token, theme), resolve(background, theme))).toBeGreaterThanOrEqual(
        min,
      );
    });
  }

  it('une carte se détache du fond en Nuit : au moins 1,5:1 entre surface-raised et surface', () => {
    expect(
      contrast(resolve('surface-raised', 'dark'), resolve('surface', 'dark')),
    ).toBeGreaterThanOrEqual(1.5);
  });

  it('le bord des cartes de liste est net en Nuit : au moins 2:1 avec surface', () => {
    expect(
      contrast(resolve('line-card', 'dark'), resolve('surface', 'dark')),
    ).toBeGreaterThanOrEqual(2);
  });

  it('le bord des cartes de liste vaut line en Jour', () => {
    expect(resolve('line-card', 'light')).toBe(resolve('line', 'light'));
  });

  // Surface surélevée de la Nuit : texte, bord des champs et teintes douces restent lisibles.
  it.each([
    ['ink', 4.5],
    ['ink-muted', 4.5],
    ['line-strong', 3],
  ])('%s sur surface-raised en Nuit : au moins %s:1', (token, min) => {
    expect(
      contrast(resolve(token, 'dark'), resolve('surface-raised', 'dark')),
    ).toBeGreaterThanOrEqual(min);
  });

  it.each(colors.filter((c) => c.name.endsWith('-soft')).map((c) => [c.name]))(
    'ink sur %s en Nuit : au moins 4,5:1',
    (soft) => {
      expect(contrast(resolve('ink', 'dark'), resolve(soft, 'dark'))).toBeGreaterThanOrEqual(4.5);
    },
  );
});
