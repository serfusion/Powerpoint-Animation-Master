// Gaya 1-6: Swiss, Lembut, Kaca, Teknologi, Cetak Biru, Majalah
import { rakit, aks, kotak, bulat, ikon, garis, teks, pra, jalur, diAtas } from './dasar.js';
import * as D from './alat.js';

export const swiss = rakit({
  id: 'swiss-minimal', utuh: 1, babPenuh: 1, nama: { id: 'Swiss', en: 'Swiss' }, ket: { id: 'Bersih, tegas', en: 'Clean, bold' }, huruf: { j: 'Inter Tight', i: 'Inter Tight', m: 'Inter Tight' }, ikonGaya: 'bold',
  palet: [
    { n: 'Merah', bg: 'FFFFFF', bg2: 'F3F3F4', fg: '111113', fg2: '5E5E66', a1: 'E30B2C', a2: '111113', a3: '1F6FEB', a4: 'F2A900', a5: '0B8A5B', a6: '9A9AA3' },
    { n: 'Biru', bg: 'FFFFFF', bg2: 'F1F4F9', fg: '0D1220', fg2: '566076', a1: '0A48FF', a2: '0D1220', a3: 'FF5A36', a4: 'F5B700', a5: '00936F', a6: '98A1B3' },
    { n: 'Hitam', bg: '101012', bg2: '1C1C20', fg: 'FFFFFF', fg2: 'B4B4BE', a1: 'FF4326', a2: 'FFFFFF', a3: '5B9BFF', a4: 'FFC53D', a5: '3DD598', a6: '7D7D88' }],
  judul: { u: 56, spasi: -.022, lh: 1.04, jarak: 40 }, sudut: 0, sela: 36, padat: 0, padatIsi: 34, selaBaris: 0,
  variasi: { poin: ['kisi', 'baris', 'sorot'], langkah: ['alur', 'panah', 'tangga'] },
  latar: (k, j) => ({ isi: 'bg', bentuk: j === 'isi' ? [] : [jalur(0, 0, k.W, k.H, D.kolomD(k.W, k.H, k.tegak ? 4 : 6), { garis: 'fg/7', tebal: 1.5 * k.s })] }),
  pahlawan(k, j) {
    const s = k.s, W = k.W, H = k.H, b = (cx, cy, r) => [{ kunci: 'Bulatan', bentuk: [bulat(cx - r, cy - r, 2 * r, 2 * r, { isi: 'a1' })] }];
    if (j === 'sampul') return k.tegak ? b(W * .7, H * .2, W * .42) : b(W * .83, H * .36, H * .47); if (j === 'bab') return b(W / 2, H / 2, Math.hypot(W, H) * .56).map((q) => ({ ...q, alas: 1 }));
    if (j === 'penutup') return k.persegi ? b(W * .16, H * .92, W * .38) : k.tegak ? b(W * .2, H * .82, W * .5) : b(W * .9, H * .95, H * .62); if (j === 'kutipan') return b(W - k.m - 40 * s, k.m + 40 * s, 40 * s); return b(W - k.m - 20 * s, k.m * .82 + 30 * s, 20 * s);
  },
  sampul: (k) => k.tegak ? { x: k.m, y: k.H * .42, w: k.W - 2 * k.m, h: k.H * .5, jangkar: 'b', u: 104, lh: .98, spasi: -.035 } : { x: k.m, y: k.m, w: k.W * .66, wSub: .68, h: k.H - 2 * k.m, jangkar: 'b', u: 118, lh: .97, spasi: -.035 },
  penutup: (k) => ({ x: k.m, y: k.m, w: k.W * (k.tegak ? .86 : .6), h: k.H - 2 * k.m, jangkar: 'a', u: 118, lh: .97, spasi: -.035 }),
  kartu(k, x, y, w, h, i, o = {}) {
    if (o.utama) return [kotak(x, y, w, h, { isi: 'a1' })]; if (o.banding) return [kotak(x, y, w, h, { isi: 'bg2' })];
    if (o.baris) return [garis(x, y, x + w, y, { garis: 'fg/18', tebal: 1.5 * k.s }), i === (o.n || 0) - 1 ? garis(x, y + h, x + w, y + h, { garis: 'fg/18', tebal: 1.5 * k.s }) : null];
    const a = o.mendatar ? 0 : 14 * k.s; return [garis(x, y - a, x + w, y - a, { garis: 'fg', tebal: 3.5 * k.s })];
  },
  warnaKartu: (k, i, o = {}) => o.utama ? { j: diAtas('a1', k.pal), d: diAtas('a1', k.pal), a: diAtas('a1', k.pal) } : { j: 'fg', d: 'fg2', a: o.banding ? (i ? 'fg' : 'a1') : null },
  wadah: (k, nama, x, y, s, i, wk) => [ikon(nama, x - s * .1, y, s, wk?.a || (i ? 'fg' : 'a1'))],
  nomor: (k, n, x, y, s, i) => [teks(x, y, s * 1.4, s, String(n), { f: 'j', b: 1, u: s * .98, c: i ? 'fg' : 'a1', lh: 1, jangkar: 't', spasi: -.03 })],
  sambung: (k, x1, y1, x2, y2) => [garis(x1, y1, x2, y2, { garis: 'fg/25', tebal: 2 * k.s })],
  angka: { c: (i) => (i ? 'fg' : 'a1'), u: 120 }, tabel: { kepala: 'fg', belang: null, garis: 'fg/16', isi: 'bg' }, bab: { isi: 'a1' },
  kutipan: (k) => ({ x: k.m, y: k.H * .16, w: k.W * (k.tegak ? .86 : .8), h: k.H * .7, tanda: false }),
  gerak: { transisi: 'morph', butir: 'entrance_wipe', butirO: { direction: 'left' }, judul: 'entrance_fade' },
});

