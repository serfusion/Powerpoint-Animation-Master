// PowerPoint Master: pintu masuk aplikasi. Semua pekerjaan terjadi di peramban; tidak ada berkas yang dikirim ke server.
import './gaya.css';
import { CSS_PANGGUNG } from '../putar/pemutar.js';
import { h, ik, pasangPegas, morfLayar, gerak, tenang, jeda } from './alat.js';
import { t, bahasa, aturBahasa } from './kata.js';
import { S, buka, simpanSekarang, pada } from './keadaan.js';
import { ingat, daftarProyek, ambilProyek } from './simpan.js';
import { pasangPulau, pulau, maju, tutup as tutupPulau } from './pulau.js';
import { pesan } from './lembar.js';
import { buatAwal } from './awal.js';
import { buatStudio } from './studio.js';
import { bukaUnduh } from './unduh.js';
import { tayang, sedangTayang, tutupTayang } from './tayang.js';
import { muatPdf, terimaGambar } from './sumber.js';
import { pasangGambarDari, pilihBerkas } from './isi.js';
import { CONTOH } from '../contoh.js';
import { dariNaskah, susunBlok } from '../baca/naskah.js';
import { bacaBerkas } from '../baca/berkas.js';
import { rapikanDeck } from '../susun/ubah.js';
import { cariGaya } from '../gaya/indeks.js';
const akar = document.documentElement, app = document.getElementById('app'); document.head.append(h('style', CSS_PANGGUNG)); pasangPegas(); pasangPulau();
// ---- bahasa dan tema (sama dengan portofolio)
const bhs = ingat.ambil('bahasa'); aturBahasa(bhs ? (bhs === 'id' ? 'id' : 'en') : /^(id|ms|jv|su)/.test(navigator.language) ? 'id' : 'en'); akar.lang = bahasa;
const gelap = () => akar.dataset.theme === 'dark', warnaMeta = () => document.querySelector('meta[name=theme-color]')?.setAttribute('content', gelap() ? '#0B0B0D' : '#F6F6F7'); warnaMeta();
function tombolTema() { const b = h('button.tb-ikon', { type: 'button', 'aria-label': t('tema'), title: t('tema') }), isi = () => b.replaceChildren(gelap() ? ik('sun') : ik('moon')); isi(); b.addEventListener('click', async () => { const pasang = () => { akar.dataset.theme = gelap() ? 'light' : 'dark'; ingat.simpan('tema', akar.dataset.theme); warnaMeta(); isi(); }; if (!document.startViewTransition || tenang()) { pasang(); return; } const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)); akar.classList.add('sapu'); const v = document.startViewTransition(pasang); v.ready.then(() => akar.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`] }, { duration: 560, easing: 'cubic-bezier(.2,.8,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => 0); v.finished.finally(() => akar.classList.remove('sapu')); }); return b; }
function tombolBahasa() { const b = h('button.tb-ikon.teks', { type: 'button', 'aria-label': t('bahasa'), title: t('bahasa'), onclick: () => { aturBahasa(bahasa === 'id' ? 'en' : 'id'); akar.lang = bahasa; ingat.simpan('bahasa', bahasa); contohDeck = {}; keAwal(); } }, bahasa === 'id' ? 'EN' : 'ID'); return b; }
// ---- contoh
let contohDeck = {}; const contoh = () => (contohDeck[bahasa] ||= Object.assign(dariNaskah(CONTOH[bahasa]), DASAR())); const DASAR = () => ({ gaya: 'soft-rounded', palet: 0, kanvas: '169', besar: 1, gerak: { paket: 'serasi', mulai: 'otomatis', tempo: 'pas' } });
// ---- perpindahan layar: wadah yang sama berubah bentuk
let awal = null, studio = null; const nm = (e, n) => { if (e) e.style.viewTransitionName = n; };
function keAwal(o = {}) { awal?.lepas(); awal = buatAwal({ contoh, tombolTema, tombolBahasa, pilihBerkas: () => pilihBerkas('.docx,.pptx,.xlsx,.pdf,.csv,.tsv,.txt,.md,.html,.htm,.docm,.pptm,.xlsm'), berkas: dariBerkas, teks: dariTeks, bukaContoh: (g, e) => masuk({ ...structuredClone(contoh()), gaya: g }, { asal: e, contoh: 1 }), bukaProyek: (p, e) => masuk(p.deck, { asal: e, id: p.id }) }); S.layar = 'awal'; document.title = t('judulHal'); app.replaceChildren(awal.el); if (!o.diam) scrollTo(0, 0); awal.mulai(); }
let pindah = false; // satu perpindahan layar pada satu waktu (ketukan ganda diabaikan)
async function masuk(deck, o = {}) { if (pindah) return; pindah = true; let siap = false; try { siap = await bukaStudio(deck, o); } finally { pindah = false; } if (!siap || S.layar !== 'studio' || S.deck !== deck) return; if (!/^#(slide|tayang)$/.test(location.hash)) { pulang('riwayat'); return; } if (o.id) return; pulau(t('sSiap', { n: deck.slides.length }), { ikon: 'check', nada: 'ok' }); const st = studio; await st.putar({ dari: null }); if (!ingat.ambil('ppm-petunjuk')) setTimeout(() => { if (studio !== st || S.layar !== 'studio' || sedangTayang() || S.undo.length || document.querySelector('dialog[open]')) return; ingat.simpan('ppm-petunjuk', '1'); st.petunjuk(); }, 1600); }
function mulaiTayang(i) { studio.pem.henti(); studio.pem.tampil(S.i); history.pushState({ ppm: 'tayang' }, '', '#tayang'); tayang(i, (n) => { if (location.hash === '#tayang') history.back(); studio.sesudahTayang(n); }); }
async function bukaStudio(deck, o) {
  Object.assign(deck, { ...DASAR(), ...deck }); if (!o.id) deck.gaya = cariGaya(o.gaya || deck.gaya).id; buka(deck, o.id); S.tab = 'isi'; studio?.hancur(); studio = buatStudio({ pulang, tombolTema, tayangkan: mulaiTayang, unduh: bukaUnduh });
  const lambat = setTimeout(() => pulau(t('sMenyusun'), { putar: 1, lama: 0 }), 260); try { await studio.mulai(); } catch (e) { console.error(e); tutupPulau(); pesan(t('galatMuat'), { aksi: () => masuk(deck, o), label: t('coba') }); return false; } finally { clearTimeout(lambat); }
  if (location.hash !== '#slide') history[o.ganti ? 'replaceState' : 'pushState']({ ppm: 'studio' }, '', '#slide'); if (o.id) tutupPulau();
  const asal = o.asal?.isConnected ? o.asal : null; nm(awal?.kartu, ''); nm(asal, 'wadah'); await morfLayar(() => { nm(asal, ''); awal?.lepas(); awal = null; S.layar = 'studio'; app.replaceChildren(studio.el); scrollTo(0, 0); studio.siap(); pindah = false; }); return true;
}
async function pulang(o = {}) { if (S.layar !== 'studio' || pindah) return; pindah = true; try { if (o !== 'riwayat' && location.hash === '#slide') history.back(); await simpanSekarang(); studio.tutup(); await morfLayar(() => { keAwal(); nm(awal.kartu, 'wadah'); pindah = false; }); nm(awal?.kartu, ''); } finally { pindah = false; } }
addEventListener('popstate', () => { if (sedangTayang() && location.hash !== '#tayang') { tutupTayang(); return; } if (S.layar === 'studio' && !['#slide', '#tayang'].includes(location.hash)) pulang('riwayat'); else if (S.layar === 'awal' && location.hash === '#slide' && S.deck) ambilProyek(S.id).then((p) => p && masuk(p.deck, { id: p.id, ganti: 1 })); });
// ---- bahan
const gayaAkhir = () => ingat.ambil('ppm-gaya') || 'soft-rounded'; pada('ubah', (o) => { if (o.apa === 'gaya') ingat.simpan('ppm-gaya', S.deck.gaya); });
async function dariTeks(r, gaya, asal) { let d; try { d = r.blok ? susunBlok(r.blok, { judul: r.judul || '' }) : dariNaskah(r.teks); if (!d.slides.length) throw new Error('kosong'); Object.assign(d, DASAR(), { gaya: gaya || gayaAkhir() }); rapikanDeck(d); } catch (e) { console.error(e); pesan(t('galatTeks')); return; } awal?.kosongkan(); await masuk(d, { asal }); }
async function dariBerkas(f, asal) {
  if (f.size > 8e7) { pesan(t('galatBesar')); return; } pulau(t('sMembaca'), { putar: 1, lama: 0, maju: /pdf$/i.test(f.name) ? 0 : null }); await jeda(60);
  try { const r = await bacaBerkas(f, { muatPdf, lapor: async (x) => { maju(x); } }); const peta = new Map(); for (const g of r.gambar || []) { try { const x = await terimaGambar(g); peta.set(g.id, x.id); } catch { /* format gambar lama dilewati */ } }
    let d; if (r.gambarSaja) { if (!peta.size) throw Object.assign(new Error('gambar'), { kode: 'gambar' }); d = { judul: r.judul, bahasa, slides: [{ tipe: 'sampul', judul: r.judul, sub: '', meta: '' }, { tipe: 'poin', judul: r.judul, gambar: r.gambar[0].id, butir: [{ j: '', d: bahasa === 'id' ? 'Tulis penjelasan gambar di sini' : 'Describe the picture here', ikon: 'image' }] }] }; } else d = r.blok ? susunBlok(r.blok, { judul: r.judul || r.nama, naskah: r.naskah }) : dariNaskah(r.teks, { judul: r.nama }); if (!d.slides.length) throw Object.assign(new Error('kosong'), { kode: 'kosong' }); for (const s of d.slides) if (s.gambar && !peta.has(s.gambar)) delete s.gambar; Object.assign(d, DASAR(), { gaya: gayaAkhir() }); rapikanDeck(d); await masuk(d, { asal: S.layar === 'awal' ? asal : null });
  } catch (e) { tutupPulau(); const k = e.kode; if (!k) console.error(e); pesan(t({ jenis: 'galatJenis', lama: 'galatLama', sandi: 'galatSandi', pindaian: 'galatPindaian', kosong: 'galatKosong', besar: 'galatBesar', gambar: 'galatGambar' }[k] || (e instanceof TypeError && !navigator.onLine ? 'galatMuat' : 'galatRusak')), k === 'pindaian' ? { aksi: () => open('/tools/pdf/', '_blank', 'noopener'), label: t('bukaPdfStory'), lama: 14000 } : {}); }
}
// ---- seret berkas ke mana saja
const jatuh = h('div.jatuh', { 'aria-hidden': 'true' }, h('div', ik('file-arrow-down'), h('span'))); document.body.append(jatuh); let dalam = 0; const berkasnya = (e) => [...(e.dataTransfer?.types || [])].includes('Files');
addEventListener('dragenter', (e) => { if (!berkasnya(e)) return; e.preventDefault(); if (!dalam++) { jatuh.querySelector('span').textContent = t('lepas'); jatuh.classList.add('ada'); } }); addEventListener('dragover', (e) => { if (berkasnya(e)) e.preventDefault(); }); addEventListener('dragleave', (e) => { if (berkasnya(e) && --dalam <= 0) { dalam = 0; jatuh.classList.remove('ada'); } });
addEventListener('drop', (e) => { if (!berkasnya(e)) return; e.preventDefault(); dalam = 0; jatuh.classList.remove('ada'); const f = e.dataTransfer.files[0]; if (!f) return; if (S.layar === 'studio' && /^image\//.test(f.type)) pasangGambarDari(f); else dariBerkas(f, awal?.kartu); });
addEventListener('paste', (e) => { if (S.layar !== 'studio' || e.target.closest?.('input,textarea,[contenteditable]')) return; const f = [...(e.clipboardData?.files || [])].find((x) => /^image\//.test(x.type)); if (f) { e.preventDefault(); pasangGambarDari(f); } });
// ---- mulai
if (location.hash === '#slide' || location.hash === '#tayang') { history.replaceState(null, '', location.pathname); daftarProyek().then(([p]) => { if (p) { keAwal(); masuk(p.deck, { id: p.id }); } else { keAwal(); awal.masuk(); } }); } else { keAwal(); awal.masuk(); }
void gerak; globalThis.PPM = { S, masuk, get studio() { return studio; } };
