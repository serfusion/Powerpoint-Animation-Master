// Pengolah kata Indonesia dan Inggris: kata umum, kata dasar, kalimat, inti kalimat, dan ikon yang cocok.
import KATA from '../../data/ikon-kata.json';
import { polos } from '../inti/ukur.js';
const S = (s) => new Set(s.split(' '));
export const UMUM_ID = S('yang dan di ke dari untuk pada dengan adalah ini itu atau juga tidak akan dalam sebagai oleh karena sehingga agar saat ketika bisa dapat telah sudah lebih para kami kita mereka anda saya ia dia nya ada harus serta secara antara tersebut maupun namun tetapi bahwa hanya masih sangat jadi menjadi bagi hal seperti sampai hingga setiap semua lain lainnya belum pun lagi maka jika kalau bila melalui terhadap atas bawah tanpa merupakan yaitu yakni ialah selain sedang apa siapa mana kapan bagaimana mengapa kenapa sebuah suatu satu dua tiga orang kali tahun bulan hari program cara hasil membuat');
export const UMUM_EN = S('the a an and or of to in on for with by from at as is are was were be been being it its this that these those we you they he she i our your their his her not no but if then than so such can could will would should may might must do does did has have had into over under about after before between through during while where when which who whom what how why all any each more most other some only own same too very just also there here out up down off again further once per via one two three year years month day');
export const bahasaDari = (s) => { let a = 0, b = 0; for (const w of s.toLowerCase().match(/[a-z]+/g)?.slice(0, 1200) || []) { if (UMUM_ID.has(w)) a++; if (UMUM_EN.has(w)) b++; } return b > a * 1.15 ? 'en' : 'id'; };
const AWAL = [['meny', 's'], ['peny', 's'], ['meng', ''], ['peng', ''], ['meng', 'k'], ['peng', 'k'], ['mem', ''], ['pem', ''], ['mem', 'p'], ['pem', 'p'], ['men', ''], ['pen', ''], ['men', 't'], ['pen', 't'], ['me', ''], ['pe', ''], ['ber', ''], ['ter', ''], ['per', ''], ['di', ''], ['ke', ''], ['se', '']], AKHIR = ['nya', 'kan', 'an', 'lah', 'ku', 'mu', 'i', 'ing', 'ed', 'es', 's'];
export function bentukKata(w) { const o = new Set([w]); const akhir = (x) => { for (const a of AKHIR) if (x.endsWith(a) && x.length - a.length >= 3) o.add(x.slice(0, -a.length)); }; akhir(w); for (const x of [...o]) { akhir(x); for (const [a, g] of AWAL) if (x.startsWith(a) && x.length - a.length >= 3) { o.add(g + x.slice(a.length)); } } return o; }
export const katakan = (s) => polos(s).toLowerCase().match(/[a-zà-ÿ]{2,}/g) || [];

// ---- ikon yang cocok dengan isi
let indeks; const buatIndeks = () => { indeks = new Map(); for (const n in KATA) KATA[n].split(' ').forEach((k, i) => { const v = indeks.get(k) || indeks.set(k, []).get(k); v.push([n, 1 / (1 + i * .04)]); }); };
const CADANGAN = ['star', 'check-circle', 'lightning', 'target', 'lightbulb', 'flag', 'sparkle', 'thumbs-up', 'puzzle-piece', 'compass', 'rocket-launch', 'seal-check'];
export function pilihIkon(j, d, sudah = new Set(), i = 0) {
  if (!indeks) buatIndeks(); const N = new Map(), beri = (s, bobot) => { katakan(s).forEach((w, u) => { if (UMUM_ID.has(w) || UMUM_EN.has(w)) return; const b = bentukKata(w); for (const x of b) for (const [n, q] of indeks.get(x) || []) N.set(n, Math.max(N.get(n) || 0, 0) + bobot * q * (x === w ? 1 : .72) / Math.sqrt(indeks.get(x).length) / (1 + u * .05)); }); }; beri(j || '', 2); beri(d || '', .8);
  const urut = [...N].filter(([n]) => !sudah.has(n)).sort((a, b) => b[1] - a[1]); if (urut[0]?.[1] > .3) return urut[0][0]; for (let k = 0; k < CADANGAN.length; k++) { const n = CADANGAN[(i + k) % CADANGAN.length]; if (!sudah.has(n)) return n; } return 'star';
}
export function isiIkon(butir, kunciD = 'd') { const sudah = new Set(butir.map((b) => b.ikon).filter(Boolean)); butir.forEach((b, i) => { if (!b.ikon) { b.ikon = pilihIkon(b.j, b[kunciD], sudah, i); sudah.add(b.ikon); } }); return butir; }
export const daftarIkon = () => Object.keys(KATA); export function cariIkon(q) { q = q.trim().toLowerCase(); const a = daftarIkon(); return q ? a.filter((n) => n.includes(q) || KATA[n].split(' ').some((k) => k.startsWith(q))) : a; }

