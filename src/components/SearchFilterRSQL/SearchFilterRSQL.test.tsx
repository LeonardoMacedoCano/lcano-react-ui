import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { SearchFilterRSQL } from '.';
import { renderThemed } from '../../test/render';
import { formatDateToYMDString, formatIsoDateToBrDate } from '../../utils';
import type { Field } from '../../types';

const fields: Field[] = [
  { name: 'nome', label: 'Nome', type: 'STRING' },
  { name: 'valor', label: 'Valor', type: 'NUMBER' },
  { name: 'data', label: 'Data', type: 'DATE' },
  { name: 'ativo', label: 'Ativo', type: 'BOOLEAN' },
  { name: 'tipo', label: 'Tipo', type: 'SELECT', options: [{ key: 'A', value: 'Tipo A' }] },
];
const onSearch = vi.fn();
beforeEach(() => onSearch.mockClear());

const control = (i: number) => document.querySelectorAll('input,select')[i] as HTMLInputElement;
const set = (i: number, value: string) => fireEvent.change(control(i), { target: { value } });
const add = () => fireEvent.click(screen.getByTitle('Adicionar'));
const start = () => renderThemed(<SearchFilterRSQL fields={fields} onSearch={onSearch} />);

describe('SearchFilterRSQL', () => {
  it('começa bloqueado e libera em ordem', () => {
    start();
    expect(control(1)).toBeDisabled();
    expect(control(2)).toBeDisabled();
    expect(screen.getByTitle('Adicionar')).toBeDisabled();
    set(0, 'nome');
    expect(control(1)).toBeEnabled();
    expect(screen.getByTitle('Adicionar')).toBeDisabled();
    set(2, 'ana');
    expect(screen.getByTitle('Adicionar')).toBeEnabled();
  });

  it('texto vira =ilike=, mostra a etiqueta e limpa os campos', () => {
    start();
    set(0, 'nome'); set(2, 'ana'); add();
    expect(onSearch).toHaveBeenCalledWith('nome=ilike=ana');
    expect(screen.getByText('Nome Contém ana')).toBeInTheDocument();
    expect(control(0).value).toBe('');
  });

  it('combina filtros com ; e aceita Enter', () => {
    start();
    set(0, 'nome'); set(1, 'Igual'); set(2, 'ana'); add();
    set(0, 'valor'); set(1, 'Maior'); set(2, '10');
    fireEvent.keyDown(control(2), { key: 'Enter' });
    expect(onSearch).toHaveBeenLastCalledWith('nome==ana;valor=>=10');
  });

  it('operadores que já têm = não ganham outro', () => {
    start();
    set(0, 'valor'); set(1, 'Maior ou igual'); set(2, '10'); add();
    expect(onSearch).toHaveBeenLastCalledWith('valor>=10');
  });

  it('data começa em hoje e aparece em formato brasileiro', () => {
    start();
    const today = formatDateToYMDString(new Date());
    set(0, 'data');
    expect(control(2).value).toBe(today);
    add();
    expect(onSearch).toHaveBeenLastCalledWith(`data==${today}`);
    expect(screen.getByText(`Data Igual ${formatIsoDateToBrDate(today)}`)).toBeInTheDocument();
    set(0, 'data'); set(2, '2026-01-02'); add();
    expect(onSearch).toHaveBeenLastCalledWith(`data==${today};data==2026-01-02`);
  });

  it('booleano começa em Sim, e seleção mostra o texto da opção', () => {
    start();
    set(0, 'ativo'); add();
    expect(screen.getByText('Ativo Igual Sim')).toBeInTheDocument();
    set(0, 'tipo'); set(2, 'A'); add();
    expect(onSearch).toHaveBeenLastCalledWith('ativo==true;tipo==A');
    expect(screen.getByText('Tipo Igual Tipo A')).toBeInTheDocument();
  });

  it('ignora filtro repetido e remove filtro', () => {
    start();
    set(0, 'nome'); set(2, 'ana'); add();
    set(0, 'nome'); set(2, 'ana'); add();
    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(control(0).value).toBe('');
    fireEvent.click(screen.getByText('Nome Contém ana').parentElement!.querySelector('button')!);
    expect(onSearch).toHaveBeenLastCalledWith('');
    expect(screen.queryByText('Nome Contém ana')).toBeNull();
  });

  it('voltar para o campo vazio limpa tudo, e Enter sem valor não busca', () => {
    start();
    set(0, 'nome');
    fireEvent.keyDown(control(2), { key: 'Enter' });
    expect(onSearch).not.toHaveBeenCalled();
    set(0, '');
    expect(control(1)).toBeDisabled();
  });

  it('funciona em inglês e com campo retirado depois', () => {
    const { rerender } = renderThemed(<SearchFilterRSQL fields={fields} onSearch={onSearch} locale="en" />);
    set(0, 'nome'); set(2, 'ana');
    fireEvent.click(screen.getByTitle('Add'));
    expect(screen.getByText('Nome Contains ana')).toBeInTheDocument();
    rerender(<SearchFilterRSQL fields={[]} onSearch={onSearch} locale="en" />);
    expect(screen.getByText('Contains ana')).toBeInTheDocument();
  });
});
