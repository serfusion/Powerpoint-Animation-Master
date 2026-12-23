// Panel Isi: bentuk slide, isian per jenis, dan naskah lengkap.
import { h, ik, $, $$, mekar, gerak, bisaDiurutkan, tumbuh, luncur, jeda } from './alat.js';
import { t, bahasa } from './kata.js';
import { S, ubah, pilih } from './keadaan.js';
import { segmen, isian, bidang, gambarIkon, pilihIkonDi, lukisNanti, saatTerlihat } from './bagan.js';
import { ubahTipe, berdaftar, idBaru, rapikanDeck } from '../susun/ubah.js';
import { adegan, bahanDeck } from '../susun/deck.js';
import { lukisSlide } from '../inti/kanvas.js';
import { bahanK } from '../putar/panggung.js';
import { keNaskah, dariNaskah, gabungLama, TIPE_TAMPIL, uraiButir } from '../baca/naskah.js';
import { bacaAngka } from '../baca/angka.js';
import { isiIkon, pilihIkon } from '../baca/kata.js';
import { sumber, terimaGambar } from './sumber.js';
import { pesan } from './lembar.js'; import { pulau } from './pulau.js';
const BERIKON = ['poin', 'pusat', 'matriks']; let mode = 'slide', wadah, badan, pengamat = [], kunciB = new WeakMap(), nB = 0; const kunci = (b) => { if (!kunciB.has(b)) kunciB.set(b, ++nB); return kunciB.get(b); };
const s0 = () => S.deck.slides[S.i];
export function panelIsi() {
  wadah = h('div.tumpukan'); badan = h('div.tumpukan'); const seg = segmen([['slide', t('slideIni')], ['naskah', t('semuaTeks')]], () => mode, (m) => { mode = m; gambar(); }, t('tabIsi')); wadah.append(seg, badan); gambar(true); return wadah;
}
export const lepasIsi = () => { pengamat.forEach((o) => o.lepas()); pengamat = []; };
export function segarIsi(o = {}) { if (!badan?.isConnected) return; if (mode === 'naskah') { if (o.dari !== 'naskah') { const n = $('.naskah', badan); if (n && document.activeElement !== n) { n.value = keNaskah(S.deck); n._tumbuh(); } } return; } if (o.dari === 'slide' && o.jalur) { const e = $(`[data-jalur="${CSS.escape(o.jalur)}"]`, badan); if (e) { e.value = nilaiDi(o.jalur); e._tumbuh?.(); } else segarKolom(); basi(); return; } if (o.dari === 'panel') { basi(); return; } gambar(true, o); }
const nilaiDi = (j) => String(j.split('.').reduce((a, k) => a?.[k], s0()) ?? '');
export function segarPilih(arah) { if (!badan?.isConnected || mode === 'naskah') return; gambar(true, { arah }); }
// Sorot dan buka isian untuk satu jalur (dipakai saat tulisan di slide diketuk pada layar kecil).
export function fokusIsian(j) { if (mode !== 'slide') { mode = 'slide'; $('.segmen', wadah)?.segar(); gambar(true); } let e = $(`[data-jalur="${CSS.escape(j)}"]`, badan); if (!e) { const p = j.split('.').slice(0, 2).join('.'); e = $(`[data-jalur^="${CSS.escape(p)}"]`, badan); } if (e) { e.scrollIntoView({ block: 'center', behavior: 'smooth' }); e.focus({ preventScroll: true }); gerak(e, { transform: ['scale(.98)', 'none'] }, { pegas: 'pop' }); } }

