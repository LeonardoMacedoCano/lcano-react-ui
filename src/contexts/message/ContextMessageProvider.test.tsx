import { expect, it, vi } from 'vitest';
import { act, fireEvent, screen } from '@testing-library/react';
import { ContextMessageProvider, useMessage } from '..';
import { renderThemed } from '../../test/render';

const error = new Error('falha');
const Trigger = () => {
  const m = useMessage();
  return (
    <>
      <button onClick={() => m.showError('erro')}>e</button>
      <button onClick={() => m.showSuccess('sucesso')}>s</button>
      <button onClick={() => m.showInfo('info')}>i</button>
      <button onClick={() => m.showErrorWithLog('grave.', error)}>l</button>
    </>
  );
};

it('mostra cada tipo, some em 5 s e fecha no botão', () => {
  vi.useFakeTimers();
  renderThemed(<ContextMessageProvider><Trigger /></ContextMessageProvider>);
  ['e', 's', 'i'].forEach((b) => fireEvent.click(screen.getByText(b)));
  ['erro', 'sucesso', 'info'].forEach((t) => expect(screen.getByText(t)).toBeInTheDocument());
  fireEvent.click(screen.getByText('erro').parentElement!.querySelector('button')!);
  expect(screen.queryByText('erro')).toBeNull();
  act(() => { vi.advanceTimersByTime(4999); });
  expect(screen.getByText('sucesso')).toBeInTheDocument();
  act(() => { vi.advanceTimersByTime(1); });
  expect(screen.queryByText('sucesso')).toBeNull();
});

it('erro com log registra no console e avisa o usuário', () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  renderThemed(<ContextMessageProvider><Trigger /></ContextMessageProvider>);
  fireEvent.click(screen.getByText('l'));
  expect(log).toHaveBeenCalledWith('grave.', error);
  expect(screen.getByText('grave. Consulte o log para mais detalhes!')).toBeInTheDocument();
});

it('fora do provedor avisa o erro', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  expect(() => renderThemed(<Trigger />)).toThrow('useMessage must be used within a ContextMessageProvider');
});
