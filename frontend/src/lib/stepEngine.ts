/**
 * Pure step-navigation helpers for deterministic playback.
 */

export function clampStep(step: number, totalSteps: number): number {
  if (totalSteps <= 0) return 0;
  return Math.max(0, Math.min(step, totalSteps - 1));
}

export function nextStep(current: number, totalSteps: number): number {
  return clampStep(current + 1, totalSteps);
}

export function prevStep(current: number, totalSteps: number): number {
  return clampStep(current - 1, totalSteps);
}

export function seekStep(target: number, totalSteps: number): number {
  return clampStep(target, totalSteps);
}

export function tickStep(
  current: number,
  totalSteps: number
): { step: number; playing: boolean } {
  if (totalSteps <= 0 || current >= totalSteps - 1) {
    return { step: clampStep(current, totalSteps), playing: false };
  }
  return { step: current + 1, playing: true };
}
