import { afterEach, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react';

afterEach(() => { vi.doUnmock('react'); vi.resetModules(); });

it('em React sem useId, gera ids únicos que não mudam', async () => {
  vi.resetModules();
  vi.doMock('react', async (original) => ({ ...(await original<typeof import('react')>()), useId: undefined }));
  const { useStableId } = await import('./useStableId');
  const { result, rerender } = renderHook(() => [useStableId(), useStableId()]);
  const before = result.current;
  rerender();
  expect(result.current).toEqual(before);
  expect(before[0]).not.toBe(before[1]);
});
