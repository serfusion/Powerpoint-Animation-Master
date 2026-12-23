// Penjaga keterbacaan, berlaku untuk semua gaya, palet, dan warna merek pilihan sendiri:
//   hindari     hiasan besar mengecil ke arah tepi bila menyentuh tulisan sampul, bab, kutipan, atau penutup
//   jagaKontras tulisan dan ikon yang kurang kontras dengan warna di belakangnya digelapkan atau diterangkan (tetap acuan tema)
import { hexWarna, uraiWarna, keRgb, terangRelatif, keHex } from '../inti/warna.js';
import { susunBaris, skalaBentuk } from '../inti/bentuk.js';
import { kotakTeks } from '../inti/svg.js';
import { uraiJalur } from '../inti/jalur.js';

const teksDi = (q) => (q.j === 'teks' ? q : q.t ? kotakTeks(q) : null);
const kiri = (b) => (b.rata === 'c' ? b.x - b.w / 2 : b.rata === 'r' ? b.x - b.w : b.x);

// ---- bentuk mana yang menutupi sebuah titik
const poli = new Map();
function poligon(d) {
  let p = poli.get(d); if (p !== undefined) return p; if (d.length > 9000) p = null; else {
    p = []; let k = null, x = 0, y = 0; for (const s of uraiJalur(d)) {
      if (s[0] === 'M') { k = [[s[1], s[2]]]; p.push(k); x = s[1]; y = s[2]; } else if (s[0] === 'L') { k.push([s[1], s[2]]); x = s[1]; y = s[2]; } else if (s[0] === 'C') { for (let i = 1; i <= 8; i++) { const t = i / 8, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, e = t * t * t; k.push([a * x + b * s[1] + c * s[3] + e * s[5], a * y + b * s[2] + c * s[4] + e * s[6]]); } x = s[5]; y = s[6]; }
    }
  }
  if (poli.size > 600) poli.clear(); poli.set(d, p); return p;
}
function dalamPoligon(P, x, y, genap) {
  let n = 0; for (const k of P) for (let i = 0, j = k.length - 1; i < k.length; j = i++) { const [x1, y1] = k[j], [x2, y2] = k[i]; if ((y1 > y) !== (y2 > y) && x < (x2 - x1) * (y - y1) / (y2 - y1) + x1) n += genap ? 1 : y2 > y1 ? 1 : -1; } return genap ? n % 2 === 1 : n !== 0;
}
function kena(q, x, y) {
  if (q.putar) { const cx = q.x + q.w / 2, cy = q.y + q.h / 2, a = -q.putar * Math.PI / 180, dx = x - cx, dy = y - cy; x = cx + dx * Math.cos(a) - dy * Math.sin(a); y = cy + dx * Math.sin(a) + dy * Math.cos(a); }
  if (x < q.x || y < q.y || x > q.x + q.w || y > q.y + q.h) return false; if (q.j === 'kotak') return true;
  if (q.j === 'bulat') return ((x - q.x) / q.w * 2 - 1) ** 2 + ((y - q.y) / q.h * 2 - 1) ** 2 <= 1;
  if (q.j === 'jalur') { const P = poligon(q.d); return !!P && dalamPoligon(P, (x - q.x) * q.vw / q.w, (y - q.y) * q.vh / q.h, q.lubang); } return false;
}

// ---- warna sebuah isian (polos atau gradasi) di satu titik: [r, g, b, a]
function warnaTitik(isi, q, x, y, pal) {
  const w = (s) => [...keRgb(hexWarna(s, pal)), uraiWarna(s).a * (q.op ?? 1)]; if (typeof isi === 'string') return w(isi); let t; const L = isi.g || isi.r;
  if (isi.r) t = Math.hypot((x - q.x - q.w * (isi.px ?? .5)) / (q.w * .7071), (y - q.y - q.h * (isi.py ?? .5)) / (q.h * .7071)) * 100;
  else { const a = (isi.sudut || 0) * Math.PI / 180, dx = Math.cos(a), dy = Math.sin(a), l = (Math.abs(q.w * dx) + Math.abs(q.h * dy)) / 2; t = (((x - q.x - q.w / 2) * dx + (y - q.y - q.h / 2) * dy) / l + 1) * 50; }
  if (t <= L[0][0]) return w(L[0][1]); for (let i = 1; i < L.length; i++) if (t <= L[i][0]) { const a = w(L[i - 1][1]), b = w(L[i][1]), f = (t - L[i - 1][0]) / Math.max(.001, L[i][0] - L[i - 1][0]); return a.map((v, n) => v + (b[n] - v) * f); } return w(L[L.length - 1][1]);
}
const timpa = (d, [r, g, b, a]) => [d[0] + (r - d[0]) * a, d[1] + (g - d[1]) * a, d[2] + (b - d[2]) * a];
const Y = (c) => terangRelatif(keHex(c)), rasio = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05);

