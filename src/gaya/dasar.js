// Perilaku bawaan sebuah gaya; tiap gaya menimpa bagian yang khas.
import { kotak, bulat, ikon, garis, teks, pra, jalur } from '../inti/bentuk.js';
import { diAtas, uraiWarna } from '../inti/warna.js';

export const AKS = ['a1', 'a2', 'a3', 'a4', 'a5', 'a6'];
export const aks = (i, n = 5) => AKS[((i % n) + n) % n];

export const DASAR = {
  ikonGaya: 'duotone', gelap: false,
  // judul: huruf besar semua?, label kecil di atas judul?, ukuran dasar
  judul: { kapital: false, label: false, u: 52, b: 1, lh: 1.1, spasi: -.012, c: 'fg' },
  sudut: 24, sela: 28, padat: 30,
  // urutan tampilan yang dipakai bergiliran supaya slide tidak seragam
  variasi: { poin: ['kisi', 'sorot', 'baris'], langkah: ['alur', 'tangga', 'panah'], angka: ['kartu', 'cincin'] },
  bab: { isi: 'a1', j: null, d: null },
  latar: () => ({ isi: 'bg', bentuk: [] }),
  pahlawan: () => [],
  sampul: (k) => ({ x: k.m, y: k.H * .22, w: k.tegak ? k.W - 2 * k.m : k.W * .56, h: k.H * .56, rata: 'l', jangkar: 't', u: 96 }),
  kartu(k, x, y, w, h) { return [kotak(x, y, w, h, { r: k.g.sudut * k.s, isi: 'bg2' })]; },
  warnaKartu: () => ({ j: 'fg', d: 'fg2', a: null }),
  // wadah ikon: kotak membulat berwarna lembut
  wadah(k, nama, x, y, s, i) { const c = aks(i); return [kotak(x, y, s, s, { r: s * .3, isi: k.g.gelap ? c + '/18' : c + '+82' }), ikon(nama, x + s * .21, y + s * .21, s * .58, c)]; },
  nomor(k, n, x, y, s, i) { const c = aks(i); return [bulat(x, y, s, s, { isi: c, t: { alinea: [{ isi: String(n) }], u: s * .46, b: 1, f: 'j', c: diAtas(c, k.pal), sisip: 0 } })]; },
  sambung(k, x1, y1, x2, y2) { return [garis(x1, y1, x2, y2, { garis: 'fg2/45', tebal: 3 * k.s, putus: 'titik' })]; },
  angka: { f: 'j', c: (i) => aks(i), u: 92 },
  tabel: { kepala: 'a1', kepalaC: null, belang: 'fg/4', garis: 'fg/12', isi: 'bg2', r: 18 },
  grafik: { warna: AKS, kisi: 'fg/10', r: 6 },
  kutip(k, x, y, s) { return [teks(x, y, s * 1.4, s, '\u201C', { f: 'j', b: 1, u: s * 1.7, c: 'a1', lh: .9 })]; },
  gerak: { transisi: 'morph', bab: 'morph', judul: 'entrance_fade', butir: 'entrance_ascend', grafik: 'entrance_wipe', angka: 'entrance_zoom', kutip: 'entrance_fade' },
};
export const rakit = (g) => { const o = { ...DASAR, ...g }; for (const x of ['judul', 'variasi', 'bab', 'angka', 'tabel', 'grafik', 'gerak']) o[x] = { ...DASAR[x], ...(g[x] || {}) }; return o; };
export { kotak, bulat, ikon, garis, teks, pra, jalur, diAtas, uraiWarna };
