import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FieldValue, type FieldValueProps } from '.';
import { colors, renderThemed } from '../../test/render';

const Controlled = ({ onUpdate, ...props }: FieldValueProps) => {
  const [value, setValue] = useState(props.value);
  return <FieldValue {...props} value={value} onUpdate={(next) => { setValue(next); onUpdate?.(next); }} />;
};
const input = () => screen.getByRole('textbox') as HTMLInputElement;
const select = () => screen.getByRole('combobox') as HTMLSelectElement;

describe('FieldValue: texto', () => {
  it('mostra descrição com dica e avisa cada alteração', async () => {
    const onUpdate = vi.fn();
    renderThemed(<Controlled type="STRING" value="a" description="Nome" hint="Dica" placeholder="Digite" onUpdate={onUpdate} />);
    expect(screen.getByText('Nome')).toHaveAttribute('title', 'Dica');
    expect(input()).toHaveAttribute('placeholder', 'Digite');
    await userEvent.type(input(), 'bc');
    expect(onUpdate).toHaveBeenLastCalledWith('abc');
  });

  it('repassa onKeyDown e mostra o ícone', async () => {
    const onKeyDown = vi.fn();
    renderThemed(<FieldValue type="STRING" onKeyDown={onKeyDown} icon={<i data-testid="icone" />} />);
    await userEvent.type(input(), '{Enter}');
    expect(onKeyDown.mock.calls[0][0].key).toBe('Enter');
    expect(screen.getByTestId('icone')).toBeInTheDocument();
  });

  it('não editável fica desabilitado e somente leitura', () => {
    renderThemed(<FieldValue type="STRING" value="x" editable={false} />);
    expect(input()).toBeDisabled();
    expect(input()).toHaveAttribute('readonly');
    expect(input()).toHaveStyle({ cursor: 'not-allowed' });
  });

  it('sem onUpdate não quebra ao digitar', () => {
    renderThemed(<FieldValue type="STRING" value="x" />);
    fireEvent.change(input(), { target: { value: 'y' } });
    expect(input().value).toBe('x');
  });

  it('aplica layout, medidas e variante', () => {
    const { container } = renderThemed(
      <FieldValue type="STRING" inline width="50%" maxWidth="200px" maxHeight="40px" padding="1px" inputWidth="70%" variant="success" />
    );
    expect(container.firstChild).toHaveStyle({ flexDirection: 'row', width: '50%', maxWidth: '200px', maxHeight: '40px', padding: '1px' });
    expect(input()).toHaveStyle({ width: '70%', color: colors.success, marginLeft: '5px' });
  });
});