export const lembut = rakit({
  id: 'soft-rounded', babPenuh: 1, nama: { id: 'Lembut', en: 'Soft' }, ket: { id: 'Ramah, membulat', en: 'Friendly, rounded' }, huruf: { j: 'Plus Jakarta Sans', i: 'Plus Jakarta Sans', m: 'Plus Jakarta Sans' },
  palet: [
    { n: 'Lila', bg: 'F2F0FE', bg2: 'FFFFFF', fg: '1D1740', fg2: '5D5880', a1: '6A4DFB', a2: 'F2643D', a3: '0D9F8C', a4: 'E8A100', a5: 'E2408A', a6: '2F80ED' },
    { n: 'Mint', bg: 'EAF7F2', bg2: 'FFFFFF', fg: '0F2E2A', fg2: '4C6B66', a1: '0E9C7F', a2: 'F07A3E', a3: '3B7DED', a4: 'E5A50A', a5: '8B5CF6', a6: 'DB4C77' },
    { n: 'Persik', bg: 'FFF1EA', bg2: 'FFFFFF', fg: '3A1C14', fg2: '7A5A4F', a1: 'EE5A35', a2: '7C4DFF', a3: '119DA4', a4: 'E9A20B', a5: 'D6377C', a6: '3576E8' },
    { n: 'Malam', bg: '15132B', bg2: '221F42', fg: 'FFFFFF', fg2: 'BDB8E3', a1: '9B87FF', a2: 'FF9270', a3: '4FD6C1', a4: 'FFC857', a5: 'FF86B7', a6: '7DB5FF' }],
  judul: { u: 54, spasi: -.02, lh: 1.12 }, sudut: 30, sela: 28, padat: 30, halaman: (k) => ({ x: k.m, y: k.H - k.m * .74, w: 90 * k.s, h: 28 * k.s, rata: 'l', c: 'fg2', u: 19 * k.s }),
  latar: () => ({ isi: 'bg', bentuk: [] }),
  pahlawan(k, j, ke) {
    const s = k.s, W = k.W, H = k.H, o = (kunci, cx, cy, r, c) => ({ kunci, bentuk: [bulat(cx - r, cy - r, 2 * r, 2 * r, { isi: c })] }), p = (cx, cy, z, put, c) => ({ kunci: 'Kotak bulat', bentuk: [kotak(cx - z / 2, cy - z / 2, z, z, { r: z * .28, isi: c, putar: put })] });
    if (j === 'sampul') return k.tegak ? [o('Bola besar', W * .82, H * .14, W * .46, 'a1'), o('Bola kecil', W * .26, H * .3, W * .13, 'a4'), p(W * .62, H * .33, W * .2, 18, 'a2')] : [o('Bola besar', W * .86, H * .42, H * .5, 'a1'), o('Bola kecil', W * .65, H * .8, H * .13, 'a4'), p(W * .7, H * .2, H * .2, 18, 'a2')];
    if (j === 'bab') return [{ ...o('Bola besar', W * .5, H * .5, Math.hypot(W, H) * .56, 'a1'), alas: 1 }, o('Bola kecil', W * .88, H * .2, Math.min(W, H) * .16, 'a4'), p(W * .8, H * .74, Math.min(W, H) * .3, -14, 'a2')];
    if (j === 'penutup') return k.tegak ? [o('Bola besar', W * .2, H * .96, W * .46, 'a1'), o('Bola kecil', W * .84, H * .82, W * .11, 'a4'), p(W * .72, H * .6, W * .22, 24, 'a2')] : [o('Bola besar', W * .94, H * .98, H * .62, 'a1'), o('Bola kecil', W * .9, H * .22, H * .11, 'a4'), p(W * .68, H * .86, H * .2, 40, 'a2')];
    const g = ke % 2; return [o('Bola besar', W * (g ? 1.0 : 1.015), H * (g ? .01 : .985), 118 * s, 'a1+78'), o('Bola kecil', W * (g ? .905 : .965), H * (g ? .03 : .83), 20 * s, 'a4+25'), p(W * (g ? .972 : .905), H * (g ? .19 : .965), 40 * s, g ? 20 : 40, 'a2+35')].map((z) => (k.g.gelap ? z : z));
  },
  sampul: (k) => k.tegak ? { x: k.m, y: k.H * .43, w: k.W - 2 * k.m, h: k.H * .46, jangkar: 'a', u: 92, lh: 1.08 } : { x: k.m, y: k.H * .12, w: k.W * .53, h: k.H * .76, jangkar: 't', u: 92, lh: 1.08 },
  kartu(k, x, y, w, h, i, o = {}) { if (o.utama) return [kotak(x, y, w, h, { r: 34 * k.s, isi: 'a1' })]; return [kotak(x, y, w, h, { r: Math.min(30 * k.s, h * .32), isi: 'bg2', bayang: { x: 0, y: 10 * k.s, b: 30 * k.s, c: 'a1-45/14' } })]; },
  warnaKartu: (k, i, o = {}) => o.utama ? { j: diAtas('a1', k.pal), d: diAtas('a1', k.pal), a: diAtas('a1', k.pal) } : { j: 'fg', d: 'fg2', a: o.banding ? aks(i) : null },
  wadah(k, nama, x, y, s, i, wk) { const c = aks(i); if (wk?.a && wk.a !== aks(i)) return [kotak(x, y, s, s, { r: s * .32, isi: wk.a + '/20' }), ikon(nama, x + s * .2, y + s * .2, s * .6, wk.a)]; return [kotak(x, y, s, s, { r: s * .32, isi: c + '/16' }), ikon(nama, x + s * .2, y + s * .2, s * .6, c)]; },
  gerak: { transisi: 'morph', butir: 'entrance_rise_up', judul: 'entrance_fade' },
});

