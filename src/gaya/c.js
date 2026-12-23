// Gaya 13-18: Kertas, Sketsa, Tinta, Papan Tulis, Lukisan Tinta, Piksel
import { rakit, aks, kotak, bulat, ikon, garis, teks, pra, jalur, diAtas } from './dasar.js';
import * as D from './alat.js';

const ombak = (k, y, h, n, amp, fase, isi, b) => { const W = k.W * 1.02; return jalur(-k.W * .01, y, W, h, D.gelombangD(W, h, n, amp, fase), { isi, bayang: b ? { x: 0, y: -5 * k.s, b: 16 * k.s, c: 'fg/22' } : null }); };
export const kertas = rakit({
  id: 'paper-cut', utuh: 1, nama: { id: 'Kertas', en: 'Paper Cut' }, ket: { id: 'Berlapis, tenang', en: 'Layered, calm' }, huruf: { j: 'Nunito', i: 'Nunito', m: 'Nunito' },
  palet: [
    { n: 'Laut', bg: 'E6F2FC', bg2: 'FFFFFF', fg: '12395E', fg2: '456C90', a1: '1F7BBF', a2: 'E8683C', a3: '18907C', a4: 'D98F0E', a5: '7A5BC7', a6: '4FA8D8', x: ['BFE0F5', '7FC0E6', '3E97D0', '1F6FAE'], y: 'FFB969' },
    { n: 'Bukit', bg: 'F0F6E6', bg2: 'FFFFFF', fg: '24401F', fg2: '557050', a1: '3F8A35', a2: 'DB6B2C', a3: '1C7F8C', a4: 'C78E0B', a5: '8A5AA8', a6: '8DBB62', x: ['D3E7B9', 'A5CF84', '6FAE58', '3F8040'], y: 'FFC857' },
    { n: 'Senja', bg: 'FFEDE6', bg2: 'FFFFFF', fg: '4B1F3A', fg2: '80566F', a1: 'C84A6B', a2: '7A4FB5', a3: 'E07B2E', a4: 'B8860B', a5: '2E7F9E', a6: 'F09A8A', x: ['FFD0BF', 'FBA491', 'E0708A', 'A1457F'], y: 'FFD27A' }],
  judul: { u: 54, spasi: -.015, lh: 1.12 }, sudut: 26, sela: 28, padat: 28, bawah: 1.35, alas: 100,
  latar(k, j) { const H = k.H, s = k.s, x = k.pal.x || ['a1+70', 'a1+50', 'a1+25', 'a1']; if (j !== 'isi') return { isi: 'bg', bentuk: [] }; return { isi: 'bg', bentuk: [ombak(k, H - 61 * s, 61 * s, 5, 10 * s, 0, x[0], 0), ombak(k, H - 40 * s, 40 * s, 6, 8.6 * s, .5, x[1], 0)] }; },
  pahlawan(k, j) {
    const s = k.s, W = k.W, H = k.H, R = Math.min(W, H), x = k.pal.x || ['a1+70', 'a1+50', 'a1+25', 'a1'], by = { x: 0, y: 8 * s, b: 22 * s, c: 'fg/24' }, mt = (a, b, r) => ({ kunci: 'Matahari', bentuk: [bulat(a - r, b - r, 2 * r, 2 * r, { isi: k.pal.y || 'a4', bayang: by })] });
    const perahu = (a, b, z) => ({ kunci: 'Perahu', kel: 'perahu', bentuk: [jalur(a, b, z, z, 'M52 4L52 62L96 62C88 40 72 18 52 4ZM46 14L46 62L12 62C16 42 28 24 46 14ZM6 68L98 68L84 92L20 92Z', { vw: 104, vh: 96, isi: 'a2', bayang: { ...by, y: 5 * s, b: 12 * s } })] });
    const lapis = (y0) => [0, 1, 2, 3].map((i) => ({ kunci: 'Ombak ' + (i + 1), alas: 1, bentuk: [ombak(k, H * (y0 + i * .1), H * (1.02 - y0 - i * .1), k.tegak ? 2.4 : 3.4 + i * .3, H * .03, [0, .55, .2, .75][i], x[i], 1)] }));
    if (j === 'sampul') { const L = lapis(k.tegak ? .68 : .6); L.splice(2, 0, perahu(W * .7, H * (k.tegak ? .7 : .59), R * .17)); return [mt(W * (k.tegak ? .72 : .8), H * (k.tegak ? .17 : .3), R * .17), ...L]; }
    if (j === 'bab') { const L = lapis(k.tegak ? .6 : .56); L.splice(1, 0, perahu(W * .72, H * (k.tegak ? .56 : .5), R * .15)); return [mt(W * .82, H * .2, R * .11), ...L]; } if (j === 'penutup') { const L = lapis(k.tegak ? .66 : .62); L.splice(3, 0, perahu(W * .12, H * (k.tegak ? .79 : .74), R * .18)); return [mt(W * .8, H * .55, R * .2), ...L]; }
    if (j === 'kutipan') { const L = lapis(.76); return [mt(W * .88, H * .16, R * .09), ...L.slice(0, 3)]; }
    return [mt(W - k.m - 26 * s, k.m * .82 + 28 * s, 26 * s), perahu(W * (.03 + .84 * k.maju), H - 92 * s, 62 * s)];
  },
  sampul: (k) => k.tegak ? { x: k.m, y: k.H * .29, w: k.W - 2 * k.m, h: k.H * .37, jangkar: 'a', u: 96, lh: 1.05 } : { x: k.m, y: k.H * .1, w: k.W * .6, h: k.H * .5, jangkar: 'a', u: 88, lh: 1.05 },
  bagian: (k) => ({ c: 'fg', c2: 'fg2', cN: 'a2', y: k.m * .5, h: k.H * (k.tegak ? .54 : .52), uN: 96, w: k.W * (k.tegak ? .84 : .62) }), bab: { isi: 'bg' },
  kutipan: (k) => ({ x: k.m, y: k.H * .1, w: k.W * (k.tegak ? .86 : .78), h: k.H * .62 }),
  kartu(k, x, y, w, h, i, o = {}) { const s = k.s; return [kotak(x, y, w, h, { r: Math.min(26 * s, h * .3), isi: o.utama ? 'a1' : 'bg2', bayang: { x: 0, y: 7 * s, b: 20 * s, c: 'fg/20' } })]; },
  warnaKartu: (k, i, o = {}) => o.utama ? { j: 'bg2', d: 'bg2', a: 'bg2' } : { j: 'fg', d: 'fg2', a: o.banding ? aks(i, 2) : null },
  wadah: (k, nama, x, y, s, i, wk) => wk?.a === 'bg2' ? [ikon(nama, x, y, s, 'bg2')] : [bulat(x, y, s, s, { isi: aks(i), bayang: { x: 0, y: 4 * k.s, b: 9 * k.s, c: 'fg/25' } }), ikon(nama, x + s * .22, y + s * .22, s * .56, 'bg2')],
  nomor: (k, n, x, y, s, i) => [bulat(x, y, s, s, { isi: aks(i), bayang: { x: 0, y: 5 * k.s, b: 12 * k.s, c: 'fg/25' }, t: { alinea: [{ isi: String(n) }], u: s * .48, b: 1, f: 'j', c: 'bg2', sisip: 0 } })],
  tabel: { kepala: 'a1', kepalaC: 'bg2', belang: 'bg/70' }, gerak: { transisi: 'morph', butir: 'entrance_rise_up', judul: 'entrance_fade' },
});

