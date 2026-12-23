// Tata letak: isi slide -> objek-objek siap gambar. Ukuran tulisan sengaja besar; yang tidak muat dipindah ke slide lanjutan.
import { kotak, bulat, garis, teks, ikon, gambar, jalur, pra, objek, acak, skalaBentuk } from '../inti/bentuk.js';
import { bungkus, pas, polos, tinggiTeks, kataTerpanjang, lebarHuruf, uraiGaya, seimbang } from '../inti/ukur.js';
import { diAtas, hexWarna, kontras } from '../inti/warna.js';
import { busurD } from '../gaya/alat.js';
import { aks } from '../gaya/dasar.js';
import { gambarGrafik } from './grafik.js';
import { hindari, jagaKontras, terbacaDi } from './jaga.js';

export const KANVAS = {
  169: { w: 1280, h: 720, emu: 9525, n: { id: 'Layar lebar 16:9', en: 'Widescreen 16:9' } },
  43: { w: 1024, h: 768, emu: 8929.6875, n: { id: 'Layar 4:3', en: 'Standard 4:3' } },
  11: { w: 1080, h: 1080, emu: 9525, n: { id: 'Persegi 1:1', en: 'Square 1:1' } },
  916: { w: 1080, h: 1920, emu: 6350, n: { id: 'Tegak 9:16', en: 'Story 9:16' } },
  a4: { w: 1240, h: 1754, emu: 6096.774, n: { id: 'Kertas A4', en: 'A4 paper' } },
};
export const TIPE = ['sampul', 'bab', 'agenda', 'poin', 'langkah', 'linimasa', 'banding', 'angka', 'grafik', 'tabel', 'kutipan', 'teks', 'gambar', 'siklus', 'piramida', 'corong', 'matriks', 'pusat', 'penutup'];

// Warna grafik: aksen yang hampir menyatu dengan latar (mis. kuning di atas putih) dipakai paling akhir.
const urutGrafik = (W, pal) => { const c = (a) => kontras(hexWarna(a, pal), pal.bg), kuat = W.filter((a) => c(a) >= 1.75); return [...kuat, ...W.filter((a) => !kuat.includes(a)).sort((a, b) => c(b) - c(a))]; };
export function buatKit(g, pal, kanvas, F, o = {}) {
  const { w: W, h: H } = kanvas, s = Math.sqrt(W * H / 921600), z = o.besar || 1, tegak = H > W * 1.12, kotakan = !tegak && W / H < 1.2;
  const m = Math.round(Math.min(72 * s, W * .068));
  return { W, H, s, z, m, tegak, kotakan, g, pal, F, warnaGrafik: urutGrafik(g.grafik.warna, pal), nomor: 0, total: 1, maju: 0, u: { judul: g.judul.u * s * z, sub: 31 * s * z, isi: 27 * s * z, kecil: 21 * s * z, label: 19 * s * z, min: 20 * s }, ...o };
}
const padatIsi = (k) => k.g.padatIsi ?? Math.max(k.g.padat, 24), tengah = (A, h, r = .4) => A.y + Math.max(0, (A.h - h) * r);
const T = (isi, o = {}) => ({ isi: isi ?? '', ...o });
const ada = (x) => polos(x ?? '').trim() !== '';

// Kecilkan bersama: satu skala untuk semua kotak supaya ukuran tulisan antar-kartu sama.
const ukuranAl = (x, t) => Math.round((x.min + (x.maks - x.min) * t) * 10) / 10;
function skalaBersama(daftar, F, batas) {
  let t = 1; const ukur = (t) => daftar.every((d) => {
    let h = 0; for (const a of d.a) { if (!ada(a.isi)) continue; const u = ukuranAl(a, t), f = F[a.f || 'i']; if (kataTerpanjang(a.isi, f, a.b, u) > d.w) return false; h += (h ? (a.jarak || 0) : 0) + tinggiTeks(a.isi, { f, b: a.b, u, w: d.w, lh: a.lh || 1.25 }); } return h <= d.h + 1;
  });
  while (t > 0 && !ukur(t)) t -= .05; return { t: Math.max(0, t), muat: ukur(Math.max(0, t)) };
}
const alinea = (a, t) => a.filter((x) => ada(x.isi)).map((x) => ({ isi: x.isi, u: ukuranAl(x, t), b: x.b || 0, f: x.f, c: x.c, lh: x.lh, jarak: x.jarak, edit: x.edit }));
const tinggiAlinea = (k, al, w) => al.reduce((n, a, i) => n + (i ? a.jarak || 0 : 0) + tinggiTeks(a.isi, { f: k.F[a.f || 'i'], b: a.b, u: a.u, w, lh: a.lh || 1.25 }), 0);

// ---- judul slide: letaknya sama di semua slide isi
function kepala(k, s, out) {
  const j = k.g.judul, lebar = k.W - 2 * k.m - (k.g.ruangSudut ?? 90) * k.s, isi = j.kapital ? polos(s.judul).toUpperCase() : s.judul; let y = k.g.atas != null ? k.g.atas * k.s : k.m * .82;
  if (j.label) {
    const l = j.label(k, s); if (l) { out.push(objek('Label', 'label', [teks(k.m, y, lebar, 26 * k.s, l, { f: j.labelF || 'm', u: k.u.label, c: j.labelC || 'a1', b: j.labelB ?? 1, spasi: j.labelSpasi ?? .08, lh: 1.2 })], { urut: 0 })); y += 34 * k.s; }
  }
  if (!ada(isi)) return y;
  const satu = pas(isi, { f: k.F.j, b: j.b, w: lebar, h: k.H * .24, max: k.u.judul, min: k.u.judul * .84, lh: j.lh, spasi: j.spasi, baris: 1 }), p = satu.muat ? satu : pas(isi, { f: k.F.j, b: j.b, w: lebar, h: k.H * .24, max: k.u.judul, min: k.u.judul * .66, lh: j.lh, spasi: j.spasi, baris: k.tegak ? 3 : 2 });
  const h = Math.max(p.h, k.u.judul * j.lh), lb = p.baris > 1 ? seimbang(isi, { f: k.F.j, b: j.b, u: p.u, spasi: j.spasi, w: lebar }) : lebar; const t = teks(k.m, y, lb, h, isi, { f: 'j', u: p.u, b: j.b, c: j.c, lh: j.lh, spasi: j.spasi, edit: 'judul', geser: j.geser?.(k) });
  const hias = j.hias?.(k, { x: k.m, y, w: Math.min(lebar, p.w), h: p.h, u: p.u, baris: p.baris }); if (hias?.length) out.push(objek('Hiasan judul', 'hias', hias, { urut: 0 }));
  out.push(objek('Judul', 'judul', [t], { ph: 'title', urut: 0 }));
  return y + h + (j.jarak ?? 34) * k.s;
}
const wilayah = (k, y) => ({ x: k.m, y, w: k.W - 2 * k.m, h: k.H - y - Math.max(k.m * (k.g.bawah ?? .92), (k.g.alas || 0) * k.s) });

// ---- potongan umum
function isiKartu(k, x, y, w, h, b, i, t, o = {}) {
  const wk = k.g.warnaKartu(k, i, o), p = (o.padat ?? k.g.padat) * k.s, out = [k.g.kartu(k, x, y, w, h, i, o)]; const si = o.si || 66 * k.s, ik = o.ikon !== false;
  const al = alinea(paraButir(k, b, i, wk, o), t);
  if (o.mendatar) {
    const tx = x + p + (ik ? si + p * .75 : 0), tw = w - (tx - x) - p; const ty = y + p * .6, th = h - p * 1.2;
    if (ik) out.push(o.nomor ? k.g.nomor(k, i + 1, x + p, y + (h - si) / 2, si, i) : k.g.wadah(k, b.ikon, x + p, y + (h - si) / 2, si, i, wk));
    out.push(teks(tx, ty, tw, th, al, { jangkar: 't' }));
  } else {
    if (ik) out.push(o.nomor ? k.g.nomor(k, i + 1, x + p, y + p, si, i) : k.g.wadah(k, b.ikon, x + p, y + p, si, i, wk));
    const ty = y + p + (ik ? si + (o.selaIkon ?? 20) * k.s : 0); out.push(teks(x + p, ty, w - 2 * p, y + h - p - ty, al, {}));
  }
  return out;
}
const paraButir = (k, b, i, wk, o = {}) => [
  { isi: b.j, maks: (o.uj || 36) * k.s * k.z, min: 21 * k.s, b: 1, f: 'j', c: wk.j, lh: 1.18, edit: `butir.${i}.j` },
  { isi: b.d, maks: (ada(b.j) ? (o.ud || 29) : (o.uj || 36) * .94) * k.s * k.z, min: 18 * k.s, c: ada(b.j) ? wk.d : wk.j, lh: 1.32, jarak: 7 * k.s, edit: `butir.${i}.d` }];

