import { expect, it } from 'vitest';
import { QrCode } from '.';
import { renderThemed } from '../../test/render';

it('desenha um SVG de 256px que muda com o valor, o tamanho e a correção', () => {
  const { container, rerender } = renderThemed(<QrCode value="abc" />);
  const drawing = () => container.querySelector('svg')!.outerHTML;
  expect(container.firstChild).toHaveStyle({ width: '256px', height: '256px' });
  const first = drawing();
  rerender(<QrCode value="abcd" size={100} />);
  expect(container.firstChild).toHaveStyle({ width: '100px', height: '100px' });
  const second = drawing();
  expect(second).not.toBe(first);
  rerender(<QrCode value="abcd" size={100} errorCorrectionLevel="H" />);
  expect(drawing()).not.toBe(second);
});
