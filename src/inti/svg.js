// Keluaran SVG: panggung, gambar kecil slide, dan kartu gaya.
import { cssWarna, hexWarna, uraiWarna } from './warna.js';
import { uraiJalur, tulisJalur } from './jalur.js';
import { susunBaris } from './bentuk.js';
import { tebalNyata } from './ukur.js';
let no = 0;
const N = (n) => +(+n).toFixed(2);
const X = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ingat = new Map();
// Jalur dalam satuan piksel slide (skala sudah diterapkan, tebal garis tidak ikut melar).
export function jalurPx(p) {
  const k = p.d + '|' + p.x + ',' + p.y + ',' + p.w + ',' + p.h + ',' + p.vw + ',' + p.vh; let v = ingat.get(k); if (v) return v;
  const sx = p.w / p.vw, sy = p.h / p.vh; v = tulisJalur(uraiJalur(p.d).map((s) => [s[0], ...s.slice(1).map((n, i) => (i % 2 ? p.y + n * sy : p.x + n * sx))]), 2);
  if (ingat.size > 4000) ingat.clear(); ingat.set(k, v); return v;
}
export const kotakD = (x, y, w, h, r) => { r = Math.min(r || 0, w / 2, h / 2); return r ? `M${N(x + r)} ${N(y)}h${N(w - 2 * r)}a${r} ${r} 0 0 1 ${r} ${r}v${N(h - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${r}h${N(-(w - 2 * r))}a${r} ${r} 0 0 1 ${-r} ${-r}v${N(-(h - 2 * r))}a${r} ${r} 0 0 1 ${r} ${-r}z` : `M${N(x)} ${N(y)}h${N(w)}v${N(h)}h${N(-w)}z`; };