function kisiUntuk(n, A, k) {
  if (k.tegak) return n <= 4 ? { kol: 1, bar: n } : { kol: 2, bar: Math.ceil(n / 2) };
  if (k.kotakan) return n <= 3 ? { kol: 1, bar: n } : { kol: 2, bar: Math.ceil(n / 2) };
  return n <= 3 ? { kol: n, bar: 1 } : n === 4 ? { kol: 2, bar: 2 } : n <= 6 ? { kol: 3, bar: 2 } : n <= 8 ? { kol: 4, bar: 2 } : { kol: 3, bar: Math.ceil(n / 3) };
}
function petak(n, A, k, sela) {
  const { kol, bar } = kisiUntuk(n, A, k), h = (A.h - sela * (bar - 1)) / bar, out = []; let i = 0;
  for (let r = 0; r < bar; r++) { const sisa = Math.min(kol, n - i), w = (A.w - sela * (sisa - 1)) / sisa; for (let c = 0; c < sisa; c++, i++) out.push({ x: A.x + c * (w + sela), y: A.y + r * (h + sela), w, h }); } return out;
}

// ---- POIN
const POIN = {
  kisi(k, s, A) {
    const n = s.butir.length, sela = k.g.sela * k.s; let P = petak(n, A, k, sela); const mendatar = P[0].w / P[0].h > 2.05, p = k.g.padat * k.s; let si = (mendatar ? Math.min(92 * k.s, P[0].h - 1.4 * Math.max(p, 20 * k.s)) : 82 * k.s); if (!mendatar && P[0].h < 250 * k.s) si = 56 * k.s;
    const o = { mendatar, si, selaIkon: P[0].h < 250 * k.s ? 12 : 24, ...(n > 4 ? { uj: 31, ud: 25 } : {}) };
    const ruang = (q) => mendatar ? { w: q.w - 2 * p - si - p * .75, h: q.h - p * 1.2 } : { w: q.w - 2 * p, h: q.h - 2 * p - si - o.selaIkon * k.s };
    const t = skalaBersama(P.map((q, i) => ({ ...ruang(q), a: paraButir(k, s.butir[i], i, k.g.warnaKartu(k, i, o), o) })), k.F);
    // kartu tidak perlu setinggi layar: rapatkan bila isinya sedikit
    if (!mendatar) {
      const bar = kisiUntuk(n, A, k).bar, butuh = Math.max(...P.map((q, i) => tinggiAlinea(k, alinea(paraButir(k, s.butir[i], i, k.g.warnaKartu(k, i, o), o), t.t), ruang(q).w))) + 2 * p + si + o.selaIkon * k.s + 6 * k.s;
      const h = Math.max(Math.min(P[0].h, butuh * 1.12), Math.min(P[0].h, 300 * k.s / (bar > 1 ? 1.35 : 1))); const total = h * bar + sela * (bar - 1), y0 = A.y + Math.max(0, (A.h - total) * .42); P = P.map((q) => { const r = Math.round((q.y - A.y) / (q.h + sela)); return { ...q, h, y: y0 + r * (h + sela) }; });
    }
    return { muat: t.muat, o: P.map((q, i) => objek('Kartu ' + (i + 1), 'butir', isiKartu(k, q.x, q.y, q.w, q.h, s.butir[i], i, t.t, o), { urut: i + 1 })) };
  },
  baris(k, s, A) {
    const n = s.butir.length, sela = (k.g.selaBaris ?? 16) * k.s, h = Math.min((A.h - sela * (n - 1)) / n, 168 * k.s * (k.tegak ? 1.5 : 1)), si = Math.min(84 * k.s, h - 26 * k.s), p = k.g.padat * k.s, o = { mendatar: true, si, polos: true };
    const dua = !k.tegak && !k.kotakan && s.butir.every((b) => ada(b.j) && ada(b.d)); const x0 = A.x + p * .8 + si + p * .9, w0 = A.w - (x0 - A.x) - p * .8, wj = dua ? w0 * .36 : w0;
    const a = s.butir.map((b, i) => paraButir(k, b, i, k.g.warnaKartu(k, i, o), { uj: 35, ud: 29 }));
    const t = skalaBersama(dua ? a.flatMap(([j, d]) => [{ w: wj, h: h - 16 * k.s, a: [j] }, { w: w0 - wj - p, h: h - 16 * k.s, a: [d] }]) : a.map((x) => ({ w: w0, h: h - 16 * k.s, a: x })), k.F);
    const y0 = A.y + Math.max(0, (A.h - n * h - sela * (n - 1)) * .4);
    return { muat: t.muat, o: s.butir.map((b, i) => {
      const y = y0 + i * (h + sela), [j, d] = a[i], out = [k.g.kartu(k, A.x, y, A.w, h, i, { baris: true, n }), (s.nomor ? k.g.nomor(k, i + 1, A.x + p * .8, y + (h - si) / 2, si, i) : k.g.wadah(k, b.ikon, A.x + p * .8, y + (h - si) / 2, si, i, k.g.warnaKartu(k, i, o)))];
      if (dua) out.push(teks(x0, y + 8 * k.s, wj, h - 16 * k.s, alinea([j], t.t), { jangkar: 't' }), teks(x0 + wj + p, y + 8 * k.s, w0 - wj - p, h - 16 * k.s, alinea([d], t.t), { jangkar: 't' })); else out.push(teks(x0, y + 8 * k.s, w0, h - 16 * k.s, alinea([j, d], t.t), { jangkar: 't' }));
      return objek('Baris ' + (i + 1), 'butir', out, { urut: i + 1 });
    }) };
  },
  // satu kartu utama besar + sisanya
  sorot(k, s, A) {
    const n = s.butir.length; if (n < 3 || n > 5 || k.tegak || k.kotakan) return POIN.kisi(k, s, A);
    const sela = k.g.sela * k.s, w1 = A.w * .4, x2 = A.x + w1 + sela, w2 = A.w - w1 - sela, r = n - 1, h2 = (A.h - sela * .8 * (r - 1)) / r, p = k.g.padat * k.s, pU = padatIsi(k) * 1.2, si = Math.min(84 * k.s, h2 - 22 * k.s), si1 = 112 * k.s;
    const o1 = { utama: true, si: si1, uj: 46, ud: 32, selaIkon: 28, padat: pU }, o = { mendatar: true, si };
    const t1 = skalaBersama([{ w: w1 - 2 * pU * k.s, h: A.h - 2 * pU * k.s - si1 - 28 * k.s, a: paraButir(k, s.butir[0], 0, k.g.warnaKartu(k, 0, o1), o1) }], k.F);
    const t = skalaBersama(s.butir.slice(1).map((b, i) => ({ w: w2 - 2.75 * p - si, h: h2 - p * 1.1, a: paraButir(k, b, i + 1, k.g.warnaKartu(k, i + 1, o), o) })), k.F);
    return { muat: t.muat && t1.muat, o: [objek('Kartu utama', 'butir', isiKartu(k, A.x, A.y, w1, A.h, s.butir[0], 0, t1.t, o1), { urut: 1, utama: 1 }), ...s.butir.slice(1).map((b, i) => objek('Kartu ' + (i + 2), 'butir', isiKartu(k, x2, A.y + i * (h2 + sela * .8), w2, h2, b, i + 1, t.t, o), { urut: i + 2 }))] };
  },
};

