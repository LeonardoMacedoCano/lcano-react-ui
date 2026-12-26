import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, renderHook, screen, waitFor } from '@testing-library/react';
import { useConfirmModal, useCopyFeedback, useMediaQuery, useSyncedPreference, type UseCopyFeedbackOptions } from '.';
import { renderThemed } from '../test/render';

describe('useConfirmModal', () => {
  const result = vi.fn();
  const Page = () => {
    const { confirm, ConfirmModalComponent } = useConfirmModal();
    return <><button onClick={async () => result(await confirm('Excluir', 'Certeza?'))}>abrir</button>{ConfirmModalComponent}</>;
  };
  beforeEach(() => result.mockClear());

  it.each([['ACEITAR', true], ['CANCELAR', false]])('%s responde %s e fecha', async (label, expected) => {
    renderThemed(<Page />);
    expect(screen.queryByText('Excluir')).toBeNull();
    fireEvent.click(screen.getByText('abrir'));
    expect(screen.getByText('Certeza?')).toBeInTheDocument();
    fireEvent.click(screen.getByText(label));
    await waitFor(() => expect(result).toHaveBeenCalledWith(expected));
    expect(result).toHaveBeenCalledOnce();
    expect(screen.queryByText('Excluir')).toBeNull();
  });
});

describe('useCopyFeedback', () => {
  const Page = (options: UseCopyFeedbackOptions) => {
    const { copy, CopyFeedbackToast } = useCopyFeedback(options);
    return <><button onClick={() => copy('texto')}>copiar</button>{CopyFeedbackToast}</>;
  };
  const clipboard = (writeText: () => Promise<void>) => {
    vi.stubGlobal('isSecureContext', true);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
  };
  const click = () => act(async () => { fireEvent.click(screen.getByText('copiar')); });

  it('avisa o sucesso e some em 2,5 s', async () => {
    vi.useFakeTimers();
    const write = vi.fn().mockResolvedValue(undefined);
    clipboard(write);
    renderThemed(<Page />);
    await click();
    expect(write).toHaveBeenCalledWith('texto');
    expect(screen.getByText('Copiado!')).toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(2499); });
    expect(screen.getByText('Copiado!')).toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(1); });
    expect(screen.queryByText('Copiado!')).toBeNull();
  });

  it('avisa a falha com texto próprio e fecha no botão', async () => {
    clipboard(() => Promise.reject(new Error('x')));
    renderThemed(<Page errorMessage="Não deu" />);
    await click();
    fireEvent.click(screen.getByText('Não deu').parentElement!.querySelector('button')!);
    expect(screen.queryByText('Não deu')).toBeNull();
  });
});

describe('useMediaQuery', () => {
  it('acompanha a mudança e limpa ao sair', () => {
    let listener = () => {};
    const query = { matches: false, addEventListener: vi.fn((_: string, cb: () => void) => { listener = cb; }), removeEventListener: vi.fn() };
    vi.stubGlobal('matchMedia', vi.fn(() => query));
    const { result, unmount } = renderHook(() => useMediaQuery('(max-width: 1px)'));
    expect(result.current).toBe(false);
    query.matches = true;
    act(() => listener());
    expect(result.current).toBe(true);
    unmount();
    expect(query.removeEventListener).toHaveBeenCalledWith('change', listener);
  });

  it('sem suporte do navegador responde false', () => {
    vi.stubGlobal('matchMedia', undefined);
    expect(renderHook(() => useMediaQuery('x')).result.current).toBe(false);
  });
});

