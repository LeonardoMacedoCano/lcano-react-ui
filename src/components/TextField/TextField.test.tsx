import { createRef, useState } from 'react';
import { expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TextField, type TextFieldProps } from '.';
import { colors, renderThemed } from '../../test/render';

const Controlled = (props: Partial<TextFieldProps>) => {
  const [value, setValue] = useState('');
  return <TextField label="Título" {...props} value={value} onChange={(v) => { setValue(v); props.onChange?.(v); }} />;
};

it('o rótulo leva ao campo e digitar devolve o texto', async () => {
  const onChange = vi.fn();
  renderThemed(<Controlled onChange={onChange} />);
  await userEvent.click(screen.getByText('Título'));
  expect(screen.getByLabelText('Título')).toHaveFocus();
  await userEvent.keyboard('Olá');
  expect(onChange).toHaveBeenLastCalledWith('Olá');
  expect(screen.getByRole('textbox')).toHaveValue('Olá');
});

it('erro e ajuda são anunciados junto com o campo', () => {
  const { rerender } = renderThemed(<TextField label="Título" value="" onChange={() => {}} helperText="Até 40 letras" aria-describedby="extra" />);
  const input = screen.getByRole('textbox');
  expect(input).toHaveAccessibleDescription('Até 40 letras');
  expect(input).not.toHaveAttribute('aria-invalid');
  rerender(<TextField label="Título" value="" onChange={() => {}} helperText="Até 40 letras" error="Preencha o título" />);
  expect(input).toHaveAccessibleDescription('Até 40 letras Preencha o título');
  expect(input).toBeInvalid();
  expect(input).toHaveStyle({ border: `2px solid ${colors.warning}` });
  expect(screen.getByRole('alert')).toHaveTextContent('Preencha o título');
  rerender(<TextField label="Título" value="" onChange={() => {}} />);
  expect(input).not.toHaveAttribute('aria-describedby');
});

it('dois campos nunca dividem o mesmo id, e dá para informar o próprio', () => {
  renderThemed(<><TextField label="A" value="" /><TextField label="B" value="" /><TextField label="C" value="" id="meu" /></>);
  const ids = screen.getAllByRole('textbox').map((el) => el.id);
  expect(new Set(ids).size).toBe(3);
  expect(screen.getByLabelText('C')).toHaveAttribute('id', 'meu');
});

it('sem onChange é só leitura; repassa atributos nativos e ref', () => {
  const ref = createRef<HTMLInputElement>();
  renderThemed(<TextField label="A" value="x" ref={ref} maxLength={5} name="campo" size="xl" width="200px" />);
  expect(ref.current).toBe(screen.getByRole('textbox'));
  expect(ref.current).toHaveAttribute('readonly');
  expect(ref.current).toHaveAttribute('maxlength', '5');
  expect(ref.current).toHaveAttribute('name', 'campo');
  expect(ref.current).toHaveStyle({ minHeight: '64px' });
  expect(ref.current!.parentElement).toHaveStyle({ width: '200px' });
});
