/** Shared motion presets — fast, minimal, no bounce */
export const FAST_FADE = { duration: 0.22, ease: 'easeOut' as const };
export const SMOOTH_FADE = { duration: 0.28, ease: 'easeOut' as const };
export const SLIDE_UP = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -4 },
  transition: FAST_FADE,
};
