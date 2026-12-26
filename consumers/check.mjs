/**
 * Confere se um projeto continua funcionando com a versão atual da biblioteca, sem alterar o projeto.
 *
 *   npm run consumer -- ../meu-projeto typecheck build
 *
 * Copia o projeto para uma pasta temporária, instala nela o pacote como iria para o npm e roda os scripts pedidos.
 * Leva só o que o Git do projeto conhece: arquivos ignorados, como .env, ficam de fora.
 * Opções:
 *   --in app/ui    o package.json fica nesta subpasta do projeto
 *   --react 19     troca a versão do React da cópia
 *   --keep         mantém a pasta temporária
 */
import { execSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { in: { type: 'string', default: '.' }, react: { type: 'string' }, keep: { type: 'boolean', default: false } },
});
const { react, keep } = values;
const [project, ...scripts] = positionals;
if (!project || scripts.length === 0) {
  console.error('Uso: npm run consumer -- <pasta do projeto> <script> [outros scripts]');
  process.exit(2);
}

const source = resolve(project);
const work = mkdtempSync(join(tmpdir(), 'consumer-'));
const run = (command, cwd) => {
  console.log(`\n> ${command}`);
  execSync(command, { cwd, stdio: 'inherit' });
};

try {
  const packed = execSync(`npm pack --ignore-scripts --silent --pack-destination "${work}"`, { encoding: 'utf8' }).trim().split('\n').pop();
  const copy = join(work, basename(source));
  const files = execSync('git ls-files -z --cached --others --exclude-standard', { cwd: source, encoding: 'utf8', maxBuffer: 1e9 });
  for (const file of files.split('\0').filter((f) => f && existsSync(join(source, f)))) {
    mkdirSync(dirname(join(copy, file)), { recursive: true });
    cpSync(join(source, file), join(copy, file));
  }
  const target = join(copy, values.in);

  const manifestPath = join(target, 'package.json');
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  const group = ['dependencies', 'devDependencies'].find((g) => manifest[g]?.['lcano-react-ui']);
  if (!group) throw new Error('Este projeto não usa a lcano-react-ui');
  manifest[group]['lcano-react-ui'] = `file:${join(work, packed)}`;
  if (react) {
    for (const name of ['react', 'react-dom']) manifest.dependencies[name] = `^${react}.0.0`;
    for (const name of ['@types/react', '@types/react-dom']) if (manifest.devDependencies?.[name]) manifest.devDependencies[name] = `^${react}.0.0`;
  }
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

  const yarn = existsSync(join(target, 'yarn.lock'));
  run(yarn ? 'npx --yes yarn@1.22.22 install' : 'npm install --no-audit --no-fund', target);

  const installed = JSON.parse(readFileSync(join(target, 'node_modules/lcano-react-ui/package.json'), 'utf8'));
  if (!String(manifest[group]['lcano-react-ui']).includes(installed.version)) throw new Error('O projeto não instalou o pacote local');

  for (const script of scripts) run(`npm run ${script}`, target);
  console.log(`\nOK: ${basename(source)} funciona com a lcano-react-ui ${installed.version}${react ? ` e React ${react}` : ''}`);
} catch (error) {
  console.error(`\nFALHOU: ${basename(source)}\n${error.message}`);
  process.exitCode = 1;
} finally {
  if (keep) console.log(`Pasta mantida: ${work}`);
  else rmSync(work, { recursive: true, force: true });
}
