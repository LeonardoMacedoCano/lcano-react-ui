/**
 * Contrato das propriedades. Este arquivo não roda: ele só precisa compilar ("npm run typecheck").
 *
 * - "minimal" usa só o obrigatório: falha se algo novo virar obrigatório.
 * - "complete" usa tudo que existe hoje: falha se algo for removido, renomeado ou aceitar menos valores.
 *
 * Acrescentar propriedade opcional não quebra nada aqui. Ao criar uma, inclua em "complete" para protegê-la também.
 */
import type { CSSProperties, KeyboardEvent, ReactNode } from 'react';
import {
  AccountSummary, ActionButton, BadgeCard, Breadcrumb, Button, Column, ConfirmModal, Container, ContextMessageProvider,
  DragDropFile, FieldTextArea, FieldValue, GoogleSignInButton, HighlightBox, IconButton, ImagePicker, Loading, Modal,
  OptionGrid, PaginatedGrid, Panel, QrCode, RailTabsNav, SearchFilterRSQL, SearchPagination, SearchSelectField, SideNav,
  Stack, SummaryCard, Table, Tabs, ThemeFavicon, ThemeSelector, ToastNotification, ToastStack, ToastStackProvider, ToggleSwitch,
  buildSearchSelectAdapter, convertReactStyleToCSSObject, copyToClipboard, formatBooleanToSimNao, formatDateTimeToBrString,
  formatDateToBrString, formatDateToYMDString, formatDateToYMString, formatFieldValueToString, formatGroupedNumber,
  formatIsoDateToBrDate, formatNumericInputWithLimits, getOperators, getVariantColor, isDateValid, paginateClientSide,
  parseDateStringToDate, parseShortStringToDateTime, sanitizeNumericInput, useConfirmModal, useCopyFeedback, useFullscreen,
  useMediaQuery, useMessage, useSyncedPreference, useToastStack, ChoiceGroup, CodeInput, ProgressSteps, TextField, getOnColor,
  usePrefersReducedMotion, ButtonLink,
} from '../../index';
import type {
  AccountSummaryProps, AccountSummaryUser, ActionButtonProps, AppTheme, BadgeCardProps, BooleanField, BreadcrumbItem,
  BreadcrumbProps, ButtonProps, ColumnProps, ConfirmModalProps, ContainerProps, ContextMessageProps, DateField, DefaultTheme,
  DragDropFileProps, Field, FieldTextAreaProps, FieldValueProps, FieldValueType, FilterDTO, FilterItem, Filters,
  GoogleSignInButtonProps, HighlightBoxProps, IconButtonProps, ImagePickerProps, LoadingProps, Locale, MessageProviderProps,
  ModalProps, NumberField, NumberFormatStyle, Operator, Option, OptionGridOption, OptionGridProps, OptionItem, PagedResponse,
  PaginatedGridProps, PanelProps, QrCodeProps, RailTabsNavActionItem, RailTabsNavActionSubmenuItem, RailTabsNavItem, RailTabsNavLinkItem, RailTabsNavColors,
  RailTabsNavProps, RailTabsNavSubItem, RailTabsNavSubmenuItem, SearchFilterRSQLProps, SearchPaginationProps,
  SearchSelectAdapterParams, SearchSelectFieldProps, SelectField, SideNavItem, SideNavProps, StackProps, StringField,
  SummaryCardProps, TableActionsProps, TabsProps, Tema, ThemeFaviconProps, ThemeSelectorOption, ThemeSelectorProps,
  ToastNotificationProps, ToastStackItem, ToastStackProps, ToastType, ToastVariant, ToggleSwitchOption, ToggleSwitchProps,
  UseConfirmModalResult, UseCopyFeedbackOptions, UseCopyFeedbackResult, UseFullscreenResult, UseSyncedPreferenceOptions,
  UseSyncedPreferenceResult, VariantColor, VariantProps, AppThemeMetrics, ChoiceGroupOption, ChoiceGroupProps, CodeInputProps,
  ControlSize, ProgressStepsProps, TextFieldProps, ButtonLinkProps,
} from '../../index';

