# Journal des changements

Les versions suivent [semver](https://semver.org/lang/fr/). En 0.x, une rupture monte la version mineure : une dépendance en `^0.1.x` ne passe pas seule en 0.2.0.

## 0.2.0

### Rupture

- Le dialogue passe dans un point d'entrée secondaire. `FdDialog`, `FdDialogRef`, `FdDialogFrame`, `FdDialogConfig` et `FD_DIALOG_IDS` ne s'importent plus de `@phamelin/fuda` mais de `@phamelin/fuda/dialog`.
  Migration : `import { FdDialog } from '@phamelin/fuda'` devient `import { FdDialog } from '@phamelin/fuda/dialog'`.
  Gain mesuré (application Angular 22 construite par esbuild, page paresseuse qui injecte `FdDialog`) : bundle initial de 501,3 ko à 477,2 ko (-24,1 ko bruts, -5,4 ko transférés) ; le dialogue et `@angular/cdk/dialog` partent dans le chunk de la page.
- L'alias `fuda@npm:@phamelin/fuda` et l'installation depuis git ne permettent plus d'importer le dialogue (il importe `@phamelin/fuda` par son nom réel).

### Autre

- Le README publié sur npm cite `@phamelin/fuda` (installation, styles, import).

## 0.1.1

- Ajoute l'input `autocomplete` à `FdTextField` (WCAG 1.3.5, gestionnaires de mots de passe).
