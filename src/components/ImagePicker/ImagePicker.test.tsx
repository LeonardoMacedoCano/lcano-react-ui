import { expect, it, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ImagePicker } from '.';
import { colors, renderThemed } from '../../test/render';

const fileInput = () => document.querySelector('input[type=file]') as HTMLInputElement;

it('mostra a imagem, abre o seletor e entrega o arquivo', async () => {
  const onChange = vi.fn();
  const { container } = renderThemed(<ImagePicker icon="+" imageUrl="https://example.com/a.svg" onChange={onChange} />);
  expect(screen.getByAltText('Profile')).toHaveAttribute('src', 'https://example.com/a.svg');
  expect(screen.getByAltText('Profile')).toHaveStyle({ border: `4px solid ${colors.quaternary}` });
  expect(container.firstChild).toHaveStyle({ width: '150px', height: '150px' });
  const open = vi.spyOn(fileInput(), 'click');
  await userEvent.click(screen.getByRole('button', { name: 'Upload image' }));
  expect(open).toHaveBeenCalledOnce();
  const file = new File(['x'], 'a.svg', { type: 'image/svg+xml' });
  await userEvent.upload(fileInput(), file);
  expect(onChange).toHaveBeenCalledWith(file);
});

it('carregando bloqueia a troca; sem imagem usa a padrão', () => {
  const { container } = renderThemed(<ImagePicker icon="+" isLoading size="80px" borderColor="rgb(1, 2, 3)" />);
  expect(screen.getByRole('button')).toBeDisabled();
  expect(screen.getByAltText('Profile')).toHaveAttribute('src', '/default-profile-image.png');
  expect(screen.getByAltText('Profile')).toHaveStyle({ opacity: '0.7', border: '4px solid rgb(1, 2, 3)' });
  expect(container.firstChild).toHaveStyle({ width: '80px' });
  expect(container.firstChild!.childNodes).toHaveLength(4);
});

it('cancelar a escolha não avisa', () => {
  const onChange = vi.fn();
  renderThemed(<ImagePicker icon="+" onChange={onChange} />);
  fireEvent.change(fileInput(), { target: { files: [] } });
  expect(onChange).not.toHaveBeenCalled();
});