// ---- LANGKAH
const LANGKAH = {
  alur(k, s, A) {
    const n = s.butir.length; if (k.tegak || k.kotakan) return tegakLangkah(k, s, A); if (n > 5) return POIN.kisi({ ...k, g: { ...k.g, wadah: (K, nm, x, y, z, i) => K.g.nomor(K, i + 1, x, y, z, i) } }, s, A);
    const w = A.w / n, si = (n > 4 ? 92 : 108) * k.s, o = { uj: n > 4 ? 30 : 37, ud: n > 4 ? 24 : 29 }, wk = k.g.warnaKartu(k, 0, { polos: true, langkah: true }), pw = w - 26 * k.s;
    const t = skalaBersama(s.butir.map((b, i) => ({ w: pw, h: A.h - si - 34 * k.s, a: paraButir(k, b, i, wk, o) })), k.F), out = [], hT = Math.max(...s.butir.map((b, i) => tinggiAlinea(k, alinea(paraButir(k, b, i, wk, o), t.t), pw))), y = tengah(A, si + 34 * k.s + hT, .42);
    s.butir.forEach((b, i) => {
      const cx = A.x + i * w + si / 2; if (i < n - 1) out.push(objek('Panah ' + (i + 1), 'sambung', k.g.sambung(k, cx + si / 2 + 14 * k.s, y + si / 2, A.x + (i + 1) * w - 14 * k.s, y + si / 2, i), { urut: i + 1.5 }));
      out.push(objek('Langkah ' + (i + 1), 'butir', [k.g.nomor(k, i + 1, A.x + i * w, y, si, i), teks(A.x + i * w, y + si + 34 * k.s, pw, hT + 8 * k.s, alinea(paraButir(k, b, i, wk, o), t.t))], { urut: i + 1 }));
    }); return { muat: t.muat, o: out };
  },
  tangga(k, s, A) {
    const n = s.butir.length; if (k.tegak || k.kotakan) return tegakLangkah(k, s, A); if (n < 3 || n > 5) return LANGKAH.alur(k, s, A);
    const sela = 16 * k.s, w = (A.w - sela * (n - 1)) / n, naik = Math.min(58 * k.s, A.h * .5 / n), hD = A.h - naik * (n - 1), p = 24 * k.s, si = 64 * k.s, o = { uj: n > 4 ? 28 : 34, ud: n > 4 ? 22 : 27, padat: 24, si };
    const t = skalaBersama(s.butir.map((b, i) => ({ w: w - 2 * p, h: hD - 2 * p - si - 16 * k.s, a: paraButir(k, b, i, k.g.warnaKartu(k, i, o), o) })), k.F);
    return { muat: t.muat, o: s.butir.map((b, i) => objek('Tangga ' + (i + 1), 'butir', isiKartu(k, A.x + i * (w + sela), A.y + (n - 1 - i) * naik, w, hD + i * naik, b, i, t.t, { ...o, nomor: true, selaIkon: 16 }), { urut: i + 1 })) };
  },
  panah(k, s, A) {
    const n = s.butir.length; if (k.tegak || k.kotakan) return tegakLangkah(k, s, A); if (n < 3 || n > 5 || s.butir.some((b) => !ada(b.j) || !ada(b.d))) return LANGKAH.alur(k, s, A);
    const h = 140 * k.s, tum = 36 * k.s, w = (A.w + (n - 1) * tum) / n, wk = k.g.warnaKartu(k, 0, { polos: true, langkah: true }), a = s.butir.map((b, i) => paraButir(k, b, i, wk, { uj: 34, ud: n > 4 ? 26 : 30 }));
    const tj = skalaBersama(a.map(([j]) => ({ w: w - h * .5 - 34 * k.s, h: h - 14 * k.s, a: [j] })), k.F), td = skalaBersama(a.map(([, d]) => ({ w: w - tum - 34 * k.s, h: A.h - h - 34 * k.s, a: [d] })), k.F), hT = Math.max(...a.map(([, d]) => tinggiAlinea(k, alinea([d], td.t), w - tum - 34 * k.s))), y = tengah(A, h + 34 * k.s + hT, .42);
    return { muat: tj.muat && td.muat, o: s.butir.map((b, i) => {
      const x = A.x + i * (w - tum), c = aks(i), bentuk = pra(i ? 'chevron' : 'homePlate', x, y, w, h, { adj: .3, ...(k.g.panah?.(k, i) || { isi: c }) }), ct = k.g.panahC?.(k, i) || diAtas(c, k.pal), al = alinea([a[i][0]], tj.t).map((q) => ({ ...q, c: ct }));
      return objek('Panah ' + (i + 1), 'butir', [bentuk, teks(x + (i ? h * .3 : 0) + 20 * k.s, y + 7 * k.s, w - h * .5 - (i ? 34 : 24) * k.s, h - 14 * k.s, al, { jangkar: 't' }), teks(x + 10 * k.s + (i ? h * .12 : 0), y + h + 30 * k.s, w - tum - 34 * k.s, hT + 8 * k.s, alinea([a[i][1]], td.t))], { urut: i + 1 });
    }) };
  },
};
function tegakLangkah(k, s, A) {
  const n = s.butir.length, h = Math.min(A.h / n, 270 * k.s), si = Math.min(84 * k.s, h * .5), wk = k.g.warnaKartu(k, 0, { polos: true, langkah: true }), o = { uj: 38, ud: 30 }, x = A.x + si + 30 * k.s, w = A.w - si - 30 * k.s, y0 = tengah(A, h * n - Math.max(0, h - si - 60 * k.s), .3);
  const t = skalaBersama(s.butir.map((b, i) => ({ w, h: h - 24 * k.s, a: paraButir(k, b, i, wk, o) })), k.F), out = [];
  s.butir.forEach((b, i) => { const y = y0 + i * h; if (i < n - 1) out.push(objek('Garis ' + (i + 1), 'sambung', k.g.sambung(k, A.x + si / 2, y + si + 10 * k.s, A.x + si / 2, y + h - 10 * k.s, i), { urut: i + 1.5 })); out.push(objek('Langkah ' + (i + 1), 'butir', [k.g.nomor(k, i + 1, A.x, y, si, i), teks(x, y + si * .12, w, h - 24 * k.s, alinea(paraButir(k, b, i, wk, o), t.t))], { urut: i + 1 })); });
  return { muat: t.muat, o: out };
}

// ---- LINI MASA
function linimasa(k, s, A) {
  const n = s.butir.length, wk = k.g.warnaKartu(k, 0, { polos: true, langkah: true });
  const para = (b, i, o = {}) => [{ isi: b.w, maks: (o.uw || 48) * k.s * k.z, min: 24 * k.s, b: 1, f: 'j', c: k.g.linimasaC?.(k, i) || aks(i), lh: 1.15, edit: `butir.${i}.w` }, { isi: b.j, maks: 33 * k.s * k.z, min: 20 * k.s, b: 1, c: wk.j, lh: 1.2, jarak: 6 * k.s, edit: `butir.${i}.j` }, { isi: b.d, maks: 28 * k.s * k.z, min: 17.5 * k.s, c: wk.d, lh: 1.3, jarak: 5 * k.s, edit: `butir.${i}.d` }];
  if (k.tegak || k.kotakan || n > 6) {
    const kol = k.tegak || k.kotakan ? 1 : 2, bar = Math.ceil(n / kol), h = Math.min(A.h / bar, 250 * k.s), w = (A.w - (kol - 1) * 50 * k.s) / kol, out = [], r = 13 * k.s;
    const t = skalaBersama(s.butir.map((b, i) => ({ w: w - 56 * k.s, h: h - 18 * k.s, a: para(b, i) })), k.F);
    for (let c = 0; c < kol; c++) { const m = Math.min(bar, n - c * bar); if (m > 0) out.push(objek('Garis waktu ' + (c + 1), 'sumbu', [garis(A.x + c * (w + 50 * k.s) + r, A.y + r, A.x + c * (w + 50 * k.s) + r, A.y + (m - 1) * h + r * 2, { garis: 'fg2/35', tebal: 4 * k.s })], { urut: .5 })); }
    s.butir.forEach((b, i) => { const c = Math.floor(i / bar), x = A.x + c * (w + 50 * k.s), y = A.y + (i % bar) * h; out.push(objek('Waktu ' + (i + 1), 'butir', [bulat(x, y + r * .6, r * 2, r * 2, { isi: k.g.linimasaC?.(k, i) || aks(i), garis: 'bg', tebal: 5 * k.s }), teks(x + 52 * k.s, y - 3 * k.s, w - 56 * k.s, h - 18 * k.s, alinea(para(b, i), t.t))], { urut: i + 1 })); }); return { muat: t.muat, o: out };
  }
  const w = A.w / n, hW = 78 * k.s, r = 17 * k.s, pw = w - 28 * k.s, aw = (b, i) => [para(b, i)[0]], ak = (b, i) => para(b, i).slice(1);
  const t1 = skalaBersama(s.butir.map((b, i) => ({ w: pw, h: hW - 20 * k.s, a: aw(b, i) })), k.F), t = skalaBersama(s.butir.map((b, i) => ({ w: pw, h: A.h - hW - 64 * k.s, a: ak(b, i) })), k.F), hT = Math.max(...s.butir.map((b, i) => tinggiAlinea(k, alinea(ak(b, i), t.t), pw))), atas = tengah(A, hW + 40 * k.s + hT, .42), y = atas + hW;
  const out = [objek('Garis waktu', 'sumbu', [garis(A.x, y, A.x + A.w, y, { garis: 'fg2/35', tebal: 4 * k.s })], { urut: .5 })];
  s.butir.forEach((b, i) => { const x = A.x + i * w; out.push(objek('Waktu ' + (i + 1), 'butir', [teks(x, atas - 16 * k.s, pw, hW - 12 * k.s, alinea(aw(b, i), t1.t), { jangkar: 'b' }), bulat(x, y - r, r * 2, r * 2, { isi: k.g.linimasaC?.(k, i) || aks(i), garis: 'bg', tebal: 5 * k.s }), teks(x, y + 36 * k.s, pw, hT + 8 * k.s, alinea(ak(b, i), t.t))], { urut: i + 1 })); });
  return { muat: t.muat && t1.muat, o: out };
}

