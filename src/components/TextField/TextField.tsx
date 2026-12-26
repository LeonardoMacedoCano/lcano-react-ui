import { forwardRef, type InputHTMLAttributes } from 'react';
import styled from 'styled-components';
import { useStableId } from '../../hooks/useStableId';
import { ControlSize } from '../../types';
import { CONTROL_FONT_SIZE, getControlHeight, getControlRadius } from '../../utils/ControlSizeUtils';

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'value' | 'defaultValue' | 'onChange' | 'width'> {
  label: string;
  value: string;
  onChange?: (value: string) => void;
  /** Shown below the field and announced by screen readers. Also marks the field as invalid. */
  error?: string;
  helperText?: string;
  size?: ControlSize;
  width?: string;
}

const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, value, onChange, error, helperText, size = 'md', width = '100%', id, 'aria-describedby': describedBy, ...props },
  ref
) {
  const generatedId = useStableId();
  const inputId = id ?? generatedId;
  const helperId = `${inputId}-helper`;
  const errorId = `${inputId}-error`;
  const description = [describedBy, helperText && helperId, error && errorId].filter(Boolean).join(' ');

  return (
    <TextFieldContainer $width={width}>
      <TextFieldLabel htmlFor={inputId}>{label}</TextFieldLabel>
      <TextFieldInput
        type="text"
        {...props}
        ref={ref}
        id={inputId}
        value={value}
        readOnly={props.readOnly ?? !onChange}
        onChange={(event) => onChange?.(event.target.value)}
        aria-invalid={error ? true : props['aria-invalid']}
        aria-describedby={description || undefined}
        $size={size}
        $hasError={!!error}
      />
      {helperText && <TextFieldHelper id={helperId}>{helperText}</TextFieldHelper>}
      {error && <TextFieldError id={errorId} role="alert">{error}</TextFieldError>}
    </TextFieldContainer>
  );
});

export default TextField;

const TextFieldContainer = styled.div<{ $width: string }>`
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: ${({ $width }) => $width};
  max-width: 100%;
  font-family: ${({ theme }) => theme.metrics?.fontFamily ?? 'inherit'};
  color: ${({ theme }) => theme.colors.white};
`;

const TextFieldLabel = styled.label`
  font-weight: 600;
`;

const TextFieldInput = styled.input<{ $size: ControlSize; $hasError: boolean }>`
  box-sizing: border-box;
  width: 100%;
  min-height: ${({ theme, $size }) => getControlHeight(theme, $size)};
  margin: 0;
  padding: 8px 12px;
  font-family: inherit;
  font-size: ${({ $size }) => CONTROL_FONT_SIZE[$size]};
  color: inherit;
  background-color: ${({ theme }) => theme.colors.secondary};
  border: 2px solid ${({ theme, $hasError }) => ($hasError ? theme.colors.warning : theme.colors.gray)};
  border-radius: ${({ theme }) => getControlRadius(theme)};

  &::placeholder {
    color: inherit;
    opacity: 0.7;
  }

  &:focus {
    outline: ${({ theme }) => theme.metrics?.focusWidth ?? '3px'} solid ${({ theme }) => theme.colors.quaternary};
    outline-offset: 1px;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
`;

const TextFieldHelper = styled.span`
  font-size: 0.875rem;
`;

const TextFieldError = styled(TextFieldHelper)`
  font-weight: 600;

  &::before {
    content: '⚠ ' / '';
  }
`;
