// Gaya 7-12: Foto, Data, Brutal, Memphis, Zine, Poster Lama
import { rakit, aks, kotak, bulat, ikon, garis, teks, pra, jalur, diAtas } from './dasar.js';
import { acak } from '../inti/bentuk.js';
import * as D from './alat.js';

const gunung = (k, x, y, w, h, benih, isi, n) => jalur(x, y, w, h, D.gunungD(w, h, benih, n), { isi });
const bukit = (k, x, y, w, h, benih, isi, n) => jalur(x, y, w, h, D.bukitD(w, h, benih, n), { isi });

export const foto = rakit({
  id: 'photo-editorial', utuh: 1, nama: { id: 'Foto', en: 'Photo' }, ket: { id: 'Senja, sinematik', en: 'Dusk, cinematic' }, huruf: { j: 'Bricolage Grotesque', i: 'DM Sans', m: 'DM Sans' }, gelap: true, ikonGaya: 'fill',
  palet: [
    { n: 'Senja', bg: '171428', bg2: '272240', fg: 'FFFFFF', fg2: 'D2CBE6', a1: 'FFB65C', a2: 'FF8A73', a3: 'B4A2FF', a4: '7FD3FF', a5: 'F9DD85', a6: 'E08CC0', x: ['1C2550', '5A3672', 'D9626A', 'FFC27A'] },
    { n: 'Fajar', bg: '0F1E2E', bg2: '1B3247', fg: 'FFFFFF', fg2: 'C6D9E8', a1: 'FFD08A', a2: 'FF9E8A', a3: '8FD0FF', a4: 'A5EBCF', a5: 'D9C2FF', a6: 'FFE29A', x: ['12304F', '2D6A8E', '8DB9C4', 'FFDDB0'] },
    { n: 'Malam', bg: '0B1020', bg2: '18213B', fg: 'FFFFFF', fg2: 'B9C6E3', a1: 'F7E3A1', a2: '8FB4FF', a3: 'C2A8FF', a4: '86E3E8', a5: 'FFB3B3', a6: 'A7F0BA', x: ['080D22', '14214A', '2B3F7A', '6277B8'] }],
  judul: { u: 56, spasi: -.02, lh: 1.08 }, sudut: 18, sela: 24, padat: 28, bawah: 1.34, alas: 96,
  latar(k, j) {
    const W = k.W, H = k.H, x = k.pal.x || [k.pal.bg, k.pal.bg2, k.pal.a2, k.pal.a1];
    if (j === 'isi') return { isi: 'bg', bentuk: [bukit(k, 0, H * .8, W, H * .2, 'isi1', 'bg2/55', 5), gunung(k, 0, H * .87, W, H * .13, 'isi2', 'bg2/80', 6)] };
    const langit = { g: [[0, x[0]], [42, x[1]], [78, x[2]], [100, x[3]]], sudut: 90 };
    return { isi: langit, bentuk: [] };
  },
  pahlawan(k, j, ke) {
    const W = k.W, H = k.H, R = Math.min(W, H), x = k.pal.x || [k.pal.bg, k.pal.bg2, k.pal.a2, k.pal.a1], m = k.maju, isi = j === 'isi';
    const kt = j === 'kutipan', sr = isi ? 23 * k.s : kt ? R * .085 : R * .15, sx = isi ? W * (.06 + .84 * m) : j === 'sampul' ? W * .76 : j === 'penutup' ? W * .72 : kt ? W * .9 : W * .8, sy = isi ? H * (.965 - .012 * Math.sin(m * Math.PI)) : j === 'sampul' ? H * (k.tegak ? .3 : .42) : j === 'penutup' ? H * .34 : kt ? H * .14 : H * .36;
    const t = [{ kunci: 'Sinar', bentuk: [bulat(sx - sr * 3.4, sy - sr * 3.4, sr * 6.8, sr * 6.8, { isi: { r: [[0, x[3] + '/' + (isi ? 34 : 75)], [70.7, x[3] + '/0']] } })] }, { kunci: 'Matahari', bentuk: [bulat(sx - sr, sy - sr, sr * 2, sr * 2, { isi: isi ? 'a1' : { g: [[0, 'FFF6DC'], [100, x[3]]], sudut: 90 } })] }];
    if (!isi) t.push({ kunci: 'Gunung jauh', alas: 1, bentuk: [bukit(k, 0, H * .52, W, H * .48, 'jauh' + j, x[1] + '/62', 5)] }, { kunci: 'Gunung tengah', alas: 1, bentuk: [gunung(k, 0, H * .64, W, H * .36, 'tengah' + j, x[0] + '/72', 6)] }, { kunci: 'Gunung dekat', alas: 1, bentuk: [bukit(k, 0, H * .78, W, H * .22, 'dekat' + j, 'bg', 4)] }, { kunci: 'Tirai', alas: 1, bentuk: [kotak(0, H * .3, W, H * .7, { isi: { g: [[0, 'bg/0'], [100, 'bg/78']], sudut: 90 } })] });
    return t;
  },
  sampul: (k) => ({ x: k.m, y: k.H * .3, w: k.W * (k.tegak ? .86 : .74), h: k.H * .7 - k.m, jangkar: 'b', u: 108, lh: 1, c: 'FFFFFF', cSub: 'FFFFFF/88', cMeta: 'a1' }),
  bagian: (k) => ({ c: 'FFFFFF', c2: 'FFFFFF/86', cN: 'a1', y: k.H * .22, h: k.H * .7 }), bab: { isi: 'bg' }, penutup: (k) => foto.sampul(k),
  kartu(k, x, y, w, h, i, o = {}) { if (o.utama) return [kotak(x, y, w, h, { r: 18 * k.s, isi: 'a1' })]; return [kotak(x, y, w, h, { r: 18 * k.s, isi: 'bg2/90', garis: 'fg/10', tebal: 1.4 * k.s })]; },
  warnaKartu: (k, i, o = {}) => o.utama ? { j: 'bg', d: 'bg', a: 'bg' } : { j: 'fg', d: 'fg2', a: o.banding ? aks(i) : null },
  wadah: (k, nama, x, y, s, i, wk) => wk?.a ? [ikon(nama, x, y, s * .92, wk.a)] : [bulat(x, y, s, s, { isi: aks(i) }), ikon(nama, x + s * .23, y + s * .23, s * .54, 'bg')],
  kutipan: (k) => ({ x: k.m, y: k.H * .12, w: k.W * (k.tegak ? .86 : .82), h: k.H * .76, c: 'FFFFFF', c2: 'a1' }), kutip: (k, x, y, s) => [teks(x, y, s * 1.4, s, '\u201C', { f: 'j', b: 1, u: s * 1.7, c: 'a1', lh: .9 })],
  bingkai: () => ({ garis: 'fg/22', tebal: 2 }), tabel: { kepala: 'a1', kepalaC: 'bg', belang: 'fg/5', garis: 'fg/12', isi: 'bg2' }, grafik: { kisi: 'fg/14' },
  gerak: { transisi: 'morph', butir: 'entrance_fade', judul: 'entrance_fade' },
});