// ---- BANDING
function banding(k, s, A) {
  const n = s.kolom.length, tg = k.tegak || k.kotakan && n > 2, sela = (n === 2 ? 44 : 26) * k.s, w = tg ? A.w : (A.w - sela * (n - 1)) / n, h0 = tg ? (A.h - sela * (n - 1)) / n : A.h, p = padatIsi(k) * 1.15 * k.s, out = [];
  const wk = (i) => k.g.warnaKartu(k, i, { banding: true }), kep = 44 * k.s, isi = (c, i) => c.butir.flatMap((b, j) => { const a = ada(b.j) && ada(b.d) ? `**${polos(b.j)}:** ${polos(b.d)}` : (b.j || b.d); return [{ isi: a, maks: 32 * k.s * k.z, min: 18.5 * k.s, c: wk(i).j, lh: 1.28, jarak: 15 * k.s, edit: `kolom.${i}.butir.${j}.${ada(b.j) ? 'j' : 'd'}`, butir: 1 }]; });
  const tk = skalaBersama(s.kolom.map((c, i) => ({ w: w - 2 * p, h: kep * 1.9, a: [{ isi: c.j, maks: 44 * k.s * k.z, min: 24 * k.s, b: 1, f: 'j', lh: 1.15 }] })), k.F);
  const hk = Math.max(...s.kolom.map((c) => tinggiTeks(c.j, { f: k.F.j, b: 1, u: 24 * k.s + (44 * k.z - 24) * k.s * tk.t, w: w - 2 * p, lh: 1.15 }))) + 20 * k.s;
  const t = skalaBersama(s.kolom.map((c, i) => ({ w: w - 2 * p - 34 * k.s, h: h0 - 2 * p - hk, a: isi(c, i) })), k.F), hT = Math.max(...s.kolom.map((c, i) => tinggiAlinea(k, isi(c, i).map((a) => ({ ...a, u: a.min + (a.maks - a.min) * t.t })), w - 2 * p - 34 * k.s))), h = tg ? h0 : Math.min(h0, Math.max(h0 * .74, hT + hk + 2 * p + 10 * k.s)), yA = tg ? A.y : tengah(A, h, .4);
  s.kolom.forEach((c, i) => {
    const x = tg ? A.x : A.x + i * (w + sela), y = tg ? A.y + i * (h + sela) : yA, W = wk(i), al = isi(c, i).map((a) => ({ isi: a.isi, u: a.min + (a.maks - a.min) * t.t, c: a.c, lh: a.lh, jarak: a.jarak, butir: 1, butirC: W.a || aks(i), edit: a.edit }));
    out.push(objek('Kolom ' + (i + 1), 'butir', [k.g.kartu(k, x, y, w, h, i, { banding: true }), teks(x + p, y + p, w - 2 * p, hk - 12 * k.s, [T(c.j, { u: 24 * k.s + (44 * k.z - 24) * k.s * tk.t, b: 1, f: 'j', c: W.a || aks(i), lh: 1.15, edit: `kolom.${i}.j` })]), teks(x + p, y + p + hk, w - 2 * p, h - 2 * p - hk, al)], { urut: i + 1 }));
  });
  if (n === 2 && !tg) { const d = 84 * k.s, x = A.x + w + sela / 2 - d / 2, y = yA + h / 2 - d / 2; out.push(objek('Lawan', 'lencana', k.g.lawan ? k.g.lawan(k, x, y, d) : [bulat(x, y, d, d, { isi: 'fg', garis: 'bg', tebal: 7 * k.s, t: { alinea: [T('VS')], u: 24 * k.s, b: 1, f: 'j', c: 'bg', sisip: 0 } })], { urut: 1.5 })); }
  return { muat: t.muat, o: out };
}

// ---- ANGKA
const persen = (s) => { const m = /^\s*(\d+(?:[.,]\d+)?)\s*%\s*$/.exec(polos(s)); return m ? Math.min(100, parseFloat(m[1].replace(',', '.'))) : null; };
const ANGKA = {
  kartu(k, s, A) {
    const n = s.butir.length, sela = k.g.sela * k.s;
    if (n === 1) {
      const b = s.butir[0], w = k.tegak || k.kotakan ? A.w : A.w * .54, u = pas(b.n, { f: k.F.j, b: 1, w, h: A.h * (k.tegak ? .4 : .8), max: 280 * k.s, min: 80 * k.s, lh: 1, baris: 1 }), x2 = k.tegak || k.kotakan ? A.x : A.x + Math.min(w, u.w) + 46 * k.s, y2 = k.tegak || k.kotakan ? A.y + u.h + 20 * k.s : A.y, w2 = A.x + A.w - x2, h2 = A.y + A.h - y2;
      const a = [{ isi: b.j, maks: 44 * k.s * k.z, min: 27 * k.s, b: 1, f: 'j', c: 'fg', lh: 1.15, edit: 'butir.0.j' }, { isi: b.d, maks: 29 * k.s * k.z, min: 21 * k.s, c: 'fg2', lh: 1.35, jarak: 14 * k.s, edit: 'butir.0.d' }], t = skalaBersama([{ w: w2, h: h2, a }], k.F);
      return { muat: t.muat, o: [objek('Angka utama', 'angka', [teks(A.x, A.y, w, k.tegak || k.kotakan ? u.h : A.h, [T(b.n, { u: u.u, b: 1, f: 'j', c: k.g.angka.c(0), lh: 1, edit: 'butir.0.n' })], { jangkar: 't' })], { urut: 1 }), objek('Keterangan angka', 'butir', [teks(x2, y2, w2, h2, alinea(a, t.t), { jangkar: k.tegak || k.kotakan ? 'a' : 't' })], { urut: 2 })] };
    }
    const P = petak(n, { ...A, h: n <= 4 && !k.tegak && !k.kotakan && n !== 4 ? Math.min(A.h, 400 * k.s) : A.h }, k, sela), p = k.g.padat * 1.05 * k.s; if ((k.tegak || k.kotakan) && P[0].w / P[0].h > 2.1) return ANGKA.lebar(k, s, P, p); const w = P[0].w - 2 * p, hAng = Math.min(P[0].h * .46, 130 * k.s), geser = n <= 3 && !k.tegak && !k.kotakan ? (A.h - P[0].h) * .4 : 0;
    const uA = Math.min(...s.butir.map((b, i) => pas(b.n, { f: k.F[k.g.angka.f], b: 1, w: P[i].w - 2 * p, h: hAng, max: k.g.angka.u * k.s * k.z, min: 40 * k.s, lh: 1, baris: 1 }).u));
    const a = s.butir.map((b, i) => { const W = k.g.warnaKartu(k, i, { angka: true }); return [{ isi: b.j, maks: 34 * k.s * k.z, min: 20 * k.s, b: 1, c: W.j, lh: 1.2, edit: `butir.${i}.j` }, { isi: b.d, maks: 28 * k.s * k.z, min: 17.5 * k.s, c: W.d, lh: 1.3, jarak: 5 * k.s, edit: `butir.${i}.d` }]; });
    const t = skalaBersama(a.map((x, i) => ({ w: P[i].w - 2 * p, h: P[i].h - 2 * p - uA * 1.05 - 10 * k.s, a: x })), k.F);
    return { muat: t.muat, o: s.butir.map((b, i) => { const q = P[i], W = k.g.warnaKartu(k, i, { angka: true }), al = alinea(a[i], t.t), hT = tinggiAlinea(k, al, q.w - 2 * p), blok = uA * 1.05 + 10 * k.s + hT, y0 = q.y + geser + Math.max(p, (q.h - blok) / 2); return objek('Angka ' + (i + 1), 'angka', [k.g.kartu(k, q.x, q.y + geser, q.w, q.h, i, { angka: true }), teks(q.x + p, y0, q.w - 2 * p, uA * 1.05, [T(b.n, { u: uA, b: 1, f: k.g.angka.f, c: W.a || k.g.angka.c(i), lh: 1, edit: `butir.${i}.n` })], { jangkar: 't' }), teks(q.x + p, y0 + uA * 1.05 + 10 * k.s, q.w - 2 * p, q.y + geser + q.h - p * .5 - (y0 + uA * 1.05 + 10 * k.s), al)], { urut: i + 1 }); }) };
  },
  // kartu lebar (layar tegak/persegi): angka besar di kiri, keterangan di kanan
  lebar(k, s, P, p) {
    const sela = 26 * k.s, pk = Math.max(p, 20 * k.s), wA = (P[0].w - 2 * pk - sela) * .5, wT = P[0].w - 2 * pk - sela - wA, uA = Math.min(...s.butir.map((b, i) => pas(b.n, { f: k.F[k.g.angka.f], b: 1, w: wA, h: P[i].h - 24 * k.s, max: k.g.angka.u * 1.2 * k.s * k.z, min: 40 * k.s, lh: 1, baris: 1 }).u));
    const a = s.butir.map((b, i) => { const W = k.g.warnaKartu(k, i, { angka: true }); return [{ isi: b.j, maks: 36 * k.s * k.z, min: 20 * k.s, b: 1, c: W.j, lh: 1.18, edit: `butir.${i}.j` }, { isi: b.d, maks: 29 * k.s * k.z, min: 17.5 * k.s, c: W.d, lh: 1.3, jarak: 6 * k.s, edit: `butir.${i}.d` }]; }), t = skalaBersama(a.map((x, i) => ({ w: wT, h: P[i].h - 28 * k.s, a: x })), k.F);
    return { muat: t.muat, o: s.butir.map((b, i) => { const q = P[i], W = k.g.warnaKartu(k, i, { angka: true }); return objek('Angka ' + (i + 1), 'angka', [k.g.kartu(k, q.x, q.y, q.w, q.h, i, { angka: true }), teks(q.x + pk, q.y + 10 * k.s, wA, q.h - 20 * k.s, [T(b.n, { u: uA, b: 1, f: k.g.angka.f, c: W.a || k.g.angka.c(i), lh: 1, edit: `butir.${i}.n` })], { jangkar: 't' }), teks(q.x + pk + wA + sela, q.y + 10 * k.s, wT, q.h - 20 * k.s, alinea(a[i], t.t), { jangkar: 't' })], { urut: i + 1 }); }) };
  },
  cincin(k, s, A) {
    const n = s.butir.length, v = s.butir.map((b) => persen(b.n)); if (n < 2 || n > 4 || v.some((x) => x == null) || k.tegak) return ANGKA.kartu(k, s, A);
    const w = A.w / n, d = Math.min(w - 50 * k.s, A.h * .58, 300 * k.s), tb = d * .1, a = s.butir.map((b, i) => [{ isi: b.j, maks: 34 * k.s * k.z, min: 20 * k.s, b: 1, c: 'fg', lh: 1.2, edit: `butir.${i}.j` }, { isi: b.d, maks: 28 * k.s * k.z, min: 17.5 * k.s, c: 'fg2', lh: 1.3, jarak: 5 * k.s, edit: `butir.${i}.d` }]), t = skalaBersama(a.map((x) => ({ w: w - 40 * k.s, h: A.h - d - 26 * k.s, a: x })), k.F);
    return { muat: t.muat, o: s.butir.map((b, i) => { const cx = A.x + w * i + w / 2, x = cx - d / 2, c = aks(i), r = (d - tb) / 2; return objek('Cincin ' + (i + 1), 'angka', [bulat(x + tb / 2, A.y + tb / 2, d - tb, d - tb, { garis: 'fg/12', tebal: tb }), jalurBusur(x, A.y, d, r, -90, -90 + 359.5 * v[i] / 100, { garis: c, tebal: tb }), teks(x + tb * 1.4, A.y, d - tb * 2.8, d, [T(b.n, { u: d * .25, b: 1, f: k.g.angka.f, c: 'fg', lh: 1, edit: `butir.${i}.n` })], { rata: 'c', jangkar: 't' }), teks(cx - w / 2 + 20 * k.s, A.y + d + 24 * k.s, w - 40 * k.s, A.h - d - 26 * k.s, alinea(a[i], t.t), { rata: 'c' })], { urut: i + 1 }); }) };
  },
};
export function jalurBusur(x, y, d, r, a0, a1, o) { const dd = busurD(d / 2, d / 2, r, a0, a1); return { j: 'jalur', x, y, w: d, h: d, vw: d, vh: d, d: dd, ...o }; }

