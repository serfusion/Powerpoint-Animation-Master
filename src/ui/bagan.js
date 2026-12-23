// Potongan yang dipakai beberapa panel: segmen, bidang isian, lembar ikon, antrean gambar kecil.
import { h, ik, penanda, tumbuh, $$ } from './alat.js';
import { t } from './kata.js';
import { S, ubah } from './keadaan.js';
import { ambilJalur, aturJalur } from '../susun/ubah.js';
import { daftarIkon, cariIkon } from '../baca/kata.js';
import { sumber, muatIkon } from './sumber.js';
import { lembar } from './lembar.js';
// Segmen pilihan tunggal dengan penanda yang meluncur.
export function segmen(L, nilai, pilih, label) {
  const p = penanda(null), e = h('div.segmen', { role: 'group', 'aria-label': label }); const tb = L.map(([k, n]) => h('button', { type: 'button', 'aria-pressed': String(k === nilai()), onclick: () => { pilih(k); segar(); } }, n)); e.append(...tb); const q = penanda(e); void p;
  const segar = (langsung) => { const n = nilai(); tb.forEach((b, i) => b.setAttribute('aria-pressed', String(L[i][0] === n))); q.ke(tb[L.findIndex(([k]) => k === n)], langsung); }; e.segar = segar; new ResizeObserver(() => segar(true)).observe(e); return e;
}
// Bidang isian yang terhubung ke satu nilai pada slide ("butir.0.j").
export function isian(jalur, o = {}) {
  const e = tumbuh(h('textarea.in', { rows: o.baris || 1, placeholder: o.ph || '', 'aria-label': o.label || o.ph || '', data: { jalur }, spellcheck: 'false', kelas: o.kelas || '', enterkeyhint: o.alinea ? 'enter' : 'next' })); e.value = String(ambilJalur(S.deck.slides[S.i], jalur) ?? '');
  e.addEventListener('input', () => { let v = e.value; if (!o.alinea) v = v.replace(/\s*\n\s*/g, ' '); ubah((d, s) => { aturJalur(s, jalur, v); o.lagi?.(s, v); }, { gabung: jalur, dari: 'panel' }); });
  if (!o.alinea) e.addEventListener('keydown', (k) => { if (k.key !== 'Enter' || k.isComposing) return; k.preventDefault(); if (o.enter) { o.enter(); return; } const L = $$('.panel-isi .in'), n = L[L.indexOf(e) + 1]; if (n) n.focus(); else e.blur(); }); return e;
}
export const bidang = (label, jalur, o = {}) => { const e = isian(jalur, { ...o, label }); return h('div.bidang', h('label', { onclick: () => e.focus() }, label), e); };
export const gambarIkon = (n) => { const d = sumber.ikon(n, 'bold'), s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 256 256'); s.setAttribute('aria-hidden', 'true'); if (d) { const p = document.createElementNS(s.namespaceURI, 'path'); p.setAttribute('d', d); s.append(p); } return s; };
// Lembar pemilih ikon: 349 ikon, dicari dengan kata Indonesia atau Inggris.
export async function pilihIkonDi(asal, kini, simpan) {
  await muatIkon('bold'); const kisi = h('div.kisi-ikon'), cari = h('input.in', { type: 'search', placeholder: t('cariIkon'), 'aria-label': t('cariIkon'), autocomplete: 'off' }); let l; const isi = () => { const q = cari.value.trim(), L = q ? cariIkon(q) : daftarIkon(); kisi.replaceChildren(...L.map((n) => h('button', { type: 'button', title: n.replace(/-/g, ' '), 'aria-label': n.replace(/-/g, ' '), 'aria-pressed': String(n === kini), onclick: () => { simpan(n); l.tutup(); } }, gambarIkon(n)))); }; isi(); cari.addEventListener('input', isi); l = lembar({ judul: t('pilihIkon'), isi: [cari, kisi], asal, fokus: () => (matchMedia('(hover:hover)').matches ? cari : null) });
}
// ---- antrean gambar: melukis kanvas kecil sedikit demi sedikit supaya layar tetap mulus
const antre = new Map(); let jalan = false;
export function lukisNanti(kunci, f, depan) { if (depan) { const s = [...antre]; antre.clear(); antre.set(kunci, f); for (const [k, v] of s) if (k !== kunci) antre.set(k, v); } else { antre.delete(kunci); antre.set(kunci, f); } if (!jalan) { jalan = true; requestAnimationFrame(putar); } }
function putar() { const t0 = performance.now(); while (antre.size && performance.now() - t0 < 9) { const [k, f] = antre.entries().next().value; antre.delete(k); try { f(); } catch (e) { console.warn(e); } } if (antre.size) requestAnimationFrame(putar); else jalan = false; }
// Panggil f sekali saat elemen terlihat (dan lagi bila ditandai basi).
export function saatTerlihat(e, f, akar = null) { const o = new IntersectionObserver((L) => { for (const x of L) { e._tampak = x.isIntersecting; if (x.isIntersecting && e._basi !== false) { e._basi = false; f(); } } }, { root: akar, rootMargin: '240px' }); e._basi = true; o.observe(e); return { basi: () => { e._basi = true; if (e._tampak) { e._basi = false; f(); } }, lepas: () => o.disconnect() }; }
export { ik };
