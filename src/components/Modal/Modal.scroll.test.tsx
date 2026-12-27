import { afterEach, expect, it, vi } from 'vitest';
import { Modal } from '.';
import { ConfirmModal } from '../ConfirmModal';
import { renderThemed } from '../../test/render';

const root = document.documentElement;
const modal = (isOpen: boolean, props = {}) => <Modal isOpen={isOpen} title="a" content="a" onClose={vi.fn()} {...props} />;
afterEach(() => root.removeAttribute('style'));

it('sem lockScroll, a página continua como estava', () => {
  renderThemed(modal(true));
  expect(root.style.overflow).toBe('');
});

it('trava a página enquanto está aberto e devolve o estilo que ela tinha', () => {
  root.style.overflow = 'scroll';
  const { rerender } = renderThemed(modal(true, { lockScroll: true }));
  expect(root.style.overflow).toBe('hidden');
  rerender(modal(false, { lockScroll: true }));
  expect(root.style.overflow).toBe('scroll');
});

it('com dois abertos, só libera quando o último fecha, em qualquer ordem', () => {
  const both = (first: boolean, second: boolean) => (
    <>
      {modal(first, { lockScroll: true })}
      <ConfirmModal isOpen={second} title="b" content="b" onClose={vi.fn()} onConfirm={vi.fn()} lockScroll />
    </>
  );
  const { rerender } = renderThemed(both(true, true));
  rerender(both(false, true));
  expect(root.style.overflow).toBe('hidden');
  rerender(both(false, false));
  expect(root.style.overflow).toBe('');
});

it('sair da tela com o modal aberto também libera', () => {
  const { unmount } = renderThemed(modal(true, { lockScroll: true }));
  unmount();
  expect(root.style.overflow).toBe('');
});
