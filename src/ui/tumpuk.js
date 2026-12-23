// Tumpukan kartu: contoh slide dalam berbagai gaya. Kartu terdepan menyusun isinya sendiri, lalu dijentik ke belakang.
import { h, gerak, jeda, tenang, KURVA } from './alat.js';
import { lukisNanti } from './bagan.js';
import { lukisSlide } from '../inti/kanvas.js';
import { adegan, bahanDeck } from '../susun/deck.js';
import { cariGaya } from '../gaya/indeks.js';
import { bahanK, siapHuruf } from '../putar/panggung.js';
import { Pemutar } from '../putar/pemutar.js';
import { adaKatalog } from '../gerak/katalog.js';
import { sumber, muatIkon } from './sumber.js';
const N = 4; // kartu yang terlihat
export function buatTumpuk({ deck, urutan, saatGanti, saatPilih }) {
  const wadah = h('div.tumpuk-kartu'), kartu = []; let ke = 0, w = 0, tahan = false, tampak = true, hidup = true, sibuk = false;
  const data = (n) => { const [gaya, i] = urutan[n % urutan.length]; return { gaya, i, D: { ...deck(), gaya, palet: 0 } }; };
  async function isi(k, n) { k.n = n; const { gaya, i, D } = data(n), g = cariGaya(gaya), B = bahanDeck(D); k.pem?.henti(); k.pem = null; k.hidup.hidden = true; try { await Promise.all([siapHuruf(B.F), muatIkon(g.ikonGaya)]); } catch { return; } if (k.n !== n) return; k.siap = new Promise((ok) => lukisNanti('tumpuk' + k.id, () => { const a = adegan(D, i, B); lukisSlide(a, bahanK(a, g, sumber), { lebar: Math.min(1440, Math.round((wadah.clientWidth || 640) * Math.min(2, devicePixelRatio || 1))), i, kanvas: k.c }); if (k.baru) { k.baru = 0; gerak(k.c, { opacity: [0, 1] }, { ms: 320, ease: 'std' }); } ok(); })); await k.siap; }
  for (let i = 0; i < N + 1; i++) { const c = h('canvas'), l = h('div', { hidden: true }), e = h('button.kt', { type: 'button', tabindex: i ? -1 : 0, onclick: () => { const d = data(k.n); saatPilih(d.gaya, e); } }, c, l), k = { id: i, e, c, hidup: l, baru: 1 }; kartu.push(k); wadah.append(e); isi(k, i); }
  const letak = (langsung) => kartu.forEach((k, d) => { const s = k.e.style; if (langsung) s.transition = 'none'; s.transform = `translateY(${-d * 4.3}%) scale(${1 - d * .06})`; s.opacity = d >= N ? 0 : 1; s.zIndex = 20 - d; k.e.tabIndex = d ? -1 : 0; k.e.setAttribute('aria-hidden', String(!!d)); if (langsung) { void k.e.offsetWidth; s.transition = ''; } });
  // Kartu depan memutar animasi masuknya sendiri.
  async function hidupkan(k) { if (!adaKatalog() || tenang() || !tampak) return 0; const { i, D } = data(k.n); await k.siap; if (kartu[0] !== k) return 0; k.pem = new Pemutar(k.hidup, { sumber }); await k.pem.pasang(D); if (kartu[0] !== k) return 0; k.hidup.style.background = 'none'; const p = k.pem.putar(i, { transisi: false, otomatis: true, dari: null }); k.hidup.hidden = false; return p; }
  async function maju() { if (sibuk || !hidup) return; sibuk = true; clearTimeout(w); const a = kartu.shift(), b = kartu[0]; kartu.push(a); ke++; saatGanti(cariGaya(data(b.n).gaya)); const terbang = tenang() ? null : gerak(a.e, { transform: ['translate(0,0)', 'translate(-108%,7%) rotate(-9deg)'], opacity: [1, 1, 0] }, { ms: 500, ease: 'flick', isi: 'forwards' }); a.e.style.zIndex = 30; kartu.forEach((k, d) => { if (k === a) return; const s = k.e.style; s.transform = `translateY(${-d * 4.3}%) scale(${1 - d * .06})`; s.opacity = 1; s.zIndex = 20 - d; k.e.tabIndex = d ? -1 : 0; k.e.setAttribute('aria-hidden', String(!!d)); }); const p = hidupkan(b); try { await terbang?.finished; } catch { /* diam */ } a.pem?.henti(); a.pem = null; a.hidup.hidden = true; a.hidup.replaceChildren(); terbang?.cancel(); letak(true); isi(a, a.n + kartu.length); sibuk = false; await p; jadwal(); }
  function jadwal(ms = 3100) { clearTimeout(w); if (!hidup || tahan || !tampak || tenang() || document.hidden) return; w = setTimeout(maju, ms); }
  const io = new IntersectionObserver(([x]) => { tampak = x.isIntersecting; if (tampak) jadwal(); else clearTimeout(w); }, { threshold: .3 }); io.observe(wadah); const lihat = () => (document.hidden ? clearTimeout(w) : jadwal()); document.addEventListener('visibilitychange', lihat); wadah.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { tahan = true; clearTimeout(w); } }); wadah.addEventListener('pointerleave', () => { tahan = false; jadwal(1200); }); wadah.addEventListener('focusin', () => { if (wadah.querySelector(':focus-visible')) { tahan = true; clearTimeout(w); } }); wadah.addEventListener('focusout', () => { tahan = false; jadwal(1200); });
  letak(true); saatGanti(cariGaya(data(0).gaya), true); return { el: wadah, maju, mulai: () => { hidupkan(kartu[0]).then(() => jadwal()); }, gaya: () => data(kartu[0].n).gaya, kartuDepan: () => kartu[0].e, lepas() { hidup = false; clearTimeout(w); io.disconnect(); document.removeEventListener('visibilitychange', lihat); kartu.forEach((k) => k.pem?.henti()); } };
}
void [jeda, KURVA];