export const data = rakit({
  id: 'data-journalism', utuh: 1, nama: { id: 'Data', en: 'Data' }, ket: { id: 'Fakta, angka', en: 'Facts, figures' }, huruf: { j: 'Newsreader', i: 'Inter', m: 'Inter' }, ikonGaya: 'bold',
  palet: [
    { n: 'Berita', bg: 'FFFFFF', bg2: 'F1F5F9', fg: '0C1A27', fg2: '51626F', a1: 'D7301F', a2: '15527F', a3: '3E8FC4', a4: 'E39B1C', a5: '4A8A63', a6: '93A3B0' },
    { n: 'Bursa', bg: '10161D', bg2: '1C2630', fg: 'F6F8FA', fg2: 'AEBBC7', a1: 'FF9F1C', a2: '3EC1D3', a3: '8AB4F8', a4: 'F25F5C', a5: '6FCF97', a6: '7F8E9B' },
    { n: 'Zaitun', bg: 'FFFFFF', bg2: 'F2F5EE', fg: '1A2016', fg2: '5B6653', a1: '4B7A1E', a2: '1D4F5C', a3: 'C26A1B', a4: 'A93E5A', a5: '6C5BA5', a6: '9BA590' }],
  judul: { u: 58, b: 1, spasi: -.02, lh: 1.04, label: (k) => (k.bagian || k.judulDeck || '').toUpperCase().slice(0, 46), labelF: 'i', labelSpasi: .1, jarak: 34, hias: (k, t) => [] }, sudut: 0, sela: 24, padat: 26, ruangSudut: 80,
  latar: (k, j) => ({ isi: j === 'bab' ? 'bg2' : 'bg', bentuk: j === 'isi' ? [garis(k.m, k.H - k.m * .82, k.W - k.m, k.H - k.m * .82, { garis: 'fg/22', tebal: 1.4 * k.s })] : [] }), bawah: 1.12,
  pahlawan(k, j) {
    const s = k.s, W = k.W, H = k.H, tag = (x, y, w, h) => ({ kunci: 'Penanda', kel: 'tanda', bentuk: [kotak(x, y, w, h, { isi: 'a1' })] }), v = [.2, .34, .28, .5, .44, .66, .58, .82, .96];
    const lin = (x, y, w, h, op) => { const p = v.map((q, i) => [w * i / 8, h * (1 - q)]), d = p.map((a, i) => (i ? 'L' : 'M') + a[0].toFixed(1) + ' ' + a[1].toFixed(1)).join(''); return [{ kunci: 'Area', bentuk: [jalur(x, y, w, h, d + `L${w} ${h}L0 ${h}Z`, { isi: { g: [[0, `a2/${op}`], [100, 'a2/2']], sudut: 90 } })] }, { kunci: 'Garis tren', bentuk: [jalur(x, y, w, h, d, { garis: 'a2', tebal: 6 * s })] }, { kunci: 'Titik akhir', bentuk: [bulat(x + w - 14 * s, y + h * .04 - 14 * s, 28 * s, 28 * s, { isi: 'a1', garis: 'bg', tebal: 5 * s })] }]; };
    const kol = (x, y, w, h) => [.35, .5, .42, .68, .6, .85, 1].map((q, i) => ({ kunci: 'Batang ' + (i + 1), bentuk: [kotak(x + w / 7 * i, y + h * (1 - q), w / 7 * .7, h * q, { isi: i === 6 ? 'a1' : 'a2/' + (24 + i * 8) })] }));
    if (j === 'sampul') return [tag(k.m, k.m * .9, 74 * s, 26 * s), ...(k.tegak ? lin(k.m, H * .1 + 40 * s, W - 2 * k.m, H * .26, 30) : lin(W * .56, H * .3, W * .44 - k.m, H * .6, 34))]; if (j === 'bab') return [tag(k.m, k.m * .9, 74 * s, 26 * s), ...(k.tegak ? kol(k.m, H * .68, W - 2 * k.m, H * .26) : kol(W * .62, H * .22, W * .38 - k.m, H * .62))];
    if (j === 'penutup') return [tag(k.m, k.m * .9, 74 * s, 26 * s), ...(k.tegak ? lin(k.m, H * .62, W - 2 * k.m, H * .3, 34) : lin(W * .6, H * .4, W * .4 - k.m, H * .5, 34))]; return [tag(W - k.m - 54 * s, k.m * .82, 54 * s, 18 * s)];
  },
  sampul: (k) => k.tegak ? { x: k.m, y: k.H * .42, w: k.W - 2 * k.m, h: k.H * .48, u: 110, lh: 1, spasi: -.03 } : { x: k.m, y: k.H * .16, w: k.W * .5, h: k.H * .74, jangkar: 't', u: 108, lh: .98, spasi: -.03 },
  bagian: (k) => ({ c: 'fg', c2: 'fg2', cN: 'a1', w: k.W * (k.tegak ? .84 : .5), y: k.tegak ? 0 : undefined, h: k.tegak ? k.H * .64 : undefined }), bab: { isi: 'bg2' },
  kartu(k, x, y, w, h, i, o = {}) { if (o.utama) return [kotak(x, y, w, h, { isi: 'fg' })]; if (o.baris) return [i % 2 ? null : kotak(x, y, w, h, { isi: 'bg2' })]; return [kotak(x, y, w, h, { isi: 'bg2' })]; }, selaBaris: 4,
  warnaKartu: (k, i, o = {}) => o.utama ? { j: 'bg', d: 'bg', a: k.pal.bg === 'FFFFFF' ? 'a4+20' : 'a1-30' } : { j: 'fg', d: 'fg2', a: o.banding ? aks(i, 2) : null },
  wadah: (k, nama, x, y, s, i, wk) => [ikon(nama, x - s * .06, y, s * .94, wk?.a || aks(i))],
  nomor: (k, n, x, y, s, i) => [teks(x, y, s * 1.5, s, String(n), { f: 'j', b: 1, u: s * 1.12, c: i ? 'a2' : 'a1', lh: 1, jangkar: 't' })],
  sambung: (k, x1, y1, x2, y2) => [garis(x1, y1, x2, y2, { garis: 'fg2/50', tebal: 2 * k.s, ujung: 1 })], angka: { c: (i) => (i ? 'a2' : 'a1'), u: 118 }, tabel: { kepala: 'fg', kepalaC: 'bg', belang: 'bg2', garis: 'fg/12', isi: 'bg' }, linimasaC: (k, i) => (i ? 'a2' : 'a1'),
  kutipan: (k) => ({ x: k.m, y: k.H * .14, w: k.W * (k.tegak ? .86 : .8), h: k.H * .74, b: 0 }), grafik: { r: 0 },
  halaman: (k) => ({ x: k.W - k.m - 90 * k.s, y: k.H - k.m * .74, w: 90 * k.s, h: 28 * k.s, rata: 'r', c: 'fg2', u: 19 * k.s }),
  gerak: { transisi: 'morph', butir: 'entrance_wipe', butirO: { direction: 'down' }, judul: 'entrance_fade' },
});