describe('useFullscreen', () => {
  const doc = document as unknown as { fullscreenElement: Element | null; exitFullscreen: () => Promise<void> };
  const load = async (supported: boolean) => {
    const request = vi.fn().mockRejectedValue(new Error('negado'));
    (document.documentElement as unknown as { requestFullscreen?: unknown }).requestFullscreen = supported ? request : undefined;
    doc.exitFullscreen = vi.fn().mockRejectedValue(new Error('negado'));
    Object.defineProperty(document, 'fullscreenElement', { value: null, writable: true, configurable: true });
    vi.resetModules();
    return { request, ...(await import('./useFullscreen')) };
  };

  it('entra, acompanha o evento e sai', async () => {
    const { useFullscreen, request } = await load(true);
    const { result, unmount } = renderHook(() => useFullscreen());
    expect(result.current).toMatchObject({ isSupported: true, isFullscreen: false });
    act(() => result.current.toggle());
    expect(request).toHaveBeenCalledOnce();
    doc.fullscreenElement = document.body;
    act(() => { document.dispatchEvent(new Event('fullscreenchange')); });
    expect(result.current.isFullscreen).toBe(true);
    act(() => result.current.toggle());
    expect(doc.exitFullscreen).toHaveBeenCalledOnce();
    unmount();
  });

  it('sem suporte não faz nada', async () => {
    const { useFullscreen } = await load(false);
    const { result } = renderHook(() => useFullscreen());
    expect(result.current.isSupported).toBe(false);
    expect(() => result.current.toggle()).not.toThrow();
    expect(doc.exitFullscreen).not.toHaveBeenCalled();
  });
});

describe('useSyncedPreference', () => {
  let stored = 'local';
  let n = 0;
  const base = () => ({
    field: 'tema', get: () => stored, set: vi.fn((v: string) => { stored = v; }),
    toPayload: (v: string) => v.toUpperCase(), fromPayload: (raw: unknown) => String(raw).toLowerCase(),
    endpoint: `/preferencias/${n}`, enabled: true,
  });
  const respond = (body: unknown) => vi.fn().mockResolvedValue({ json: async () => body });
  beforeEach(() => { stored = 'local'; n += 1; });

  it('desligado usa só o valor local e não chama a rede', () => {
    const fetchMock = respond({});
    vi.stubGlobal('fetch', fetchMock);
    const options = { ...base(), enabled: false };
    const { result } = renderHook(() => useSyncedPreference(options));
    act(() => result.current.updateValue('novo'));
    expect(result.current.value).toBe('novo');
    expect(options.set).toHaveBeenCalledWith('novo');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('ligado busca uma vez por endereço e aplica o valor remoto', async () => {
    const fetchMock = respond({ tema: 'REMOTO' });
    vi.stubGlobal('fetch', fetchMock);
    const options = base();
    const a = renderHook(() => useSyncedPreference(options));
    const b = renderHook(() => useSyncedPreference(options));
    await waitFor(() => expect(a.result.current.value).toBe('remoto'));
    await waitFor(() => expect(b.result.current.value).toBe('remoto'));
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it('mantém o local se o remoto não tem o campo ou falha', async () => {
    vi.stubGlobal('fetch', respond({ tema: null }));
    const first = base();
    const a = renderHook(() => useSyncedPreference(first));
    await act(async () => {});
    expect(a.result.current.value).toBe('local');
    n += 1;
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('sem rede')));
    const second = base();
    const b = renderHook(() => useSyncedPreference(second));
    await act(async () => {});
    expect(b.result.current.value).toBe('local');
  });

  it('salva com PUT e avisa a resposta; mudança local vence a busca atrasada', async () => {
    let deliver: (v: unknown) => void = () => {};
    const fetchMock = vi.fn()
      .mockReturnValueOnce(new Promise((resolve) => { deliver = resolve; }))
      .mockResolvedValueOnce({ json: async () => ({ ok: 1 }) });
    vi.stubGlobal('fetch', fetchMock);
    const options = { ...base(), onSaved: vi.fn() };
    const { result } = renderHook(() => useSyncedPreference(options));
    await act(async () => result.current.updateValue('novo'));
    expect(fetchMock.mock.calls[1]).toEqual([options.endpoint, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: '{"tema":"NOVO"}' }]);
    expect(options.onSaved).toHaveBeenCalledWith({ ok: 1 });
    await act(async () => deliver({ json: async () => ({ tema: 'REMOTO' }) }));
    expect(result.current.value).toBe('novo');
  });

  it('falha ao salvar não desfaz nem quebra, e aceita POST', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce({ json: async () => ({}) }).mockRejectedValueOnce(new Error('x'));
    vi.stubGlobal('fetch', fetchMock);
    const options = { ...base(), method: 'POST' as const };
    const { result } = renderHook(() => useSyncedPreference(options));
    await act(async () => result.current.updateValue('novo'));
    expect(fetchMock.mock.calls[1][1].method).toBe('POST');
    expect(result.current.value).toBe('novo');
  });
});