const corat = (k, x, y, w, h, b, o, g = 3) => jalur(x, y, w, h, D.tanganKotakD(w, h, b, g * k.s), o);
export const sketsa = rakit({
  id: 'sketch-notes', nama: { id: 'Sketsa', en: 'Sketch' }, ket: { id: 'Coretan tangan', en: 'Hand-drawn' }, huruf: { j: 'Patrick Hand', i: 'Patrick Hand', m: 'Patrick Hand' }, ikonGaya: 'duotone',
  palet: [
    { n: 'Cerah', bg: 'FFFFFF', bg2: 'FFFFFF', fg: '26262B', fg2: '5A5A63', a1: '2C6BD9', a2: 'E8487A', a3: '1E9A67', a4: 'E08A00', a5: '7E54C9', a6: '11A3B5', x: 'FFE066' },
    { n: 'Krayon', bg: 'FFFBF2', bg2: 'FFFFFF', fg: '332A24', fg2: '6B5E54', a1: 'D9532C', a2: '2B7BB9', a3: '4F8A2B', a4: 'B8860B', a5: '9A4FA3', a6: '1B8C8C', x: 'FFD6A5' },
    { n: 'Pastel', bg: 'F7F5FF', bg2: 'FFFFFF', fg: '2A2744', fg2: '5F5B80', a1: '6A5AE0', a2: 'D8498F', a3: '1B9C85', a4: 'C97B12', a5: '3C7DD9', a6: 'B455C9', x: 'D9D2FF' }],
  judul: { u: 64, b: 0, spasi: 0, lh: 1.06, jarak: 32, hias: (k, t) => [jalur(t.x - 10 * k.s, t.y + t.h - t.u * .52, Math.min(t.w + 24 * k.s, k.W - 2 * k.m), t.u * .4, D.tanganKotakD(t.w, 26, 'stabilo', 4), { vw: t.w, vh: 26, isi: (k.pal.x || 'a4') + '/78' })] }, sudut: 14, sela: 30, padat: 26, ruangSudut: 120,
  latar: (k, j) => ({ isi: 'bg', bentuk: [] }),
  pahlawan(k, j, ke) {
    const s = k.s, W = k.W, H = k.H, R = Math.min(W, H), Q = k.pal.x || 'a4+30', bin = (x, y, z, p) => ({ kunci: 'Bintang', bentuk: [jalur(x, y, z, z, D.bintangD(100, 5, .48).replace(/L/g, 'L'), { vw: 100, vh: 100, isi: Q, garis: 'fg', tebal: Math.max(3, z / 40), putar: p })] });
    const lampu = (x, y, z) => ({ kunci: 'Lampu', bentuk: [jalur(x, y, z, z, 'M50 8C28 8 14 24 14 43C14 56 22 63 29 71C33 76 34 80 35 85L65 85C66 80 67 76 71 71C78 63 86 56 86 43C86 24 72 8 50 8ZM36 91L64 91M39 97L61 97M42 84L38 54L46 60L50 52L55 60L62 54L58 84', { vw: 100, vh: 104, garis: 'fg', tebal: Math.max(4, z / 46), isi: Q + '/70' })] }), pan = (x, y, w, h, b) => ({ kunci: 'Panah', bentuk: [jalur(x, y, w, h, 'M4 78C24 20 62 8 94 40M94 40L74 38M94 40L90 18', { vw: 100, vh: 84, garis: 'a1', tebal: 5.5 * s, balik: b })] }), sin = (x, y, z) => ({ kunci: 'Kilau', bentuk: [jalur(x, y, z, z, 'M50 2L50 26M88 18L72 36M98 56L74 54M12 18L28 36M2 56L26 54', { vw: 100, vh: 60, h: z * .6, garis: 'a4', tebal: 5.5 * s })] });
    if (j === 'sampul') return k.tegak ? [lampu(W * .3, H * .1, W * .42), sin(W * .26, H * .045, W * .5), bin(W * .78, H * .3, W * .14, 12), pan(W * .08, H * .27, W * .2, W * .15)] : [lampu(W * .69, H * .27, R * .5), sin(W * .66, H * .13, R * .6), bin(W * .9, H * .66, R * .15, 12), pan(W * .57, H * .66, R * .2, R * .15)];
    if (j === 'bab') return k.tegak ? [lampu(W * .58, H * .7, W * .3), bin(W * .12, H * .74, W * .3, -10), pan(W * .3, H * .66, W * .3, W * .22)] : [bin(W * .7, H * .18, R * .56, 10), lampu(W * .64, H * .64, R * .22), pan(W * .84, H * .68, R * .22, R * .16)]; if (j === 'penutup') return k.tegak ? [bin(W * .56, H * .7, W * .3, 12), lampu(W * .14, H * .72, W * .26), pan(W * .4, H * .64, W * .2, W * .15)] : [bin(W * .72, H * .24, R * .42, 12), lampu(W * .66, H * .62, R * .26), pan(W * .84, H * .66, R * .2, R * .15)];
    return [bin(W - k.m - 56 * s, k.m * .74, 54 * s, ke % 2 ? -12 : 14)];
  },
  sampul(k) { const B = k.tegak ? { x: k.m, y: k.H * .4, w: k.W - 2 * k.m, h: k.H * .5, u: 122, lh: 1, b: 0 } : { x: k.m, y: k.H * .1, w: k.W * .56, h: k.H * .8, jangkar: 't', u: 116, lh: 1, b: 0 }; B.uSub = 37; B.hias = (t) => [jalur(t.x - 12 * k.s, t.y + t.h - t.u * .46, Math.min(B.w, t.w + 30 * k.s), t.u * .34, D.tanganKotakD(300, 26, 'sampul', 4), { vw: 300, vh: 26, isi: (k.pal.x || 'a4') + '/80' })]; return B; },
  bagian: (k) => ({ c: 'fg', c2: 'fg2', cN: 'a2', w: k.W * (k.tegak ? .84 : .55) }), bab: { isi: 'bg' }, kutip: (k, x, y, s) => [ikon('quotes', x, y, s * .9, 'a1')],
  kartu(k, x, y, w, h, i, o = {}) { const c = aks(i); return [corat(k, x, y, w, h, 'k' + i + Math.round(w), { isi: o.utama ? (k.pal.x || 'a4') + '/62' : c + '/13', garis: 'fg', tebal: 3.4 * k.s }, 4), corat(k, x + 2 * k.s, y + 2 * k.s, w - 3 * k.s, h - 3 * k.s, 'q' + i + Math.round(h), { garis: 'fg/45', tebal: 1.6 * k.s }, 4)]; },
  warnaKartu: (k, i, o = {}) => ({ j: 'fg', d: 'fg2', a: o.banding ? aks(i) : o.utama ? 'fg' : null }),
  wadah: (k, nama, x, y, s, i, wk) => [ikon(nama, x, y, s, wk?.a || aks(i))],
  nomor: (k, n, x, y, s, i) => [jalur(x, y, s, s, D.tanganLingkarD(s, s, 'n' + n, .035), { garis: aks(i), tebal: 4 * k.s, isi: aks(i) + '/14' }), teks(x, y, s, s, String(n), { f: 'j', u: s * .62, c: 'fg', rata: 'c', jangkar: 't', lh: 1 })],
  sambung: (k, x1, y1, x2, y2, i) => { const w = x2 - x1; return w > 20 ? [jalur(x1, y1 - 16 * k.s, w, 32 * k.s, 'M2 22C30 4 66 6 94 18M94 18L82 8M94 18L80 27', { vw: 100, vh: 32, garis: 'fg2', tebal: 3.6 * k.s })] : [garis(x1, y1, x2, y2, { garis: 'fg2', tebal: 3.4 * k.s, putus: 'garis' })]; },
  angka: { u: 112 }, tabel: { kepala: (0, 'a1/16'), kepalaC: 'fg', belang: 'fg/4', garis: 'fg/40', isi: 'bg2' }, panah: (k, i) => ({ isi: aks(i) + '/22', garis: 'fg', tebal: 3.4 * k.s }), panahC: () => 'fg', lapis: (k, i) => ({ isi: aks(i) + '/30', garis: 'fg', tebal: 3.4 * k.s }), lapisC: (k, i) => aks(i) + '+60',
  lawan: (k, x, y, d) => [jalur(x, y, d, d, D.tanganLingkarD(d, d, 'vs'), { isi: 'bg', garis: 'a2', tebal: 4.5 * k.s }), teks(x, y, d, d, 'VS', { f: 'j', u: d * .44, c: 'a2', rata: 'c', jangkar: 't', lh: 1 })], bingkai: (k) => ({ garis: 'fg', tebal: 3.4 * k.s }),
  kutipan: (k) => ({ x: k.m, y: k.H * .12, w: k.W * (k.tegak ? .86 : .84), h: k.H * .76, b: 0 }),
  gerak: { transisi: 'wipe', butir: 'entrance_wipe', butirO: { direction: 'left' }, judul: 'entrance_wipe', judulO: { direction: 'left' } },
});

