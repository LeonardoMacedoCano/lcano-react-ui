import React from 'react';
import styled, { css } from 'styled-components';
import { convertReactStyleToCSSObject, focusRing, getOnColor, getVariantColor } from '../../utils';
import { CONTROL_FONT_SIZE, CONTROL_PADDING, getControlHeight, getControlRadius } from '../../utils/ControlSizeUtils';
import { ControlSize, VariantColor } from '../../types';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: VariantColor;
  width?: string;
  height?: string;
  icon?: React.ReactNode;
  description?: string;
  hint?: string;
  disabledHover?: boolean;
  /** Touch-friendly size. Without it, the button is as tall as its content. */
  size?: ControlSize;
  style?: React.CSSProperties;
}

const Button: React.FC<ButtonProps> = ({
  variant,
  description,
  width,
  height,
  icon,
  hint,
  disabled,
  disabledHover,
  size,
  style,
  ...props
}) => {
  return (
    <StyledButton
      $variant={variant}
      $width={width}
      $height={height}
      $hasDescription={!!description}
      $customStyle={style}
      title={hint}
      disabled={disabled}
      $disabledHover={disabledHover}
      $size={size}
      {...props}
    >
      <ButtonContent icon={icon} description={description} size={size} />
    </StyledButton>
  );
};

export default Button;

/** Icon and label, shared with `ButtonLink`. */
export const ButtonContent: React.FC<Pick<ButtonProps, 'icon' | 'description' | 'size'>> = ({ icon, description, size }) => (
  <>
    {icon && <IconWrapper>{icon}</IconWrapper>}
    {description && <Description $spaced={!size || !!icon}>{description}</Description>}
  </>
);

interface StyledButtonProps {
  $variant?: VariantColor;
  $width?: string;
  $height?: string;
  $hasDescription?: boolean;
  $disabledHover?: boolean;
  $size?: ControlSize;
  $customStyle?: React.CSSProperties;
}

const getButtonVariantStyles = (variant: StyledButtonProps['$variant'], theme: any) => {
  if (!variant) return '';
  return css`
    background-color: ${getVariantColor(theme, variant)};
    color: ${getOnColor(theme, variant)};
  `;
};

const sizeStyles = css<StyledButtonProps>`
  ${({ $size, $hasDescription, theme }) => $size && css`
    min-width: ${getControlHeight(theme, $size)};
    min-height: ${getControlHeight(theme, $size)};
    padding: ${$hasDescription ? `8px ${CONTROL_PADDING[$size]}` : '0'};
    font-size: ${CONTROL_FONT_SIZE[$size]};
  `}
`;

export const StyledButton = styled.button<StyledButtonProps>`
  box-sizing: border-box;
  border: ${({ $hasDescription, theme }) => ($hasDescription ? `1px solid ${theme.colors.gray}` : 'none')};
  border-radius: ${({ theme }) => getControlRadius(theme)};
  ${({ theme }) => theme.metrics?.fontFamily && css`font-family: ${theme.metrics.fontFamily};`}
  padding: ${({ $hasDescription }) => ($hasDescription ? '8px 16px' : '0')};
  font-size: 0.95em;
  font-weight: 600;
  cursor: ${props => (props.disabled ? 'not-allowed' : 'pointer')};
  outline: none;
  transition: background-color 0.3s ease, opacity 0.3s ease;
  opacity: ${props => (props.disabled ? '0.3' : '1')};
  width: ${props => props.$width || 'auto'};
  height: ${props => props.$height || 'auto'};
  display: inline-flex;
  align-items: center;
  justify-content: center;

  &:hover {
    opacity: ${props => (props.$disabledHover ? '1' : '0.85')};
  }

  ${focusRing}

  ${sizeStyles}

  ${({ $variant, theme }) => getButtonVariantStyles($variant, theme)}

  ${props => props.$customStyle && css`${convertReactStyleToCSSObject(props.$customStyle)}`}
`;

const IconWrapper = styled.span`
  display: flex;
  align-items: center;
  justify-content: center;
`;

const Description = styled.span<{ $spaced: boolean }>`
  margin-left: ${({ $spaced }) => ($spaced ? '8px' : '0')};
`;
