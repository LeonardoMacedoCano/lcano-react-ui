import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { mainFields: ['module', 'main'] },
  test: {
    environment: 'jsdom',
    // DEFEITO CONHECIDO da biblioteca: o Node não carrega o pacote sozinho (dist/cjs é CommonJS com extensão .js em
    // pacote "type": "module"). Quando for corrigido, esta linha pode sair.
    server: { deps: { inline: ['lcano-react-ui'] } },
  },
});
