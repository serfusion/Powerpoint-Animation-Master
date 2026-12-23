// Panel Gaya: warna, ukuran slide, besar tulisan, dan 18 gaya yang digambar dari sampul milik pengguna sendiri.
import { h, ik } from './alat.js';
import { t, bahasa, namaGaya } from './kata.js';
import { S, ubah } from './keadaan.js';
import { segmen, lukisNanti, saatTerlihat } from './bagan.js';
import { GAYA, cariGaya } from '../gaya/indeks.js';
import { adegan, bahanDeck } from '../susun/deck.js';
import { lukisSlide } from '../inti/kanvas.js';
import { bahanK, siapHuruf } from '../putar/panggung.js';
import { sumber, muatIkon } from './sumber.js';
let pengamat = [], el = {};
export const lepasRupa = () => { pengamat.forEach((o) => o.lepas()); pengamat = []; };
export function panelGaya() {
  lepasRupa(); const palet = h('div.palet', { role: 'group', 'aria-label': t('warna') }), uk = [['169', 46, 26, 'uk169'], ['43', 40, 30, 'uk43'], ['11', 34, 34, 'uk11'], ['916', 26, 46, 'uk916'], ['a4', 32, 45, 'uka4']];
  const ukuran = h('div.uk', { role: 'group', 'aria-label': t('ukuran') }, uk.map(([k, w, H, n]) => h('button', { type: 'button', data: { k }, onclick: () => { ubah((d) => { d.kanvas = k; }, { apa: 'kanvas' }); } }, h('i', { gaya: { width: w + 'px', height: H + 'px' } }), t(n))));
  const besar = segmen([[1, t('biasa')], [1.12, t('besar')], [1.25, t('terbesar')]], () => S.deck.besar || 1, (v) => ubah((d) => { d.besar = v; }, { apa: 'gaya' }), t('tulisan')), kisi = h('div.kisi-gaya', { role: 'group', 'aria-label': t('gaya') }); el = { palet, ukuran, besar, kisi, kartu: [] };
  for (const g of GAYA) { const c = h('canvas'), bg = h('span.bg', c), b = h('button.kg', { type: 'button', data: { k: g.id }, onclick: () => { if (S.deck.gaya === g.id) return; ubah((d) => { d.gaya = g.id; if (d.palet !== 'sendiri') d.palet = 0; }, { apa: 'gaya' }); } }, bg, h('b', namaGaya(g))); kisi.append(b); const o = saatTerlihat(b, async () => { await Promise.all([siapHuruf(g.huruf), muatIkon(g.ikonGaya)]).catch(() => 0); lukisNanti('gaya-' + g.id, () => { if (!c.isConnected) return; const D = { ...S.deck, gaya: g.id, palet: S.deck.palet === 'sendiri' ? 'sendiri' : g.id === S.deck.gaya ? S.deck.palet : 0 }, B = bahanDeck(D); lukisSlide(adegan(D, 0, B), bahanK(adegan(D, 0, B), B.g, sumber), { lebar: Math.round(230 * Math.min(2, devicePixelRatio || 1)), kanvas: c }); }); }); el.kartu.push({ g, b, bg, o }); pengamat.push(o); }
  segarGaya({ awal: 1 }); return h('div.tumpukan', h('div.kelompok', h('h3', t('warna')), palet), h('div.kelompok', h('h3', t('gaya')), kisi), h('div.kelompok', h('h3', t('tulisan')), besar), h('div.kelompok', h('h3', t('ukuran')), ukuran));
}
let kunciPalet = ''; export function segarGaya(o = {}) {
  if (!el.palet) return; const d = S.deck, g = cariGaya(d.gaya), B = bahanDeck(d), k = g.id + bahasa; if (o.awal || kunciPalet !== k) { kunciPalet = k; el.palet.replaceChildren(...g.palet.map((p, i) => h('button.pl', { type: 'button', data: { k: i }, 'aria-label': `${t('warna')} ${i + 1}`, title: p.n, onclick: () => ubah((x) => { x.palet = i; }, { apa: 'gaya' }) }, [p.bg, p.a1, p.a2, p.a3].map((c) => h('i', { gaya: { background: '#' + c } })))), sendiri()); }
  for (const b of el.palet.children) if (b.dataset.k != null) b.setAttribute('aria-pressed', String(d.palet !== 'sendiri' && (d.palet | 0) === +b.dataset.k)); el.warna.setAttribute('aria-pressed', String(d.palet === 'sendiri')); if (d.warna) el.warna.querySelector('input').value = '#' + d.warna.replace('#', '');
  for (const b of el.ukuran.children) b.setAttribute('aria-pressed', String(String(d.kanvas || 169) === b.dataset.k)); el.besar.segar(o.awal); for (const x of el.kartu) { x.b.setAttribute('aria-pressed', String(x.g.id === g.id)); x.bg.style.aspectRatio = `${B.kanvas.w}/${B.kanvas.h}`; }
  const s = JSON.stringify([d.slides[0], d.palet, d.warna, d.kanvas, d.besar, d.judul]); if (!o.awal && el.kunci !== s) { clearTimeout(el.w); el.w = setTimeout(() => el.kartu.forEach((x) => x.o.basi()), 260); } el.kunci = s;
}
function sendiri() { const i = h('input', { type: 'color', 'aria-label': t('warnaSendiri'), value: '#' + (S.deck.warna || '2F6FEB').replace('#', '') }); i.addEventListener('input', () => ubah((d) => { d.palet = 'sendiri'; d.warna = i.value.replace('#', '').toUpperCase(); }, { apa: 'gaya', gabung: 'warna' })); return (el.warna = h('label.pl.sendiri', h('span', ik('palette')), t('warnaSendiri'), i)); }