type Item = { id: number; name: string };
declare const node: ReactNode;
declare const item: Item;
declare const text: string;
declare const bool: boolean;
declare const variant: 'primary' | 'secondary' | 'tertiary' | 'quaternary' | 'success' | 'info' | 'warning';
declare const locale: 'pt' | 'en';
declare const size: 'md' | 'lg' | 'xl';
declare const fieldType: 'STRING' | 'NUMBER' | 'BOOLEAN' | 'DATE' | 'MONTH' | 'SELECT';
declare const align: 'left' | 'center' | 'right';
const style: CSSProperties = {};
const run = () => {};
declare const RouterLink: (props: { to: string; className?: string; children?: ReactNode }) => JSX.Element;
const option: Option = { key: 'a', value: 'A' };
const page: PagedResponse<Item> = { content: [item], first: true, last: true, number: 0, numberOfElements: 1, size: 1, totalElements: 1, totalPages: 1 };
const fields: Field[] = [
  { name: 'a', label: 'a', type: 'STRING' }, { name: 'a', label: 'a', type: 'NUMBER' }, { name: 'a', label: 'a', type: 'DATE' },
  { name: 'a', label: 'a', type: 'BOOLEAN' }, { name: 'a', label: 'a', type: 'SELECT', options: [option] },
];
const subItem: RailTabsNavSubItem = { id: 'a', label: 'a', active: bool, onClick: run };

const navAction: RailTabsNavActionItem = { id: 'a', icon: node, label: 'a', active: bool, onClick: run, submenu: undefined };
const navLink: RailTabsNavLinkItem = { id: 'a', icon: node, label: 'a', active: bool, placement: 'end', href: 'a', onClick: run };
const navColors: RailTabsNavColors = { background: 'a', border: 'a', text: 'a', hoverBackground: 'a', activeBackground: 'a', activeText: 'a' };
const navSubmenu: RailTabsNavSubmenuItem = { id: 'a', icon: node, label: 'a', active: bool, onClick: undefined, submenu: [subItem] };
const navBoth: RailTabsNavActionSubmenuItem = { id: 'a', icon: node, label: 'a', active: bool, onClick: run, submenu: [subItem] };
const sideItem: SideNavItem = { id: 'a', icon: node, label: 'a', active: bool, onClick: run };

export const minimal = (
  <>
    <AccountSummary user={{ name: 'a' }} onLogout={run} />
    <ActionButton icon={node} />
    <ActionButton icon={node} options={[{ icon: node, hint: 'a', action: run }]} />
    <BadgeCard icon={node} title="a" description={node} />
    <Breadcrumb items={[{ label: 'a' }]} />
    <Button />
    <ConfirmModal isOpen title="a" content={node} onClose={run} onConfirm={run} />
    <Container>{node}</Container>
    <ContextMessageProvider>{node}</ContextMessageProvider>
    <DragDropFile onFileChange={run} />
    <FieldTextArea />
    <FieldValue type="STRING" />
    <GoogleSignInButton clientId="a" onCredential={run} />
    <HighlightBox />
    <IconButton icon={node} label="a" onClick={run} />
    <ImagePicker icon={node} />
    <Loading isLoading />
    <Modal isOpen title="a" content={node} onClose={run} />
    <OptionGrid options={[{ id: 'a', label: 'a' }]} value="a" onChange={run} />
    <PaginatedGrid items={[item]} keyExtractor={(i) => i.id} renderItem={(i) => i.name} emptyMessage="a" />
    <Panel>{node}</Panel>
    <QrCode value="a" />
    <RailTabsNav items={[{ id: 'a', icon: node, label: 'a', onClick: run }, { id: 'b', icon: node, label: 'b', submenu: [{ id: 'a', label: 'a', onClick: run }] }]} />
    <SearchFilterRSQL fields={fields} onSearch={run} />
    <SearchPagination page={page} loadPage={run} />
    <SearchSelectField label="a" fetchOptions={async () => []} onSelect={run} />
    <SideNav items={[{ id: 'a', icon: node, label: 'a', onClick: run }]} />
    <Stack>{node}</Stack>
    <SummaryCard label="a" value={node} variant="info" />
    <Table values={[item]} columns={[<Column<Item> key="a" header="a" value={(i) => i.name} />]} keyExtractor={(i) => i.id} />
    <Tabs tabs={[{ label: 'a', content: node }]} />
    <ThemeFavicon />
    <ThemeSelector options={[{ id: 'a', title: 'a', swatch: ['a'] }]} value="a" onChange={run} />
    <ToastNotification type="info" message="a" onClose={run} />
    <ToastStackProvider>{node}</ToastStackProvider>
    <ToastStack />
    <ToggleSwitch optionA={{ label: 'a', value: 'a' }} optionB={{ label: 'b', value: 'b' }} value="a" onChange={run} />
    <TextField label="a" value="a" />
    <CodeInput label="a" value="a" onChange={run} />
    <ChoiceGroup label="a" options={[{ value: 'a', label: 'a' }]} onChange={run} />
    <ProgressSteps label="a" current={1} total={1} />
  </>
);

