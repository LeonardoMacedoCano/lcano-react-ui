import { useEffect, useState, type ReactElement, type ReactNode } from 'react';
import {
  AccountSummary, ActionButton, BadgeCard, Breadcrumb, Button, ButtonLink, Column, ConfirmModal, Container, DragDropFile,
  FieldTextArea, FieldValue, HighlightBox, IconButton, ImagePicker, Loading, Modal, OptionGrid, PaginatedGrid, Panel,
  QrCode, RailTabsNav, SearchFilterRSQL, SearchPagination, SearchSelectField, SideNav, Stack, SummaryCard, Table, Tabs,
  ThemeSelector, ToastNotification, ToastStack, ToastStackProvider, ToggleSwitch, paginateClientSide, useToastStack,
  ChoiceGroup, CodeInput, ProgressSteps, TextField,
  type VariantColor,
} from 'lcano-react-ui';
import type { ExampleId } from './ids';

/** Um exemplo por componente, sem rede nem sorteio. */

const noop = () => {};
const variants: VariantColor[] = ['primary', 'secondary', 'tertiary', 'quaternary', 'success', 'info', 'warning'];
const avatar = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"%3E%3Crect width="10" height="10" fill="%23bd93f9"/%3E%3C/svg%3E';
const List = ({ children }: { children: ReactNode }) => <div style={{ display: 'grid', gap: 16 }}>{children}</div>;
const Box = ({ children }: { children: ReactNode }) => <div style={{ background: '#6272a4', padding: 8 }}>{children}</div>;
const Link = ({ to, children }: { to: string; children?: ReactNode }) => <a href={to}>{children}</a>;

const people = [{ id: 1, name: 'Ana', city: 'Recife' }, { id: 2, name: 'Bia', city: 'Curitiba' }, { id: 3, name: 'Caio', city: 'Um nome de cidade comprido demais para caber na coluna' }];
const page = paginateClientSide([...people, ...people], 0, 3);
const columns = [
  <Column<(typeof people)[0]> key="id" header="Código" value={(p) => p.id} width="80px" align="right" />,
  <Column<(typeof people)[0]> key="name" header="Nome" value={(p) => p.name} titleAlign="left" />,
  <Column<(typeof people)[0]> key="city" header="Cidade" value={(p) => p.city} />,
];
const options = [{ id: 'a', label: 'Azul', description: 'Cor fria', swatch: ['#1e3a8a', '#60a5fa'] }, { id: 'b', label: 'Verde', swatch: ['#14532d', '#4ade80'] }, { id: 'c', label: 'Sem cor' }];
const toasts = [{ icon: '★', title: 'Conquista', description: 'Descrição do aviso', eyebrow: 'Novo' }, { icon: '●', title: 'Simples' }];
const Notify = () => { const { notify } = useToastStack(); useEffect(() => notify(toasts), [notify]); return null; };

const sizes = ['md', 'lg', 'xl'] as const;
const Choices = () => { const [value, setValue] = useState<string>(); return <ChoiceGroup label="Como prefere?" value={value} onChange={setValue} size="lg" options={[{ value: 'a', label: 'Claro', icon: '☀' }, { value: 'b', label: 'Escuro', icon: '☾' }, { value: 'c', label: 'Uma opção com texto bem mais comprido que as outras' }, { value: 'd', label: 'Bloqueada', disabled: true }]} />; };
const Code = () => { const [value, setValue] = useState('AB12'); return <CodeInput label="Código" value={value} onChange={setValue} helperText="Seis letras ou números" />; };
const KeyboardModal = () => { const [isOpen, setIsOpen] = useState(false); return <><Button description="Abrir" onClick={() => setIsOpen(true)} /><Modal isOpen={isOpen} title="Pelo teclado" closeOnEsc trapFocus onClose={() => setIsOpen(false)} content={<TextField label="Nome" value="" onChange={noop} />} actions={<Button description="Ok" variant="success" size="md" />} /></>; };
const LockedPage = () => { const [isOpen, setIsOpen] = useState(false); return <div style={{ minHeight: '300vh' }}><Button description="Abrir" onClick={() => setIsOpen(true)} /><ConfirmModal isOpen={isOpen} title="Página parada" content="Atrás, nada rola." lockScroll closeOnEsc trapFocus buttonSize="lg" onClose={() => setIsOpen(false)} onConfirm={noop} /></div>; };