// ---- GRAFIK dan TABEL
function grafik(k, s, A) {
  const out = [], ket = ada(s.sorot) || ada(s.sorotJ), lebar = !k.tegak && !k.kotakan, wK = ket && lebar ? A.w * .32 : 0, hK = ket && !lebar ? 210 * k.s : 0, G = { x: A.x, y: A.y, w: A.w - (wK ? wK + 44 * k.s : 0), h: A.h - (hK ? hK + 26 * k.s : 0) };
  const nm = s.grafik.seri[0]?.nama || ''; if (s.grafik.seri.length === 1 && /\(.+\)/.test(nm) && !['donat', 'pai'].includes(s.grafik.jenis)) { const u = 24 * k.s * k.z, h = u * 1.3; out.push(objek('Satuan', 'teks', [teks(G.x, G.y, G.w, h, nm, { u, c: 'fg2', jangkar: 't', edit: 'grafik.seri.0.nama' })], { urut: 1, bareng: 1 })); G.y += h + 12 * k.s; G.h -= h + 12 * k.s; }
  const gr = gambarGrafik(k, s.grafik, G); out.push({ ...objek('Grafik', 'grafik', gr.bentuk, { urut: 1 }), x: G.x, y: G.y, w: G.w, h: G.h, grafik: { ...s.grafik, opsi: gr.opsi } });
  if (ket) {
    const x = lebar ? A.x + A.w - wK : A.x, y = lebar ? A.y : A.y + A.h - hK, w = lebar ? wK : A.w, h = lebar ? A.h : hK, p = padatIsi(k) * k.s, W = k.g.warnaKartu(k, 0, { utama: lebar }), a = [{ isi: s.sorotJ, maks: (lebar ? 84 : 54) * k.s * k.z, min: 32 * k.s, b: 1, f: 'j', c: W.a || (lebar ? W.j : 'a1'), lh: 1.05, edit: 'sorotJ' }, { isi: s.sorot, maks: 32 * k.s * k.z, min: 19 * k.s, c: W.j, lh: 1.35, jarak: 14 * k.s, edit: 'sorot' }], t = skalaBersama([{ w: w - 2 * p, h: h - 1.6 * p, a }], k.F);
    out.push(objek('Sorotan', 'butir', [k.g.kartu(k, x, y, w, h, 0, { utama: lebar }), teks(x + p, y + p * .8, w - 2 * p, h - 1.6 * p, alinea(a, t.t), { jangkar: 't' })], { urut: 2 }));
  }
  return { muat: true, o: out };
}
function tabel(k, s, A) {
  const { kepala: kp, baris: br } = s.tabel, n = kp.length, R = br.length + 1, sp = 16 * k.s, G = k.g.tabel; const angka = kp.map((_, i) => br.length && br.every((b) => /^[\s\-+(]*(Rp|\$|€|£|IDR|USD)?\s*[\d.,]+\s*(%|jt|rb|juta|ribu|miliar|x|k|m|b)?\)?\s*$/i.test(polos(b[i] ?? '')) || !ada(b[i])));
  let u = 30 * k.s * k.z, lebar, tinggi; const min = 16.5 * k.s;
  for (; ; u -= k.s) {
    const alami = kp.map((_, i) => Math.max(kataTerpanjang(kp[i], k.F.i, 1, u), ...br.map((b) => kataTerpanjang(b[i] ?? '', k.F.i, i === 0, u))) + 2 * sp), mau = kp.map((_, i) => Math.min(A.w * .55, Math.max(lebarHuruf(polos(kp[i]), k.F.i, 1, u), ...br.map((b) => lebarHuruf(polos(b[i] ?? ''), k.F.i, i === 0, u)))) + 2 * sp), jm = mau.reduce((a, b) => a + b, 0), ja = alami.reduce((a, b) => a + b, 0);
    lebar = jm <= A.w ? mau.map((x) => x * A.w / jm) : alami.map((x, i) => x + (mau[i] - x) * Math.max(0, (A.w - ja) / Math.max(1, jm - ja)));
    const hB = [kp, ...br].map((b, r) => Math.max(...kp.map((_, i) => tinggiTeks(b[i] ?? '', { f: k.F.i, b: !r || i === 0, u, w: lebar[i] - 2 * sp, lh: 1.2 }))) + 1.25 * sp), th = hB.reduce((a, b) => a + b, 0);
    if ((th <= A.h && ja <= A.w) || u <= min) { const kali = Math.max(1, Math.min(1.7, A.h / th, 78 * k.s * R / th)); tinggi = hB.map((x) => x * kali); break; }
  }
  const W = lebar.reduce((a, b) => a + b, 0), Ht = tinggi.reduce((a, b) => a + b, 0), kc = terbacaDi(G.kepalaC || diAtas(G.kepala, k.pal), [G.isi, G.kepala], k.pal), Y = A.y + Math.max(0, (A.h - Ht) * (k.tegak || k.kotakan ? .22 : 0)), bentuk = [kotak(A.x, Y, W, Ht, { isi: G.isi, r: 0 })]; let y = Y;
  [kp, ...br].forEach((b, r) => { const h = tinggi[r]; if (!r) bentuk.push(kotak(A.x, y, W, h, { isi: G.kepala })); else { if (r % 2 === 0 && G.belang) bentuk.push(kotak(A.x, y, W, h, { isi: G.belang })); if (r > 1 || !G.belang) bentuk.push(garis(A.x, y, A.x + W, y, { garis: G.garis, tebal: 1.5 * k.s })); } let x = A.x; kp.forEach((_, i) => { bentuk.push(teks(x + sp, y, lebar[i] - 2 * sp, h, b[i] ?? '', { u, b: !r || i === 0 ? 1 : 0, c: r ? 'fg' : kc, jangkar: 't', lh: 1.2, rata: angka[i] ? 'r' : 'l', edit: r ? `tabel.baris.${r - 1}.${i}` : `tabel.kepala.${i}` })); x += lebar[i]; }); y += h; });
  return { muat: Ht <= A.h + 2, o: [{ ...objek('Tabel', 'tabel', bentuk, { urut: 1 }), tabel: { kepala: kp, baris: br, lebar, tinggi, u, angka, sisip: sp, warna: { ...G, kepalaC: kc } } }] };
}

