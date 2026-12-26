import { expect, it, vi } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SideNav } from '.';
import { colors, renderThemed } from '../../test/render';

const setup = (props = {}) => {
  const onClick = vi.fn();
  const items = [{ id: 'a', icon: <i />, label: 'Início', active: true, onClick }, { id: 'b', icon: <i />, label: 'Ajustes', onClick: vi.fn() }];
  renderThemed(<SideNav items={items} drawerHeader="Cabeçalho" railHeader="Topo" footer="Fim" {...props} />);
  return { onClick };
};
const drawer = () => document.querySelector('nav')!;

it('gaveta começa fechada e inerte, abre pelo botão e fecha no X ou no fundo', async () => {
  setup();
  expect(drawer()).toHaveAttribute('inert');
  expect(drawer()).toHaveStyle({ transform: 'translateX(-100%)' });
  await userEvent.click(screen.getByRole('button', { name: 'Menu' }));
  expect(drawer()).not.toHaveAttribute('inert');
  expect(drawer()).toHaveStyle({ transform: 'translateX(0)' });
  await userEvent.click(within(drawer()).getByRole('button', { name: 'Close menu' }));
  expect(drawer()).toHaveAttribute('inert');
  await userEvent.click(screen.getByRole('button', { name: 'Menu' }));
  await userEvent.click(drawer().previousElementSibling!);
  expect(drawer()).toHaveAttribute('inert');
});

it('escolher um item executa a ação e fecha a gaveta', async () => {
  const { onClick } = setup({ toggleLabel: 'Abrir', closeLabel: 'Fechar' });
  await userEvent.click(screen.getByRole('button', { name: 'Abrir' }));
  const item = within(drawer()).getByRole('button', { name: 'Início' });
  expect(item).toHaveStyle({ backgroundColor: colors.quaternary });
  await userEvent.click(item);
  expect(onClick).toHaveBeenCalledOnce();
  expect(drawer()).toHaveAttribute('inert');
});

it('a barra lateral também executa a ação e mostra topo e rodapé', async () => {
  const { onClick } = setup();
  await userEvent.click(screen.getByTitle('Início'));
  expect(onClick).toHaveBeenCalledOnce();
  expect(screen.getByText(/Topo/)).toBeInTheDocument();
  expect(within(drawer()).getByText('Fim')).toBeInTheDocument();
  expect(within(drawer()).getByText('Cabeçalho')).toBeInTheDocument();
});