export const complete = (
  <>
    <AccountSummary user={{ name: 'a', email: 'a', avatarUrl: 'a' }} onLogout={run} showEmail={bool} locale={locale} />
    <ActionButton icon={node} hint="a" disabled={bool} onClick={run} options={[{ icon: node, hint: 'a', action: run, disabled: bool }]} />
    <BadgeCard icon={node} title="a" description={node} meta={node} active={bool} onClick={run} height="a" denseBelow="a" />
    <Breadcrumb items={[{ label: 'a', path: 'a' }]} LinkComponent="a" />
    <Breadcrumb items={[]} LinkComponent={null} />
    <Button variant={variant} description="a" width="a" height="a" icon={node} hint="a" disabledHover={bool} size={size} style={style} type="submit" disabled={bool} onClick={(e) => e.stopPropagation()} aria-label="a" />
    <ConfirmModal isOpen={bool} title="a" content={node} onClose={run} onConfirm={run} modalWidth="a" variantPrimary={variant} variantSecondary={variant} confirmLabel="a" cancelLabel="a" confirmButtonProps={{ disabled: bool }} cancelButtonProps={{ width: 'a' }} closeOnEsc={bool} trapFocus={bool} lockScroll={bool} buttonSize={size} />
    <ButtonLink href="a" target="_blank" variant={variant} size={size} description="a" icon={node} hint="a" width="a" height="a" disabledHover={bool} style={style} onClick={run} />
    <ButtonLink as={RouterLink} to="a" description="a" />
    <Container width="a" height="a" maxWidth="a" margin="a" padding="a" backgroundColor="a" variantColor={variant} style={style}>{node}</Container>
    <DragDropFile onFileChange={(f: File | null) => f} acceptedFileFormats={['a']} />
    <FieldTextArea value="a" variant={variant} description="a" hint="a" editable={bool} width="a" maxWidth="a" maxLength={1} minRows={1} inline={bool} padding="a" placeholder="a" onUpdate={(v: string) => v} />
    <FieldValue type={fieldType} value={option} variant={variant} description="a" hint="a" editable={bool} width="a" maxWidth="a" maxHeight="a" minValue={1} maxValue={1} inputWidth="a" inline={bool} options={[option]} icon={node} padding="a" placeholder="a" maxDecimalPlaces={1} maxIntegerDigits={1} locale={locale} numberFormat={bool ? 'grouped' : 'plain'} onUpdate={run} onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => e.key} />
    <FieldValue type="STRING" value={bool ? 'a' : bool ? 1 : bool} />
    <GoogleSignInButton clientId="a" onCredential={(c: string) => c} locale={locale} />
    <HighlightBox variant={variant} width="a" height="a" bordered={bool} style={style}>{node}</HighlightBox>
    <IconButton icon={node} label="a" onClick={run} active={bool} />
    <ImagePicker icon={node} imageUrl="a" onChange={(f: File) => f} size="a" borderColor="a" isLoading={bool} />
    <Loading isLoading={bool} />
    <Modal isOpen={bool} title="a" content={node} onClose={run} variant={variant} actions={node} showCloseButton={bool} closeButtonSize="a" closeButtonHint="a" modalWidth="a" maxWidth="a" modalHeight="a" icon={node} denseBelow="a" closeOnEsc={bool} trapFocus={bool} lockScroll={bool} />
    <OptionGrid options={[{ id: 'a', label: 'a', description: 'a', swatch: ['a'] }]} value="a" onChange={(id: 'a') => id} locale={locale} minItemWidth="a" />
    <PaginatedGrid items={[item]} keyExtractor={(i) => String(i.id)} renderItem={(i) => i.name} emptyMessage="a" rowsPerPage={1} minItemWidth="a" />
    <Panel title={node} footer={node} width="a" maxWidth="a" padding="a" transparent={bool} actionButton={node} style={style} denseBelow="a">{node}</Panel>
    <QrCode value="a" size={1} errorCorrectionLevel={bool ? 'L' : bool ? 'M' : bool ? 'Q' : 'H'} />
    <RailTabsNav compactBelow="a" denseBelow="a" ariaLabel="a" items={[navAction, navSubmenu, navBoth]} />
    <RailTabsNav items={[navLink, { ...navAction, disabled: bool, placement: 'end' }]} colors={navColors} showRailLabels={bool} labelSize="a" railWidth="a" denseRailWidth="a" tabsHeight="a" safeArea={bool} linkComponent="a" />
    <SearchFilterRSQL fields={fields} onSearch={(rsql: string) => rsql} locale={locale} />
    <SearchPagination page={page} loadPage={(index: number, size: number) => index + size} height="a" width="a" locale={locale} />
    <SearchSelectField label="a" placeholder="a" fetchOptions={async (query: string, index: number) => [{ key: query, value: String(index) }]} onSelect={(o?: OptionItem) => o} value={option} loadAllOnFocus={bool} disabled={bool} noResultsMessage="a" />
    <SideNav items={[sideItem]} compactBelow="a" drawerHeader={node} railHeader={node} footer={node} toggleLabel="a" closeLabel="a" />
    <Stack width="a" height="a" direction={bool ? 'row' : 'column'} divider={bool ? 'top' : bool ? 'bottom' : bool ? 'left' : bool ? 'right' : bool ? 'x' : 'y'} style={style} alignCenter={bool} alignRight={bool} justifyCenter={bool} justifyBetween={bool} gap="a" wrap={bool}>{node}</Stack>
    <SummaryCard label="a" value={node} variant={variant} />
    <Table
      values={bool ? page : [item]} messageEmpty="a" keyExtractor={(i, index) => `${i.id}${index}`}
      columns={[<Column<Item> key="a" header={node} value={(i, index) => i.name + index} width="a" align={align} titleAlign={align} wrap={bool} stackLabel="a" />]}
      onClickRow={(i, index) => [i.id, index]} rowSelected={(i) => i.id === 1} loadPage={(index: number, size: number) => index + size}
      onView={(i) => i.id} onEdit={(i) => i.id} onDelete={(i) => i.id} customActions={(i) => i.name} rowHeight="a" clickableRows={bool} rowClickHint="a" stackBelow="a" viewHint="a"
    />
    <Tabs tabs={[{ label: 'a', content: node }]} denseBelow="a" />
    <ThemeFavicon renderSvg={(theme) => theme.colors.primary} />
    <ThemeSelector options={[{ id: 1, title: 'a', swatch: ['a'], accentColor: 'a' }]} value={1} onChange={(id: number) => id} />
    <ToastNotification type={bool ? 'error' : bool ? 'success' : 'info'} message="a" onClose={run} />
    <ToastStack onItemClick={(i: ToastStackItem) => [i.icon, i.title, i.description, i.eyebrow]} autoDismissMs={1} locale={locale} />
    <ToggleSwitch optionA={{ label: 'a', value: 'a' }} optionB={{ label: 'b', value: 'b' }} value="a" width="a" maxWidth="a" bordered={bool} transparent={bool} onChange={(v: string) => v} />
    <TextField label="a" value="a" onChange={(v: string) => v} error="a" helperText="a" size={size} width="a" id="a" type="email" placeholder="a" maxLength={1} disabled={bool} required={bool} onBlur={run} ref={(el: HTMLInputElement | null) => { el; }} />
    <CodeInput label="a" value="a" onChange={(v: string) => v} onComplete={(v: string) => v} length={1} allowedChars="a" error="a" helperText="a" size={size} width="a" disabled={bool} autoFocus={bool} />
    <ChoiceGroup label="a" options={[{ value: 'a', label: 'a', icon: node, disabled: bool }]} value={bool ? 'a' : undefined} onChange={(v: 'a') => v} size={size} direction={bool ? 'row' : 'column'} disabled={bool} />
    <ProgressSteps label="a" current={1} total={1} locale={locale} size="a" />
  </>
);

