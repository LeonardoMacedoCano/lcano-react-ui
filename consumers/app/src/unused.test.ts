// @vitest-environment node
import { build, type Rollup } from 'vite';
import { expect, it } from 'vitest';

/** O projeto só carrega o que importa: sem isto, um botão traria junto tabela, envio de arquivos e QR Code. */
it('o que o projeto não usa fica fora do pacote final', async () => {
  const entry = 'virtual:entrada';
  const result = (await build({
    configFile: false,
    logLevel: 'silent',
    plugins: [
      {
        name: 'entrada',
        resolveId: (id) => (id === entry ? id : undefined),
        load: (id) => (id === entry ? "import { Button } from 'lcano-react-ui';\nconsole.log(Button);" : undefined),
      },
    ],
    build: { write: false, rollupOptions: { input: entry, external: ['react', 'react/jsx-runtime', 'styled-components'] } },
  })) as Rollup.RollupOutput;

  const files = result.output
    .flatMap((chunk) => (chunk.type === 'chunk' ? Object.entries(chunk.modules) : []))
    .filter(([, { renderedLength }]) => renderedLength > 0)
    .map(([id]) => id.replace(/\\/g, '/'));
  expect(files.some((id) => id.endsWith('/components/Button/Button.js'))).toBe(true);
  expect(files.filter((id) => /\/(Table|DragDropFile|QrCode|SearchFilterRSQL)\/|dropzone|qrcode/.test(id))).toEqual([]);
});
