// @vitest-environment jsdom
import { version } from 'react';
import { expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { App } from './App';

it('inclui, confirma a exclusão, abre a ajuda e não gera avisos do React', async () => {
  const warnings = vi.spyOn(console, 'error').mockImplementation(() => {});
  console.log('React', version);
  render(<App />);
  fireEvent.change(screen.getAllByRole('textbox')[0], { target: { value: 'Bia' } });
  fireEvent.click(screen.getByRole('button', { name: 'Incluir' }));
  expect(screen.getAllByRole('row')).toHaveLength(3);
  fireEvent.click(screen.getAllByRole('row')[2].querySelector('button')!);
  expect(await screen.findByText('Excluir Bia?')).toBeTruthy();
  fireEvent.click(screen.getByText('ACEITAR'));
  await waitFor(() => expect(screen.getByText('Excluído')).toBeTruthy());
  expect(screen.getAllByRole('row')).toHaveLength(2);
  fireEvent.click(screen.getByRole('button', { name: 'Ajuda' }));
  expect(screen.getByText('Texto de ajuda')).toBeTruthy();
  expect(warnings.mock.calls).toEqual([]);
});
