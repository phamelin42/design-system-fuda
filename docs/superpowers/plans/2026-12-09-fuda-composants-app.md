# Fuda 0.3.0, composants d'application : plan d'implémentation (T60)

> **Pour les agents :** sous-skill requis : superpowers:subagent-driven-development (recommandé) ou
> superpowers:executing-plans. Les étapes se cochent (`- [ ]`).

**But.** Ajouter à Fuda ce qu'il faut à une app mobile : la barre d'onglets du bas (ou rail), la barre de titre,
le bouton flottant, la feuille du bas et huit icônes. Publier le tout en 0.3.0.

**Architecture.** Quatre composants standalone sans CDK dans le point d'entrée principal :

- `fd-nav-bar` et `a[fdNavItem]` ;
- `fd-app-bar` ;
- `button[fdFab]` ;
- `fd-sheet`, sur `<dialog>` natif.

Chacun a son dossier sous `projects/fuda/src/lib/` (`.ts`, `.html`, `.scss`, `.spec.ts`), une story dans
`projects/fuda/stories/<famille>/`, des captures Jour et Nuit et l'audit axe automatique des stories.

**Pile.** Angular 22 (signaux, zoneless), Vitest par `ng test`, Storybook, Playwright avec les captures et axe.

**Spec.** `docs/adr-008-interface-app.md` du dépôt `jeanette`, section « Ce qui va dans Fuda » (copie :
`/tmp/claude-0/s/351516752238/scratchpad/adr-008-interface-app.md`).

## Contraintes globales

- Dépôt `phamelin42/design-system-fuda`, branche `t60-composants-app` depuis `origin/main` (05bfb63, version
  0.2.0 jamais publiée), worktree `/home/user/fuda-t60`.
- Règles de `CLAUDE.md` du dépôt Fuda :
  - `ViewEncapsulation.None` ;
  - `templateUrl` et `styleUrl` séparés ;
  - hôte avec `display` explicite ;
  - tokens seulement (px de géométrie admis comme les 44 px des boutons) ;
  - BEM `fd-` ;
  - booléens avec `booleanAttribute` ;
  - sélecteur sur élément natif avec `eslint-disable-next-line @angular-eslint/component-selector` expliqué ;
  - textes Storybook en anglais, libellés ARIA intégrés en français ;
  - une story par composant (`export const Default: StoryObj = { name: '<Composant>' }`), un contrôle par
    `input` (helpers de `stories/controls.ts`).
- **Aucun import de `@angular/cdk`** dans ces composants : `npm run build` lance `check:fesm`, qui doit rester vert.
- Chaque `.scss` pèse au plus 4 Ko (`wc -c`). Le budget n'est pas branché dans Fuda : le vérifier à la main et le dire dans la PR.
- Cibles de 48 px dans la barre d'onglets, de 44 px ailleurs. Focus visible par `box-shadow: var(--focus-ring)`.
  Contraste de 4,5:1 en Jour et en Nuit (`data-theme="dark"`), jamais `prefers-color-scheme`.
- Mouvement : `transform` et `opacity` seulement, durées `--duration-*`, courbes `--ease-*`. Le mouvement réduit est
  traité **dans le bloc global de `projects/fuda/src/styles/base.css`** (fondu seul pour la feuille), pas dans le
  `.scss` du composant.
- Marges d'encoche : `env(safe-area-inset-*, 0px)`, surchargeables par une custom property du composant (l'app
  Capacitor peut fournir `--safe-area-inset-*`). Exemple :
  `padding-top: max(var(--space-2), var(--fd-safe-top, env(safe-area-inset-top, 0px)))`.
- Version 0.3.0 dans `projects/fuda/package.json`. `CHANGELOG.md` gagne une section `## 0.3.0` qui reprend les
  changements de 0.2.0 (non publiée) plus les ajouts. Le tableau des composants de `README.md` est mis à jour.
