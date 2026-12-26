import { expect, it, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BadgeCard } from '.';
import { renderThemed } from '../../test/render';

const base = { icon: <i data-testid="icone" />, title: 'Medalha', description: 'Descrição' };

it('mostra conteúdo e responde ao clique', async () => {
  const onClick = vi.fn();
  const { container } = renderThemed(<BadgeCard {...base} meta="Hoje" onClick={onClick} />);
  expect(screen.getByTestId('icone')).toBeInTheDocument();
  expect(screen.getByText('Descrição')).toBeInTheDocument();
  expect(screen.getByText('Hoje')).toBeInTheDocument();
  expect(container.firstChild).toHaveStyle({ cursor: 'pointer', height: '150px', opacity: '1' });
  await userEvent.click(screen.getByText('Medalha'));
  expect(onClick).toHaveBeenCalledOnce();
});

it('inativo fica esmaecido; sem clique e sem meta, não parece clicável', () => {
  const { container } = renderThemed(<BadgeCard {...base} active={false} height="80px" />);
  expect(container.firstChild).toHaveStyle({ opacity: '0.55', cursor: 'default', height: '80px' });
  expect(screen.getByText('Medalha').parentElement!.children).toHaveLength(2);
});

it('clicável funciona pelo teclado, com Enter e espaço', async () => {
  const onClick = vi.fn();
  renderThemed(<BadgeCard {...base} onClick={onClick} />);
  await userEvent.tab();
  expect(screen.getByRole('button', { name: /Medalha/ })).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  await userEvent.keyboard(' ');
  await userEvent.keyboard('a');
  expect(onClick).toHaveBeenCalledTimes(2);
});

it('tecla em um botão dentro do cartão não aciona o cartão', () => {
  const onClick = vi.fn();
  renderThemed(<BadgeCard {...base} description={<button>Detalhe</button>} onClick={onClick} />);
  fireEvent.keyDown(screen.getByRole('button', { name: 'Detalhe' }), { key: 'Enter' });
  expect(onClick).not.toHaveBeenCalled();
});

it('sem clique não entra na navegação por teclado', () => {
  const { container } = renderThemed(<BadgeCard {...base} />);
  expect(container.firstChild).not.toHaveAttribute('role');
  expect(container.firstChild).not.toHaveAttribute('tabindex');
});
