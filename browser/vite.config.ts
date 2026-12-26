import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';

// Os testes de navegador usam o pacote já compilado (dist), o mesmo que vai para o npm.
export default defineConfig({
  root: 'browser',
  esbuild: { jsx: 'automatic' },
  resolve: { alias: { 'lcano-react-ui': fileURLToPath(new URL('../dist/esm/index.js', import.meta.url)) } },
  server: { port: 5199, strictPort: true },
});