const bayangKeras = (k, x, y, w, h, z, c = 'fg', r = 0) => kotak(x + z, y + z, w, h, { isi: c, r });
export const brutal = rakit({
  id: 'brutalist', nama: { id: 'Brutal', en: 'Brutalist' }, ket: { id: 'Lantang, tebal', en: 'Loud, heavy' }, huruf: { j: 'Archivo Black', i: 'Archivo', m: 'Space Mono' }, ikonGaya: 'fill',
  palet: [
    { n: 'Oranye', bg: 'FFFFFF', bg2: 'F0F0EC', fg: '0B0B0B', fg2: '4B4B48', a1: 'FF4A1C', a2: 'FFE14A', a3: '6C8CFF', a4: '4BD88A', a5: 'FF9EDB', a6: 'BDBDB5' },
    { n: 'Kuning', bg: 'FFE44D', bg2: 'FFFFFF', fg: '0B0B0B', fg2: '4A4212', a1: 'FF4D6D', a2: 'FFFFFF', a3: '5CC8FF', a4: '7BE495', a5: 'C79BFF', a6: 'FFB347' },
    { n: 'Hijau', bg: 'F2FFE9', bg2: 'FFFFFF', fg: '0A1A06', fg2: '445240', a1: '2FD04F', a2: 'FFE14A', a3: 'FF7AC6', a4: '6EC5FF', a5: 'FFA24C', a6: 'B7C7AE' }],
  judul: { u: 54, b: 0, kapital: true, spasi: -.02, lh: 1.02, jarak: 34 }, sudut: 0, sela: 32, padat: 26, ruangSudut: 120, bawah: 1.05,
  latar(k, j) { const s = k.s, m = 22 * s; return { isi: j === 'bab' ? 'a1' : 'bg', bentuk: j === 'isi' ? [] : [kotak(m, m, k.W - 2 * m, k.H - 2 * m, { garis: 'fg', tebal: 7 * s, siku: 1 })] }; },
  pahlawan(k, j) {
    const s = k.s, W = k.W, H = k.H, o = (x, y, w, h, z, put = 0) => [{ kunci: 'Blok hitam', bentuk: [kotak(x + z, y + z, w, h, { isi: 'fg', putar: put })] }, { kunci: 'Blok warna', bentuk: [kotak(x, y, w, h, { isi: j === 'bab' ? 'a2' : 'a1', garis: 'fg', tebal: (j === 'isi' ? 4 : 7) * s, siku: 1, putar: put })] }], t = (x, y, w, h) => ({ kunci: 'Raster', kel: 'raster', bentuk: [jalur(x, y, w, h, D.titikD(w, h, 20 * s, 8.5 * s, (u, v) => .25 + .75 * v), { isi: 'fg' })] });
    if (j === 'sampul') return k.tegak ? [...o(W * .54, H * .07, W * .34, W * .34, 18 * s, -5), t(k.m, H * .08, W * .3, H * .13)] : [...o(W * .7, H * .15, H * .4, H * .4, 20 * s, 6), t(W * .7, H * .67, W * .21, H * .22)];
    if (j === 'bab') return k.tegak ? o(W * .5, H * .66, W * .4, W * .4, 20 * s, 8) : o(W * .7, H * .27, H * .44, H * .44, 22 * s, 9); if (j === 'penutup') return k.tegak ? [...o(W * .1, H * .66, W * .36, W * .36, 18 * s, -8), t(W * .56, H * .7, W * .3, H * .14)] : [...o(W * .72, H * .42, H * .4, H * .4, 20 * s, -7), t(W * .7, H * .12, W * .2, H * .2)]; return o(W - k.m - 44 * s, k.m * .8, 40 * s, 40 * s, 8 * s, 8);
  },
  sampul: (k) => k.tegak ? { x: k.m, y: k.H * .33, w: k.W - 2 * k.m, h: k.H * .58, u: 104, lh: .96, spasi: -.03, b: 0 } : { x: k.m, y: k.H * .1, w: k.W * .6, h: k.H * .8, jangkar: 't', u: 100, lh: .96, spasi: -.03, b: 0, fMeta: 'i', meta: (x, y, isi, u) => brutal.label(k, x, y, isi, u) },
  label: (k, x, y, isi, u) => { const w = Math.min(k.W * .56, isi.length * u * .6 + 40 * k.s); return kotak(x, y, w, u * 1.75, { isi: 'a2', garis: 'fg', tebal: 4 * k.s, siku: 1, t: { alinea: [{ isi, edit: 'meta' }], u: u * .92, b: 1, f: 'i', c: 'fg', sisip: 4 * k.s, rata: 'c' } }); },
  bagian: (k) => ({ c: 'fg', c2: 'fg', cN: 'fg', w: k.W * (k.tegak ? .84 : .57) }), bab: { isi: 'a1' },
  kartu(k, x, y, w, h, i, o = {}) { const s = k.s, z = o.baris ? 7 * s : 10 * s; return [bayangKeras(k, x, y, w - z * .4, h - z * .4, z), kotak(x, y, w - z * .4, h - z * .4, { isi: o.utama ? 'a1' : o.banding ? (i ? 'a3' : 'a2') : o.angka ? ['a2', 'bg2', 'a3', 'a5'][i % 4] : 'bg2', garis: 'fg', tebal: 5 * s, siku: 1 })]; },
  warnaKartu: (k, i, o = {}) => ({ j: 'fg', d: o.utama || o.banding || o.angka ? 'fg' : 'fg2', a: o.utama || o.banding ? 'fg' : null }),
  wadah: (k, nama, x, y, s, i, wk) => [kotak(x, y, s, s, { isi: wk?.a ? 'bg2' : ['a1', 'a2', 'a3', 'a4', 'a5'][i % 5], garis: 'fg', tebal: 4 * k.s, siku: 1 }), ikon(nama, x + s * .18, y + s * .18, s * .64, 'fg')],
  nomor: (k, n, x, y, s, i) => [kotak(x + 6 * k.s, y + 6 * k.s, s, s, { isi: 'fg' }), kotak(x, y, s, s, { isi: ['a1', 'a2', 'a3', 'a4', 'a5'][i % 5], garis: 'fg', tebal: 4.5 * k.s, siku: 1, t: { alinea: [{ isi: String(n) }], u: s * .54, b: 0, f: 'j', c: 'fg', sisip: 0 } })],
  sambung: (k, x1, y1, x2, y2) => [garis(x1, y1, x2, y2, { garis: 'fg', tebal: 5 * k.s, ujung: 1 })], angka: { c: () => 'fg', u: 104 }, tabel: { kepala: 'fg', kepalaC: 'bg2', belang: 'a2/45', garis: 'fg', isi: 'bg2' }, linimasaC: () => 'fg',
  panah: (k, i) => ({ isi: ['a2', 'a1', 'a3', 'a4', 'a5'][i % 5], garis: 'fg', tebal: 4.5 * k.s, siku: 1 }), panahC: () => 'fg', lapis: (k, i) => ({ isi: ['a1', 'a2', 'a3', 'a4', 'a5', 'a6'][i % 6], garis: 'fg', tebal: 4.5 * k.s, siku: 1 }),
  lawan: (k, x, y, d) => [kotak(x, y, d, d, { isi: 'fg', putar: -8, t: { alinea: [{ isi: 'VS' }], u: d * .36, b: 0, f: 'j', c: 'bg2', sisip: 0 } })], bingkai: (k) => ({ garis: 'fg', tebal: 6 * k.s }),
  kutipan: (k) => ({ x: k.m * 1.2, y: k.H * .14, w: k.W - 2.4 * k.m, h: k.H * .72, b: 0 }), grafik: { r: 0, kisi: 'fg/16' },
  gerak: { transisi: 'push', butir: 'entrance_zoom', judul: 'entrance_wipe', judulO: { direction: 'left' }, bab: 'cover' },
});