function gambar(langsung, o = {}) {
  lepasIsi(); const L = mode === 'naskah' ? naskah() : isiSlide(); if (langsung) { const lama = new Map($$('.butir', badan).map((e) => [e.dataset.k, e.getBoundingClientRect()])); badan.replaceChildren(...L); if (o.arah) mekarArah(o.arah); else if (o.apa === 'butir') $$('.butir', badan).forEach((e) => { const a = lama.get(e.dataset.k), b = e.getBoundingClientRect(); if (!a) gerak(e, { opacity: [0, 1], transform: ['scale(.94)', 'none'] }, { pegas: 'pop' }); else if (Math.abs(a.top - b.top) > 1) gerak(e, { transform: [`translateY(${a.top - b.top}px)`, 'none'] }, { pegas: 'stack' }); }); return; }
  gerak(badan, { opacity: [1, 0], filter: ['blur(0)', 'blur(5px)'] }, { ms: 120, ease: 'in', isi: 'forwards' }).finished.then((a) => { badan.replaceChildren(...L); a?.cancel?.(); mekar(badan.children); });
}
const mekarArah = (arah) => gerak(badan, { opacity: [0, 1], transform: [`translateX(${arah * 18}px)`, 'none'] }, { pegas: 'panel' });
const susunan = (f, o) => ubah(f, { apa: 'butir', dari: 'susun', ...o });

// ---- naskah: semua slide dalam satu kolom teks
function naskah() {
  const e = tumbuh(h('textarea.in.naskah', { spellcheck: 'false', 'aria-label': t('semuaTeks') })); e.value = keNaskah(S.deck); let w = 0; const pakai = () => { const d = dariNaskah(e.value, { judul: S.deck.judul, penutup: false }); if (!d.slides.length) return; const n = Math.max(0, dariNaskah(e.value.slice(0, e.selectionStart) || '# x', { penutup: false }).slides.length - 1); ubah((k) => { k.slides = gabungLama(d.slides, k.slides); for (const s of k.slides) s.id ||= idBaru(); k.judul = d.judul; S.i = Math.min(n, k.slides.length - 1); }, { gabung: 'naskah', dari: 'naskah', apa: 'susun' }); };
  e.addEventListener('input', () => { clearTimeout(w); w = setTimeout(pakai, 420); }); e.addEventListener('blur', () => { clearTimeout(w); }); return [h('p.lab', t('naskahK')), e];
}

// ---- bentuk slide: gambar kecil slide ini dalam setiap bentuk
let deretBentuk = []; const basi = () => { clearTimeout(basi.w); basi.w = setTimeout(() => deretBentuk.forEach((x) => x.o.basi()), 500); };
function bentuk() {
  const s = s0(), k = bahanDeck(S.deck).kanvas, r = k.w / k.h, w = r < .8 ? 112 : r < 1.2 ? 132 : 172; deretBentuk = []; const urut = [s.tipe, ...TIPE_TAMPIL.filter((x) => x !== s.tipe)], e = h('div.geser-x', { role: 'group', 'aria-label': t('bentuk') });
  for (const tp of urut) { const c = h('canvas'), b = h('button.bentuk', { type: 'button', gaya: { width: w + 'px' }, 'aria-pressed': String(tp === s.tipe), onclick: () => { if (tp === s0().tipe) return; ubah((d) => { d.slides[S.i] = ubahTipe(d.slides[S.i], tp, d.bahasa); }, { apa: 'bentuk', dari: 'susun' }); } }, h('span.bg', { gaya: { aspectRatio: `${k.w}/${k.h}` } }, c), h('span', t('t_' + tp))); e.append(b); const o = saatTerlihat(b, () => lukisNanti('bentuk-' + tp, () => { if (!c.isConnected) return; const x = tp === s0().tipe ? s0() : ubahTipe(structuredClone(s0()), tp, S.deck.bahasa), D = { ...S.deck, slides: S.deck.slides.map((q, i) => (i === S.i ? x : q)) }, B = bahanDeck(D), a = adegan(D, S.i, B); lukisSlide(a, bahanK(a, B.g, sumber), { lebar: Math.round(w * Math.min(2, devicePixelRatio || 1)), kanvas: c }); })); deretBentuk.push({ o }); pengamat.push(o); }
  return h('div.kelompok', h('h3', t('bentuk')), e);
}

