// Grafik untuk pratinjau. Di PowerPoint grafik yang sama ditulis sebagai grafik asli (datanya bisa diedit di Excel).
import { kotak, bulat, garis, teks, jalur } from '../inti/bentuk.js';
import { lebarHuruf, bungkus } from '../inti/ukur.js';
import { diAtas } from '../inti/warna.js';
import { busurD } from '../gaya/alat.js';
export const JENIS_GRAFIK = ['kolom', 'batang', 'tumpuk', 'garis', 'area', 'donat', 'pai'];
export function skalaRapi(maks, min = 0, langkah = 5) { if (maks === min) maks = min + 1; const r = maks - Math.min(0, min), k = r / langkah, p = 10 ** Math.floor(Math.log10(k)), f = k / p, s = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p; return { atas: Math.ceil(maks / s - 1e-9) * s, bawah: min < 0 ? Math.floor(min / s + 1e-9) * s : 0, langkah: s }; }
export const angkaRapi = (n, bhs = 'id') => { const d = Math.abs(n) >= 100 ? 0 : Math.abs(n) >= 10 ? 1 : 2; return new Intl.NumberFormat(bhs === 'en' ? 'en-US' : 'id-ID', { maximumFractionDigits: Number.isInteger(n) ? 0 : d }).format(n); };
export function gambarGrafik(k, G, A) {
  const s = k.s, F = k.F.i, seri = G.seri, kat = G.kategori, n = kat.length, m = seri.length, W = k.g.grafik.warna, b = [], u = 24 * s * k.z, bhs = k.bahasa, fmt = (x) => angkaRapi(x, bhs) + (G.satuan === '%' ? '%' : ''), ket = m > 1 || G.jenis === 'donat' || G.jenis === 'pai', w0 = (i) => W[i % W.length];
  let { x, y, w, h } = A; const lingkar = G.jenis === 'donat' || G.jenis === 'pai';
  if (ket && !lingkar) { let lx = x; for (let i = 0; i < m; i++) { const l = lebarHuruf(seri[i].nama, F, 0, u); b.push(kotak(lx, y + u * .2, u * .8, u * .8, { r: u * .2, isi: w0(i) }), teks(lx + u * 1.15, y, l + 10, u * 1.25, seri[i].nama, { u, c: 'fg', jangkar: 't' })); lx += u * 1.15 + l + u * 1.4; } y += u * 2.1; h -= u * 2.1; }
  if (lingkar) {
    const v = seri[0].nilai.map((q) => Math.max(0, q)), tot = v.reduce((a, c) => a + c, 0) || 1, wL = k.tegak ? w : w * .42, d = Math.min(w - (k.tegak ? 0 : wL), h * (k.tegak ? .6 : 1)) * .98, cx = x + (k.tegak ? w / 2 : d / 2), cy = y + (k.tegak ? d / 2 : h / 2); let a = -90;
    v.forEach((q, i) => {
      const a1 = a + q / tot * 360, c = w0(i), donat = G.jenis === 'donat', r = d / 2, ri = donat ? r * .6 : 0; if (q > 0) { const luar = busurD(r, r, r, a, Math.min(a1, a + 359.9)), dalam = donat ? busurD(r, r, ri, Math.min(a1, a + 359.9), a).replace('M', 'L') : `L${r} ${r}`; b.push(jalur(cx - r, cy - r, d, d, luar + dalam + 'Z', { vw: d, vh: d, isi: c, garis: 'bg', tebal: 4 * s })); }
      if (q / tot > .055) { const am = (a + a1) / 2 * Math.PI / 180, rr = donat ? (r + ri) / 2 : r * .66; b.push(teks(cx + rr * Math.cos(am) - 60 * s, cy + rr * Math.sin(am) - u * .7, 120 * s, u * 1.4, Math.round(q / tot * 100) + '%', { u: u * 1.12, b: 1, rata: 'c', jangkar: 't', c: diAtas(c, k.pal) })); } a = a1;
    });
    const lx = k.tegak ? x : x + d + 48 * s, lw = k.tegak ? w : w - d - 48 * s, lh = Math.min(u * 2.3, (k.tegak ? h - d - 30 * s : h) / n), ly = k.tegak ? y + d + 30 * s : y + (h - n * lh) / 2; kat.forEach((c, i) => b.push(kotak(lx, ly + i * lh + (lh - u) / 2, u, u, { r: u * .25, isi: w0(i) }), teks(lx + u * 1.6, ly + i * lh, lw - u * 1.6, lh, c, { u: Math.min(u * 1.25, lh * .62), jangkar: 't', c: 'fg' })));
    return { bentuk: b, opsi: { ket: true, u, uK: Math.min(u * 1.25, lh * .62), plot: [cx - d / 2, cy - d / 2, d, d], leg: [lx - u * .3, ly, Math.min(lw, Math.max(...kat.map((c) => lebarHuruf(c, F, 0, Math.min(u * 1.25, lh * .62)))) + u * 2.6), n * lh] } };
  }
  const tum = G.jenis === 'tumpuk', dat = G.jenis === 'batang', semua = tum ? kat.map((_, i) => seri.reduce((a, q) => a + Math.max(0, q.nilai[i] || 0), 0)) : seri.flatMap((q) => q.nilai), maks = Math.max(0, ...semua), min = Math.min(0, ...semua), S = skalaRapi(maks * (G.jenis === 'garis' || G.jenis === 'area' ? 1.04 : 1.06), min, dat ? 4 : 5), rentang = S.atas - S.bawah, tik = []; for (let v = S.bawah; v <= S.atas + S.langkah * .01; v += S.langkah) tik.push(v);
  const label = m * n <= 12 && !tum && !(m > 1 && (G.jenis === 'garis' || G.jenis === 'area')), r = Math.min(k.g.grafik.r * s, 12 * s);
  if (dat) {
    const lw = Math.min(w * .34, Math.max(...kat.map((c) => lebarHuruf(c, F, 0, u))) + 18 * s), px = x + lw, pw = w - lw - 70 * s, sl = h / n, tb = sl * .62 / m; tik.forEach((v) => b.push(garis(px + (v - S.bawah) / rentang * pw, y, px + (v - S.bawah) / rentang * pw, y + h, { garis: k.g.grafik.kisi, tebal: 1.5 * s })));
    kat.forEach((c, i) => { b.push(teks(x, y + i * sl, lw - 14 * s, sl, c, { u, rata: 'r', jangkar: 't', c: 'fg' })); seri.forEach((q, j) => { const v = q.nilai[i] || 0, L = Math.abs(v) / rentang * pw, bx = px + (Math.min(0, v) - S.bawah) / rentang * pw, by = y + i * sl + sl * .19 + j * tb; b.push(kotak(bx, by, Math.max(1, L), tb * .94, { isi: w0(j), r: 0 })); if (label) b.push(teks(bx + L + 10 * s, by, 110 * s, tb * .94, fmt(v), { u: u * .98, b: 1, jangkar: 't', c: 'fg' })); }); });
    return { bentuk: b, opsi: { ket, label, S, u, plot: [px, y, pw, h], leg: [x, A.y, w, u * 1.4] } };
  }
  const lw = label ? 0 : Math.max(...tik.map((v) => lebarHuruf(fmt(v), F, 0, u * .95))) + 16 * s, sl = (w - lw) / n, barisK = Math.min(2, Math.max(...kat.map((c) => bungkus(c, { f: F, u, w: sl - 8 * s }).length))), uK = kat.some((c) => lebarHuruf(c.split(/\s+/).reduce((a, q) => (q.length > a.length ? q : a), ''), F, 0, u) > sl - 6 * s) ? u * .8 : u, bh = uK * 1.25 * barisK + 14 * s, px = x + lw, pw = w - lw, ph = h - bh - (label ? u * 1.3 : u * .5), py = y + (label ? u * 1.3 : u * .5), Y = (v) => py + ph - (v - S.bawah) / rentang * ph;
  tik.forEach((v) => { b.push(garis(px, Y(v), px + pw, Y(v), { garis: v === 0 ? 'fg/35' : k.g.grafik.kisi, tebal: 1.5 * s })); if (!label) b.push(teks(x, Y(v) - u * .7, lw - 14 * s, u * 1.4, fmt(v), { u: u * .95, rata: 'r', jangkar: 't', c: 'fg2' })); });
  kat.forEach((c, i) => b.push(teks(px + i * sl + 2 * s, py + ph + 10 * s, sl - 4 * s, bh, c, { u: uK, rata: 'c', c: 'fg' })));
  if (G.jenis === 'garis' || G.jenis === 'area') {
    seri.forEach((q, j) => {
      const P = q.nilai.map((v, i) => [px + (i + .5) * sl, Y(v || 0)]), x0 = P[0][0], x1 = P[n - 1][0], L = x1 - x0 || 1, d = P.map((p, i) => (i ? 'L' : 'M') + (p[0] - x0).toFixed(1) + ' ' + (p[1] - py).toFixed(1)).join('');
      if (G.jenis === 'area') b.push(jalur(x0, py, L, ph, `${d}L${L} ${ph}L0 ${ph}Z`, { vw: L, vh: ph, isi: { g: [[0, w0(j) + '/45'], [100, w0(j) + '/5']], sudut: 90 } })); b.push(jalur(x0, py, L, ph, d, { vw: L, vh: ph, garis: w0(j), tebal: 5 * s })); const rr = 7.5 * s; P.forEach((p) => b.push(bulat(p[0] - rr, p[1] - rr, rr * 2, rr * 2, { isi: 'bg', garis: w0(j), tebal: 4 * s })));
      if (label) q.nilai.forEach((v, i) => b.push(teks(P[i][0] - 70 * s, P[i][1] - u * 1.9, 140 * s, u * 1.3, fmt(v), { u, b: 1, rata: 'c', c: 'fg', jangkar: 't' })));
    });
    return { bentuk: b, opsi: { ket, label, S, u, uK, plot: [px, py, pw, ph], leg: [x, A.y, w, u * 1.4] } };
  }
  const tb = tum ? sl * .58 : sl * (m > 1 ? .72 : .56) / m; kat.forEach((c, i) => { let naik = 0; seri.forEach((q, j) => { const v = q.nilai[i] || 0; if (tum) { b.push(kotak(px + i * sl + (sl - tb) / 2, Y(naik + v), tb, Y(naik) - Y(naik + v), { isi: w0(j) })); if ((Y(naik) - Y(naik + v)) > u * 1.4) b.push(teks(px + i * sl, Y(naik + v), sl, Y(naik) - Y(naik + v), fmt(v), { u: u * .92, b: 1, rata: 'c', jangkar: 't', c: diAtas(w0(j), k.pal) })); naik += v; return; } const bx = px + i * sl + (sl - tb * m) / 2 + j * tb, y1 = Y(Math.max(0, v)), y2 = Y(Math.min(0, v)); b.push(kotak(bx + tb * .03, y1, tb * .94, Math.max(1, y2 - y1), { isi: w0(j) })); if (label) b.push(teks(bx - 40 * s, v >= 0 ? y1 - u * 1.35 : y2, tb + 80 * s, u * 1.3, fmt(v), { u, b: 1, rata: 'c', jangkar: 't', c: 'fg' })); }); });
  return { bentuk: b, opsi: { ket, label, S, u, uK, plot: [px, py, pw, ph], leg: [x, A.y, w, u * 1.4] } };
}
