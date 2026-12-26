import { useMediaQuery } from './useMediaQuery';

/** `true` when the person asked their system for less motion. Follows the setting if it changes. */
export function usePrefersReducedMotion(): boolean {
  return useMediaQuery('(prefers-reduced-motion: reduce)');
}
