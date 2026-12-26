import { expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Tabs } from '.';
import { colors, renderThemed } from '../../test/render';

const tabs = [{ label: 'Um', content: <p>Conteúdo 1</p> }, { label: 'Dois', content: <p>Conteúdo 2</p> }];

it('começa na primeira e troca o conteúdo ao clicar', async () => {
  renderThemed(<Tabs tabs={tabs} />);
  expect(screen.getByText('Conteúdo 1')).toBeInTheDocument();
  expect(screen.queryByText('Conteúdo 2')).toBeNull();
  expect(screen.getByRole('button', { name: 'Um' })).toHaveStyle({ backgroundColor: colors.tertiary, cursor: 'default' });
  await userEvent.click(screen.getByRole('button', { name: 'Dois' }));
  expect(screen.getByText('Conteúdo 2')).toBeInTheDocument();
  expect(screen.queryByText('Conteúdo 1')).toBeNull();
  expect(screen.getByRole('button', { name: 'Um' })).toHaveStyle({ backgroundColor: colors.secondary });
});

it('sem abas não quebra', () => {
  renderThemed(<Tabs tabs={[]} />);
  expect(screen.queryByRole('button')).toBeNull();
});
