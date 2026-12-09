# Fuda

Bibliothèque Angular du design system **Fuda** (札, « la carte »), inspiré du hanafuda : aplats de couleurs franches, liseré d'encre, dix emblèmes. Les tokens, les noms de couleurs et la documentation de chaque composant viennent du [design system](https://claude.ai/artifact/J8FezpFLFeajXXYPZzqrHB).

- 24 composants standalone, signaux, zoneless, formulaires compatibles Signal Forms
- Thèmes Jour et Nuit, WCAG 2.2 AA vérifié par des tests (contrastes des tokens, axe sur chaque story)
- Documentation vivante dans Storybook

## Installation

Fuda est publiée sur npm sous le nom `@phamelin/fuda` (le paquet `fuda` du registre est un autre projet).

```bash
npm install @phamelin/fuda @angular/cdk @fontsource/dela-gothic-one @fontsource/zen-maru-gothic
```

Dans `angular.json` (ou dans votre feuille de styles globale) :

```json
"styles": [
  "node_modules/@phamelin/fuda/styles/fuda.css",
  "node_modules/@phamelin/fuda/styles/fonts.css"
]
```

`fuda.css` contient les tokens et les fondations ; le style de chaque composant (`.scss`) est embarqué avec lui. `fonts.css` charge Dela Gothic One et Zen Maru Gothic (sous-ensembles latin et japonais) via @fontsource ; on peut le remplacer par Google Fonts.

### Alias `fuda` et installation depuis git

Depuis la 0.2.0, les points d'entrée secondaires s'importent entre eux par leur nom réel (`@phamelin/fuda/icon`…). L'alias npm `fuda@npm:@phamelin/fuda` et l'installation depuis git (le paquet y porte le nom `fuda`) ne les résolvent donc plus : un projet qui les utilisait passe à `@phamelin/fuda` (remplacer les imports `from 'fuda'` et les chemins de styles).

### Publier une version

Monter `version` dans `projects/fuda/package.json`, puis pousser le tag correspondant (`git tag v0.2.0 && git push origin v0.2.0`). Le workflow `.github/workflows/release.yml` construit, nomme le paquet `@phamelin/fuda` et le publie avec provenance. Il lit le secret de dépôt `NPM_TOKEN`.

## Utilisation

```ts
import { Component, inject, signal } from '@angular/core';
import { FdButton, FdIcon, FdTextField, FdToastService } from '@phamelin/fuda';

@Component({
  selector: 'app-nouveau-carnet',
  imports: [FdButton, FdIcon, FdTextField],
  template: `
    <fd-text-field label="Nom du carnet" [(value)]="name" hint="Visible par tes amis." />
    <button fdButton variant="primary" (click)="create()">
      <svg fdIcon="plus"></svg>Créer un carnet
    </button>
  `,
})
export class NouveauCarnet {
  protected readonly name = signal('');
  private readonly toast = inject(FdToastService);

  create() {
    this.toast.show({ tone: 'success', title: 'Carnet créé' });
  }
}
```

Avec Signal Forms : `<fd-text-field label="Nom" [formField]="carnetForm.name" />`.

### Thème Nuit

Le thème Nuit ne suit jamais la préférence système : il s'active par `data-theme="dark"` sur `<html>`, quand l'utilisateur le choisit.

```ts
inject(FdThemeService).set('dark'); // ou .toggle()
```

## Composants

| Famille               | Composants                                                                              |
| --------------------- | --------------------------------------------------------------------------------------- |
| Identité              | `fd-emblem`, `fd-avatar`, `fd-avatar-group`, `emblemFor(id)`                            |
| Actions               | `button[fdButton]`, `a[fdButton]`, `button[fdIconButton]`, `a[fdLink]`, `fd-spinner`    |
| Formulaires           | `fd-text-field`, `fd-select`, `fd-checkbox`, `fd-radio-group`, `fd-switch`              |
| Statut                | `fd-badge`, `fd-chip`, `fd-alert`, `FdToastService`, `fd-progress`                      |
| Navigation et contenu | `fd-tabs`, `fd-breadcrumb`, `a[fdCard]`, `fd-divider`, `fd-accordion`, `fd-empty-state` |
| Superpositions        | `[fdTooltip]`, `FdDialog`                                                               |

### Points d'entrée

Tout reste importable depuis `@phamelin/fuda`. Les composants qui tirent le CDK (`@angular/cdk/dialog`, `overlay`, `portal`) ont aussi un point d'entrée à eux, pour que leur code reste dans le chunk paresseux de la page qui s'en sert :

| Import                                              | Contenu                                                                                           |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `@phamelin/fuda/dialog`                             | `FdDialog`, `FdDialogFrame`, `FdDialogRef`, `FD_DIALOG_IDS`                                       |
| `@phamelin/fuda/tooltip`                            | `FdTooltip`                                                                                       |
| `@phamelin/fuda/icon`, `@phamelin/fuda/icon-button` | `FdIcon`, `FdIconButton` (séparés pour que le dialogue n'importe pas le point d'entrée principal) |

**Compatibilité** : le point d'entrée principal réexporte tout cela, donc `import { FdDialog } from '@phamelin/fuda'` continue de marcher. Mesuré avec esbuild (Angular 22), cette réexportation suffit à ranger le module du dialogue dans le chunk initial dès que le point d'entrée principal est importé quelque part au démarrage, même si la page paresseuse importe `@phamelin/fuda/dialog` : préférer néanmoins cet import, seul à profiter du découpage le jour où la réexportation sera retirée.

L'API de chaque composant est documentée dans sa story et dans son `README.md` du design system.

## Développement

Node ≥ 22.22.3.

```bash
npm ci
npm run storybook        # documentation vivante sur http://localhost:6006
npm test                 # tests unitaires
npm run lint && npm run typecheck
npm run build            # tokens, puis dist/fuda
npm run build-storybook && npm run e2e   # visuel, axe, clavier (Playwright)
```

Les conventions du projet sont dans [CLAUDE.md](CLAUDE.md).

## Licence

MIT