export const tinta = rakit({
  id: 'ink-notes', nama: { id: 'Tinta', en: 'Ink Notes' }, ket: { id: 'Catatan pena', en: 'Pen on paper' }, huruf: { j: 'Caveat', i: 'Kalam', m: 'Kalam' }, ikonGaya: 'bold',
  palet: [
    { n: 'Hitam', bg: 'FFFFFF', bg2: 'F5F6F8', fg: '16181D', fg2: '50545F', a1: 'D32F2F', a2: '16181D', a3: '1F5FBF', a4: '8A6D00', a5: '2E7D4F', a6: '8D919C' },
    { n: 'Biru', bg: 'FFFFFF', bg2: 'EFF4FC', fg: '142A5C', fg2: '4B5F8C', a1: 'D6336C', a2: '142A5C', a3: '0B7285', a4: '9C6A00', a5: '2B8A3E', a6: '8592B3' }],
  judul: { u: 76, b: 1, spasi: 0, lh: .98, jarak: 30, hias: (k, t) => [jalur(t.x, t.y + t.h + 1 * k.s, Math.min(t.w, k.W * .6), 12 * k.s, D.tanganGarisD(300, 12, 'garis' + k.nomor, 4), { vw: 300, vh: 12, garis: 'a1', tebal: 4.5 * k.s })] }, sudut: 6, sela: 34, padat: 10, selaBaris: 6, ruangSudut: 120,
  variasi: { poin: ['baris', 'kisi', 'sorot'], langkah: ['alur', 'tangga'] },
  latar: (k, j) => ({ isi: 'bg', bentuk: j === 'isi' ? [] : [] }),
  pahlawan(k, j) {
    const s = k.s, W = k.W, H = k.H, R = Math.min(W, H), kuas = (x, y, w, h, p) => ({ kunci: 'Sapuan kuas', bentuk: [jalur(x, y, w, h, D.kuasD(100, 40, 'kuas3', 12), { vw: 100, vh: 40, isi: 'fg', putar: p })] }), pc = (x, y, w, h) => ({ kunci: 'Percikan', bentuk: [jalur(x, y, w, h, D.percikD(100, 100, 'percik', 16), { vw: 100, vh: 100, isi: 'fg' })] }), lk = (x, y, w, h) => ({ kunci: 'Lingkar merah', bentuk: [jalur(x, y, w, h, D.tanganLingkarD(200, 200, 'merah', .045), { vw: 200, vh: 200, garis: 'a1', tebal: Math.max(4 * s, w / 60) })] });
    if (j === 'sampul') return k.tegak ? [kuas(W * .2, H * .1, W * .74, W * .3, -9), pc(W * .56, H * .24, W * .4, W * .22), lk(W * .5, H * .07, W * .36, W * .34)] : [kuas(W * .57, H * .3, W * .41, H * .32, -12), pc(W * .66, H * .6, W * .3, H * .28), lk(W * .7, H * .2, R * .46, R * .43)];
    if (j === 'bab') return k.tegak ? [kuas(W * .14, H * .68, W * .74, W * .3, -9), pc(W * .2, H * .82, W * .5, W * .22), lk(W * .4, H * .64, W * .4, W * .38)] : [kuas(W * .6, H * .4, W * .37, H * .28, 8), pc(W * .62, H * .7, W * .3, H * .2), lk(W * .66, H * .24, R * .54, R * .5)];
    if (j === 'penutup') return k.tegak ? [kuas(W * .14, H * .74, W * .74, W * .28, 6), pc(W * .3, H * .66, W * .5, W * .2), lk(W * .3, H * .7, W * .3, W * .28)] : [kuas(W * .58, H * .52, W * .4, H * .28, -7), pc(W * .6, H * .24, W * .32, H * .24), lk(W * .72, H * .44, R * .4, R * .38)]; return [lk(W - k.m - 66 * s, k.m * .7, 66 * s, 60 * s)];
  },
  sampul: (k) => k.tegak ? { x: k.m, y: k.H * .4, w: k.W - 2 * k.m, h: k.H * .5, u: 146, lh: .94 } : { x: k.m, y: k.H * .1, w: k.W * .54, h: k.H * .8, jangkar: 't', u: 136, lh: .92 },
  bagian: (k) => ({ c: 'fg', c2: 'fg2', cN: 'a1', w: k.W * (k.tegak ? .84 : .5) }), bab: { isi: 'bg' }, kutip: (k, x, y, s) => [ikon('quotes', x, y, s * .9, 'a1')],
  kartu(k, x, y, w, h, i, o = {}) { const s = k.s; if (o.utama) return [corat(k, x, y, w, h, 'u' + i, { garis: 'a1', tebal: 4.5 * s }, 5)]; if (o.baris) return [jalur(x, y + h - 6 * s, w, 8 * s, D.tanganGarisD(600, 8, 'b' + i, 2), { vw: 600, vh: 8, garis: 'fg/22', tebal: 1.8 * s })]; if (o.banding) return [corat(k, x, y, w, h, 'c' + i, { garis: i ? 'fg' : 'a1', tebal: 3.6 * s }, 5)]; return [corat(k, x - 6 * s, y - 6 * s, w + 12 * s, h + 12 * s, 'g' + i, { garis: 'fg/70', tebal: 2.6 * s }, 4)]; },
  warnaKartu: (k, i, o = {}) => ({ j: 'fg', d: 'fg2', a: o.banding ? (i ? 'fg' : 'a1') : o.utama ? 'a1' : null }),
  wadah: (k, nama, x, y, s, i, wk) => [ikon(nama, x + s * .06, y + s * .06, s * .86, wk?.a || (i % 3 === 0 ? 'a1' : 'fg'))],
  nomor: (k, n, x, y, s, i) => [jalur(x, y, s, s, D.tanganLingkarD(s, s, 't' + n, .05), { garis: 'a1', tebal: 3.8 * k.s }), teks(x, y, s, s, String(n), { f: 'j', b: 1, u: s * .72, c: 'fg', rata: 'c', jangkar: 't', lh: 1 })],
  sambung: sketsa.sambung, angka: { c: (i) => (i ? 'fg' : 'a1'), u: 132 }, tabel: { kepala: 'bg2', kepalaC: 'a1', belang: null, garis: 'fg/30', isi: 'bg' }, linimasaC: (k, i) => (i ? 'fg' : 'a1'), panah: (k, i) => ({ isi: i ? 'bg2' : 'a1/14', garis: 'fg', tebal: 3 * k.s }), panahC: () => 'fg', lapis: (k, i) => ({ isi: i ? 'fg/' + (6 + i * 4) : 'a1/20', garis: 'fg', tebal: 3 * k.s }), lapisC: () => 'bg2',
  lawan: sketsa.lawan, bingkai: (k) => ({ garis: 'fg', tebal: 3 * k.s }), kutipan: (k) => ({ x: k.m, y: k.H * .12, w: k.W * (k.tegak ? .86 : .82), h: k.H * .76, b: 1 }),
  gerak: { transisi: 'wipe', butir: 'entrance_wipe', butirO: { direction: 'left' }, judul: 'entrance_wipe', judulO: { direction: 'left' } },
});

