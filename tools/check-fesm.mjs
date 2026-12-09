// Échoue si le FESM principal de la bibliothèque importe statiquement le CDK « overlay », « portal »
// ou « dialog ».
// Pourquoi : Fuda est livré en un seul fichier par entrée ; un import statique range du CDK
// dans le chunk initial de toute application qui pose un FdIconButton (overlay et portal, via
// FdTooltip : ~50 ko) ou un FdButton (dialog : ~24 ko, d'où l'entrée secondaire `dialog`).
// Les `import('…')` dynamiques sont permis : c'est justement le chargement à la demande.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const INTERDITS = ['@angular/cdk/overlay', '@angular/cdk/portal', '@angular/cdk/dialog'];
const dossier = process.argv[2] ?? 'dist/fuda/fesm2022';

// Seul le principal : une entrée secondaire (ex. `dialog`) peut garder ses dépendances du CDK.
const fichiers = readdirSync(dossier).filter((f) => f === 'phamelin-fuda.mjs');
if (fichiers.length === 0) {
  console.error(
    `check-fesm : phamelin-fuda.mjs absent de ${dossier} (lancer « npm run build » d'abord)`,
  );
  process.exit(1);
}

const echecs = [];
for (const fichier of fichiers) {
  const source = readFileSync(join(dossier, fichier), 'utf8');
  // `import … from 'x'`, `export … from 'x'` et `import 'x'` ; pas `import('x')`.
  const statique = /(?:^|\n)\s*(?:import|export)\s+(?:[^'"();]*?\s+from\s+)?['"]([^'"]+)['"]/g;
  for (const [, module] of source.matchAll(statique)) {
    if (INTERDITS.includes(module)) echecs.push(`${fichier} : import statique de ${module}`);
  }
}

if (echecs.length > 0) {
  console.error(`check-fesm : le CDK ne doit pas être importé statiquement.\n${echecs.join('\n')}`);
  process.exit(1);
}
console.log(
  `check-fesm : OK (${fichiers.join(', ')} sans import statique de ${INTERDITS.join(', ')})`,
);
