import { expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ConfirmModal } from '.';
import { colors, renderThemed } from '../../test/render';

const setup = (props = {}) => {
  const onClose = vi.fn();
  const onConfirm = vi.fn();
  renderThemed(<ConfirmModal isOpen title="Excluir" content="Tem certeza?" onClose={onClose} onConfirm={onConfirm} {...props} />);
  return { onClose, onConfirm };
};

it('aceitar confirma e depois fecha', async () => {
  const { onClose, onConfirm } = setup();
  await userEvent.click(screen.getByRole('button', { name: 'ACEITAR' }));
  expect(onConfirm).toHaveBeenCalledOnce();
  expect(onClose).toHaveBeenCalledOnce();
  expect(onConfirm.mock.invocationCallOrder[0]).toBeLessThan(onClose.mock.invocationCallOrder[0]);
});

it('cancelar só fecha', async () => {
  const { onClose, onConfirm } = setup();
  await userEvent.click(screen.getByRole('button', { name: 'CANCELAR' }));
  expect(onClose).toHaveBeenCalledOnce();
  expect(onConfirm).not.toHaveBeenCalled();
});

it('não tem botão X, e aceita textos, variantes e propriedades dos botões', () => {
  setup({ confirmLabel: 'Sim', cancelLabel: 'Não', variantPrimary: 'success', variantSecondary: 'info', confirmButtonProps: { disabled: true }, cancelButtonProps: { width: '150px' } });
  expect(screen.getAllByRole('button')).toHaveLength(2);
  expect(screen.getByRole('button', { name: 'Sim' })).toBeDisabled();
  expect(screen.getByRole('button', { name: 'Sim' })).toHaveStyle({ backgroundColor: colors.success });
  expect(screen.getByRole('button', { name: 'Não' })).toHaveStyle({ backgroundColor: colors.info, width: '150px' });
});

it('fechado não mostra nada', () => {
  setup({ isOpen: false });
  expect(screen.queryByText('Excluir')).toBeNull();
});

it('buttonSize deixa os botões grandes e da largura do texto', () => {
  setup({ buttonSize: 'lg' });
  expect(screen.getByRole('button', { name: 'ACEITAR' })).toHaveStyle({ minHeight: '56px', width: 'auto', height: 'auto' });
});

it('sem buttonSize, os botões têm o tamanho de sempre', () => {
  setup();
  expect(screen.getByRole('button', { name: 'ACEITAR' })).toHaveStyle({ width: '100px', height: '30px' });
});