const lekuk = (w, h, n) => { let d = `M0 ${h / 2}`; for (let i = 0; i < n; i++) { const L = w / n; d += `C${L * (i + .3)} ${i % 2 ? h : 0} ${L * (i + .7)} ${i % 2 ? h : 0} ${L * (i + 1)} ${h / 2}`; } return d; };
export const memphis = rakit({
  id: 'memphis', nama: { id: 'Memphis', en: 'Memphis' }, ket: { id: 'Ceria, penuh warna', en: 'Playful, colourful' }, huruf: { j: 'Poppins', i: 'Poppins', m: 'Poppins' }, ikonGaya: 'fill',
  palet: [
    { n: 'Permen', bg: 'FFFFFF', bg2: 'FFFFFF', fg: '1C1A3A', fg2: '56537A', a1: 'FF7AB6', a2: 'FFD84D', a3: '4CD7C6', a4: '9C84FF', a5: 'FF9F5A', a6: '69A9FF' },
    { n: 'Tropis', bg: 'FFFBEF', bg2: 'FFFFFF', fg: '10312B', fg2: '4B6A64', a1: 'FF8A5C', a2: 'FFD23F', a3: '3DCFA4', a4: '54B6FF', a5: 'FF7D9C', a6: 'B9E35A' },
    { n: 'Pop', bg: 'F1EDFF', bg2: 'FFFFFF', fg: '1E1246', fg2: '5C4F8C', a1: 'B79BFF', a2: 'FFE45E', a3: 'FF86C8', a4: '62D9F5', a5: 'FFAA6B', a6: '7BE3A0' }],
  judul: { u: 52, spasi: -.02, lh: 1.14, jarak: 32 }, sudut: 20, sela: 30, padat: 26, ruangSudut: 150,
  latar: (k, j) => ({ isi: j === 'bab' ? 'a2' : 'bg', bentuk: [] }), bab: { isi: 'a2' },
  pahlawan(k, j, ke) {
    const s = k.s, W = k.W, H = k.H, R = Math.min(W, H), t = 5.5 * s, L = (x, y, d, c = 'a4') => ({ kunci: 'Lingkaran', bentuk: [bulat(x, y, d, d, { isi: c, garis: 'fg', tebal: t })] }), S = (x, y, d, p, c = 'a1') => ({ kunci: 'Persegi', bentuk: [kotak(x, y, d, d, { isi: c, garis: 'fg', tebal: t, putar: p })] }), G = (x, y, d, p = 0, c = 'a3') => ({ kunci: 'Segitiga', bentuk: [pra('triangle', x, y, d, d * .88, { isi: c, garis: 'fg', tebal: t, putar: p })] }), Z = (x, y, w, p = 0) => ({ kunci: 'Lekuk', bentuk: [jalur(x, y, w, w * .2, lekuk(w, w * .2, 4), { garis: 'fg', tebal: t * 1.15, putar: p })] }), T = (x, y, w, h) => ({ kunci: 'Titik', bentuk: [jalur(x, y, w, h, D.titikD(w, h, 26 * s, 5.5 * s, () => 1), { isi: 'a5' })] });
    if (j === 'sampul') return k.tegak ? [L(W * .5, H * .04, W * .42), S(W * .12, H * .1, W * .22, 14), G(W * .34, H * .22, W * .26, -10), Z(W * .1, H * .27, W * .22), T(W * .74, H * .28, W * .18, H * .06)] : [L(W * .68, H * .14, R * .5), S(W * .87, H * .06, R * .23, 14), G(W * .82, H * .58, R * .34, 8), Z(W * .63, H * .82, R * .28, -6), T(W * .6, H * .08, R * .2, R * .17)];
    if (j === 'bab') return k.tegak ? [L(W * .5, H * .66, W * .56), S(W * .08, H * .78, W * .28, -12), G(W * .74, H * .05, W * .2, 20), Z(W * .62, H * .6, W * .26), T(W * .1, H * .66, W * .24, H * .07)] : [L(W * .72, H * .36, R * .72), S(W * .66, H * .1, R * .26, -12), G(W * .9, H * .1, R * .2, 20), Z(W * .56, H * .84, R * .3), T(W * .82, H * .02, R * .18, R * .16)];
    if (j === 'penutup') return k.tegak ? [L(W * .06, H * .7, W * .44), S(W * .6, H * .76, W * .28, 20), G(W * .5, H * .64, W * .22, -14), Z(W * .6, H * .7, W * .24), T(W * .74, H * .92, W * .2, H * .05)] : [L(W * .74, H * .44, R * .58), S(W * .68, H * .14, R * .24, -18), G(W * .88, H * .16, R * .22, 30), Z(W * .62, H * .84, R * .24), T(W * .8, H * .04, R * .18, R * .1)];
    const x = W - k.m, y = k.m * .8, g = ke % 2; return [L(x - (g ? 46 : 122) * s, y + (g ? 0 : 6) * s, 40 * s), S(x - (g ? 124 : 82) * s, y + (g ? 8 : 26) * s, 30 * s, g ? -14 : 14), G(x - (g ? 88 : 40) * s, y + (g ? 30 : 0) * s, 36 * s, g ? 20 : -8), Z(k.m * .2 - 60 * s, H - 30 * s, 110 * s, g ? 12 : -12), T(W - 70 * s, H * .5, 60 * s, 90 * s)].slice(0, 4);
  },
  sampul: (k) => k.tegak ? { x: k.m, y: k.H * .4, w: k.W - 2 * k.m, h: k.H * .5, u: 96, lh: 1.08 } : { x: k.m, y: k.H * .1, w: k.W * .56, h: k.H * .8, jangkar: 't', u: 92, lh: 1.08 },
  bagian: (k) => ({ c: 'fg', c2: 'fg', cN: 'fg', w: k.W * (k.tegak ? .84 : .55) }),
  kartu(k, x, y, w, h, i, o = {}) { const s = k.s, z = 9 * s, c = aks(i), r = Math.min(20 * s, h * .25); return [kotak(x + z, y + z, w - z, h - z, { r, isi: o.utama ? 'fg' : c }), kotak(x, y, w - z, h - z, { r, isi: o.utama ? 'a2' : 'bg2', garis: 'fg', tebal: 4.5 * s })]; },
  warnaKartu: (k, i, o = {}) => ({ j: 'fg', d: o.utama ? 'fg' : 'fg2', a: o.utama || o.banding ? 'fg' : null }),
  wadah: (k, nama, x, y, s, i, wk) => { const c = wk?.a ? 'bg2' : aks(i), o = { isi: c, garis: 'fg', tebal: 4 * k.s }; return [i % 3 === 1 ? kotak(x, y, s, s, { r: s * .2, ...o }) : bulat(x, y, s, s, o), ikon(nama, x + s * .22, y + s * .22, s * .56, 'fg')]; },
  nomor: (k, n, x, y, s, i) => [bulat(x, y, s, s, { isi: aks(i), garis: 'fg', tebal: 4.5 * k.s, t: { alinea: [{ isi: String(n) }], u: s * .46, b: 1, f: 'j', c: 'fg', sisip: 0 } })],
  sambung: (k, x1, y1, x2, y2) => [jalur(x1, y1 - 9 * k.s, Math.max(20, x2 - x1), 18 * k.s, x2 - x1 > 20 ? lekuk(x2 - x1, 18 * k.s, 5) : `M0 0L0 ${Math.abs(y2 - y1)}`, { garis: 'fg', tebal: 4 * k.s, ...(x2 - x1 > 20 ? {} : { h: Math.abs(y2 - y1), y: y1, vh: Math.abs(y2 - y1) }) })],
  angka: { c: () => 'fg', u: 100 }, tabel: { kepala: 'a2', kepalaC: 'fg', belang: 'a3/22', garis: 'fg/25', isi: 'bg2' }, linimasaC: () => 'fg',
  panah: (k, i) => ({ isi: aks(i), garis: 'fg', tebal: 4.5 * k.s }), panahC: () => 'fg', lapis: (k, i) => ({ isi: aks(i, 6), garis: 'fg', tebal: 4.5 * k.s }), bingkai: (k) => ({ garis: 'fg', tebal: 5 * k.s }),
  gerak: { transisi: 'morph', butir: 'entrance_bounce', judul: 'entrance_zoom', cepat: 1 },
});

