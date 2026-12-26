import { expect, it, vi } from 'vitest';
import { act, createEvent, fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DragDropFile } from '.';
import { renderThemed } from '../../test/render';

const file = new File(['x'], 'dados.csv', { type: 'text/csv' });
const fileInput = () => document.querySelector('input[type=file]') as HTMLInputElement;

it('recebe o arquivo, permite ver e remover', async () => {
  const onFileChange = vi.fn();
  renderThemed(<DragDropFile onFileChange={onFileChange} />);
  expect(screen.getByText('Clique ou arraste arquivos aqui.')).toBeInTheDocument();
  expect(screen.queryByText(/Formatos aceitos/)).toBeNull();
  await userEvent.upload(fileInput(), file);
  expect(await screen.findByText('dados.csv')).toBeInTheDocument();
  expect(onFileChange).toHaveBeenLastCalledWith(file);
  URL.createObjectURL = vi.fn(() => 'blob:x');
  const open = vi.spyOn(window, 'open').mockReturnValue(null);
  const [view, remove] = screen.getAllByRole('button').filter((b) => b.tagName === 'BUTTON');
  await userEvent.click(view);
  expect(open).toHaveBeenCalledWith('blob:x', '_blank');
  await userEvent.click(remove);
  expect(onFileChange).toHaveBeenLastCalledWith(null);
  expect(screen.queryByText('dados.csv')).toBeNull();
});

it('aceita arrastar e soltar', async () => {
  const onFileChange = vi.fn();
  const { container } = renderThemed(<DragDropFile onFileChange={onFileChange} />);
  const zone = container.firstChild as HTMLElement;
  const drop = createEvent.drop(zone);
  Object.defineProperty(drop, 'dataTransfer', { value: { files: [file], types: ['Files'] } });
  await act(async () => { fireEvent(zone, drop); });
  await waitFor(() => expect(onFileChange).toHaveBeenCalledWith(file));
});

it('mostra os formatos e recusa os outros', async () => {
  const onFileChange = vi.fn();
  renderThemed(<DragDropFile onFileChange={onFileChange} acceptedFileFormats={['image/png', 'application/pdf']} />);
  expect(screen.getByText('Formatos aceitos: image/png, application/pdf')).toBeInTheDocument();
  await userEvent.setup({ applyAccept: false }).upload(fileInput(), file);
  await act(async () => {});
  expect(onFileChange).not.toHaveBeenCalled();
  expect(screen.queryByText('dados.csv')).toBeNull();
});
