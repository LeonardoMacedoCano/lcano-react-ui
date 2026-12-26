import { expect, it, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { FieldTextArea } from '.';
import { colors, renderThemed } from '../../test/render';

const area = () => screen.getByRole('textbox') as HTMLTextAreaElement;

it('mostra valor e descrição, avisa alterações e tem limites padrão', () => {
  const onUpdate = vi.fn();
  renderThemed(<FieldTextArea value="a" description="Obs" hint="Dica" placeholder="Escreva" onUpdate={onUpdate} />);
  expect(screen.getByText('Obs')).toHaveAttribute('title', 'Dica');
  expect(area()).toHaveAttribute('maxlength', '500');
  expect(area()).toHaveAttribute('rows', '1');
  expect(area()).toHaveAttribute('placeholder', 'Escreva');
  fireEvent.change(area(), { target: { value: 'ab' } });
  expect(onUpdate).toHaveBeenCalledWith('ab');
});

it('cresce conforme o conteúdo', () => {
  vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(123);
  renderThemed(<FieldTextArea value="muito texto" />);
  expect(area().style.height).toBe('123px');
});

it('não editável fica desabilitado; aceita variante, linhas e medidas', () => {
  const { container } = renderThemed(<FieldTextArea editable={false} variant="info" minRows={4} maxLength={10} inline width="50%" maxWidth="90px" padding="0" />);
  expect(area()).toBeDisabled();
  expect(area()).toHaveAttribute('rows', '4');
  expect(area()).toHaveAttribute('maxlength', '10');
  expect(area()).toHaveStyle({ color: colors.info, resize: 'none', marginLeft: '5px' });
  expect(container.firstChild).toHaveStyle({ flexDirection: 'row', width: '50%', maxWidth: '90px' });
});

it('sem onUpdate não quebra', () => {
  renderThemed(<FieldTextArea value="a" />);
  fireEvent.change(area(), { target: { value: 'b' } });
  expect(area().value).toBe('a');
});
