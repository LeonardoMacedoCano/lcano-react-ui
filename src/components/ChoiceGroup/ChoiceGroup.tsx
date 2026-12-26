import type { ReactNode } from 'react';
import { FaCheck } from 'react-icons/fa';
import styled from 'styled-components';
import { useStableId } from '../../hooks/useStableId';
import { ControlSize } from '../../types';
import { getOnColor } from '../../utils';
import { CONTROL_FONT_SIZE, CONTROL_PADDING, getControlHeight, getControlRadius } from '../../utils/ControlSizeUtils';

export interface ChoiceGroupOption<T extends string> {
  value: T;
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
}

export interface ChoiceGroupProps<T extends string> {
  /** Question or name of the group, shown above the options. */
  label: string;
  options: ChoiceGroupOption<T>[];
  /** Leave undefined while nothing is chosen. */
  value?: T;
  onChange: (value: T) => void;
  size?: ControlSize;
  direction?: 'row' | 'column';
  disabled?: boolean;
}

const ChoiceGroup = <T extends string>({
  label,
  options,
  value,
  onChange,
  size = 'md',
  direction = 'row',
  disabled = false,
}: ChoiceGroupProps<T>) => {
  const name = useStableId();

  return (
    <ChoiceGroupFieldset disabled={disabled}>
      <ChoiceGroupLegend>{label}</ChoiceGroupLegend>
      <ChoiceGroupOptions $direction={direction}>
        {options.map((option) => (
          <ChoiceGroupItem key={option.value}>
            <ChoiceGroupRadio
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              disabled={option.disabled}
              onChange={() => onChange(option.value)}
            />
            <ChoiceGroupCard $size={size}>
              {option.icon && <ChoiceGroupIcon aria-hidden>{option.icon}</ChoiceGroupIcon>}
              <span>{option.label}</span>
              <ChoiceGroupMark aria-hidden><FaCheck /></ChoiceGroupMark>
            </ChoiceGroupCard>
          </ChoiceGroupItem>
        ))}
      </ChoiceGroupOptions>
    </ChoiceGroupFieldset>
  );
};

export default ChoiceGroup;

const ChoiceGroupFieldset = styled.fieldset`
  min-width: 0;
  margin: 0;
  padding: 0;
  border: none;
  font-family: ${({ theme }) => theme.metrics?.fontFamily ?? 'inherit'};
  color: ${({ theme }) => theme.colors.white};
`;

const ChoiceGroupLegend = styled.legend`
  padding: 0;
  margin-bottom: 8px;
  font-weight: 600;
`;

const ChoiceGroupOptions = styled.div<{ $direction: 'row' | 'column' }>`
  display: flex;
  flex-direction: ${({ $direction }) => $direction};
  flex-wrap: ${({ $direction }) => ($direction === 'row' ? 'wrap' : 'nowrap')};
  gap: 12px;
`;

const ChoiceGroupItem = styled.label`
  position: relative;
  display: block;
  max-width: 100%;
`;

const ChoiceGroupMark = styled.span`
  display: flex;
  margin-left: auto;
  visibility: hidden;
`;

const ChoiceGroupIcon = styled.span`
  display: flex;
  flex-shrink: 0;
`;

const ChoiceGroupCard = styled.span<{ $size: ControlSize }>`
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: ${({ theme, $size }) => getControlHeight(theme, $size)};
  padding: 8px ${({ $size }) => CONTROL_PADDING[$size]};
  font-size: ${({ $size }) => CONTROL_FONT_SIZE[$size]};
  font-weight: 600;
  overflow-wrap: anywhere;
  background-color: ${({ theme }) => theme.colors.secondary};
  border: 2px solid ${({ theme }) => theme.colors.gray};
  border-radius: ${({ theme }) => getControlRadius(theme)};
`;

/** The native radio covers the card, invisible: arrows, touch and screen readers work as in any form. */
const ChoiceGroupRadio = styled.input`
  position: absolute;
  inset: 0;
  z-index: 1;
  width: 100%;
  height: 100%;
  margin: 0;
  opacity: 0;
  cursor: pointer;

  &:checked + ${ChoiceGroupCard} {
    color: ${({ theme }) => getOnColor(theme, 'quaternary')};
    background-color: ${({ theme }) => theme.colors.quaternary};
    border-color: ${({ theme }) => theme.colors.quaternary};
  }

  &:checked + ${ChoiceGroupCard} ${ChoiceGroupMark} {
    visibility: visible;
  }

  &:focus-visible + ${ChoiceGroupCard} {
    outline: ${({ theme }) => theme.metrics?.focusWidth ?? '3px'} solid ${({ theme }) => theme.colors.quaternary};
    outline-offset: 2px;
  }

  &:disabled {
    cursor: not-allowed;
  }

  &:disabled + ${ChoiceGroupCard} {
    opacity: 0.5;
  }
`;
