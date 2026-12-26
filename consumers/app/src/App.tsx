import { useState } from 'react';
import { ThemeProvider } from 'styled-components';
import {
  Button, Column, Container, ContextMessageProvider, DEFAULT_THEME_SYSTEM, FieldTextArea, FieldValue, Loading, Modal, Panel,
  RailTabsNav, SearchSelectField, Stack, Table, Tabs, ToggleSwitch, useConfirmModal, useMessage, type AppTheme,
} from 'lcano-react-ui';

type Person = { id: number; name: string };
const theme: AppTheme = { ...DEFAULT_THEME_SYSTEM, colors: { ...DEFAULT_THEME_SYSTEM.colors, quaternary: '#ff944d' } };

const Page = () => {
  const [name, setName] = useState('');
  const [people, setPeople] = useState<Person[]>([{ id: 1, name: 'Ana' }]);
  const [open, setOpen] = useState(false);
  const { confirm, ConfirmModalComponent } = useConfirmModal();
  const message = useMessage();
  const remove = async (person: Person) => {
    if (!(await confirm('Excluir', `Excluir ${person.name}?`))) return;
    setPeople((list) => list.filter((p) => p.id !== person.id));
    message.showSuccess('Excluído');
  };
  return (
    <Panel title="Pessoas" actionButton={<Button description="Ajuda" onClick={() => setOpen(true)} />}>
      <Stack direction="column" gap="8px">
        <FieldValue type="STRING" description="Nome" value={name} onUpdate={setName} />
        <FieldTextArea value="obs" onUpdate={() => {}} />
        <Button variant="success" description="Incluir" onClick={() => setPeople((l) => [...l, { id: l.length + 1, name }])} />
        <Table values={people} keyExtractor={(p) => p.id} onDelete={remove} messageEmpty="Ninguém" columns={[<Column<Person> key="n" header="Nome" value={(p) => p.name} />]} />
        <Tabs tabs={[{ label: 'A', content: 'Aba A' }, { label: 'B', content: 'Aba B' }]} />
        <ToggleSwitch optionA={{ label: 'X', value: 'x' }} optionB={{ label: 'Y', value: 'y' }} value="x" onChange={() => {}} />
        <SearchSelectField label="Cidade" fetchOptions={async () => []} onSelect={() => {}} />
        <Container>{name}</Container>
      </Stack>
      <RailTabsNav items={[{ id: 'a', icon: 'A', label: 'Início', onClick: () => {} }]} />
      <Loading isLoading={false} />
      <Modal isOpen={open} title="Ajuda" content="Texto de ajuda" onClose={() => setOpen(false)} />
      {ConfirmModalComponent}
    </Panel>
  );
};

export const App = () => (
  <ThemeProvider theme={theme}><ContextMessageProvider><Page /></ContextMessageProvider></ThemeProvider>
);
