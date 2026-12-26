import { describe, expect, it, vi } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Column, Table } from '.';
import { colors, renderThemed } from '../../test/render';
import { paginateClientSide } from '../../utils';

type Person = { id: number; name: string };
const people: Person[] = [{ id: 1, name: 'Ana' }, { id: 2, name: 'Bia' }, { id: 3, name: 'Caio' }];
const columns = [
  <Column<Person> key="id" header="Código" value={(p) => p.id} width="80px" align="right" titleAlign="left" />,
  <Column<Person> key="name" header={<b>Nome</b>} value={(p, i) => `${i}-${p.name}`} stackLabel="Nome" wrap titleAlign="right" />,
];
const base = { values: people, columns, keyExtractor: (p: Person) => p.id };
const rows = () => screen.getAllByRole('row').slice(1);
const actions = (row: HTMLElement) => row.querySelector('td:last-child > div > div') as HTMLElement;

describe('Table', () => {
  it('mostra cabeçalho e uma linha por item', () => {
    renderThemed(<Table {...base} />);
    expect(screen.getAllByRole('columnheader').map((h) => h.textContent)).toEqual(['Código', 'Nome']);
    expect(rows()).toHaveLength(3);
    expect(within(rows()[1]).getByText('1-Bia')).toBeInTheDocument();
  });

  it('usa o rótulo da coluna no modo empilhado', () => {
    renderThemed(<Table {...base} />);
    const cells = rows()[0].querySelectorAll('td');
    expect(cells[0]).toHaveAttribute('data-label', 'Código');
    expect(cells[1]).toHaveAttribute('data-label', 'Nome');
    expect(cells[0]).toHaveStyle({ textAlign: 'right', width: '80px', height: '35px', whiteSpace: 'nowrap' });
    expect(cells[1]).toHaveStyle({ textAlign: 'left', whiteSpace: 'normal' });
  });

  it('vazia mostra só a mensagem', () => {
    renderThemed(<Table {...base} values={[]} messageEmpty="Nada aqui" />);
    expect(screen.getByText('Nada aqui')).toBeInTheDocument();
    expect(screen.queryByRole('table')).toBeNull();
  });

  it('avisa o clique na linha com item e posição', async () => {
    const onClickRow = vi.fn();
    renderThemed(<Table {...base} onClickRow={onClickRow} clickableRows rowClickHint="Abrir" rowHeight="50px" />);
    expect(rows()[0]).toHaveAttribute('title', 'Abrir');
    expect(rows()[0]).toHaveStyle({ cursor: 'pointer' });
    expect(rows()[0].querySelector('td')).toHaveStyle({ height: '50px' });
    await userEvent.click(rows()[2]);
    expect(onClickRow).toHaveBeenCalledWith(people[2], 2);
  });

  it('linha não clicável não tem dica nem cursor de clique', () => {
    renderThemed(<Table {...base} rowClickHint="Abrir" />);
    expect(rows()[0]).not.toHaveAttribute('title');
    expect(rows()[0]).toHaveStyle({ cursor: 'default' });
  });

  it('mostra as ações da linha sob o mouse e avisa cada uma', () => {
    const onView = vi.fn(), onEdit = vi.fn(), onDelete = vi.fn(), custom = vi.fn();
    renderThemed(<Table {...base} onView={onView} onEdit={onEdit} onDelete={onDelete} viewHint="Ver" customActions={(p) => <button onClick={() => custom(p)}>Extra</button>} />);
    const row = rows()[1];
    expect(actions(row)).toHaveStyle({ opacity: '0', pointerEvents: 'none' });
    fireEvent.mouseEnter(row);
    expect(actions(row)).toHaveStyle({ opacity: '1', pointerEvents: 'auto' });
    expect(actions(rows()[0])).toHaveStyle({ opacity: '0' });
    const [extra, view, edit, remove] = within(row).getAllByRole('button');
    expect(view).toHaveAttribute('title', 'Ver');
    [extra, view, edit, remove].forEach((b) => fireEvent.click(b));
    for (const fn of [custom, onView, onEdit, onDelete]) expect(fn).toHaveBeenCalledWith(people[1]);
    fireEvent.mouseLeave(row);
    expect(actions(row)).toHaveStyle({ opacity: '0' });
  });

  it('sem funções de ação não cria botões, e a dica padrão é Visualizar', () => {
    const { rerender } = renderThemed(<Table {...base} />);
    expect(screen.queryByRole('button')).toBeNull();
    rerender(<Table {...base} onView={() => {}} />);
    expect(screen.getAllByTitle('Visualizar')).toHaveLength(3);
  });

  it('destaca a linha selecionada', () => {
    renderThemed(<Table {...base} rowSelected={(p) => p.id === 2} />);
    const mark = (i: number) => rows()[i].querySelector('td')!.className;
    expect(mark(0)).toBe(mark(2));
    expect(mark(1)).not.toBe(mark(0));
  });

  it('página do servidor mostra paginação só com loadPage e pede a próxima', () => {
    const loadPage = vi.fn();
    const page = paginateClientSide(people, 0, 2);
    const { rerender } = renderThemed(<Table {...base} values={page} />);
    expect(rows()).toHaveLength(2);
    expect(screen.queryByText('1 / 2')).toBeNull();
    rerender(<Table {...base} values={page} loadPage={loadPage} />);
    expect(screen.getByText('1 / 2')).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('listitem')[2]);
    expect(loadPage).toHaveBeenCalledWith(1, 2);
  });

  it('ignora colunas que não são elementos e página sem conteúdo', () => {
    const { rerender } = renderThemed(<Table {...base} columns={[...columns, null, false]} />);
    expect(screen.getAllByRole('columnheader')).toHaveLength(2);
    rerender(<Table {...base} values={{ ...paginateClientSide<Person>([], 0, 2), content: undefined as never }} messageEmpty="Vazio" />);
    expect(screen.getByText('Vazio')).toBeInTheDocument();
  });

  it('alterna a cor das linhas', () => {
    renderThemed(<Table {...base} />);
    expect(rows()[0]).toHaveStyle({ backgroundColor: colors.tertiary });
    expect(rows()[1]).toHaveStyle({ backgroundColor: colors.secondary });
  });

  it('Column sozinha não desenha nada', () => {
    const { container } = renderThemed(<Column header="x" value={() => 'x'} />);
    expect(container).toBeEmptyDOMElement();
  });
});
