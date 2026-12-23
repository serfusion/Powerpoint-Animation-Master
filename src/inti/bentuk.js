// Bentuk dasar slide. Satu daftar bentuk dipakai tiga keluaran: SVG (panggung), kanvas (gambar, transisi), dan PowerPoint.
import { bungkus, uraiGaya } from './ukur.js';

export const kotak = (x, y, w, h, o = {}) => ({ j: 'kotak', x, y, w, h, ...o });          // o: r, isi, garis, tebal, putus, bayang, putar, t (teks di dalam)
export const bulat = (x, y, w, h = w, o = {}) => (typeof h === 'object' ? { j: 'bulat', x, y, w, h: w, ...h } : { j: 'bulat', x, y, w, h, ...o });
export const garis = (x1, y1, x2, y2, o = {}) => ({ j: 'garis', x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1), x1, y1, x2, y2, tebal: 2, garis: 'fg', ...o });
// jalur: d ditulis dalam satuan vw x vh lalu dipetakan ke kotak x,y,w,h
export const jalur = (x, y, w, h, d, o = {}) => ({ j: 'jalur', x, y, w, h, d, vw: o.vw || w, vh: o.vh || h, ...o });
export const ikon = (nama, x, y, s, warna, o = {}) => ({ j: 'ikon', nama, x, y, w: s, h: s, warna, ...o });
export const gambar = (id, x, y, w, h, o = {}) => ({ j: 'gambar', id, x, y, w, h, ...o });

// teks: f huruf ('j' judul, 'i' isi, 'm' mono/label), u ukuran, c warna, rata l|c|r, jangkar a|t|b (atas, tengah, bawah)
export function teks(x, y, w, h, isi, o = {}) {
  const alinea = (Array.isArray(isi) && (isi.length === 0 || isi[0]?.isi != null) ? isi : [{ isi }]).map((p) => ({ ...p, isi: uraiGaya(p.isi) }));
  return { j: 'teks', x, y, w, h, alinea, f: 'i', u: 24, b: 0, c: 'fg', rata: 'l', jangkar: 'a', lh: 1.25, spasi: 0, jarak: 0, ...o };
}
// Baris-baris siap gambar: [{ x, y (garis dasar), u, r:[{s,b,h}], c, f }]
// PowerPoint memakai tinggi baris 1,2 x ukuran huruf untuk semua huruf; letak garis dasar mengikuti aturan yang sama.
export const BARIS = 1.2;
export function susunBaris(t, F) {
  const out = [], kel = F[t.f] || F.i; let tinggi = 0; const kelompok = [];
  t.alinea.forEach((p, i) => {
    const u = p.u || t.u, b = p.b ?? t.b, f = F[p.f || t.f] || kel, masuk = p.butir ? u * 1.05 : 0, lh = p.lh || t.lh;
    const l = bungkus(p.isi, { f, b, u, spasi: t.spasi, w: t.w - masuk }); const sela = i ? (p.jarak ?? t.jarak) : 0;
    kelompok.push({ p, u, b, f, masuk, l, lh, sela }); tinggi += sela + l.length * u * lh;
  });
  let y = t.jangkar === 't' ? t.y + (t.h - tinggi) / 2 : t.jangkar === 'b' ? t.y + t.h - tinggi : t.y;
  kelompok.forEach((k, n) => {
    y += k.sela;
    k.l.forEach((b, i) => {
      const tb = k.u * k.lh, dasar = y + (k.lh < BARIS ? tb * .8 : tb - .2 * k.u), rata = k.p.rata || t.rata;
      const x = rata === 'c' ? t.x + k.masuk + (t.w - k.masuk) / 2 : rata === 'r' ? t.x + t.w : t.x + k.masuk;
      out.push({ n, x, y: dasar, atas: y, tb, w: b.w, u: k.u, b: k.b, f: k.f, r: b.r, rata, c: k.p.c || t.c, spasi: t.spasi, butir: i === 0 && k.p.butir ? { x: t.x, c: k.p.butirC || k.p.c || t.c } : null });
      y += tb;
    });
  });
  return { baris: out, tinggi };
}

