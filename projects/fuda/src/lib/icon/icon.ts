import { Component, computed, input, ViewEncapsulation } from '@angular/core';

interface IconShape {
  paths: string[];
  circle?: [cx: number, cy: number, r: number];
  strokeWidth?: number;
  /** Remplie de la couleur courante (état « actif » d'une icône bascule). */
  filled?: true;
  /**
   * Détails d'une icône pleine, tracés en creux : ils prennent la couleur du fond (`--fd-icon-cut`, par défaut
   * `surface-raised`) pour se détacher du remplissage. Sur un autre fond, l'application définit la variable.
   */
  cut?: string[];
  /** Disque plein en creux (centre d'une fleur) : couleur `--fd-icon-cut`, comme `cut`. */
  disc?: [cx: number, cy: number, r: number];
}

const STAR = 'M12 3.5l2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6-4.4-4.2 6-.8z';

/** Tracés des planches de référence (grille 24px, trait de 2px). Lucide reste le plus proche en substitution. */
export const ICONS = {
  plus: { paths: ['M12 5v14M5 12h14'] },
  trash: {
    paths: ['M4 7h16M10 11v6M14 11v6M6 7l1 12.2A2 2 0 0 0 9 21h6a2 2 0 0 0 2-1.8L18 7M9 7V4.5h6V7'],
  },
  close: { paths: ['M6.5 6.5l11 11M17.5 6.5l-11 11'] },
  check: { paths: ['M5 12.5l4.5 4.5L19 7.5'] },
  info: { paths: ['M12 11v6M12 7.2v.3'] },
  warning: { paths: ['M12 6.5v7M12 17.5v.3'] },
  edit: { paths: ['M4 20h4L19.5 8.5l-4-4L4 16v4zM13.5 6.5l4 4'] },
  share: {
    paths: [
      'M12 4v11M7.5 8.5L12 4l4.5 4.5M5 13v5.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V13',
    ],
  },
  heart: {
    paths: [
      'M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z',
    ],
  },
  more: { paths: ['M5 12h.01M12 12h.01M19 12h.01'], strokeWidth: 3 },
  // Menu d'actions (`fd-menu`) : trois points à la verticale.
  'more-vertical': { paths: ['M12 5h.01M12 12h.01M12 19h.01'], strokeWidth: 3 },
  minus: { paths: ['M5 12h14'] },
  logout: { paths: ['M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3', 'M16 8l4 4-4 4', 'M20 12H9'] },
  search: { paths: ['M20 20l-4.2-4.2'], circle: [11, 11, 6.5] },
  pin: {
    paths: ['M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z'],
    circle: [12, 10, 2.3],
  },
  'chevron-right': { paths: ['M9 6l6 6-6 6'] },
  'chevron-down': { paths: ['M6 9l6 6 6-6'] },
  // Navigation d'une app : tracés dessinés pour Fuda dans le même style (pas de reprise de Lucide).
  home: { paths: ['M4 11l8-7 8 7M6 9.5V19a1 1 0 0 0 1 1h3.5v-5.5h3V20H17a1 1 0 0 0 1-1V9.5'] },
  checklist: { paths: ['M4 7l1.8 1.8L9 5.5M4 16.5l1.8 1.8L9 15M12.5 7h7.5M12.5 16.5h7.5'] },
  meal: {
    paths: ['M5.5 4v6.5a2 2 0 0 0 4 0V4M7.5 4v16M17.5 20V4c-2.2 1.2-3 4-3 7h3'],
  },
  thermometer: { paths: ['M10 14.5V5a2 2 0 0 1 4 0v9.5a4 4 0 1 1-4 0zM12 9v8'] },
  message: {
    paths: [
      'M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-7l-4.5 3.5V16H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z',
    ],
  },
  settings: {
    paths: [
      'M12 3.5l1.6 2.1 2.6-.6.9 2.5 2.5.9-.6 2.6 2.1 1.6-2.1 1.6.6 2.6-2.5.9-.9 2.5-2.6-.6L12 20.5l-1.6-2.1-2.6.6-.9-2.5-2.5-.9.6-2.6L3 12l2.1-1.6-.6-2.6 2.5-.9.9-2.5 2.6.6L12 3.5z',
    ],
    circle: [12, 12, 3],
  },
  'arrow-left': { paths: ['M19 12H5M11 6l-6 6 6 6'] },
  user: { paths: ['M5 20a7 7 0 0 1 14 0'], circle: [12, 8, 4] },
  // Favori : contour pour « Ajouter aux favoris », plein pour « Retirer des favoris » (même tracé).
  star: { paths: [STAR] },
  'star-filled': { paths: [STAR], filled: true },
  // Variantes pleines des icônes de navigation : `fd-nav-item` les montre à la place du contour quand l'onglet
  // est la page courante (`<nom>-filled`). Mêmes silhouettes, détails en creux.
  'home-filled': {
    paths: ['M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-5H9v5H5a1 1 0 0 1-1-1z'],
    filled: true,
  },
  'checklist-filled': {
    paths: ['M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z'],
    cut: ['M7 9l1.2 1.2L10.5 8M7 15l1.2 1.2L10.5 14M13 9h4M13 15h4'],
    filled: true,
  },
  'meal-filled': {
    paths: ['M5.5 4v6.5a2 2 0 0 0 4 0V4M7.5 4v16M17.5 20V4c-2.2 1.2-3 4-3 7h3'],
    filled: true,
  },
  'thermometer-filled': {
    paths: ['M10 14.5V5a2 2 0 0 1 4 0v9.5a4 4 0 1 1-4 0z'],
    cut: ['M12 9v8'],
    filled: true,
  },
  'message-filled': {
    paths: [
      'M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-7l-4.5 3.5V16H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z',
    ],
    cut: ['M8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01'],
    filled: true,
  },
  // Réglages d'un logement.
  users: {
    paths: [
      'M3.5 20a5.5 5.5 0 0 1 11 0M15.5 4.6a3.5 3.5 0 0 1 0 6.8M17 14.4a5.5 5.5 0 0 1 3.5 5.6',
    ],
    circle: [9, 8, 3.5],
  },
  mail: {
    paths: [
      'M4 5.5h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-11a1 1 0 0 1 1-1zM3.5 7l8.5 6.5L20.5 7',
    ],
  },
  'smart-home': {
    paths: [
      'M4 11l8-7 8 7v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM8.5 13.8a5 5 0 0 1 7 0M10.4 15.9a2.4 2.4 0 0 1 3.2 0M12 18h.01',
    ],
  },
  room: {
    paths: [
      'M10 20H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-3M10 20v-6M10 14a6 6 0 0 1 6 6',
    ],
  },
  plug: {
    paths: ['M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4'],
  },
  display: {
    paths: [
      'M4 5h16a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM9 20h6M12 16v4',
    ],
  },
  // Lien vers une autre page de l'app (chaîne) et fenêtre à deux battants (état d'une pièce).
  link: {
    paths: [
      'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
    ],
  },
  window: { paths: ['M5 4h14v16H5zM12 4v16M5 12h14'] },
  // Hana (fleur à cinq pétales) : marque du foyer, pleine ; le cœur prend la couleur du fond.
  hana: {
    paths: [
      'M12 3a3 3 0 1 0 0 6a3 3 0 1 0 0-6zM18 7.5a3 3 0 1 0 0 6a3 3 0 1 0 0-6zM15.7 14.5a3 3 0 1 0 0 6a3 3 0 1 0 0-6zM8.3 14.5a3 3 0 1 0 0 6a3 3 0 1 0 0-6zM6 7.5a3 3 0 1 0 0 6a3 3 0 1 0 0-6z',
    ],
    disc: [12, 12, 2.3],
    filled: true,
  },
} satisfies Record<string, IconShape>;

export type FdIconName = keyof typeof ICONS;

/** Icône d'interface décorative : `<svg fdIcon="plus" />`. Le sens passe par le libellé du contrôle qui la porte. */
@Component({
  // Composant posé sur un élément natif (sémantique HTML conservée) : le sélecteur n'est pas un élément fd-.
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'svg[fdIcon]',
  templateUrl: './icon.html',
  styleUrl: './icon.scss',
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'fd-icon',
    '[class.fd-icon--filled]': 'shape().filled',
    viewBox: '0 0 24 24',
    'aria-hidden': 'true',
  },
})
export class FdIcon {
  readonly fdIcon = input.required<FdIconName>();

  protected readonly shape = computed<IconShape>(() => ICONS[this.fdIcon()]);
}
