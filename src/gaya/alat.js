// Alat gambar untuk gaya: semua hiasan berupa bentuk asli (bisa diubah warnanya di PowerPoint), tanpa gambar tempelan.
import { acak, lingkarD } from '../inti/bentuk.js';
const n = (x) => (Math.round(x * 100) / 100).toString();
export const kisiD = (w, h, j) => { let d = ''; for (let x = j; x < w - 1; x += j) d += `M${n(x)} 0L${n(x)} ${n(h)}`; for (let y = j; y < h - 1; y += j) d += `M0 ${n(y)}L${n(w)} ${n(y)}`; return d; };
export const kolomD = (w, h, k) => { let d = ''; for (let i = 1; i < k; i++) d += `M${n(w * i / k)} 0L${n(w * i / k)} ${n(h)}`; return d; };
export function gelombangD(w, h, puncak, amp, fase = 0) {
  const L = w / puncak; let x = -fase * L, d = `M${n(Math.min(0, x))} ${n(h)}L${n(x)} ${n(amp)}`; let naik = 1;
  while (x < w) { d += `C${n(x + L * .36)} ${n(naik > 0 ? 0 : amp * 2)} ${n(x + L * .64)} ${n(naik > 0 ? 0 : amp * 2)} ${n(x + L)} ${n(amp)}`; x += L; naik = -naik; }
  return d + `L${n(x)} ${n(h)}Z`;
}
export function gunungD(w, h, benih, puncak = 5) {
  const r = acak(benih), L = w / puncak; let d = `M0 ${n(h)}L0 ${n(h * (.45 + r() * .3))}`;
  for (let i = 0; i < puncak; i++) { const px = L * (i + .35 + r() * .3), py = h * r() * .32; d += `L${n(px)} ${n(py)}`; if (r() > .4) d += `L${n(px + L * .16)} ${n(py + h * .16)}L${n(px + L * .24)} ${n(py + h * .13)}`; if (i < puncak - 1) d += `L${n(L * (i + .95 + r() * .15))} ${n(h * (.5 + r() * .3))}`; }
  return d + `L${n(w)} ${n(h * (.45 + r() * .3))}L${n(w)} ${n(h)}Z`;
}
// Bukit halus (lukisan tinta, foto senja)
export function bukitD(w, h, benih, k = 4) {
  const r = acak(benih), t = []; for (let i = 0; i <= k; i++) t.push([w * i / k, h * (i % 2 ? .02 + r() * .3 : .4 + r() * .42)]);
  let d = `M0 ${n(h)}L0 ${n(t[0][1])}`; for (let i = 1; i < t.length; i++) { const a = t[i - 1], b = t[i], m = (b[0] - a[0]) * .46; d += `C${n(a[0] + m)} ${n(a[1])} ${n(b[0] - m)} ${n(b[1])} ${n(b[0])} ${n(b[1])}`; } return d + `L${n(w)} ${n(h)}Z`;
}
// Titik raster: r(u,v) memberi besar titik 0..1
export function titikD(w, h, j, rMaks, besar) {
  let d = ''; for (let y = j / 2, b = 0; y < h; y += j, b++) for (let x = j / 2 + (b % 2 ? j / 2 : 0); x < w; x += j) { const r = rMaks * besar(x / w, y / h); if (r > .6) d += kotakBulatD(x, y, r); } return d;
}
const kotakBulatD = (x, y, r) => { const k = r * .55; return `M${n(x - r)} ${n(y)}C${n(x - r)} ${n(y - k)} ${n(x - k)} ${n(y - r)} ${n(x)} ${n(y - r)}C${n(x + k)} ${n(y - r)} ${n(x + r)} ${n(y - k)} ${n(x + r)} ${n(y)}C${n(x + r)} ${n(y + k)} ${n(x + k)} ${n(y + r)} ${n(x)} ${n(y + r)}C${n(x - k)} ${n(y + r)} ${n(x - r)} ${n(y + k)} ${n(x - r)} ${n(y)}Z`; };
export function sinarD(cx, cy, r, jumlah, isi = .5) { let d = ''; for (let i = 0; i < jumlah; i++) { const a = i / jumlah * 2 * Math.PI, b = a + isi / jumlah * 2 * Math.PI; d += `M${n(cx)} ${n(cy)}L${n(cx + r * Math.cos(a))} ${n(cy + r * Math.sin(a))}L${n(cx + r * Math.cos(b))} ${n(cy + r * Math.sin(b))}Z`; } return d; }
export function bintangD(s, sudut, dalam = .45, putar = -90) { let d = ''; for (let i = 0; i < sudut * 2; i++) { const a = (putar + i * 180 / sudut) * Math.PI / 180, r = s / 2 * (i % 2 ? dalam : 1); d += (i ? 'L' : 'M') + n(s / 2 + r * Math.cos(a)) + ' ' + n(s / 2 + r * Math.sin(a)); } return d + 'Z'; }
// Busur lingkaran terbuka (untuk cincin persentase, siklus)
export function busurD(cx, cy, r, a0, a1) {
  const k = Math.max(1, Math.ceil(Math.abs(a1 - a0) / 90)), s = (a1 - a0) / k; let d = ''; for (let i = 0; i < k; i++) {
    const a = (a0 + i * s) * Math.PI / 180, b = (a0 + (i + 1) * s) * Math.PI / 180, q = 4 / 3 * Math.tan((b - a) / 4), x = (t) => cx + r * Math.cos(t), y = (t) => cy + r * Math.sin(t);
    if (!i) d += `M${n(x(a))} ${n(y(a))}`; d += `C${n(x(a) - q * r * Math.sin(a))} ${n(y(a) + q * r * Math.cos(a))} ${n(x(b) + q * r * Math.sin(b))} ${n(y(b) - q * r * Math.cos(b))} ${n(x(b))} ${n(y(b))}`;
  } return d;
}
// Goresan tangan: kotak, garis, dan lingkaran yang sedikit bergoyang
export function tanganKotakD(w, h, benih, g = 3) {
  const r = acak(benih), z = () => (r() - .5) * 2 * g, sisi = (x1, y1, x2, y2) => `C${n(x1 + (x2 - x1) * .33 + z())} ${n(y1 + (y2 - y1) * .33 + z())} ${n(x1 + (x2 - x1) * .66 + z())} ${n(y1 + (y2 - y1) * .66 + z())} ${n(x2)} ${n(y2)}`;
  const a = [z(), z()], b = [w + z(), z()], c = [w + z(), h + z()], e = [z(), h + z()]; return `M${n(a[0])} ${n(a[1])}${sisi(...a, ...b)}${sisi(...b, ...c)}${sisi(...c, ...e)}${sisi(...e, ...a)}Z`;
}
export function tanganGarisD(w, h, benih, g = 2.5) { const r = acak(benih), z = () => (r() - .5) * 2 * g; return `M0 ${n(h / 2 + z())}C${n(w * .3)} ${n(h / 2 + z() * 1.6)} ${n(w * .7)} ${n(h / 2 + z() * 1.6)} ${n(w)} ${n(h / 2 + z())}`; }
export function tanganLingkarD(w, h, benih, g = .05) {
  const r = acak(benih), cx = w / 2, cy = h / 2, t = []; const N = 9; for (let i = 0; i <= N + 1; i++) { const a = -2 + i / N * 2 * Math.PI, q = 1 + (r() - .5) * 2 * g + (i > N ? .03 : 0); t.push([cx + cx * q * Math.cos(a), cy + cy * q * Math.sin(a)]); }
  let d = `M${n(t[0][0])} ${n(t[0][1])}`; for (let i = 0; i < t.length - 1; i++) { const p0 = t[i - 1] || t[i], p1 = t[i], p2 = t[i + 1], p3 = t[i + 2] || p2; d += `C${n(p1[0] + (p2[0] - p0[0]) / 6)} ${n(p1[1] + (p2[1] - p0[1]) / 6)} ${n(p2[0] - (p3[0] - p1[0]) / 6)} ${n(p2[1] - (p3[1] - p1[1]) / 6)} ${n(p2[0])} ${n(p2[1])}`; } return d;
}
// Sapuan kuas kering: beberapa helai panjang bertumpuk, ujungnya tidak rata
export function kuasD(w, h, benih, n1 = 11) {
  const r = acak(benih); let d = ''; for (let i = 0; i < n1; i++) { const t = i / (n1 - 1), y = h * (.1 + .8 * t), tb = h / n1 * (.95 + r() * .75), a = w * (r() * .11 + .05 * Math.abs(t - .45)), b = w * (1 - r() * .2 - .08 * Math.abs(t - .55)), l = h * .1 * Math.sin(t * 2 + r()), y2 = y - h * .1 + (r() - .5) * h * .05;
    d += `M${n(a)} ${n(y)}C${n(w * .3)} ${n(y - tb / 2 - l)} ${n(w * .66)} ${n(y2 - tb / 2 + l)} ${n(b)} ${n(y2)}C${n(w * .66)} ${n(y2 + tb / 2 + l)} ${n(w * .3)} ${n(y + tb / 2 - l)} ${n(a)} ${n(y)}Z`; } return d;
}
export function percikD(w, h, benih, n1 = 14) { const r = acak(benih); let d = ''; for (let i = 0; i < n1; i++) { const q = Math.min(w, h) * (.008 + r() * r() * .05); d += kotakBulatD(w * (.04 + r() * .92), h * (.04 + r() * .92), q); } return d; }
// Kotak bersudut undakan (piksel)
export const pikselKotakD = (w, h, s) => `M${s * 2} 0L${n(w - s * 2)} 0L${n(w - s * 2)} ${s}L${n(w - s)} ${s}L${n(w - s)} ${s * 2}L${n(w)} ${s * 2}L${n(w)} ${n(h - s * 2)}L${n(w - s)} ${n(h - s * 2)}L${n(w - s)} ${n(h - s)}L${n(w - s * 2)} ${n(h - s)}L${n(w - s * 2)} ${n(h)}L${s * 2} ${n(h)}L${s * 2} ${n(h - s)}L${s} ${n(h - s)}L${s} ${n(h - s * 2)}L0 ${n(h - s * 2)}L0 ${s * 2}L${s} ${s * 2}L${s} ${s}L${s * 2} ${s}Z`;
// Gambar piksel dari baris huruf; tiap huruf = satu warna. Hasil: { huruf: d }
export function pikselGambar(baris, s) { const o = {}; baris.forEach((b, y) => { let x = 0; while (x < b.length) { const c = b[x]; if (c === '.' || c === ' ') { x++; continue; } let e = x; while (b[e] === c) e++; o[c] = (o[c] || '') + `M${x * s} ${y * s}L${e * s} ${y * s}L${e * s} ${(y + 1) * s}L${x * s} ${(y + 1) * s}Z`; x = e; } }); return { d: o, w: Math.max(...baris.map((b) => b.length)) * s, h: baris.length * s }; }
export const cincinD = (s, tebal) => lingkarD(s / 2, s / 2, s / 2) + lingkarD(s / 2, s / 2, s / 2 - tebal);
export { lingkarD };
