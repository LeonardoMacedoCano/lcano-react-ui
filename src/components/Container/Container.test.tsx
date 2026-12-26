import { expect, it } from 'vitest';
import { Container } from '.';
import { colors, renderThemed } from '../../test/render';

it('tem padrões neutros', () => {
  const { container } = renderThemed(<Container>oi</Container>);
  expect(container.firstChild).toHaveTextContent('oi');
  expect(container.firstChild).toHaveStyle({ width: '100%', height: 'auto', margin: '0px', padding: '0px', maxWidth: 'none' });
});

it('aplica medidas, e a variante vence a cor de fundo', () => {
  const { container } = renderThemed(
    <Container width="10px" height="20px" maxWidth="30px" margin="1px" padding="2px" backgroundColor="red" variantColor="info" style={{ zIndex: 3 }}>x</Container>
  );
  expect(container.firstChild).toHaveStyle({ width: '10px', height: '20px', maxWidth: '30px', margin: '1px', padding: '2px', backgroundColor: colors.info, zIndex: '3' });
});

it('sem variante usa a cor de fundo recebida', () => {
  const { container } = renderThemed(<Container backgroundColor="rgb(1, 2, 3)">x</Container>);
  expect(container.firstChild).toHaveStyle({ backgroundColor: 'rgb(1, 2, 3)' });
});
