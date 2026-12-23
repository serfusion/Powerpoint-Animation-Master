// Keterbacaan diukur dari piksel: slide digambar tanpa tulisan, lalu warna di belakang setiap baris tulisan dibandingkan dengan warna tulisannya.
// node uji/terbaca.mjs [kanvas,kanvas] [gaya,gaya] [-v]     (semua gaya, semua palet, judul biasa dan judul panjang)
// node uji/terbaca.mjs 169 "" --warna=FFE600,000000            (warna merek pilihan sendiri, termasuk yang sulit)
import { halaman, IKON } from './alat.mjs'; import { DECK } from './contoh.mjs'; import os from 'node:os'; import path from 'node:path';
const [kanvas = '169,43,11,916,a4', gaya = ''] = process.argv.slice(2).filter((x) => !x.startsWith('-')), rinci = process.argv.includes('-v'), warna = (process.argv.find((x) => x.startsWith('--warna')) || '').split('=')[1]?.split(',') || [];
const PANJANG = { ...DECK, slides: [
  { tipe: 'sampul', judul: 'Strategi Pengembangan Usaha Kecil dan Menengah di Kabupaten Banyuwangi', sub: 'Laporan akhir kelompok kerja ekonomi daerah untuk pemerintah kabupaten dan para pelaku usaha setempat', meta: 'Dinas Koperasi dan Usaha Kecil · 14 Februari 2027' },
  { tipe: 'bab', judul: 'Keadaan usaha kecil sebelum pendampingan dimulai', sub: 'Sebagian besar pemilik warung belum mencatat pemasukan, dan modalnya masih tercampur dengan uang belanja rumah.' },
  { tipe: 'poin', judul: 'Tiga masalah yang paling sering disampaikan pemilik warung', butir: [{ j: 'Modal tercampur', d: 'Uang warung dan uang belanja rumah disimpan di satu dompet.', ikon: 'wallet' }, { j: 'Tidak ada catatan', d: 'Pemilik tidak tahu barang mana yang paling untung.', ikon: 'notebook' }, { j: 'Harga kulakan tinggi', d: 'Belanja sedikit-sedikit membuat harga beli lebih mahal.', ikon: 'tag' }] },
  { tipe: 'kutipan', teks: 'Dulu saya kira warung saya untung, ternyata setelah dicatat tiap hari baru kelihatan uangnya habis untuk belanja dapur dan jajan anak.', oleh: 'Bu Lastri, pemilik warung di Kecamatan Glagah' },
  { tipe: 'penutup', judul: 'Terima kasih, mari kita lanjutkan bersama', sub: 'Pendaftaran pendampingan gelombang kedua dibuka sampai 31 Maret 2027 di kantor kecamatan.', meta: 'koperasi.example · 0800 000 000' }] };
