// Rencana gerak satu slide. Dipakai bersama oleh pemutar di peramban dan penulis PowerPoint, jadi yang tampak = yang diunduh.
import { LAMA, animasi } from './katalog.js';
export const PAKET = ['serasi', 'tenang', 'dinamis', 'sinematik', 'tanpa'];
const TEMPO = { santai: 1.35, pas: 1, cepat: .7 };
const PANJANG = { entrance_rise_up: 760, entrance_ascend: 700, entrance_descend: 700, entrance_float: 800, entrance_bounce: 1300, entrance_fade: 520, entrance_wipe: 560, entrance_faded_zoom: 520, entrance_zoom: 460, entrance_stretch: 480, entrance_expand: 620, entrance_fly: 520, entrance_appear: 1, entrance_split: 520, entrance_grow_and_turn: 760, entrance_ease_in: 700, entrance_unfold: 760, entrance_arc_up: 760 };
const DINAMIS = [['push', { direction: 'left' }], ['cover', { direction: 'left' }], ['cube', { direction: 'left' }], ['pan', { direction: 'left' }], ['gallery', { direction: 'left' }], ['uncover', { direction: 'left' }], ['conveyor', { direction: 'left' }], ['doors'], ['rotate', { direction: 'left' }], ['zoom']];
const SINEMA = [['curtains'], ['page_curl', { direction: 'left' }], ['prestige'], ['origami', { direction: 'left' }], ['ripple'], ['drape', { direction: 'left' }], ['airplane', { direction: 'left' }], ['vortex', { direction: 'left' }], ['fall_over', { direction: 'left' }], ['glitter'], ['peel_off', { direction: 'left' }], ['fracture'], ['ferris_wheel', { direction: 'left' }], ['honeycomb'], ['wind', { direction: 'left' }], ['crush']];
const ISI_DINAMIS = [['entrance_rise_up'], ['entrance_stretch', { direction: 'left' }], ['entrance_faded_zoom'], ['entrance_wipe', { direction: 'left' }], ['entrance_zoom']];
const urai = (x) => (x == null ? null : typeof x === 'string' ? { k: x } : x);
export const paketDeck = (deck) => ({ paket: 'serasi', mulai: 'otomatis', tempo: 'pas', ...(deck.gerak || {}) });

