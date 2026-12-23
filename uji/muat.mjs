// Memuat modul sumber (yang mengimpor JSON) di Node lewat esbuild.  const { x } = await muat('src/susun/deck.js')
import { build } from 'esbuild';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
export const AKAR = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export async function muat(...berkas) {
  const f = join(mkdtempSync(join(tmpdir(), 'ppm-')), 'm.mjs');
  await build({ stdin: { contents: berkas.map((b) => `export * from ${JSON.stringify('./' + b)};`).join('\n'), resolveDir: AKAR }, bundle: true, format: 'esm', platform: 'node', outfile: f, logLevel: 'error', loader: { '.json': 'json' } });
  return import(pathToFileURL(f).href);
}