function isiSlide() {
  const s = s0(), L = [bentuk()], p = s.tipe, judulNya = p === 'kutipan' ? null : bidang(t('judul'), 'judul', { kelas: 'tebal', ph: t('tulisJudul') }); const dasar = []; if (judulNya) dasar.push(judulNya);
  if (['sampul', 'bab', 'penutup'].includes(p)) dasar.push(bidang(t('sub'), 'sub')); if (['sampul', 'penutup'].includes(p)) dasar.push(bidang(t('meta'), 'meta')); if (p === 'kutipan') dasar.push(bidang(t('kutipan'), 'teks', { kelas: 'tebal' }), bidang(t('oleh'), 'oleh')); if (p === 'teks') dasar.push(bidang(t('teks'), 'teks', { baris: 3 })); if (p === 'pusat') dasar.push(bidang(t('pusat'), 'pusat'));
  L.push(h('div.kelompok', dasar)); if (berdaftar(p)) L.push(daftarButir(s)); if (p === 'banding') L.push(...kolom(s)); if (p === 'grafik') L.push(...grafik(s)); if (p === 'tabel') L.push(tabel(s)); if (p === 'poin' || p === 'teks') L.push(gambarSlide(s)); L.push(h('div.bidang', h('label', t('catatan')), isian('catatan', { alinea: 1, baris: 2, ph: t('catatanK'), label: t('catatan') }))); return L;
}

// ---- butir
function daftarButir(s) {
  const p = s.tipe, L = h('div.kelompok'), daftar = h('div.kelompok', { gaya: { gap: '12px' } }); s.butir.forEach((b, i) => daftar.append(satuButir(s, b, i))); bisaDiurutkan(daftar, { butir: '.butir', pegangan: '.pegang', sumbu: () => 'y', pindah: (a, z) => { const el = $$(':scope>.butir', daftar); const x = el[a]; if (z > a) el[z].after(x); else el[z].before(x); susunan((d, q) => { q.butir.splice(z, 0, q.butir.splice(a, 1)[0]); }, { apa: 'butir', diam: true }); requestAnimationFrame(() => gambar(true)); } });
  const batas = { pusat: 6, matriks: 4, siklus: 6, piramida: 6, corong: 6, angka: 6, agenda: 9 }[p] || 9; L.append(daftar); if (s.butir.length < batas) L.append(h('button.tb.lembut.lebar', { type: 'button', onclick: tambah }, ik('plus'), t('tambahButir'))); return L;
}
async function tambah() { susunan((d, q) => { const b = { j: '', d: '' }; if (q.tipe === 'linimasa') b.w = ''; if (q.tipe === 'angka') b.n = ''; if (BERIKON.includes(q.tipe)) b.ikon = pilihIkon('', '', new Set(q.butir.map((x) => x.ikon)), q.butir.length); q.butir.push(b); }); await jeda(30); const e = $$('.butir', badan).at(-1); e?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); $('.in', e)?.focus({ preventScroll: true }); }
function satuButir(s, b, i) {
  const p = s.tipe, berikon = BERIKON.includes(p), lagi = berikon ? (q, v) => { if (q.butir[i].ikonPilih) return; const n = pilihIkon(q.butir[i].j, q.butir[i].d, new Set(q.butir.filter((_, k) => k !== i).map((x) => x.ikon)), i); if (n !== q.butir[i].ikon) { q.butir[i].ikon = n; tIkon?.replaceChildren(gambarIkon(n)); } void v; } : null;
  const tIkon = berikon && h('button.ikon-butir', { type: 'button', 'aria-label': t('pilihIkon'), title: t('pilihIkon'), onclick: () => pilihIkonDi(tIkon, s0().butir[i].ikon, (n) => { ubah((d, q) => { q.butir[i].ikon = n; q.butir[i].ikonPilih = 1; }, { dari: 'panel' }); tIkon.replaceChildren(gambarIkon(n)); gerak(tIkon, { transform: ['scale(.7)', 'none'] }, { pegas: 'pop' }); }) }, gambarIkon(b.ikon));
  const hapus = s.butir.length > 1 && h('button.tb-ikon.hapus', { type: 'button', 'aria-label': t('hapus'), title: t('hapus'), onclick: () => susunan((d, q) => { q.butir.splice(i, 1); }) }, ik('x')), kunciE = p === 'linimasa' ? 'w' : p === 'angka' ? 'n' : null, enterJ = p === 'agenda' ? () => tambah() : null;
  const atas = h('div.butir-atas', h('span.pegang', { title: t('geser') }, ik('dots-six-vertical')), tIkon, ['langkah', 'agenda', 'siklus', 'piramida', 'corong'].includes(p) && h('span.nomor-butir', i + 1), kunciE && isian(`butir.${i}.${kunciE}`, { kelas: 'tebal' + (p === 'agenda' ? '' : ''), ph: p === 'angka' ? t('angka') : t('waktu') }), !kunciE && isian(`butir.${i}.j`, { kelas: 'tebal', ph: t('judul'), lagi, enter: enterJ }), hapus);
  return h('div.butir', { data: { k: kunci(b) } }, atas, kunciE && isian(`butir.${i}.j`, { kelas: 'tebal', ph: t('judul') }), p !== 'agenda' && isian(`butir.${i}.d`, { ph: t('uraian'), lagi }));
}

