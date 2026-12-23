// Pemutar: transisi antar slide lalu animasi isi, memakai rencana yang sama dengan penulis PowerPoint.
import { rencanaSlide } from '../gerak/rencana.js';
import { animasi } from '../gerak/katalog.js';
import { siapkan, keadaan, terapkan, bersihkan, lamaEfek } from './efek.js';
import { lapisSlide, pecahHuruf, bahanK, siapHuruf, TEPI } from './panggung.js';
import { MesinTransisi, adaTransisi, hanyaIsi } from './transisi.js';
import { lukisSlide } from '../inti/kanvas.js';
import { adegan, bahanDeck } from '../susun/deck.js';

const jepit = (x) => Math.max(0, Math.min(1, x)), hl = (x) => { x = jepit(x); return x * x * (3 - 2 * x); }, hls = (x) => { x = jepit(x); return x * x * x * (x * (x * 6 - 15) + 10); };
let mesin = null; // satu kanvas WebGL dipakai bergantian oleh semua pemutar
const ambilMesin = () => { if (mesin?.hilang) mesin = null; if (mesin === null) { try { const c = document.createElement('canvas'); c.className = 'pm-kanvas'; mesin = new MesinTransisi(c); } catch { mesin = false; } } return mesin || null; };

export class Pemutar {
  // o: { sumber: { ikon, gambar }, saatUbah(i), saatGrup(ke, total), saatSelesai(i) }
  constructor(wadah, o) { this.el = wadah; this.o = o; this.i = -1; this.token = 0; wadah.classList.add('pm-panggung'); this.ingat = new Map(); }
  pasang(deck) { this.henti(); this.deck = deck; this.B = bahanDeck(deck); this.ingat.clear(); this.el.style.aspectRatio = `${this.B.kanvas.w} / ${this.B.kanvas.h}`; this.hurufSiap = siapHuruf(this.B.F); return this.hurufSiap; }
  adegan(i) { let a = this.ingat.get(i); if (!a) { a = adegan(this.deck, i, this.B); this.ingat.set(i, a); } return a; }
  K(a) { return { ...bahanK(a, this.B.g, this.o.sumber), tanpa: this.tanpa }; }
  rencana(i) { return rencanaSlide(this.deck, this.adegan(i), i, this.B.g); }
  ukuran() { const r = this.el.getBoundingClientRect(); return { W: this.el.offsetWidth || r.width || 1, H: this.el.offsetHeight || r.height || 1 }; }
  henti() { this.token++; cancelAnimationFrame(this.raf); this.selesai?.(false); this.selesai = null; this.jalan = false; if (mesin && mesin.c.parentNode === this.el) mesin.c.remove(); }
  bersih(l) { for (const d of l._obj.values()) { d._lepasHuruf?.(); bersihkan(d); d.style.opacity = ''; } l._latar.style.opacity = ''; }
  tampil(i) { this.henti(); const l = lapisSlide(this.adegan(i), this.K(this.adegan(i)), i); this.el.replaceChildren(l); this.lapis = l; this.i = i; this.ke = Infinity; this.o.saatUbah?.(i); return l; }
  // Gambar ulang berkala sampai waktu habis; mengembalikan false bila dihentikan.
  detik(ms, tiap) { const t = this.token; let t0 = 0; return new Promise((ok) => { this.selesai = ok; const f = (n) => { if (t !== this.token) return; t0 ||= n; const x = (n - t0) * (this.laju || 1); if (x >= ms) { tiap(ms); this.selesai = null; ok(true); } else { tiap(x); this.raf = requestAnimationFrame(f); } }; this.raf = requestAnimationFrame(f); }); }
  tersembunyi(R) { return new Set(R.grup.flatMap((g) => g.isi).filter((e) => animasi(e.k)?.c === 'entrance').map((e) => e.id)); }
  async putar(i, o = {}) {
    const dari = o.dari ?? (this.i >= 0 && this.i !== i ? this.i : i > 0 ? i - 1 : null), lama = this.lapis && this.i === dari ? this.lapis : null; this.henti(); await this.hurufSiap; const t = this.token, a = this.adegan(i), K = this.K(a), R = this.rencana(i), tr = o.transisi === undefined ? R.transisi : o.transisi; this.jalan = true;
    const l = lapisSlide(a, K, i), sem = this.tersembunyi(R); for (const id of sem) l._obj.get(id).style.visibility = 'hidden'; this.R = R; this.ke = 0; const sebelum = lama ? this.i : dari; this.i = i; this.o.saatUbah?.(i);
    if (tr && o.transisi !== false && !document.hidden) { if (!(await this.transisi(sebelum, i, lama, l, tr, sem, t))) return false; } else { this.el.replaceChildren(l); } if (t !== this.token) return false; this.lapis = l; this.o.saatTampil?.(i);
    if (o.isi === false) { this.bersih(l); this.ke = Infinity; this.jalan = false; return true; }
    while (R.grup[this.ke] && (o.otomatis || !R.grup[this.ke].klik)) { if (o.otomatis && this.ke && !(await this.detik(220, () => 0))) return false; if (!(await this.grup(this.ke++, t))) return false; } this.jalan = false; this.o.saatGrup?.(this.ke, R.grup.length); if (this.ke >= R.grup.length) this.o.saatSelesai?.(i); return true;
  }
  async transisi(d, i, lama, l, tr, sem, t) {
    const a = this.adegan(i), K = this.K(a), k = tr.k === 'random' ? 'dissolve' : tr.k, A = d != null && this.deck.slides[d] ? this.adegan(d) : null;
    if (k === 'morph' && A) return this.morf(lama || lapisSlide(A, this.K(A), d), l, sem, tr.ms);
    const m = A || k !== 'fade' ? ambilMesin() : null; if (!m || !adaTransisi(k)) { this.el.replaceChildren(...(lama ? [lama, l] : [l])); return this.detik(tr.ms, (x) => { l.style.opacity = hl(x / tr.ms); }).then((r) => { l.style.opacity = ''; if (r) lama?.remove(); return r; }); }
    if (lama) this.el.replaceChildren(lama); const { W, H } = this.ukuran(), px = Math.min(1920, Math.round(W * Math.min(2, devicePixelRatio || 1))), L = { lebar: px }, saring = (x) => !sem.has(x.id), X = {}, isi = hanyaIsi(k, tr.o);
    const AK = A && this.K(A), gelap = () => { const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * H / W); c.getContext('2d').fillRect(0, 0, c.width, c.height); return c; };
    X.a = A ? lukisSlide(A, AK, { ...L, i: d }) : gelap(); X.b = lukisSlide(a, K, { ...L, i, saring }); if (isi && A) { X.la = lukisSlide(A, AK, { ...L, isi: false }); X.lb = lukisSlide(a, K, { ...L, isi: false }); X.ia = lukisSlide(A, AK, { ...L, i: d, latar: false }); X.ib = lukisSlide(a, K, { ...L, i, latar: false, saring }); }
    m.c.width = X.b.width; m.c.height = X.b.height; try { m.siap(X, a.w / a.h); m.gambar(k, tr.o, 0); } catch (e) { console.warn(e); mesin = false; this.el.replaceChildren(l); return true; }
    this.el.replaceChildren(l, m.c); const r = await this.detik(tr.ms, (x) => m.gambar(k, tr.o, x / tr.ms)); if (r) m.c.remove(); return r && t === this.token;
  }
  // Morph: pasangan "!!nama" berpindah dan berubah ukuran; sisanya memudar.
  async morf(A, B, sem, ms) {
    this.bersih(A); this.el.replaceChildren(A, B); const { W, H } = this.ukuran(), pas = new Map(); for (const d of B._obj.values()) if (d._o.nama.startsWith('!!')) { const c = [...A._obj.values()].find((x) => x._o.nama === d._o.nama && !pas.has(x)); if (c) pas.set(c, d); } const punya = new Set(pas.values());
    const letak = (d, b, q) => { const c = d._b; d.style.transform = `translate(${((b.x - c.x) * W).toFixed(2)}px,${((b.y - c.y) * H).toFixed(2)}px) scale(${(b.w / c.w).toFixed(4)},${(b.h / c.h).toFixed(4)})`; d.style.opacity = q; }, antara = (a, b, e) => ({ x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, w: a.w + (b.w - a.w) * e, h: a.h + (b.h - a.h) * e });
    const r = await this.detik(ms, (x) => { const p = x / ms, e = hls(p); B._latar.style.opacity = hl(p * 1.5); for (const [c, d] of pas) { const z = antara(c._b, d._b, e); letak(c, z, 1); letak(d, z, hl(p * 2.2 - .25)); } for (const d of A._obj.values()) if (!pas.has(d)) d.style.opacity = 1 - hl(p * 2.1); for (const d of B._obj.values()) if (!punya.has(d) && !sem.has(d._o.id)) d.style.opacity = hl(p * 2 - .8); const n = B.querySelector('.pm-nomor'); if (n) n.style.opacity = hl(p * 2 - 1); });
    if (r) { A.remove(); this.bersih(B); for (const id of sem) B._obj.get(id).style.visibility = 'hidden'; const n = B.querySelector('.pm-nomor'); if (n) n.style.opacity = ''; } return r;
  }
  // Satu grup animasi (semua efeknya berjalan bersama, masing-masing dengan tundaan).
  async grup(n, t) {
    const G = this.R.grup[n]; if (!G) return true; const { W, H } = this.ukuran(), L = [];
    for (const e of G.isi) { const d = this.lapis._obj.get(e.id), E = siapkan(e.k, e.o); if (!d || !E) continue; L.push(this.sasaran(d, E, e, W, H)); d.style.willChange = 'transform, opacity'; }
    const total = Math.max(0, ...L.map((x) => x.sampai)), r = await this.detik(total + 30, (x) => L.forEach((s) => s.maju(x))); if (r) for (const s of L) { s.usai(); } return r && t === this.token;
  }
  sasaran(d, E, e, W, H) {
    const h = E.huruf && pecahHuruf(d), k = E.skala && E.dasar && e.ms > 1 ? e.ms / E.dasar : 1;
    if (h) {
      const a = this.adegan(this.i), jeda = E.huruf.abs * k || E.huruf.tm * E.dasar * k, L = h.map((g) => { const q = g._lokal; return { g, b: { x: q.x / a.w, y: q.y / a.h, w: Math.max(1, q.w) / a.w, h: q.u / a.h }, asal: `${q.x}px ${q.y}px` }; }); L.forEach((q) => { q.g.style.transformOrigin = q.asal; });
      return { sampai: e.tunda + lamaEfek(E, e.ms, h.length), maju: (x) => { d.style.visibility = ''; L.forEach((q, i) => { const s = keadaan(E, q.b, x - e.tunda - i * jeda, e.ms); s.saring = []; terapkan(q.g, s, q.b, { W: a.w, H: a.h, w: 0, h: 0 }); }); }, usai: () => { d._lepasHuruf(); d.style.willChange = ''; if (E.c === 'exit') d.style.visibility = 'hidden'; } };
    }
    const b = d._b, g = { W, H, w: d.offsetWidth, h: d.offsetHeight }; return { sampai: e.tunda + lamaEfek(E, e.ms), maju: (x) => terapkan(d, keadaan(E, b, x - e.tunda, e.ms), b, g), usai: () => { if (E.c === 'entrance') bersihkan(d); else { terapkan(d, keadaan(E, b, 1e9, e.ms), b, g); } d.style.willChange = ''; } };
  }
  get sisa() { return this.R ? this.R.grup.length - this.ke : 0; }
  // Klik penonton: percepat yang sedang berjalan, lalu grup berikutnya, lalu slide berikutnya.
  async lanjut() {
    if (this.jalan) { this.henti(); while (this.R?.grup[this.ke] && !this.R.grup[this.ke].klik) this.ke++; const l = lapisSlide(this.adegan(this.i), this.K(this.adegan(this.i)), this.i), sisa = this.R?.grup.slice(this.ke) || []; for (const g of sisa) for (const e of g.isi) if (animasi(e.k)?.c === 'entrance') l._obj.get(e.id).style.visibility = 'hidden'; this.el.replaceChildren(l); this.lapis = l; if (!sisa.length) return 'usai'; return 'lompat'; }
    if (this.R && this.ke < this.R.grup.length) { const t = this.token; this.jalan = true; do { if (!(await this.grup(this.ke++, t))) return 'putus'; } while (this.R.grup[this.ke] && !this.R.grup[this.ke].klik); this.jalan = false; this.o.saatGrup?.(this.ke, this.R.grup.length); if (this.ke >= this.R.grup.length) this.o.saatSelesai?.(this.i); return 'grup'; }
    if (this.i < this.deck.slides.length - 1) { await this.putar(this.i + 1, { dari: this.i }); return 'slide'; } return 'habis';
  }
  // Contoh satu efek pada objek slide yang sedang tampil (galeri gerak).
  async contohAnimasi(k, o, ms) {
    const i = this.i, R = rencanaSlide({ ...this.deck, gerak: { ...this.deck.gerak, mulai: 'otomatis' }, slides: this.deck.slides.map((s, n) => (n === i ? { ...s, animasi: { k, o, ms } } : s)) }, this.adegan(i), i, this.B.g); this.tampil(i); this.R = R; this.ke = 0; const t = this.token; for (const id of this.tersembunyi(R)) this.lapis._obj.get(id).style.visibility = 'hidden'; this.jalan = true; const r = await this.grup(0, t); if (r) this.jalan = false; return r;
  }
}
export const CSS_PANGGUNG = `.pm-panggung{position:relative;overflow:hidden;contain:strict;background:#000}.pm-slide{position:absolute;inset:0;overflow:hidden}.pm-slide svg{position:absolute;inset:0;width:100%;height:100%;display:block;overflow:visible}.pm-obj{position:absolute;transform-origin:50% 50%}.pm-kanvas{position:absolute;inset:0;width:100%;height:100%;display:block}.pm-nomor{pointer-events:none}`;
void TEPI;