- **Captures de référence.** Uniquement avec le Chromium qu'épingle `@playwright/test` :
  - lancer `npx playwright --version`, puis `npx playwright install --dry-run chromium`, et comparer à
    `/opt/pw-browsers` (ne jamais lancer `playwright install`) ;
  - si la version diffère, ne génère pas les captures. Pousse sans elles, laisse la CI échouer sur les captures
    manquantes, télécharge l'artefact `playwright-diffs`
    (`gh api repos/phamelin42/design-system-fuda/actions/runs/<id>/artifacts`, puis `…/artifacts/<id>/zip`),
    relis chaque image, puis versionne-la sous `e2e/__screenshots__/`. Dis-le dans la PR.
- Commits en français à l'impératif, terminés par les deux lignes de signature du brief
  `/tmp/claude-0/s/351516752238/scratchpad/brief-vague-ui.md`. Le corps de PR se termine par le pied de page de ce même brief.

## Points de relecture

1. **Feuille fermée par Échap, par le fond ou par Retour pendant qu'un champ est rempli.** La garde `canClose` est
   consultée à chaque tentative ; l'événement natif `cancel` est empêché tant qu'elle n'a pas répondu (test dans
   la tâche 4).
2. **Focus.** À l'ouverture, il entre dans la feuille ; à la fermeture, il revient à l'élément qui l'a ouverte, même
   si la fermeture vient du programme (`open.set(false)`). Tests e2e clavier de la tâche 4.
3. **L'onglet actif ne se lit pas qu'à la couleur.** Il y a aussi un indicateur de forme et une graisse, et
   `aria-current="page"` (test de la tâche 2, et axe).
4. **Pastille.** Le nombre est caché aux lecteurs d'écran (`aria-hidden`) et remplacé par `badgeLabel`, lu dans le
   lien. Elle n'apparaît pas si `badge` vaut 0 ou `null` (tâche 2).
5. **Rail vertical à 1 280 px et barre à 320 px, sans défilement horizontal**, avec un libellé long
   (« Maison et appareils ») qui passe à la ligne ou s'ellipse sans sortir de la cible (tâche 2, story avec un
   libellé long).

---

### Tâche 1 : les huit icônes

**Fichiers.**

- Modifier : `projects/fuda/src/lib/icon/icon.ts` (objet `ICONS`).
- Modifier : `projects/fuda/stories/controls.ts`. `ICON_NAMES` doit lister toutes les icônes, `chevron-right` et
  `chevron-down` compris.
- Créer : `projects/fuda/src/lib/icon/icon.spec.ts`.

**Interfaces.** Produit : `FdIconName` gagne `home`, `checklist`, `meal`, `thermometer`, `message`, `settings`,
`arrow-left` et `user`.

- [ ] **Étape 1 : écrire le test.** `icon.spec.ts` contient deux tests.
  - « chaque icône rend au moins un tracé » : une boucle sur **tous** les noms de `ICON_NAMES`. Chaque nom monte
    `<svg [fdIcon]="nom"></svg>` dans un composant hôte, puis attend `querySelectorAll('path').length >= 1` et
    `getAttribute('viewBox') === '0 0 24 24'`.
  - « ICON_NAMES couvre exactement ICONS » : exporter `ICONS` depuis `icon.ts` (export nommé, sans le réexporter
    dans `public-api`), puis
    `expect([...ICON_NAMES].sort()).toEqual(Object.keys(ICONS).sort())`.
- [ ] **Étape 2 : vérifier l'échec.** `npm test` échoue sur le nom `home` inconnu, ou sur la liste incomplète.
- [ ] **Étape 3 : ajouter les tracés.**
  - Grille de 24, trait de 2, même style que les 14 icônes existantes.
  - Regarder d'abord d'où viennent les tracés existants. S'ils reprennent Lucide (licence ISC), ajouter
    la notice de licence au dépôt (`LICENSES/lucide.txt` ou équivalent) et citer la source dans le commentaire de
    `ICONS`. Sinon, dessiner des tracés simples à soi.
  - Correspondances :
    - `home` : maison ;
    - `checklist` : liste cochée ;
    - `meal` : assiette et couverts ;
    - `thermometer` ;
    - `message` : bulle ;
    - `settings` : engrenage ;
    - `arrow-left` ;
    - `user` : buste.
- [ ] **Étape 4 : vérifier le succès.** `npm test` passe.
- [ ] **Étape 5 : commiter**, avec le message « Ajoute huit icônes pour la navigation d'une app ».