// ---- banding: satu baris = satu butir
const barisKolom = (k) => k.butir.map((b) => (b.j && b.d ? `${b.j}: ${b.d}` : b.j || b.d || '')).join('\n'); function segarKolom() { $$('.kolom-teks', badan).forEach((e, i) => { if (document.activeElement !== e && s0().kolom?.[i]) { e.value = barisKolom(s0().kolom[i]); e._tumbuh(); } }); }
function kolom(s) {
  return [h('div.kelompok', s.kolom.map((k, i) => { const e = tumbuh(h('textarea.in.kolom-teks', { rows: 3, 'aria-label': `${t('kolom')} ${i + 1}`, spellcheck: 'false', data: { jalur: `kolom.${i}.butir` } })); e.value = barisKolom(k); e.addEventListener('input', () => ubah((d, q) => { const L = e.value.split('\n').map((x) => x.trim()).filter(Boolean); q.kolom[i].butir = (L.length ? L : ['']).map((x) => { const b = /:\s/.test(x) ? uraiButir(x) : { j: '', d: x }; return b.j && b.d ? { j: b.j, d: b.d } : { j: '', d: x }; }); }, { gabung: 'kolom' + i, dari: 'panel' })); return h('div.butir', { data: { k: kunci(k) } }, h('div.butir-atas', isian(`kolom.${i}.j`, { kelas: 'tebal', ph: t('judul') }), s.kolom.length > 2 && h('button.tb-ikon.hapus', { type: 'button', 'aria-label': t('hapusKolom'), onclick: () => susunan((d, q) => { q.kolom.splice(i, 1); }) }, ik('x'))), e); }), s.kolom.length < 3 && h('button.tb.lembut.lebar', { type: 'button', onclick: () => susunan((d, q) => { q.kolom.push({ j: t('kolom') + ' ' + (q.kolom.length + 1), butir: [{ j: '', d: bahasa === 'id' ? 'Tulis di sini' : 'Write here' }] }); }) }, ik('plus'), t('tambahKolom')))];
}

