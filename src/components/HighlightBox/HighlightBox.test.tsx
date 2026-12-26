import { expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { HighlightBox } from '.';
import { colors, renderThemed } from '../../test/render';

it('usa info, tamanho total e nenhuma borda por padrão', () => {
  renderThemed(<HighlightBox>10</HighlightBox>);
  const box = screen.getByText('10');
  expect(box).toHaveStyle({ color: colors.info, width: '100%', height: '100%' });
  expect(getComputedStyle(box).border).toBe('');
});

it('aplica variante, borda, medidas e estilo', () => {
  renderThemed(<HighlightBox variant="success" bordered width="80px" height="20px" style={{ zIndex: 1 }}>10</HighlightBox>);
  expect(screen.getByText('10')).toHaveStyle({ color: colors.success, border: `1px solid ${colors.success}`, width: '80px', height: '20px', zIndex: '1' });
});
