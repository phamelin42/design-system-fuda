# Journal des changements

Les versions suivent [semver](https://semver.org/lang/fr/). En 0.x, une rupture monte la version mineure : une dépendance en `^0.1.x` ne passe pas seule en 0.2.0.

## 0.4.0

### Ajouts

- `input[type=range][fdSlider]` : curseur posé sur l'`<input type="range">` natif (clavier et lecteurs d'écran du navigateur). Entrées : `value` (`model`), `min`, `max`, `step`, `unit` (lue après la valeur dans `aria-valuetext`, « 40 % »), `disabled`. Implémente `FormValueControl<number>` : `[formField]` fonctionne. Cible tactile de 44 px, piste et pouce à 3:1 minimum dans les deux thèmes, focus par `--focus-ring`.
- Icônes `star` (contour) et `star-filled` (plein), pour « Ajouter aux favoris » et « Retirer des favoris ». La version pleine porte la classe `fd-icon--filled`.

### Corrections

- `fd-nav-bar` en `orientation="rail"` : le rail remplit la hauteur de son conteneur (fond et filet couraient jusqu'à la dernière entrée seulement), et ses entrées gardent la hauteur de leur contenu (le `flex: 1 1 0` de la barre du bas les écrasait en colonne, libellé réduit à quelques pixels). Une application qui contournait cela (`block-size: 100%` sur le rail, `flex: none` sur les entrées) peut retirer sa surcharge.
- Signe degré : avec Zen Maru Gothic, « ° » (U+00B0) était un petit rond au milieu d'une chasse large (« 160 °C » s'affichait « 160 ˚ C »). Une famille `Fuda Degree`, qui ne couvre que U+00B0 avec la police système (`local()` : Roboto, Arial, Helvetica, Liberation Sans, DejaVu Sans), passe en tête de `--font-text` seulement (en Dela Gothic One, le « ° » natif est un anneau épais, correct : `--font-display` n'est pas touchée) ; elle est déclarée dans `styles/base.css`, importé par `styles/fuda.css`, sans rien à ajouter dans l'application. Sans police système de ce nom, le navigateur retombe sur Zen Maru Gothic comme avant. Une application qui écrit `font-family: 'Zen Maru Gothic'` en dur n'en profite pas : elle passe par `var(--font-text)`.

## 0.3.0

Reprend la 0.2.0, jamais publiée sur npm (dernière version publiée : 0.1.0) : la rupture ci-dessous est donc à lire par qui passe de la 0.1.0 à la 0.3.0.

### Ajouts

- Composants d'application : `fd-nav-bar` avec `a[fdNavItem]` (barre d'onglets du bas ou rail vertical, pastille de notification, page courante par `aria-current="page"`), `fd-app-bar` (barre de titre collée en haut), `button[fdFab]` (bouton flottant) et `fd-sheet` (feuille du bas sur `<dialog>` natif, garde `canClose`, focus rendu à l'élément d'ouverture). Aucun n'importe `@angular/cdk` : le point d'entrée principal reste sans CDK statique.
- Huit icônes : `home`, `checklist`, `meal`, `thermometer`, `message`, `settings`, `arrow-left` et `user`.
- Marges d'encoche (`env(safe-area-inset-*)`) surchargeables par `--fd-safe-top` et `--fd-safe-bottom` ; `--fd-fab-offset` relève le bouton flottant au-dessus d'une barre d'onglets.

## 0.2.0 (non publiée)

### Rupture

- Le dialogue passe dans un point d'entrée secondaire. `FdDialog`, `FdDialogRef`, `FdDialogFrame`, `FdDialogConfig` et `FD_DIALOG_IDS` ne s'importent plus de `@phamelin/fuda` mais de `@phamelin/fuda/dialog`.
  Migration : `import { FdDialog } from '@phamelin/fuda'` devient `import { FdDialog } from '@phamelin/fuda/dialog'`.
  Gain mesuré (application Angular 22 construite par esbuild, page paresseuse qui injecte `FdDialog`) : bundle initial de 501,3 ko (0.1.0) à 477,2 ko (-24,1 ko bruts, -5,4 ko transférés) ; le dialogue et `@angular/cdk/dialog` partent dans le chunk de la page.
  Symboles déplacés (les cinq exports de l'ancien `lib/dialog`, rien d'autre) : `FdDialog` (service), `FdDialogRef` (classe), `FdDialogFrame` (composant), `FdDialogConfig` (type) et `FD_DIALOG_IDS` (jeton d'injection). Même ligne de migration pour chacun : `import { FdDialogRef, FdDialogConfig } from '@phamelin/fuda/dialog'`.
- L'alias `fuda@npm:@phamelin/fuda` et l'installation depuis git ne permettent plus d'importer le dialogue (il importe `@phamelin/fuda` par son nom réel).

### Autre

- L'infobulle (`FdTooltip`, donc `FdIconButton`) charge `@angular/cdk/overlay` et `portal` à la première ouverture au lieu de les ranger dans le bundle initial (~31 ko bruts de CDK en moins pour toute application qui pose un `FdIconButton`). Mesuré dans jeanette (0.1.0 publiée contre ce paquet, sans changement de code) : bundle initial de 399,1 ko à 368,6 ko (-30,6 ko bruts, -6,6 ko transférés).
- `FdTextField` accepte l'input `autocomplete` (WCAG 1.3.5, gestionnaires de mots de passe) ; anciennement annoncé en 0.1.1, jamais publié sur npm.
- Le README publié sur npm cite `@phamelin/fuda` (installation, styles, import).

## 0.1.1 (non publiée)

Regroupée dans la 0.2.0 : la 0.1.1 n'est jamais sortie sur npm (dernière version publiée : 0.1.0).
