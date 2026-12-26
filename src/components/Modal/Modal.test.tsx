import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Modal } from '.';
import { colors, renderThemed } from '../../test/render';

const base = { title: 'Título', content: <p>Conteúdo</p> };

describe('Modal', () => {
  it('fechado não mostra nada', () => {
    const { container } = renderThemed(<Modal {...base} isOpen={false} onClose={() => {}} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('aberto mostra título, conteúdo e ações', () => {
    renderThemed(<Modal {...base} isOpen onClose={() => {}} actions={<button>Ok</button>} />);
    expect(screen.getByText('Título')).toBeInTheDocument();
    expect(screen.getByText('Conteúdo')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ok' })).toBeInTheDocument();
  });

  it('fecha no botão e no fundo, mas não ao clicar dentro', async () => {
    const onClose = vi.fn();
    const { container } = renderThemed(<Modal {...base} isOpen onClose={onClose} />);
    await userEvent.click(screen.getByText('Conteúdo'));
    expect(onClose).not.toHaveBeenCalled();
    await userEvent.click(screen.getByTitle('Fechar'));
    expect(onClose).toHaveBeenCalledTimes(1);
    await userEvent.click(container.firstElementChild!);
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('pode esconder o botão de fechar e trocar a dica dele', () => {
    const { rerender } = renderThemed(<Modal {...base} isOpen onClose={() => {}} showCloseButton={false} />);
    expect(screen.queryByRole('button')).toBeNull();
    rerender(<Modal {...base} isOpen onClose={() => {}} closeButtonHint="Close" />);
    expect(screen.getByTitle('Close')).toBeInTheDocument();
  });

  it('usa variante warning, ícone e 500px por padrão, e aceita trocar tudo', () => {
    const { container, rerender } = renderThemed(<Modal {...base} isOpen onClose={() => {}} showCloseButton={false} />);
    const box = () => container.firstElementChild!.firstElementChild!;
    expect(box()).toHaveStyle({ width: '500px', maxWidth: '90%', height: 'auto' });
    expect(box().firstElementChild).toHaveStyle({ backgroundColor: colors.warning });
    expect(container.querySelector('svg')).toBeInTheDocument();
    rerender(
      <Modal {...base} isOpen onClose={() => {}} showCloseButton={false} variant="info" icon={null} modalWidth="300px" maxWidth="80%" modalHeight="200px" />
    );
    expect(box()).toHaveStyle({ width: '300px', maxWidth: '80%', height: '200px' });
    expect(box().firstElementChild).toHaveStyle({ backgroundColor: colors.info });
    expect(container.querySelector('svg')).toBeNull();
  });
});