// ---- grafik dan tabel: kisi seperti lembar kerja
const angkaTulis = (n) => (S.deck.bahasa === 'en' ? String(n) : String(n).replace('.', ',')); const JENIS = [['kolom', 'chart-bar'], ['batang', 'chart-bar-horizontal'], ['tumpuk', 'stack'], ['garis', 'chart-line'], ['area', 'chart-line-up'], ['donat', 'chart-donut'], ['pai', 'chart-pie-slice']];
// ikon: chart-bar chart-bar-horizontal stack chart-line chart-line-up chart-donut chart-pie-slice
function sel(nilai, atur, o = {}) { const e = h('input.in', { type: 'text', kelas: o.kelas || '', 'aria-label': o.label || '', inputmode: o.angka ? 'decimal' : 'text', autocomplete: 'off', data: o.jalur ? { jalur: o.jalur } : {} }); e.value = nilai; e.addEventListener('input', () => { const v = o.angka ? bacaAngka(e.value) : e.value; if (v == null) return; ubah((d, q) => atur(q, v), { gabung: o.gabung, dari: 'panel' }); }); if (o.angka) e.addEventListener('focus', () => e.select()); e.addEventListener('keydown', (k) => { if (!['Enter', 'ArrowDown', 'ArrowUp'].includes(k.key)) return; k.preventDefault(); const td = e.closest('td,th'), tr = td.parentNode, n = [...tr.children].indexOf(td), L = $$('tr', tr.closest('table')), z = L[L.indexOf(tr) + (k.key === 'ArrowUp' ? -1 : 1)]; z?.children[n]?.querySelector('input')?.focus(); }); return e; }
function grafik(s) {
  const g = s.grafik, bulat = ['donat', 'pai'].includes(g.jenis), tb = h('table'); tb.append(h('tr', h('th'), g.seri.map((q, c) => h('th', h('div', { gaya: { display: 'flex', gap: '4px' } }, sel(q.nama, (x, v) => { x.grafik.seri[c].nama = v; }, { kelas: 'kep', gabung: 'gs' + c, label: t('kolom'), jalur: `grafik.seri.${c}.nama` }), g.seri.length > 1 && h('button.tb-ikon', { type: 'button', 'aria-label': t('hapusKolom'), onclick: () => susunan((d, x) => { x.grafik.seri.splice(c, 1); }) }, ik('x'))))), h('th')));
  g.kategori.forEach((k, r) => tb.append(h('tr', h('td', sel(k, (x, v) => { x.grafik.kategori[r] = v; }, { kelas: 'kep', gabung: 'gk' + r, label: t('kategori') })), g.seri.map((q, c) => h('td', sel(angkaTulis(q.nilai[r] ?? 0), (x, v) => { x.grafik.seri[c].nilai[r] = v; }, { kelas: 'ang', angka: 1, gabung: `gn${c}.${r}`, label: `${q.nama} ${k}` }))), h('td', g.kategori.length > 2 && h('button.tb-ikon', { type: 'button', 'aria-label': t('hapusBaris'), onclick: () => susunan((d, x) => { x.grafik.kategori.splice(r, 1); x.grafik.seri.forEach((z) => z.nilai.splice(r, 1)); }) }, ik('x'))))));
  return [h('div.kelompok', h('span.lab', t('jenisGrafik')), h('div.chip-deret', JENIS.map(([k, n]) => h('button.chip', { type: 'button', 'aria-pressed': String(g.jenis === k), onclick: () => susunan((d, x) => { x.grafik.jenis = k; }, { apa: 'bentuk' }) }, ik(n), t('g_' + k))))), h('div.kelompok', h('span.lab', t('data')), h('div.tabel-data', tb), h('div.baris-dua', h('button.tb.lembut.kecil', { type: 'button', onclick: () => susunan((d, x) => { x.grafik.kategori.push(`${t('kategori')} ${x.grafik.kategori.length + 1}`); x.grafik.seri.forEach((z) => z.nilai.push(z.nilai.at(-1) ?? 10)); }) }, ik('plus'), t('tambahBaris')), !bulat && g.seri.length < 4 && h('button.tb.lembut.kecil', { type: 'button', onclick: () => susunan((d, x) => { x.grafik.seri.push({ nama: `${t('kolom')} ${x.grafik.seri.length + 1}`, nilai: x.grafik.kategori.map((_, i) => Math.round((x.grafik.seri[0].nilai[i] || 10) * .7)) }); if (x.grafik.jenis === 'pai' || x.grafik.jenis === 'donat') x.grafik.jenis = 'kolom'; }) }, ik('plus'), t('tambahKolom')), h('button.chip', { type: 'button', 'aria-pressed': String(g.satuan === '%'), onclick: (e) => { ubah((d, x) => { x.grafik.satuan = x.grafik.satuan === '%' ? '' : '%'; }, { dari: 'panel' }); e.currentTarget.setAttribute('aria-pressed', String(s0().grafik.satuan === '%')); } }, t('satuan')))), h('div.kelompok', bidang(t('sorotan'), 'sorotJ', { kelas: 'tebal' }), isian('sorot', { ph: t('sorotanK'), label: t('sorotanK') }))];
}
function tabel(s) {
  const T = s.tabel, tb = h('table'); tb.append(h('tr', T.kepala.map((k, c) => h('th', h('div', { gaya: { display: 'flex', gap: '4px' } }, sel(k, (x, v) => { x.tabel.kepala[c] = v; }, { kelas: 'kep', gabung: 'tk' + c, label: t('kolom'), jalur: `tabel.kepala.${c}` }), T.kepala.length > 2 && h('button.tb-ikon', { type: 'button', 'aria-label': t('hapusKolom'), onclick: () => susunan((d, x) => { x.tabel.kepala.splice(c, 1); x.tabel.baris.forEach((r) => r.splice(c, 1)); }) }, ik('x'))))), h('th')));
  T.baris.forEach((r, i) => tb.append(h('tr', T.kepala.map((_, c) => h('td', sel(r[c] ?? '', (x, v) => { x.tabel.baris[i][c] = v; }, { gabung: `tb${i}.${c}`, label: `${T.kepala[c]} ${i + 1}`, jalur: `tabel.baris.${i}.${c}` }))), h('td', T.baris.length > 1 && h('button.tb-ikon', { type: 'button', 'aria-label': t('hapusBaris'), onclick: () => susunan((d, x) => { x.tabel.baris.splice(i, 1); }) }, ik('x'))))));
  return h('div.kelompok', h('span.lab', t('data')), h('div.tabel-data', tb), h('div.baris-dua', h('button.tb.lembut.kecil', { type: 'button', onclick: () => susunan((d, x) => { x.tabel.baris.push(x.tabel.kepala.map(() => '')); }) }, ik('plus'), t('tambahBaris')), T.kepala.length < 6 && h('button.tb.lembut.kecil', { type: 'button', onclick: () => susunan((d, x) => { x.tabel.kepala.push(`${t('kolom')} ${x.tabel.kepala.length + 1}`); x.tabel.baris.forEach((r) => r.push('')); }) }, ik('plus'), t('tambahKolom'))));
}

