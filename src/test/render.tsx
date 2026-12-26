import type { ReactElement, ReactNode } from 'react';
import { render, type RenderOptions, type RenderResult } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { DEFAULT_THEME_SYSTEM } from '../styles';

export const colors = DEFAULT_THEME_SYSTEM.colors;

export const Themed = ({ children }: { children: ReactNode }) => (
  <ThemeProvider theme={DEFAULT_THEME_SYSTEM}>{children}</ThemeProvider>
);

/** Monta o componente com o tema padrão, como um projeto real faria. */
export const renderThemed = (ui: ReactElement, options?: Omit<RenderOptions, 'wrapper'>): RenderResult =>
  render(ui, { wrapper: Themed, ...options });