export const kaca = rakit({
  id: 'glassmorphism', utuh: 1, babPenuh: 1, nama: { id: 'Kaca', en: 'Glass' }, ket: { id: 'Bening, bercahaya', en: 'Frosted, luminous' }, huruf: { j: 'Outfit', i: 'Outfit', m: 'Outfit' }, gelap: true,
  palet: [
    { n: 'Aurora', bg: '2A1465', bg2: '43288C', fg: 'FFFFFF', fg2: 'DDD4FF', a1: '5CE1F2', a2: 'FFE27A', a3: 'FF9CCB', a4: '7CF0C0', a5: 'C6B4FF', a6: 'FFB38A', x: ['3E22B8', '6428C8', 'A5307E'] },
    { n: 'Samudra', bg: '06294A', bg2: '0E4672', fg: 'FFFFFF', fg2: 'CDE6FA', a1: '7DF0E0', a2: 'FFE08A', a3: '8FC7FF', a4: 'FFB199', a5: 'B9C6FF', a6: 'A6F2A9', x: ['0A3478', '0C5C8A', '0C746F'] },
    { n: 'Senja', bg: '3B0F3F', bg2: '612057', fg: 'FFFFFF', fg2: 'FFDCE8', a1: 'FFD38A', a2: '9FE8FF', a3: 'FFA6A6', a4: 'C7F29B', a5: 'E4B8FF', a6: 'FFB86B', x: ['5A1668', '97295C', 'AD4530'] }],
  judul: { u: 56, spasi: -.015, lh: 1.1 }, sudut: 30, sela: 26, padat: 30,
  latar: (k) => { const x = k.pal.x || [k.pal.bg, k.pal.bg2, k.pal.bg]; return { isi: { g: [[0, x[0]], [52, x[1]], [100, x[2]]], sudut: 38 }, bentuk: [] }; },
  pahlawan(k, j, ke) {
    const W = k.W, H = k.H, R = Math.min(W, H), o = (kunci, cx, cy, r, c) => ({ kunci, bentuk: [bulat(cx - r, cy - r, 2 * r, 2 * r, { isi: { r: [[0, c + '/' + Math.round(88 * redup)], [36, c + '/' + Math.round(50 * redup)], [70.7, c + '/0']] } })] }), redup = j === 'sampul' || j === 'penutup' ? .72 : .3;
    if (j === 'sampul') return [o('Cahaya biru', W * .17, H * .16, R * .5, 'a1'), o('Cahaya emas', W * .86, H * .2, R * .38, 'a2'), o('Cahaya merah muda', W * .82, H * .92, R * .6, 'a3')];
    if (j === 'bab') return [o('Cahaya biru', W * .8, H * .8, R * .78, 'a1'), o('Cahaya emas', W * .55, H * .1, R * .4, 'a2'), o('Cahaya merah muda', W * .08, H * .7, R * .62, 'a3')];
    const t = [[.92, .06, .7, 1.02, .02, .86], [.06, .95, .95, .1, .98, .92], [.5, -.02, .02, .3, .9, 1.0]][ke % 3]; return [o('Cahaya biru', W * t[0], H * t[1], R * .42, 'a1'), o('Cahaya emas', W * t[2], H * t[3], R * .3, 'a2'), o('Cahaya merah muda', W * t[4], H * t[5], R * .5, 'a3')];
  },
  sampul(k) { const b = k.tegak ? { x: k.m * 1.7, y: k.H * .26, w: k.W - 3.4 * k.m, h: k.H * .48, jangkar: 't', u: 88 } : { x: k.m * 2, y: k.H * .15, w: k.W * .56, h: k.H * .7, jangkar: 't', u: 88 }; b.hias = (t) => [kaca.panel(k, b.x - k.m * .85, k.tegak ? t.y - k.m * .9 : t.y - k.m * .8, b.w + k.m * 1.7, t.blok + k.m * 1.6, 40), k.tegak ? null : [kaca.panel(k, k.W * .775, k.H * .2, k.W * .16, k.W * .16, 34), ikon('sparkle', k.W * .8125, k.H * .2 + k.W * .0375, k.W * .085, 'a2'), kaca.panel(k, k.W * .735, k.H * .58, k.W * .2, k.H * .2, 28), kotak(k.W * .757, k.H * .625, k.W * .155, k.H * .032, { r: 20, isi: 'fg/70' }), kotak(k.W * .757, k.H * .69, k.W * .1, k.H * .032, { r: 20, isi: 'fg/38' })]]; return b; },
  bagian: (k) => ({ c: 'fg', cN: 'a2' }), bab: { isi: 'bg' },
  panel: (k, x, y, w, h, r) => kotak(x, y, w, h, { r: r * k.s, isi: { g: [[0, 'bg2/62'], [100, 'bg/58']], sudut: 60 }, garis: 'FFFFFF/42', tebal: 1.8 * k.s }),
  kartu(k, x, y, w, h, i, o = {}) { return [kaca.panel(k, x, y, w, h, Math.min(30, h * .3 / k.s))]; },
  warnaKartu: (k, i, o = {}) => ({ j: 'fg', d: 'fg2', a: o.banding ? aks(i, 4) : o.utama ? 'a2' : null }),
  wadah: (k, nama, x, y, s, i) => [bulat(x, y, s, s, { isi: aks(i, 4) }), ikon(nama, x + s * .22, y + s * .22, s * .56, 'bg')], linimasaC: (k, i) => (i % 2 ? 'fg' : 'a2'),
  nomor: (k, n, x, y, s, i) => [bulat(x, y, s, s, { isi: aks(i, 4), t: { alinea: [{ isi: String(n) }], u: s * .48, b: 1, f: 'j', c: 'bg', sisip: 0 } })],
  tabel: { kepala: 'bg2/90', kepalaC: 'fg', belang: 'FFFFFF/6', garis: 'FFFFFF/20', isi: 'bg/52' }, grafik: { kisi: 'FFFFFF/20' },
  lawan: (k, x, y, d) => [bulat(x, y, d, d, { isi: 'a2', t: { alinea: [{ isi: 'VS' }], u: d * .32, b: 1, f: 'j', c: 'bg', sisip: 0 } })],
  kutipan: (k) => ({ x: k.m * 1.8, y: k.H * .14, w: k.W - 3.6 * k.m, h: k.H * .72 }),
  gerak: { transisi: 'morph', butir: 'entrance_faded_zoom', judul: 'entrance_fade' },
});

