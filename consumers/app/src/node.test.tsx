// @vitest-environment node
import { createRequire } from 'node:module';
import { renderToString } from 'react-dom/server';
import { expect, it } from 'vitest';
import * as imported from 'lcano-react-ui';
import { App } from './App';

/** O Node carrega o pacote sozinho, sem bundler: é o que testes e renderização no servidor fazem. */
it('carrega com require e com import', () => {
  const required = createRequire(import.meta.url)('lcano-react-ui');
  expect(typeof required.Button).toBe('function');
  expect(imported.Button).toBe(required.Button);
});

it('renderiza no servidor', () => {
  const html = renderToString(<App />);
  expect(html).toContain('Pessoas');
  expect(html).toContain('Incluir');
});
