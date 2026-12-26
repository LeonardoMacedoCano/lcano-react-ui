import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, screen } from '@testing-library/react';
import { SearchSelectField, buildSearchSelectAdapter } from '.';
import { renderThemed } from '../../test/render';

const options = [{ key: '1', value: 'Ana' }, { key: '2', value: 'Bia' }];
const fetchOptions = vi.fn();
const onSelect = vi.fn();
beforeEach(() => {
  vi.useFakeTimers();
  fetchOptions.mockReset().mockResolvedValue(options);
  onSelect.mockReset();
});
const wait = (ms = 300) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });
const input = () => screen.getByRole('textbox') as HTMLInputElement;
const start = (props = {}) => renderThemed(<SearchSelectField label="Pessoa" fetchOptions={fetchOptions} onSelect={onSelect} {...props} />);

describe('SearchSelectField', () => {
  it('ao clicar busca tudo depois de 300 ms e mostra as opções', async () => {
    start();
    expect(input()).toHaveAttribute('placeholder', 'Digite para pesquisar...');
    fireEvent.click(input());
    await wait(299);
    expect(fetchOptions).not.toHaveBeenCalled();
    await wait(1);
    expect(fetchOptions).toHaveBeenCalledWith('', 0);
    expect(screen.getByText('Ana')).toBeInTheDocument();
  });

  it('digitar espera uma pausa e busca uma vez só', async () => {
    start();
    fireEvent.click(input());
    fireEvent.change(input(), { target: { value: 'b' } });
    await wait(100);
    fireEvent.change(input(), { target: { value: 'bi' } });
    await wait();
    expect(fetchOptions.mock.calls).toEqual([['bi', 0]]);
  });

  it('escolher preenche, avisa e fecha; o X limpa', async () => {
    start();
    fireEvent.click(input());
    await wait();
    fireEvent.click(screen.getByText('Bia'));
    expect(onSelect).toHaveBeenCalledWith(options[1]);
    expect(input().value).toBe('Bia');
    expect(screen.queryByText('Ana')).toBeNull();
    fireEvent.click(document.querySelector('svg')!);
    expect(onSelect).toHaveBeenLastCalledWith(undefined);
    expect(input().value).toBe('');
  });

  it('mostra carregando, vazio e trata erro como vazio', async () => {
    let fail: (e: Error) => void = () => {};
    fetchOptions.mockReturnValue(new Promise((_, reject) => { fail = reject; }));
    start({ noResultsMessage: 'Nada' });
    fireEvent.click(input());
    expect(screen.getByText('Nada')).toBeInTheDocument();
    await wait();
    expect(screen.queryByText('Nada')).toBeNull();
    await act(async () => fail(new Error('x')));
    expect(screen.getByText('Nada')).toBeInTheDocument();
  });

  it('loadAllOnFocus desligado só busca com texto', async () => {
    start({ loadAllOnFocus: false });
    fireEvent.click(input());
    await wait();
    expect(fetchOptions).not.toHaveBeenCalled();
    fireEvent.change(input(), { target: { value: 'a' } });
    await wait();
    expect(fetchOptions).toHaveBeenCalledWith('a', 0);
  });

  it('desabilitado não abre nem altera', async () => {
    start({ disabled: true, value: options[0] });
    fireEvent.click(input().parentElement!);
    fireEvent.change(input(), { target: { value: 'z' } });
    await wait();
    expect(fetchOptions).not.toHaveBeenCalled();
    expect(input().value).toBe('Ana');
  });

  it('acompanha o valor recebido de fora', () => {
    const { rerender } = start({ value: options[0] });
    expect(input().value).toBe('Ana');
    rerender(<SearchSelectField label="Pessoa" fetchOptions={fetchOptions} onSelect={onSelect} value={options[1]} />);
    expect(input().value).toBe('Bia');
  });

  it('sair do campo mantém a escolha com chave numérica', async () => {
    start({ value: options[0] });
    fireEvent.click(input());
    await wait();
    fireEvent.blur(input(), { relatedTarget: document.body });
    expect(input().value).toBe('Ana');
    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.queryByText('Bia')).toBeNull();
  });

  it('sair do campo sem escolher descarta o texto; foco dentro do componente não', () => {
    start();
    fireEvent.change(input(), { target: { value: 'solto' } });
    fireEvent.blur(input(), { relatedTarget: input() });
    expect(input().value).toBe('solto');
    fireEvent.blur(input(), { relatedTarget: null });
    expect(input().value).toBe('');
    expect(onSelect).toHaveBeenCalledWith(undefined);
  });

  it('alterar o texto de uma escolha desfaz a escolha ao sair', () => {
    start({ value: options[0] });
    fireEvent.change(input(), { target: { value: 'An' } });
    fireEvent.blur(input(), { relatedTarget: null });
    expect(onSelect).toHaveBeenCalledWith(undefined);
  });

  it('sair do campo mantém chave de texto, mas trata chave 0 ou negativa como vazia', () => {
    start({ value: { key: 'abc-def', value: 'Ana' } });
    fireEvent.blur(input(), { relatedTarget: null });
    expect(onSelect).not.toHaveBeenCalled();
    cleanup();
    start({ value: { key: '0', value: 'Ana' } });
    fireEvent.blur(input(), { relatedTarget: null });
    expect(onSelect).toHaveBeenCalledWith(undefined);
    expect(input().value).toBe('');
  });
});

describe('buildSearchSelectAdapter', () => {
  type Item = { id: number; nome: string };
  const item: Item = { id: 7, nome: 'Sete' };
  const make = (extra = {}) => {
    const searchOptions = vi.fn().mockResolvedValue([item]);
    const onUpdate = vi.fn();
    const adapter = buildSearchSelectAdapter<Item>({
      searchOptions, onUpdate,
      mapToOption: (i) => ({ key: String(i.id), value: i.nome }),
      mapFromOption: (o) => ({ id: Number(o.key), nome: o.value }),
      ...extra,
    });
    return { adapter, searchOptions, onUpdate };
  };

  it('converte ida e volta, com 10 por página', async () => {
    const { adapter, searchOptions, onUpdate } = make({ value: item });
    expect(await adapter.fetchOptions('s', 2)).toEqual([{ key: '7', value: 'Sete' }]);
    expect(searchOptions).toHaveBeenCalledWith('s', 2, 10);
    expect(adapter.optionValue).toEqual({ key: '7', value: 'Sete' });
    adapter.onSelect({ key: '7', value: 'Sete' });
    expect(onUpdate).toHaveBeenLastCalledWith(item);
    adapter.onSelect(undefined);
    expect(onUpdate).toHaveBeenLastCalledWith(undefined);
  });

  it('sem valor não tem opção e aceita outro tamanho de página', async () => {
    const { adapter, searchOptions } = make({ pageSize: 3 });
    expect(adapter.optionValue).toBeUndefined();
    await adapter.fetchOptions('', 0);
    expect(searchOptions).toHaveBeenCalledWith('', 0, 3);
  });
});