// ---- kalimat dan intisari
const SINGKAT = /(?:^|\s)(?:dr|drs|dra|ir|prof|no|hal|dll|dsb|dst|tsb|jl|pt|cv|tn|ny|sdr|st|vs|mr|mrs|ms|inc|ltd|co|fig|etc|e\.g|i\.e|a\.n|u\.p|d\.a|s\.d|gg|rp|\p{L})\.$/iu;
export function kalimat(t) {
  const out = []; let m = 0; t = t.replace(/\s+/g, ' ').trim(); for (let i = 0; i < t.length; i++) if (/[.!?…]/.test(t[i])) { let e = i + 1; while (/["”’')\]]/.test(t[e] || '')) e++; if (e >= t.length || (t[e] === ' ' && /[\p{Lu}\d"“‘'(]/u.test(t[e + 1] || '') && !(t[i] === '.' && SINGKAT.test(t.slice(m, i + 1))))) { out.push(t.slice(m, e).trim()); m = e + 1; i = e; } } if (m < t.length) out.push(t.slice(m).trim()); return out.filter(Boolean);
}
const PENGANTAR = /^(?:selain itu|oleh karena itu|oleh sebab itu|dengan demikian|namun demikian|namun|akan tetapi|tetapi|di sisi lain|sementara itu|pada dasarnya|secara umum|sebagai contoh|misalnya|bahkan|kemudian|selanjutnya|dalam hal ini|however|in addition|additionally|moreover|furthermore|therefore|thus|for example|for instance|meanwhile|as a result|in fact|on the other hand|finally|then)\s*,?\s+/i;
const kapital = (s) => s.replace(/^(["“(*=]*)(\p{Ll})/u, (_, a, b) => a + b.toUpperCase()), jumlahKata = (s) => (polos(s).match(/\S+/g) || []).length;
export { kapital, jumlahKata };
const BATAS = /^(?:yang|karena|sehingga|untuk|dengan|agar|supaya|namun|tetapi|sedangkan|serta|dan|atau|melalui|dalam|pada|ketika|saat|which|because|so|that|while|when|with|for|and|but|through|by|in|to)$/i;
export function pendekkan(s, maks = 17) {
  s = polos(s).replace(/\s*\([^)]{12,}\)/g, '').replace(PENGANTAR, '').trim(); const k = s.split(/\s+/); if (k.length <= maks) return kapital(s); let p = -1; for (let i = Math.min(maks, k.length - 1); i >= Math.ceil(maks * .5); i--) { if (/[,;:]$/.test(k[i - 1])) { p = i; break; } if (p < 0 && BATAS.test(k[i])) p = i; }
  return kapital((p > 0 ? k.slice(0, p).join(' ').replace(/[,;:]$/, '') + '.' : k.slice(0, maks).join(' ').replace(/[,;:.]$/, '') + '…'));
}
const KOPULA = /^(.{3,60}?)\s+(?:adalah|merupakan|ialah|yaitu|yakni|is|are|means)\s+(.{12,})$/i, KERJA = /^(?:adalah|merupakan|ialah|akan|telah|sudah|sedang|masih|dapat|bisa|harus|perlu|wajib|memiliki|mempunyai|menjadi|terdiri|berfungsi|digunakan|dilakukan|membantu|membuat|memberi|memberikan|memungkinkan|meningkat|meningkatkan|menurun|menurunkan|naik|turun|tumbuh|mulai|juga|tidak|belum|lebih|is|are|was|were|will|can|must|should|has|have|had|helps|makes|gives|allows|enables|increases|reduces|includes|provides|needs|grew|rose|fell|also|not)$/i;
// Judul pendek dari sebuah kalimat: pokok kalimatnya, atau beberapa kata pertama sampai batas yang wajar.
export function judulDari(s, maks = 7) {
  s = polos(s).replace(PENGANTAR, '').replace(/[.!?…]+$/, '').trim(); const a = /^([^:]{4,60}):\s/.exec(s); if (a) return kapital(a[1]); const k = s.split(/\s+/); if (k.length <= maks) return kapital(s.replace(/[,;:]$/, ''));
  const v = k.findIndex((w, i) => i > 0 && KERJA.test(w)); if (v >= 2 && v <= 6) return kapital(k.slice(0, v).join(' ').replace(/[,;:]$/, '')); let p = maks; for (let i = maks; i >= 3; i--) if (/[,;:]$/.test(k[i - 1]) || BATAS.test(k[i] || '')) { p = i; break; } while (p > 2 && (BATAS.test(k[p - 1]) || UMUM_ID.has(k[p - 1].toLowerCase()) || UMUM_EN.has(k[p - 1].toLowerCase()))) p--; return kapital(k.slice(0, p).join(' ').replace(/[,;:]$/, ''));
}
// Kalimat terpenting (urutan asal dipertahankan).
export function intisari(teks, n) {
  const K = kalimat(teks).filter((s) => jumlahKata(s) >= 4); if (K.length <= n) return K; const f = new Map(); for (const w of katakan(teks)) if (w.length > 3 && !UMUM_ID.has(w) && !UMUM_EN.has(w)) f.set(w, (f.get(w) || 0) + 1);
  const nilai = K.map((s, i) => { const w = katakan(s); let x = 0; for (const q of new Set(w)) x += f.get(q) || 0; x /= Math.sqrt(w.length + 4); if (!i) x *= 1.35; if (/\d/.test(s)) x *= 1.25; if (w.length < 6 || w.length > 38) x *= .7; if (/\?$/.test(s)) x *= .5; return [x, i]; });
  return nilai.sort((a, b) => b[0] - a[0]).slice(0, n).map((x) => x[1]).sort((a, b) => a - b).map((i) => K[i]);
}
// Kalimat menjadi butir { j, d }.
export function butirDari(s) {
  s = s.replace(PENGANTAR, ''); let m = /^([^:.!?]{3,60}):\s+(.+)$/s.exec(polos(s)); if (m && jumlahKata(m[1]) <= 8) return { j: kapital(m[1]), d: pendekkan(m[2], 18) }; m = KOPULA.exec(polos(s)); if (m && jumlahKata(m[1]) <= 6 && !/^(ini|itu|hal|this|that|it|there)\b/i.test(m[1])) return { j: kapital(m[1]), d: pendekkan(m[2], 18) };
  const d = pendekkan(s, 18); return { j: '', d };
}
export const poinDari = (teks, n) => { const K = intisari(teks, n), b = K.map(butirDari); return b.length > 1 && b.every((x) => x.j) ? b : K.map((s) => ({ j: '', d: pendekkan(s, 18) })); };
// Judul dari kalimat utuh: beberapa kata pertama, tanpa kata sambung yang menggantung di ujung.
export function judulPanjang(s, maks = 9) { const k = polos(s).replace(PENGANTAR, '').replace(/[.!?…]+$/, '').trim().split(/\s+/).slice(0, maks); while (k.length > 2 && (BATAS.test(k[k.length - 1]) || UMUM_ID.has(k[k.length - 1].toLowerCase()) || UMUM_EN.has(k[k.length - 1].toLowerCase()) || /^(sejak|lewat|menuju|since|toward)$/i.test(k[k.length - 1]))) k.pop(); return kapital(k.join(' ').replace(/[,;:]$/, '')); }