export const examples: Record<ExampleId, ReactElement> = {
  'account-summary': <List><AccountSummary user={{ name: 'Pessoa Exemplo', email: 'pessoa@example.com', avatarUrl: avatar }} showEmail onLogout={noop} /><AccountSummary user={{ name: 'Só nome' }} onLogout={noop} locale="en" /></List>,
  'action-button': <ActionButton icon="+" hint="Ações" options={[{ icon: 'a', hint: 'Importar', action: noop }, { icon: 'b', hint: 'Novo', action: noop }]} />,
  'badge-card': <List><BadgeCard icon="★" title="Medalha" description="Descrição que ocupa espaço suficiente para quebrar em mais de uma linha no celular" meta="Hoje" onClick={noop} /><BadgeCard icon="○" title="Inativa" description="Curta" active={false} /></List>,
  breadcrumb: <Breadcrumb LinkComponent={Link} items={[{ label: 'Início', path: '/' }, { label: 'Cadastro', path: '/c' }, { label: 'Atual' }]} />,
  button: <List>{variants.map((v) => <Stack key={v} gap="8px" wrap><Button variant={v} description={v} /><Button variant={v} description="bloqueado" disabled /><Button variant={v} icon="★" width="36px" height="36px" hint="ícone" /><Button variant={v} icon="★" description="com ícone" /></Stack>)}<div><Button description="sem variante" /></div></List>,
  'button-tamanhos': <List>{sizes.map((s) => <Stack key={s} gap="8px" wrap><Button size={s} variant="info" description={s} /><Button size={s} variant="success" icon="★" description="com ícone" /><Button size={s} icon="★" hint="ícone" variant="tertiary" /></Stack>)}</List>,
  'choice-group': <Choices />,
  'code-input': <Code />,
  'modal-teclado': <KeyboardModal />,
  'modal-trava-rolagem': <LockedPage />,
  'button-link': <List>{sizes.map((size) => <Stack key={size} gap="8px" wrap><ButtonLink href="#a" variant="info" size={size} description="Link" /><Button variant="info" size={size} description="Link" /></Stack>)}</List>,
  'progress-steps': <List><ProgressSteps label="Progresso" current={3} total={8} /><ProgressSteps label="Muitos" current={10} total={60} size="24px" /></List>,
  'text-field': <List>{sizes.map((s) => <TextField key={s} label={`Campo ${s}`} value="" placeholder="Digite" onChange={noop} size={s} helperText="Texto de ajuda" />)}<TextField label="Com erro" value="abc" onChange={noop} error="Preencha com pelo menos cinco letras" /><TextField label="Bloqueado" value="abc" disabled /></List>,
  'confirm-modal': <ConfirmModal isOpen title="Excluir registro" content="Deseja realmente excluir?" onClose={noop} onConfirm={noop} />,
  container: <List><Container variantColor="info" padding="8px">variante</Container><Container backgroundColor="#444" width="50%" margin="0 auto" padding="4px">medidas</Container></List>,
  'drag-drop-file': <DragDropFile onFileChange={noop} acceptedFileFormats={['image/png', 'text/csv']} />,
  'field-text-area': <List><FieldTextArea description="Observação" value={'linha 1\nlinha 2\nlinha 3'} onUpdate={noop} /><FieldTextArea description="Bloqueada" value="texto" editable={false} variant="info" inline /></List>,
  'field-value': <List><FieldValue type="STRING" description="Texto" value="valor" /><FieldValue type="STRING" description="Vazio" placeholder="Digite" /><FieldValue type="NUMBER" description="Número" value={1234.5} variant="success" /><FieldValue type="DATE" description="Data" value="2026-01-05" /><FieldValue type="SELECT" description="Seleção" value="a" options={[{ key: 'a', value: 'Opção A' }]} /><FieldValue type="BOOLEAN" description="Booleano" value /><FieldValue type="STRING" description="Em linha" value="bloqueado" inline editable={false} /></List>,
  'highlight-box': <List>{variants.map((v) => <HighlightBox key={v} variant={v} height="32px" bordered={v !== 'info'}>{v}</HighlightBox>)}</List>,
  'icon-button': <Stack gap="8px"><IconButton icon="☰" label="Menu" onClick={noop} /><IconButton icon="★" label="Ativo" active onClick={noop} /></Stack>,
  'image-picker': <List><ImagePicker icon="+" imageUrl={avatar} /><ImagePicker icon="+" imageUrl={avatar} size="90px" borderColor="#32cd80" isLoading /></List>,
  loading: <><button onClick={(e) => { e.currentTarget.textContent = 'clicado'; }}>atrás</button><Loading isLoading /></>,
  modal: <Modal isOpen title="Título do modal" content={<p>Conteúdo do modal com algum texto.</p>} variant="info" onClose={noop} actions={<Button description="Ok" variant="success" />} />,
  'option-grid': <OptionGrid options={options} value="a" onChange={noop} />,
  'paginated-grid': <PaginatedGrid items={Array.from({ length: 20 }, (_, i) => i)} keyExtractor={(i) => i} renderItem={(i) => <Box>item {i}</Box>} emptyMessage="Vazio" />,
  'paginated-grid-vazio': <PaginatedGrid items={[]} keyExtractor={String} renderItem={String} emptyMessage="Nada por aqui" />,
  panel: <List><Panel title="Painel" actionButton={<Button description="Novo" />} footer="Rodapé"><Box>corpo</Box></Panel><Panel title="Transparente" transparent><Box>corpo</Box></Panel></List>,
  'qr-code': <div style={{ background: '#fff', width: 'fit-content' }}><QrCode value="https://example.com" size={160} /></div>,
  'rail-tabs-nav': <RailTabsNav items={[{ id: 'a', icon: 'A', label: 'Início', active: true, onClick: noop }, { id: 'b', icon: 'B', label: 'Mais', submenu: [{ id: 'b1', label: 'Sub ativo', active: true, onClick: noop }, { id: 'b2', label: 'Sub comum', onClick: noop }] }, { id: 'c', icon: 'C', label: 'Ajustes', onClick: noop }]} />,
  'rail-tabs-nav-opcoes': <RailTabsNav compactBelow="640px" colors={{ background: '#ffffff', border: '#efddcb', text: '#6b5546', hoverBackground: '#fff7ed', activeBackground: '#ffe6cc', activeText: '#a83f00' }} showRailLabels labelSize="0.875rem" railWidth="6.5rem" denseRailWidth="5rem" tabsHeight="4.75rem" safeArea items={[{ id: 'a', icon: 'A', label: 'Início', href: '#inicio' }, { id: 'b', icon: 'B', label: 'Aula', active: true, href: '#aula' }, { id: 'c', icon: 'C', label: 'Ajuda', disabled: true, onClick: noop }, { id: 'd', icon: 'D', label: 'Ajustes', placement: 'end', onClick: noop }]} />,
  'search-filter': <SearchFilterRSQL onSearch={noop} fields={[{ name: 'nome', label: 'Nome', type: 'STRING' }, { name: 'ativo', label: 'Ativo', type: 'BOOLEAN' }]} />,
  'search-pagination': <List>{[0, 2, 4].map((n) => <SearchPagination key={n} page={{ ...page, number: n, totalPages: 5 }} loadPage={noop} />)}</List>,
  'search-select': <div style={{ minHeight: 220 }}><SearchSelectField label="Cidade" fetchOptions={async () => [{ key: '1', value: 'Recife' }, { key: '2', value: 'Curitiba' }]} onSelect={noop} value={{ key: '1', value: 'Recife' }} /></div>,
  'side-nav': <SideNav drawerHeader="Cabeçalho" footer="Rodapé" items={[{ id: 'a', icon: 'A', label: 'Início', active: true, onClick: noop }, { id: 'b', icon: 'B', label: 'Ajustes', onClick: noop }]} />,
  stack: <List><Stack gap="8px"><Box>1</Box><Box>2</Box></Stack><Stack divider="x"><Box>1</Box><Box>2</Box><Box>3</Box></Stack><Stack divider="left"><Box>1</Box><Box>2</Box></Stack><Stack direction="column" divider="top"><Box>1</Box><Box>2</Box></Stack><Stack justifyBetween alignCenter height="60px"><Box>1</Box><Box>2</Box></Stack><Stack direction="column" alignRight><Box>1</Box></Stack><Stack justifyCenter wrap gap="4px">{Array.from({ length: 30 }, (_, i) => <Box key={i}>{i}</Box>)}</Stack></List>,
  'summary-card': <Stack gap="8px" wrap>{(['success', 'info', 'warning'] as VariantColor[]).map((v) => <SummaryCard key={v} label={v} value="1.234" variant={v} />)}</Stack>,
  table: <Table values={page} columns={columns} keyExtractor={(p) => p.id} onView={noop} onEdit={noop} onDelete={noop} loadPage={noop} rowSelected={(p) => p.id === 2} clickableRows />,
  'table-vazia': <Table values={[]} columns={columns} keyExtractor={() => 0} messageEmpty="Nenhum registro" />,
  tabs: <Tabs tabs={[{ label: 'Um', content: 'Conteúdo 1' }, { label: 'Dois', content: 'Conteúdo 2' }, { label: 'Três', content: 'Conteúdo 3' }]} />,
  'theme-selector': <ThemeSelector value={1} onChange={noop} options={[{ id: 1, title: 'Noite', swatch: ['#282a36', '#44475a', '#bd93f9'] }, { id: 2, title: 'Dia', swatch: ['#ffffff', '#dddddd', '#ff944d'] }]} />,
  'toast-error': <ToastNotification type="error" message="Algo deu errado" onClose={noop} />,
  'toast-info': <ToastNotification type="info" message="Informação" onClose={noop} />,
  'toast-success': <ToastNotification type="success" message="Tudo certo" onClose={noop} />,
  'toast-stack': <ToastStackProvider><Notify /><ToastStack autoDismissMs={600000} onItemClick={noop} /></ToastStackProvider>,
  'toggle-switch': <List><div><ToggleSwitch optionA={{ label: 'Claro', value: 'a' }} optionB={{ label: 'Escuro', value: 'b' }} value="a" onChange={noop} /></div><ToggleSwitch optionA={{ label: 'Um', value: 'a' }} optionB={{ label: 'Texto maior', value: 'b' }} value="b" onChange={noop} width="100%" bordered={false} transparent /></List>,
};