const tek = (x, y, w, h, u, c, t) => jalur(x, y, w, h, `M0 ${u}L0 0L${u} 0M${w - u} 0L${w} 0L${w} ${u}M${w} ${h - u}L${w} ${h}L${w - u} ${h}M${u} ${h}L0 ${h}L0 ${h - u}`, { garis: c, tebal: t, siku: 1 });
export const teknologi = rakit({
  id: 'dark-tech', nama: { id: 'Teknologi', en: 'Tech' }, ket: { id: 'Gelap, presisi', en: 'Dark, precise' }, huruf: { j: 'Space Grotesk', i: 'Space Grotesk', m: 'JetBrains Mono' }, gelap: true, ikonGaya: 'duotone',
  palet: [
    { n: 'Sian', bg: '070C16', bg2: '101A2B', fg: 'F2F8FF', fg2: '9FB2CC', a1: '27D9F2', a2: 'A8EC4B', a3: '8B9BFF', a4: 'FF85C0', a5: 'FFC24B', a6: '35E0B5' },
    { n: 'Hijau', bg: '07120D', bg2: '10231A', fg: 'EFFFF6', fg2: '9CC2AF', a1: '3BF08D', a2: 'F6E05E', a3: '5CC8FF', a4: 'FF9A6B', a5: 'C9A6FF', a6: '7DF0D8' },
    { n: 'Ungu', bg: '0D0A1C', bg2: '1B1534', fg: 'F7F4FF', fg2: 'B3A9D6', a1: 'A98BFF', a2: '4DE8F0', a3: 'FF7EB6', a4: 'FFD166', a5: '7BF1A8', a6: '8FB8FF' }],
  judul: { u: 52, spasi: -.02, lh: 1.1, label: (k, s) => '// ' + String(k.nomor).padStart(2, '0') + ' ' + (k.bagian || k.judulDeck || '').toUpperCase().slice(0, 42), labelSpasi: .06, jarak: 32 }, sudut: 14, sela: 24, padat: 28,
  latar: (k, j) => ({ isi: 'bg', bentuk: [jalur(0, 0, k.W, k.H, D.kisiD(k.W, k.H, 64 * k.s), { garis: 'a1/9', tebal: 1.2 * k.s }), bulat(-k.W * .25, k.H * .4, k.W * .8, k.W * .8, { isi: { r: [[0, 'a3/20'], [70.7, 'a3/0']] } })] }),
  pahlawan(k, j, ke) {
    const s = k.s, W = k.W, H = k.H, o = (cx, cy, r, tb = 1) => [{ kunci: 'Cahaya', bentuk: [bulat(cx - r * 1.5, cy - r * 1.5, r * 3, r * 3, { isi: { r: [[0, 'a1/30'], [70.7, 'a1/0']] } })] }, { kunci: 'Orbit luar', bentuk: [bulat(cx - r, cy - r, 2 * r, 2 * r, { garis: 'a1/40', tebal: 2 * s * tb })] }, { kunci: 'Orbit tengah', bentuk: [bulat(cx - r * .7, cy - r * .7, 1.4 * r, 1.4 * r, { garis: 'a1/75', tebal: 3 * s * tb, putus: 'garis' })] }, { kunci: 'Inti', bentuk: [bulat(cx - r * .3, cy - r * .3, .6 * r, .6 * r, { isi: 'a1' })] }, { kunci: 'Satelit', bentuk: [bulat(cx + r * .62, cy - r * .78 - 0, r * .16, r * .16, { isi: 'a2' })] }];
    if (j === 'sampul') return k.tegak ? o(W * .66, H * .22, W * .3) : o(W * .79, H * .46, H * .33); if (j === 'bab') return k.tegak ? o(W * .7, H * .8, W * .5) : o(W * .86, H * .5, H * .54); if (j === 'penutup') return k.tegak ? o(W * .3, H * .8, W * .3) : o(W * .84, H * .82, H * .42); return o(W - k.m - 34 * s, k.m * .82 + 36 * s, 36 * s);
  },
  sampul: (k) => k.tegak ? { x: k.m, y: k.H * .42, w: k.W - 2 * k.m, h: k.H * .48, u: 94, cSub: 'fg2', fMeta: 'm', cMeta: 'a1' } : { x: k.m, y: k.H * .1, w: k.W * .58, h: k.H * .8, jangkar: 't', u: 94, fMeta: 'm', cMeta: 'a1' },
  bagian: (k) => ({ c: 'fg', c2: 'fg2', cN: 'a1', w: k.W * (k.tegak ? .84 : .53) }), bab: { isi: 'bg' },
  kartu(k, x, y, w, h, i, o = {}) { const s = k.s; if (o.utama) return [kotak(x, y, w, h, { r: 14 * s, isi: { g: [[0, 'a1/28'], [100, 'a3/14']], sudut: 60 }, garis: 'a1/70', tebal: 2 * s }), tek(x - 7 * s, y - 7 * s, w + 14 * s, h + 14 * s, 22 * s, 'a1', 3 * s)]; return [kotak(x, y, w, h, { r: 14 * s, isi: 'bg2/92', garis: 'a1/26', tebal: 1.6 * s })]; },
  warnaKartu: (k, i, o = {}) => ({ j: 'fg', d: 'fg2', a: o.banding ? aks(i) : o.utama ? 'a1' : null }),
  wadah: (k, nama, x, y, s, i) => [pra('hexagon', x, y + s * .06, s, s * .88, { adj: .26, isi: aks(i) + '/16', garis: aks(i) + '/80', tebal: 2 * k.s }), ikon(nama, x + s * .23, y + s * .23, s * .54, aks(i))],
  nomor: (k, n, x, y, s, i) => [pra('hexagon', x, y + s * .06, s, s * .88, { adj: .26, isi: aks(i) + '/18', garis: aks(i), tebal: 2.4 * k.s }), teks(x, y, s, s, String(n).padStart(2, '0'), { f: 'm', b: 1, u: s * .36, c: aks(i), rata: 'c', jangkar: 't', lh: 1 })],
  sambung: (k, x1, y1, x2, y2) => [garis(x1, y1, x2, y2, { garis: 'a1/60', tebal: 2.4 * k.s, ujung: 1 })],
  angka: { f: 'j', u: 96 }, tabel: { kepala: 'a1/22', kepalaC: 'a1', belang: 'a1/5', garis: 'a1/16', isi: 'bg2/85' }, grafik: { kisi: 'a1/14' },
  lawan: (k, x, y, d) => [pra('hexagon', x, y + d * .06, d, d * .88, { adj: .26, isi: 'bg', garis: 'a1', tebal: 3 * k.s }), teks(x, y, d, d, 'VS', { f: 'm', b: 1, u: d * .3, c: 'a1', rata: 'c', jangkar: 't', lh: 1 })],
  gerak: { transisi: 'morph', butir: 'entrance_wipe', butirO: { direction: 'left' }, judul: 'entrance_fade', bab: 'zoom' },
});

