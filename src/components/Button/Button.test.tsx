import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from '.';
import { colors, renderThemed } from '../../test/render';
import type { VariantColor } from '../../types';

describe('Button', () => {
  it('mostra descrição e ícone e responde a clique, Enter e espaço', async () => {
    const onClick = vi.fn();
    renderThemed(<Button description="Salvar" icon={<i data-testid="icone" />} onClick={onClick} />);
    const button = screen.getByRole('button', { name: 'Salvar' });
    expect(screen.getByTestId('icone')).toBeInTheDocument();
    await userEvent.click(button);
    button.focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it('desabilitado não dispara clique e fica esmaecido', async () => {
    const onClick = vi.fn();
    renderThemed(<Button description="Salvar" disabled onClick={onClick} />);
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    expect(button).toHaveStyle({ opacity: '0.3', cursor: 'not-allowed' });
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('usa hint como title e repassa atributos nativos', () => {
    renderThemed(<Button hint="Dica" type="submit" aria-label="Enviar" data-x="1" />);
    const button = screen.getByRole('button', { name: 'Enviar' });
    expect(button).toHaveAttribute('title', 'Dica');
    expect(button).toHaveAttribute('type', 'submit');
    expect(button).toHaveAttribute('data-x', '1');
  });

  it.each(['primary', 'secondary', 'tertiary', 'quaternary', 'success', 'info', 'warning'] as VariantColor[])(
    'variante %s usa a cor do tema com texto na cor white',
    (variant) => {
      renderThemed(<Button description="x" variant={variant} />);
      expect(screen.getByRole('button')).toHaveStyle({ backgroundColor: colors[variant], color: colors.white });
    }
  );

  it('com descrição tem borda e espaçamento; só com ícone, não', () => {
    renderThemed(<><Button description="Texto" /><Button aria-label="icone" icon={<i />} /></>);
    expect(screen.getByRole('button', { name: 'Texto' })).toHaveStyle({ padding: '8px 16px', border: `1px solid ${colors.gray}` });
    expect(screen.getByRole('button', { name: 'icone' })).toHaveStyle({ padding: '0px' });
  });

  it('aceita largura, altura e estilo próprio', () => {
    renderThemed(<Button description="x" width="100px" height="30px" style={{ borderRadius: '50%' }} disabledHover />);
    expect(screen.getByRole('button')).toHaveStyle({ width: '100px', height: '30px', borderRadius: '50%' });
  });
});
