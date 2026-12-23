// Semua animasi: angka sah, efek masuk berakhir di letak asal, efek keluar berakhir hilang.
import { muat, AKAR } from './muat.mjs'; import fs from 'node:fs';
const M = await muat('src/gerak/katalog.js', 'src/putar/efek.js'); M.pasangKatalog(JSON.parse(fs.readFileSync(AKAR + '/data/gerak.json')));
let n = 0; const aneh = [], b = { x: .4, y: .5, w: .3, h: .2 };
for (const e of M.semuaAnimasi()) {
  const V = [undefined]; for (const o in e.o || {}) for (const v in e.o[o].v) V.push({ [o]: v });
  for (const o of V) {
    const E = M.siapkan(e.k, o), ms = Math.min(1600, e.ms || 500), L = M.lamaEfek(E, ms); if (!E.laku.length) aneh.push(e.k + ' kosong');
    for (const p of [0, .1, .25, .5, .75, .9, 1]) { const s = M.keadaan(E, b, p * L, ms); n++; for (const k of ['x', 'y', 'w', 'h', 'rot', 'op', 'kx', 'ky']) if (!Number.isFinite(s[k])) aneh.push(`${e.k} ${k} ${p}`); for (const f of s.saring) if (/NaN|undefined/.test(M.potongan(f[0], f[1], f[2], 300, 200))) aneh.push(`${e.k} potongan ${f}`); }
    const z = M.keadaan(E, b, L + 50, ms), diam = Math.abs(z.x - b.x) < .002 && Math.abs(z.y - b.y) < .002 && Math.abs(z.w - b.w) < .002 && Math.abs(z.h - b.h) < .002 && Math.abs(z.rot % 360) < .5 && z.op > .99 && z.ada && !z.saring.length;
    if (e.c === 'entrance' && !diam && e.k !== 'entrance_credits') aneh.push(`AKHIR ${e.k} ${JSON.stringify(o)} ${JSON.stringify(z)}`); if (e.c === 'exit' && z.ada) aneh.push('KELUAR ' + e.k); if (M.keadaan(E, b, -1, ms).ada !== (e.c === 'entrance' ? 0 : 1)) aneh.push('AWAL ' + e.k);
  }
}
console.log(`${n} keadaan, ${aneh.length} masalah`); if (aneh.length) { console.log(aneh.join('\n')); process.exitCode = 1; }
