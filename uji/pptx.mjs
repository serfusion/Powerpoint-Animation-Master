// node uji/pptx.mjs <folder> [gaya,gaya] [kanvas] [palet] : tulis pptx contoh untuk diperiksa
import fs from 'node:fs'; import path from 'node:path'; import { AKAR, muat } from './muat.mjs'; import { DECK } from './contoh.mjs';
const [, , ke = '/tmp/pptx', pilih = '', kanvas = '169', palet = '0', paket = 'serasi'] = process.argv; fs.mkdirSync(ke, { recursive: true });
const M = await muat('src/gaya/indeks.js', 'src/pptx/tulis.js', 'src/gerak/katalog.js'), J = (f) => JSON.parse(fs.readFileSync(path.join(AKAR, 'data', f)));
M.pasangKatalog(J('gerak.json')); const ik = Object.fromEntries(['bold', 'fill', 'duotone'].map((v) => [v, J(`ikon/${v}.json`)]));
const huruf = (kel, b) => new Uint8Array(fs.readFileSync(path.join(AKAR, 'huruf', kel.replace(/ /g, '') + (b ? '-Bold' : '-Regular') + '.ttf')));
await Promise.all(M.GAYA.filter((g) => !pilih || pilih.split(',').includes(g.id)).map(async (g) => {
  const t = Date.now(), b = await M.buatPptx({ ...DECK, gaya: g.id, kanvas, palet: +palet, gerak: { paket } }, { huruf, ikon: (n, v) => ik[v][n] }); const f = path.join(ke, `${g.id}-${kanvas}-${palet}.pptx`); fs.writeFileSync(f, b); console.log(path.basename(f), (b.length / 1024 | 0) + ' KB', Date.now() - t + ' ms');
}));