/** Hooks e funções: argumentos aceitos e tipo devolvido. */
export const Calls = () => {
  const confirm: { confirm: (title: string, content: ReactNode) => Promise<boolean>; ConfirmModalComponent: JSX.Element } = useConfirmModal();
  const copy: { copy: (text: string) => Promise<boolean>; CopyFeedbackToast: JSX.Element | null } = useCopyFeedback({ durationMs: 1, errorMessage: 'a', successMessage: 'a' });
  useCopyFeedback();
  useCopyFeedback({});
  const fullscreen: { isFullscreen: boolean; isSupported: boolean; toggle: () => void } = useFullscreen();
  const media: boolean = useMediaQuery('a') || usePrefersReducedMotion();
  const message = useMessage();
  message.showError(text); message.showSuccess(text); message.showInfo(text); message.showErrorWithLog(text, new Error());
  const synced: { value: number; updateValue: (n: number) => void } = useSyncedPreference<number>({
    field: 'a', get: () => 1, set: (v: number) => { v; }, toPayload: (v: number) => v, fromPayload: (raw: unknown) => Number(raw),
    endpoint: 'a', enabled: bool, cacheKey: 'a', method: bool ? 'PUT' : 'POST', onSaved: (r: Record<string, unknown>) => { r; },
  });
  useSyncedPreference<number>({ field: 'a', get: () => 1, set: run, toPayload: (v) => v, fromPayload: Number, endpoint: 'a', enabled: bool });
  useToastStack().notify([{ icon: node, title: 'a' }]);
  const adapter: { fetchOptions: (q: string, p: number) => Promise<OptionItem[]>; onSelect: (o?: OptionItem) => void; optionValue?: OptionItem } = buildSearchSelectAdapter<Item>({
    searchOptions: async (q: string, p: number, size: number) => [{ id: p + size, name: q }], mapToOption: (i) => ({ key: String(i.id), value: i.name }),
    mapFromOption: (o) => ({ id: Number(o.key), name: o.value }), value: item, onUpdate: (i?: Item) => { i; }, pageSize: 1,
  });
  buildSearchSelectAdapter<Item>({ searchOptions: async () => [item], mapToOption: () => option, mapFromOption: () => item, onUpdate: run });
  const strings: string[] = [
    formatBooleanToSimNao(text, locale), formatDateTimeToBrString(new Date()), formatDateTimeToBrString(text), formatDateTimeToBrString(1),
    formatDateToBrString(undefined), formatDateToBrString(new Date()), formatDateToYMDString(undefined), formatDateToYMString(undefined),
    formatFieldValueToString(fieldType, 1), formatGroupedNumber(1, locale, 1), formatGroupedNumber(text), formatIsoDateToBrDate(text),
    formatNumericInputWithLimits(text, 1, 1, 1, 1), formatNumericInputWithLimits(text, 1, 1), sanitizeNumericInput(text, 1, 1, 1, 1), sanitizeNumericInput(text, 1, 1),
    parseShortStringToDateTime(undefined), getVariantColor({ colors: {} }, variant), getVariantColor({ colors: {} }), getOnColor({ colors: {} }, variant),
  ];
  const booleans: (boolean | Promise<boolean>)[] = [isDateValid(1), copyToClipboard(text)];
  const date: Date = parseDateStringToDate(text);
  const operators: { name: string; symbol: string }[] = getOperators(fieldType, locale);
  const paged: PagedResponse<Item> = paginateClientSide([item], 0, 1);
  const css = convertReactStyleToCSSObject(style);
  return [confirm, copy, fullscreen, media, synced, adapter, strings, booleans, date, operators, paged, css].length;
};

