import styled from 'styled-components';
import { Locale } from '../../types';

export interface ProgressStepsProps {
  /** Steps already finished. */
  current: number;
  total: number;
  /** Name announced by screen readers. */
  label: string;
  locale?: Locale;
  /** Diameter of each dot. */
  size?: string;
}

const UI_TEXT: Record<Locale, (current: number, total: number) => string> = {
  pt: (current, total) => `${current} de ${total}`,
  en: (current, total) => `${current} of ${total}`,
};

const ProgressSteps = ({ current, total, label, locale = 'pt', size = '14px' }: ProgressStepsProps) => {
  const steps = Math.max(0, Math.floor(total));
  const done = Math.min(steps, Math.max(0, Math.floor(current)));

  return (
    <ProgressStepsContainer
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={steps}
      aria-valuenow={done}
      aria-valuetext={UI_TEXT[locale](done, steps)}
    >
      {Array.from({ length: steps }, (_, index) => <ProgressStepsDot key={index} $done={index < done} $size={size} />)}
    </ProgressStepsContainer>
  );
};

export default ProgressSteps;

const ProgressStepsContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const ProgressStepsDot = styled.span<{ $done: boolean; $size: string }>`
  box-sizing: border-box;
  width: ${({ $size }) => $size};
  height: ${({ $size }) => $size};
  border-radius: 50%;
  border: 2px solid ${({ theme, $done }) => ($done ? theme.colors.quaternary : theme.colors.gray)};
  background-color: ${({ theme, $done }) => ($done ? theme.colors.quaternary : 'transparent')};
`;