describe('FieldValue: número', () => {
  it('formata com separadores fora do foco e mostra o valor cru no foco', async () => {
    renderThemed(<Controlled type="NUMBER" value={1234.5} />);
    expect(input().value).toBe('1.234,50');
    expect(input()).toHaveAttribute('inputmode', 'decimal');
    await userEvent.click(input());
    expect(input().value).toBe('1234.5');
    await userEvent.tab();
    expect(input().value).toBe('1.234,50');
  });

  it('respeita idioma, formato simples e casas decimais', () => {
    const { rerender } = renderThemed(<FieldValue type="NUMBER" value={1234.5} locale="en" />);
    expect(input().value).toBe('1,234.50');
    rerender(<FieldValue type="NUMBER" value={1234.5} numberFormat="plain" />);
    expect(input().value).toBe('1234.5');
    rerender(<FieldValue type="NUMBER" value={1234} maxDecimalPlaces={0} />);
    expect(input().value).toBe('1.234');
  });

  it('limpa letras, aceita vírgula e aplica limites', () => {
    const onUpdate = vi.fn();
    renderThemed(<FieldValue type="NUMBER" value="" onUpdate={onUpdate} minValue={5} maxValue={100} maxIntegerDigits={3} />);
    for (const [typed, expected] of [['a12,345', '12.34'], ['99999', '100'], ['1', '5']]) {
      fireEvent.change(input(), { target: { value: typed } });
      expect(onUpdate).toHaveBeenLastCalledWith(expected);
    }
  });

  it.each([['1,5', '1.5'], ['1.5', '1.5'], ['1,05', '1.05'], ['0,5', '0.5'], [',5', '.5'], ['12,345', '12.34']])(
    'digitar "%s" tecla por tecla resulta em %s',
    async (typed, expected) => {
      const onUpdate = vi.fn();
      renderThemed(<Controlled type="NUMBER" value="" onUpdate={onUpdate} />);
      await userEvent.type(input(), typed);
      expect(onUpdate).toHaveBeenLastCalledWith(expected);
      expect(input().value).toBe(expected);
    }
  );

  it('funciona também quando o projeto guarda o valor como número', async () => {
    const Numeric = () => {
      const [value, setValue] = useState<number | ''>('');
      return <FieldValue type="NUMBER" value={value} onUpdate={(v) => setValue(v === '' ? '' : Number(v))} />;
    };
    renderThemed(<Numeric />);
    await userEvent.type(input(), '1,05');
    expect(input().value).toBe('1.05');
    await userEvent.tab();
    expect(input().value).toBe('1,05');
    await userEvent.clear(input());
    expect(input().value).toBe('');
  });

  it('dá para apagar a parte decimal e voltar a digitar', async () => {
    renderThemed(<Controlled type="NUMBER" value="" />);
    await userEvent.type(input(), '1,5{Backspace}');
    expect(input().value).toBe('1.');
    await userEvent.type(input(), '7');
    expect(input().value).toBe('1.7');
    await userEvent.type(input(), '{Backspace}{Backspace}{Backspace}');
    expect(input().value).toBe('');
  });

  it('separador solto não vira valor e some ao sair do campo', async () => {
    const onUpdate = vi.fn();
    renderThemed(<Controlled type="NUMBER" value="" onUpdate={onUpdate} />);
    await userEvent.type(input(), '7,');
    expect(input().value).toBe('7.');
    expect(onUpdate).toHaveBeenLastCalledWith('7');
    await userEvent.tab();
    expect(input().value).toBe('7,00');
  });

  it('sem casas decimais, ignora o separador; no limite, também', async () => {
    const { unmount } = renderThemed(<Controlled type="NUMBER" value="" maxDecimalPlaces={0} />);
    await userEvent.type(input(), '12,');
    expect(input().value).toBe('12');
    unmount();
    renderThemed(<Controlled type="NUMBER" value="" maxValue={10} />);
    await userEvent.type(input(), '99,');
    expect(input().value).toBe('10.');
  });

  it('valor trocado pelo projeto vence o que estava sendo digitado', async () => {
    const { rerender } = renderThemed(<FieldValue type="NUMBER" value="7" onUpdate={() => {}} />);
    await userEvent.click(input());
    await userEvent.type(input(), ',');
    expect(input().value).toBe('7.');
    rerender(<FieldValue type="NUMBER" value="20" onUpdate={() => {}} />);
    expect(input().value).toBe('20');
    rerender(<FieldValue type="NUMBER" value="" onUpdate={() => {}} />);
    expect(input().value).toBe('');
  });
});

describe('FieldValue: data, seleção e booleano', () => {
  it('data mostra AAAA-MM-DD e devolve um Date local', () => {
    const onUpdate = vi.fn();
    const { container } = renderThemed(<FieldValue type="DATE" value={new Date(2026, 0, 5) as never} onUpdate={onUpdate} />);
    const field = container.querySelector('input')!;
    expect(field).toHaveAttribute('type', 'DATE');
    expect(field.value).toBe('2026-01-05');
    fireEvent.change(field, { target: { value: '2026-02-10' } });
    expect(onUpdate.mock.calls[0][0]).toEqual(new Date(2026, 1, 10));
  });

  it('mês mostra AAAA-MM e devolve texto', () => {
    const onUpdate = vi.fn();
    const { container } = renderThemed(<FieldValue type="MONTH" value="2026-03" onUpdate={onUpdate} />);
    fireEvent.change(container.querySelector('input')!, { target: { value: '2026-04' } });
    expect(onUpdate).toHaveBeenCalledWith('2026-04');
  });

  it('seleção lista opções, tem vazio e devolve a chave', async () => {
    const onUpdate = vi.fn();
    const options = [{ key: '1', value: 'Um' }, { key: '2', value: 'Dois' }];
    renderThemed(<FieldValue type="SELECT" value={options[1]} options={options} onUpdate={onUpdate} />);
    expect(select().value).toBe('2');
    expect(Array.from(select().options).map((o) => o.text)).toEqual(['Selecione...', 'Um', 'Dois']);
    await userEvent.selectOptions(select(), 'Um');
    expect(onUpdate).toHaveBeenCalledWith('1');
  });

  it('seleção aceita outro texto vazio, variante e bloqueio', () => {
    renderThemed(<FieldValue type="SELECT" placeholder="Escolha" editable={false} variant="info" inline inputWidth="60%" />);
    expect(select().options[0].text).toBe('Escolha');
    expect(select()).toBeDisabled();
    expect(select()).toHaveStyle({ color: colors.info, width: '60%', cursor: 'not-allowed' });
  });

  it('booleano mostra Sim/Não e devolve true/false', async () => {
    const onUpdate = vi.fn();
    renderThemed(<Controlled type="BOOLEAN" value={false} onUpdate={onUpdate} />);
    expect(select().value).toBe('false');
    await userEvent.selectOptions(select(), 'Sim');
    expect(onUpdate).toHaveBeenLastCalledWith(true);
    await userEvent.selectOptions(select(), 'Não');
    expect(onUpdate).toHaveBeenLastCalledWith(false);
  });
});