/** Tipos com campos que os projetos leem ou montam direto. */
export const theme: AppTheme & DefaultTheme = { title: 'a', colors: { primary: 'a', secondary: 'a', tertiary: 'a', quaternary: 'a', white: 'a', outra: 'a', onQuaternary: 'a' }, metrics: { fontFamily: 'a', radius: 'a', controlHeight: { md: 'a', lg: 'a', xl: 'a' }, focusWidth: 'a' } };
export const themeMinimal: AppTheme = { colors: { primary: 'a', secondary: 'a', tertiary: 'a', quaternary: 'a', white: 'a' } };
export const toastVariants: ToastVariant[] = ['warning', 'success', 'info'];
export const provider: MessageProviderProps = { children: node };
export const tema: Tema = { id: 1, title: 'a', primaryColor: 'a', secondaryColor: 'a', tertiaryColor: 'a', quaternaryColor: 'a', whiteColor: 'a', blackColor: 'a', grayColor: 'a', successColor: 'a', infoColor: 'a', warningColor: 'a' };
export const filterDto: FilterDTO = { field: 'a', operator: 'a', operadorDescr: 'a', value: 'a', type: fieldType };
export const filters: Filters = { a: { value: 1, operator: { name: 'a', symbol: 'a' }, field: fields[0] } };
export const tableActions: TableActionsProps = { visible: bool, onView: run, onEdit: run, onDelete: run, customActions: () => node, stackBelow: 'a', viewHint: 'a' };
export const tableActionsMinimal: TableActionsProps = { visible: bool };
export const readPage = (p: PagedResponse<Item>): [Item[], boolean, boolean, number, number, number, number, number] =>
  [p.content, p.first, p.last, p.number, p.numberOfElements, p.size, p.totalElements, p.totalPages];

