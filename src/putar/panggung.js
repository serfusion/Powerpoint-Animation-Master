// Panggung: satu slide sebagai lapisan HTML/SVG yang tajam di ukuran berapa pun, tiap objek siap digerakkan.
import { isiSvg } from '../inti/svg.js';
import { nomorTeks } from '../inti/kanvas.js';
import { hexWarna, SKEMA } from '../inti/warna.js';
export const TEPI = 26; // ruang di sekitar objek supaya bayangan tidak terpotong
const NS = 'http://www.w3.org/2000/svg';
// Bahan gambar untuk svg.js dan kanvas.js.  sumber: { ikon(nama, gaya), gambar(id) }
export const bahanK = (a, g, sumber) => ({ pal: a.kit.pal, F: a.kit.F, ikonGaya: g.ikonGaya, ikon: sumber.ikon, gambar: sumber.gambar });
export async function siapHuruf(F, tambah = '') { const t = 'AaGg09' + tambah; await Promise.all([...new Set(Object.values(F))].flatMap((f) => [400, 700].map((b) => document.fonts.load(`${b} 24px "${f}"`, t).catch(() => 0)))); }
const svg = (x, y, w, h, isi, K) => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', `${x} ${y} ${w} ${h}`); s.setAttribute('preserveAspectRatio', 'none'); s.innerHTML = isiSvg(isi, K); return s; };
export function lapisSlide(a, K, i, o = {}) {
  const e = document.createElement('div'); e.className = 'pm-slide'; e.dataset.tema = ''; e._tema = {}; for (const n of ['accent1', 'accent2', 'accent3', 'accent4', 'accent5', 'accent6']) e._tema[n] = '#' + hexWarna(n.replace('accent', 'a'), K.pal); e._tema.tx1 = '#' + hexWarna('fg', K.pal); e._tema.bg1 = '#' + hexWarna('bg', K.pal);
  const l = svg(0, 0, a.w, a.h, [{ j: 'kotak', x: -1, y: -1, w: a.w + 2, h: a.h + 2, isi: a.isiLatar }, ...a.latar], K); l.classList.add('pm-latar'); e.append(l); e._latar = l; e._obj = new Map(); e._a = a;
  for (const x of a.objek) {
    const d = document.createElement('div'), X = x.x - TEPI, Y = x.y - TEPI, W = x.w + 2 * TEPI, H = x.h + 2 * TEPI; d.className = 'pm-obj'; d.dataset.id = x.id; d.dataset.peran = x.peran; d.style.cssText = `left:${X / a.w * 100}%;top:${Y / a.h * 100}%;width:${W / a.w * 100}%;height:${H / a.h * 100}%`;
    d.append(svg(X, Y, W, H, x.bentuk, K)); d._o = x; d._b = { x: (x.x + x.w / 2) / a.w, y: (x.y + x.h / 2) / a.h, w: Math.max(.5, x.w) / a.w, h: Math.max(.5, x.h) / a.h }; e.append(d); e._obj.set(x.id, d);
  }
  const n = o.nomor !== false && nomorTeks(a, i); if (n) { const s = svg(0, 0, a.w, a.h, [n], K); s.classList.add('pm-nomor'); e.append(s); } return e;
}
// Pecah tulisan menjadi huruf (untuk efek per huruf seperti Wave).
export function pecahHuruf(d) {
  const a = d._o; if (a.bentuk.length !== 1 || a.bentuk[0].j !== 'teks') return null; if (d._huruf) return d._huruf; const out = [], asal = [];
  for (const t of d.querySelectorAll('text')) {
    const s = t.textContent, n = Math.min(t.getNumberOfChars(), s.length), W = t.ownerSVGElement.viewBox.baseVal.width / d._b.w, u = +t.getAttribute('font-size'), w = (n && t.getSubStringLength(0, n)) || 1; const spans = []; for (const q of t.childNodes) for (let i = 0; i < q.textContent.length; i++) spans.push(q.nodeType === 1 ? q : null);
    for (let i = 0; i < n; i++) { if (s[i] === ' ') continue; const p = t.getStartPositionOfChar(i), L = t.getSubStringLength(i, 1), g = document.createElementNS(NS, 'g'), c = t.cloneNode(false); c.setAttribute('x', p.x); c.setAttribute('text-anchor', 'start'); c.textContent = s[i]; const q = spans[i]; if (q) for (const z of ['fill', 'font-weight']) if (q.getAttribute(z)) c.setAttribute(z, q.getAttribute(z)); g.append(c); g._lokal = { w: L, u, x: p.x + L / 2, y: p.y - u * .35 }; g.style.transformBox = 'view-box'; out.push(g); }
    asal.push(t); void W; void w;
  }
  if (!out.length) return null; const induk = asal[0].parentNode; asal.forEach((t) => { t.style.display = 'none'; }); out.forEach((g) => induk.append(g)); d._huruf = out; d._lepasHuruf = () => { out.forEach((g) => g.remove()); asal.forEach((t) => { t.style.display = ''; }); d._huruf = null; }; return out;
}
