import { expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { SummaryCard } from '.';
import { colors, renderThemed } from '../../test/render';

it('mostra rótulo e valor na cor da variante', () => {
  renderThemed(<SummaryCard label="Total" value={<b>42</b>} variant="success" />);
  expect(screen.getByText('Total')).toHaveStyle({ color: colors.tertiary });
  expect(screen.getByText('42').parentElement).toHaveStyle({ color: colors.success });
  expect(screen.getByText('Total').parentElement).toHaveStyle({ borderLeft: `4px solid ${colors.success}` });
});
