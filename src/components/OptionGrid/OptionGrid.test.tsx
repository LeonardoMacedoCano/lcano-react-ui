import { expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { OptionGrid } from '.';
import { renderThemed } from '../../test/render';

const options = [
  { id: 'a', label: 'Azul', description: 'Cor fria', swatch: ['rgb(0, 0, 255)', 'rgb(0, 0, 100)'] },
  { id: 'b', label: 'Vermelho' },
];

it('mostra opções, marca a atual e avisa a escolhida', async () => {
  const onChange = vi.fn();
  renderThemed(<OptionGrid options={options} value="a" onChange={onChange} />);
  const [blue, red] = screen.getAllByRole('button');
  expect(blue).toHaveTextContent('AzulCor friaSelecionado');
  expect(red).toHaveTextContent(/^Vermelho$/);
  expect(blue.querySelector('[style*="rgb(0, 0, 100)"]')).toBeInTheDocument();
  await userEvent.click(red);
  expect(onChange).toHaveBeenCalledWith('b');
});

it('aceita inglês e largura mínima', () => {
  const { container } = renderThemed(<OptionGrid options={options} value="b" onChange={() => {}} locale="en" minItemWidth="90px" />);
  expect(screen.getByText('Selected')).toBeInTheDocument();
  expect(container.firstChild).toHaveStyle({ gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))' });
});
