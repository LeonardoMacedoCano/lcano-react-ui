import { describe, expect, it } from 'vitest';
import * as library from '../../index';
import pkg from '../../../package.json';

/**
 * O que os projetos usam e não pode sumir. Acrescentar algo novo não quebra estes testes;
 * remover ou trocar, sim. As propriedades dos componentes são conferidas em usage.tsx.
 */
const exported = [
  'AccountSummary', 'ActionButton', 'BadgeCard', 'Breadcrumb', 'Button', 'Column', 'ConfirmModal', 'Container',
  'ContextMessageProvider', 'DragDropFile', 'FieldTextArea', 'FieldValue', 'GoogleSignInButton', 'HighlightBox',
  'IconButton', 'ImagePicker', 'Loading', 'Modal', 'OptionGrid', 'PaginatedGrid', 'Panel', 'QrCode', 'RailTabsNav',
  'SearchFilterRSQL', 'SearchPagination', 'SearchSelectField', 'SideNav', 'Stack', 'SummaryCard', 'Table', 'Tabs',
  'ThemeFavicon', 'ThemeSelector', 'ToastNotification', 'ToastStack', 'ToastStackProvider', 'ToggleSwitch',
  'ChoiceGroup', 'CodeInput', 'ProgressSteps', 'TextField', 'ButtonLink',
  // partes estilizadas que os projetos reaproveitam
  'BadgeCardBody', 'BadgeCardContainer', 'BadgeCardDescription', 'BadgeCardIcon', 'BadgeCardMeta', 'BadgeCardTitle',
  'CloseButton', 'IconButtonContainer', 'OptionGridBadge', 'OptionGridCard', 'OptionGridContainer', 'OptionGridDescription',
  'OptionGridLabel', 'OptionGridSwatch', 'OptionGridSwatchSlice', 'PaginatedGridContainer', 'PaginatedGridEmpty',
  'ToastCard', 'ToastContainer', 'ToastIcon', 'ToastMessage', 'ToastStackBody', 'ToastStackCardContainer',
  'ToastStackCloseButton', 'ToastStackContainer', 'ToastStackDescription', 'ToastStackEyebrow', 'ToastStackIcon', 'ToastStackTitle',
  // hooks
  'useConfirmModal', 'useCopyFeedback', 'useFullscreen', 'useMediaQuery', 'useMessage', 'usePrefersReducedMotion', 'useSyncedPreference', 'useToastStack',
  // funções e constantes
  'BOOLEAN_OPERATORS', 'DATE_OPERATORS', 'DEFAULT_THEME_SYSTEM', 'NUMBER_OPERATORS', 'OPERATORS', 'PAGE_SIZE_COMPACT',
  'PAGE_SIZE_DEFAULT', 'SELECT_OPERATORS', 'STRING_OPERATORS', 'buildSearchSelectAdapter', 'convertReactStyleToCSSObject',
  'copyToClipboard', 'formatBooleanToSimNao', 'formatDateTimeToBrString', 'formatDateToBrString', 'formatDateToYMDString',
  'formatDateToYMString', 'formatFieldValueToString', 'formatGroupedNumber', 'formatIsoDateToBrDate',
  'formatNumericInputWithLimits', 'getOperators', 'getVariantColor', 'isDateValid', 'paginateClientSide',
  'parseDateStringToDate', 'parseShortStringToDateTime', 'sanitizeNumericInput', 'focusRing', 'getOnColor',
] as const;

describe('contrato público', () => {
  it.each(exported)('continua exportando %s', (name) => {
    expect(library[name]).toBeDefined();
  });

  it('mantém as cores do tema padrão', () => {
    expect(library.DEFAULT_THEME_SYSTEM.colors).toMatchObject({
      primary: '#282a36', secondary: '#44475a', tertiary: '#6272a4', quaternary: '#bd93f9', white: '#f8f8f2',
      black: '#000000', gray: '#999999', success: '#32cd80', info: '#5ad4e6', warning: '#ff944d',
    });
  });

  it('mantém os tamanhos de página', () => {
    expect([library.PAGE_SIZE_DEFAULT, library.PAGE_SIZE_COMPACT]).toEqual([10, 5]);
  });

  it('mantém os operadores de cada tipo de filtro, na ordem', () => {
    const symbols = (list: { symbol: string }[]) => list.map((o) => o.symbol).join(' ');
    expect(symbols(library.STRING_OPERATORS)).toBe('LIKE == !=');
    expect(symbols(library.NUMBER_OPERATORS)).toBe('== != > < >= <=');
    expect(symbols(library.DATE_OPERATORS)).toBe('== != > < >= <=');
    expect(symbols(library.OPERATORS.MONTH)).toBe('== != > < >= <=');
    expect(symbols(library.SELECT_OPERATORS)).toBe('== !=');
    expect(symbols(library.BOOLEAN_OPERATORS)).toBe('==');
  });

  it('mantém o nome dos operadores nos dois idiomas', () => {
    const names = (locale: 'pt' | 'en') => [...library.getOperators('STRING', locale).slice(0, 1), ...library.getOperators('NUMBER', locale)].map((o) => o.name);
    expect(names('pt')).toEqual(['Contém', 'Igual', 'Diferente', 'Maior', 'Menor', 'Maior ou igual', 'Menor ou igual']);
    expect(names('en')).toEqual(['Contains', 'Equal', 'Different', 'Greater', 'Less', 'Greater or equal', 'Less or equal']);
  });

  it('mantém os arquivos de entrada do pacote', () => {
    expect(pkg).toMatchObject({
      name: 'lcano-react-ui', type: 'module', main: 'dist/cjs/index.js', module: 'dist/esm/index.js', types: 'dist/types/index.d.ts',
    });
    expect(pkg.files).toContain('dist');
  });

  // O npm pode reescrever estas faixas sozinho ao instalar outra ferramenta. Mudá-las afeta todos os projetos.
  it('não muda o que é exigido de quem instala', () => {
    expect(pkg.peerDependencies).toEqual({ react: '>=16.8.0', 'react-dom': '>=16.8.0', 'styled-components': '>=5.0.0' });
    expect(pkg.dependencies['styled-components']).toMatch(/^\^6\./);
    expect(Object.keys(pkg.dependencies).sort()).toEqual(['qrcode-generator', 'react-dropzone', 'react-icons', 'styled-components', 'tslib']);
  });
});
