// Keluaran kanvas: tekstur transisi, gambar PNG/JPG, dan PDF. Bentuknya sama persis dengan svg.js.
import { cssWarna } from './warna.js';
import { susunBaris } from './bentuk.js';
import { jalurPx, kotakD, kotakTeks } from './svg.js';
import { tebalNyata, lebarHuruf } from './ukur.js';

const P2 = new Map(), jalan = (d) => { let p = P2.get(d); if (!p) { if (P2.size > 3000) P2.clear(); P2.set(d, p = new Path2D(d)); } return p; };
function isian(ctx, isi, p, K) {
  if (typeof isi === 'string') return cssWarna(isi, K.pal, p.op ?? 1); let g;
  if (isi.r) g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  else { const a = (isi.sudut || 0) * Math.PI / 180, cx = p.x + p.w / 2, cy = p.y + p.h / 2, dx = Math.cos(a), dy = Math.sin(a), L = (Math.abs(p.w * dx) + Math.abs(p.h * dy)) / 2; g = ctx.createLinearGradient(cx - dx * L, cy - dy * L, cx + dx * L, cy + dy * L); }
  for (const [o, c] of isi.g || isi.r) g.addColorStop(Math.max(0, Math.min(1, o / 100)), cssWarna(c, K.pal, p.op ?? 1)); return g;
}
function cat(ctx, d, p, K, skala) {
  const j = jalan(d), b = p.bayang; ctx.save();
  if (p.isi) {
    if (b) { ctx.shadowColor = cssWarna(b.c, K.pal); ctx.shadowBlur = (b.b || 0) * skala; ctx.shadowOffsetX = (b.x || 0) * skala; ctx.shadowOffsetY = (b.y || 0) * skala; }
    ctx.fillStyle = isian(ctx, p.isi, p, K);
    if (p.isi.r) { // gradien bundar lonjong: isi lewat potongan jalur
      ctx.save(); ctx.clip(j, p.lubang ? 'evenodd' : 'nonzero'); ctx.translate(p.x + p.w * (p.isi.px ?? .5), p.y + p.h * (p.isi.py ?? .5)); ctx.scale(Math.max(.01, p.w * .7071), Math.max(.01, p.h * .7071)); ctx.fillRect(-4, -4, 8, 8); ctx.restore();
    } else ctx.fill(j, p.lubang ? 'evenodd' : 'nonzero');
    ctx.shadowColor = 'transparent';
  }
  if (p.garis) goresan(ctx, j, p, K); ctx.restore();
}
function goresan(ctx, j, p, K, ujung) {
  const t = p.tebal ?? 2; ctx.strokeStyle = cssWarna(p.garis, K.pal, p.op ?? 1); ctx.lineWidth = t; ctx.lineCap = ujung || (p.siku ? 'butt' : 'round'); ctx.lineJoin = p.siku ? 'miter' : 'round';
  ctx.setLineDash(p.putus ? (p.putus === 'titik' ? [0, t * 2.4] : [t * 4, t * 3]) : []); ctx.stroke(j); ctx.setLineDash([]);
}
const adaSpasi = typeof CanvasRenderingContext2D !== 'undefined' && 'letterSpacing' in CanvasRenderingContext2D.prototype;
function tulisan(ctx, t, K) {
  const { baris } = susunBaris(t, K.F); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  for (const b of baris) {
    if (b.butir) { ctx.fillStyle = cssWarna(b.butir.c, K.pal); ctx.beginPath(); ctx.arc(b.butir.x + b.u * .28, b.y - b.u * .3, b.u * .13, 0, 7); ctx.fill(); }
    const huruf = (r) => `${t.miring ? 'italic ' : ''}${tebalNyata(b.f, b.b || r.b) ? 700 : 400} ${b.u}px "${b.f}", ${K.cadang || 'sans-serif'}`, sp = (b.spasi || 0) * b.u, pot = b.r.map((r) => { ctx.font = huruf(r); if (adaSpasi) ctx.letterSpacing = sp + 'px'; return { r, w: adaSpasi || !sp ? ctx.measureText(r.s).width : [...r.s].reduce((a, c) => a + lebarHuruf(c, b.f, b.b || r.b, b.u, b.spasi) / 1.015, 0) }; }), W = pot.reduce((a, q) => a + q.w, 0);
    const tulis = (dx, dy, warna) => { let x = b.x + dx - (b.rata === 'c' ? W / 2 : b.rata === 'r' ? W : 0); for (const { r, w } of pot) { ctx.font = huruf(r); ctx.fillStyle = warna || cssWarna(r.h ? t.cSorot || 'a1' : b.c, K.pal, r.h ? 1 : t.op ?? 1); if (adaSpasi || !sp) { if (adaSpasi) ctx.letterSpacing = sp + 'px'; ctx.fillText(r.s, x, b.y + dy); } else { let q = x; for (const c of r.s) { ctx.fillText(c, q, b.y + dy); q += lebarHuruf(c, b.f, b.b || r.b, b.u, b.spasi) / 1.015; } } x += w; } };
    for (const g of t.geser || []) tulis(g.x, g.y, cssWarna(g.c, K.pal)); tulis(0, 0);
  }
  if (adaSpasi) ctx.letterSpacing = '0px';
}
export function gambarBentuk(ctx, p, K, skala = 1) {
  ctx.save(); if (p.putar) { const x = p.x + p.w / 2, y = p.y + p.h / 2; ctx.translate(x, y); ctx.rotate(p.putar * Math.PI / 180); ctx.translate(-x, -y); } if (p.balik) { ctx.translate(p.balik === 'h' ? 2 * p.x + p.w : 0, p.balik === 'v' ? 2 * p.y + p.h : 0); ctx.scale(p.balik === 'h' ? -1 : 1, p.balik === 'v' ? -1 : 1); }
  if (p.j === 'kotak') cat(ctx, kotakD(p.x, p.y, p.w, p.h, p.r), p, K, skala);
  else if (p.j === 'bulat') { const a = p.w / 2, b = p.h / 2; cat(ctx, `M${p.x} ${p.y + b}a${a} ${b} 0 1 1 ${p.w} 0a${a} ${b} 0 1 1 ${-p.w} 0z`, p, K, skala); }
  else if (p.j === 'jalur') cat(ctx, jalurPx(p), p, K, skala);
  else if (p.j === 'garis') {
    goresan(ctx, jalan(`M${p.x1} ${p.y1}L${p.x2} ${p.y2}`), p, K, p.putus === 'titik' || p.bulat ? 'round' : 'butt'); const u = (x, y, a) => { const L = 9 * Math.max(1, p.tebal / 2.4), q = L * .62, c = Math.cos(a), d = Math.sin(a); ctx.fillStyle = cssWarna(p.garis, K.pal); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - L * c + q * d, y - L * d - q * c); ctx.lineTo(x - L * c - q * d, y - L * d + q * c); ctx.fill(); }, a = Math.atan2(p.y2 - p.y1, p.x2 - p.x1); if (p.ujung) u(p.x2, p.y2, a); if (p.pangkal) u(p.x1, p.y1, a + Math.PI);
  } else if (p.j === 'ikon') { const d = K.ikon?.(p.nama, p.gaya || K.ikonGaya || 'bold'); if (d) { ctx.translate(p.x, p.y); ctx.scale(p.w / 256, p.h / 256); if (Array.isArray(d)) { ctx.fillStyle = cssWarna(p.warna2 || p.warna, K.pal, p.warna2 ? 1 : .24); ctx.fill(jalan(d[0])); } ctx.fillStyle = cssWarna(p.warna, K.pal); ctx.fill(jalan(Array.isArray(d) ? d[1] : d)); } }
  else if (p.j === 'gambar') {
    const g = K.gambar?.(p.id), j = jalan(p.d ? jalurPx({ ...p, vw: p.vw || p.w, vh: p.vh || p.h }) : kotakD(p.x, p.y, p.w, p.h, p.r)); ctx.save(); ctx.clip(j);
    if (g?.el) { const s = Math.max(p.w / g.w, p.h / g.h), w = g.w * s, h = g.h * s; ctx.drawImage(g.el, p.x + (p.w - w) / 2, p.y + (p.h - h) / 2, w, h); } else { ctx.fillStyle = cssWarna('fg2/20', K.pal); ctx.fillRect(p.x, p.y, p.w, p.h); } ctx.restore(); if (p.garis) goresan(ctx, j, p, K);
  } else if (p.j === 'teks') tulisan(ctx, p, K);
  if (p.t) tulisan(ctx, kotakTeks(p), K); ctx.restore();
}
export const nomorTeks = (a, i) => { const n = a.nomor; return n && { j: 'teks', x: n.x, y: n.y, w: n.w, h: n.h, alinea: [{ isi: [{ s: String(i + 1) }] }], f: n.f || 'i', u: n.u, b: 0, c: n.c, rata: n.rata, jangkar: 't', lh: 1.2, spasi: 0, jarak: 0 }; };
// o: { lebar, i (nomor slide), saring(objek), latar: false, isi: false, kanvas }
export function lukisSlide(a, K, o = {}) {
  const s = (o.lebar || a.w) / a.w, c = o.kanvas || document.createElement('canvas'); c.width = Math.round(a.w * s); c.height = Math.round(a.h * s); const ctx = c.getContext('2d'); ctx.setTransform(c.width / a.w, 0, 0, c.height / a.h, 0, 0); ctx.clearRect(0, 0, a.w, a.h);
  if (o.latar !== false) { gambarBentuk(ctx, { j: 'kotak', x: 0, y: 0, w: a.w, h: a.h, isi: a.isiLatar }, K, s); for (const p of a.latar) gambarBentuk(ctx, p, K, s); }
  if (o.isi !== false) { for (const x of a.objek) if (!o.saring || o.saring(x)) for (const p of x.bentuk) gambarBentuk(ctx, p, K, s); const n = o.i != null && nomorTeks(a, o.i); if (n) gambarBentuk(ctx, n, K, s); } return c;
}