### Tâche 2 : `fd-nav-bar` et `a[fdNavItem]`

**Fichiers.**

- Créer, dans `projects/fuda/src/lib/nav-bar/` : `nav-bar.ts`, `nav-bar.html`, `nav-bar.scss`, `nav-item.ts`,
  `nav-item.html` et `nav-bar.spec.ts`.
- Créer `projects/fuda/stories/navigation/nav-bar.stories.ts`.
- Modifier `projects/fuda/src/public-api.ts`.

**Interfaces.** Produit :

- `FdNavBar`, sélecteur `fd-nav-bar`, `templateUrl` qui rend `<nav class="fd-nav-bar__nav" [attr.aria-label]="label()"><ng-content /></nav>`.
  - `label = input.required<string>()`
  - `orientation = input<FdNavBarOrientation>('bar')`, avec `type FdNavBarOrientation = 'bar' | 'rail'`
  - classes d'hôte `fd-nav-bar` et `fd-nav-bar--rail`
- `FdNavItem`, sélecteur `a[fdNavItem]`.
  - `icon = input.required<FdIconName>()`
  - `badge = input<number | null>(null)`
  - `badgeLabel = input<string | null>(null)`
  - Gabarit : l'icône `svg[fdIcon]`, puis `<span class="fd-nav-item__label"><ng-content /></span>`. Si
    `badge() > 0` : `<span class="fd-nav-item__badge" aria-hidden="true">{{ badge() }}</span>`, et le texte de
    `badgeLabel()` dans la classe « lecteur d'écran seulement » de Fuda (la chercher dans `base.css`, sinon
    l'ajouter là).
  - L'état actif vient de **`aria-current="page"`**, posé par le consommateur
    (`routerLinkActive` + `ariaCurrentWhenActive="page"`). Le style cible `.fd-nav-item[aria-current='page']` :
    pastille de fond derrière l'icône, libellé en gras, couleur `--sakura-deep`.

- [ ] **Étape 1 : écrire les tests de `nav-bar.spec.ts`**, sur un hôte avec trois `a[fdNavItem]`, dont un avec
      `aria-current="page"`.
  - « rend un nav nommé » : `getByRole`-équivalent `querySelector('nav')?.getAttribute('aria-label') === 'Sections'`.
  - « la pastille n'apparaît qu'au-dessus de zéro » : `badge` 0 → aucun `.fd-nav-item__badge`. `badge` 3 → texte `3`
    `aria-hidden="true"`, et le `textContent` du lien contient `badgeLabel` (« 3 alertes »).
  - « l'orientation rail pose sa classe » : `classList.contains('fd-nav-bar--rail')`.
- [ ] **Étape 2 : vérifier l'échec**, puis **étape 3 : implémenter**.
  - `bar` : fixée en bas, `display: flex`, éléments de largeur égale, `padding-bottom` avec l'inset bas.
  - `rail` : colonne verticale, largeur de géométrie. Le consommateur la positionne.
  - Cibles de 48 px de hauteur au moins.
  - Libellé long : `text-align: center`, deux lignes au plus, puis ellipse, sans jamais déborder de l'élément.
- [ ] **Étape 4 : écrire la story** `Navigation/NavBar`.
  - Contrôles : `orientation` (`choice`), `badge` (`count(0, 99)`), `badgeLabel` (`text`) et `label` (`text`).
  - Cinq éléments : Home, Tasks, Meals, House, Wall, avec les icônes de la tâche 1. Le deuxième porte
    `aria-current="page"`. Le dernier libellé est long (« Wall and announcements »).
- [ ] **Étape 5 : vérifier.**
  - `npm test`, puis `npm run build` : `check:fesm` doit rester vert.
  - `npm run build-storybook`.
  - `npm run e2e -- --grep nav-bar` : axe Jour et Nuit sans violation. Captures selon les contraintes globales.
- [ ] **Étape 6 : commiter**, avec le message « Ajoute la barre d'onglets et le rail (fd-nav-bar) ».

### Tâche 3 : `fd-app-bar` et `button[fdFab]`