// ---- DIAGRAM
function siklus(k, s, A) {
  const n = Math.min(8, s.butir.length), tg = k.tegak || k.kotakan, d = Math.min(tg ? A.w * .8 : A.w * .42, tg ? A.h * .42 : A.h), x0 = tg ? A.x + (A.w - d) / 2 : A.x + 10 * k.s, r = d * .36, cx = x0 + d / 2, cy = A.y + d / 2, si = Math.min(d * .24, 104 * k.s), out = [], wk = k.g.warnaKartu(k, 0, { polos: true, langkah: true });
  const L = tg ? { x: A.x, y: A.y + d + 34 * k.s, w: A.w, h: A.h - d - 34 * k.s } : { x: x0 + d + 64 * k.s, y: A.y, w: A.w - d - 74 * k.s, h: A.h }, sl = 16 * k.s, h = Math.min((L.h - sl * (n - 1)) / n, 132 * k.s), y0 = L.y + (L.h - n * h - sl * (n - 1)) / 2, nb = 60 * k.s, a = s.butir.slice(0, n).map((b, i) => paraButir(k, b, i, wk, { uj: 34, ud: 28 })), t = skalaBersama(a.map((x) => ({ w: L.w - nb - 20 * k.s, h, a: x })), k.F);
  for (let i = 0; i < n; i++) { const a0 = -90 + i * 360 / n + (si / 2 + 12 * k.s) / r * 57.3, a1 = -90 + (i + 1) * 360 / n - (si / 2 + 18 * k.s) / r * 57.3; if (a1 > a0 + 4) { const q = a1 * Math.PI / 180, ux = d / 2 + r * Math.cos(q), uy = d / 2 + r * Math.sin(q), ar = q + Math.PI / 2, e = 11 * k.s; out.push(objek('Busur ' + (i + 1), 'sambung', [jalurBusur(x0, A.y, d, r, a0, a1, { garis: 'fg2/55', tebal: 4 * k.s }), jalur(x0, A.y, d, d, `M${ux + e * Math.cos(ar)} ${uy + e * Math.sin(ar)}L${ux + e * Math.cos(ar + 2.3)} ${uy + e * Math.sin(ar + 2.3)}L${ux + e * Math.cos(ar - 2.3)} ${uy + e * Math.sin(ar - 2.3)}Z`, { isi: 'fg2/70', vw: d, vh: d })], { urut: i + 1.5 })); } }
  if (ada(s.pusat)) out.push(objek('Pusat', 'judulkecil', [teks(cx - r + si * .6, cy - r * .5, 2 * r - si * 1.2, r, s.pusat, { f: 'j', b: 1, u: pas(s.pusat, { f: k.F.j, b: 1, w: 2 * r - si * 1.2, h: r, max: 38 * k.s, min: 18 * k.s }).u, rata: 'c', jangkar: 't', edit: 'pusat' })], { urut: .5 }));
  s.butir.slice(0, n).forEach((b, i) => { const q = (-90 + i * 360 / n) * Math.PI / 180, x = cx + r * Math.cos(q) - si / 2, y = cy + r * Math.sin(q) - si / 2, yy = y0 + i * (h + sl); out.push(objek('Simpul ' + (i + 1), 'butir', [k.g.nomor(k, i + 1, x, y, si, i)], { urut: i + 1 })); out.push(objek('Uraian ' + (i + 1), 'butir', [k.g.nomor(k, i + 1, L.x, yy + (h - nb) / 2, nb, i), teks(L.x + nb + 20 * k.s, yy, L.w - nb - 20 * k.s, h, alinea(a[i], t.t), { jangkar: 't' })], { urut: i + 1, bareng: 1 })); });
  return { muat: t.muat && s.butir.length <= 8, o: out };
}
function lapis(k, s, A, corong) {
  const n = Math.min(6, s.butir.length), tg = k.tegak, wD = tg ? A.w * .44 : A.w * .44, h0 = Math.min(A.h, 480 * k.s * (tg ? 1.6 : 1)), sl = 9 * k.s, h = (h0 - sl * (n - 1)) / n, y0 = A.y + (A.h - h0) * .4, wk = k.g.warnaKartu(k, 0, { polos: true, langkah: true }), xT = A.x + wD + 44 * k.s, wT = A.w - wD - 44 * k.s, out = [], a = s.butir.slice(0, n).map((b, i) => paraButir(k, b, i, wk, { uj: 34, ud: 28 })), t = skalaBersama(a.map((x) => ({ w: wT, h: h - 6 * k.s, a: x })), k.F);
  s.butir.slice(0, n).forEach((b, i) => {
    const y = y0 + i * (h + sl), lb = (yy) => corong ? wD * (1 - .68 * (yy - y0) / h0) : wD * (yy - y0) / h0, w1 = lb(y), w2 = lb(y + h), cx = A.x + wD / 2, W = Math.max(w1, w2), x = cx - W / 2, c = k.g.lapisC?.(k, i, n) || aks(i), d = `M${(W - w1) / 2} 0L${(W + w1) / 2} 0L${(W + w2) / 2} ${h}L${(W - w2) / 2} ${h}Z`, yt = i === 0 && !corong ? y + h * .3 : y;
    out.push(objek('Lapis ' + (i + 1), 'butir', [jalur(x, y, W, h, d, { isi: c, vw: W, vh: h, ...(k.g.lapis?.(k, i) || {}) }), teks(cx - 60 * k.s, yt, 120 * k.s, i === 0 && !corong ? h * .7 : h, [T(String(i + 1), { u: Math.min(40 * k.s, h * .44), b: 1, f: 'j', c: k.g.lapis ? 'fg' : diAtas(c, k.pal), lh: 1 })], { rata: 'c', jangkar: 't' }), garis(cx + (w1 + w2) / 4 + 10 * k.s, y + h / 2, xT - 14 * k.s, y + h / 2, { garis: 'fg2/45', tebal: 2.5 * k.s, putus: 'titik' }), teks(xT, y + 3 * k.s, wT, h - 6 * k.s, alinea(a[i], t.t), { jangkar: 't' })], { urut: i + 1 }));
  }); return { muat: t.muat && s.butir.length <= 6, o: out };
}
const bola = (k, s, cx, cy, d) => { const pt = s.pusat || s.judul, c = 'a1'; return objek('Pusat', 'butir', [bulat(cx - d / 2, cy - d / 2, d, d, { isi: c + '/22' }), bulat(cx - d * .41, cy - d * .41, d * .82, d * .82, { isi: c }), teks(cx - d * .33, cy - d * .33, d * .66, d * .66, [T(pt, { u: pas(pt, { f: k.F.j, b: 1, w: d * .66, h: d * .6, max: 40 * k.s, min: 19 * k.s, lh: 1.12 }).u, b: 1, f: 'j', c: diAtas(c, k.pal), lh: 1.12, edit: s.pusat ? 'pusat' : 'judul' })], { rata: 'c', jangkar: 't' })], { urut: .5 }); };
function pusatTegak(k, s, A) {
  const n = s.butir.length, d = Math.min(A.h * .3, 280 * k.s), cx = A.x + A.w / 2, sela = k.g.sela * k.s, tb = 44 * k.s, y = A.y + d + tb, k2 = { ...k, tegak: false, kotakan: true }, A2 = { x: A.x, y, w: A.w, h: A.h - d - tb }, h = POIN.kisi(k2, s, A2), P = petak(n, A2, k2, sela).filter((q, i, L) => Math.abs(q.y - L[0].y) < 1);
  const yA = Math.min(...h.o.slice(0, P.length).map((o) => o.y)), atas = P.map((q) => [q.x + q.w / 2, yA]), sb = objek('Sambungan', 'sambung', atas.map(([x, yy], i) => garis(cx + (x - cx) * .22, A.y + d * .97, cx + (x - cx) * .8, yy - 6 * k.s, { garis: aks(i), tebal: 3.5 * k.s })), { urut: .8 });
  return { muat: h.muat && n <= 8, o: [bola(k, s, cx, A.y + d / 2, d), ...(atas.length < 3 ? [sb] : []), ...h.o] };
}
function pusat(k, s, A) {
  const n = s.butir.length; if (k.tegak || k.kotakan) return pusatTegak(k, s, A); if (n > 6 || n < 3) return POIN.kisi(k, s, A); const kiri = Math.ceil(n / 2), kanan = n - kiri, d = Math.min(A.h * .52, 270 * k.s), cx = A.x + A.w / 2, cy = A.y + A.h / 2, wK = (A.w - d) / 2 - 78 * k.s, sl = 20 * k.s, out = [], o = { mendatar: true, si: 68 * k.s, uj: 31, ud: 25, padat: 20 }, p = 20 * k.s;
  const sisi = s.butir.map((b, i) => { const kr = i < kiri, jm = kr ? kiri : kanan, j = kr ? i : i - kiri, h = Math.min((A.h - sl * (jm - 1)) / jm, 190 * k.s), y = A.y + (A.h - jm * h - sl * (jm - 1)) / 2 + j * (h + sl); return { x: kr ? A.x : A.x + A.w - wK, y, h, kr }; }), t = skalaBersama(sisi.map((q, i) => ({ w: wK - 2.75 * p - o.si, h: q.h - p * 1.2, a: paraButir(k, s.butir[i], i, k.g.warnaKartu(k, i, o), o) })), k.F);
  sisi.forEach((q, i) => out.push(objek('Sambungan ' + (i + 1), 'sambung', [garis(q.kr ? q.x + wK + 8 * k.s : cx + d / 2 * .93, q.kr ? q.y + q.h / 2 : cy + (q.y + q.h / 2 - cy) * .34, q.kr ? cx - d / 2 * .93 : q.x - 8 * k.s, q.kr ? cy + (q.y + q.h / 2 - cy) * .34 : q.y + q.h / 2, { garis: aks(i), tebal: 3.5 * k.s })], { urut: i + 1, bareng: 1 })));
  out.unshift(bola(k, s, cx, cy, d));
  sisi.forEach((q, i) => out.push(objek('Cabang ' + (i + 1), 'butir', isiKartu(k, q.x, q.y, wK, q.h, s.butir[i], i, t.t, o), { urut: i + 1 }))); return { muat: t.muat, o: out };
}