export const papan = rakit({
  id: 'chalkboard', nama: { id: 'Papan Tulis', en: 'Chalkboard' }, ket: { id: 'Kapur di kelas', en: 'Classroom chalk' }, huruf: { j: 'Gaegu', i: 'Patrick Hand', m: 'Patrick Hand' }, gelap: true, ikonGaya: 'duotone',
  palet: [
    { n: 'Hijau', bg: '1D3B33', bg2: '27493F', fg: 'FBFAF2', fg2: 'CBDAD1', a1: 'FFE48F', a2: 'FFB3CC', a3: 'A6DDF8', a4: 'C2EC9B', a5: 'FFC494', a6: 'D9CBFF', x: '8A5A33' },
    { n: 'Hitam', bg: '23262B', bg2: '31353C', fg: 'FAFAF7', fg2: 'C9CDD4', a1: 'FFE48F', a2: 'A6DDF8', a3: 'FFB3CC', a4: 'C2EC9B', a5: 'FFC494', a6: 'D9CBFF', x: '9A6A3F' },
    { n: 'Biru', bg: '1C2F4A', bg2: '27405F', fg: 'FBFAF2', fg2: 'C6D3E6', a1: 'FFE48F', a2: 'FFB3CC', a3: 'A9F0D8', a4: 'B9D8FF', a5: 'FFC494', a6: 'E2CBFF', x: '8A5A33' }],
  judul: { u: 68, b: 1, spasi: 0, lh: 1.02, jarak: 30, hias: (k, t) => [jalur(t.x, t.y + t.h + 1 * k.s, Math.min(t.w, k.W * .7), 12 * k.s, D.tanganGarisD(300, 12, 'kapur' + k.nomor, 4), { vw: 300, vh: 12, garis: 'a1/85', tebal: 5 * k.s })] }, sudut: 12, sela: 30, padat: 24, atas: 66, bawah: 1.2, ruangSudut: 120,
  latar(k, j) { const s = k.s, W = k.W, H = k.H, t = 18 * s, c = k.pal.x || '8A5A33'; return { isi: 'bg', bentuk: [bulat(W * .1, H * .15, W * .6, H * .7, { isi: { r: [[0, 'fg/7'], [70.7, 'fg/0']] } }), kotak(t / 2, t / 2, W - t, H - t, { garis: c, tebal: t, siku: 1 }), kotak(t, t, W - 2 * t, H - 2 * t, { garis: '000000/28', tebal: 3 * s, siku: 1 })] }; },
  pahlawan(k, j, ke) {
    const s = k.s, W = k.W, H = k.H, R = Math.min(W, H), ma = (x, y, r) => ({ kunci: 'Matahari kapur', bentuk: [jalur(x - r, y - r, 2 * r, 2 * r, D.tanganLingkarD(100, 100, 'surya', .03) + Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `M${50 + 60 * Math.cos(a)} ${50 + 60 * Math.sin(a)}L${50 + (i % 2 ? 76 : 86) * Math.cos(a)} ${50 + (i % 2 ? 76 : 86) * Math.sin(a)}`; }).join(''), { vw: 100, vh: 100, garis: 'a1', tebal: Math.max(3 * s, r / 26) })] }), at = (x, y, z, p) => ({ kunci: 'Atom', bentuk: [jalur(x, y, z, z, [0, 60, 120].map((g) => { const a = g * Math.PI / 180; let d = ''; for (let i = 0; i <= 12; i++) { const t = i / 12 * 2 * Math.PI, u = 46 * Math.cos(t), v = 17 * Math.sin(t); d += (i ? 'L' : 'M') + (50 + u * Math.cos(a) - v * Math.sin(a)).toFixed(1) + ' ' + (50 + u * Math.sin(a) + v * Math.cos(a)).toFixed(1); } return d; }).join(''), { vw: 100, vh: 100, garis: 'a3', tebal: Math.max(2.6 * s, z / 70), putar: p })] });
    const gr = (x, y, z) => ({ kunci: 'Segitiga siku', bentuk: [jalur(x, y, z, z * .8, 'M4 76L4 4L96 76ZM4 64L16 64L16 76', { vw: 100, vh: 80, garis: 'a2', tebal: Math.max(3 * s, z / 60) })] });
    if (j === 'sampul') return k.tegak ? [ma(W * .72, H * .14, W * .12), at(W * .12, H * .08, W * .32, 0), gr(W * .5, H * .25, W * .3)] : [ma(W * .84, H * .28, R * .13), at(W * .64, H * .36, R * .4, 0), gr(W * .8, H * .6, R * .3)]; if (j === 'bab') return k.tegak ? [at(W * .24, H * .62, W * .52, 20), ma(W * .8, H * .12, W * .09)] : [at(W * .64, H * .2, R * .62, 20), ma(W * .9, H * .2, R * .07), gr(W * .85, H * .72, R * .16)];
    if (j === 'penutup') return k.tegak ? [ma(W * .5, H * .74, W * .17), at(W * .1, H * .84, W * .2, 40)] : [ma(W * .8, H * .44, R * .19), at(W * .62, H * .64, R * .26, 40), gr(W * .86, H * .72, R * .16)]; return [ma(W - k.m - 34 * s, 66 * s + 32 * s, 20 * s)];
  },
  sampul: (k) => k.tegak ? { x: k.m * 1.2, y: k.H * .38, w: k.W - 2.4 * k.m, h: k.H * .5, u: 126, lh: .98, uSub: 37 } : { x: k.m, y: k.H * .1, w: k.W * .56, h: k.H * .8, jangkar: 't', u: 120, lh: .98, uSub: 37 },
  bagian: (k) => ({ c: 'fg', c2: 'fg2', cN: 'a1', w: k.W * (k.tegak ? .84 : .54) }), bab: { isi: 'bg' }, kutip: (k, x, y, s) => [ikon('quotes', x, y, s * .9, 'a1')],
  kartu(k, x, y, w, h, i, o = {}) { const s = k.s, c = o.utama ? 'a1' : aks(i); return [corat(k, x, y, w, h, 'p' + i + Math.round(w), { isi: (o.utama ? 'a1/14' : 'bg2/60'), garis: c + '/90', tebal: 3.2 * s }, 4)]; },
  warnaKartu: (k, i, o = {}) => ({ j: 'fg', d: 'fg2', a: o.banding || o.utama ? (o.utama ? 'a1' : aks(i)) : null }), wadah: (k, nama, x, y, s, i, wk) => [ikon(nama, x, y, s, wk?.a || aks(i))],
  nomor: (k, n, x, y, s, i) => [jalur(x, y, s, s, D.tanganLingkarD(s, s, 'k' + n, .04), { garis: aks(i), tebal: 4 * k.s }), teks(x, y, s, s, String(n), { f: 'j', b: 1, u: s * .66, c: aks(i), rata: 'c', jangkar: 't', lh: 1 })], sambung: (k, x1, y1, x2, y2, i) => sketsa.sambung(k, x1, y1, x2, y2, i),
  angka: { u: 118 }, tabel: { kepala: 'a1/22', kepalaC: 'a1', belang: 'fg/5', garis: 'fg/30', isi: 'bg2/60' }, grafik: { kisi: 'fg/18' }, panah: (k, i) => ({ isi: aks(i) + '/18', garis: aks(i), tebal: 3.4 * k.s }), panahC: () => 'fg', lapis: (k, i) => ({ isi: aks(i) + '/24', garis: aks(i), tebal: 3.4 * k.s }), lapisC: () => 'bg2',
  lawan: (k, x, y, d) => [jalur(x, y, d, d, D.tanganLingkarD(d, d, 'vs'), { isi: 'bg', garis: 'a1', tebal: 4.5 * k.s }), teks(x, y, d, d, 'VS', { f: 'j', b: 1, u: d * .46, c: 'a1', rata: 'c', jangkar: 't', lh: 1 })], bingkai: (k) => ({ garis: 'fg/80', tebal: 3.4 * k.s }), halaman: (k) => ({ x: k.W - 40 * k.s - 100 * k.s, y: k.H - 54 * k.s, w: 100 * k.s, h: 28 * k.s, rata: 'r', c: 'fg2', u: 21 * k.s }),
  kutipan: (k) => ({ x: k.m, y: k.H * .12, w: k.W * (k.tegak ? .86 : .84), h: k.H * .76, b: 1 }), gerak: { transisi: 'wipe', butir: 'entrance_wipe', butirO: { direction: 'left' }, judul: 'entrance_wipe', judulO: { direction: 'left' } },
});

