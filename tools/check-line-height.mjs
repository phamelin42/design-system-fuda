// WCAG 1.4.4 et 1.4.12 : un interligne en px ne suit pas le texte agrandi (réglage de taille de texte du système),
// les lignes se chevauchent. Les styles de la bibliothèque écrivent donc leurs interlignes sans unité (ou en em).
// Ce contrôle échoue si un `line-height: <n>px` ou un `font: … / <n>px` réapparaît.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const roots = ['projects/fuda/src', 'projects/fuda/stories'];

// Exceptions justifiées : `fichier:motif`.
// - app-bar : Dela Gothic One a de grands jambages, l'interligne y est réglé à la mesure (1,5 em moins 2 px) ; le
//   plancher en px ne vaut que pour le texte à 100 %, `1.5em` reprend la main dès que le texte grandit (e2e text-size).
const exceptions = ['app-bar.scss:line-height: max(28px'];

const files = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return files(path);
    return /\.(scss|css|ts|html)$/.test(name) && !name.endsWith('.spec.ts') ? [path] : [];
  });

// `line-height: 26px` ou `20PX`, `line-height: max(24px, 1.5em)` (le plancher en px masque l'intention : un rapport
// suffit), `line-height: calc(1em + 4px)`, `font: 500 16px/24px …`, `font: 12px / 1.5rem …`.
const fixed = [
  /line-height\s*:\s*[^;}]*\d(?:\.\d+)?px/gi,
  /font\s*:[^;}]*\/\s*\d+(?:\.\d+)?(?:px|rem|pt)/gi,
];

/** Interlignes en unité fixe d'une ligne de `file` (chemin relatif), exceptions déduites. */
export function detect(line, file = '') {
  return fixed
    .flatMap((re) => [...line.matchAll(re)].map((m) => m[0]))
    .filter((hit) => !exceptions.some((e) => `${file}:${hit}`.includes(e)));
}

function main() {
  const found = [];
  for (const file of roots.flatMap(files)) {
    const rel = relative('.', file);
    readFileSync(file, 'utf8')
      .split('\n')
      .forEach((line, i) => {
        for (const hit of detect(line, rel)) found.push(`${rel}:${i + 1}: ${hit}`);
      });
  }

  if (found.length > 0) {
    console.error(
      `Interligne en unité fixe (texte agrandi : les lignes se chevaucheraient). Écrire un rapport sans unité :\n  ${found.join('\n  ')}`,
    );
    process.exit(1);
  }
  console.log('check-line-height : aucun interligne en px.');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
