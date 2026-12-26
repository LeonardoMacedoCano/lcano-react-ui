import { expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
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