const kubus = (s) => { const a = s / 2, q = s * .25; return `M${a} 0L${s} ${q}L${s} ${s - q}L${a} ${s}L0 ${s - q}L0 ${q}ZM0 ${q}L${a} ${q * 2}L${s} ${q}M${a} ${q * 2}L${a} ${s}`; };
export const cetakBiru = rakit({
  id: 'blueprint', nama: { id: 'Cetak Biru', en: 'Blueprint' }, ket: { id: 'Gambar teknik', en: 'Technical drawing' }, huruf: { j: 'Barlow', i: 'Barlow', m: 'JetBrains Mono' }, gelap: true, ikonGaya: 'duotone',
  palet: [
    { n: 'Biru', bg: '0C3D6B', bg2: '134C82', fg: 'FFFFFF', fg2: 'BBD8F2', a1: '9ADBFF', a2: 'FFD670', a3: 'FFA3AE', a4: '8FF0CF', a5: 'D2C4FF', a6: 'FFFFFF' },
    { n: 'Hijau', bg: '0D3F3A', bg2: '15534C', fg: 'FFFFFF', fg2: 'BCE0DA', a1: '96F0DC', a2: 'FFD670', a3: 'FFB199', a4: 'A8D8FF', a5: 'E3C8FF', a6: 'FFFFFF' },
    { n: 'Kertas', bg: 'F4F7FB', bg2: 'E6EDF6', fg: '10325A', fg2: '4A6789', a1: '1C5FA8', a2: 'C8401F', a3: '0F8A6D', a4: '8A5B00', a5: '6B46C1', a6: '10325A' }],
  judul: { u: 54, spasi: -.005, lh: 1.08, label: (k) => 'GBR. ' + String(k.nomor).padStart(2, '0') + '  /  ' + (k.bagian || k.judulDeck || '').toUpperCase().slice(0, 40), labelC: 'a1', jarak: 30 }, sudut: 0, sela: 26, padat: 28, ruangSudut: 110,
  latar: (k, j) => { const s = k.s, W = k.W, H = k.H, m = 26 * s; return { isi: 'bg', bentuk: [jalur(0, 0, W, H, D.kisiD(W, H, 26 * s), { garis: 'a1/8', tebal: 1 * s }), jalur(0, 0, W, H, D.kisiD(W, H, 130 * s), { garis: 'a1/17', tebal: 1.4 * s }), kotak(m, m, W - 2 * m, H - 2 * m, { garis: 'a1/45', tebal: 2 * s })] }; },
  pahlawan(k, j) {
    const s = k.s, W = k.W, H = k.H, o = (cx, cy, z, ukur) => { const x = cx - z / 2, y = cy - z / 2, g = z * .14; return [{ kunci: 'Kubus', bentuk: [jalur(x, y, z, z, kubus(z), { garis: 'a1', tebal: Math.max(2, z / 150) * s })] }, ukur ? { kunci: 'Garis ukur', bentuk: [garis(x, y + z + g, x + z, y + z + g, { garis: 'a2', tebal: 2 * s, ujung: 1, pangkal: 1 }), garis(x, y + z * .78, x, y + z + g * 1.35, { garis: 'a2/60', tebal: 1.4 * s }), garis(x + z, y + z * .78, x + z, y + z + g * 1.35, { garis: 'a2/60', tebal: 1.4 * s }), bulat(cx - 7 * s, y - 7 * s, 14 * s, 14 * s, { isi: 'a2' })] } : null]; };
    if (j === 'sampul') return k.tegak ? o(W * .62, H * .22, Math.min(W * .44, H * .26), 1) : o(W * .79, H * .46, H * .48, 1); if (j === 'bab') return k.tegak ? o(W * .6, H * .78, W * .5, 1) : o(W * .79, H * .47, H * .56, 1); if (j === 'penutup') return k.tegak ? o(W * .5, H * .76, W * .4, 1) : o(W * .82, H * .56, H * .42, 1); return o(W - k.m - 40 * s, k.m * .82 + 44 * s, 76 * s);
  },
  sampul: (k) => k.tegak ? { x: k.m, y: k.H * .42, w: k.W - 2 * k.m, h: k.H * .48, u: 96, fMeta: 'm', cMeta: 'a2' } : { x: k.m, y: k.H * .1, w: k.W * .56, h: k.H * .8, jangkar: 't', u: 96, fMeta: 'm', cMeta: 'a2' },
  bagian: (k) => ({ c: 'fg', c2: 'fg2', cN: 'a2', w: k.W * (k.tegak ? .84 : .53) }), bab: { isi: 'bg' },
  kartu(k, x, y, w, h, i, o = {}) { const s = k.s; return [kotak(x, y, w, h, { isi: o.utama ? 'a1/20' : 'bg2/70', garis: o.utama ? 'a2' : 'a1/80', tebal: 2 * s, putus: o.baris ? null : null }), o.baris ? null : tek(x - 8 * s, y - 8 * s, w + 16 * s, h + 16 * s, 16 * s, o.utama ? 'a2' : 'a1', 2.4 * s)]; },
  warnaKartu: (k, i, o = {}) => ({ j: 'fg', d: 'fg2', a: o.banding ? (i ? 'a1' : 'a2') : o.utama ? 'a2' : null }),
  wadah: (k, nama, x, y, s, i) => [bulat(x, y, s, s, { garis: 'a1', tebal: 2.2 * k.s, putus: 'garis' }), ikon(nama, x + s * .2, y + s * .2, s * .6, i ? 'fg' : 'a2')],
  nomor: (k, n, x, y, s, i) => [bulat(x, y, s, s, { isi: 'bg', garis: i ? 'a1' : 'a2', tebal: 3 * k.s, t: { alinea: [{ isi: String(n).padStart(2, '0') }], u: s * .36, b: 1, f: 'm', c: i ? 'a1' : 'a2', sisip: 0 } })],
  sambung: (k, x1, y1, x2, y2) => [garis(x1, y1, x2, y2, { garis: 'a1', tebal: 2.2 * k.s, ujung: 1, putus: 'garis' })],
  angka: { f: 'j', c: (i) => (i % 2 ? 'a1' : 'a2'), u: 108 }, tabel: { kepala: 'a1/26', kepalaC: 'fg', belang: 'a1/6', garis: 'a1/35', isi: 'bg2/70' }, grafik: { kisi: 'a1/24' }, panah: (k, i) => ({ isi: aks(i, 2) + '/22', garis: aks(i, 2), tebal: 2.4 * k.s }), panahC: () => 'fg', lapis: (k, i) => ({ isi: aks(i) + '/24', garis: aks(i), tebal: 2.4 * k.s }),
  halaman: (k) => ({ x: k.W - 26 * k.s - 130 * k.s, y: k.H - 26 * k.s - 38 * k.s, w: 116 * k.s, h: 34 * k.s, rata: 'r', c: 'a1', u: 19 * k.s, f: 'm' }), bawah: 1.05,
  gerak: { transisi: 'morph', butir: 'entrance_wipe', butirO: { direction: 'left' }, judul: 'entrance_wipe', judulO: { direction: 'left' } },
});

