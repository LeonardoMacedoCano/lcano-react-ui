import { expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ToggleSwitch } from '.';
import { colors, renderThemed } from '../../test/render';

const optionA = { label: 'Claro', value: 'a' };
const optionB = { label: 'Escuro', value: 'b' };

it('destaca a opção atual e avisa a escolhida', async () => {
  const onChange = vi.fn();
  renderThemed(<ToggleSwitch optionA={optionA} optionB={optionB} value="a" onChange={onChange} />);
  expect(screen.getByRole('button', { name: 'Claro' })).toHaveStyle({ backgroundColor: colors.quaternary, fontWeight: '600' });
  expect(screen.getByRole('button', { name: 'Escuro' })).toHaveStyle({ color: colors.tertiary, fontWeight: '400' });
  await userEvent.click(screen.getByRole('button', { name: 'Escuro' }));
  expect(onChange).toHaveBeenCalledWith('b');
});

it('tem borda e fundo por padrão, que podem ser removidos', () => {
  const props = { optionA, optionB, value: 'a', onChange: () => {} };
  const { container, rerender } = renderThemed(<ToggleSwitch {...props} />);
  expect(container.firstChild).toHaveStyle({ border: `1px solid ${colors.gray}`, backgroundColor: colors.primary, width: 'auto', maxWidth: '100%' });
  rerender(<ToggleSwitch {...props} bordered={false} transparent width="200px" maxWidth="90%" />);
  expect(container.firstChild).not.toHaveStyle({ border: `1px solid ${colors.gray}` });
  expect(container.firstChild).not.toHaveStyle({ backgroundColor: colors.primary });
  expect(container.firstChild).toHaveStyle({ width: '200px', maxWidth: '90%' });
});
