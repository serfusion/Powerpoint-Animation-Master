// Warna slide ditulis sebagai acuan tema supaya warna di PowerPoint bisa diganti sekaligus:
//   'bg' latar, 'bg2' kartu, 'fg' tulisan, 'fg2' tulisan redup, 'a1'..'a6' aksen
//   akhiran: '+70' lebih terang 70%, '-20' lebih gelap 20%, '/40' tembus pandang (tampak 40%).  Contoh: 'a1+80/50'
export const ACUAN = ['bg', 'fg', 'bg2', 'fg2', 'a1', 'a2', 'a3', 'a4', 'a5', 'a6'];
export const SKEMA = { bg: 'bg1', fg: 'tx1', bg2: 'bg2', fg2: 'tx2', a1: 'accent1', a2: 'accent2', a3: 'accent3', a4: 'accent4', a5: 'accent5', a6: 'accent6' };
const simpan = new Map();
export function uraiWarna(s) {
  let u = simpan.get(s); if (u) return u;
  const m = /^(#?[0-9A-Fa-f]{6}|[a-z]+\d?)([+-]\d+)?(?:\/(\d+(?:\.\d+)?))?$/.exec(s);
  if (!m) throw new Error('warna tidak dikenal: ' + s);
  u = { dasar: m[1].replace('#', ''), terang: m[2] ? +m[2] / 100 : 0, a: m[3] == null ? 1 : +m[3] / 100 };
  u.tema = !!SKEMA[u.dasar]; simpan.set(s, u); return u;
}
export const keRgb = (h) => { h = h.replace('#', ''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
export const keHex = (r) => r.map((n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0')).join('').toUpperCase();
export function rgbHsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255; const x = Math.max(r, g, b), n = Math.min(r, g, b), l = (x + n) / 2, d = x - n; if (!d) return [0, 0, l];
  const s = l > .5 ? d / (2 - x - n) : d / (x + n), h = x === r ? (g - b) / d + (g < b ? 6 : 0) : x === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h / 6, s, l];
}
export function hslRgb([h, s, l]) {
  if (!s) return [l * 255, l * 255, l * 255]; const q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = (t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  return [f(h + 1 / 3), f(h), f(h - 1 / 3)].map((x) => x * 255);
}
// Nilai hex akhir menurut palet; rumusnya sama dengan lumMod/lumOff di PowerPoint.
export function hexWarna(s, pal) {
  const u = uraiWarna(s); let h = u.tema ? pal[u.dasar] : u.dasar;
  if (u.terang) { const c = rgbHsl(keRgb(h)), t = u.terang; c[2] = t > 0 ? c[2] * (1 - t) + t : c[2] * (1 + t); h = keHex(hslRgb(c)); }
  return h.toUpperCase();
}
export const cssWarna = (s, pal, kali = 1) => { const a = uraiWarna(s).a * kali, h = hexWarna(s, pal); return a >= .999 ? '#' + h : `rgba(${keRgb(h).join(',')},${+a.toFixed(3)})`; };
const lin = (c) => { c /= 255; return c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; };
export const terangRelatif = (h) => { const [r, g, b] = keRgb(h).map(lin); return .2126 * r + .7152 * g + .0722 * b; };
export const kontras = (a, b) => { const x = terangRelatif(a), y = terangRelatif(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
// Tulisan paling terbaca di atas sebuah warna: pilih antara warna latar dan warna tulisan tema.
export function diAtas(s, pal, pilihan = ['bg', 'fg', 'bg2']) {
  const h = hexWarna(s, pal); let baik = pilihan[0], k = 0;
  for (const p of pilihan) { const c = kontras(h, pal[p]); if (c > k * (p === 'bg2' ? 1.25 : 1)) { k = c; baik = p; } } return baik;
}
// Palet dari satu warna merek: rona aksen lain diputar dari warna itu, terangnya mengikuti palet asli gaya
// supaya hubungan warna di setiap gaya (tulisan di atas aksen, aksen di atas latar) tetap sama.
export function paletDari(hex, dasar) {
  const [h, s, l] = rgbHsl(keRgb(hex)), p = { ...dasar }, gelap = terangRelatif(dasar.bg) < .25; p.a1 = keHex(hslRgb([h, s, gelap ? Math.max(.6, l) : Math.min(.55, l)]));
  if (s < .08) return p; // hitam, putih, atau abu-abu: aksen lain tetap milik gaya
  const buat = (k, dh, ds = 1) => { const H = ((h + dh) % 1 + 1) % 1, S = Math.min(.92, Math.max(.35, s * ds)), Y = terangRelatif(dasar[k]); let a = 0, b = 1, c; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; c = keHex(hslRgb([H, S, m])); if (terangRelatif(c) < Y) a = m; else b = m; } p[k] = c; };
  buat('a2', .09); buat('a3', .42, .8); buat('a4', -.09); buat('a5', .55, .8); buat('a6', .22, .8); return p;
}