const { b, h } = await halaman(path.join(os.tmpdir(), 'ppm-terbaca'), ['src/susun/deck.js', 'src/gaya/indeks.js', 'src/inti/svg.js', 'src/inti/bentuk.js', 'src/inti/warna.js']);
await h.evaluate((x) => { window.IKON = x; }, IKON);
const L = await h.evaluate(async ({ D, kanvas, gaya, warna }) => {
  const kv = document.createElement('canvas'), c = kv.getContext('2d', { willReadFrequently: true }), out = []; let n = 0;
  const lin = (v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }, Y = (r, g, b) => .2126 * lin(r) + .7152 * lin(g) + .0722 * lin(b), polos = (q) => { if (q.j === 'teks') return null; const { t, ...r } = q; return r; };
  for (const kn of kanvas) for (const g of M.GAYA) { if (gaya.length && !gaya.includes(g.id)) continue; for (const p of warna.length ? warna : g.palet.keys()) for (const d of D) {
    for (const a of M.susunDeck({ ...d, gaya: g.id, ...(warna.length ? { palet: 'sendiri', warna: p } : { palet: p }), kanvas: kn })) {
      const K = { pal: a.kit.pal, F: a.kit.F, ikonGaya: g.ikonGaya, ikon: (x, v) => IKON[v][x], gambar: () => null }, s = M.svgSlide({ ...a, latar: a.latar.map(polos).filter(Boolean), objek: a.objek.map((o) => ({ ...o, bentuk: o.bentuk.map(polos).filter(Boolean) })) }, K);
      const W = 400, H = Math.round(W * a.h / a.w), z = W / a.w, im = new Image(); im.src = 'data:image/svg+xml,' + encodeURIComponent(s.replace('<svg ', `<svg width="${W}" height="${H}" `)); await im.decode(); kv.width = W; kv.height = H; c.drawImage(im, 0, 0, W, H); const px = c.getImageData(0, 0, W, H).data; n++;
      for (const o of a.objek) for (const q of o.bentuk) { const t = q.j === 'teks' ? q : q.t ? M.kotakTeks(q) : null; if (!t) continue; for (const l of M.susunBaris(t, a.kit.F).baris) { if (!l.r.length || !l.w) continue;
        const x0 = l.rata === 'c' ? l.x - l.w / 2 : l.rata === 'r' ? l.x - l.w : l.x, hx = M.keRgb(M.hexWarna(l.c, K.pal)), al = M.uraiWarna(l.c).a * (t.op ?? 1), batas = l.u >= 24 * a.kit.s || (l.b && l.u >= 18.5 * a.kit.s) ? 3 : 4.2; let buruk = 0, m = 0, min = 99; const lum = [];
        for (let i = 0; i < 28; i++) for (let j = 0; j < 4; j++) { const X = Math.round((x0 + l.w * (i + .5) / 28) * z), V = Math.round((l.y - l.u * .68 * (j + .5) / 4) * z); if (X < 0 || V < 0 || X >= W || V >= H) { buruk++; m++; continue; } const k = (V * W + X) * 4, r = [px[k], px[k + 1], px[k + 2]], y1 = Y(...r), y2 = Y(...hx.map((v, i) => v * al + r[i] * (1 - al))), ko = (Math.max(y1, y2) + .05) / (Math.min(y1, y2) + .05); m++; min = Math.min(min, ko); if (ko < batas) buruk++; lum.push(y1); }
        lum.sort((a, b) => a - b); const med = lum[lum.length >> 1], beda = lum.filter((v) => Math.abs(v - med) > .09).length / lum.length, teks = l.r.map((r) => r.s).join('');
        if (buruk / m > .06) out.push({ jenis: 'pudar', kn, g: g.id, p, tipe: a.tipe, peran: o.nama, teks, min: +min.toFixed(2), bagian: Math.round(buruk / m * 100) }); else if (['sampul', 'bab', 'penutup', 'kutipan'].includes(a.tipe) && beda > .08) out.push({ jenis: 'tertimpa', kn, g: g.id, p, tipe: a.tipe, peran: o.nama, teks, min: +min.toFixed(2), bagian: Math.round(beda * 100) });
      } }
    } } }
  return { out, n };
}, { D: [DECK, PANJANG], kanvas: kanvas.split(','), gaya: gaya ? gaya.split(',') : [], warna });
await b.close(); const pudar = L.out.filter((x) => x.jenis === 'pudar'), timpa = L.out.filter((x) => x.jenis === 'tertimpa');
const ringkas = (A) => { const m = new Map(); for (const x of A) { const k = `${x.g} ${x.kn} p${x.p} ${x.tipe}`; (m.get(k) || m.set(k, []).get(k)).push(`${x.peran}: "${x.teks.slice(0, 34)}" ${x.min} (${x.bagian}%)`); } return [...m].map(([k, v]) => '  ' + k + ' · ' + v.slice(0, rinci ? 9 : 2).join(' | ')); };
console.log(`terbaca ${kanvas}: ${L.n} slide, ${pudar.length} baris pudar, ${timpa.length} baris melintasi hiasan`); if (pudar.length) console.log('PUDAR\n' + ringkas(pudar).join('\n')); if (timpa.length && rinci) console.log('MELINTASI HIASAN\n' + ringkas(timpa).join('\n')); process.exit(pudar.length ? 1 : 0);
