import { expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { Panel } from '.';
import { colors, renderThemed } from '../../test/render';

const card = () => screen.getByText('Corpo').parentElement!;

it('mostra título, ação, corpo e rodapé', () => {
  renderThemed(<Panel title="Título" actionButton={<button>Novo</button>} footer="Rodapé">Corpo</Panel>);
  expect(screen.getByText('Título')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Novo' })).toBeInTheDocument();
  expect(screen.getByText('Rodapé')).toBeInTheDocument();
  expect(card()).toHaveStyle({ backgroundColor: colors.secondary, borderRadius: '5px' });
});

it('sem título nem ação não cria a faixa do título', () => {
  const { container } = renderThemed(<Panel>Corpo</Panel>);
  expect(container.firstElementChild!.children).toHaveLength(1);
});

it('com ação e sem título ainda mostra a ação', () => {
  renderThemed(<Panel actionButton={<button>Novo</button>}>Corpo</Panel>);
  expect(screen.getByRole('button', { name: 'Novo' })).toBeInTheDocument();
});

it('transparente não tem fundo nem sombra, e aceita medidas', () => {
  const { container } = renderThemed(<Panel transparent width="50%" maxWidth="300px" padding="4px" style={{ zIndex: 2 }}>Corpo</Panel>);
  expect(card()).not.toHaveStyle({ backgroundColor: colors.secondary });
  expect(card().style.boxShadow).toBe('');
  expect(container.firstChild).toHaveStyle({ width: '50%', maxWidth: '300px', padding: '4px', zIndex: '2' });
});
