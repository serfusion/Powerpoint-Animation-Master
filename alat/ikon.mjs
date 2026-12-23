// Ambil ikon Phosphor (lisensi MIT) yang dipakai aplikasi. Jalur aslinya disimpan apa adanya (paling ringkas);
// src/inti/jalur.js yang mengubahnya menjadi garis dan kurva asli PowerPoint saat dipakai.
//   node alat/ikon.mjs            (butuh @phosphor-icons/core; atau PHOSPHOR=<folder assets>)
// Hasil: data/ikon/{bold,fill}.json = { nama: d }  dan  data/ikon/duotone.json = { nama: [d latar, d garis] }
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bagianSvg } from '../src/inti/jalur.js';
const SINI = dirname(dirname(fileURLToPath(import.meta.url)));
const AKAR = process.env.PHOSPHOR || join(SINI, 'node_modules/@phosphor-icons/core/assets');
const kata = JSON.parse(readFileSync(join(SINI, 'data/ikon-kata.json'), 'utf8'));
const alias = { tshirt: 't-shirt' }, hilang = [];
for (const g of ['bold', 'fill', 'duotone']) {
  const hasil = {};
  for (const n of Object.keys(kata)) {
    const p = join(AKAR, g, `${alias[n] || n}-${g}.svg`);
    if (!existsSync(p)) { hilang.push(n + '/' + g); continue; }
    const b = bagianSvg(readFileSync(p, 'utf8'));
    hasil[n] = g === 'duotone' ? [b.filter((x) => x.o < 1).map((x) => x.d).join(' '), b.filter((x) => x.o === 1).map((x) => x.d).join(' ')] : b.map((x) => x.d).join(' ');
  }
  const s = JSON.stringify(hasil); writeFileSync(join(SINI, `data/ikon/${g}.json`), s);
  console.log(g, Object.keys(hasil).length, 'ikon,', Math.round(s.length / 1024), 'KB');
}
if (hilang.length) { console.error('Ikon tidak ada:', hilang.join(', ')); process.exit(1); }
