// Menyunting tulisan langsung di atas slide: penyunting menempel tepat di letak tulisannya.
import { susunBaris } from '../inti/bentuk.js';
import { kotakTeks } from '../inti/svg.js';
import { cssWarna } from '../inti/warna.js';
import { tebalNyata, polos } from '../inti/ukur.js';
import { ambilJalur, aturJalur } from '../susun/ubah.js';
import { h, gerak } from './alat.js';
import { S, ubah } from './keadaan.js';
// Semua tulisan yang bisa disunting pada satu slide, dengan letak dan hurufnya (satuan piksel slide).
export function daftarTulisan(a) {
  const L = [], F = a.kit.F; for (const o of a.objek) for (const p of o.bentuk) {
    const t = p.j === 'teks' ? p : p.t ? kotakTeks(p) : null; if (!t || !(t.edit || t.alinea.some((q) => q.edit))) continue; const { baris } = susunBaris(t, F);
    t.alinea.forEach((q, n) => { const jalur = q.edit || t.edit, B = baris.filter((b) => b.n === n); if (!jalur || !B.length) return; const u = q.u || t.u, lh = q.lh || t.lh, masuk = q.butir ? u * 1.05 : 0, rata = q.rata || t.rata, x = t.x + masuk, w = t.w - masuk, lb = Math.max(u, ...B.map((b) => b.w)), kx = rata === 'c' ? x + (w - lb) / 2 : rata === 'r' ? x + w - lb : x; L.push({ jalur, x, y: B[0].atas, w, h: B.length * u * lh, kx, kw: lb, u, lh, f: F[q.f || t.f] || F.i, b: q.b ?? t.b, c: q.c || t.c, rata, spasi: t.spasi || 0, miring: t.miring, putar: p.putar || 0, teks: q.isi.map((r) => r.s).join('') }); });
  } return L;
}
export class Sunting {
  // o: { pem, bingkai, alih(jalur) } alih = pada layar kecil, buka kolom isian di panel
  constructor(o) {
    Object.assign(this, o); this.kini = null; this.sorot = h('div.sorot-teks'); this.lapis = h('div.sunting-lapis', this.sorot); this.bingkai.append(this.lapis);
    this.lapis.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' || this.kini) return; this.tandai(this.di(e)); }); this.lapis.addEventListener('pointerleave', () => this.tandai(null));
    this.lapis.addEventListener('pointerdown', (e) => { if (e.target.closest('.penyunting')) return; if (this.kini) this.selesai(); }); this.lapis.addEventListener('click', (e) => { if (e.target.closest('.penyunting')) return; const t = this.di(e); if (t) this.buka(t, e); });
  }
  get skala() { return this.lapis.offsetWidth / this.pem.adegan(S.i).w; }
  di(e) { if (this.pem.jalan) return null; const r = this.lapis.getBoundingClientRect(), s = this.skala, x = (e.clientX - r.left) / s, y = (e.clientY - r.top) / s, p = 12 / s, L = daftarTulisan(this.pem.adegan(S.i)); const kena = L.filter((t) => x >= t.kx - p && x <= t.kx + t.kw + p && y >= t.y - p && y <= t.y + t.h + p); return kena.sort((a, b) => Math.abs(y - a.y - a.h / 2) / a.h - Math.abs(y - b.y - b.h / 2) / b.h)[0] || null; }
  tandai(t) { this.sorot.classList.remove('tunjuk'); this.lapis.classList.toggle('bisa', !!t); this.sorot.classList.toggle('ada', !!t); if (!t) return; const s = this.skala, p = 7; Object.assign(this.sorot.style, { left: t.kx * s - p + 'px', top: t.y * s - p + 'px', width: t.kw * s + 2 * p + 'px', height: t.h * s + 2 * p + 'px' }); }
  // Sekali saja, pada pemakaian pertama: menunjukkan bahwa tulisan di slide bisa diketuk
  tunjuk() { const t = daftarTulisan(this.pem.adegan(S.i)).sort((a, b) => b.u - a.u)[0]; if (!t || this.kini || this.pem.jalan) return; this.tandai(t); this.sorot.classList.remove('ada'); this.sorot.classList.add('tunjuk'); this.sorot.addEventListener('animationend', () => this.sorot.classList.remove('tunjuk'), { once: true }); }
  gayai(e, t) { const s = this.skala, u = t.u * s, dasar = t.lh < 1.2 ? .8 * t.lh : t.lh - .2, css = t.lh / 2 + .36, mentah = polos(this.nilai(t.jalur)); Object.assign(e.style, { left: t.x * s + 'px', top: (t.y + (dasar - css) * t.u) * s + 'px', width: t.w * s + 'px', minHeight: t.h * s + 'px', fontFamily: `'${t.f}'`, fontSize: u + 'px', lineHeight: t.lh, fontWeight: tebalNyata(t.f, t.b) ? 700 : 400, color: cssWarna(t.c, this.pem.adegan(S.i).kit.pal), textAlign: t.rata === 'c' ? 'center' : t.rata === 'r' ? 'right' : 'left', letterSpacing: t.spasi ? t.spasi + 'em' : '', fontStyle: t.miring ? 'italic' : '', textTransform: mentah && t.teks !== mentah && t.teks === mentah.toUpperCase() ? 'uppercase' : '' }); }
  nilai(j) { return String(ambilJalur(S.deck.slides[S.i], j) ?? ''); }
  buka(t, ev) {
    if (this.kini) this.selesai(); if (t.u * this.skala < 15 || innerWidth < 760) { this.alih(t.jalur); return; } const e = h('div.penyunting', { contenteditable: 'plaintext-only', spellcheck: 'false', role: 'textbox', 'aria-multiline': 'false' }); if (e.contentEditable !== 'plaintext-only') e.contentEditable = 'true'; e.textContent = this.nilai(t.jalur); this.kini = { t, e, awal: e.textContent, i: S.i }; this.sorot.classList.remove('ada', 'tunjuk'); this.gayai(e, t); this.lapis.append(e); this.pem.tanpa = t.jalur; this.pem.tampil(S.i); gerak(e, { outlineOffset: ['14px', '7px'], outlineColor: ['transparent', getComputedStyle(e).outlineColor] }, { ms: 220 });
    e.focus({ preventScroll: true }); const q = getSelection(); let r = null; if (ev && document.caretPositionFromPoint) { const p = document.caretPositionFromPoint(ev.clientX, ev.clientY); if (p && e.contains(p.offsetNode)) { r = document.createRange(); r.setStart(p.offsetNode, p.offset); } } else if (ev && document.caretRangeFromPoint) { r = document.caretRangeFromPoint(ev.clientX, ev.clientY); if (r && !e.contains(r.startContainer)) r = null; } if (!r) { r = document.createRange(); r.selectNodeContents(e); if (ev) r.collapse(false); } else r.collapse(true); q.removeAllRanges(); q.addRange(r);
    e.addEventListener('input', () => this.masuk()); e.addEventListener('blur', () => { if (this.kini?.e === e) this.selesai(); });
    e.addEventListener('paste', (v) => { if (e.contentEditable === 'plaintext-only') return; v.preventDefault(); document.execCommand('insertText', false, v.clipboardData.getData('text/plain')); });
    e.addEventListener('keydown', (v) => { v.stopPropagation(); if (v.key === 'Enter') { v.preventDefault(); this.selesai(); } else if (v.key === 'Escape') { v.preventDefault(); this.selesai(); } else if (v.key === 'Tab') { v.preventDefault(); const L = daftarTulisan(this.pem.adegan(S.i)).map((x) => x.jalur), U = [...new Set(L)], n = U[(U.indexOf(t.jalur) + (v.shiftKey ? U.length - 1 : 1)) % U.length]; this.selesai(); const z = daftarTulisan(this.pem.adegan(S.i)).find((x) => x.jalur === n); if (z) this.buka(z); } else if ((v.ctrlKey || v.metaKey) && v.key.toLowerCase() === 'b') { v.preventDefault(); const s = String(getSelection()); if (s) { document.execCommand('insertText', false, /^\*\*.*\*\*$/.test(s) ? s.slice(2, -2) : `**${s}**`); } } });
  }
  masuk() { const { t, e } = this.kini, v = e.textContent.replace(/\s*\n\s*/g, ' '); ubah((d, s) => aturJalur(s, t.jalur, v), { gabung: 'tulis:' + t.jalur, dari: 'slide', jalur: t.jalur }); const z = daftarTulisan(this.pem.adegan(S.i)).find((x) => x.jalur === t.jalur); if (z) { this.kini.t = z; this.gayai(e, z); } }
  selesai() { const k = this.kini; if (!k) return; this.kini = null; this.pem.tanpa = null; k.e.remove(); if (k.i === S.i) this.pem.tampil(S.i); }
}
