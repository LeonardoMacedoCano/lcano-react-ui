import { describe, expect, it, vi } from 'vitest';
import * as u from '.';
import { DEFAULT_THEME_SYSTEM } from '../styles';

const date = new Date(2026, 0, 5, 7, 8, 9);

describe('datas', () => {
  it('formata para exibição e para o servidor', () => {
    expect(u.formatDateToBrString(date)).toBe('05/01/2026');
    expect(u.formatDateTimeToBrString(date)).toBe('05/01/2026 07:08:09');
    expect(u.formatDateToYMDString(date)).toBe('2026-01-05');
    expect(u.formatDateToYMString(date)).toBe('2026-01');
    expect(u.formatIsoDateToBrDate('2026-01-05')).toBe('05/01/2026');
    expect(u.parseShortStringToDateTime('2026,0,5,7,8')).toBe('05/01/26 07:08');
  });

  it('vazio vira texto vazio', () => {
    expect([u.formatDateToBrString(undefined), u.formatDateToYMDString(undefined), u.formatDateToYMString(undefined), u.parseShortStringToDateTime(undefined)]).toEqual(['', '', '', '']);
  });

  it('lê a data no fuso local, sem voltar um dia', () => {
    expect(u.parseDateStringToDate('2026-01-05')).toEqual(new Date(2026, 0, 5));
  });

  it('valida', () => {
    expect([date, '2026-01-05', 0].map(u.isDateValid)).toEqual([true, true, true]);
    expect(['x', null, undefined, {}, new Date('x')].map(u.isDateValid)).toEqual([false, false, false, false, false]);
  });
});

describe('valores de campo', () => {
  it.each([
    ['STRING', 5, '5'], ['STRING', null, ''], ['STRING', undefined, ''],
    ['DATE', date, '2026-01-05'], ['DATE', '2026-02-01', '2026-02-01'],
    ['MONTH', date, '2026-01'], ['MONTH', '2026-02', '2026-02'],
    ['BOOLEAN', true, 'true'], ['BOOLEAN', false, 'false'], ['BOOLEAN', 'TRUE', 'true'], ['BOOLEAN', 'x', 'false'], ['BOOLEAN', 1, 'false'],
    ['NUMBER', 1.5, '1.5'], ['NUMBER', '1.', '1.'],
    ['SELECT', { key: 'a', value: 'A' }, 'a'], ['SELECT', 'b', 'b'],
  ] as const)('%s %o vira "%s"', (type, value, expected) => {
    expect(u.formatFieldValueToString(type, value)).toBe(expected);
  });

  it.each([
    [['12345.678', 3, 2], '123.67'], [['5', 3, 2, 10], '10'], [['50', 3, 2, 0, 20], '20'], [['7', 3, 2, 0, 20], '7'], [['1.', 3, 2], '1'],
  ] as [[string, number, number, number?, number?], string][])('limites %o', (args, expected) => {
    expect(u.formatNumericInputWithLimits(...args)).toBe(expected);
  });

  it.each([['R$ 1,5', '1.5'], ['1.2.3', '1.23'], ['abc', ''], ['-5', '5']])('limpa "%s"', (typed, expected) => {
    expect(u.sanitizeNumericInput(typed, 8, 2)).toBe(expected);
  });

  it('agrupa milhares', () => {
    expect(u.formatGroupedNumber(1234.5)).toBe('1.234,50');
    expect(u.formatGroupedNumber('1234.567', 'en')).toBe('1,234.57');
    expect(u.formatGroupedNumber(1234.5678, 'pt', 4)).toBe('1.234,5678');
    expect(u.formatGroupedNumber(10, 'pt', 0)).toBe('10');
    expect(['', 'abc'].map((v) => u.formatGroupedNumber(v))).toEqual(['', 'abc']);
    expect(u.formatGroupedNumber(null as never)).toBe('');
  });

  it('booleano por idioma', () => {
    expect([u.formatBooleanToSimNao('true'), u.formatBooleanToSimNao('x'), u.formatBooleanToSimNao('true', 'en'), u.formatBooleanToSimNao('false', 'en')]).toEqual(['Sim', 'Não', 'Yes', 'No']);
  });
});

describe('paginação local', () => {
  it('corta, informa as pontas e corrige página que não existe', () => {
    const list = [1, 2, 3, 4, 5];
    expect(u.paginateClientSide(list, 0, 2)).toEqual({ content: [1, 2], totalElements: 5, totalPages: 3, size: 2, number: 0, first: true, last: false, numberOfElements: 2 });
    expect(u.paginateClientSide(list, 99, 2)).toMatchObject({ content: [5], number: 2, last: true, numberOfElements: 1 });
    expect(u.paginateClientSide([], 0, 2)).toMatchObject({ content: [], totalPages: 1, first: true, last: true });
  });
});

describe('estilo', () => {
  it('resolve a variante, com info como padrão e undefined para desconhecida', () => {
    expect(u.getVariantColor(DEFAULT_THEME_SYSTEM, 'success')).toBe(DEFAULT_THEME_SYSTEM.colors.success);
    expect(u.getVariantColor(DEFAULT_THEME_SYSTEM)).toBe(DEFAULT_THEME_SYSTEM.colors.info);
    expect(u.getVariantColor(DEFAULT_THEME_SYSTEM, 'x' as never)).toBeUndefined();
    expect(u.convertReactStyleToCSSObject({ color: 'red' })).toEqual({ color: 'red' });
  });
});

describe('copyToClipboard sem API moderna', () => {
  const old = (exec: () => boolean) => {
    vi.stubGlobal('isSecureContext', false);
    document.execCommand = vi.fn(exec);
  };
  it.each([[() => true, true], [() => false, false], [() => { throw new Error('x'); }, false]])('usa o método antigo e limpa a página', async (exec, expected) => {
    old(exec);
    expect(await u.copyToClipboard('x')).toBe(expected);
    expect(document.querySelector('textarea')).toBeNull();
  });
});