// ---- gambar
export async function pasangGambarDari(f) { try { const g = await terimaGambar({ id: 'g' + idBaru(), bytes: new Uint8Array(await f.arrayBuffer()), mime: f.type || 'image/png', nama: f.name || 'gambar' }); ubah((d, q) => { if (q.tipe !== 'poin' && q.tipe !== 'teks') d.slides[S.i] = ubahTipe(q, q.teks ? 'teks' : 'poin', d.bahasa); d.slides[S.i].gambar = g.id; }, { apa: 'bentuk', dari: 'susun' }); pulau(t('sGambar'), { ikon: 'image' }); } catch { pesan(t('galatGambar')); } }
const pilihBerkas = (accept) => new Promise((ok) => { const i = h('input', { type: 'file', accept, gaya: { display: 'none' } }); i.addEventListener('change', () => { ok(i.files[0]); i.remove(); }); document.body.append(i); i.click(); }); export { pilihBerkas };
function gambarSlide(s) {
  const g = s.gambar && sumber.gambar(s.gambar), ambil = async () => { const f = await pilihBerkas('image/*'); if (f) pasangGambarDari(f); }; return h('div.kelompok', h('span.lab', t('gambar')), g && h('div.gambar-kotak', h('img', { src: g.url, alt: '' })), h('div.baris-dua', h('button.tb.lembut', { type: 'button', onclick: ambil }, ik('image'), g ? t('gantiGambar') : t('tambahGambar')), s.gambar && h('button.tb.lembut', { type: 'button', onclick: () => ubah((d, q) => { delete q.gambar; delete q.gambarLama; }, { apa: 'bentuk', dari: 'susun' }) }, ik('trash'), t('hapus'))));
}
void [pilih, luncur, isiIkon, rapikanDeck];
