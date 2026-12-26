import { describe, expect, it, vi } from 'vitest';
import { act, fireEvent, screen } from '@testing-library/react';
import { ToastStack, ToastStackProvider, useToastStack, type ToastStackItem, type ToastStackProps } from '.';
import { renderThemed } from '../../test/render';

const items: ToastStackItem[] = [
  { icon: 'A', title: 'Primeiro', description: 'Detalhe', eyebrow: 'Novo' },
  { icon: 'B', title: 'Segundo' },
];
const Trigger = ({ list = items }: { list?: ToastStackItem[] }) => {
  const { notify } = useToastStack();
  return <button onClick={() => notify(list)}>avisar</button>;
};
const setup = (props: ToastStackProps = {}, list = items) => {
  renderThemed(<ToastStackProvider><Trigger list={list} /><ToastStack {...props} /></ToastStackProvider>);
  fireEvent.click(screen.getByText('avisar'));
};

describe('ToastStack', () => {
  it('empilha avisos e descarta um por vez', () => {
    setup();
    expect(screen.getByText('Detalhe')).toBeInTheDocument();
    expect(screen.getByText('Novo')).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: 'Descartar' })[0]);
    expect(screen.queryByText('Primeiro')).toBeNull();
    expect(screen.getByText('Segundo')).toBeInTheDocument();
  });

  it('some sozinho em 6 s, ou no tempo escolhido', () => {
    vi.useFakeTimers();
    setup();
    act(() => { vi.advanceTimersByTime(5999); });
    expect(screen.getByText('Primeiro')).toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(1); });
    expect(screen.queryByText('Primeiro')).toBeNull();
  });

  it('respeita autoDismissMs e inglês', () => {
    vi.useFakeTimers();
    setup({ autoDismissMs: 100, locale: 'en' });
    expect(screen.getAllByRole('button', { name: 'Dismiss' })).toHaveLength(2);
    act(() => { vi.advanceTimersByTime(100); });
    expect(screen.queryByText('Segundo')).toBeNull();
  });

  it('clicável por mouse, Enter e espaço; o X não conta como clique', () => {
    const onItemClick = vi.fn();
    setup({ onItemClick }, [...items, { icon: 'C', title: 'Terceiro' }, { icon: 'D', title: 'Quarto' }]);
    const card = (t: string) => screen.getByText(t).closest('[role="button"]')!;
    fireEvent.click(card('Quarto').querySelector('button')!);
    expect(onItemClick).not.toHaveBeenCalled();
    fireEvent.keyDown(card('Primeiro'), { key: 'a' });
    expect(onItemClick).not.toHaveBeenCalled();
    fireEvent.click(card('Primeiro'));
    fireEvent.keyDown(card('Segundo'), { key: 'Enter' });
    fireEvent.keyDown(card('Terceiro'), { key: ' ' });
    expect(onItemClick.mock.calls.map(([i]) => i.title)).toEqual(['Primeiro', 'Segundo', 'Terceiro']);
    expect(screen.queryByText('Terceiro')).toBeNull();
  });

  it('lista vazia não mostra nada', () => {
    setup({}, []);
    expect(screen.queryByRole('button', { name: 'Descartar' })).toBeNull();
  });

  it('sem ação não é clicável', () => {
    setup();
    expect(screen.getByText('Primeiro').closest('[role="button"]')).toBeNull();
  });

  it('fora do provedor avisa o erro', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => renderThemed(<Trigger />)).toThrow('useToastStack must be used within a <ToastStackProvider>');
  });
});
