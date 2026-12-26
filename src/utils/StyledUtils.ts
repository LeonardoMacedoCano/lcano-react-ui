import { css, type CSSObject } from 'styled-components';
import { VariantColor } from '../types';

export const convertReactStyleToCSSObject = (style: React.CSSProperties): CSSObject => {
  return Object.fromEntries(
    Object.entries(style).map(([key, value]) => [key, value])
  );
}

export interface VariantProps {
  variant: VariantColor;
}

export const getVariantColor = (theme: any, variant?: VariantProps['variant']) => {
  const colors = theme.colors;

  const validVariant = variant || 'info';

  switch (validVariant) {
    case 'primary':
    case 'secondary':
    case 'tertiary':
    case 'quaternary':
    case 'success':
    case 'info':
    case 'warning':
      return colors[validVariant];
    default:
      return colors.defaultColor;
  }
};

/** Text color over a variant: `theme.colors.on<Variant>` when the theme defines it, `white` otherwise. */
export const getOnColor = (theme: any, variant: VariantColor): string =>
  theme.colors[`on${variant.charAt(0).toUpperCase()}${variant.slice(1)}`] ?? theme.colors.white;

/** Outline shown only for keyboard focus. */
export const focusRing = css`
  &:focus-visible {
    outline: ${({ theme }) => theme.metrics?.focusWidth ?? '3px'} solid ${({ theme }) => theme.colors.quaternary};
    outline-offset: 2px;
  }
`;
