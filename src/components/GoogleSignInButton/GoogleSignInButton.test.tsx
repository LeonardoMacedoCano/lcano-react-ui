import { beforeEach, expect, it, vi } from 'vitest';
import { act, render } from '@testing-library/react';

const scripts = () => Array.from(document.querySelectorAll<HTMLScriptElement>('script[src^="https://accounts.google.com"]'));
const initialize = vi.fn();
const renderButton = vi.fn();
let GoogleSignInButton: typeof import('.')['GoogleSignInButton'];

beforeEach(async () => {
  scripts().forEach((s) => s.remove());
  initialize.mockReset();
  renderButton.mockReset();
  vi.stubGlobal('google', { accounts: { id: { initialize, renderButton } } });
  vi.resetModules();
  ({ GoogleSignInButton } = await import('.'));
});
const load = () => act(async () => { scripts()[0].onload!(new Event('load')); });

it('carrega o script uma vez, desenha o botão e entrega a credencial', async () => {
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(500);
  const onCredential = vi.fn();
  render(<><GoogleSignInButton clientId="id-exemplo" onCredential={onCredential} /><GoogleSignInButton clientId="id-exemplo" onCredential={onCredential} /></>);
  expect(scripts()).toHaveLength(1);
  expect(initialize).not.toHaveBeenCalled();
  await load();
  expect(initialize.mock.calls[0][0].client_id).toBe('id-exemplo');
  expect(renderButton.mock.calls[0][1]).toEqual({ theme: 'outline', size: 'large', width: 260 });
  initialize.mock.calls[0][0].callback({ credential: 'abc' });
  expect(onCredential).toHaveBeenCalledWith('abc');
});

it('pede o idioma e não desenha depois de sair da tela', async () => {
  const { unmount } = render(<GoogleSignInButton clientId="x" onCredential={() => {}} locale="pt" />);
  expect(scripts()[0].src).toContain('hl=pt-BR');
  unmount();
  await load();
  expect(initialize).not.toHaveBeenCalled();
});

it('reaproveita script já presente na página', async () => {
  const existing = document.createElement('script');
  existing.src = 'https://accounts.google.com/gsi/client';
  document.head.appendChild(existing);
  render(<GoogleSignInButton clientId="x" onCredential={() => {}} />);
  await act(async () => {});
  expect(scripts()).toEqual([existing]);
  expect(initialize).toHaveBeenCalledOnce();
});
