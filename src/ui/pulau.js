// Dynamic Island: satu pil gelap untuk status singkat yang berubah (paling banyak tiga kata), lalu menghilang.
import { h, ik, gerak, jeda, pegas, tenang } from './alat.js';
const el = h('div.pulau', { role: 'status', 'aria-live': 'polite' }), wadah = h('div.pulau-isi'); el.append(wadah); let n = 0, terbuka = false, tutupNanti = 0, kini = null;
export const pasangPulau = () => document.body.append(el);
// Lebar tata letak (offsetWidth), bukan lebar di layar: saat baru dibuka pil masih mengecil karena transform.
const lebarIsi = (x) => { const u = h('div.pulau-isi.ukur', x.cloneNode(true)); el.append(u); const w = u.offsetWidth; u.remove(); return w + 1; };
// Di studio pil menempati celah kosong antara judul dan tombol (tidak pernah menutupi tombol); di HP tepat di tengah layar.
const kotak = (q) => document.querySelector('.studio>.atas ' + q)?.getBoundingClientRect(), bentang = (x) => { const w = lebarIsi(x), c = kotak('.celah'), a = kotak('.judul-deck')?.right || c?.left, b = c?.right; el.style.width = w + 'px'; el.style.left = c && innerWidth > 1020 ? Math.min((a + b) / 2, b - w / 2 - 6) + 'px' : ''; };
// pulau('Membaca', { ikon, putar, maju: 0..1, lama: ms | 0 (tetap) })
export async function pulau(teks, o = {}) {
  const t = ++n; clearTimeout(tutupNanti); const ada = kini?.kunci === teks && terbuka; if (ada) { maju(o.maju); return; } const cincin = o.putar ? h('span.pulau-putar', { html: '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="19"/><circle class="b" cx="24" cy="24" r="19" pathLength="100"/></svg>' }) : o.ikon ? ik(o.ikon, o.nada || '') : null, angka = h('span.pulau-angka'), baris = h('div.pulau-baris', cincin, h('span', teks), o.maju != null && angka); const lama = kini; kini = { kunci: teks, baris, angka, cincin }; if (o.maju != null) maju(o.maju);
  if (!terbuka) { terbuka = true; wadah.replaceChildren(baris); bentang(baris); el.classList.add('buka'); gerak(baris, { opacity: [0, 1], transform: ['scale(.86)', 'none'], filter: ['blur(6px)', 'blur(0)'] }, { pegas: 'swap', tunda: 120 }); }
  else { if (lama) gerak(lama.baris, { opacity: [1, 0], transform: ['none', 'scale(.86)'], filter: ['blur(0)', 'blur(6px)'] }, { ms: 160, ease: 'in', isi: 'forwards' }); await jeda(tenang() ? 0 : 40); if (t !== n) return; bentang(baris); await jeda(tenang() ? 0 : 90); if (t !== n) return; wadah.replaceChildren(baris); gerak(baris, { opacity: [0, 1], transform: ['scale(.9)', 'none'], filter: ['blur(6px)', 'blur(0)'] }, { pegas: 'swap' }); }
  if (o.lama !== 0) tutupNanti = setTimeout(tutup, o.lama || 1900);
}
export function maju(x) { if (x == null || !kini) return; x = Math.max(0, Math.min(1, x)); kini.angka.textContent = Math.round(x * 100) + '%'; const b = kini.cincin?.querySelector?.('.b'); if (b) { b.style.strokeDasharray = `${Math.max(8, x * 100)} 100`; } }
export async function tutup() { if (!terbuka) return; const t = ++n; terbuka = false; if (kini) gerak(kini.baris, { opacity: [1, 0], transform: ['none', 'scale(.86)'] }, { ms: 140, ease: 'in', isi: 'forwards' }); el.style.width = ''; await jeda(110); if (t !== n) return; el.classList.remove('buka'); await jeda(pegas('island').ms); if (t === n) { wadah.replaceChildren(); kini = null; } }
