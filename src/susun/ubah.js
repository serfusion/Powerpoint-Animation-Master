// Mengubah bentuk slide tanpa kehilangan isi, memecah slide yang terlalu penuh, dan menulis nilai lewat jalur ("butir.0.j").
import { adegan, bahanDeck } from './deck.js';
import { polos } from '../inti/ukur.js';
import { AWAL_ANGKA, LABEL_WAKTU, bacaAngka } from '../baca/angka.js';
import { isiIkon, kalimat, kapital, judulDari } from '../baca/kata.js';
let nomor = 0; export const idBaru = () => 's' + Date.now().toString(36) + (nomor++).toString(36);
export const ambilJalur = (o, j) => j.split('.').reduce((a, k) => a?.[k], o);
export function aturJalur(o, j, v) { const k = j.split('.'), z = k.pop(); let a = o; for (const x of k) a = a[x] ??= {}; a[z] = v; return o; }
const DAFTAR = ['poin', 'langkah', 'linimasa', 'angka', 'siklus', 'piramida', 'corong', 'matriks', 'pusat', 'agenda']; export const berdaftar = (t) => DAFTAR.includes(t);
const kosong = (s) => !polos(s ?? '').trim(), gabung = (b) => (b.j && b.d ? `${b.j}: ${b.d}` : b.j || b.d || '');
// Butir dari isi apa pun yang ada di slide.
function jadiButir(s) {
  if (s.butir?.length) return s.butir; if (s.kolom?.length) return s.kolom.map((k) => ({ j: k.j, d: k.butir.map(gabung).join(', ') })); if (s.tabel) return s.tabel.baris.slice(0, 6).map((r) => ({ j: r[0] || '', d: r.slice(1).filter(Boolean).join(', ') })); if (s.grafik) return s.grafik.kategori.slice(0, 6).map((k, i) => ({ n: `${s.grafik.seri[0].nilai[i]}${s.grafik.satuan === '%' ? '%' : ''}`, j: k, d: '' }));
  const k = kalimat(s.teks || s.sub || ''); return k.length ? k.slice(0, 6).map((d) => ({ j: '', d })) : [{ j: '', d: '' }];
}
export function ubahTipe(s, tipe, bhs = 'id') {
  const o = { ...s, tipe }, id = bhs !== 'en'; delete o.varian; delete o.animasi; if (berdaftar(tipe)) {
    o.butir = jadiButir(s).map((b) => ({ ...b })); if (tipe === 'agenda') o.butir = o.butir.map((b) => ({ ...b, j: b.j || judulDari(b.d, 6) }));
    if (tipe === 'angka') o.butir.forEach((b, i) => { if (!b.n) { const q = `${b.j} ${b.d}`, m = AWAL_ANGKA.exec(polos(b.j || b.d || '')) || /((?:rp\.?\s?|\$)?\d[\d.,]*\s?(?:%|juta|ribu|miliar|persen)?)/i.exec(polos(q)); b.n = m ? m[1].trim() : String(i + 1); if (!b.j) { b.j = judulDari(b.d, 5); } } });
    if (tipe === 'linimasa') o.butir.forEach((b, i) => { if (!b.w) { const m = LABEL_WAKTU.exec(polos(b.j || b.d || '')); if (m) { b.w = kapital(m[0].trim()); const sisa = polos(b.j || b.d).slice(m[0].length).replace(/^[\s:,–—-]+/, ''); if (b.j) b.j = kapital(sisa) || b.j; else b.d = kapital(sisa); } else b.w = `${id ? 'Tahap' : 'Step'} ${i + 1}`; } if (!b.j) { b.j = judulDari(b.d, 6); if (b.d.split(/\s+/).length <= 7) b.d = ''; } });
    if (['poin', 'pusat', 'matriks'].includes(tipe)) isiIkon(o.butir); if (tipe === 'matriks') { while (o.butir.length < 4) o.butir.push({ j: id ? 'Tulis di sini' : 'Write here', d: '' }); isiIkon(o.butir); } if (['siklus', 'piramida', 'corong', 'pusat'].includes(tipe)) while (o.butir.length < 3) { o.butir.push({ j: id ? 'Tulis di sini' : 'Write here', d: '' }); if (tipe === 'pusat') isiIkon(o.butir); }
  } else if (tipe === 'banding') { if (!s.kolom?.length) { const b = jadiButir(s).map((x) => ({ d: gabung(x) })), n = Math.ceil(b.length / 2); o.kolom = [{ j: id ? 'Pertama' : 'First', butir: b.slice(0, n) }, { j: id ? 'Kedua' : 'Second', butir: b.slice(n) }]; o.kolom.forEach((k) => { if (!k.butir.length) k.butir.push({ d: id ? 'Tulis di sini' : 'Write here' }); }); } }
  else if (tipe === 'tabel') { if (!s.tabel) { if (s.grafik) o.tabel = { kepala: ['', ...s.grafik.seri.map((q) => q.nama)], baris: s.grafik.kategori.map((k, i) => [k, ...s.grafik.seri.map((q) => String(q.nilai[i] ?? ''))]) }; else { const b = jadiButir(s); o.tabel = { kepala: [id ? 'Hal' : 'Item', id ? 'Penjelasan' : 'Details'], baris: b.map((x) => [x.j || judulDari(x.d || '', 4), x.j ? x.d || '' : x.d || '']) }; } } }
  else if (tipe === 'grafik') { if (!s.grafik) { let kat, nilai, nama = '', satuan = ''; if (s.tabel) { const c = s.tabel.kepala.findIndex((_, i) => i && s.tabel.baris.every((r) => bacaAngka(r[i]) != null)); kat = s.tabel.baris.map((r) => r[0]); nilai = s.tabel.baris.map((r, i) => (c > 0 ? bacaAngka(r[c]) : i + 1)); nama = c > 0 ? s.tabel.kepala[c] : ''; if (c > 0 && s.tabel.baris.every((r) => /%/.test(r[c]))) satuan = '%'; } else { const b = jadiButir(s); kat = b.map((x) => x.j || judulDari(x.d || '', 3)); nilai = b.map((x, i) => bacaAngka(x.n) ?? bacaAngka((/\d[\d.,]*/.exec(gabung(x)) || [])[0]) ?? (i + 1) * 10); if (b.every((x) => /%/.test(x.n || ''))) satuan = '%'; } o.grafik = { jenis: 'kolom', kategori: kat, seri: [{ nama: nama || (id ? 'Nilai' : 'Value'), nilai }], satuan }; } }
  else if (tipe === 'kutipan') { if (!s.teks) o.teks = s.butir?.length ? gabung(s.butir[0]) : s.sub || s.judul || ''; o.oleh ??= ''; } else if (tipe === 'teks') { if (!s.teks) o.teks = s.butir?.length ? s.butir.map((b) => gabung(b).replace(/[^.!?]$/, '$&.')).join(' ') : s.sub || ''; if (!o.ikon) o.ikon = isiIkon([{ j: s.judul || '', d: o.teks }])[0].ikon; } else if (['sampul', 'bab', 'penutup'].includes(tipe)) { o.sub ??= s.teks ? s.teks.slice(0, 120) : ''; if (kosong(o.judul)) o.judul = judulDari(s.teks || gabung(s.butir?.[0] || {}) || '', 7); }
  if (!['poin', 'teks'].includes(tipe)) { if (o.gambar) { o.gambarLama = o.gambar; delete o.gambar; } } else if (o.gambarLama && !o.gambar) { o.gambar = o.gambarLama; delete o.gambarLama; } return o;
}
// Slide lanjutan bila isinya terlalu banyak.
export function pecah(s) {
  const sm = s.judul || '', dua = (a, b) => [a, { ...b, id: idBaru(), catatan: undefined, animasi: s.animasi }]; const bagi = (L) => Math.ceil(L.length / 2);
  if (berdaftar(s.tipe) && s.butir?.length > 1) { const n = bagi(s.butir), tipe = ['pusat', 'matriks', 'siklus', 'piramida', 'corong'].includes(s.tipe) ? (s.tipe === 'pusat' || s.tipe === 'matriks' ? 'poin' : 'langkah') : s.tipe, X = { ...s, tipe }; if (X.gambar) return dua({ ...X, butir: s.butir.slice(0, n) }, { ...X, gambar: undefined, butir: s.butir.slice(n) }); return dua({ ...X, butir: s.butir.slice(0, n) }, { ...X, butir: s.butir.slice(n), judul: sm }); }
  if (s.tipe === 'tabel' && s.tabel.baris.length > 1) { const n = bagi(s.tabel.baris); return dua({ ...s, tabel: { ...s.tabel, baris: s.tabel.baris.slice(0, n) } }, { ...s, tabel: { ...s.tabel, baris: s.tabel.baris.slice(n) } }); }
  if (s.tipe === 'banding' && Math.max(...s.kolom.map((k) => k.butir.length)) > 1) { const n = Math.ceil(Math.max(...s.kolom.map((k) => k.butir.length)) / 2); return dua({ ...s, kolom: s.kolom.map((k) => ({ ...k, butir: k.butir.slice(0, n) })) }, { ...s, kolom: s.kolom.map((k) => ({ ...k, butir: k.butir.slice(n).length ? k.butir.slice(n) : k.butir.slice(-1) })) }); }
  if (s.tipe === 'teks' || s.tipe === 'kutipan') { const k = kalimat(s.teks || ''); if (k.length > 1) { const n = bagi(k); return dua({ ...s, teks: k.slice(0, n).join(' ') }, { ...s, gambar: undefined, teks: k.slice(n).join(' ') }); } } return null;
}
export const bisaDipecah = (s) => !!pecah(s);
// Memecah semua slide yang tidak muat (dipakai sesudah membaca naskah atau berkas).
export function rapikanDeck(deck) { for (const s of deck.slides) s.id ||= idBaru(); for (let i = 0, n = 0; i < deck.slides.length && n < 60; n++) { const a = adegan(deck, i, bahanDeck(deck)); if (!a.muat) { const p = pecah(deck.slides[i]); if (p) { deck.slides.splice(i, 1, ...p); continue; } } i++; } return deck; }
