// Bentuk slide -> XML DrawingML: warna, isian, garis, bayangan, geometri, tulisan.
import { uraiWarna, SKEMA } from '../inti/warna.js';
import { uraiJalur, batasJalur } from '../inti/jalur.js';
import { tebalNyata, uraiGaya } from '../inti/ukur.js';
import { susunBaris, BARIS } from '../inti/bentuk.js';
import { kotakTeks } from '../inti/svg.js';

export const NS = {
  a: 'http://schemas.openxmlformats.org/drawingml/2006/main', r: 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', p: 'http://schemas.openxmlformats.org/presentationml/2006/main',
  c: 'http://schemas.openxmlformats.org/drawingml/2006/chart', mc: 'http://schemas.openxmlformats.org/markup-compatibility/2006',
  p14: 'http://schemas.microsoft.com/office/powerpoint/2010/main', p15: 'http://schemas.microsoft.com/office/powerpoint/2012/main', p159: 'http://schemas.microsoft.com/office/powerpoint/2015/09/main',
};
export const KEPALA = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
export const aman = (s) => String(s ?? '').replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(^|[^\uD800-\uDBFF])[\uDC00-\uDFFF]/g, '$1').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '');
export const X = (s) => aman(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/[\t\n\r]/g, ' ');
const R = Math.round, pros = (n) => R(n * 1e5);

export function warna(s, kali = 1) {
  const u = uraiWarna(s), a = u.a * kali; let d = '';
  if (u.terang > 0) d += `<a:lumMod val="${pros(1 - u.terang)}"/><a:lumOff val="${pros(u.terang)}"/>`; else if (u.terang < 0) d += `<a:lumMod val="${pros(1 + u.terang)}"/>`;
  if (a < .999) d += `<a:alpha val="${pros(Math.max(0, a))}"/>`;
  const [n, v] = u.tema ? ['schemeClr', SKEMA[u.dasar]] : ['srgbClr', u.dasar.toUpperCase()]; return d ? `<a:${n} val="${v}">${d}</a:${n}>` : `<a:${n} val="${v}"/>`;
}
export function isian(isi, op = 1) {
  if (!isi) return '<a:noFill/>'; if (typeof isi === 'string') return `<a:solidFill>${warna(isi, op)}</a:solidFill>`;
  const gs = (isi.g || isi.r).map(([p, c]) => `<a:gs pos="${R(p * 1000)}">${warna(c, op)}</a:gs>`).join('');
  if (isi.r) { const x = pros(isi.px ?? .5), y = pros(isi.py ?? .5); return `<a:gradFill rotWithShape="1"><a:gsLst>${gs}</a:gsLst><a:path path="circle"><a:fillToRect l="${x}" t="${y}" r="${1e5 - x}" b="${1e5 - y}"/></a:path></a:gradFill>`; }
  return `<a:gradFill rotWithShape="1"><a:gsLst>${gs}</a:gsLst><a:lin ang="${R((((isi.sudut || 0) % 360) + 360) % 360 * 60000)}" scaled="0"/></a:gradFill>`;
}
export function tepi(p, K) {
  if (!p.garis) return '<a:ln><a:noFill/></a:ln>'; const t = p.tebal ?? 2, bundar = p.j === 'garis' ? p.putus === 'titik' || p.bulat : !p.siku;
  return `<a:ln w="${Math.max(1, R(t * K.emu))}"${bundar ? ' cap="rnd"' : ''}>${isian(p.garis, p.op ?? 1)}${p.putus ? `<a:prstDash val="${p.putus === 'titik' ? 'sysDot' : 'dash'}"/>` : ''}${p.siku ? '<a:miter lim="800000"/>' : '<a:round/>'}${p.pangkal ? '<a:headEnd type="triangle"/>' : ''}${p.ujung ? '<a:tailEnd type="triangle"/>' : ''}</a:ln>`;
}
const bayangan = (b, K) => `<a:outerShdw blurRad="${R((b.b || 0) * K.emu)}" dist="${R(Math.hypot(b.x || 0, b.y || 0) * K.emu)}" dir="${R(((Math.atan2(b.y || 0, b.x || 0) * 180 / Math.PI + 360) % 360) * 60000)}" algn="ctr" rotWithShape="0">${warna(b.c)}</a:outerShdw>`;
const efek = (p, K) => (p.bayang ? `<a:effectLst>${bayangan(p.bayang, K)}</a:effectLst>` : '');
export const letak = (p, K, tag = 'a:xfrm') => `<${tag}${p.putar ? ` rot="${R((((p.putar % 360) + 360) % 360) * 60000)}"` : ''}${p.balik === 'h' || p.fh ? ' flipH="1"' : ''}${p.balik === 'v' || p.fv ? ' flipV="1"' : ''}><a:off x="${R(p.x * K.emu)}" y="${R(p.y * K.emu)}"/><a:ext cx="${Math.max(0, R(p.w * K.emu))}" cy="${Math.max(0, R(p.h * K.emu))}"/></${tag}>`;

