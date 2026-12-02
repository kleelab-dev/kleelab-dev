/**
 * Shared, mutable state between the DOM (scroll, pointer) and the WebGL scene.
 *
 * Deliberately not React state: it changes every frame, and the scene reads it
 * inside its render loop, so going through React would only cause re-renders.
 */
export const buildState = {
  /** 0 → 1 across the whole hero + build sequence. */
  progress: 0,
  /** Pointer in normalised device coordinates, -1 → 1. */
  pointerX: 0,
  pointerY: 0,
};

export const STAGE_COUNT = 6;

/** Where the hero hands over to the stages, and where the stages finish. */
export const INTRO_END = 0.12;
export const STAGES_END = 0.88;

/** Scroll progress → continuous stage position, 0 → 6. */
export function stageAt(progress: number) {
  const t = (progress - INTRO_END) / (STAGES_END - INTRO_END);
  return Math.min(1, Math.max(0, t)) * STAGE_COUNT;
}