function isian(isi, p, K, defs) {
  if (!isi) return 'none'; if (typeof isi === 'string') return cssWarna(isi, K.pal, p.op ?? 1);
  const id = 'g' + (++no), s = (isi.g || isi.r).map(([o, c]) => `<stop offset="${o}%" stop-color="#${hexWarna(c, K.pal)}" stop-opacity="${+(uraiWarna(c).a * (p.op ?? 1)).toFixed(3)}"/>`).join('');
  if (isi.r) { const cx = p.x + p.w * (isi.px ?? .5), cy = p.y + p.h * (isi.py ?? .5); defs.push(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(${N(cx)} ${N(cy)}) scale(${N(p.w * .7071)} ${N(p.h * .7071)})">${s}</radialGradient>`); }
  else { const a = (isi.sudut || 0) * Math.PI / 180, cx = p.x + p.w / 2, cy = p.y + p.h / 2, dx = Math.cos(a), dy = Math.sin(a), L = (Math.abs(p.w * dx) + Math.abs(p.h * dy)) / 2; defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${N(cx - dx * L)}" y1="${N(cy - dy * L)}" x2="${N(cx + dx * L)}" y2="${N(cy + dy * L)}">${s}</linearGradient>`); }
  return `url(#${id})`;
}
function atribut(p, K, defs) {
  let s = `fill="${isian(p.isi, p, K, defs)}"`;
  if (p.garis) { s += ` stroke="${cssWarna(p.garis, K.pal, p.op ?? 1)}" stroke-width="${N(p.tebal ?? 2)}"`; if (p.putus) s += ` stroke-dasharray="${p.putus === 'titik' ? `0 ${N((p.tebal ?? 2) * 2.4)}` : `${N((p.tebal ?? 2) * 4)} ${N((p.tebal ?? 2) * 3)}`}"`; s += p.siku ? ' stroke-linejoin="miter"' : ' stroke-linecap="round" stroke-linejoin="round"'; }
  if (p.bayang) { const b = p.bayang, id = 'f' + (++no), m = (b.b || 0) * 2 + Math.max(Math.abs(b.x || 0), Math.abs(b.y || 0)) + 4; defs.push(`<filter id="${id}" filterUnits="userSpaceOnUse" x="${N(p.x - m)}" y="${N(p.y - m)}" width="${N(p.w + 2 * m)}" height="${N(p.h + 2 * m)}"><feDropShadow dx="${N(b.x || 0)}" dy="${N(b.y || 0)}" stdDeviation="${N((b.b || 0) / 2)}" flood-color="#${hexWarna(b.c, K.pal)}" flood-opacity="${uraiWarna(b.c).a}"/></filter>`); s += ` filter="url(#${id})"`; }
  return s;
}
const putar = (p) => (p.putar || p.balik ? ` transform="${p.putar ? `rotate(${p.putar} ${N(p.x + p.w / 2)} ${N(p.y + p.h / 2)})` : ''}${p.balik ? ` translate(${p.balik === 'h' ? N(2 * p.x + p.w) : 0} ${p.balik === 'v' ? N(2 * p.y + p.h) : 0}) scale(${p.balik === 'h' ? -1 : 1} ${p.balik === 'v' ? -1 : 1})` : ''}"` : '');

export const kotakTeks = (p) => { const t = p.t, s = t.sisip ?? 6; return { u: 24, b: 0, c: 'fg', f: 'i', rata: 'c', jangkar: 't', lh: 1.15, spasi: 0, jarak: 0, ...t, j: 'teks', x: p.x + s, y: p.y + s, w: p.w - 2 * s, h: p.h - 2 * s }; };
function tulisan(t, K, defs) {
  const { baris } = susunBaris(t, K.F); let s = '';
  for (const b of baris) {
    if ((!b.r.length && !b.butir) || (K.tanpa && (t.alinea[b.n].edit || t.edit) === K.tanpa)) continue; // K.tanpa: tulisan yang sedang disunting di tempat
    const jk = b.rata === 'c' ? 'middle' : b.rata === 'r' ? 'end' : 'start';
    const dasar = `font-family="'${b.f}',${K.cadang || 'sans-serif'}" font-size="${N(b.u)}" font-weight="${tebalNyata(b.f, b.b) ? 700 : 400}"${t.miring ? ' font-style="italic"' : ''}${b.spasi ? ` letter-spacing="${N(b.spasi * b.u)}"` : ''}`;
    if (b.butir) s += `<circle cx="${N(b.butir.x + b.u * .28)}" cy="${N(b.y - b.u * .3)}" r="${N(b.u * .13)}" fill="${cssWarna(b.butir.c, K.pal)}"/>`;
    const isi = b.r.map((r) => (r.b && !b.b) || r.h ? `<tspan${r.b && !b.b && tebalNyata(b.f, 1) ? ' font-weight="700"' : ''}${r.h ? ` fill="${cssWarna(t.cSorot || 'a1', K.pal)}"` : ''}>${X(r.s)}</tspan>` : X(r.s)).join('');
    const atr = `x="${N(b.x)}" y="${N(b.y)}" text-anchor="${jk}" xml:space="preserve" ${dasar}`;
    if (t.geser) for (const g of t.geser) s += `<text ${atr} transform="translate(${N(g.x)} ${N(g.y)})" fill="${cssWarna(g.c, K.pal)}">${isi}</text>`;
    s += `<text ${atr} fill="${cssWarna(b.c, K.pal, t.op ?? 1)}">${isi}</text>`;
  }
  return s;
}
export function satuBentuk(p, K, defs) {
  const r = putar(p); let s = '';
  if (p.j === 'kotak') s = `<path d="${kotakD(p.x, p.y, p.w, p.h, p.r)}" ${atribut(p, K, defs)}/>`;
  else if (p.j === 'bulat') s = `<ellipse cx="${N(p.x + p.w / 2)}" cy="${N(p.y + p.h / 2)}" rx="${N(p.w / 2)}" ry="${N(p.h / 2)}" ${atribut(p, K, defs)}/>`;
  else if (p.j === 'jalur') s = `<path d="${jalurPx(p)}" ${atribut(p, K, defs)}${p.lubang ? ' fill-rule="evenodd"' : ''}/>`;
  else if (p.j === 'garis') {
    s = `<path d="M${N(p.x1)} ${N(p.y1)}L${N(p.x2)} ${N(p.y2)}" fill="none" stroke="${cssWarna(p.garis, K.pal, p.op ?? 1)}" stroke-width="${N(p.tebal)}"${p.putus ? ` stroke-dasharray="${p.putus === 'titik' ? `0 ${N(p.tebal * 2.4)}` : `${N(p.tebal * 4)} ${N(p.tebal * 3)}`}"` : ''} stroke-linecap="${p.putus === 'titik' || p.bulat ? 'round' : 'butt'}"/>`;
    const u = (x, y, a) => { const L = 9 * Math.max(1, p.tebal / 2.4), q = L * .62, c = Math.cos(a), d = Math.sin(a); return `<path d="M${N(x)} ${N(y)}L${N(x - L * c + q * d)} ${N(y - L * d - q * c)}L${N(x - L * c - q * d)} ${N(y - L * d + q * c)}Z" fill="${cssWarna(p.garis, K.pal)}"/>`; }, a = Math.atan2(p.y2 - p.y1, p.x2 - p.x1);
    if (p.ujung) s += u(p.x2, p.y2, a); if (p.pangkal) s += u(p.x1, p.y1, a + Math.PI);
  } else if (p.j === 'ikon') {
    const v = p.gaya || K.ikonGaya || 'bold', d = K.ikon?.(p.nama, v); if (!d) return ''; const t = `transform="translate(${N(p.x)} ${N(p.y)}) scale(${+(p.w / 256).toFixed(5)})"`, c = cssWarna(p.warna, K.pal);
    s = Array.isArray(d) ? `<g ${t}><path d="${d[0]}" fill="${cssWarna(p.warna2 || p.warna, K.pal, p.warna2 ? 1 : .24)}"/><path d="${d[1]}" fill="${c}"/></g>` : `<path ${t} d="${d}" fill="${c}"/>`;
  } else if (p.j === 'gambar') {
    const g = K.gambar?.(p.id); const id = 'c' + (++no); defs.push(`<clipPath id="${id}"><path d="${p.d ? jalurPx({ ...p, vw: p.vw || p.w, vh: p.vh || p.h }) : kotakD(p.x, p.y, p.w, p.h, p.r)}"/></clipPath>`);
    s = g ? `<image href="${g.url}" x="${N(p.x)}" y="${N(p.y)}" width="${N(p.w)}" height="${N(p.h)}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})"/>` : `<path d="${kotakD(p.x, p.y, p.w, p.h, p.r)}" fill="${cssWarna('fg2/20', K.pal)}"/>`;
    if (p.garis) s += `<path d="${kotakD(p.x, p.y, p.w, p.h, p.r)}" fill="none" stroke="${cssWarna(p.garis, K.pal)}" stroke-width="${N(p.tebal || 2)}"/>`;
  } else if (p.j === 'teks') s = tulisan(p, K, defs);
  if (p.t) s += tulisan(kotakTeks(p), K, defs);
  return r ? `<g${r}>${s}</g>` : s;
}
export function isiSvg(daftar, K) { const defs = []; const s = daftar.map((p) => satuBentuk(p, K, defs)).join(''); return (defs.length ? `<defs>${defs.join('')}</defs>` : '') + s; }
// Satu slide utuh sebagai SVG
export function svgSlide(a, K, o = {}) {
  const isi = [a.latar, ...a.objek.map((x) => x.bentuk)].flat();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${a.w} ${a.h}" ${o.atribut || ''} aria-hidden="true">${isiSvg([{ j: 'kotak', x: 0, y: 0, w: a.w, h: a.h, isi: a.isiLatar }, ...isi], K)}</svg>`;
}