// Objek slide: kumpulan bentuk yang bergerak bersama (menjadi satu grup di PowerPoint).
export function objek(nama, peran, bentuk, o = {}) {
  bentuk = bentuk.flat(9).filter(Boolean); let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
  for (const p of bentuk) { a = Math.min(a, p.x); b = Math.min(b, p.y); c = Math.max(c, p.x + p.w); d = Math.max(d, p.y + p.h); }
  return { nama, peran, bentuk, x: a, y: b, w: c - a, h: d - b, ...o };
}

// Perbesar/perkecil bentuk terhadap satu titik (tebal garis tetap).
export function skalaBentuk(p, f, cx, cy) {
  const X = (v) => cx + (v - cx) * f, Y = (v) => cy + (v - cy) * f, q = { ...p, x: X(p.x), y: Y(p.y), w: p.w * f, h: p.h * f }; if (p.j === 'garis') Object.assign(q, { x1: X(p.x1), y1: Y(p.y1), x2: X(p.x2), y2: Y(p.y2) });
  if (p.r) q.r = p.r * f; if (p.t) q.t = { ...p.t, u: p.t.u * f }; if (p.j === 'teks') q.u = p.u * f; return q;
}

// Bilangan acak berbenih: hiasan selalu sama setiap kali digambar.
export function acak(benih) { let s = 0; for (const c of String(benih)) s = (s * 31 + c.charCodeAt(0)) >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// Bentuk siap pakai PowerPoint (nama preset + jalur pratinjau dalam satuan 0..w, 0..h)
export function pra(nama, x, y, w, h, o = {}) {
  const a = o.adj; let d;
  if (nama === 'chevron') { const k = Math.min(w, h) * (a ?? .5); d = `M0 0L${w - k} 0L${w} ${h / 2}L${w - k} ${h}L0 ${h}L${k} ${h / 2}Z`; }
  else if (nama === 'homePlate') { const k = Math.min(w, h) * (a ?? .5); d = `M0 0L${w - k} 0L${w} ${h / 2}L${w - k} ${h}L0 ${h}Z`; }
  else if (nama === 'triangle') d = `M${w * (a ?? .5)} 0L${w} ${h}L0 ${h}Z`;
  else if (nama === 'rtTriangle') d = `M0 0L${w} ${h}L0 ${h}Z`;
  else if (nama === 'diamond') d = `M${w / 2} 0L${w} ${h / 2}L${w / 2} ${h}L0 ${h / 2}Z`;
  else if (nama === 'hexagon') { const k = Math.min(w, h) * (a ?? .25); d = `M0 ${h / 2}L${k} 0L${w - k} 0L${w} ${h / 2}L${w - k} ${h}L${k} ${h}Z`; }
  else if (nama === 'trapezoid') { const k = Math.min(w, h) * (a ?? .25); d = `M0 ${h}L${k} 0L${w - k} 0L${w} ${h}Z`; }
  else if (nama === 'rightArrow') { const k = Math.min(h / 2, w) * 1, p = h * .25; d = `M0 ${p}L${w - k} ${p}L${w - k} 0L${w} ${h / 2}L${w - k} ${h}L${w - k} ${h - p}L0 ${h - p}Z`; }
  else if (nama === 'round2SameRect') { const k = Math.min(w, h) * (a ?? .5), q = k * .5523; d = `M0 ${h}L0 ${k}C0 ${k - q} ${k - q} 0 ${k} 0L${w - k} 0C${w - k + q} 0 ${w} ${k - q} ${w} ${k}L${w} ${h}Z`; }
  else throw new Error('preset ' + nama);
  return { j: 'jalur', pra: nama, adj: a, x, y, w, h, vw: w, vh: h, d, ...o };
}
export const lingkarD = (cx, cy, r) => { const k = r * .5523; return `M${cx - r} ${cy}C${cx - r} ${cy - k} ${cx - k} ${cy - r} ${cx} ${cy - r}C${cx + k} ${cy - r} ${cx + r} ${cy - k} ${cx + r} ${cy}C${cx + r} ${cy + k} ${cx + k} ${cy + r} ${cx} ${cy + r}C${cx - k} ${cy + r} ${cx - r} ${cy + k} ${cx - r} ${cy}Z`; };
