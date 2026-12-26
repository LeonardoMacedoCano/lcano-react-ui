import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, screen } from '@testing-library/react';
import { PaginatedGrid } from '.';
import { renderThemed } from '../../test/render';

let resize: () => void;
const disconnect = vi.fn();
let width = 0;
beforeEach(() => {
  width = 740;
  disconnect.mockClear();
  vi.stubGlobal('ResizeObserver', class { constructor(cb: () => void) { resize = cb; } observe() {} disconnect = disconnect; });
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(() => width);
});

const items = Array.from({ length: 10 }, (_, i) => `item ${i}`);
const props = { items, keyExtractor: (i: string) => i, renderItem: (i: string) => <span>{i}</span>, emptyMessage: 'Vazio' };
const shown = () => screen.queryAllByText(/^item/).map((e) => e.textContent);

describe('PaginatedGrid', () => {
  it('vazio mostra a mensagem', () => {
    renderThemed(<PaginatedGrid {...props} items={[]} />);
    expect(screen.getByText('Vazio')).toBeInTheDocument();
  });

  it('calcula colunas pela largura (3 x 3) e pagina', () => {
    renderThemed(<PaginatedGrid {...props} />);
    expect(shown()).toEqual(items.slice(0, 9));
    expect(screen.getByText('1 / 2')).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('listitem')[2]);
    expect(shown()).toEqual(['item 9']);
  });

  it('recalcula ao redimensionar, volta à primeira página e limpa ao sair', () => {
    const { unmount } = renderThemed(<PaginatedGrid {...props} rowsPerPage={1} />);
    fireEvent.click(screen.getAllByRole('listitem')[2]);
    expect(shown()).toEqual(items.slice(3, 6));
    width = 300;
    act(() => resize());
    expect(shown()).toEqual(['item 0']);
    unmount();
    expect(disconnect).toHaveBeenCalled();
  });

  it('aceita largura em porcentagem, e esconde a paginação com uma página só', () => {
    renderThemed(<PaginatedGrid {...props} minItemWidth="20%" rowsPerPage={2} />);
    expect(shown()).toHaveLength(10);
    expect(screen.queryByText(/ \/ /)).toBeNull();
  });

  it('largura inválida usa o padrão', () => {
    const { rerender } = renderThemed(<PaginatedGrid {...props} minItemWidth="abc" />);
    expect(shown()).toHaveLength(9);
    rerender(<PaginatedGrid {...props} minItemWidth="x%" />);
    expect(shown()).toHaveLength(3);
  });

  it('volta à primeira página quando os itens mudam', () => {
    const { rerender } = renderThemed(<PaginatedGrid {...props} />);
    fireEvent.click(screen.getAllByRole('listitem')[2]);
    rerender(<PaginatedGrid {...props} items={[...items, 'item 10']} />);
    expect(shown()).toEqual(items.slice(0, 9));
  });
});
