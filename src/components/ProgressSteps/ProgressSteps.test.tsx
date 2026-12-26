import { expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { ProgressSteps } from '.';
import { colors, renderThemed } from '../../test/render';

const filled = () => Array.from(screen.getByRole('progressbar').children).filter((el) => getComputedStyle(el).backgroundColor !== 'rgba(0, 0, 0, 0)' && getComputedStyle(el).backgroundColor !== 'transparent').length;

it('uma bolinha por passo, com os concluídos preenchidos', () => {
  renderThemed(<ProgressSteps label="Progresso" current={2} total={5} />);
  const bar = screen.getByRole('progressbar', { name: 'Progresso' });
  expect(bar.children).toHaveLength(5);
  expect(filled()).toBe(2);
  expect(bar.firstElementChild).toHaveStyle({ backgroundColor: colors.quaternary, width: '14px' });
  expect(bar).toHaveAttribute('aria-valuenow', '2');
  expect(bar).toHaveAttribute('aria-valuemax', '5');
  expect(bar).toHaveAttribute('aria-valuetext', '2 de 5');
});

it.each([[-1, 3, 0, 3], [9, 3, 3, 3], [1, 0, 0, 0], [1, -2, 0, 0]])('valores fora do limite (%s de %s) são ajustados', (current, total, done, dots) => {
  renderThemed(<ProgressSteps label="x" current={current} total={total} locale="en" size="20px" />);
  expect(screen.getByRole('progressbar').children).toHaveLength(dots);
  expect(filled()).toBe(done);
  expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', `${done} of ${dots}`);
});
