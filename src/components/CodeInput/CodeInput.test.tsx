import { useState } from 'react';
import { expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CodeInput, type CodeInputProps } from '.';
import { renderThemed } from '../../test/render';

const Controlled = ({ initial = '', ...props }: Partial<CodeInputProps> & { initial?: string }) => {
  const [value, setValue] = useState(initial);
  return <CodeInput label="Código" {...props} value={value} onChange={(v) => { setValue(v); props.onChange?.(v); }} />;
};
const input = () => screen.getByLabelText<HTMLInputElement>('Código');

it('põe em maiúsculas, ignora o que não vale e avisa uma vez quando completa', async () => {
  const onComplete = vi.fn();
  const onChange = vi.fn();
  renderThemed(<Controlled length={4} onChange={onChange} onComplete={onComplete} />);
  await userEvent.type(input(), 'a-b 1');
  expect(input()).toHaveValue('AB1');
  expect(onComplete).not.toHaveBeenCalled();
  await userEvent.type(input(), 'c');
  expect(onComplete.mock.calls).toEqual([['AB1C']]);
  await userEvent.type(input(), 'z');
  expect(input()).toHaveValue('AB1C');
  expect(onComplete).toHaveBeenCalledTimes(1);
  expect(onChange).toHaveBeenCalledTimes(4);
});

it('aceita colar o código com traço e espaço', async () => {
  const onComplete = vi.fn();
  renderThemed(<Controlled onComplete={onComplete} />);
  await userEvent.click(input());
  await userEvent.paste(' abc-123 ');
  expect(onComplete).toHaveBeenCalledWith('ABC123');
});

it('aceita só os caracteres permitidos e abre teclado numérico quando são só números', async () => {
  const { unmount } = renderThemed(<Controlled allowedChars="abc" />);
  await userEvent.type(input(), 'abxd1c');
  expect(input()).toHaveValue('ABC');
  expect(input()).toHaveAttribute('inputmode', 'text');
  unmount();
  renderThemed(<Controlled allowedChars="0123456789" />);
  expect(input()).toHaveAttribute('inputmode', 'numeric');
});

it('corrigir no meio não joga o cursor para o fim', async () => {
  renderThemed(<Controlled initial="ABCD" />);
  await userEvent.type(input(), 'x', { initialSelectionStart: 1, initialSelectionEnd: 2 });
  expect(input()).toHaveValue('AXCD');
  expect(input().selectionStart).toBe(2);
  await userEvent.type(input(), '-', { initialSelectionStart: 1, initialSelectionEnd: 1 });
  expect(input()).toHaveValue('AXCD');
  expect(input().selectionStart).toBe(1);
});

it('mostra erro e pode ficar bloqueado', () => {
  renderThemed(<CodeInput label="Código" value="" onChange={() => {}} error="Código não encontrado" disabled />);
  expect(input()).toHaveAccessibleDescription('Código não encontrado');
  expect(input()).toBeDisabled();
});