export const lukisan = rakit({
  id: 'ink-wash', utuh: 1, nama: { id: 'Lukisan Tinta', en: 'Ink Wash' }, ket: { id: 'Hening, puitis', en: 'Quiet, poetic' }, huruf: { j: 'Cormorant Garamond', i: 'EB Garamond', m: 'EB Garamond' }, ikonGaya: 'duotone',
  palet: [
    { n: 'Kabut', bg: 'F7F6F2', bg2: 'FFFFFF', fg: '20262B', fg2: '57606A', a1: 'B2301E', a2: '37474F', a3: '4F7A6B', a4: '8C6A2F', a5: '5B5F97', a6: '98A3A8' },
    { n: 'Bambu', bg: 'F3F7F1', bg2: 'FFFFFF', fg: '1E2B22', fg2: '55665A', a1: '2F6B45', a2: 'A63D2F', a3: '3D5A6C', a4: '8A6D1F', a5: '6B5B95', a6: '9DB0A1' },
    { n: 'Malam', bg: '15191E', bg2: '222930', fg: 'F4F1EA', fg2: 'B9C0C6', a1: 'E8705A', a2: 'A9BBC6', a3: '8FC0AE', a4: 'D9BC82', a5: 'B3B5E6', a6: '6C7982' }],
  judul: { u: 66, b: 1, spasi: -.01, lh: 1.02, jarak: 34 }, sudut: 6, sela: 34, padat: 28, bawah: 1.15, alas: 84,
  latar(k, j) { const W = k.W, H = k.H; return { isi: { g: [[0, 'bg'], [100, k.g ? 'bg-3' : 'bg']], sudut: 90 }, bentuk: j === 'isi' ? [bukit2(k, 0, H * .84, W, H * .16, 'tipis', { g: [[0, 'a6/26'], [100, 'a6/0']], sudut: 90 }, 5)] : [] }; },
  pahlawan(k, j) {
    const W = k.W, H = k.H, R = Math.min(W, H), s = k.s, m = (x, y, r) => ({ kunci: 'Bulan merah', bentuk: [bulat(x - r, y - r, 2 * r, 2 * r, { isi: 'a1' })] }), kb = (y0, a, b, o1, n) => ({ kunci: 'Kabut ' + b, alas: 1, bentuk: [bukit2(k, 0, H * y0, W, H * (1.02 - y0), a, { g: [[0, `a2/${o1}`], [62, `a2/${Math.round(o1 * .2)}`], [100, 'a2/0']], sudut: 90 }, n)] });
    const cap = (x, y, z) => ({ kunci: 'Cap', kel: 'cap', bentuk: [kotak(x, y, z, z, { r: z * .12, isi: 'a1', t: { alinea: [{ isi: (k.judulDeck || 'A').trim().charAt(0).toUpperCase() }], u: z * .62, b: 1, f: 'j', c: 'bg2', sisip: 0 } })] });
    if (j === 'sampul') return k.tegak ? [m(W * .68, H * .2, W * .15), kb(.6, 'g1', 1, 24, 4), kb(.7, 'g2', 2, 42, 3), kb(.8, 'g3', 3, 78, 4), cap(k.m, H * .06, 66 * s)] : [m(W * .76, H * .34, R * .17), kb(.56, 'g1', 1, 22, 5), kb(.67, 'g2', 2, 40, 4), kb(.78, 'g3', 3, 80, 5), cap(k.m, k.m * .8, 60 * s)];
    if (j === 'bab') return [m(W * .8, H * (k.tegak ? .2 : .4), R * .24), kb(.62, 'b1', 1, 26, 4), kb(.76, 'b2', 2, 52, 5)]; if (j === 'penutup') return [m(W * (k.tegak ? .5 : .74), H * (k.tegak ? .66 : .56), R * .2), kb(.66, 'p1', 1, 28, 4), kb(.76, 'p2', 2, 50, 3), kb(.86, 'p3', 3, 80, 5)]; if (j === 'kutipan') return [m(W * .87, H * .2, R * .09), kb(.76, 'k1', 1, 24, 5)];
    return [m(W * (.07 + .86 * k.maju), H * .945, 15 * s)];
  },
  sampul: (k) => k.tegak ? { x: k.m, y: k.H * .32, w: k.W - 2 * k.m, h: k.H * .34, u: 124, lh: .96, uSub: 36 } : { x: k.m, y: k.H * .2, w: k.W * .54, h: k.H * .44, jangkar: 't', u: 118, lh: .94, uSub: 36 }, penutup: (k) => ({ ...lukisan.sampul(k), y: k.H * (k.tegak ? .12 : .12), h: k.H * .5 }),
  bagian: (k) => ({ c: 'fg', c2: 'fg2', cN: 'a1', y: 0, h: k.H * .74, w: k.W * (k.tegak ? .84 : .56) }), bab: { isi: 'bg' },
  kartu(k, x, y, w, h, i, o = {}) { const s = k.s; if (o.utama) return [kotak(x, y, w, h, { r: 6 * s, isi: 'a2' })]; if (o.baris) return [garis(x, y + h + 3 * s, x + w, y + h + 3 * s, { garis: 'fg/16', tebal: 1.4 * s })]; return [kotak(x, y, w, h, { r: 6 * s, isi: 'bg2/72', garis: 'fg/16', tebal: 1.4 * s })]; }, selaBaris: 8,
  warnaKartu: (k, i, o = {}) => o.utama ? { j: diAtas('a2', k.pal), d: diAtas('a2', k.pal), a: diAtas('a2', k.pal) } : { j: 'fg', d: 'fg2', a: o.banding ? aks(i, 2) : null },
  wadah: (k, nama, x, y, s, i, wk) => [ikon(nama, x, y, s, wk?.a || (i % 3 === 0 ? 'a1' : 'a2'))],
  nomor: (k, n, x, y, s, i) => [bulat(x, y, s, s, { isi: i ? 'bg2' : 'a1', garis: i ? 'fg/35' : 'a1', tebal: 2 * k.s, t: { alinea: [{ isi: String(n) }], u: s * .56, b: 1, f: 'j', c: i ? 'fg' : 'bg2', sisip: 0 } })],
  sambung: (k, x1, y1, x2, y2) => [garis(x1, y1, x2, y2, { garis: 'fg/28', tebal: 1.8 * k.s })], angka: { c: (i) => (i ? 'a2' : 'a1'), u: 124 }, tabel: { kepala: 'a2', belang: 'a2/6', garis: 'fg/14', isi: 'bg2/80' }, linimasaC: (k, i) => (i ? 'a2' : 'a1'),
  kutipan: (k) => ({ x: k.m, y: k.H * .1, w: k.W * (k.tegak ? .86 : .78), h: k.H * .7, b: 1 }), gerak: { transisi: 'morph', butir: 'entrance_fade', judul: 'entrance_fade', lambat: 1 },
});
function bukit2(k, x, y, w, h, b, isi, n) { return jalur(x, y, w, h, D.bukitD(w, h, b, n), { isi }); }