const gd = (n, v) => `<a:gd name="${n}" fmla="val ${R(v)}"/>`;
const prst = (n, av = '') => `<a:prstGeom prst="${n}"><a:avLst>${av}</a:avLst></a:prstGeom>`;
const ADJ = { chevron: (a) => gd('adj', (a ?? .5) * 1e5), homePlate: (a) => gd('adj', (a ?? .5) * 1e5), triangle: (a) => gd('adj', (a ?? .5) * 1e5), hexagon: (a) => gd('adj', (a ?? .25) * 1e5) + gd('vf', 115470), trapezoid: (a) => gd('adj', (a ?? .25) * 1e5), round2SameRect: (a) => gd('adj1', (a ?? .5) * 1e5) + gd('adj2', 0), rightArrow: () => gd('adj1', 50000) + gd('adj2', 50000) };

// Jalur bebas -> custGeom. Bagian yang saling tumpang tindih ditulis sebagai a:path terpisah supaya tidak berlubang.
export function geometriJalur(d, vw, vh, w, h, { isi = true, garis = true, lubang = false } = {}) {
  w = Math.max(1, R(w)); h = Math.max(1, R(h)); const sx = w / vw, sy = h / vh, seg = uraiJalur(d), sub = [];
  for (const s of seg) { if (s[0] === 'M') sub.push([]); if (!sub.length) sub.push([]); const t = sub[sub.length - 1]; if (s[0] === 'M' && t.length) sub.push([s]); else t.push(s); }
  let lapis = [sub.filter((s) => s.length > 1)];
  if (!lubang && isi && lapis[0].length > 1) {
    const kotak = new Map(lapis[0].map((s) => [s, batasJalur(s)])), hasil = [];
    for (const s of lapis[0]) { const b = kotak.get(s); let l = hasil.find((q) => q.every((t) => { const c = kotak.get(t); return b[2] <= c[0] || c[2] <= b[0] || b[3] <= c[1] || c[3] <= b[1]; })); if (!l) hasil.push(l = []); l.push(s); } lapis = hasil;
  }
  const pt = (x, y) => `<a:pt x="${R(x * sx)}" y="${R(y * sy)}"/>`;
  const tulis = (l) => l.flat().map((s) => (s[0] === 'M' ? `<a:moveTo>${pt(s[1], s[2])}</a:moveTo>` : s[0] === 'L' ? `<a:lnTo>${pt(s[1], s[2])}</a:lnTo>` : s[0] === 'C' ? `<a:cubicBezTo>${pt(s[1], s[2])}${pt(s[3], s[4])}${pt(s[5], s[6])}</a:cubicBezTo>` : '<a:close/>')).join('');
  return `<a:custGeom><a:avLst/><a:gdLst/><a:ahLst/><a:cxnLst/><a:rect l="0" t="0" r="r" b="b"/><a:pathLst>${lapis.map((l) => `<a:path w="${w}" h="${h}"${isi ? '' : ' fill="none"'}${garis ? '' : ' stroke="0"'}>${tulis(l)}</a:path>`).join('')}</a:pathLst></a:custGeom>`;
}
export function geometri(p, K) {
  if (p.j === 'kotak' || (p.j === 'gambar' && !p.d)) { const m = Math.min(p.w, p.h); return p.r && m ? prst('roundRect', gd('adj', Math.min(.5, p.r / m) * 1e5)) : prst('rect'); }
  if (p.j === 'bulat') return prst('ellipse'); if (p.j === 'garis') return prst('line'); if (p.pra) return prst(p.pra, ADJ[p.pra]?.(p.adj) || '');
  return geometriJalur(p.d, p.vw || p.w, p.vh || p.h, p.w * K.emu, p.h * K.emu, { isi: !!p.isi || p.j === 'gambar', garis: !!p.garis, lubang: p.lubang });
}

