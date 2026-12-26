import type { ReactElement } from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { Button, ChoiceGroup, IconButton, Modal, OptionGrid, RailTabsNav, SideNav, TextField, ToggleSwitch } from '../components';
import { DEFAULT_THEME_SYSTEM, type AppTheme } from '../styles';
import { colors } from './render';

/** Opções do tema que valem para vários componentes. Sem elas, tudo fica como antes. */
const custom: AppTheme = {
  colors: { ...colors, quaternary: '#ffaa00', onQuaternary: '#112233' },
  metrics: { fontFamily: 'Exemplo', radius: '20px', controlHeight: { lg: '70px' } },
};
const withTheme = (theme: AppTheme, ui: ReactElement) => render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);
const noop = () => {};

describe('cor do texto sobre a cor de destaque', () => {
  const cases: [string, ReactElement, () => HTMLElement][] = [
    ['Button', <Button variant="quaternary" description="x" />, () => screen.getByRole('button')],
    ['IconButton', <IconButton icon="x" label="x" active onClick={noop} />, () => screen.getByRole('button')],
    ['ToggleSwitch', <ToggleSwitch optionA={{ label: 'A', value: 'a' }} optionB={{ label: 'B', value: 'b' }} value="a" onChange={noop} />, () => screen.getByText('A')],
    ['OptionGrid', <OptionGrid options={[{ id: 'a', label: 'A' }]} value="a" onChange={noop} />, () => screen.getByText('Selecionado')],
    ['RailTabsNav', <RailTabsNav items={[{ id: 'a', icon: 'x', label: 'Início', active: true, onClick: noop }]} />, () => screen.getAllByRole('button')[0]],
    ['SideNav', <SideNav items={[{ id: 'a', icon: 'x', label: 'Início', active: true, onClick: noop }]} />, () => screen.getByText('Início').closest('button')!],
    ['Modal', <Modal title="T" content="x" isOpen variant="quaternary" onClose={noop} />, () => screen.getByText('T').parentElement!.parentElement!],
  ];
  it.each(cases)('%s usa onQuaternary, ou white se o tema não definir', (_name, ui, target) => {
    const { unmount } = withTheme(custom, ui);
    expect(target()).toHaveStyle({ color: '#112233' });
    unmount();
    withTheme(DEFAULT_THEME_SYSTEM, ui);
    expect(target()).toHaveStyle({ color: colors.white });
  });
});

describe('medidas', () => {
  it.each([['md', '44px'], ['lg', '56px'], ['xl', '64px']] as const)('Button %s tem pelo menos %s de altura', (size, height) => {
    withTheme(DEFAULT_THEME_SYSTEM, <Button size={size} description="x" />);
    expect(screen.getByRole('button')).toHaveStyle({ minHeight: height, minWidth: height, borderRadius: '6px' });
  });

  it('Button sem size não ganha medida mínima', () => {
    withTheme(DEFAULT_THEME_SYSTEM, <Button description="x" />);
    expect(screen.getByRole('button')).toHaveStyle({ minHeight: '', fontSize: '0.95em' });
  });

  it('Button com size só separa o texto quando há ícone', () => {
    withTheme(DEFAULT_THEME_SYSTEM, <><Button size="lg" description="sem" /><Button size="lg" icon="i" description="com" /><Button size="lg" icon="só" /></>);
    expect(screen.getByText('sem')).toHaveStyle({ marginLeft: '0' });
    expect(screen.getByText('com')).toHaveStyle({ marginLeft: '8px' });
    expect(screen.getByText('só').parentElement).toHaveStyle({ padding: '0px' });
  });

  it('fonte, raio e altura do tema valem para botões e campos', () => {
    withTheme(custom, <><Button size="lg" description="x" /><TextField label="t" value="" size="lg" /><ChoiceGroup label="Grupo" options={[{ value: 'a', label: 'A' }]} onChange={noop} /></>);
    for (const el of [screen.getByRole('button'), screen.getByRole('textbox')]) expect(el).toHaveStyle({ borderRadius: '20px', minHeight: '70px' });
    expect(screen.getByRole('button')).toHaveStyle({ fontFamily: 'Exemplo' });
    expect(screen.getByRole('group')).toHaveStyle({ fontFamily: 'Exemplo' });
  });
});

it('ToggleSwitch e OptionGrid informam o que está selecionado', () => {
  withTheme(DEFAULT_THEME_SYSTEM, <><ToggleSwitch optionA={{ label: 'A', value: 'a' }} optionB={{ label: 'B', value: 'b' }} value="a" onChange={noop} /><OptionGrid options={[{ id: 'c', label: 'C' }, { id: 'd', label: 'D' }]} value="d" onChange={noop} /></>);
  expect(screen.getAllByRole('button').map((b) => b.getAttribute('aria-pressed'))).toEqual(['true', 'false', 'false', 'true']);
});