/** Nomes de tipos que precisam continuar exportados. */
export type ExportedTypes = [
  AccountSummaryProps, AccountSummaryUser, ActionButtonProps, BadgeCardProps, BooleanField, BreadcrumbItem, BreadcrumbProps, ButtonProps,
  ColumnProps<Item>, ConfirmModalProps, ContainerProps, ContextMessageProps, DateField, DragDropFileProps, FieldTextAreaProps, FieldValueProps,
  FieldValueType, FilterItem, GoogleSignInButtonProps, HighlightBoxProps, IconButtonProps, ImagePickerProps, LoadingProps, Locale,
  MessageProviderProps, ModalProps, NumberField, NumberFormatStyle, Operator, Option, OptionGridOption<'a'>, OptionGridProps<'a'>,
  PaginatedGridProps<Item>, PanelProps, QrCodeProps, RailTabsNavActionItem, RailTabsNavActionSubmenuItem, RailTabsNavItem, RailTabsNavLinkItem, RailTabsNavColors, RailTabsNavProps,
  RailTabsNavSubItem, RailTabsNavSubmenuItem, SearchFilterRSQLProps, SearchPaginationProps, SearchSelectAdapterParams<Item>, SearchSelectFieldProps,
  SelectField, SideNavItem, SideNavProps, StackProps, StringField, SummaryCardProps, TabsProps, ThemeFaviconProps, ThemeSelectorOption,
  ThemeSelectorProps, ToastNotificationProps, ToastStackProps, ToastType, ToastVariant, ToggleSwitchOption<'a'>, ToggleSwitchProps<'a'>,
  UseConfirmModalResult, UseCopyFeedbackOptions, UseCopyFeedbackResult, UseFullscreenResult, UseSyncedPreferenceOptions<number>,
  UseSyncedPreferenceResult<number>, VariantColor, VariantProps, AppThemeMetrics, ChoiceGroupOption<'a'>, ChoiceGroupProps<'a'>, CodeInputProps,
  ControlSize, ProgressStepsProps, TextFieldProps, ButtonLinkProps,
];
