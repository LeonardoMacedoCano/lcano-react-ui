import { expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeSelector } from '.';
import { renderThemed } from '../../test/render';

const options = [
  { id: 1, title: 'Noite', swatch: ['rgb(1, 1, 1)', 'rgb(2, 2, 2)'] },
  { id: 2, title: 'Dia', swatch: ['rgb(3, 3, 3)'], accentColor: 'rgb(9, 9, 9)' },
];
const item = (name: string) => screen.getByRole('button', { name });

it('mostra as paletas e avisa o tema escolhido', async () => {
  const onChange = vi.fn();
  renderThemed(<ThemeSelector options={options} value={1} onChange={onChange} />);
  expect(item('Noite').lastElementChild!.children).toHaveLength(2);
  await userEvent.click(item('Dia'));
  expect(onChange).toHaveBeenCalledWith(2);
});

it('contorna o selecionado com accentColor ou com a última cor', () => {
  const { rerender } = renderThemed(<ThemeSelector options={options} value={1} onChange={() => {}} />);
  expect(getComputedStyle(item('Noite')).border).toContain('rgb(2, 2, 2)');
  expect(getComputedStyle(item('Dia')).border).not.toContain('rgb(9, 9, 9)');
  rerender(<ThemeSelector options={options} value={2} onChange={() => {}} />);
  expect(getComputedStyle(item('Dia')).border).toContain('rgb(9, 9, 9)');
});