// Nilai 0..1 sebuah warna di atas beberapa titik latar: 1 = semua titik mencapai batas kontras. Rata-rata, supaya satu titik yang
// kebetulan mengenai hiasan kecil tidak mengalahkan seluruh baris.
const nilai = (s, titik, pal, batas) => { const c = keRgb(hexWarna(s, pal)), a = uraiWarna(s).a; let n = 0; for (const t of titik) n += Math.min(1, rasio(Y(a < 1 ? timpa(t, [...c, a]) : c), Y(t)) / batas); return n / titik.length; };
function sesuaikan(s, titik, pal, batas) {
  const kini = nilai(s, titik, pal, batas); if (kini > .995) return s; const u = uraiWarna(s), terang = titik.reduce((n, t) => n + Y(t), 0) / titik.length > .179; let baik = s, k = kini;
  const coba = (c) => { const v = nilai(c, titik, pal, batas); if (v > k + .004) { k = v; baik = c; } return v > .995; }, tulis = (z, a) => u.dasar + (z ? (z > 0 ? '+' : '-') + Math.abs(z) : '') + (a < 100 ? '/' + a : '');
  const z0 = Math.round(u.terang * 100); if (u.a < 1) for (let a = Math.round(u.a * 100) + 12; ; a += 12) { if (coba(tulis(z0, Math.min(100, a)))) return baik; if (a >= 100) break; }
  if (/^a\d$/.test(u.dasar)) for (let n = 1; n <= 6; n++) { const z = z0 + (terang ? -11 : 13) * n; if (Math.abs(z) > 78) break; if (coba(tulis(z, 100))) return baik; }
  if (!u.tema && k >= .8) return baik; for (const c of ['fg', 'bg', 'bg2']) coba(c); return baik;
}
// Warna tulisan di atas tumpukan isian polos (dipakai kepala tabel, yang menjadi tabel asli PowerPoint).
export const terbacaDi = (s, lapis, pal, batas = 3.6) => sesuaikan(s, [lapis.reduce((c, q) => { const v = hexWarna(q, pal); return timpa(c, [...keRgb(v), uraiWarna(q).a]); }, keRgb(pal.bg))], pal, batas);
export function jagaKontras(isiLatar, latar, objek, k) {
  const bawah = [], pal = k.pal, layar = { x: 0, y: 0, w: k.W, h: k.H };
  const di = (x, y) => { let c = warnaTitik(isiLatar, layar, x, y, pal).slice(0, 3); for (const q of bawah) if (kena(q, x, y)) { if (q.j === 'gambar') return null; c = timpa(c, warnaTitik(q.isi, q, x, y, pal)); } return c; };
  const catat = (q) => { if ((q.isi && q.isi !== 'none' && ['kotak', 'bulat', 'jalur'].includes(q.j)) || q.j === 'gambar') bawah.push(q); };
  latar.forEach(catat);
  for (const o of objek) {
    const asli = o.grafik || o.tabel; // grafik dan tabel ditulis sebagai benda asli PowerPoint dengan warnanya sendiri
    o.bentuk = o.bentuk.map((q) => {
      if (q.j === 'ikon') { if (asli || !q.warna) return q; const t = di(q.x + q.w / 2, q.y + q.h / 2); return t ? { ...q, warna: sesuaikan(q.warna, [t], pal, 2.6) } : q; }
      catat(q); const t = teksDi(q); if (!t || asli) return q;
      const per = new Map(); for (const b of susunBaris(t, k.F).baris) { if (!b.w) continue; const x = kiri(b); for (const f of [.03, .2, .35, .5, .65, .8, .97]) for (const v of [.12, .56]) { const c = di(x + b.w * f, b.y - b.u * v); if (c) (per.get(b.n) || per.set(b.n, { u: b.u, b: b.b, t: [] }).get(b.n)).t.push(c); } }
      let ubah = false, cSorot = t.cSorot; const alinea = t.alinea.map((al, i) => { const p = per.get(i); if (!p) return al; const batas = p.u >= 24 * k.s || (p.b && p.u >= 18.5 * k.s) ? 3.15 : 4.5, lama = al.c || t.c, baru = sesuaikan(lama, p.t, pal, batas), sorot = al.isi.some?.((r) => r.h) ? sesuaikan(t.cSorot || 'a1', p.t, pal, batas) : null; if (sorot && sorot !== (t.cSorot || 'a1')) { cSorot = sorot; ubah = true; } if (baru === lama) return al; ubah = true; return { ...al, c: baru }; });
      if (!ubah) return q; return q.j === 'teks' ? { ...q, alinea, cSorot } : { ...q, t: { ...q.t, alinea, cSorot } };
    });
  }
}

