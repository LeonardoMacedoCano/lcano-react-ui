import { useState } from 'react';
import { expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ChoiceGroup, type ChoiceGroupProps } from '.';
import { renderThemed } from '../../test/render';

type Size = 'p' | 'm' | 'g';
const options = [{ value: 'p' as Size, label: 'Pequeno' }, { value: 'm' as Size, label: 'Médio', icon: <i>★</i> }, { value: 'g' as Size, label: 'Grande', disabled: true }];
const Controlled = (props: Partial<ChoiceGroupProps<Size>>) => {
  const [value, setValue] = useState<Size>();
  return <ChoiceGroup label="Tamanho" options={options} {...props} value={value} onChange={(v) => { setValue(v); props.onChange?.(v); }} />;
};

it('começa sem escolha e escolhe com um clique', async () => {
  const onChange = vi.fn();
  renderThemed(<Controlled onChange={onChange} />);
  expect(screen.getByRole('group', { name: 'Tamanho' })).toBeInTheDocument();
  expect(screen.getAllByRole('radio').some((r) => (r as HTMLInputElement).checked)).toBe(false);
  await userEvent.click(screen.getByRole('radio', { name: 'Médio' }));
  expect(screen.getByRole('radio', { name: 'Médio' })).toBeChecked();
  await userEvent.click(screen.getByRole('radio', { name: 'Médio' }));
  await userEvent.click(screen.getByRole('radio', { name: 'Grande' }));
  expect(onChange.mock.calls).toEqual([['m']]);
});

it('funciona com Tab e setas', async () => {
  renderThemed(<Controlled direction="column" size="xl" />);
  await userEvent.tab();
  await userEvent.keyboard(' ');
  expect(screen.getByRole('radio', { name: 'Pequeno' })).toBeChecked();
  await userEvent.keyboard('{ArrowDown}');
  expect(screen.getByRole('radio', { name: 'Médio' })).toBeChecked();
});

it('dois grupos na mesma tela não se misturam', async () => {
  renderThemed(<><Controlled label="A" /><Controlled label="B" /></>);
  const [a, b] = screen.getAllByRole('radio', { name: 'Pequeno' });
  await userEvent.click(a);
  await userEvent.click(b);
  expect(a).toBeChecked();
  expect(b).toBeChecked();
});

it('pode ser bloqueado inteiro', () => {
  renderThemed(<Controlled disabled />);
  for (const radio of screen.getAllByRole('radio')) expect(radio).toBeDisabled();
});
