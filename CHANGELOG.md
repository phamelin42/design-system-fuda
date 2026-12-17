# Journal des changements

Les versions suivent [semver](https://semver.org/lang/fr/). En 0.x, une rupture monte la version mineure : une dépendance en `^0.1.x` ne passe pas seule en 0.2.0.

## Non publié

## 0.6.3

Les cartes du thème Nuit se détachent mieux du fond (revue de design de Jeanette, V15). **Le thème Jour ne change pas** (mêmes valeurs, mêmes captures). Rien à changer dans une application.

- `surface-raised` en Nuit passe de `#342E5C` à `#3C3667` : 1,51:1 avec `surface` (1,33:1 avant). Champs, toasts, dialogues et menus, posés sur la même surface, suivent. `ink` (9,9:1), `ink-muted` (5,7:1) et toutes les couleurs de texte restent à 4,5:1 au moins sur elle.
- `line-strong` en Nuit passe de `#8D86B5` à `#948DBC` : il garde 3,5:1 au moins sur la nouvelle `surface-raised` (3,55:1 ; 3,24:1 sans ce réglage) et monte un peu sur `surface` (5,36:1, 4,90:1 avant). Il sert de bord aux champs, cases et chips et de piste au switch éteint. Le Jour ne change pas.
- Nouveau token `line-card` : bord décoratif des cartes de liste. Égal à `line` en Jour, `#544E7F` en Nuit (2,19:1 avec `surface`, contre 1,93:1 pour `line`). `fd-section` l'utilise à la place de `line` ; `line` reste inchangé pour les séparateurs.
- Test de contraste : écart `surface-raised` / `surface` d'au moins 1,5:1 en Nuit, `line-card` à 2:1, `ink`, `ink-muted` et `line-strong` sur `surface-raised`.

## 0.6.2

Interlignes sans unité : le texte agrandi ne se chevauche plus (WCAG 1.4.4, 1.4.12). Rien à changer dans une application, sauf un `line-height` en px posé par l'application elle-même, à remplacer de la même façon.

L'avatar ne rogne plus ses initiales quand le texte est agrandi : sa pastille a une taille minimale (et non plus fixe) et grandit avec elles ; la photo et l'emblème la remplissent sans en décider la taille.

## 0.6.1

Correctifs et une entrée pour les commandes de la 0.6.0, trouvés à l'usage dans Jeanette. Rien à changer dans une application qui monte de la 0.6.0.

### Ajouts

- `fd-segmented` : entrée `ariaDisabled` (comme `fd-switch`) : chaque radio porte `aria-disabled="true"`, grisé comme `disabled`, mais reste focalisable ; clic, Espace et flèches ne changent pas `value`. Une option `disabled` reste `disabled`.
- `fd-stepper` : entrée `minFractionDigits` (par défaut les décimales de `step`, comportement inchangé) : à `0`, 21 s'affiche « 21 » et 21,5 « 21,5 » ; la valeur annoncée (`<output>`) suit.

### Corrections

- `fd-segmented` : la zone touchée de chaque option fait toute la hauteur de la piste (48 px, elle en faisait 40) : la case native déborde du remplissage ; la piste et l'aspect ne changent pas.
- `fd-checkbox` : le dessin de la case (`.fd-check__box`) ne reçoit plus le pointeur. Pendant `:active` (0.6.0), il passait au-dessus de l'`<input>` et Playwright refusait `check()` (« intercepts pointer events ») ; l'`<input>` de 48 px garde toute la cible.
- `fd-chip` : la **cible** de la puce fait 48 px de haut (zone étendue de 6 px au-dessus et au-dessous, pseudo-élément) ; le dessin reste à 36 px et la mise en page ne bouge pas. **Prérequis** : la cible déborde de 6 px en haut et en bas, donc des rangées de puces qui passent à la ligne gardent un `row-gap` d'au moins 12 px, sinon une puce vole les clics de sa voisine. Une règle locale qui agrandissait la puce peut être retirée.

## 0.6.0

Rupture visuelle (0.x : une rupture monte la mineure) : surfaces, contours et cibles de 48 px de la revue de design de Jeanette du 16/12/2026, et nouvelles commandes (`fd-segmented`, `fd-menu`, `fd-stepper`, `fd-gauge`, `fd-assignee`, `fd-chip` enrichi). Lire « À faire dans une application » avant de monter de version.

### Ajouts (commandes)

- `fd-segmented` : choix unique en segments (mode d'un chauffage, filtre « Toutes / Les miennes »), pour deux à quatre options. Posé sur de vrais `<input type="radio">` : groupe radio, flèches qui choisissent et bouclent, un seul arrêt de Tab. Entrées : `legend` (nom du groupe, non dessiné), `options` (`{ value, label, disabled? }`), `value` (`model`), `disabled`. Implémente `FormValueControl<string>`. Hauteur de 48 px.
- `fd-menu` et `button[fdMenuItem]` : menu d'actions « ⋮ » sur l'API `popover` native, **sans CDK** (rien n'entre dans le bundle initial). Rôle `menu`, `aria-haspopup` et `aria-expanded` sur le déclencheur, flèches qui bouclent, Début, Fin, Échap et clic dehors (natifs), Tab qui ferme le menu et passe à l'élément suivant, focus rendu au déclencheur. Entrées de `fd-menu` : `label` (nom du déclencheur), `icon` (`more-vertical` ou `more`), `align`. Un élément `destructive` reçoit une icône de corbeille, un filet et la couleur d'erreur (jamais la couleur seule). Le panneau est placé à l'ouverture (sous le déclencheur, au-dessus s'il manque de place) et se ferme si la page défile ou change de **largeur** (pas pour la barre d'URL mobile ni le clavier virtuel). Les flèches sautent un élément `disabled` ou `aria-disabled`. Un élément de menu ne prend jamais `fdButton` ni `fdIconButton` (NG8023). Sans l'API `popover` (navigateur ancien), le menu reste fermé.
- `fd-stepper` : « − 21 ℃ + » compact, deux boutons de 48 px autour de la valeur annoncée (`<output>`). Entrées : `label` (nom du groupe), `value` (`model`), `min`, `max`, `step` (ses décimales fixent l'affichage, « 21,5 » en français), `unit`, `decreaseLabel` et `increaseLabel` (« Diminuer », « Augmenter »), `disabled`. Les flèches haut et bas changent aussi la valeur. Une borne atteinte grise le bouton par `aria-disabled` (le focus reste). `FormValueControl<number>` : `min` et `max` viennent des validateurs de Signal Forms. Les boutons pointent vers la valeur (`aria-describedby`), et une valeur hors bornes revient dans les bornes.
- `fd-gauge` : jauge d'une mesure vers un but (température vers consigne) : barre `mizu` et repère `target` sur une échelle `min`–`max`. Image pour les lecteurs d'écran : `label` dit la valeur et le but. N'affiche aucun nombre.
- `fd-assignee` : pastille d'assigné, l'initiale dans un rond (`fuji-soft` ou `asagi-soft` par `tone`) puis le nom écrit. Non interactive.
- `fd-chip` (filtre à bascule `aria-pressed`) : entrées `soft` (état actif doux, `sakura-soft` et `sakura-deep`), `icon` et `selectedIcon` (une icône en plus de la coche ; avec `selectedIcon`, l’icône d’état actif la remplace, par exemple `star` puis `star-filled` pour un filtre « favoris »).
- Icônes `more-vertical` (⋮), `minus`, `link` (chaîne), `logout` (flèche qui sort d’un cadre), `window` (fenêtre à deux battants) et `hana` (fleur à cinq pétales, pleine, au cœur en creux : `--fd-icon-cut`, `Canvas` en contraste forcé).
- Puces rapides de date (« Aujourd'hui », « Demain », « Ce week-end » avec le champ natif en repli) : pas de composant, l'application les compose avec `fd-chip` et `<input type="date">` (le calcul des dates et la langue sont les siens).

Surfaces et formes (revue de design de Jeanette, 16/12/2026). Rupture visuelle : en 0.x, elle monte la version mineure.

### À faire dans une application

- **Bouton secondaire : contour fin.** `button[fdButton]` (secondaire) passe d'un liseré de 2 px `rim` à un contour de 1,5 px `line-strong` (`ink` au survol). Seul `primary` garde les 2 px `rim`. `danger` et `success` prennent un contour fin de leur teinte d'appui (`enji-press`, `tokiwa-press`) ; `ghost` garde la même boîte (contour fin transparent, il n'apparaît qu'à l'appui). Les boutons à icône `outlined` passent aussi à 1,5 px. Le bouton fait la même hauteur (48 px) ; la largeur ne change pas.
- **Cases, radios, champs, curseur : 48 px.** `fd-checkbox` et `fd-radio-group` ont une ligne d'au moins 48 px (le dessin passe de 22 à 26 px, coins `radius-md` pour la case, cible de 48 px) ; `fd-text-field`, `fd-select` (44 px avant) et `fd-slider` (44 px avant) font 48 px. À revoir : un bouton de 48 px à côté d'un champ est enfin aligné ; une mise en page calée sur 44 px grandit de 4 px.
- **Couleurs.** `line-strong` (Jour) `#8F8499` devient `#827790` (bord des contrôles, piste de l'interrupteur) ; `ink-muted` (Jour) `#6E6788` devient `#665F81` ; en Nuit, `surface-raised` `#2B2649` devient `#342E5C`, `line` `#3D3860` devient `#4C4676` et `tokiwa` `#5FCF9C` devient `#4DBA8B` (le vert de succès est moins fluorescent). Une application qui recopiait ces valeurs en dur les met à jour.
- **Puces douces.** Les badges `soft` `enji` et `tokiwa` prennent `enji-press` et `tokiwa-press` pour le texte (6,1:1 et 6,3:1 au lieu de 4,7:1).
- **Barre d'onglets.** Libellés à 13 px (12 avant) et pastille à 12 px dans un disque de 20 px (11 px dans 18 px) : la barre peut gagner 1 à 2 px de haut.
- **Bouton flottant.** Il porte le liseré de l'action principale (2 px `rim`) ; sa taille reste 56 px.

### Ajouts

- `section[fdSection]` : carte de section à en-tête teinté (`tone` : `sakura`, `yamabuki`, `tokiwa`, `asagi`, `enji`, `fuji` ; `icon`, `heading`, `level` de 2 à 6, `count` et `countLabel`, `padded`), lien ou bouton d'action en `slot="action"`. `<section>` nommée par son titre.
- `fd-sky` : bandeau « ciel » d'un en-tête de page (nuages et fleur `aria-hidden`), avec les jetons `--sky` (rose en Jour, rose profond en Nuit) et `--on-sky`. `--fd-sky-ground` règle la couleur des nuages hors du fond de page.
- `fd-skeleton` (`line`, `block`, `circle`) : emplacement de chargement qui pulse (`aria-hidden` ; mouvement réduit : statique, par `base.css`).
- `fd-empty-state` : `emblem="hana"` (la fleur seule) et `slot="action"` facultatif (le conteneur disparaît sans action).
- `fd-badge` : entrée `icon` (statut avec pictogramme) et `a[fdBadge]`, la pastille de lien (visuel de 32 px, cible de 48 px).
- `fd-checkbox` : entrée `tone="tokiwa"` (coche verte, pour une case « faite »).
- `base.css` : `.fd-row` (ligne de liste de 48 px, état pressé sur `a`, `button`, `[role=button]`) et `.fd-fab-clearance` (marge basse d'une page à bouton flottant).
- État pressé (`:active`) sur le bouton à icône, la puce, l'onglet, l'accordéon, la case, la radio, l'onglet de la barre du bas et le bouton flottant.

### Modifications

- Contrastes : `contrast.spec.ts` impose 4,7:1 au texte des puces douces et de `ink-muted` sur `surface-sunken`, 3,5:1 à `line-strong` sur les trois surfaces, et 1,3:1 entre `surface-raised` et `surface` en Nuit.

## 0.5.0

Rupture visuelle : les cibles tactiles passent de 44 à 48 px dans toutes les applications (0.x : une rupture monte la mineure). Prend aussi la 0.4.0, pas encore publiée : à publier d'abord.

### À faire dans une application

- **Revoir les mises en page serrées.** `button[fdButton]` (taille moyenne) et `button[fdIconButton]` (taille moyenne) font 48 px au lieu de 44, et la barre de titre 64 px (au lieu de 56) : un bouton à côté d'un champ de 44 px, une rangée d'actions ou un décalage calculé sous la barre (`top` d'un second élément collant, `padding-top`) sont à contrôler à 360 et 390 px. Les tailles `sm` (36 px) et `lg` (52 px), et les boutons Fermer de l'alerte et du toast (32 px), ne changent pas.
- **Actions de `fd-app-bar`** : chaque enfant direct de `[slot=start]` et `[slot=actions]` fait au moins 48 px de haut, et Fuda place **2 rem (32 px)** entre deux d'entre eux (au lieu de 4 px). Un groupe d'actions que l'application enveloppe dans son propre `div` n'est pas concerné par cet écart : il garde son `gap`, à régler à la main (8 px suffisent à la mesure : sur un téléphone, avec Retour, un titre, un bouton de logement de 7 rem et un avatar, la barre reste sur une ligne de 65 px à 360 et 390 px ; à 32 px entre le bouton de logement et l'avatar, les actions passent sous le titre dès 360 px). Le seuil de repli (`8 em - 60 px`) est inchangé.
- **Onglet actif plein** (`fd-nav-bar`) : rien à déclarer. Pour `home`, `checklist`, `meal`, `thermometer` et `message`, l'onglet qui porte `aria-current="page"` montre la variante pleine (`<nom>-filled`) de son icône à la place du contour. Une icône sans variante pleine garde son contour. Si l'application stylisait `.fd-nav-item .fd-icon` (la pilule), la pilule est maintenant `.fd-nav-item__icon`.
- **Voile de `fd-sheet` et `fd-dialog`** : `--scrim` passe à 32 % d'opacité en Jour comme en Nuit (50 % et 70 % avant), et le voile de la Nuit devient noir (`#00000052`) : l'ancien voile violet clair atténuait peu le contenu dessous. Une application qui pose son propre voile garde ses valeurs.
- **`fd-switch`** : si l'application surchargeait la case native (`.fd-switch__input` : taille, `z-index`) pour qu'elle couvre la cible, elle retire sa surcharge (Fuda le fait). Pour un interrupteur indisponible mais lisible au clavier et par le lecteur d'écran, `ariaDisabled` remplace `disabled`.
- **Champs et curseur** : `fd-text-field`, `fd-select` et `fd-slider` restent à 44 px (hors de la décision des cibles de 48 px) : un bouton de 48 px à côté d'un champ de 44 px n'est pas aligné, à régler dans la mise en page de l'application.
- **Feuille** : une application dont la garde `canClose` demande une confirmation la verra aussi appelée quand la personne tire la feuille vers le bas. Rien d'autre à faire.

### Ajouts

- `fd-sheet` se ferme quand on tire la poignée ou l'en-tête vers le bas (pointeur : souris, doigt, stylet), par **la même garde `canClose`** que Retour, Échap, le fond et la croix. La feuille suit le pointeur par `transform` ; elle ferme à 30 % de sa hauteur ou sur un geste vif (0,5 px/ms sur 32 px au moins) ; si la garde refuse, ou si le glissé est court ou annulé, elle revient en place. Le corps garde son défilement. Avec `prefers-reduced-motion`, la feuille ne suit pas le pointeur (`--fd-drag-follow: 0` dans `base.css`) : seule la fermeture se décide, par le fondu habituel. La poignée reste décorative (`aria-hidden`, ni rôle ni `tabindex`) : le clavier et le lecteur d'écran gardent la croix. La zone de prise de la poignée fait 20 px de haut (la pastille en garde 4).
- `fd-switch` : la case native couvre toute la cible (piste et libellé, 48 px de haut au moins), au-dessus de la piste et transparente. Un clic sur la piste ou le libellé bascule ; le focus visible reste dessiné sur la piste ; Playwright la clique par `getByRole('switch')` sans `force` (elle faisait 28 px et passait sous la piste).
- `fd-switch` : entrée `ariaDisabled` (`<fd-switch ariaDisabled>`) : désactivé mais focalisable (`aria-disabled="true"`, grisé, clic et Espace ignorés, aucune valeur émise). `disabled` ne change pas.
- Contraste forcé (`forced-colors: active`) : les détails en creux d'une icône pleine prennent `Canvas`, sinon les coches de `checklist-filled` s'effacent.
- Variantes pleines `home-filled`, `checklist-filled`, `meal-filled`, `thermometer-filled` et `message-filled`. Un détail en creux (`cut` dans le tracé) prend la couleur `--fd-icon-cut` (défaut `surface-raised`) ; `fd-nav-item` la règle sur la pilule.
- Icônes de réglages : `users` (personnes), `mail` (enveloppe), `smart-home` (maison connectée), `room` (pièce, plan avec porte), `plug` (prise) et `display` (écran).

### Modifications

- Boutons à 48 px, barre de titre à 64 px, voile noir à 32 % en thème Nuit, écart de 2 rem dans les groupes d'actions de `fd-app-bar` : voir ci-dessus. Les garde-fous `e2e/stretch.spec.ts` attendent 48 px en ligne flex, en colonne flex et en cellule de grille ; `e2e/sheet-drag.spec.ts` et `e2e/app-contrast.spec.ts` sont nouveaux.

## 0.4.0

### Ajouts

- `input[type=range][fdSlider]` : curseur posé sur l'`<input type="range">` natif (clavier et lecteurs d'écran du navigateur). Entrées : `value` (`model`), `min`, `max`, `step`, `unit` (lue après la valeur dans `aria-valuetext`, « 40 % »), `disabled`. Implémente `FormValueControl<number>` : `[formField]` fonctionne. Cible tactile de 44 px, piste et pouce à 3:1 minimum dans les deux thèmes, focus par `--focus-ring`.
- Icônes `star` (contour) et `star-filled` (plein), pour « Ajouter aux favoris » et « Retirer des favoris ». La version pleine porte la classe `fd-icon--filled`.
- `--fd-safe-left` et `--fd-safe-right`, sur le même schéma que `--fd-safe-top` et `--fd-safe-bottom` (défaut : `env(safe-area-inset-left)` et `env(safe-area-inset-right)`). Lues par `fd-app-bar` (remplissage latéral), `fd-nav-bar` (barre du bas ; le rail, collé au bord gauche, ne lit que `--fd-safe-left` et s'élargit d'autant) et `fd-sheet` (en-tête et corps). En paysage, l'icône Retour, les actions et le premier et le dernier onglet ne passent plus sous l'encoche ni sous une barre système latérale. Une application qui définit déjà `--fd-safe-top` et `--fd-safe-bottom` à la main (Capacitor : `--safe-area-inset-*`) définit maintenant aussi `--fd-safe-left` et `--fd-safe-right` de la même façon ; sans définition, `env(safe-area-inset-*)` s'applique et rien n'est à faire (à 0 hors encoche, le rendu ne change pas).

### Corrections

- `fd-nav-bar` en `orientation="rail"` : le rail remplit la hauteur de son conteneur (fond et filet couraient jusqu'à la dernière entrée seulement), et ses entrées gardent la hauteur de leur contenu (le `flex: 1 1 0` de la barre du bas les écrasait en colonne, libellé réduit à quelques pixels). Une application qui contournait cela (`block-size: 100%` sur le rail, `flex: none` sur les entrées) peut retirer sa surcharge.
- Signe degré : avec Zen Maru Gothic, « ° » (U+00B0) était un petit rond au milieu d'une chasse large (« 160 °C » s'affichait « 160 ˚ C »). Une famille `Fuda Degree`, qui ne couvre que U+00B0 avec la police système (`local()` : Roboto, Arial, Helvetica, Liberation Sans, DejaVu Sans), passe en tête de `--font-text` seulement (en Dela Gothic One, le « ° » natif est un anneau épais, correct : `--font-display` n'est pas touchée) ; elle est déclarée dans `styles/base.css`, importé par `styles/fuda.css`, sans rien à ajouter dans l'application. Sans police système de ce nom, le navigateur retombe sur Zen Maru Gothic comme avant. Une application qui écrit `font-family: 'Zen Maru Gothic'` en dur n'en profite pas : elle passe par `var(--font-text)`.
- Texte agrandi par le système (WCAG 1.4.4) : `button[fdButton]`, `button[fdIconButton]`, `fd-chip`, `fd-badge` et les champs (`fd-input`) n'ont plus de hauteur (ni de largeur, pour le bouton à icône) fixe mais un minimum (44, 36 ou 52 px pour un bouton ; 36 px pour une puce ; 22 px pour un badge ; 44 px pour un champ ; 44 ou 36 px pour un bouton à icône), avec `block-size: fit-content` pour ne pas s'étirer dans une ligne flex, une colonne flex ou une cellule de grille comme le faisait une taille `auto` (tailles contrôlées contre la version 0.4.0 dans les trois cas). Un libellé long, comme « Générer la liste de courses », passe à la ligne entre les mots (`white-space: normal`, centré) et le bouton grandit ; l'icône d'un bouton garde sa taille. L'interligne suit la taille du texte (`max(<valeur d'avant>, 1,428 em)`). Tailles à 100 % identiques à la 0.4.0 pour un élément seul, en ligne flex, en colonne flex et en cellule de grille assez large ; ce qui change : **un bouton se replie sur deux lignes dans un conteneur trop étroit pour son libellé** (au lieu de déborder, `nowrap`), et sa hauteur suit. **Une surcharge de `height` ou de `width` posée par une application sur un de ces composants est désormais battue par les minimums** : elle passe par `min-block-size` et `min-inline-size` (les boutons Fermer de l'alerte et du toast, à 32 px, sont adaptés). Une application qui forçait `white-space: nowrap` pour le même défaut peut retirer sa surcharge.
- `fd-nav-bar` : le libellé d'un onglet ne se coupe plus au milieu d'un mot (« Accu / eil »). Il passe à la ligne entre les mots, sur deux lignes au plus ; une troisième ligne finit par « … » et un mot plus large que l'onglet (texte à 200 %) par « … » au lieu d'être scindé, son nom complet restant dans la page, donc lu en entier (« Accueil » devient « Acc… » sur un onglet de 78 px à 200 %). Fuda ne réserve pas d'espace sous le contenu pour la barre fixe : une application qui le fait avec une constante (`4.5rem`) vérifie qu'elle suit la hauteur de la barre à texte agrandi.
- `fd-nav-bar` en rail : il s'élargit de `--fd-safe-left` (112 px + la marge). Une application qui décale son contenu d'une marge fixe de 112 px lit la largeur réelle du rail (ou `--fd-safe-left`).
- `fd-app-bar` : à texte agrandi, le titre n'est plus rogné ni réduit à « Week… ». Il passe à la ligne entre les mots, deux lignes au plus (au-delà, « … »), sans hauteur fixe : la barre grandit, et l'interligne suit la taille du texte pour ne couper aucun glyphe. Quand le titre n'a plus la place d'au moins `8 em - 60 px` (100 px à 100 %, 260 px à 200 %), les actions passent sur une seconde ligne, à droite, au lieu d'écraser le titre : sur un téléphone à 100 %, avec Retour, un titre et un nom de logement de 7 rem plus un avatar, la barre reste sur une ligne de 61 px (contrôlé à 360 et 390 px). Un titre long qui finissait en « … » sur une ligne s'affiche sur deux lignes si la place le permet (captures de la story `AppBar` régénérées). **Hauteur de la barre** : elle est `position: sticky` dans le flux, sa hauteur n'est plus constante (56 px à 100 %, davantage à texte agrandi). Une application qui réserve une hauteur fixe sous elle (décalage `top` d'un second élément collant, `padding-top` du contenu) ne peut pas la déduire d'une variable CSS de Fuda : elle place cet élément dans le flux sous la barre, ou lit la hauteur réelle par un `ResizeObserver` sur `fd-app-bar` et la range dans sa propre variable.
- `fd-nav-bar` : le focus d'un onglet est tracé à l'intérieur (ombre `inset` de 3 px, `--focus`, 5,5:1 en Jour et 7,2:1 en Nuit sur `surface-raised`). L'ombre extérieure de `--focus-ring` sortait de l'écran pour le premier et le dernier onglet.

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
