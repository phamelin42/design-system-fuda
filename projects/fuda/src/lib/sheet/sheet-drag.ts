/** Distance minimale d'un glissé qui ferme, en proportion de la hauteur de la feuille. */
export const DISMISS_RATIO = 0.3;
/** Distance minimale d'un geste vif (« flick ») pour qu'il compte : en dessous, c'est un effleurement. */
export const FLICK_DISTANCE = 32;
/** Vitesse, en px par ms, à partir de laquelle un geste est vif. */
export const FLICK_VELOCITY = 0.5;

/**
 * Un glissé vers le bas ferme la feuille s'il est long (30 % de sa hauteur) ou vif (0,5 px/ms sur au moins
 * 32 px). Un glissé vers le haut (distance ou vitesse négative) ne ferme jamais.
 */
export function shouldDismiss(distance: number, velocity: number, height: number): boolean {
  if (distance <= 0) return false;
  if (distance >= Math.max(height * DISMISS_RATIO, FLICK_DISTANCE)) return true;
  return distance >= FLICK_DISTANCE && velocity >= FLICK_VELOCITY;
}
