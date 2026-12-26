import { expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ToastNotification } from '.';
import { colors, renderThemed } from '../../test/render';

it.each([['error', colors.warning], ['success', colors.success], ['info', colors.info]] as const)('tipo %s usa a cor certa e fecha', async (type, color) => {
  const onClose = vi.fn();
  const { container } = renderThemed(<ToastNotification type={type} message="Olá" onClose={onClose} />);
  expect(screen.getByText('Olá').parentElement).toHaveStyle({ color, borderLeft: `5px solid ${color}` });
  expect(container.firstChild).toHaveStyle({ position: 'fixed', top: '20px', right: '20px' });
  await userEvent.click(screen.getByRole('button'));
  expect(onClose).toHaveBeenCalledOnce();
});