// ---- tulisan
export const poin = (px, K) => px * K.emu / 12700;                                        // px slide -> pt
export const ukuranTeks = (u, K) => Math.max(100, Math.floor(poin(u, K) * 2 + .02) * 50);  // seperseratus pt, dibulatkan ke 0,5 pt ke bawah
export const hurufTema = (f, K) => (f === 'i' || K.F[f] === K.F.i ? '+mn-lt' : f === 'j' || K.F[f] === K.F.j ? '+mj-lt' : K.F[f] || '+mn-lt');
const RATA = { l: 'l', c: 'ctr', r: 'r' }, JANGKAR = { a: 't', t: 'ctr', b: 'b' };
export function gayaRun(o, K, lewati = {}) {          // o: u,b,f,c,spasi,miring,geser
  const kel = K.F[o.f] || K.F.i, b = tebalNyata(kel, o.b), at = [], sz = ukuranTeks(o.u, K), spc = R(poin((o.spasi || 0) * o.u, K) * 100); K.pakai?.(kel, b);
  if (lewati.u !== sz) at.push(`sz="${sz}"`); if (lewati.b !== b) at.push(`b="${b}"`); if (o.miring) at.push('i="1"'); if (spc && lewati.spc !== spc) at.push(`spc="${spc}"`);
  const g = o.geser?.[0], f = hurufTema(o.f, K);
  const isi = (lewati.c !== o.c ? isian(o.c, o.op ?? 1) : '') + (g ? `<a:effectLst>${bayangan({ x: g.x, y: g.y, b: 0, c: g.c }, K)}</a:effectLst>` : '') + (lewati.f !== f ? `<a:latin typeface="${f}"/>${f[0] === '+' ? `<a:ea typeface="${f.replace('lt', 'ea')}"/><a:cs typeface="${f.replace('lt', 'cs')}"/>` : ''}` : '');
  return { at: at.length ? ' ' + at.join(' ') : '', isi };
}
export function alineaXml(p, i, t, K, lewati = {}) {
  const u = p.u || t.u, b = p.b ?? t.b, f = p.f || t.f, c = p.c || t.c, lh = p.lh || t.lh, sz = ukuranTeks(u, K) / 100, pct = lh * poin(u, K) / (sz * BARIS);
  const jr = i ? (p.jarak ?? t.jarak) : 0, rata = RATA[p.rata || t.rata], masuk = p.butir ? R(u * 1.05 * K.emu) : 0, at = [], pr = R(pct * 1000) * 100;
  if (masuk) at.push(`marL="${masuk}" indent="${-masuk}"`); if (lewati.rata !== rata) at.push(`algn="${rata}"`);
  const isiP = (lewati.pct !== pr ? `<a:lnSpc><a:spcPct val="${pr}"/></a:lnSpc>` : '') + (jr ? `<a:spcBef><a:spcPts val="${R(poin(jr, K) * 100)}"/></a:spcBef>` : lewati.ph ? '' : '<a:spcBef><a:spcPts val="0"/></a:spcBef>') + (p.butir ? `<a:buClr>${warna(p.butirC || c)}</a:buClr><a:buFont typeface="Arial"/><a:buChar char="&#8226;"/>` : lewati.ph ? '' : '<a:buNone/>');
  const run = (r) => { const g = gayaRun({ u, b: b || r.b, f, c: r.h ? (t.cSorot || 'a1') : c, spasi: t.spasi, miring: t.miring, geser: t.geser, op: r.h ? 1 : t.op }, K, lewati); return `<a:rPr lang="${K.lang}"${g.at} dirty="0"${g.isi ? `>${g.isi}</a:rPr>` : '/>'}`; };
  const potong = uraiGaya(p.isi).flatMap((r) => r.s.split('\n').flatMap((s, j) => (j ? [{ br: 1, ...r }, { ...r, s }] : [{ ...r, s }]))).filter((r) => r.br || r.s);
  return `<a:p>${at.length || isiP ? `<a:pPr${at.length ? ' ' + at.join(' ') : ''}${isiP ? `>${isiP}</a:pPr>` : '/>'}` : ''}${potong.map((r) => (r.br ? `<a:br>${run(r)}</a:br>` : `<a:r>${run(r)}<a:t>${X(r.s)}</a:t></a:r>`)).join('')}${potong.length ? '' : run({ b: 0 }).replace('a:rPr', 'a:endParaRPr').replace('</a:rPr>', '</a:endParaRPr>')}</a:p>`;
}
export function badan(t, K, o = {}) {
  const s = o.sisip ? R(o.sisip * K.emu) : 0, at = o.lewati?.ph ? (o.lewati.jangkar === t.jangkar ? '' : ` anchor="${JANGKAR[t.jangkar]}"`) : ` wrap="square" lIns="${s}" tIns="${s}" rIns="${s}" bIns="${s}" rtlCol="0" anchor="${JANGKAR[t.jangkar]}"`;
  return `<p:txBody><a:bodyPr${at}>${o.muat ? '<a:normAutofit/>' : '<a:noAutofit/>'}</a:bodyPr><a:lstStyle/>${t.alinea.map((p, i) => alineaXml(p, i, t, K, o.lewati)).join('')}</p:txBody>`;
}