// ---- hiasan tidak menimpa tulisan; yang sudah terlalu kecil tetapi masih menyentuh tidak dipasang
const kuat = (q) => { const a = (s) => (typeof s === 'string' ? uraiWarna(s).a * (q.op ?? 1) : 0); return (q.isi && (q.isi.g || a(q.isi) >= .3)) || (q.garis && a(q.garis) >= .3) || q.j === 'ikon' || q.j === 'teks'; };
function sentuh(q, [x, y, w, h]) {
  if (q.j === 'bulat') { const rx = q.w / 2 + (q.garis ? q.tebal / 2 : 0), ry = q.h / 2 + (q.garis ? q.tebal / 2 : 0), cx = q.x + q.w / 2, cy = q.y + q.h / 2, dx = Math.max(x - cx, 0, cx - x - w), dy = Math.max(y - cy, 0, cy - y - h); return (dx / rx) ** 2 + (dy / ry) ** 2 < 1; }
  let { x: a, y: b, w: c, h: d } = q; if (q.putar) { const r = Math.abs(q.putar) * Math.PI / 180, W = c * Math.abs(Math.cos(r)) + d * Math.abs(Math.sin(r)), H = c * Math.abs(Math.sin(r)) + d * Math.abs(Math.cos(r)); a -= (W - c) / 2; b -= (H - d) / 2; c = W; d = H; } return a < x + w && a + c > x && b < y + h && b + d > y;
}
export function hindari(ph, isi, k) {
  const R = []; for (const o of isi) if (o.peran !== 'hias') for (const q of o.bentuk) { const t = teksDi(q); if (t) for (const b of susunBaris(t, k.F).baris) if (b.w) { const p = 7 * k.s; R.push([kiri(b) - p, b.y - b.u * .78 - p, b.w + 2 * p, b.u * .98 + 2 * p]); } } if (!R.length) return ph;
  const kel = new Map(); ph.forEach((o) => { if (!o.alas) (kel.get(o.kel) || kel.set(o.kel, []).get(o.kel)).push(o); }); const ganti = new Map();
  for (const L of kel.values()) {
    const S = L.flatMap((o) => o.bentuk).filter(kuat); if (!S.some((q) => R.some((r) => sentuh(q, r)))) continue;
    const x0 = Math.min(...S.map((q) => q.x)), y0 = Math.min(...S.map((q) => q.y)), x1 = Math.max(...S.map((q) => q.x + q.w)), y1 = Math.max(...S.map((q) => q.y + q.h)), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    const ax = cx > k.W * .56 ? Math.min(x1, k.W) : cx < k.W * .44 ? Math.max(x0, 0) : cx, ay = cy > k.H * .56 ? Math.min(y1, k.H) : cy < k.H * .44 ? Math.max(y0, 0) : cy;
    const masih = (f) => S.some((q) => { const z = skalaBentuk(q, f, ax, ay); return R.some((r) => sentuh(z, r)); }); let f = .96; while (f > .4 && masih(f)) f -= .04; const buang = f <= .4 && masih(f);
    for (const o of L) ganti.set(o, buang ? null : [f, ax, ay]);
  }
  return ph.filter((o) => ganti.get(o) !== null).map((o) => { const g = ganti.get(o); if (!g) return o; const [f, ax, ay] = g; return { ...o, bentuk: o.bentuk.map((q) => skalaBentuk(q, f, ax, ay)), x: ax + (o.x - ax) * f, y: ay + (o.y - ay) * f, w: o.w * f, h: o.h * f }; });
}