**Fichiers.**

- Créer `projects/fuda/src/lib/app-bar/` : `app-bar.ts`, `.html`, `.scss`, `.spec.ts`.
- Créer `projects/fuda/src/lib/fab/` : `fab.ts`, `.html`, `.scss`, `.spec.ts`.
- Stories : `projects/fuda/stories/navigation/app-bar.stories.ts` et `projects/fuda/stories/actions/fab.stories.ts`.
- Modifier `public-api.ts`.

**Interfaces.** Produit :

- `FdAppBar`, sélecteur `fd-app-bar`, sans entrée. Gabarit :
  `<div class="fd-app-bar__start"><ng-content select="[slot=start]" /></div><div class="fd-app-bar__title"><ng-content /></div><div class="fd-app-bar__actions"><ng-content select="[slot=actions]" /></div>`.
  - Hôte en `display: flex`, `position: sticky; top: 0`, `z-index: var(--layer-sticky)`, avec l'inset haut.
  - Le titre s'ellipse sur une ligne. Le consommateur y met un `<h1>` ou un texte.
- `FdFab`, sélecteur `button[fdFab]`.
  - `label = input.required<string>()`, rendu en `aria-label` sur l'hôte.
  - Contenu projeté : l'icône.
  - Rond de 56 px, `--shadow-float`, couleurs `--sakura` / `--on-sakura`.
  - `position: fixed`, `inset-inline-end: var(--space-4)`,
    `bottom: calc(var(--fd-fab-offset, 0px) + var(--space-4) + env(safe-area-inset-bottom, 0px))`. Le consommateur
    règle `--fd-fab-offset` à la hauteur de sa barre d'onglets.

- [ ] **Étape 1 : écrire les tests.**
  - « l'app bar projette début, titre et actions dans l'ordre » : `children` de l'hôte dans l'ordre start, title,
    actions, chacun avec son contenu.
  - « le FAB porte son nom accessible » : `getAttribute('aria-label') === 'Ajouter un todo'`, `type` vaut `button`
    par défaut si le consommateur ne l'a pas posé.
- [ ] **Étape 2 : vérifier l'échec**, puis **étape 3 : implémenter**.
- [ ] **Étape 4 : écrire les stories.**
  - `Navigation/AppBar` : bouton retour `arrow-left` en `slot=start`, titre long, deux actions `fdIconButton`.
  - `Actions/Fab` : contrôle `label`. La story place le FAB dans un cadre en position relative, pour que la capture
    le montre.
- [ ] **Étape 5 : vérifier**, comme à l'étape 5 de la tâche 2, puis **étape 6 : commiter** avec le message
      « Ajoute la barre de titre et le bouton flottant ».

### Tâche 4 : `fd-sheet`, feuille du bas sur `<dialog>` natif

**Fichiers.**

- Créer `projects/fuda/src/lib/sheet/` : `sheet.ts`, `.html`, `.scss`, `.spec.ts`.
- Créer `projects/fuda/stories/overlays/sheet.stories.ts`.
- Modifier `projects/fuda/src/styles/base.css` : bloc mouvement réduit global et keyframes.
- Modifier `e2e/keyboard.spec.ts` et `e2e/motion.spec.ts`.
- Modifier `public-api.ts`.

**Interfaces.** Produit `FdSheet`, sélecteur `fd-sheet`.

- `open = model<boolean>(false)`
- `label = input.required<string>()` : titre visible en `<h2>`, et `aria-labelledby` du dialogue.
- `closeLabel = input('Fermer')`
- `canClose = input<() => boolean | Promise<boolean>>(() => true)`
- `closed = output<void>()`
- Gabarit : `<dialog class="fd-sheet" [attr.aria-labelledby]="titreId">`, poignée décorative `aria-hidden`, en-tête
  avec le `<h2>` et le bouton Fermer `fdIconButton` à l'icône `close`, puis `<ng-content />`.

**Comportement.**

- `open()` passe à `true` : on mémorise `document.activeElement`, puis `dialog.showModal()`.
- `open()` passe à `false`, par le programme : sortie animée, puis `dialog.close()`, retour du focus à l'élément
  mémorisé et `closed.emit()`. La garde n'est pas consultée.
