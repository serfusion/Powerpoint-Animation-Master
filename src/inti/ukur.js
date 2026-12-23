// Ukuran tulisan dari tabel lebar huruf (data/huruf.json), jadi pemenggalan baris di pratinjau sama dengan di PowerPoint
// dan bisa dihitung sebelum huruf selesai dimuat.
import H from '../../data/huruf.json';
const LONGGAR = 1.015;            // sedikit kelonggaran supaya PowerPoint tidak pernah memenggal lebih banyak
// Huruf yang memang sudah berat tidak pernah ditebalkan lagi (tebal buatan membuatnya kotor).
const BERAT = new Set(['Archivo Black', 'Bevan']);
export const tebalNyata = (kel, b) => (b && !BERAT.has(kel) ? 1 : 0);
const peta = new Map();
function huruf(kel, tebal) {
  tebal = tebalNyata(kel, tebal);
  const k = kel + (tebal ? '|b' : ''); let t = peta.get(k); if (t) return t;
  const d = H[kel] || H.Inter, u = (tebal && d.b) || d.r, m = new Map(); let i = 0;
  for (let c = 0x20; c < 0x7F; c++) m.set(c, u.l[i++]); for (let c = 0xA0; c < 0x180; c++) m.set(c, u.l[i++]);
  for (const x in u.x) m.set(parseInt(x, 16), u.x[x]);
  for (const [c, l] of m) if (l < 0) m.delete(c);
  t = { ...u, m, semu: tebal && !d.b }; peta.set(k, t); return t;
}
export const adaTebal = (kel) => !!(H[kel] && H[kel].b);
export const DAFTAR_HURUF = Object.keys(H);
const luar = (c) => c >= 0x1100 && (c <= 0x115F || (c >= 0x2E80 && c <= 0xA4CF) || (c >= 0xAC00 && c <= 0xD7A3) || (c >= 0xF900 && c <= 0xFAFF) || (c >= 0xFE30 && c <= 0xFE6F) || (c >= 0xFF00 && c <= 0xFF60)) ? 1000 : c >= 0x1F000 ? 1250 : c === 0x200D || (c >= 0x300 && c < 0x370) || (c >= 0xFE00 && c <= 0xFE0F) ? 0 : 600;
export function lebarHuruf(s, kel, tebal, u, spasi = 0) {
  const t = huruf(kel, tebal); let n = 0, j = 0;
  for (const ch of s) { const c = ch.codePointAt(0); n += t.m.get(c) ?? luar(c); j++; }
  return (n / 1000 * u * (t.semu ? 1.03 : 1) + j * spasi * u) * LONGGAR;
}
export const tinggiAsli = (kel, tebal) => { const t = huruf(kel, tebal); return t.n + t.t + t.s; };
export const metrik = (kel, tebal) => { const t = huruf(kel, tebal); return { naik: t.n, turun: t.t, sela: t.s, kapital: t.k }; };

// Teks bergaya: "**tebal**" dan "==sorot==" menjadi potongan [{s,b,h}]
export function uraiGaya(s) {
  if (Array.isArray(s)) return s; s = String(s ?? ''); const out = []; const re = /\*\*(.+?)\*\*|==(.+?)==/g; let i = 0, m;
  while ((m = re.exec(s))) { if (m.index > i) out.push({ s: s.slice(i, m.index) }); out.push(m[1] != null ? { s: m[1], b: 1 } : { s: m[2], h: 1 }); i = m.index + m[0].length; }
  if (i < s.length || !out.length) out.push({ s: s.slice(i) }); return out;
}
export const polos = (s) => uraiGaya(s).map((r) => r.s).join('');