const TOKOH = ['...kkkk...', '..kkkkkk..', '..ksssks..', '..ssssss..', '...ssss...', '.mmmmmmmm.', 'mmmmmmmmmm', 's.mmmmmm.s', '..bb..bb..', '..bb..bb..', '.kkk..kkk.'];
const KOIN = ['..oooo..', '.oyyyyo.', 'oyywwyyo', 'oyywyyyo', 'oyywyyyo', 'oyywyyyo', '.oyyyyo.', '..oooo..'], AWAN = ['....wwww......', '..wwwwwwww.ww.', '.wwwwwwwwwwwww', 'wwwwwwwwwwwwww', '.vvvvvvvvvvvv.'];
const pik = (kunci, baris, x, y, s, warna, o = {}) => { const g = D.pikselGambar(baris, 10); return { kunci, kel: /^Koin/.test(kunci) ? 'koin' : kunci, bentuk: Object.entries(g.d).map(([h, d]) => jalur(x, y, g.w / 10 * s, g.h / 10 * s, d, { vw: g.w, vh: g.h, isi: warna[h], ...o })) }; };
export const piksel = rakit({
  id: 'pixel-art', utuh: 1, nama: { id: 'Piksel', en: 'Pixel' }, ket: { id: 'Gim 8-bit', en: '8-bit game' }, huruf: { j: 'Jersey 20', i: 'Space Grotesk', m: 'Jersey 20' }, gelap: true, ikonGaya: 'fill',
  palet: [
    { n: 'Malam', bg: '191A38', bg2: '2A2C58', fg: 'FFFFFF', fg2: 'C6C8EE', a1: 'FFCB52', a2: '4CD4B0', a3: 'FF7F7F', a4: '6BB8FF', a5: 'D08CFF', a6: '9BDB5B', x: ['3FA66B', '2C7A52', '6B4A2E'] },
    { n: 'Siang', bg: 'CFEBFF', bg2: 'FFFFFF', fg: '16284A', fg2: '465C85', a1: 'E8731A', a2: '1B8F6A', a3: 'D8404F', a4: '1E72D0', a5: '8A4BD0', a6: '5E9C1F', x: ['63C74D', '3E8948', '9A6A3F'] },
    { n: 'Lava', bg: '2B1020', bg2: '46203A', fg: 'FFF5EC', fg2: 'E8C4C9', a1: 'FFB03B', a2: 'FF7A5C', a3: '6BE0D0', a4: 'FFE07A', a5: 'E58BFF', a6: '9BE36B', x: ['E0552E', 'A5331F', '5A1F1F'] }],
  judul: { u: 60, b: 0, spasi: 0, lh: 1.04, jarak: 30 }, sudut: 0, sela: 28, padat: 28, bawah: 1.34, alas: 96, ruangSudut: 110,
  latar(k, j) {
    const s = k.s, W = k.W, H = k.H, P = 12 * s, g = j === 'isi' ? H - 44 * s : H * .82, x = k.pal.x, r = [], b = [];
    let d = ''; const n = Math.ceil(W / (P * 4)); for (let i = 0; i < n; i++) d += `M${i * 4 * P} ${P}L${(i * 4 + 2) * P} ${P}L${(i * 4 + 2) * P} ${2 * P}L${i * 4 * P} ${2 * P}Z`;
    if (j !== 'isi' && k.pal.bg !== 'CFEBFF') { let t = ''; const rr = [[.08, .12], [.2, .3], [.33, .08], [.46, .22], [.57, .1], [.7, .34], [.82, .08], [.93, .24], [.14, .5], [.52, .42], [.9, .52], [.38, .55]]; rr.forEach(([u, v], i) => { const q = (i % 3 ? 5 : 8) * s; t += `M${u * W} ${v * H}L${u * W + q} ${v * H}L${u * W + q} ${v * H + q}L${u * W} ${v * H + q}Z`; }); b.push(jalur(0, 0, W, H, t, { isi: 'fg/70' })); }
    b.push(kotak(0, g, W, H - g, { isi: x ? x[2] : 'bg2' }), kotak(0, g, W, P * 2, { isi: x ? x[0] : 'a2' }), jalur(0, g, W, P * 2, d, { isi: x ? x[1] : 'a2-20', vw: W, vh: P * 2 })); return { isi: 'bg', bentuk: b };
  },
  pahlawan(k, j, ke) {
    const s = k.s, W = k.W, H = k.H, isi = j === 'isi', g = isi ? H - 44 * s : H * .82, w = { k: k.pal.bg === 'CFEBFF' ? '5B3A29' : '3B2A5C', s: 'FFD2A6', m: 'a3', b: 'a4' }, p = isi ? 4 * s : 13 * s * (k.tegak ? .85 : 1), kn = { o: 'a1-25', y: 'a1', w: 'FFF6D6' };
    const tk = (x) => pik('Tokoh', TOKOH, x, g - 11 * p, p, w), ko = (x, y, q, i) => pik('Koin ' + i, KOIN, x, y, q, kn), aw = (x, y, q, i) => pik('Awan ' + i, AWAN, x, y, q, { w: 'fg/92', v: 'fg/45' });
    if (j === 'sampul') return k.tegak ? [aw(W * .1, H * .08, 14 * s, 1), aw(W * .6, H * .16, 10 * s, 2), ko(W * .34, H * .6, 11 * s, 1), ko(W * .5, H * .56, 11 * s, 2), ko(W * .66, H * .6, 11 * s, 3), tk(W * .42)] : [aw(W * .6, H * .1, 13 * s, 1), aw(W * .8, H * .28, 9 * s, 2), ko(W * .62, H * .5, 9 * s, 1), ko(W * .72, H * .42, 9 * s, 2), ko(W * .82, H * .5, 9 * s, 3), tk(W * .69)];
    if (j === 'bab') return k.tegak ? [aw(W * .62, H * .05, 12 * s, 1), ko(W * .7, H * .6, 17 * s, 1), tk(W * .4)] : [aw(W * .64, H * .12, 12 * s, 1), ko(W * .8, H * .34, 17 * s, 1), tk(W * .7)];
    if (j === 'penutup') return k.tegak ? [aw(W * .6, H * .06, 12 * s, 1), ko(W * .52, H * .58, 12 * s, 1), ko(W * .68, H * .54, 12 * s, 2), ko(W * .84, H * .58, 12 * s, 3), tk(W * .44)] : [aw(W * .58, H * .1, 12 * s, 1), ko(W * .7, H * .3, 12 * s, 1), ko(W * .8, H * .24, 12 * s, 2), ko(W * .9, H * .3, 12 * s, 3), tk(W * .8)];
    if (j === 'kutipan') return [ko(W - k.m - 64 * s, k.m * .8, 8 * s, 1), tk(W * .84)]; return [ko(W - k.m - 48 * s, k.m * .82, 6 * s, 1), tk(W * (.03 + .88 * k.maju))];
  },
  sampul: (k) => k.tegak ? { x: k.m, y: k.H * (k.persegi ? .19 : .24), w: k.W - 2 * k.m, h: k.H * (k.persegi ? .42 : .32), u: 116, lh: .98, b: 0 } : { x: k.m, y: k.H * .08, w: k.W * .52, h: k.H * .7, jangkar: 't', u: 112, lh: .96, b: 0 }, bagian: (k) => ({ c: 'fg', c2: 'fg2', cN: 'a1', y: 0, h: k.H * .8, w: k.W * (k.tegak ? .84 : .58) }), bab: { isi: 'bg' },
  kartu(k, x, y, w, h, i, o = {}) { const s = k.s, p = 6 * s, c = o.utama ? 'a1' : 'bg2'; return [jalur(x, y, w, h, D.pikselKotakD(w, h, p), { isi: o.utama ? 'fg' : aks(i) }), jalur(x + p, y + p, w - 2 * p, h - 2 * p, D.pikselKotakD(w - 2 * p, h - 2 * p, p), { isi: c })]; },
  warnaKartu: (k, i, o = {}) => o.utama ? { j: 'bg', d: 'bg', a: 'bg' } : { j: 'fg', d: 'fg2', a: o.banding ? aks(i) : null },
  wadah: (k, nama, x, y, s, i, wk) => wk?.a ? [ikon(nama, x, y, s, wk.a)] : [jalur(x, y, s, s, D.pikselKotakD(s, s, s / 13), { isi: aks(i) }), ikon(nama, x + s * .2, y + s * .2, s * .6, k.g.gelap && k.pal.bg !== 'CFEBFF' ? 'bg' : 'bg2')],
  nomor: (k, n, x, y, s, i) => [jalur(x, y, s, s, D.pikselKotakD(s, s, s / 13), { isi: aks(i) }), teks(x, y, s, s, String(n), { f: 'j', b: 1, u: s * .58, c: diAtas(aks(i), k.pal), rata: 'c', jangkar: 't', lh: 1 })],
  sambung: (k, x1, y1, x2, y2) => { const q = 9 * k.s, L = Math.max(x2 - x1, y2 - y1), h = x2 - x1 > y2 - y1; let d = ''; for (let t = 0; t + q <= L; t += q * 2.2) d += h ? `M${t} 0L${t + q} 0L${t + q} ${q}L${t} ${q}Z` : `M0 ${t}L${q} ${t}L${q} ${t + q}L0 ${t + q}Z`; return [jalur(x1 - (h ? 0 : q / 2), y1 - (h ? q / 2 : 0), h ? L : q, h ? q : L, d, { isi: 'fg/55' })]; },
  angka: { u: 104 }, tabel: { kepala: 'a1', kepalaC: null, belang: 'fg/6', garis: 'fg/14', isi: 'bg2' }, grafik: { r: 0, kisi: 'fg/16' }, bingkai: (k) => ({ garis: 'a1', tebal: 6 * k.s }),
  lawan: (k, x, y, d) => [jalur(x, y, d, d, D.pikselKotakD(d, d, d / 13), { isi: 'a1' }), teks(x, y, d, d, 'VS', { f: 'j', b: 1, u: d * .42, c: diAtas('a1', k.pal), rata: 'c', jangkar: 't', lh: 1 })], halaman: (k) => ({ x: k.W - k.m - 90 * k.s, y: k.H - 34 * k.s + 4 * k.s, w: 90 * k.s, h: 26 * k.s, rata: 'r', c: 'FFFFFF', u: 20 * k.s, f: 'm' }),
  kutipan: (k) => ({ x: k.m, y: k.H * .08, w: k.W * (k.tegak ? .86 : .8), h: k.H * .68, b: 0 }), gerak: { transisi: 'morph', butir: 'entrance_appear', judul: 'entrance_appear', bab: 'dissolve' },
});