// ---- satu bentuk
const HIAS = '<a:extLst><a:ext uri="{C183D7F6-B498-43B3-948B-1728B52AA6E4}"><adec:decorative xmlns:adec="http://schemas.microsoft.com/office/drawing/2017/decorative" val="1"/></a:ext></a:extLst>';
export const cNv = (K, nama, o = {}) => { const id = K.id(); o.catat?.(id); return `<p:cNvPr id="${id}" name="${X(nama)}"${o.alt ? ` descr="${X(o.alt)}"` : ''}${o.hias ? `>${HIAS}</p:cNvPr>` : '/>'}`; };
const NAMA = { kotak: 'Kotak', bulat: 'Lingkaran', garis: 'Garis', jalur: 'Bentuk', ikon: 'Ikon', gambar: 'Gambar', teks: 'Tulisan' };
export function bentukXml(p, K, o = {}) {
  const nama = o.nama || NAMA[p.j], hias = o.hias ?? (p.j !== 'teks' && !p.t);
  if (p.j === 'garis') { const q = { ...p, fh: p.x2 < p.x1, fv: p.y2 < p.y1 }; return `<p:cxnSp><p:nvCxnSpPr>${cNv(K, nama, { ...o, hias })}<p:cNvCxnSpPr/><p:nvPr${K.master ? ' userDrawn="1"' : ''}/></p:nvCxnSpPr><p:spPr>${letak(q, K)}${geometri(p, K)}${tepi(p, K)}</p:spPr></p:cxnSp>`; }
  if (p.j === 'ikon') {
    const v = p.gaya || K.ikonGaya || 'bold', d = K.ikon(p.nama, v); if (!d) return ''; const e = p.w * K.emu, satu = (dd, isi, oo) => `<p:sp><p:nvSpPr>${cNv(K, oo.nama, { ...oo, hias: true })}<p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr>${letak(p, K)}${geometriJalur(dd, 256, 256, e, p.h * K.emu, { garis: false, lubang: true })}${isi}<a:ln><a:noFill/></a:ln></p:spPr></p:sp>`;
    if (!Array.isArray(d)) return satu(d, isian(p.warna), { ...o, nama });
    return `<p:grpSp><p:nvGrpSpPr>${cNv(K, nama, { ...o, hias: true })}<p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr>${letakGrup(p, K)}</p:grpSpPr>${satu(d[0], isian(p.warna2 || p.warna, p.warna2 ? 1 : .24), { nama: nama + ' (dasar)' })}${satu(d[1], isian(p.warna), { nama: nama + ' (garis)' })}</p:grpSp>`;
  }
  if (p.j === 'gambar') {
    const g = K.gambar?.(p.id); if (!g) return `<p:sp><p:nvSpPr>${cNv(K, nama, o)}<p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr>${letak(p, K)}${geometri(p, K)}${isian('fg2/20')}<a:ln><a:noFill/></a:ln></p:spPr></p:sp>`;
    const ag = g.w / g.h, ak = p.w / p.h, l = ag > ak ? pros((1 - ak / ag) / 2) : 0, t = ag < ak ? pros((1 - ag / ak) / 2) : 0;
    return `<p:pic><p:nvPicPr>${cNv(K, nama, { ...o, alt: o.alt || g.nama || 'Gambar', hias: false })}<p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="${K.media(p.id, g)}"/>${l || t ? `<a:srcRect l="${l}" t="${t}" r="${l}" b="${t}"/>` : ''}<a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr>${letak(p, K)}${geometri(p, K)}${tepi(p, K)}${efek(p, K)}</p:spPr></p:pic>`;
  }
  if (p.j === 'teks') { const muat = susunBaris(p, K.F).tinggi < p.h * .7; return `<p:sp><p:nvSpPr>${cNv(K, nama, { ...o, hias: false })}<p:cNvSpPr txBox="1"/><p:nvPr${K.master ? ' userDrawn="1"' : ''}/></p:nvSpPr><p:spPr>${letak(p, K)}${prst('rect')}<a:noFill/></p:spPr>${badan(p, K, { muat })}</p:sp>`; }
  const t = p.t && kotakTeks(p);
  return `<p:sp><p:nvSpPr>${cNv(K, nama, { ...o, hias })}<p:cNvSpPr/><p:nvPr${K.master ? ' userDrawn="1"' : ''}/></p:nvSpPr><p:spPr>${letak(p, K)}${geometri(p, K)}${isian(p.isi, p.op ?? 1)}${tepi(p, K)}${efek(p, K)}</p:spPr>${t ? badan(t, K, { sisip: p.t.sisip ?? 6 }) : ''}</p:sp>`;
}
export const letakGrup = (o, K) => { const x = R(o.x * K.emu), y = R(o.y * K.emu), w = Math.max(1, R(o.w * K.emu)), h = Math.max(1, R(o.h * K.emu)); return `<a:xfrm><a:off x="${x}" y="${y}"/><a:ext cx="${w}" cy="${h}"/><a:chOff x="${x}" y="${y}"/><a:chExt cx="${w}" cy="${h}"/></a:xfrm>`; };
