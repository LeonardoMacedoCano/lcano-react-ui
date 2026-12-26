import type { ReactNode } from 'react';
import { expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { Breadcrumb } from '.';
import { renderThemed } from '../../test/render';

const Link = ({ to, children }: { to: string; children?: ReactNode }) => <a href={to}>{children}</a>;
const items = [{ label: 'Início', path: '/' }, { label: 'Sem rota' }, { label: 'Atual', path: '/atual' }];

it('cria link só para itens com rota que não são o último', () => {
  renderThemed(<Breadcrumb items={items} LinkComponent={Link} />);
  expect(screen.getAllByRole('link').map((a) => [a.textContent, a.getAttribute('href')])).toEqual([['Início', '/']]);
  expect(screen.getByText('Atual').tagName).toBe('STRONG');
});

it('sem LinkComponent mostra só textos, e sem itens não mostra nada', () => {
  const { container, rerender } = renderThemed(<Breadcrumb items={items} />);
  expect(screen.queryByRole('link')).toBeNull();
  expect(screen.getByRole('navigation')).toHaveTextContent('InícioSem rotaAtual');
  rerender(<Breadcrumb items={[]} />);
  expect(container).toBeEmptyDOMElement();
});
