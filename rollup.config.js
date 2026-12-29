import typescript from '@rollup/plugin-typescript';
import peerDepsExternal from 'rollup-plugin-peer-deps-external';
import resolve from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';

// The package is "type": "module", so Node needs this file to read dist/cjs/*.js as CommonJS.
const markAsCommonJs = {
  name: 'mark-as-commonjs',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'package.json', source: '{ "type": "commonjs" }\n' });
  }
};

export default [
  {
    input: 'src/index.ts',
    output: [
      {
        dir: 'dist/esm',
        format: 'esm',
        sourcemap: true,
        // One file per module, so apps only bundle the components they import (see "sideEffects" in package.json).
        preserveModules: true,
        preserveModulesRoot: 'src',
        // npm never publishes folders named "node_modules", not even inside dist.
        entryFileNames: ({ name }) => `${name.replaceAll('node_modules', 'vendor')}.js`
      },
      { dir: 'dist/cjs', format: 'cjs', sourcemap: true, interop: 'auto', plugins: [markAsCommonJs] }
    ],
    plugins: [
      peerDepsExternal(),
      resolve(),
      commonjs(),
      typescript({ tsconfig: './tsconfig.build.json', jsx: 'react-jsx' })
    ]
  },

  {
    input: 'src/index.ts',
    output: { dir: 'dist/types' },
    plugins: [
      typescript({ tsconfig: './tsconfig.types.json' })
    ]
  }
];