export const zine = rakit({
  id: 'zine', nama: { id: 'Zine', en: 'Zine' }, ket: { id: 'Cetak dua warna', en: 'Two-ink print' }, huruf: { j: 'Archivo Black', i: 'Space Mono', m: 'Space Mono' }, ikonGaya: 'fill',
  palet: [
    { n: 'Riso', bg: 'FBF9F4', bg2: 'FFFFFF', fg: '1F2C8F', fg2: '3E49A3', a1: 'FF5C9D', a2: '3D5BFF', a3: '8A4DFF', a4: 'FFB01F', a5: '00A894', a6: 'FF7F50' },
    { n: 'Hutan', bg: 'F6FAF3', bg2: 'FFFFFF', fg: '0E4A3B', fg2: '2F6B5C', a1: 'FF7A3D', a2: '118A6B', a3: '2E6FD8', a4: 'F2B705', a5: 'D9407A', a6: '6AA84F' },
    { n: 'Malam', bg: '16143A', bg2: '231F54', fg: 'FFF6FB', fg2: 'C9C2F2', a1: 'FF6FAE', a2: '7F95FF', a3: 'C08BFF', a4: 'FFD05C', a5: '55E0C8', a6: 'FF9C7A' }],
  judul: { u: 54, b: 0, kapital: true, spasi: -.015, lh: 1.04, jarak: 34, geser: (k, z = 1) => [{ x: 4.5 * k.s * z, y: 4.5 * k.s * z, c: 'a1' }] }, sudut: 0, sela: 32, padat: 26, ruangSudut: 160,
  latar: (k, j) => ({ isi: j === 'bab' ? 'a1' : 'bg', bentuk: [] }), bab: { isi: 'a1' },
  pahlawan(k, j, ke) {
    const s = k.s, W = k.W, H = k.H, R = Math.min(W, H), o = (x, y, d) => [{ kunci: 'Raster merah', bentuk: [jalur(x, y, d, d, D.titikD(d, d, d / 17, d / 34 * 1.12, (u, v) => { const q = Math.hypot(u - .5, v - .5) * 2; return q > .98 ? 0 : .42 + .58 * v; }), { isi: j === 'bab' ? 'bg2' : 'a1' })] }, { kunci: 'Lingkar biru', bentuk: [bulat(x + d * .07, y + d * .05, d, d, { garis: j === 'bab' ? 'fg' : 'a2', tebal: Math.max(3, d / 70) })] }];
    const pita = (x, y, w, h, p) => ({ kunci: 'Pita', bentuk: [kotak(x, y, w, h, { isi: 'a4/85', putar: p })] });
    if (j === 'sampul') return k.tegak ? [...o(W * .4, H * .05, W * .54), pita(k.m, H * .3, W * .34, 46 * s, -4)] : [...o(W * .6, H * .13, R * .74), pita(W * .54, H * .74, W * .26, 52 * s, -6)]; if (j === 'bab') return k.tegak ? [...o(W * .3, H * .62, W * .66), pita(W * .08, H * .9, W * .36, 48 * s, -5)] : [...o(W * .62, H * .1, R * .84), pita(W * .6, H * .8, W * .3, 52 * s, 5)];
    if (j === 'penutup') return k.tegak ? [...o(W * .06, H * .62, W * .56), pita(W * .5, H * .86, W * .4, 48 * s, 5)] : [...o(W * .64, H * .3, R * .66), pita(W * .68, H * .17, W * .26, 52 * s, 7)]; return [...o(W - k.m - 74 * s, k.m * .62, 70 * s), pita(W - k.m - 128 * s, k.m * .62 + 48 * s, 84 * s, 20 * s, -8)];
  },
  sampul: (k) => ({ ...(k.tegak ? { x: k.m, y: k.H * .4, w: k.W - 2 * k.m, h: k.H * .5, u: 112 } : { x: k.m, y: k.H * .1, w: k.W * .56, h: k.H * .8, jangkar: 't', u: 106 }), lh: .98, b: 0, geser: [{ x: 8 * k.s, y: 8 * k.s, c: 'a1' }] }),
  bagian: (k) => ({ c: 'fg', c2: 'fg', cN: 'bg2', w: k.W * (k.tegak ? .84 : .52) }),
  kartu(k, x, y, w, h, i, o = {}) { const s = k.s, z = 8 * s; return [kotak(x + z, y + z, w - z, h - z, { isi: o.utama ? 'a2' : aks(i % 2 ? 1 : 0) + '/28' }), kotak(x, y, w - z, h - z, { isi: o.utama ? 'a1' : 'bg2/80', garis: 'fg', tebal: 2.6 * s, siku: 1 })]; },
  warnaKartu: (k, i, o = {}) => ({ j: 'fg', d: o.utama ? 'fg' : 'fg2', a: o.utama ? 'fg' : o.banding ? (i ? 'a2' : 'fg') : null }),
  wadah: (k, nama, x, y, s, i, wk) => [ikon(nama, x + 4 * k.s, y + 4 * k.s, s, wk?.a ? 'bg2' : 'a1'), ikon(nama, x, y, s, wk?.a || 'a2')],
  nomor: (k, n, x, y, s, i) => [bulat(x + 5 * k.s, y + 5 * k.s, s, s, { isi: 'a1' }), bulat(x, y, s, s, { garis: 'a2', tebal: 3.5 * k.s }), teks(x, y, s, s, String(n), { u: s * .52, f: 'j', c: 'fg', rata: 'c', jangkar: 't', lh: 1 })],
  sambung: (k, x1, y1, x2, y2) => [garis(x1, y1, x2, y2, { garis: 'fg', tebal: 3 * k.s, putus: 'garis' })], angka: { c: (i) => (i % 2 ? 'a2' : 'a1'), u: 112 }, tabel: { kepala: 'a2', kepalaC: 'bg2', belang: 'a1/14', garis: 'fg/30', isi: 'bg2' }, linimasaC: () => 'a2', bingkai: (k) => ({ garis: 'fg', tebal: 3 * k.s }), grafik: { r: 0 },
  kutipan: (k) => ({ x: k.m * 1.1, y: k.H * .14, w: k.W * (k.tegak ? .84 : .82), h: k.H * .74, b: 0 }),
  gerak: { transisi: 'random_bars', butir: 'entrance_fade', judul: 'entrance_wipe', judulO: { direction: 'left' } },
});

