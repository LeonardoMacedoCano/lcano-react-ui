import { useState, type ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Modal, type ModalProps } from '.';
import { ConfirmModal } from '../ConfirmModal';
import { renderThemed } from '../../test/render';

const Opener = ({ content, ...props }: Partial<ModalProps> & { content: ReactNode }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <button onClick={() => setIsOpen(true)}>Abrir</button>
      <Modal title="Título" showCloseButton={false} {...props} content={content} isOpen={isOpen} onClose={() => setIsOpen(false)} />
      <button>Fora</button>
    </>
  );
};
const button = (name: string) => screen.getByRole('button', { name });

describe('Modal pelo teclado', () => {
  it('é anunciado como diálogo, com o título', () => {
    renderThemed(<Modal title="Título" content="x" isOpen onClose={() => {}} />);
    expect(screen.getByRole('dialog', { name: 'Título' })).not.toHaveAttribute('aria-modal');
  });

  it('sem as opções novas, Esc não fecha e o foco fica onde estava', async () => {
    renderThemed(<Opener content={<button>Dentro</button>} />);
    await userEvent.click(button('Abrir'));
    await userEvent.keyboard('{Escape}');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(button('Abrir')).toHaveFocus();
  });

  it('closeOnEsc fecha com Esc', async () => {
    renderThemed(<Opener closeOnEsc content="x" />);
    await userEvent.click(button('Abrir'));
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('trapFocus traz o foco, dá a volta nos dois sentidos e devolve ao fechar', async () => {
    renderThemed(<Opener trapFocus closeOnEsc content={<><button>Um</button><button disabled>Bloqueado</button><button>Dois</button></>} />);
    await userEvent.click(button('Abrir'));
    expect(screen.getByRole('dialog')).toHaveFocus();
    expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true');
    await userEvent.tab({ shift: true });
    expect(button('Dois')).toHaveFocus();
    await userEvent.tab();
    expect(button('Um')).toHaveFocus();
    await userEvent.tab({ shift: true });
    expect(button('Dois')).toHaveFocus();
    await userEvent.tab({ shift: true });
    expect(button('Um')).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    expect(button('Abrir')).toHaveFocus();
  });

  it('se o foco escapar, Tab traz de volta', async () => {
    renderThemed(<Opener trapFocus content={<button>Um</button>} />);
    await userEvent.click(button('Abrir'));
    button('Fora').focus();
    await userEvent.tab();
    expect(button('Um')).toHaveFocus();
  });

  it('sem nada para focar, o foco fica no modal', async () => {
    renderThemed(<Opener trapFocus content="só texto" />);
    await userEvent.click(button('Abrir'));
    await userEvent.tab();
    expect(screen.getByRole('dialog')).toHaveFocus();
  });

  it('respeita o campo com autoFocus e ainda devolve o foco certo', async () => {
    renderThemed(<Opener trapFocus closeOnEsc content={<><button>Um</button><input autoFocus /></>} />);
    await userEvent.click(button('Abrir'));
    expect(screen.getByRole('textbox')).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    expect(button('Abrir')).toHaveFocus();
  });

  it('um grupo de radios conta como uma parada só', async () => {
    const radios = <><button>Um</button><input type="radio" name="r" aria-label="r1" defaultChecked /><input type="radio" name="r" aria-label="r2" /></>;
    renderThemed(<Opener trapFocus content={radios} />);
    await userEvent.click(button('Abrir'));
    await userEvent.tab({ shift: true });
    expect(screen.getByLabelText('r1')).toHaveFocus();
    await userEvent.tab();
    expect(button('Um')).toHaveFocus();
  });

  it('com dois modais, só o de cima reage ao Esc', async () => {
    const [below, above] = [vi.fn(), vi.fn()];
    const both = (isOpen: boolean) => (
      <>
        <Modal title="Baixo" content="x" isOpen closeOnEsc onClose={below} />
        <Modal title="Cima" content="x" isOpen={isOpen} closeOnEsc onClose={above} />
      </>
    );
    const { rerender } = renderThemed(both(true));
    await userEvent.keyboard('{Escape}');
    expect([below.mock.calls.length, above.mock.calls.length]).toEqual([0, 1]);
    rerender(both(false));
    await userEvent.keyboard('{Escape}');
    expect([below.mock.calls.length, above.mock.calls.length]).toEqual([1, 1]);
  });

  it('ConfirmModal repassa as opções, e Esc cancela', async () => {
    const [onClose, onConfirm] = [vi.fn(), vi.fn()];
    renderThemed(<ConfirmModal title="Excluir" content="x" isOpen closeOnEsc trapFocus onClose={onClose} onConfirm={onConfirm} />);
    expect(screen.getByRole('dialog')).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
  });
});
