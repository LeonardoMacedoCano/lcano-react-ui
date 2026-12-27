import React from 'react';
import { ControlSize, VariantColor } from '../../types';
import { ButtonContent, StyledButton } from '../Button/Button';

export interface ButtonLinkOwnProps {
  variant?: VariantColor;
  width?: string;
  height?: string;
  icon?: React.ReactNode;
  description?: string;
  hint?: string;
  disabledHover?: boolean;
  /** Touch-friendly size. Without it, the link is as tall as its content. */
  size?: ControlSize;
  style?: React.CSSProperties;
}

export type ButtonLinkProps<C extends React.ElementType = 'a'> = ButtonLinkOwnProps & {
  /** Link component of your router, such as `Link` from react-router. Default: a plain `<a>`. */
  as?: C;
} & Omit<React.ComponentPropsWithoutRef<C>, keyof ButtonLinkOwnProps | 'as' | 'children'>;

/** Looks like `Button`, but is a real link: opens in a new tab, shows its address and can be copied. */
const ButtonLink = <C extends React.ElementType = 'a'>({
  as,
  variant,
  description,
  width,
  height,
  icon,
  hint,
  disabledHover,
  size,
  style,
  ...props
}: ButtonLinkProps<C>) => (
  <StyledButton
    as={(as ?? 'a') as React.ElementType}
    $variant={variant}
    $width={width}
    $height={height}
    $hasDescription={!!description}
    $customStyle={{ textDecoration: 'none', ...style }}
    title={hint}
    $disabledHover={disabledHover}
    $size={size}
    {...props}
  >
    <ButtonContent icon={icon} description={description} size={size} />
  </StyledButton>
);

export default ButtonLink;
