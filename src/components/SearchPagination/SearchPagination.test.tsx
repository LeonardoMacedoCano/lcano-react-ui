import { expect, it, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SearchPagination } from '.';
import { renderThemed } from '../../test/render';
import { paginateClientSide } from '../../utils';

const page = (index: number) => paginateClientSide(Array.from({ length: 50 }, (_, i) => i), index, 10);
const click = (i: number) => fireEvent.click(screen.getAllByRole('listitem')[i]);

it('no meio, navega para primeira, anterior, próxima e última', () => {
  const loadPage = vi.fn();
  renderThemed(<SearchPagination page={page(2)} loadPage={loadPage} height="35px" width="50%" />);
  expect(screen.getByText('3 / 5')).toBeInTheDocument();
  [0, 1, 2, 3].forEach(click);
  expect(loadPage.mock.calls).toEqual([[0, 10], [1, 10], [3, 10], [4, 10]]);
});

it('nas pontas, bloqueia o que não faz sentido', () => {
  const loadPage = vi.fn();
  const { rerender } = renderThemed(<SearchPagination page={page(0)} loadPage={loadPage} />);
  expect(screen.getAllByRole('listitem')[0]).toHaveStyle({ cursor: 'not-allowed', opacity: '0.2' });
  expect(screen.getAllByRole('listitem')[2]).toHaveStyle({ cursor: 'pointer', opacity: '1' });
  [0, 1].forEach(click);
  rerender(<SearchPagination page={page(4)} loadPage={loadPage} />);
  expect(screen.getByText('5 / 5')).toBeInTheDocument();
  [2, 3].forEach(click);
  expect(loadPage).not.toHaveBeenCalled();
});

it('funciona pelo teclado, pulando o que está bloqueado', async () => {
  const loadPage = vi.fn();
  renderThemed(<SearchPagination page={page(0)} loadPage={loadPage} />);
  expect(screen.getByRole('button', { name: 'Primeira página' })).toBeDisabled();
  expect(screen.getByRole('button', { name: 'Página anterior' })).toBeDisabled();
  await userEvent.tab();
  expect(screen.getByRole('button', { name: 'Próxima página' })).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  await userEvent.tab();
  await userEvent.keyboard(' ');
  expect(loadPage.mock.calls).toEqual([[1, 10], [4, 10]]);
});

it('um clique do mouse no botão pede a página uma vez só', async () => {
  const loadPage = vi.fn();
  renderThemed(<SearchPagination page={page(2)} loadPage={loadPage} locale="en" />);
  await userEvent.click(screen.getByRole('button', { name: 'Previous page' }));
  expect(loadPage.mock.calls).toEqual([[1, 10]]);
  expect(screen.getAllByRole('button').map((b) => b.getAttribute('aria-label'))).toEqual(['First page', 'Previous page', 'Next page', 'Last page']);
});
