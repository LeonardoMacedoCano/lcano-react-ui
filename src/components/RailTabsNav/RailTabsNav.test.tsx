import { describe, expect, it, vi } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { RailTabsNav, type RailTabsNavItem } from '.';
import { colors, renderThemed } from '../../test/render';

const setup = () => {
  const go = vi.fn(), both = vi.fn(), sub = vi.fn();
  const items: RailTabsNavItem[] = [
    { id: 'home', icon: 'H', label: 'Início', active: true, onClick: go },
    { id: 'menu', icon: 'M', label: 'Mais', submenu: [{ id: 's1', label: 'Sub 1', active: true, onClick: sub }, { id: 's2', label: 'Sub 2', onClick: vi.fn() }] },
    { id: 'both', icon: 'B', label: 'Ambos', onClick: both, submenu: [{ id: 's3', label: 'Sub 3', onClick: vi.fn() }] },
  ];
  const view = renderThemed(<><RailTabsNav items={items} /><p>fora</p></>);
  const [rail, tabs] = screen.getAllByRole('navigation', { hidden: true });
  return { go, both, sub, rail, tabs, ...view };
};
const button = (nav: HTMLElement, name: string) => within(nav).getByRole('button', { name, hidden: true });
const menu = () => screen.queryByRole('menu');

describe('RailTabsNav', () => {
  it('marca a página atual e o item com submenu nas duas versões', () => {
    const { rail, tabs } = setup();
    for (const nav of [rail, tabs]) {
      expect(nav).toHaveAttribute('aria-label', 'Navigation');
      expect(button(nav, 'Início')).toHaveAttribute('aria-current', 'page');
      expect(button(nav, 'Início')).toHaveStyle({ backgroundColor: colors.quaternary });
      expect(button(nav, 'Início')).not.toHaveAttribute('aria-haspopup');
      expect(button(nav, 'Mais')).toHaveAttribute('aria-haspopup', 'menu');
      expect(button(nav, 'Mais')).toHaveAttribute('aria-expanded', 'false');
    }
  });

  it('item simples executa a ação e fecha submenu aberto', () => {
    const { rail, go } = setup();
    fireEvent.click(button(rail, 'Mais'));
    expect(menu()).toBeInTheDocument();
    fireEvent.click(button(rail, 'Início'));
    expect(go).toHaveBeenCalledOnce();
    expect(menu()).toBeNull();
  });

  it('submenu abre, fecha no segundo clique e destaca só o item aberto', () => {
    const { tabs } = setup();
    fireEvent.click(button(tabs, 'Mais'));
    expect(menu()).toHaveAttribute('aria-label', 'Mais');
    expect(button(tabs, 'Mais')).toHaveStyle({ backgroundColor: colors.quaternary });
    expect(button(tabs, 'Início')).not.toHaveStyle({ backgroundColor: colors.quaternary });
    expect(screen.getByRole('menuitem', { name: 'Sub 1' })).toHaveAttribute('aria-current', 'page');
    fireEvent.click(button(tabs, 'Mais'));
    expect(menu()).toBeNull();
  });

  it('subitem executa e fecha', () => {
    const { rail, sub } = setup();
    fireEvent.click(button(rail, 'Mais'));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Sub 1' }));
    expect(sub).toHaveBeenCalledOnce();
    expect(menu()).toBeNull();
  });

  it('item com ação e submenu executa só ao abrir', () => {
    const { rail, both } = setup();
    fireEvent.click(button(rail, 'Ambos'));
    fireEvent.click(button(rail, 'Ambos'));
    expect(both).toHaveBeenCalledOnce();
  });

  it('fecha com Esc, clique fora e redimensionamento, mas não com clique dentro', () => {
    const { rail } = setup();
    const open = () => fireEvent.click(button(rail, 'Mais'));
    open();
    fireEvent.mouseDown(menu()!);
    fireEvent.keyDown(document, { key: 'a' });
    expect(menu()).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(menu()).toBeNull();
    open();
    fireEvent.mouseDown(screen.getByText('fora'));
    expect(menu()).toBeNull();
    open();
    fireEvent(window, new Event('resize'));
    expect(menu()).toBeNull();
  });

  it('submenu vazio se comporta como item simples', () => {
    renderThemed(<RailTabsNav ariaLabel="Principal" items={[{ id: 'x', icon: 'X', label: 'Vazio', submenu: [] }]} />);
    const nav = screen.getAllByRole('navigation', { hidden: true })[0];
    expect(nav).toHaveAttribute('aria-label', 'Principal');
    fireEvent.click(button(nav, 'Vazio'));
    expect(menu()).toBeNull();
  });
});
