// Ruang kerja: slide besar, pita slide di bawahnya, dan satu panel dengan tiga tab.
import { h, ik, $, $$, gerak, penanda, bisaDiurutkan, ganti, jeda, tenang, KURVA } from './alat.js';
import { t } from './kata.js';
import { S, pada, ubah, pilih, urungkan, ulangi, simpanSekarang, judulDeck, siar } from './keadaan.js';
import { Pemutar } from '../putar/pemutar.js';
import { lapisSlide } from '../putar/panggung.js';
import { lukisSlide } from '../inti/kanvas.js';
import { cssWarna } from '../inti/warna.js';
import { cariGaya } from '../gaya/indeks.js';
import { idBaru, pecah, bisaDipecah } from '../susun/ubah.js';
import { variasiTersedia } from '../susun/tata.js';
import { transisiSlide } from '../gerak/rencana.js';
import { sumber, muatIkon, muatGerak, siapkanGambar } from './sumber.js';
import { lukisNanti } from './bagan.js';
import { panelIsi, lepasIsi, segarIsi, segarPilih, fokusIsian } from './isi.js';
import { panelGaya, lepasRupa, segarGaya } from './rupa.js';
import { panelGerak, lepasGerak, segarGerak } from './laku.js';
import { Sunting } from './sunting.js';
import { pulau } from './pulau.js';
const TAB = [['isi', 'tabIsi', 'pencil-simple'], ['gaya', 'tabGaya', 'palette'], ['gerak', 'tabGerak', 'sparkle']];
// ikon: pencil-simple palette sparkle cursor-text
export function buatStudio({ pulang, tayangkan, unduh, tombolTema }) {
  const bingkai = h('div.bingkai'), wadah = h('div'), area = h('div.area', bingkai); bingkai.append(wadah); const pem = new Pemutar(wadah, { sumber, saatSelesai: () => tombolPutar() }), hitung = h('span.hitung'), pita = h('div.pita', { role: 'listbox', 'aria-label': t('slide') }), cincin = penanda(pita), panel = h('div.panel-isi', { id: 'panel-isi', role: 'tabpanel' });
  const tombol = (n, k, f, x = '') => h('button.tb-ikon', { type: 'button', kelas: x, 'aria-label': t(k), title: t(k), onclick: f }, ik(n)), bU = tombol('arrow-u-up-left', 'urungkan', urungkan), bR = tombol('arrow-u-up-right', 'ulangi', ulangi), bL = tombol('caret-left', 'sebelum', () => pilih(S.i - 1), 'sembunyi-hp'), bN = tombol('caret-right', 'sesudah', () => pilih(S.i + 1), 'sembunyi-hp'), bP = h('button.tb.lembut.putar', { type: 'button', 'aria-label': t('putar'), onclick: () => putar() }, ik('play'), h('span', t('putar'))), bA = tombol('shuffle', 'acak', acak), bG = tombol('copy', 'gandakan', gandakan), bH = tombol('trash', 'hapusSlide', hapus), judul = h('span.judul-deck'), bUnduh = h('button.tb.biru.unduhkan', { type: 'button', 'aria-label': t('unduh'), onclick: () => unduh(bUnduh) }, ik('download-simple'), h('span', t('unduh')));
  const tab = h('div.tab', { role: 'tablist' }, TAB.map(([k, n, i]) => h('button', { type: 'button', role: 'tab', data: { k }, 'aria-controls': 'panel-isi', onclick: () => bukaTab(k) }, ik(i), t(n)))), cTab = penanda(tab);
  const el = h('div.studio', h('header.atas', h('button.tb-ikon', { type: 'button', 'aria-label': t('beranda'), title: t('beranda'), onclick: pulang }, ik('house')), judul, h('span.celah'), bU, bR, h('span.tema-studio', tombolTema()), h('button.tb.lembut.tayangkan', { type: 'button', 'aria-label': t('tayang'), onclick: () => tayangkan(S.i) }, ik('presentation'), h('span', t('tayang'))), bUnduh), h('section.utama-kolom', { 'aria-label': 'Slide' }, area, h('div.kendali', hitung, h('div.tengah', bL, bP, bN), h('div.kanan', bA, bG, bH)), pita), h('aside.panel', tab, panel));
  const sunting = new Sunting({ pem, bingkai, alih: (j) => { bukaTab('isi'); setTimeout(() => fokusIsian(j), 60); } });

  // ---- ukuran panggung: sebesar mungkin di ruang yang ada
  const ukur = () => { const k = pem.B?.kanvas; if (!k || !el.isConnected) return; const kecil = innerWidth <= 1020, W = (kecil ? el.querySelector('.utama-kolom').clientWidth - 24 : area.clientWidth), H = kecil ? innerHeight * (document.documentElement.classList.contains('mengetik') ? .26 : k.w >= k.h * 1.1 ? .46 : .5) : area.clientHeight - 6, w = Math.max(80, Math.min(W, H * k.w / k.h)); bingkai.style.width = Math.round(w) + 'px'; bingkai.style.height = Math.round(w * k.h / k.w) + 'px'; }; new ResizeObserver(ukur).observe(area); addEventListener('resize', ukur);

  // geser slide besar ke kiri atau kanan (layar sentuh)
  let gx = null; bingkai.addEventListener('pointerdown', (e) => { gx = e.pointerType === 'mouse' ? null : [e.clientX, e.clientY]; }); bingkai.addEventListener('pointerup', (e) => { if (!gx) return; const dx = e.clientX - gx[0], dy = e.clientY - gx[1]; gx = null; if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.5) pilih(S.i + (dx < 0 ? 1 : -1)); }); bingkai.addEventListener('pointercancel', () => { gx = null; });
  // ---- panggung
  const latar = () => { const a = pem.adegan(S.i), c = a.isiLatar; wadah.style.background = cssWarna(typeof c === 'string' ? c : (c.g || c.r)[0][1], a.kit.pal); };
  function ganti1(cara, arah = 0) { const lama = pem.lapis; pem.henti(); const a = pem.adegan(S.i); if (!lama || !lama.isConnected || cara === 'langsung' || tenang()) { pem.tampil(S.i); latar(); return; } if (cara === 'morf') { const b = lapisSlide(a, pem.K(a), S.i); pem.lapis = b; pem.i = S.i; pem.ke = Infinity; pem.morf(lama, b, new Set(), 460).then(() => latar()); return; } pem.tampil(S.i); const b = pem.lapis; pem.el.prepend(lama); gerak(b, { opacity: [0, 1], transform: [`translateX(${arah * 5}%)`, 'none'] }, { ms: 380, ease: 'out' }).finished.then(() => { lama.remove(); latar(); }, () => lama.remove()); }
  async function pasang() { pem.pasang(S.deck); ukur(); }
  function segar(o = {}) { sunting.tandai(null); if (o.cara !== 'tulis') sunting.selesai(); pasang(); ganti1(o.cara === 'tulis' ? 'langsung' : o.cara || 'langsung', o.arah); tombolPutar(); penuh(); }
  const tombolPutar = () => { hitung.replaceChildren(h('b', S.i + 1), ` / ${S.deck.slides.length}`); bL.disabled = S.i === 0; bN.disabled = S.i >= S.deck.slides.length - 1; bU.disabled = !S.undo.length; bR.disabled = !S.redo.length; bH.disabled = S.deck.slides.length < 2; const s = S.deck.slides[S.i], a = pem.adegan(S.i); bA.disabled = !!s.gambar || variasiTersedia(a.kit, s).length < 2; judul.textContent = judulDeck() || t('tanpaJudul'); document.title = (judulDeck() || t('tanpaJudul')) + ' · PowerPoint Master'; };
  let ePenuh = null; function penuh() { const s = S.deck.slides[S.i], p = !pem.adegan(S.i).muat && bisaDipecah(s); if (p && !ePenuh) { ePenuh = h('div.penuh', { role: 'status' }, ik('warning'), t('penuh'), h('button.tb.kecil.utama', { type: 'button', onclick: bagi }, t('bagiDua'))); bingkai.append(ePenuh); gerak(ePenuh, { opacity: [0, 1], transform: ['translate(-50%,16px) scale(.94)', 'translate(-50%,0)'] }, { pegas: 'pop' }); } else if (!p && ePenuh) { const e = ePenuh; ePenuh = null; gerak(e, { opacity: [1, 0] }, { ms: 140, isi: 'forwards' }).finished.finally(() => e.remove()); } }
  async function putar(o = {}) { sunting.selesai(); await muatGerak(); const dari = o.dari === undefined ? (S.i > 0 ? S.i - 1 : null) : o.dari; await pem.putar(S.i, { dari, otomatis: true, ...o }); latar(); }
  const main = { putarTransisi: () => putar({ isi: false, dari: S.i > 0 ? S.i - 1 : S.deck.slides.length > 1 ? 1 : null }), putarIsi: () => putar({ transisi: false }), putarSemua: () => putar(), semua: () => pulau(t('sSemua'), { ikon: 'checks', nada: 'ok' }) };

  // ---- pita slide
  const mini = new Map(), rasio = () => pem.B.kanvas.w / pem.B.kanvas.h; const lukisMini = (s, depan) => { const m = mini.get(s.id); if (!m) return; lukisNanti('mini-' + s.id, () => { const i = S.deck.slides.findIndex((x) => x.id === s.id); if (i < 0 || !m.c.isConnected) return; const a = pem.adegan(i), H = m.e.clientHeight || 100; lukisSlide(a, pem.K(a), { lebar: Math.round(H * rasio() * Math.min(2, devicePixelRatio || 1)), i, kanvas: m.c }); }, depan); };
  function susunPita(o = {}) {
    const ada = new Set(S.deck.slides.map((s) => s.id)); for (const [id, m] of mini) if (!ada.has(id)) { m.e.remove(); mini.delete(id); } let akhir = null; S.deck.slides.forEach((s, i) => { let m = mini.get(s.id); if (!m) { const c = h('canvas'), n = h('i'), e = h('button.mini', { type: 'button', role: 'option', data: { id: s.id }, onclick: () => { const k = S.deck.slides.findIndex((x) => x.id === s.id); if (k === S.i) putar(); else pilih(k); } }, c, n); m = { e, c, n }; mini.set(s.id, m); if (!o.awal) gerak(e, { opacity: [0, 1], transform: ['scale(.7)', 'none'] }, { pegas: 'pop' }); } m.n.textContent = i + 1; m.e.style.aspectRatio = String(rasio()); m.e.setAttribute('aria-label', `${t('slide')} ${i + 1}`); if ((akhir ? akhir.nextElementSibling : $('.mini', pita)) !== m.e) { if (akhir) akhir.after(m.e); else pita.prepend(m.e); } akhir = m.e; }); if (!bT.isConnected || pita.lastElementChild !== bT) pita.append(bT); tandaiPita(o.awal);
  }
  const bT = h('button.mini-tambah', { type: 'button', 'aria-label': t('tambah'), title: t('tambah'), onclick: tambah }, ik('plus')); function tandaiPita(langsung) { const m = mini.get(S.deck.slides[S.i]?.id); if (!m) return; for (const [, x] of mini) x.e.setAttribute('aria-selected', String(x === m)); cincin.ke(m.e, langsung); const a = m.e.offsetLeft - (pita.clientWidth - m.e.offsetWidth) / 2; pita.scrollTo({ left: a, behavior: langsung || tenang() ? 'auto' : 'smooth' }); }
  const lukisSemua = () => { const L = S.deck.slides, i = S.i; [...L].map((s, n) => [Math.abs(n - i), s]).sort((a, b) => a[0] - b[0]).forEach(([, s]) => lukisMini(s)); }; new ResizeObserver(() => tandaiPita(true)).observe(pita);
  bisaDiurutkan(pita, { butir: '.mini', sumbu: () => 'x', pindah: (a, z) => { const id = S.deck.slides[S.i].id; ubah((d) => { d.slides.splice(z, 0, d.slides.splice(a, 1)[0]); S.i = d.slides.findIndex((s) => s.id === id); }, { apa: 'susun', diam: true }); } });

  // ---- perbuatan pada slide
  function tambah() { ubah((d) => { const s = { id: idBaru(), tipe: 'poin', judul: '', butir: [{ j: '', d: '', ikon: 'star' }, { j: '', d: '', ikon: 'heart' }, { j: '', d: '', ikon: 'lightbulb' }] }; const z = d.slides[S.i]?.tipe === 'penutup' ? S.i : S.i + 1; d.slides.splice(z, 0, s); S.i = z; }, { apa: 'susun' }); bukaTab('isi'); setTimeout(() => $('[data-jalur="judul"]', panel)?.focus({ preventScroll: true }), 80); }
  function gandakan() { ubah((d) => { d.slides.splice(S.i + 1, 0, { ...structuredClone(d.slides[S.i]), id: idBaru() }); S.i++; }, { apa: 'susun' }); }
  function hapus() { if (S.deck.slides.length < 2) return; ubah((d) => { d.slides.splice(S.i, 1); }, { apa: 'susun' }); pulau(t('sDihapus'), { ikon: 'trash' }); }
  function acak() { const s = S.deck.slides[S.i], a = pem.adegan(S.i), n = variasiTersedia(a.kit, s).length, kini = ((s.varian ?? a.kit.urutIsi) % n + n) % n; ubah((d, q) => { q.varian = (kini + 1) % n; }, { apa: 'bentuk', dari: 'acak' }); }
  function bagi() { ubah((d) => { const p = pecah(d.slides[S.i]); if (p) d.slides.splice(S.i, 1, ...p); }, { apa: 'susun' }); }

  // ---- tab
  const PANEL = { isi: [panelIsi, lepasIsi], gaya: [panelGaya, lepasRupa], gerak: [() => panelGerak(main), lepasGerak] }; let kini = null; const gulir = {};
  async function bukaTab(k, langsung) { if (kini === k) return; if (k === 'gerak') await muatGerak(); const hp = innerWidth <= 1020, G = hp ? document.scrollingElement : panel, dari = TAB.findIndex((x) => x[0] === kini), ke = TAB.findIndex((x) => x[0] === k); if (kini) { gulir[kini] = G.scrollTop; PANEL[kini][1](); } kini = S.tab = k; $$('button', tab).forEach((b) => b.setAttribute('aria-selected', String(b.dataset.k === k))); cTab.ke($(`[data-k=${k}]`, tab), langsung); const isi = PANEL[k][0](); await ganti(panel, isi, { langsung, x: langsung ? 0 : (ke - dari) * 14, anak: (e) => e.firstElementChild.children }); if (!hp) panel.scrollTop = gulir[k] || 0; if (k === 'gaya') segarGaya({ awal: 1 }); if (k === 'gerak') segarGerak(); }
  new ResizeObserver(() => cTab.ke($(`[aria-selected=true]`, tab), true)).observe(tab);

  // ---- perubahan
  const lepas = [pada('ubah', async (o) => {
    if (S.layar !== 'studio') return; const gaya = o.apa === 'gaya' || o.apa === 'kanvas' || o.apa === 'semua'; if (gaya) { const g = cariGaya(S.deck.gaya); await Promise.all([muatIkon(g.ikonGaya), pem.pasang(S.deck)]); if (S.layar !== 'studio') return; } if (o.pulih) await siapkanGambar(S.deck);
    segar({ cara: o.apa === 'kanvas' || o.pulih && o.apa !== 'semua' ? 'langsung' : gaya || o.apa === 'bentuk' ? 'morf' : o.apa === 'susun' && o.dari !== 'naskah' ? 'geser' : o.dari === 'slide' ? 'tulis' : 'langsung', arah: 1 }); susunPita(); const s = S.deck.slides[S.i]; if (gaya || o.apa === 'susun' || o.apa === 'kanvas') lukisSemua(); else if (o.apa !== 'gerak') { lukisMini(s, true); if (['bab', 'sampul'].includes(s.tipe)) { clearTimeout(segar.w); segar.w = setTimeout(lukisSemua, 700); } }
    if (kini === 'isi') segarIsi(o); if (kini === 'gaya') segarGaya(o); if (kini === 'gerak' && o.apa !== 'gerak') segarGerak({ slide: 1 });
  }), pada('pilih', ({ i, dari }) => { if (S.layar !== 'studio') return; const arah = i > dari ? 1 : -1; segar({ cara: 'geser', arah }); tandaiPita(); if (kini === 'isi') segarPilih(arah); if (kini === 'gerak') segarGerak({ slide: 1 }); })];
  const tombolKunci = (e) => { if (S.layar !== 'studio' || document.querySelector('dialog[open],.tayang')) return; const k = e.key.toLowerCase(), isian = e.target.closest?.('input,textarea,[contenteditable]'), c = e.ctrlKey || e.metaKey; if (c && k === 'z') { e.preventDefault(); e.target.blur?.(); e.shiftKey ? ulangi() : urungkan(); } else if (c && k === 'y') { e.preventDefault(); e.target.blur?.(); ulangi(); } else if (c && k === 's') { e.preventDefault(); simpanSekarang(); pulau(t('sTersimpan'), { ikon: 'check', nada: 'ok' }); } else if (k === 'f5') { e.preventDefault(); tayangkan(S.i); } else if (!isian && !c && !e.altKey) { if (['arrowright', 'arrowdown', 'pagedown'].includes(k) && !e.target.closest?.('.panel')) { e.preventDefault(); pilih(S.i + 1); } else if (['arrowleft', 'arrowup', 'pageup'].includes(k) && !e.target.closest?.('.panel')) { e.preventDefault(); pilih(S.i - 1); } else if ((k === 'delete' || k === 'backspace') && e.target.closest?.('.mini')) { e.preventDefault(); hapus(); } } }; addEventListener('keydown', tombolKunci);
  // HP: saat mengetik, slide mengecil supaya kolom isian tetap terlihat
  const ketik = (e) => { if (innerWidth > 1020) return; const m = e.type === 'focusin' && e.target.matches?.('.panel .in,.lembar .in') && e.target.closest('.panel'); clearTimeout(ketik.w); ketik.w = setTimeout(() => { document.documentElement.classList.toggle('mengetik', !!m); ukur(); if (m) setTimeout(() => e.target.scrollIntoView({ block: 'center', behavior: 'smooth' }), 260); }, m ? 0 : 120); }; el.addEventListener('focusin', ketik); el.addEventListener('focusout', ketik);
  return {
    el, pem, bingkai,
    async mulai() { const g = cariGaya(S.deck.gaya); await Promise.all([muatIkon(g.ikonGaya), pem.pasang(S.deck), siapkanGambar(S.deck)]); pem.tampil(S.i); latar(); muatGerak().catch(() => 0); muatIkon('bold').then(() => { if (kini === 'isi') segarIsi({}); }); },
    siap() { S.mini = () => { try { const x = pem.adegan(0); return lukisSlide(x, pem.K(x), { lebar: 440 }).toDataURL('image/jpeg', .82); } catch { return ''; } }; ukur(); mini.forEach((m) => m.e.remove()); mini.clear(); susunPita({ awal: 1 }); lukisSemua(); kini = null; bukaTab(S.tab || 'isi', true); tombolPutar(); penuh(); tandaiPita(true); },
    petunjuk() { sunting.tunjuk(); pulau(t('ketukTeks'), { ikon: 'cursor-text', lama: 3200 }); }, putar, sesudahTayang(i) { if (i !== S.i) pilih(i); }, tutup() { sunting.selesai(); pem.henti(); if (kini) PANEL[kini][1](); kini = null; document.documentElement.classList.remove('mengetik'); }, hancur() { lepas.forEach((f) => f()); removeEventListener('keydown', tombolKunci); removeEventListener('resize', ukur); },
  };
}
void [jeda, KURVA, siar, transisiSlide];
