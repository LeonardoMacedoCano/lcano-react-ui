import { describe, expect, it } from 'vitest';
import { Stack, type StackProps } from '.';
import { colors, renderThemed } from '../../test/render';

const stack = (props: Partial<StackProps> = {}) =>
  renderThemed(<Stack {...props}><p>a</p><p>b</p></Stack>).container.firstElementChild as HTMLElement;

describe('Stack', () => {
  it('por padrão é uma linha de largura total sem quebra', () => {
    expect(stack()).toHaveStyle({ display: 'flex', flexDirection: 'row', flexWrap: 'nowrap', width: '100%', height: 'auto' });
  });

  it('aplica direção, tamanho, espaço e estilo', () => {
    expect(stack({ direction: 'column', width: '50%', height: '10px', gap: '8px', style: { minWidth: 0 } })).toHaveStyle({
      flexDirection: 'column', width: '50%', height: '10px', gap: '8px', minWidth: '0',
    });
  });

  it.each([
    [{ alignCenter: true }, { alignItems: 'center' }],
    [{ alignRight: true }, { alignItems: 'flex-end' }],
    [{ justifyCenter: true }, { justifyContent: 'center' }],
    [{ justifyBetween: true }, { justifyContent: 'space-between' }],
    [{ wrap: true }, { flexWrap: 'wrap' }],
  ] as [Partial<StackProps>, Record<string, string>][])('%o', (props, style) => {
    expect(stack(props)).toHaveStyle(style);
  });

  it('só quebra linha na direção row', () => {
    expect(stack({ wrap: true, direction: 'column' })).toHaveStyle({ flexWrap: 'nowrap' });
  });

  it.each([
    ['row', 'left', 'border-left'],
    ['row', 'x', 'border-left'],
    ['row', 'right', 'border-right'],
    ['column', 'top', 'border-top'],
    ['column', 'y', 'border-top'],
    ['column', 'bottom', 'border-bottom'],
  ] as const)('divisor %s/%s desenha %s só entre os itens', (direction, divider, property) => {
    const [first, second] = Array.from(stack({ direction, divider }).children);
    expect(getComputedStyle(first).getPropertyValue(property)).toBe('');
    expect(second).toHaveStyle(`${property}: 1px solid ${colors.gray}`);
  });

  it('divisor x em linha vira grade de colunas iguais, e divisor incompatível não desenha', () => {
    expect(stack({ divider: 'x' })).toHaveStyle({ display: 'grid' });
    const second = stack({ direction: 'row', divider: 'top' }).children[1];
    expect(getComputedStyle(second).borderTop).not.toContain('1px');
    const other = stack({ direction: 'column', divider: 'left' }).children[1];
    expect(getComputedStyle(other).borderLeft).not.toContain('1px');
  });
});