// ---- KUTIPAN, TEKS, GAMBAR
function kutipan(k, s) {
  const g = k.g, B = g.kutipan?.(k) || { x: k.m * 1.3, y: k.H * .2, w: k.W - 2.6 * k.m, h: k.H * .62 }, c = B.c || 'fg', q = B.tanda === false ? 0 : 96 * k.s, u = pas(s.teks, { f: k.F.j, b: B.b ?? g.judul.b, w: B.w, h: B.h - q - 80 * k.s, max: 66 * k.s * k.z, min: 28 * k.s, lh: 1.22 }), lb = seimbang(s.teks, { f: k.F.j, b: B.b ?? g.judul.b, u: u.u, w: B.w, maks: 12 }), blok = q + u.h + (ada(s.oleh) ? 76 * k.s : 0), y = B.y + (B.h - blok) / 2, out = [];
  if (q) out.push(objek('Tanda kutip', 'hias', g.kutip(k, B.rata === 'c' ? B.x + B.w / 2 - q * .5 : B.x - 6 * k.s, y - 10 * k.s, q, c), { urut: 0 }));
  out.push(objek('Kutipan', 'kutip', [teks(B.rata === 'c' ? B.x + (B.w - lb) / 2 : B.x, y + q, lb, u.h + 8 * k.s, s.teks, { f: 'j', b: B.b ?? g.judul.b, u: u.u, c, lh: 1.22, rata: B.rata || 'l', edit: 'teks' })], { urut: 1, ph: 'title' }));
  const uO = 28 * k.s * k.z, isiO = '\u2014 ' + polos(s.oleh || ''), wO = seimbang(isiO, { f: k.F.i, b: 1, u: uO, w: B.w }); if (ada(s.oleh)) out.push(objek('Sumber kutipan', 'butir', [teks(B.x + (B.rata === 'c' ? (B.w - wO) / 2 : 0), y + q + u.h + 30 * k.s, wO, 44 * k.s, isiO, { u: uO, c: B.c2 || 'fg2', b: 1, rata: B.rata || 'l', edit: 'oleh' })], { urut: 2 }));
  return { muat: u.muat, o: out };
}
function teksBesar(k, s, A) {
  const n = polos(s.teks).split(/\s+/).length, lebar = !k.tegak && !k.kotakan, wP = lebar ? A.w * .3 : 0, hP = lebar ? 0 : 200 * k.s, w = A.w - (wP ? wP + 56 * k.s : 0), h = A.h - (hP ? hP + 30 * k.s : 0), par = polos(s.teks).split(/\n+/).filter(Boolean), a = par.map((p, i) => ({ isi: s.teks.split(/\n+/).filter(Boolean)[i], maks: (n < 30 ? 50 : 36) * k.s * k.z, min: 20 * k.s, c: 'fg', lh: 1.4, jarak: 18 * k.s, edit: 'teks' })), t = skalaBersama([{ w, h, a }], k.F);
  const P = lebar ? { x: A.x + A.w - wP, y: A.y, w: wP, h: Math.min(A.h, wP * 1.05) } : { x: A.x, y: A.y, w: A.w, h: hP }, si = Math.min(P.w, P.h) * .5, W = k.g.warnaKartu(k, 0, { utama: true });
  return { muat: t.muat, o: [objek('Teks', 'butir', [teks(A.x, lebar ? A.y : A.y + hP + 30 * k.s, w, h, alinea(a, t.t), { jangkar: 'a' })], { urut: 1 }), objek('Ilustrasi', 'ikon', [k.g.kartu(k, P.x, P.y, P.w, P.h, 0, { utama: true }), ikon(s.ikon || 'lightbulb', P.x + (P.w - si) / 2, P.y + (P.h - si) / 2, si, W.a || W.j)], { urut: 2 })] };
}
function bergambar(k, s, A, y0) {
  const punya = ada(s.teks) || s.butir?.length, tg = k.tegak || k.kotakan;
  if (!punya) return { muat: true, o: [objek('Gambar', 'gambar', [gambar(s.gambar, A.x, A.y, A.w, A.h, { r: k.g.sudut * k.s, ...(k.g.bingkai?.(k) || {}) })], { urut: 1 })] };
  const wG = tg ? A.w : A.w * .46, hG = tg ? A.h * .42 : A.h, sl = 46 * k.s, x = tg ? A.x : A.x + A.w - wG, L = tg ? { x: A.x, y: A.y + hG + sl * .7, w: A.w, h: A.h - hG - sl * .7 } : { x: A.x, y: A.y, w: A.w - wG - sl, h: A.h };
  const out = [objek('Gambar', 'gambar', [gambar(s.gambar, x, A.y, wG, hG, { r: k.g.sudut * k.s, ...(k.g.bingkai?.(k) || {}) })], { urut: 1 })]; let muat = true;
  if (s.butir?.length) { const n = s.butir.length, sb = 12 * k.s, h = Math.min((L.h - sb * (n - 1)) / n, 140 * k.s), si = Math.min(60 * k.s, h * .8), wk = k.g.warnaKartu(k, 0, { polos: true, langkah: true }), a = s.butir.map((b, i) => paraButir(k, b, i, wk, { uj: 35, ud: 28 })), t = skalaBersama(a.map((q) => ({ w: L.w - si - 22 * k.s, h, a: q })), k.F); muat = t.muat; const yy = L.y + (tg ? 0 : (L.h - n * h - sb * (n - 1)) / 2); s.butir.forEach((b, i) => out.push(objek('Poin ' + (i + 1), 'butir', [k.g.wadah(k, b.ikon, L.x, yy + i * (h + sb) + (h - si) / 2, si, i, wk), teks(L.x + si + 22 * k.s, yy + i * (h + sb), L.w - si - 22 * k.s, h, alinea(a[i], t.t), { jangkar: 't' })], { urut: i + 2 }))); }
  else { const a = [{ isi: s.teks, maks: 38 * k.s * k.z, min: 20 * k.s, c: 'fg', lh: 1.42, edit: 'teks' }], t = skalaBersama([{ w: L.w, h: L.h, a }], k.F); muat = t.muat; out.push(objek('Teks', 'butir', [teks(L.x, L.y, L.w, L.h, alinea(a, t.t), { jangkar: tg ? 'a' : 't' })], { urut: 2 })); }
  return { muat, o: out };
}

