import { expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { usePrefersReducedMotion } from '.';

it('segue a preferência do sistema, inclusive quando muda', () => {
  let change = () => {};
  const query = { matches: true, addEventListener: (_: string, fn: () => void) => { change = fn; }, removeEventListener: vi.fn() };
  const matchMedia = vi.fn(() => query);
  vi.stubGlobal('matchMedia', matchMedia);
  const { result } = renderHook(() => usePrefersReducedMotion());
  expect(matchMedia).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)');
  expect(result.current).toBe(true);
  query.matches = false;
  act(() => change());
  expect(result.current).toBe(false);
});
