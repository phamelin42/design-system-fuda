# Journal des changements

Les versions suivent [semver](https://semver.org/lang/fr/). En 0.x, une rupture monte la version mineure : une dépendance en `^0.1.x` ne passe pas seule en 0.2.0.

## Non publié

### Ajouts

- `--fd-safe-left` et `--fd-safe-right`, sur le même schéma que `--fd-safe-top` et `--fd-safe-bottom` (défaut : `env(safe-area-inset-left)` et `env(safe-area-inset-right)`). Lues par `fd-app-bar` (remplissage latéral), `fd-nav-bar` (barre du bas ; le rail, collé au bord gauche, ne lit que `--fd-safe-left` et s'élargit d'autant) et `fd-sheet` (en-tête et corps). En paysage, l'icône Retour, les actions et le premier et le dernier onglet ne passent plus sous l'encoche ni sous une barre système latérale. Une application qui définit déjà `--fd-safe-top` et `--fd-safe-bottom` à la main (Capacitor : `--safe-area-inset-*`) définit maintenant aussi `--fd-safe-left` et `--fd-safe-right` de la même façon ; sans définition, `env(safe-area-inset-*)` s'applique et rien n'est à faire (à 0 hors encoche, le rendu ne change pas).

### Corrections

- Texte agrandi par le système (WCAG 1.4.4) : `button[fdButton]`, `button[fdIconButton]`, `fd-chip`, `fd-badge` et les champs (`fd-input`) n'ont plus de hauteur (ni de largeur, pour le bouton à icône) fixe mais un minimum (44, 36 ou 52 px pour un bouton ; 36 px pour une puce ; 22 px pour un badge ; 44 px pour un champ ; 44 ou 36 px pour un bouton à icône), avec `block-size: fit-content` pour ne pas s'étirer dans une ligne flex, une colonne flex ou une cellule de grille comme le faisait une taille `auto` (tailles contrôlées contre la version 0.4.0 dans les trois cas). Un libellé long, comme « Générer la liste de courses », passe à la ligne entre les mots (`white-space: normal`, centré) et le bouton grandit ; l'icône d'un bouton garde sa taille. L'interligne suit la taille du texte (`max(<valeur d'avant>, 1,428 em)`). Tailles à 100 % identiques à la 0.4.0 pour un élément seul, en ligne flex, en colonne flex et en cellule de grille assez large ; ce qui change : **un bouton se replie sur deux lignes dans un conteneur trop étroit pour son libellé** (au lieu de déborder, `nowrap`), et sa hauteur suit. **Une surcharge de `height` ou de `width` posée par une application sur un de ces composants est désormais battue par les minimums** : elle passe par `min-block-size` et `min-inline-size` (les boutons Fermer de l'alerte et du toast, à 32 px, sont adaptés). Une application qui forçait `white-space: nowrap` pour le même défaut peut retirer sa surcharge.
- `fd-nav-bar` : le libellé d'un onglet ne se coupe plus au milieu d'un mot (« Accu / eil »). Il passe à la ligne entre les mots, sur deux lignes au plus ; une troisième ligne finit par « … » et un mot plus large que l'onglet (texte à 200 %) par « … » au lieu d'être scindé, son nom complet restant dans la page, donc lu en entier (« Accueil » devient « Acc… » sur un onglet de 78 px à 200 %). Fuda ne réserve pas d'espace sous le contenu pour la barre fixe : une application qui le fait avec une constante (`4.5rem`) vérifie qu'elle suit la hauteur de la barre à texte agrandi.
- `fd-nav-bar` en rail : il s'élargit de `--fd-safe-left` (112 px + la marge). Une application qui décale son contenu d'une marge fixe de 112 px lit la largeur réelle du rail (ou `--fd-safe-left`).
- `fd-app-bar` : à texte agrandi, le titre n'est plus rogné ni réduit à « Week… ». Il passe à la ligne entre les mots, deux lignes au plus (au-delà, « … »), sans hauteur fixe : la barre grandit, et l'interligne suit la taille du texte pour ne couper aucun glyphe. Quand le titre n'a plus la place d'au moins `8 em - 60 px` (100 px à 100 %, 260 px à 200 %), les actions passent sur une seconde ligne, à droite, au lieu d'écraser le titre : sur un téléphone à 100 %, avec Retour, un titre et un nom de logement de 7 rem plus un avatar, la barre reste sur une ligne de 61 px (contrôlé à 360 et 390 px). Un titre long qui finissait en « … » sur une ligne s'affiche sur deux lignes si la place le permet (captures de la story `AppBar` régénérées). **Hauteur de la barre** : elle est `position: sticky` dans le flux, sa hauteur n'est plus constante (56 px à 100 %, davantage à texte agrandi). Une application qui réserve une hauteur fixe sous elle (décalage `top` d'un second élément collant, `padding-top` du contenu) ne peut pas la déduire d'une variable CSS de Fuda : elle place cet élément dans le flux sous la barre, ou lit la hauteur réelle par un `ResizeObserver` sur `fd-app-bar` et la range dans sa propre variable.
- `fd-nav-bar` : le focus d'un onglet est tracé à l'intérieur (ombre `inset` de 3 px, `--focus`, 5,5:1 en Jour et 7,2:1 en Nuit sur `surface-raised`). L'ombre extérieure de `--focus-ring` sortait de l'écran pour le premier et le dernier onglet.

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
