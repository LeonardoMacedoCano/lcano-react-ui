import { beforeEach, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import { ThemeFavicon } from '.';
import { colors, renderThemed } from '../../test/render';

const icons = () => Array.from(document.querySelectorAll<HTMLLinkElement>("link[rel='icon']"));
beforeEach(() => icons().forEach((link) => link.remove()));

it('cria o ícone com a cor de destaque do tema', () => {
  renderThemed(<ThemeFavicon />);
  expect(icons()).toHaveLength(1);
  expect(decodeURIComponent(icons()[0].href)).toContain(colors.quaternary);
});

it('reaproveita o link existente e aceita outro desenho', () => {
  const link = document.createElement('link');
  link.rel = 'icon';
  document.head.appendChild(link);
  renderThemed(<ThemeFavicon renderSvg={(theme) => `<svg>${theme.colors.info}</svg>`} />);
  expect(icons()).toEqual([link]);
  expect(decodeURIComponent(link.href)).toBe(`data:image/svg+xml;charset=utf-8,<svg>${colors.info}</svg>`);
});

// DEFEITO CONHECIDO: o componente prevê usar o tema padrão nesse caso, mas o styled-components 6 lança erro antes.
it('sem ThemeProvider lança erro', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  expect(() => render(<ThemeFavicon />)).toThrow(/ThemeProvider/);
});
