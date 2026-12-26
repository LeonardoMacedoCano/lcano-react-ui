import { expect, it, vi } from 'vitest';
import { act } from '@testing-library/react';
import { Loading } from '.';
import { colors, renderThemed } from '../../test/render';

it('só aparece depois de 100 ms, não bloqueia cliques e some na hora', () => {
  vi.useFakeTimers();
  const { container, rerender } = renderThemed(<Loading isLoading />);
  act(() => { vi.advanceTimersByTime(99); });
  expect(container).toBeEmptyDOMElement();
  act(() => { vi.advanceTimersByTime(1); });
  expect(container.querySelector('svg.spin g')).toHaveAttribute('fill', colors.quaternary);
  expect(container.firstChild).toHaveStyle({ position: 'fixed', pointerEvents: 'none', zIndex: '9999' });
  rerender(<Loading isLoading={false} />);
  expect(container).toBeEmptyDOMElement();
});

it('carregamento rápido não pisca na tela', () => {
  vi.useFakeTimers();
  const { container, rerender } = renderThemed(<Loading isLoading />);
  act(() => { vi.advanceTimersByTime(50); });
  rerender(<Loading isLoading={false} />);
  act(() => { vi.advanceTimersByTime(500); });
  expect(container).toBeEmptyDOMElement();
});