export const poster = rakit({
  id: 'vintage-poster', utuh: 1, babPenuh: 1, nama: { id: 'Poster Lama', en: 'Vintage Poster' }, ket: { id: 'Hangat, klasik', en: 'Warm, classic' }, huruf: { j: 'Bevan', i: 'Crimson Pro', m: 'Crimson Pro' }, ikonGaya: 'fill',
  palet: [
    { n: 'Mentari', bg: 'F6E3BD', bg2: 'FDF3DC', fg: '4A1F10', fg2: '7A4730', a1: 'CF5320', a2: '1E6456', a3: 'A63A1C', a4: 'C98A12', a5: '2C5468', a6: '8D6B3E' },
    { n: 'Pantai', bg: 'D9ECE6', bg2: 'F5FBF8', fg: '123B45', fg2: '3C6570', a1: 'E0633A', a2: '1D7A83', a3: '2D4F8A', a4: 'D39A1A', a5: '7A4A78', a6: '6E8F7C' },
    { n: 'Kemah', bg: 'E7E6CF', bg2: 'F8F7EA', fg: '23331F', fg2: '51614A', a1: 'B9511E', a2: '3F6B35', a3: '2A5A66', a4: 'BF8E18', a5: '7B3F2A', a6: '86895E' }],
  judul: { u: 50, b: 0, spasi: 0, lh: 1.16, jarak: 32 }, sudut: 12, sela: 26, padat: 26, atas: 62, bawah: 1.12, ruangSudut: 120,
  latar(k, j) {
    const s = k.s, W = k.W, H = k.H, m = 24 * s, b = [kotak(m, m, W - 2 * m, H - 2 * m, { garis: 'fg', tebal: 4 * s }), kotak(m + 10 * s, m + 10 * s, W - 2 * m - 20 * s, H - 2 * m - 20 * s, { garis: 'fg', tebal: 1.6 * s })];
    if (j === 'isi') return { isi: 'bg', bentuk: b }; const cx = W * (j === 'sampul' ? (k.tegak ? .5 : .74) : j === 'bab' ? .5 : (k.tegak ? .5 : .3)), cy = H * (j === 'sampul' ? (k.tegak ? .34 : .5) : .5);
    return { isi: j === 'bab' ? 'a1' : 'bg', bentuk: [jalur(0, 0, W, H, D.sinarD(cx, cy, Math.hypot(W, H), 18), { isi: j === 'bab' ? 'a4/34' : 'a4/26' }), ...(j === 'bab' ? [kotak(m, m, W - 2 * m, H - 2 * m, { garis: 'bg', tebal: 4 * s })] : j === 'kutipan' ? b : [])] };
  }, bab: { isi: 'a1' },
  pahlawan(k, j) {
    const s = k.s, W = k.W, H = k.H, R = Math.min(W, H), m = 24 * s, mt = (x, y, r) => ({ kunci: 'Matahari', bentuk: [bulat(x - r, y - r, 2 * r, 2 * r, { isi: j === 'bab' ? 'a3' : 'a1' })] }), bk = [kotak(m, m, W - 2 * m, H - 2 * m, { garis: 'fg', tebal: 5 * s })];
    const alam = (y0) => [{ kunci: 'Gunung', alas: 1, bentuk: [gunung(k, 0, H * y0, W, H * (1 - y0), 'poster', 'a2', 4)] }, { kunci: 'Bukit', alas: 1, bentuk: [bukit(k, 0, H * (y0 + .13), W, H * (.87 - y0), 'poster2', 'a5', 4)] }, { kunci: 'Tanah', alas: 1, bentuk: [bukit(k, 0, H * (y0 + .23), W, H * (.77 - y0), 'poster3', 'a3', 3)] }];
    if (k.persegi && j !== 'bab' && j !== 'kutipan') return [mt(W * .5, H * .8, W * .2), ...alam(.74), { kunci: 'Bingkai', alas: 1, bentuk: bk }];
    if (j === 'sampul') return k.tegak ? [mt(W * .5, H * .66, W * .3), ...alam(.68), { kunci: 'Bingkai', alas: 1, bentuk: bk }] : [mt(W * .74, H * .5, R * .29), ...alam(.6), { kunci: 'Bingkai', alas: 1, bentuk: bk }]; if (j === 'penutup') return k.tegak ? [mt(W * .5, H * .7, W * .24), ...alam(.72), { kunci: 'Bingkai', alas: 1, bentuk: bk }] : [mt(W * .74, H * .46, R * .2), ...alam(.66), { kunci: 'Bingkai', alas: 1, bentuk: bk }];
    if (j === 'bab') return [{ ...mt(W * .5, H * .5, R * .455), alas: 1 }]; if (j === 'kutipan') return [mt(W * .5, H * (k.tegak ? .72 : .84), R * .1)]; return [mt(W - k.m - 26 * s, 62 * s + 30 * s, 27 * s), { kunci: 'Sinar kecil', bentuk: [jalur(W - k.m - 72 * s, 62 * s - 16 * s, 92 * s, 92 * s, D.sinarD(46, 46, 46, 14, .42), { vw: 92, vh: 92, isi: 'a4/60' })] }].reverse();
  },
  sampul: (k) => k.tegak ? { x: k.m * 1.4, y: k.H * .08, w: k.W - 2.8 * k.m, h: k.H * .4, jangkar: 'a', u: 96, lh: 1.12, b: 0, rata: 'c' } : { x: k.m * 1.1, y: k.H * .09, w: k.W * .56, h: k.H * .56, jangkar: 'a', u: 88, lh: 1.12, b: 0 },
  penutup: (k) => ({ ...poster.sampul(k), h: k.H * (k.tegak ? .4 : .58), ...(k.tegak ? {} : { y: k.H * .1 }) }),
  bagian: (k) => { const w = k.tegak ? k.W * .66 : Math.min(k.W * .52, k.H * .76); return { c: 'bg2', c2: 'bg2', cN: 'a4+35', x: (k.W - w) / 2, w, rata: 'c', uN: 104 }; }, // selalu di dalam lingkaran matahari
  kartu(k, x, y, w, h, i, o = {}) { const s = k.s; if (o.utama) return [kotak(x, y, w, h, { r: 12 * s, isi: 'a2' }), kotak(x + 9 * s, y + 9 * s, w - 18 * s, h - 18 * s, { r: 7 * s, garis: 'bg/60', tebal: 1.8 * s })]; return [kotak(x, y, w, h, { r: 12 * s, isi: 'bg2', garis: 'fg', tebal: 3 * s })]; },
  warnaKartu: (k, i, o = {}) => o.utama ? { j: 'bg2', d: 'bg2', a: 'bg' } : { j: 'fg', d: 'fg2', a: o.banding ? (i ? 'a2' : 'a1') : null },
  wadah: (k, nama, x, y, s, i, wk) => wk?.a ? [ikon(nama, x, y, s * .94, wk.a)] : [bulat(x, y, s, s, { isi: aks(i) }), bulat(x + s * .07, y + s * .07, s * .86, s * .86, { garis: 'bg2/80', tebal: 2 * k.s }), ikon(nama, x + s * .25, y + s * .25, s * .5, 'bg2')],
  nomor: (k, n, x, y, s, i) => [jalur(x - s * .06, y - s * .06, s * 1.12, s * 1.12, D.bintangD(100, 16, .86), { vw: 100, vh: 100, isi: aks(i) }), teks(x, y, s, s, String(n), { f: 'j', u: s * .42, c: 'bg2', rata: 'c', jangkar: 't', lh: 1.1 })],
  sambung: (k, x1, y1, x2, y2) => [garis(x1, y1, x2, y2, { garis: 'fg', tebal: 3 * k.s, putus: 'titik', ujung: 0 })], angka: { u: 84 }, tabel: { kepala: 'a2', kepalaC: 'bg2', belang: 'a4/14', garis: 'fg/25', isi: 'bg2' },
  halaman: (k) => ({ x: k.W / 2 - 60 * k.s, y: k.H - 62 * k.s, w: 120 * k.s, h: 28 * k.s, rata: 'c', c: 'fg2', u: 21 * k.s }), bingkai: (k) => ({ garis: 'fg', tebal: 4 * k.s }), grafik: { kisi: 'fg/16' },
  kutipan: (k) => ({ x: k.W * .12, y: k.H * .1, w: k.W * .76, h: k.H * (k.tegak ? .5 : .52), b: 0, rata: 'c', tanda: false }), kutip: () => [],
  gerak: { transisi: 'curtains', butir: 'entrance_fade', judul: 'entrance_fade', bab: 'page_curl' },
});
