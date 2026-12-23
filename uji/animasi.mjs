// Lembar pratinjau animasi isi: node uji/animasi.mjs <folder> [entrance|emphasis|path|exit] [gaya] [slide]
import { halaman, IKON, GERAK } from './alat.mjs'; import { DECK } from './contoh.mjs'; import path from 'path';
const [, , folder = '/tmp/animasi', kel = 'entrance', gaya = 'soft-rounded', slide = '4'] = process.argv, { b, h } = await halaman(folder, ['src/putar/pemutar.js', 'src/putar/panggung.js', 'src/putar/efek.js', 'src/gerak/katalog.js', 'src/susun/deck.js'], 'body{margin:0;background:#444;color:#fff;font:bold 13px sans-serif;display:grid;grid-template-columns:repeat(12,1fr);gap:3px;padding:3px}');
await h.evaluate(async ({ DECK, IKON, GERAK, kel, gaya, slide }) => {
  const st = document.createElement('style'); st.textContent = M.CSS_PANGGUNG; document.head.append(st); M.pasangKatalog(GERAK); const deck = { ...DECK, gaya }, sumber = { ikon: (n, v) => IKON[v][n], gambar: () => null }, B = M.bahanDeck(deck); await M.siapHuruf(B.F); const a = M.adegan(deck, slide, B), K = M.bahanK(a, B.g, sumber);
  for (const e of M.semuaAnimasi().filter((x) => x.c === kel)) for (const p of [.08, .22, .4, .6, .8, .95]) {
    const w = document.createElement('div'); w.className = 'pm-panggung'; w.style.aspectRatio = `${a.w}/${a.h}`; document.body.append(w); const P = new M.Pemutar(w, { sumber }); P.deck = deck; P.B = B; P.i = slide; const l = M.lapisSlide(a, K, slide); w.append(l); P.lapis = l; const E = M.siapkan(e.k), ms = Math.min(1600, e.ms || 500), W = w.offsetWidth, H = w.offsetHeight; let n = 0;
    for (const d of l._obj.values()) if (d._o.peran === 'butir' || d._o.peran === 'judul') { const s = P.sasaran(d, E, { k: e.k, ms, tunda: 0 }, W, H); s.maju(p * s.sampai); n++; } if (p === .08) { const q = document.createElement('div'); q.textContent = e.k.replace(/^\w+?_/, ''); q.style.cssText = 'position:absolute;left:0;top:0;background:#000c;padding:1px 5px'; w.append(q); }
  }
}, { DECK, IKON, GERAK, kel, gaya, slide: +slide });
await h.screenshot({ path: path.join(folder, kel + '.png'), fullPage: true }); await b.close();
