// Keadaan aplikasi: deck yang sedang dibuka, slide terpilih, urungkan/ulangi, dan simpan otomatis.
import { simpanProyek, rapikanProyek } from './simpan.js';
import { idBaru } from '../susun/ubah.js';
export const S = { deck: null, i: 0, tab: 'isi', layar: 'awal', id: null, undo: [], redo: [] };
const dengar = {}; export const pada = (n, f) => { (dengar[n] ||= new Set()).add(f); return () => dengar[n].delete(f); }; export const siar = (n, x) => { for (const f of [...(dengar[n] || [])]) f(x); };
let kunciAkhir = '', waktuAkhir = 0, tunda = 0;
const potret = () => JSON.stringify({ deck: S.deck, i: S.i });
// ubah(fn, { apa: 'isi'|'gaya'|'gerak'|'susun', gabung }): gabung = suntingan beruntun pada bidang yang sama menjadi satu langkah urungkan
export function ubah(fn, o = {}) {
  const n = Date.now(); if (!o.gabung || o.gabung !== kunciAkhir || n - waktuAkhir > 1500) { S.undo.push(potret()); if (S.undo.length > 80) S.undo.shift(); S.redo.length = 0; } kunciAkhir = o.gabung || ''; waktuAkhir = n; fn(S.deck, S.deck.slides[S.i]); S.i = Math.max(0, Math.min(S.deck.slides.length - 1, S.i)); simpanNanti(); siar('ubah', { apa: 'isi', ...o });
}
function pulihkan(dari, ke) { if (!dari.length) return; ke.push(potret()); const x = JSON.parse(dari.pop()); S.deck = x.deck; S.i = Math.min(x.i, x.deck.slides.length - 1); kunciAkhir = ''; simpanNanti(); siar('ubah', { apa: 'semua', pulih: true }); }
export const urungkan = () => pulihkan(S.undo, S.redo), ulangi = () => pulihkan(S.redo, S.undo);
export function pilih(i, o = {}) { i = Math.max(0, Math.min(S.deck.slides.length - 1, i)); if (i === S.i && !o.paksa) return; const dari = S.i; S.i = i; kunciAkhir = ''; siar('pilih', { i, dari, ...o }); }
export function buka(deck, id) { for (const s of deck.slides) s.id ||= idBaru(); S.deck = deck; S.i = 0; S.id = id || 'p' + Date.now().toString(36); S.undo = []; S.redo = []; kunciAkhir = ''; simpanNanti(); }
export const judulDeck = (d = S.deck) => (d?.slides[0]?.judul || d?.judul || '').replace(/\*\*|==/g, '').trim();
export function simpanNanti() { clearTimeout(tunda); tunda = setTimeout(simpanSekarang, 700); }
export async function simpanSekarang() { clearTimeout(tunda); if (!S.deck || !S.id) return; const p = { id: S.id, judul: judulDeck(), waktu: Date.now(), deck: JSON.parse(JSON.stringify(S.deck)), mini: S.mini?.() || '' }; await simpanProyek(p); rapikanProyek(); }
addEventListener('pagehide', simpanSekarang); document.addEventListener('visibilitychange', () => { if (document.hidden) simpanSekarang(); });
