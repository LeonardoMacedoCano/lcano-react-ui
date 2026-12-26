import { expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IconButton } from '.';
import { colors, renderThemed } from '../../test/render';

it('tem nome acessível, título, 44px e responde ao clique', async () => {
  const onClick = vi.fn();
  renderThemed(<IconButton icon={<i />} label="Menu" onClick={onClick} />);
  const button = screen.getByRole('button', { name: 'Menu' });
  expect(button).toHaveAttribute('title', 'Menu');
  expect(button).toHaveAttribute('type', 'button');
  expect(button).toHaveStyle({ width: '44px', height: '44px', backgroundColor: colors.secondary });
  await userEvent.click(button);
  expect(onClick).toHaveBeenCalledOnce();
});

it('ativo usa a cor de destaque', () => {
  renderThemed(<IconButton icon={<i />} label="Menu" onClick={() => {}} active />);
  expect(screen.getByRole('button')).toHaveStyle({ backgroundColor: colors.quaternary });
});