export function transisiSlide(deck, i, g) {
  const s = deck.slides[i], G = paketDeck(deck), sendiri = urai(s.transisi), kali = TEMPO[G.tempo] || 1; let t;
  if (sendiri) t = sendiri; else if (G.paket === 'tanpa') return null; else if (i === 0 || G.paket === 'tenang') t = { k: 'fade' };
  else if (G.paket === 'dinamis') { const [k, o] = s.tipe === 'bab' ? ['zoom'] : DINAMIS[(i - 1) % DINAMIS.length]; t = { k, o }; } else if (G.paket === 'sinematik') { const [k, o] = SINEMA[(i - 1) % SINEMA.length]; t = { k, o }; }
  else { const r = g.gerak; t = s.tipe === 'bab' && r.bab ? { k: r.bab, o: r.babO } : { k: r.transisi, o: r.transisiO }; }
  if (!t.k || t.k === 'tanpa') return null; return { k: t.k, o: t.o, ms: Math.round((t.ms || LAMA[t.k] || 1000) * (t.ms ? 1 : kali)) };
}
// Hasil: { transisi, grup: [{ klik, isi: [{ id, k, o, ms, tunda }] }] }
export function rencanaSlide(deck, a, i, g) {
  const s = deck.slides[i], G = paketDeck(deck), r = g.gerak, kali = TEMPO[G.tempo] || 1, transisi = transisiSlide(deck, i, g), sendiri = urai(s.animasi);
  if ((G.paket === 'tanpa' && !sendiri) || sendiri?.k === 'tanpa') return { transisi, grup: [] };
  const besar = a.jenis !== 'isi', E = (k, o, ms) => { const e = animasi(k), p = ms ?? PANJANG[k] ?? (e ? Math.min(1600, e.ms || 500) : 500); return { k, o, ms: p <= 1 ? 1 : Math.round(p * kali) }; };
  const tenang = G.paket === 'tenang', dinamis = G.paket === 'dinamis', sinema = G.paket === 'sinematik', nIsi = a.kit?.urutIsi || i;
  const butir = sendiri ? E(sendiri.k, sendiri.o, sendiri.ms) : tenang ? E('entrance_fade') : dinamis ? E(...ISI_DINAMIS[nIsi % ISI_DINAMIS.length]) : sinema ? E(nIsi % 2 ? 'entrance_rise_up' : 'entrance_faded_zoom') : E(r.butir, r.butirO);
  const judul = tenang || sinema ? E('entrance_fade') : dinamis ? E('entrance_rise_up') : E(r.judul || 'entrance_fade', r.judulO), pilih = (o) => {
    if (sendiri && !['judul', 'label', 'sumbu', 'sambung'].includes(o.peran)) return butir;
    if (o.peran === 'judul') return judul; if (o.peran === 'kutip') return tenang ? E('entrance_fade') : E(r.kutip || r.judul || 'entrance_fade', r.kutip ? r.kutipO : r.judulO); if (o.peran === 'sub' || o.peran === 'meta') return E('entrance_fade');
    if (o.peran === 'grafik') return tenang ? E('entrance_fade') : E('entrance_wipe', { direction: ['kolom', 'tumpuk'].includes(o.grafik?.jenis) ? 'down' : 'left' }, 900); if (o.peran === 'tabel') return tenang ? E('entrance_fade') : E('entrance_wipe', { direction: 'up' }, 800);
    if (o.peran === 'sumbu') return E('entrance_wipe', { direction: o.w >= o.h ? 'left' : 'up' }, 700); if (o.peran === 'sambung') return E('entrance_fade', null, 360); if (o.peran === 'lencana') return E(tenang ? 'entrance_fade' : 'entrance_zoom', null, 380); return butir;
  };
  const ikut = a.objek.filter((o) => !o.diam && o.peran !== 'hias' && o.peran !== 'label' && (besar || o.peran !== 'judul')); if (!ikut.length) return { transisi, grup: [] };
  const susun = [...ikut].sort((p, q) => (p.urut ?? 1) - (q.urut ?? 1)), langkah = []; // objek dengan urut yang sama (atau penyambung) bergerak bersama
  for (const o of susun) { const n = langkah[langkah.length - 1]; if (n && (o.bareng || (n[0].urut === o.urut))) n.push(o); else if (o.peran === 'sambung' && n) (n.susulan ||= []).push(o); else langkah.push([o]); }
  // penyambung tampil bersama butir sesudahnya
  langkah.forEach((l, j) => { const b = langkah[j + 1]; if (l.susulan) (b || l).push(...l.susulan); });
  const n = langkah.length, sela = Math.round((butir.k === 'entrance_appear' ? 260 : n > 7 ? 120 : 170) * kali), klik = G.mulai === 'klik' && !besar, grup = [];
  if (klik) { langkah.forEach((l, j) => { const statis = l.every((o) => o.peran === 'sumbu'); grup.push({ klik: j > 0 || !statis ? 1 : 0, isi: l.map((o) => ({ id: o.id, ...pilih(o), tunda: 0 })) }); }); if (grup.length > 1 && !grup[0].klik) grup[0].klik = 0; return { transisi, grup }; }
  const isi = []; langkah.forEach((l, j) => l.forEach((o) => isi.push({ id: o.id, ...pilih(o), tunda: Math.round(j * sela) + (besar && j ? Math.round(120 * kali) : 0) }))); return { transisi, grup: [{ klik: 0, isi }] };
}
// Lama total sampai semua objek selesai masuk (untuk pratinjau).
export const lamaGrup = (g) => Math.max(0, ...g.isi.map((e) => e.tunda + e.ms));