// Penggal menjadi baris. Hasil: [{ w, r:[{s,b,h}] }]
export function bungkus(isi, { f, b = 0, u, spasi = 0, w }) {
  w += .4; // selisih pembulatan tidak boleh memotong kata yang pas-pasan
  const potong = uraiGaya(isi), baris = []; let kini = [], lebar = 0;
  const dorong = () => { while (kini.length && /^\s*$/.test(kini[kini.length - 1].s)) { lebar -= kini[kini.length - 1].w; kini.pop(); } const r = []; for (const k of kini) { const z = r[r.length - 1]; if (z && !!z.b === !!k.b && !!z.h === !!k.h) z.s += k.s; else r.push({ s: k.s, b: k.b, h: k.h }); } if (r.length) r[r.length - 1].s = r[r.length - 1].s.trimEnd(); baris.push({ w: lebar, r }); kini = []; lebar = 0; };
  for (const p of potong) {
    const tebal = b || p.b;
    for (const bag of p.s.split(/(\n)|(\s+)|([\u2E80-\u9FFF\uAC00-\uD7A3\uFF00-\uFF60])/).filter((x) => x != null && x !== '')) {
      if (bag === '\n') { dorong(); continue; }
      let l = lebarHuruf(bag, f, tebal, u, spasi); const kosong = /^\s+$/.test(bag);
      if (kosong && !kini.length) continue;
      if (!kosong && lebar + l > w && kini.length) dorong();
      if (!kosong && l > w) { // kata sangat panjang: penggal per huruf
        let s = ''; for (const ch of bag) { if (lebarHuruf(s + ch, f, tebal, u, spasi) > w && s) { kini.push({ s, b: p.b, h: p.h, w: 0 }); lebar = lebarHuruf(s, f, tebal, u, spasi); dorong(); s = ''; } s += ch; }
        l = lebarHuruf(s, f, tebal, u, spasi); kini.push({ s, b: p.b, h: p.h, w: l }); lebar = l; continue;
      }
      kini.push({ s: bag, b: p.b, h: p.h, w: l }); lebar += l;
    }
  }
  if (kini.length || !baris.length) dorong(); return baris;
}
// Lebar kata terpanjang (supaya judul tidak pernah terpenggal di tengah kata).
export const kataTerpanjang = (isi, f, b, u, spasi = 0) => Math.max(0, ...uraiGaya(isi).flatMap((p) => p.s.split(/[\s\u2E80-\u9FFF]+/).map((k) => lebarHuruf(k, f, b || p.b, u, spasi))));

// Cari ukuran terbesar yang muat di kotak w x h.
export function pas(isi, { f, b = 0, w, h, max, min, lh = 1.2, spasi = 0, baris: maks = 99 }) {
  let u = max, l; const langkah = Math.max(.5, max / 60);
  for (; ; u -= langkah) {
    u = Math.round(Math.max(u, min) * 10) / 10; // yang diukur harus sama persis dengan yang dipakai
    l = bungkus(isi, { f, b, u, spasi, w });
    const muat = l.length <= maks && l.length * u * lh <= h + .5 && kataTerpanjang(isi, f, b, u, spasi) <= w;
    if (muat || u <= min + .05) return { u, baris: l.length, h: l.length * u * lh, w: Math.max(...l.map((x) => x.w)), muat };
  }
}
// Lebar tersempit yang jumlah barisnya tetap sama: baris judul jadi seimbang, tidak menyisakan satu kata.
export function seimbang(isi, { f, b = 0, u, spasi = 0, w, maks = 4 }) {
  const n = bungkus(isi, { f, b, u, spasi, w }).length; if (n < 2 || n > maks) return w;
  let a = Math.max(kataTerpanjang(isi, f, b, u, spasi), w / n * .9), c = w; for (let i = 0; i < 12; i++) { const m = (a + c) / 2; if (bungkus(isi, { f, b, u, spasi, w: m }).length > n) a = m; else c = m; } return Math.min(w, Math.ceil(c) + 2);
}
export const tinggiTeks = (isi, o) => bungkus(isi, o).length * o.u * (o.lh || 1.2);