- Échap (événement `cancel`, toujours `preventDefault()`), clic sur le fond (cible = le `<dialog>` lui-même) ou
  bouton Fermer : si `await canClose()` vaut `true`, alors `open.set(false)`.

- [ ] **Étape 1 : écrire les tests.** jsdom n'a ni `showModal` ni `close` : les poser sur
      `HTMLDialogElement.prototype` en `beforeAll`, comme le fait Jeanette.
  - « open à true ouvre le dialogue » : `showModal` est appelé une fois et `dialog.open` est vrai.
  - « Échap consulte la garde » : `canClose` renvoie `false`, on déclenche `cancel`. Le dialogue reste ouvert,
    `open()` reste `true` et l'événement a `defaultPrevented`.
  - « la garde qui accepte ferme et émet » : `canClose` est asynchrone et rend `true`. Après le clic sur Fermer, on
    obtient `open() === false` et `closed` émis une fois, après les faux temporisateurs ou `animationend`.
  - « fermer par le programme ne consulte pas la garde ».
- [ ] **Étape 2 : vérifier l'échec**, puis **étape 3 : implémenter.**
  - Entrée par `transform: translateY(100%)` vers 0, avec `--duration-base` et `--ease-kaze`.
  - Sortie avec `--ease-chiru`, et un repli `setTimeout` si `animationend` n'arrive pas, comme `FdDialogRef`.
  - Fond `::backdrop` en `--scrim`.
  - Largeur pleine jusqu'à 600 px, puis centrée et bornée.
  - Hauteur bornée, défilement interne, marge d'inset bas.
  - Dans le bloc `@media (prefers-reduced-motion: reduce)` de `base.css`, ajouter
    `.fd-sheet { animation-name: fd-fade; }` (et `fd-fade-out` pour la sortie).
- [ ] **Étape 4 : écrire les e2e.**
  - `keyboard.spec.ts` : ouvrir la feuille depuis un bouton de la story. Le focus est dans la feuille. Tab reste dans
    la feuille. Échap ferme. Le focus revient sur le bouton.
  - `motion.spec.ts` : en mouvement réduit, `animationName` de `.fd-sheet[open]` vaut `fd-fade`.
- [ ] **Étape 5 : écrire la story** `Overlays/Sheet`.
  - Contrôles `label`, `closeLabel` et `open` (`bool`, vrai par défaut pour la capture et l'audit axe de la feuille
    ouverte).
  - Contenu : un court formulaire avec un champ `FdTextField` et un bouton.
- [ ] **Étape 6 : vérifier.** `npm test`, `npm run lint`, `npm run typecheck`, `npm run build` (`check:fesm`),
      `npm run build-storybook`, puis `npm run e2e` complet. Captures selon les contraintes globales.
- [ ] **Étape 7 : commiter**, avec le message « Ajoute la feuille du bas sur dialog natif (fd-sheet) ».

### Tâche 5 : version 0.3.0 et PR

**Fichiers.** Modifier `projects/fuda/package.json` (`0.3.0`), `CHANGELOG.md` et `README.md` (tableau des
composants, section des points d'entrée inchangée).

- [ ] **Étape 1 : écrire `## 0.3.0`.**
  - Ajouts : les quatre composants et les huit icônes.
  - Rappel : contient la rupture de 0.2.0 (dialogue dans `@phamelin/fuda/dialog`), jamais publiée.
  - L'en-tête `## 0.2.0` devient « (non publiée) ».
- [ ] **Étape 2 : relancer toutes les étapes de `.github/workflows/ci.yml`**, et noter les sorties résumées :
      `npm ci`, lint, typecheck, test, build, build-storybook, e2e.
- [ ] **Étape 3 : commiter et ouvrir la PR.**
  - Commit : « Passe la version à 0.3.0 ».
  - PR vers `main` avec le skill `pr`. Captures relues, poids des `.scss`.
  - Section « Publication » : Phil ou son agent Aside pousse le tag `v0.3.0` sur le commit de fusion.
    `release.yml` se déclenche sur `v*` et refuse un tag différent de la version.
