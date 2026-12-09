import type { ConnectedPosition, OverlayRef } from '@angular/cdk/overlay';
import {
  Component,
  ComponentRef,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  Injector,
  input,
  signal,
  ViewEncapsulation,
} from '@angular/core';

export type FdTooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

/**
 * Le CDK (overlay + portal, ~50 ko) ne se charge qu'à la première ouverture : un import statique
 * le rangerait dans le chunk initial de toute application qui pose un `FdIconButton`, car Fuda est
 * livré en un seul fichier. Ne jamais le réimporter en tête de fichier (`tools/check-fesm.mjs`).
 */
let cdkModules:
  | Promise<[typeof import('@angular/cdk/overlay'), typeof import('@angular/cdk/portal')]>
  | undefined;
function loadCdk() {
  cdkModules ??= Promise.all([import('@angular/cdk/overlay'), import('@angular/cdk/portal')]).catch(
    (error: unknown) => {
      cdkModules = undefined; // un échec réseau ne doit pas être mémorisé
      throw error;
    },
  );
  return cdkModules;
}

const OFFSET = 10;
const SHOW_DELAY = 400; // ms au survol ; le focus clavier ouvre sans délai
const HIDE_DELAY = 100; // laisse le temps d'aller du bouton à la bulle

const POSITIONS: Record<FdTooltipPlacement, ConnectedPosition> = {
  top: {
    originX: 'center',
    originY: 'top',
    overlayX: 'center',
    overlayY: 'bottom',
    offsetY: -OFFSET,
  },
  bottom: {
    originX: 'center',
    originY: 'bottom',
    overlayX: 'center',
    overlayY: 'top',
    offsetY: OFFSET,
  },
  left: {
    originX: 'start',
    originY: 'center',
    overlayX: 'end',
    overlayY: 'center',
    offsetX: -OFFSET,
  },
  right: {
    originX: 'end',
    originY: 'center',
    overlayX: 'start',
    overlayY: 'center',
    offsetX: OFFSET,
  },
};
const OPPOSITE: Record<FdTooltipPlacement, FdTooltipPlacement> = {
  top: 'bottom',
  bottom: 'top',
  left: 'right',
  right: 'left',
};

/** Bulle d'encre affichée par la directive `fdTooltip`. */
@Component({
  selector: 'fd-tooltip-panel',
  templateUrl: './tooltip-panel.html',
  styleUrl: './tooltip-panel.scss',
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'fd-tooltip',
    role: 'tooltip',
    '[id]': 'id()',
    '[attr.data-open]': 'open()',
    '[attr.data-placement]': 'placement()',
  },
})
export class FdTooltipPanel {
  readonly text = input('');
  readonly id = input('');
  readonly placement = signal<FdTooltipPlacement>('top');
  readonly open = signal(false);
}

let nextId = 0;

/**
 * Infobulle : `<button fdTooltip="Partager le carnet">`.
 * Apparaît après 400 ms au survol, tout de suite au focus clavier ; Échap la ferme.
 * Pas d'infobulle sur écran tactile : le contrôle doit se suffire.
 */
@Directive({
  selector: '[fdTooltip]',
  host: {
    '(pointerenter)': 'onPointerEnter($event)',
    '(pointerleave)': 'hide()',
    '(focus)': 'onFocus()',
    '(blur)': 'hide(true)',
    '(keydown.escape)': 'hide(true)',
    '[attr.aria-describedby]': 'describedBy()',
  },
})
export class FdTooltip {
  readonly fdTooltip = input.required<string>();
  readonly placement = input<FdTooltipPlacement>('top');

  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly panelId = `fd-tooltip-${nextId++}`;

  private overlayRef?: OverlayRef;
  private panel?: ComponentRef<FdTooltipPanel>;
  private timer?: ReturnType<typeof setTimeout>;
  /** Jeton de l'ouverture en attente du CDK ; remis à 0 par `close()` et `dispose()` pour l'annuler. */
  private pending = 0;
  private lastToken = 0;
  protected readonly isOpen = signal(false);

  constructor() {
    inject(DestroyRef).onDestroy(() => this.dispose());
  }

  /** Une infobulle qui répète le `aria-label` du contrôle n'a pas besoin d'être lue deux fois. */
  protected describedBy(): string | null {
    if (!this.isOpen() || this.host.getAttribute('aria-label') === this.fdTooltip()) return null;
    return this.panelId;
  }

  protected onPointerEnter(event: PointerEvent): void {
    if (event.pointerType === 'touch') return;
    // Le CDK se charge pendant le délai de 400 ms : la bulle n'attend alors plus rien.
    loadCdk().catch(() => undefined);
    this.schedule(() => void this.show(), SHOW_DELAY);
  }

  protected onFocus(): void {
    if (this.host.matches(':focus-visible')) void this.show();
  }

  protected hide(immediately = false): void {
    this.schedule(() => this.close(), immediately ? 0 : HIDE_DELAY);
  }

  private schedule(action: () => void, delay: number): void {
    clearTimeout(this.timer);
    this.timer = setTimeout(action, delay);
  }

  private async show(): Promise<void> {
    clearTimeout(this.timer);
    if (this.isOpen()) return;

    const token = (this.pending = ++this.lastToken);
    let modules;
    try {
      modules = await loadCdk();
    } catch {
      return; // CDK injoignable : pas d'infobulle, le contrôle se suffit (aria-label)
    }
    // Fermée, quittée ou détruite pendant le chargement : on n'ouvre rien.
    if (token !== this.pending) return;
    this.pending = 0;
    const [{ Overlay }, { ComponentPortal }] = modules;
    const overlay = this.injector.get(Overlay);

    const preferred = this.placement();
    const positionStrategy = overlay
      .position()
      .flexibleConnectedTo(this.host)
      .withPositions([POSITIONS[preferred], POSITIONS[OPPOSITE[preferred]]])
      .withPush(false);

    this.overlayRef = overlay.create({
      positionStrategy,
      scrollStrategy: overlay.scrollStrategies.close(),
    });
    this.panel = this.overlayRef.attach(new ComponentPortal(FdTooltipPanel));
    this.panel.setInput('text', this.fdTooltip());
    this.panel.setInput('id', this.panelId);
    this.panel.instance.placement.set(preferred);

    // L'arrow suit le côté choisi par CDK (retournement automatique).
    positionStrategy.positionChanges.subscribe(({ connectionPair }) => {
      const flipped = connectionPair !== POSITIONS[preferred];
      this.panel?.instance.placement.set(flipped ? OPPOSITE[preferred] : preferred);
    });

    // La bulle reste ouverte tant que le pointeur est dessus.
    const element = this.panel.location.nativeElement as HTMLElement;
    element.addEventListener('pointerenter', () => clearTimeout(this.timer));
    element.addEventListener('pointerleave', () => this.hide());

    this.isOpen.set(true);
    requestAnimationFrame(() => this.panel?.instance.open.set(true));
  }

  private close(): void {
    this.pending = 0;
    if (!this.isOpen()) return;
    this.panel?.instance.open.set(false);
    this.isOpen.set(false);
    // On laisse jouer la sortie (duration-quick) avant de détacher.
    const overlayRef = this.overlayRef;
    setTimeout(() => overlayRef?.dispose(), 160);
    this.overlayRef = this.panel = undefined;
  }

  private dispose(): void {
    this.pending = 0;
    clearTimeout(this.timer);
    this.overlayRef?.dispose();
  }
}