export const majalah = rakit({
  id: 'editorial', nama: { id: 'Majalah', en: 'Editorial' }, ket: { id: 'Elegan, berkelas', en: 'Elegant, classy' }, huruf: { j: 'Fraunces', i: 'Inter', m: 'Inter' }, ikonGaya: 'duotone',
  palet: [
    { n: 'Bata', bg: 'FFFFFF', bg2: 'F6F3EF', fg: '1B1714', fg2: '655D55', a1: 'B5441F', a2: '23405E', a3: '7A6A2E', a4: '3C6B57', a5: '7D2F52', a6: 'A79A8B' },
    { n: 'Zamrud', bg: 'FFFFFF', bg2: 'F0F5F2', fg: '14201B', fg2: '55665E', a1: '0F6B4F', a2: 'A8562A', a3: '2F4D7A', a4: '8A6B12', a5: '6B2F5E', a6: '97A89F' },
    { n: 'Malam', bg: '17151A', bg2: '242128', fg: 'FAF6F0', fg2: 'BDB4AB', a1: 'F2A07B', a2: '8FB8E8', a3: 'E3C878', a4: '93D1B2', a5: 'E5A0C2', a6: '8C837A' }],
  judul: { u: 56, b: 0, spasi: -.018, lh: 1.08, label: (k) => (k.bagian || k.judulDeck || '').toUpperCase().slice(0, 48), labelF: 'i', labelSpasi: .12, labelC: 'a1', jarak: 38 }, sudut: 4, sela: 40, padat: 4, padatIsi: 34, selaBaris: 0,
  variasi: { poin: ['kisi', 'baris', 'sorot'], langkah: ['alur', 'tangga'] },
  latar: (k, j) => ({ isi: j === 'bab' ? 'bg2' : 'bg', bentuk: j === 'sampul' || j === 'penutup' ? [garis(k.m, k.m * .8, k.W - k.m, k.m * .8, { garis: 'fg', tebal: 4 * k.s }), garis(k.m, k.m * .8 + 9 * k.s, k.W - k.m, k.m * .8 + 9 * k.s, { garis: 'fg', tebal: 1.2 * k.s })] : [] }),
  pahlawan(k, j, ke, s) {
    const z = k.s, W = k.W, H = k.H, o = (x, y, w, h, hr) => [{ kunci: 'Gapura', bentuk: [pra('round2SameRect', x, y, w, h, { adj: .5, isi: 'a1' })] }, hr ? { kunci: 'Inisial', bentuk: [teks(x, y + h * .18, w, h * .8, (k.judulDeck || 'A').trim().charAt(0).toUpperCase(), { f: 'j', b: 0, u: Math.min(w * .92, h * .6), c: diAtas('a1', k.pal), rata: 'c', jangkar: 't', lh: 1 })] } : null];
    if (j === 'sampul') return k.tegak ? o(W * .5, H * .1, W * .5 - k.m, H * .3, 1) : o(W * .68, H * .2, W * .32 - k.m, H * .8, 1); if (j === 'bab') return k.tegak ? o(W * .36, H * .62, W * .64 - k.m, H * .38, 0) : o(W * .7, H * .12, W * .3 - k.m, H * .88, 0); if (j === 'penutup') return k.tegak ? o(k.m, H * .6, W * .5, H * .4, 1) : o(W * .68, H * .36, W * .32 - k.m, H * .64, 1);
    return o(W - k.m - 40 * z, k.m * .82, 40 * z, 56 * z, 0);
  },
  sampul: (k) => k.tegak ? { x: k.m, y: k.H * .44, w: k.W - 2 * k.m, h: k.H * .48, u: 106, lh: 1, spasi: -.03, miring: 0, b: 0 } : { x: k.m, y: k.H * .17, w: k.W * .58, h: k.H * .74, jangkar: 't', u: 108, lh: 1, spasi: -.03, b: 0 },
  penutup: (k) => k.tegak ? { x: k.m, y: k.H * .12, w: k.W - 2 * k.m, h: k.H * .42, u: 108, lh: 1, b: 0 } : { x: k.m, y: k.H * .17, w: k.W * .56, h: k.H * .74, jangkar: 't', u: 112, lh: 1, spasi: -.03, b: 0 },
  bagian: (k) => ({ c: 'fg', c2: 'fg2', cN: 'a1', w: k.W * (k.tegak ? .84 : .56), y: k.tegak ? 0 : undefined, h: k.tegak ? k.H * .64 : undefined, uN: 130 }), bab: { isi: 'bg2' },
  kartu(k, x, y, w, h, i, o = {}) {
    const s = k.s; if (o.utama) return [kotak(x, y, w, h, { r: 4 * s, isi: 'a1' })]; if (o.banding) return [kotak(x, y, w, h, { r: 4 * s, isi: 'bg2' })]; if (o.baris) return [garis(x, y, x + w, y, { garis: 'fg/22', tebal: 1.4 * s }), i === (o.n || 0) - 1 ? garis(x, y + h, x + w, y + h, { garis: 'fg/22', tebal: 1.4 * s }) : null];
    return x > k.m + 5 ? [garis(x - 20 * s, y, x - 20 * s, y + h, { garis: 'fg/20', tebal: 1.4 * s })] : [];
  },
  warnaKartu: (k, i, o = {}) => o.utama ? { j: diAtas('a1', k.pal), d: diAtas('a1', k.pal), a: diAtas('a1', k.pal) } : { j: 'fg', d: 'fg2', a: o.banding ? aks(i, 2) : null },
  wadah: (k, nama, x, y, s, i, wk) => [ikon(nama, x - s * .04, y, s * .96, wk?.a || aks(i))],
  nomor: (k, n, x, y, s, i) => [teks(x, y, s * 1.5, s, String(n), { f: 'j', b: 0, u: s * 1.02, c: 'a1', lh: 1, jangkar: 't' })],
  sambung: (k, x1, y1, x2, y2) => [garis(x1, y1, x2, y2, { garis: 'fg/25', tebal: 1.6 * k.s })], angka: { c: () => 'a1', u: 112 }, tabel: { kepala: 'bg', kepalaC: 'a1', belang: null, garis: 'fg/20', isi: 'bg' }, linimasaC: () => 'a1',
  kutipan: (k) => ({ x: k.m, y: k.H * .14, w: k.W * (k.tegak ? .86 : .8), h: k.H * .74, b: 0 }),
  lawan: (k, x, y, d) => [bulat(x, y, d, d, { isi: 'bg', garis: 'a1', tebal: 2 * k.s, t: { alinea: [{ isi: 'vs' }], u: d * .42, b: 0, f: 'j', c: 'a1', sisip: 0 } })],
  gerak: { transisi: 'morph', butir: 'entrance_fade', judul: 'entrance_fade', kutip: 'entrance_fade' },
});
