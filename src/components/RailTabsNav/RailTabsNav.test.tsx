import { describe, expect, it, vi } from 'vitest';
import type { ReactNode } from 'react';
import { cleanup, fireEvent, screen, within } from '@testing-library/react';
import { RailTabsNav, type RailTabsNavItem, type RailTabsNavProps } from '.';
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

  describe('opções', () => {
    const items: RailTabsNavItem[] = [
      { id: 'brand', icon: 'L', label: 'Início', href: '/inicio' },
      { id: 'help', icon: '?', label: 'Ajuda', onClick: vi.fn(), disabled: true },
      { id: 'settings', icon: 'S', label: 'Ajustes', placement: 'end', onClick: vi.fn() },
      { id: 'leave', icon: 'X', label: 'Sair', placement: 'end', onClick: vi.fn() },
    ];
    const show = (props: Partial<RailTabsNavProps> = {}) => {
      renderThemed(<RailTabsNav items={items} {...props} />);
      const [rail, tabs] = screen.getAllByRole('navigation', { hidden: true });
      return { rail, tabs };
    };
    const link = (nav: HTMLElement) => within(nav).getByRole('link', { name: 'Início', hidden: true });

    it('item com href é um link de verdade nas duas versões, e ainda executa a ação', () => {
      const go = vi.fn((event?: unknown) => event);
      const { rail, tabs } = show({ items: [{ id: 'a', icon: 'A', label: 'Início', href: '#inicio', active: true, onClick: () => go() }] });
      for (const nav of [rail, tabs]) {
        expect(link(nav)).toHaveAttribute('href', '#inicio');
        expect(link(nav)).toHaveAttribute('aria-current', 'page');
        expect(link(nav)).not.toHaveAttribute('type');
        fireEvent.click(link(nav));
      }
      expect(go).toHaveBeenCalledTimes(2);
    });

    it('usa o link do roteador, sem repassar propriedades internas', () => {
      const received: string[][] = [];
      const RouterLink = ({ href, children, ...rest }: { href: string; children?: ReactNode }) => {
        received.push(Object.keys(rest));
        return <a data-router={href}>{children}</a>;
      };
      const { rail } = show({ linkComponent: RouterLink });
      expect(rail.querySelector('[data-router="/inicio"]')).toBeInTheDocument();
      expect(received.flat().filter((name) => name.startsWith('$'))).toEqual([]);
    });

    it('item desativado não executa', () => {
      const { rail, tabs } = show();
      expect(button(rail, 'Ajuda')).toBeDisabled();
      expect(button(tabs, 'Ajuda')).toBeDisabled();
    });

    it('só o primeiro item do fim empurra os outros para baixo', () => {
      const { rail } = show();
      expect(button(rail, 'Ajustes')).toHaveStyle({ marginTop: 'auto' });
      expect(button(rail, 'Sair')).not.toHaveStyle({ marginTop: 'auto' });
    });

    it('com texto na barra lateral, o nome não é repetido no title nem no aria-label', () => {
      const { rail } = show({ showRailLabels: true });
      expect(within(rail).getByText('Ajustes')).toBeInTheDocument();
      expect(button(rail, 'Ajustes')).not.toHaveAttribute('title');
      expect(button(rail, 'Ajustes')).not.toHaveAttribute('aria-label');
    });

    it('tamanho do texto: por padrão em maiúsculas; escolhido, como foi escrito', () => {
      const { tabs } = show();
      expect(within(tabs).getByText('Ajustes')).toHaveStyle({ fontSize: '9px', textTransform: 'uppercase' });
      cleanup();
      const { tabs: sized } = show({ labelSize: '0.875rem' });
      expect(within(sized).getByText('Ajustes')).toHaveStyle({ fontSize: '0.875rem', textTransform: 'none' });
    });

    it('cores: cada uma troca só o que diz; o resto continua no padrão', () => {
      const { tabs } = show({
        items: [{ ...items[2], active: true } as RailTabsNavItem, items[3]],
        colors: { background: '#ffffff', activeBackground: '#ffe6cc' },
      });
      expect(tabs).toHaveStyle({ backgroundColor: '#ffffff' });
      expect(button(tabs, 'Ajustes')).toHaveStyle({ backgroundColor: '#ffe6cc' });
      expect(button(tabs, 'Sair')).toHaveStyle({ color: colors.white });
    });
  });
});