// ---- SAMPUL, BAB, PENUTUP
function sampul(k, s, tutup) {
  const g = k.g, B0 = (tutup ? g.penutup || g.sampul : g.sampul)(k, s), B = tutup && k.tegak && !g.penutup ? { ...B0, y: k.m * 1.5, h: k.H * .4, jangkar: 't' } : B0, j = g.judul, kap = B.kapital ?? j.kapital, isi = kap ? polos(s.judul).toUpperCase() : s.judul, lh = B.lh || 1.04, sp = B.spasi ?? (j.spasi || 0) * 1.6, uS = (B.uSub || 36) * k.s * k.z, hS = ada(s.sub) ? tinggiTeks(s.sub, { f: k.F[B.fSub || 'i'], b: 0, u: uS, w: B.w * (B.wSub ?? .96), lh: 1.35 }) + 26 * k.s : 0, hM = ada(s.meta) ? 62 * k.s : 0;
  const p = pas(isi, { f: k.F.j, b: B.b ?? j.b, w: B.w, h: Math.max(k.H * .2, B.h - hS - hM), max: (B.u || 96) * k.s, min: 44 * k.s, lh, spasi: sp, baris: k.tegak ? 6 : 4 }), blok = p.h + hS + hM; let y = B.jangkar === 't' ? B.y + (B.h - blok) / 2 : B.jangkar === 'b' ? B.y + B.h - blok : B.y; const out = [], c = B.c || j.c, r = B.rata || 'l';
  const lbJ = seimbang(isi, { f: k.F.j, b: B.b ?? j.b, u: p.u, spasi: sp, w: B.w }), hias = B.hias?.({ x: B.x, y, w: Math.min(lbJ, p.w), h: p.h, u: p.u, blok, baris: p.baris }); if (hias?.length) out.push(objek('Hiasan sampul', 'hias', hias, { urut: 0 }));
  out.push(objek('Judul', 'judul', [teks(r === 'c' ? B.x + (B.w - lbJ) / 2 : B.x, y, lbJ, p.h, isi, { f: 'j', b: B.b ?? j.b, u: p.u, c, lh, spasi: sp, rata: r, edit: 'judul', geser: B.geser || j.geser?.(k, 1.7) })], { ph: tutup ? 'title' : 'ctrTitle', urut: 1 })); y += p.h;
  if (hS) { const wS = seimbang(s.sub, { f: k.F[B.fSub || 'i'], u: uS, w: B.w * (B.wSub ?? .96) }); out.push(objek('Subjudul', 'sub', [teks(r === 'c' ? B.x + (B.w - wS) / 2 : B.x, y + 26 * k.s, wS, hS - 26 * k.s, s.sub, { u: uS, f: B.fSub || 'i', c: B.cSub || 'fg2', lh: 1.35, rata: r, edit: 'sub', miring: B.miring })], { ph: 'subTitle', urut: 2 })); y += hS; }
  if (hM) { const uM = 27 * k.s * k.z, isiM = polos(s.meta), wM = seimbang(isiM, { f: k.F[B.fMeta || 'i'], b: 1, u: uM, w: B.w }); out.push(objek('Keterangan', 'meta', [B.meta ? B.meta(B.x, y + 26 * k.s, isiM, uM) : teks(B.x + (r === 'c' ? (B.w - wM) / 2 : 0), y + 26 * k.s, wM, 36 * k.s, isiM, { u: uM, b: 1, c: B.cMeta || c, rata: r, edit: 'meta', f: B.fMeta || 'i' })], { urut: 3 })); }
  return { muat: p.muat, o: out };
}
function bab(k, s) {
  const g = k.g, B = g.bagian?.(k, s) || {}, c = B.c || g.bab.j || diAtas(g.bab.isi, k.pal), x = B.x ?? k.m, w = B.w ?? k.W * (k.tegak ? .8 : .66), out = [], ang = s.nomor ? String(s.nomor).padStart(2, '0') : '', tB = B.h ?? k.H * (k.tegak && !g.babPenuh ? .62 : 1), isi = g.judul.kapital ? polos(s.judul).toUpperCase() : s.judul, p = pas(isi, { f: k.F.j, b: g.judul.b, w, h: tB * .46, max: 84 * k.s * k.z, min: 40 * k.s, lh: 1.08, spasi: g.judul.spasi, baris: 4 }), hS = ada(s.sub) ? tinggiTeks(s.sub, { f: k.F.i, b: 0, u: 31 * k.s * k.z, w: w * .92, lh: 1.38 }) + 22 * k.s : 0, uN = Math.min(B.uN ?? 150, (tB * .92 - p.h - hS) / k.s), hN = ang ? uN * k.s : 0, blok = hN + p.h + hS; let y = (B.y ?? 0) + (tB - blok) / 2; const r = B.rata || 'l', wJ = seimbang(isi, { f: k.F.j, b: g.judul.b, u: p.u, spasi: g.judul.spasi, w });
  if (ang) { out.push(objek('Nomor bab', 'angka', [teks(x, y, w, hN, [T(ang, { u: uN * k.s, b: g.judul.b, f: 'j', c: B.cN || c + '/45', lh: 1 })], { rata: r })], { urut: 0 })); y += hN; }
  out.push(objek('Judul', 'judul', [teks(r === 'c' ? x + (w - wJ) / 2 : x, y, wJ, p.h, isi, { f: 'j', b: g.judul.b, u: p.u, c, lh: 1.08, spasi: g.judul.spasi, rata: r, edit: 'judul' })], { ph: 'title', urut: 1 })); y += p.h;
  if (hS) { const wS = seimbang(s.sub, { f: k.F.i, u: 31 * k.s * k.z, w: w * .92 }); out.push(objek('Subjudul', 'sub', [teks(r === 'c' ? x + (w - wS) / 2 : x, y + 22 * k.s, wS, hS - 22 * k.s, s.sub, { u: 31 * k.s * k.z, c: B.c2 || c + '/85', lh: 1.38, rata: r, edit: 'sub' })], { urut: 2 })); }
  return { muat: p.muat, o: out };
}
function agenda(k, s, A) {
  const n = s.butir.length, kol = n > 5 && !k.tegak && !k.kotakan ? 2 : 1, bar = Math.ceil(n / kol), sl = 14 * k.s, sk = 40 * k.s, w = (A.w - sk * (kol - 1)) / kol, h = Math.min((A.h - sl * (bar - 1)) / bar, 112 * k.s * (k.tegak ? 1.3 : 1)), si = Math.min(72 * k.s, h - 18 * k.s), p = 20 * k.s, o = { baris: true, agenda: true }, a = s.butir.map((b, i) => [{ isi: b.j || b.d, maks: 40 * k.s * k.z, min: 21 * k.s, b: 1, f: 'j', c: k.g.warnaKartu(k, i, o).j, lh: 1.15, edit: `butir.${i}.${b.j ? 'j' : 'd'}` }]), t = skalaBersama(a.map((x) => ({ w: w - 2 * p - si - 24 * k.s, h: h - 12 * k.s, a: x })), k.F), y0 = A.y + (A.h - bar * h - sl * (bar - 1)) * .35;
  return { muat: t.muat, o: s.butir.map((b, i) => { const x = A.x + Math.floor(i / bar) * (w + sk), y = y0 + (i % bar) * (h + sl); return objek('Agenda ' + (i + 1), 'butir', [k.g.kartu(k, x, y, w, h, i, { ...o, n: bar }), k.g.nomor(k, i + 1, x + p, y + (h - si) / 2, si, i), teks(x + p + si + 24 * k.s, y + 6 * k.s, w - 2 * p - si - 24 * k.s, h - 12 * k.s, alinea(a[i], t.t), { jangkar: 't' })], { urut: i + 1 }); }) };
}
function matriks(k, s, A) { const k2 = { ...k, kotakan: false, tegak: false }; return POIN.kisi(k2, { ...s, butir: s.butir.slice(0, 4) }, A); }

// ================== pintu utama
export function variasiTersedia(k, s) {
  const n = s.butir?.length || 0;
  if (s.tipe === 'poin' && !s.gambar) return k.g.variasi.poin.filter((v) => v !== 'sorot' || (n >= 3 && n <= 5 && !k.tegak && !k.kotakan)); if (s.tipe === 'langkah' && !k.tegak && !k.kotakan && n >= 3 && n <= 5) return k.g.variasi.langkah.filter((v) => v !== 'panah' || s.butir.every((b) => ada(b.j) && ada(b.d)));
  if (s.tipe === 'angka' && n > 1 && n < 5 && !k.tegak && s.butir.every((b) => persen(b.n) != null)) return k.g.variasi.angka; return ['biasa'];
}
export function susunSlide(k, s, ke = 0) {
  const t = s.tipe, jenis = t === 'sampul' ? 'sampul' : t === 'bab' ? 'bab' : t === 'penutup' ? 'penutup' : t === 'kutipan' ? 'kutipan' : 'isi', out = []; let hasil;
  const kk = k.kotakan && jenis !== 'isi' ? { ...k, tegak: true, kotakan: false, persegi: true } : k, kecil = k.kotakan && !k.g.utuh ? { sampul: [.72, k.W - k.m * .6, k.m * .3], bab: [.8, k.W * .7, k.H], penutup: [.86, k.W * .4, k.H] }[jenis] : null, lt = k.g.latar(kk, jenis, s), ph = (k.g.pahlawan(kk, jenis, ke, s) || []).filter(Boolean).map((p) => objek('!!' + p.kunci, 'hias', kecil ? p.bentuk.flat(9).filter(Boolean).map((q) => skalaBentuk(q, ...(jenis !== 'sampul' && q.y + q.h / 2 < k.H * .45 ? [.8, k.W - k.m * .6, k.m * .3] : kecil))) : p.bentuk, { morf: p.kunci, diam: 1, alas: p.alas, kel: p.kel }));
  if (t === 'sampul') hasil = sampul(kk, s); else if (t === 'penutup') hasil = sampul(kk, s, true); else if (t === 'bab') hasil = bab(kk, s); else if (t === 'kutipan') hasil = kutipan(kk, s);
  else {
    const y = kepala(k, s, out), A = wilayah(k, y), v = variasiTersedia(k, s), pilih = v[(((s.varian ?? ke) % v.length) + v.length) % v.length];
    if (s.gambar) hasil = bergambar(k, s, A); else if (t === 'poin') hasil = POIN[pilih](k, s, A); else if (t === 'langkah') hasil = (LANGKAH[pilih] || LANGKAH.alur)(k, s, A); else if (t === 'linimasa') hasil = linimasa(k, s, A); else if (t === 'banding') hasil = banding(k, s, A); else if (t === 'angka') hasil = (ANGKA[pilih] || ANGKA.kartu)(k, s, A); else if (t === 'grafik') hasil = grafik(k, s, A); else if (t === 'tabel') hasil = tabel(k, s, A); else if (t === 'agenda') hasil = agenda(k, s, A); else if (t === 'siklus') hasil = siklus(k, s, A); else if (t === 'piramida') hasil = lapis(k, s, A, false); else if (t === 'corong') hasil = lapis(k, s, A, true); else if (t === 'matriks') hasil = matriks(k, s, A); else if (t === 'pusat') hasil = pusat(k, s, A); else hasil = teksBesar(k, s, A);
  }
  const nomor = jenis === 'isi' || jenis === 'kutipan' ? (k.g.halaman?.(k, jenis) || { x: k.W - k.m - 90 * k.s, y: k.H - k.m * .74, w: 90 * k.s, h: 28 * k.s, rata: 'r', c: 'fg2', u: 19 * k.s }) : null;
  const latar = lt.bentuk.flat(9).filter(Boolean), objekSemua = [...(jenis === 'isi' ? ph : hindari(ph, hasil.o, k)), ...out, ...hasil.o]; jagaKontras(lt.isi, latar, objekSemua, k); objekSemua.forEach((o, i) => { o.id = 'o' + i; });
  return { w: k.W, h: k.H, jenis, tipe: t, isiLatar: lt.isi, latar, objek: objekSemua, muat: hasil.muat, nomor };
}
export { skalaBersama, bungkus, uraiGaya, acak };
