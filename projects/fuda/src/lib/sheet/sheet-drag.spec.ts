import { DISMISS_RATIO, FLICK_DISTANCE, FLICK_VELOCITY, shouldDismiss } from './sheet-drag';

describe('shouldDismiss', () => {
  const height = 400;

  it('un glissé de 30 % de la hauteur ferme, juste en dessous non (à vitesse nulle)', () => {
    expect(shouldDismiss(height * DISMISS_RATIO, 0, height)).toBe(true);
    expect(shouldDismiss(height * DISMISS_RATIO - 1, 0, height)).toBe(false);
  });

  it('un geste vif ferme dès 32 px, un geste lent non', () => {
    expect(shouldDismiss(FLICK_DISTANCE, FLICK_VELOCITY, height)).toBe(true);
    expect(shouldDismiss(FLICK_DISTANCE, FLICK_VELOCITY - 0.01, height)).toBe(false);
    expect(shouldDismiss(FLICK_DISTANCE - 1, 5, height)).toBe(false);
  });

  it('un glissé vers le haut ou nul ne ferme jamais', () => {
    expect(shouldDismiss(0, 5, height)).toBe(false);
    expect(shouldDismiss(-300, 5, height)).toBe(false);
    expect(shouldDismiss(-300, -5, height)).toBe(false);
  });

  it('sur une feuille basse, le seuil ne descend pas sous 32 px', () => {
    expect(shouldDismiss(20, 0, 50)).toBe(false);
    expect(shouldDismiss(32, 0, 50)).toBe(true);
  });
});
