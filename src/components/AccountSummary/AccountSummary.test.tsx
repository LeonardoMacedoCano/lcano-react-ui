import { expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AccountSummary } from '.';
import { renderThemed } from '../../test/render';

const user = { name: 'Pessoa Exemplo', email: 'pessoa@example.com', avatarUrl: 'https://example.com/a.svg' };

it('mostra nome e avatar, esconde o e-mail por padrão e sai', async () => {
  const onLogout = vi.fn();
  const { container } = renderThemed(<AccountSummary user={user} onLogout={onLogout} />);
  expect(screen.getByText('Pessoa Exemplo')).toBeInTheDocument();
  expect(screen.queryByText(user.email)).toBeNull();
  expect(container.querySelector('img')).toHaveAttribute('src', user.avatarUrl);
  await userEvent.click(screen.getByRole('button', { name: 'Sair' }));
  expect(onLogout).toHaveBeenCalledOnce();
});

it('mostra e-mail quando pedido, em inglês e sem avatar', () => {
  const { container } = renderThemed(<AccountSummary user={{ name: 'A', email: user.email }} onLogout={() => {}} showEmail locale="en" />);
  expect(screen.getByText(user.email)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Log out' })).toBeInTheDocument();
  expect(container.querySelector('img')).toBeNull();
});
