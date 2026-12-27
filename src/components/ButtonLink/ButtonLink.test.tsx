import { forwardRef, type AnchorHTMLAttributes } from 'react';
import { expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ButtonLink } from '.';
import { Button } from '../Button';
import { colors, renderThemed } from '../../test/render';

/** Como o Link de um roteador: recebe "to" e desenha um <a>. */
const RouterLink = forwardRef<HTMLAnchorElement, AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }>(
  ({ to, ...props }, ref) => <a ref={ref} href={`/app${to}`} {...props} />
);
RouterLink.displayName = 'RouterLink';

it('é um link de verdade, com endereço', () => {
  renderThemed(<ButtonLink href="/ajuda" description="Ajuda" hint="Dica" icon={<i data-testid="icone" />} target="_blank" />);
  const link = screen.getByRole('link', { name: 'Ajuda' });
  expect(link).toHaveAttribute('href', '/ajuda');
  expect(link).toHaveAttribute('target', '_blank');
  expect(link).toHaveAttribute('title', 'Dica');
  expect(screen.getByTestId('icone')).toBeInTheDocument();
  expect(screen.queryByRole('button')).toBeNull();
});

it('aceita o link do roteador, com as propriedades dele', async () => {
  const onClick = vi.fn((event) => event.preventDefault());
  renderThemed(<ButtonLink as={RouterLink} to="/ajustes" description="Ajustes" onClick={onClick} />);
  const link = screen.getByRole('link', { name: 'Ajustes' });
  expect(link).toHaveAttribute('href', '/app/ajustes');
  await userEvent.click(link);
  expect(onClick).toHaveBeenCalledOnce();
});

it('tem a mesma aparência do Button e nunca aparece sublinhado', () => {
  const look = { variant: 'info', size: 'lg', width: '200px' } as const;
  renderThemed(<><ButtonLink {...look} href="/" description="Link" /><Button {...look} description="Botão" /></>);
  const [link, button] = [screen.getByRole('link'), screen.getByRole('button')].map((el) => getComputedStyle(el));
  for (const name of ['background-color', 'color', 'padding', 'min-height', 'width', 'font-size', 'border-radius', 'display'])
    expect(link.getPropertyValue(name)).toBe(button.getPropertyValue(name));
  expect(link.backgroundColor).not.toBe('');
  expect(screen.getByRole('link')).toHaveStyle({ backgroundColor: colors.info, textDecoration: 'none' });
});
