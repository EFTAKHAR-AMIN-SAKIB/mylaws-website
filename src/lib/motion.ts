/**
 * Reduced-motion helpers. CSS animations are already neutralised in globals.css under
 * prefers-reduced-motion; these cover motion started from JavaScript (smooth scrolling, typewriter).
 */
export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/** 'smooth' normally, 'auto' (instant) when the user asked for reduced motion. */
export function scrollBehavior(): ScrollBehavior {
  return prefersReducedMotion() ? 'auto' : 'smooth';
}
