// Penafsir animasi PowerPoint. Efek dibaca dari XML p:timing yang sama dengan yang ditulis ke berkas .pptx,
// lalu dihitung keadaannya pada waktu t: letak, ukuran, putaran, tembus pandang, potongan, dan warna.
import { animasi, varian } from '../gerak/katalog.js';

function uraiXml(s) {
  const akar = { n: '', a: {}, i: [] }, t = [akar];
  for (const m of s.matchAll(/<(\/?)([\w:]+)((?:\s+[\w:]+="[^"]*")*)\s*(\/?)>/g)) {
    if (m[1]) { t.pop(); continue; } const e = { n: m[2].replace(/^\w+:/, ''), a: Object.fromEntries([...m[3].matchAll(/([\w:]+)="([^"]*)"/g)].map((x) => [x[1], x[2]])), i: [] }; t[t.length - 1].i.push(e); if (!m[4]) t.push(e);
  } return akar.i[0];
}
const anak = (e, n) => e?.i.find((x) => x.n === n);
// Rumus PowerPoint seperti "#ppt_x+(cos(-2*pi*(1-$))*…)" menjadi fungsi, tanpa eval.
const RUMUS = new Map();
export function rumus(s) {
  let f = RUMUS.get(s); if (f) return f; let i = 0; const a = s.match(/#?ppt_[xywh]|\$|[a-z]+|\d*\.?\d+(?:e[-+]?\d+)?|[-+*/(),]/gi) || [];
  const jumlah = () => { let x = kali(); while (a[i] === '+' || a[i] === '-') { const o = a[i++], l = x, r = kali(); x = o === '+' ? (v) => l(v) + r(v) : (v) => l(v) - r(v); } return x; };
  const kali = () => { let x = satu(); while (a[i] === '*' || a[i] === '/') { const o = a[i++], l = x, r = satu(); x = o === '*' ? (v) => l(v) * r(v) : (v) => l(v) / r(v); } return x; };
  const satu = () => {
    const t = a[i++]; if (t === '-') { const r = satu(); return (v) => -r(v); } if (t === '+') return satu(); if (t === '(') { const r = jumlah(); i++; return r; } if (t == null) return () => 0; if (/^[\d.]/.test(t)) { const n = +t; return () => n; }
    if (t === '$') return (v) => v.$; const q = t.replace('#', '').toLowerCase(); if (q.startsWith('ppt_')) { const c = q[4]; return (v) => v[c]; } if (q === 'pi') return () => Math.PI;
    i++; const p = [jumlah()]; while (a[i] === ',') { i++; p.push(jumlah()); } i++; const g = Math[q] || ((x) => x); return (v) => g(...p.map((h) => h(v)));
  }; f = jumlah(); RUMUS.set(s, f); return f;
}
const persen = (v) => (v == null ? 0 : +v / 100000), waktu = (c) => { const d = anak(anak(c, 'stCondLst'), 'cond')?.a.delay; return d && d !== 'indefinite' ? +d : 0; };
// Lintasan gerak "M 0 0 C … Z" menjadi titik berjarak rata.
function lintasan(d) {
  const t = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e[-+]?\d+)?/gi) || [], P = []; let i = 0, c = '', x = 0, y = 0, x0 = 0, y0 = 0; const n = () => +t[i++], taruh = (a, b) => P.push([a, b]);
  while (i < t.length) {
    if (/[a-z]/i.test(t[i])) c = t[i++]; const r = c === c.toLowerCase(), C = c.toUpperCase(), bx = r ? x : 0, by = r ? y : 0;
    if (C === 'M') { x = bx + n(); y = by + n(); x0 = x; y0 = y; taruh(x, y); c = r ? 'l' : 'L'; } else if (C === 'L') { x = bx + n(); y = by + n(); taruh(x, y); } else if (C === 'Z') { x = x0; y = y0; taruh(x, y); c = ''; if (!/[a-z]/i.test(t[i] || 'E')) break; } else if (C === 'E') break;
    else if (C === 'C') { const a = [bx + n(), by + n(), bx + n(), by + n(), bx + n(), by + n()]; for (let k = 1; k <= 20; k++) { const u = k / 20, v = 1 - u; taruh(v ** 3 * x + 3 * v * v * u * a[0] + 3 * v * u * u * a[2] + u ** 3 * a[4], v ** 3 * y + 3 * v * v * u * a[1] + 3 * v * u * u * a[3] + u ** 3 * a[5]); } x = a[4]; y = a[5]; } else break;
  }
  const L = [0]; for (let k = 1; k < P.length; k++) L.push(L[k - 1] + Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1])); const T = L[L.length - 1] || 1;
  return (p) => { const s = p * T; let k = 1; while (k < L.length - 1 && L[k] < s) k++; if (!P[k]) return P[0] || [0, 0]; const q = (s - L[k - 1]) / (L[k] - L[k - 1] || 1); return [P[k - 1][0] + (P[k][0] - P[k - 1][0]) * q, P[k - 1][1] + (P[k][1] - P[k - 1][1]) * q]; };
}
const warnaDari = (e) => { const w = e?.i.find((x) => /Clr$/.test(x.n) || x.n === 'clrVal'); return w?.n === 'clrVal' ? warnaDari(w) : w?.a.val; };
const SIAP = new Map();
export function siapkan(k, o) {
  const e = animasi(k); if (!e) return null; const x = varian(e, o); let r = SIAP.get(x); if (r) return r;
  const akar = uraiXml(x), it = anak(akar, 'iterate'), laku = [];
  for (const b of anak(akar, 'childTnLst').i) {
    const h = anak(b, 'cBhvr'), c = anak(h, 'cTn'); if (!c) continue; const d = c.a.dur === 'indefinite' ? 1 : +(c.a.dur || 0), l = { n: b.n, attr: (anak(h, 'attrNameLst')?.i || []).map((q) => q.a.val || q.a.v || '').filter(Boolean), mulai: waktu(c), dur: d, accel: persen(c.a.accel), decel: persen(c.a.decel), balik: c.a.autoRev === '1', lepas: c.a.fill === 'remove', jumlah: h.a.additive === 'sum', saring: c.a.tmFilter?.split(';').map((q) => q.split(',').map(Number)) };
    if (b.n === 'set') { const w = anak(b, 'to'); l.ke = w.i[0]?.a.val; l.warna = warnaDari(w); }
    else if (b.n === 'anim') { const tav = anak(b, 'tavLst'); l.tav = tav?.i.map((q) => ({ tm: persen(q.a.tm), v: rumus(anak(q, 'val')?.i[0]?.a.val ?? '0'), f: q.a.fmla && rumus(q.a.fmla) })); for (const q of ['from', 'to', 'by']) if (b.a[q] != null) l[q] = rumus(b.a[q]); l.diskret = b.a.calcmode === 'discrete'; }
    else if (b.n === 'animEffect') { const m = /^(\w+)(?:\((\w+)\))?/.exec(b.a.filter || 'fade'); l.f = m[1]; l.arg = m[2]; l.keluar = b.a.transition === 'out'; l.op = +(/opacity:\s*([\d.]+)/.exec(b.a.prLst || '')?.[1] ?? 1); }
    else if (b.n === 'animMotion') l.jalan = lintasan(b.a.path || 'M 0 0'); else if (b.n === 'animRot') l.sudut = +(b.a.by || 0) / 60000; else if (b.n === 'animScale') { for (const q of ['from', 'to', 'by']) { const w = anak(b, q); if (w) l[q] = [persen(w.a.x), persen(w.a.y)]; } }
    else if (b.n === 'animClr') { l.warna = warnaDari(anak(b, 'to')); const w = anak(anak(b, 'by'), 'hsl'); if (w) l.hsl = [+w.a.h / 60000, persen(w.a.s), persen(w.a.l)]; }
    laku.push(l);
  }
  // nama atribut ditulis sebagai isi teks, jadi diambil langsung dari XML
  const nama = [...x.matchAll(/<p:cBhvr\b[\s\S]*?<\/p:cBhvr>/g)].map((m) => [...m[0].matchAll(/<p:attrName>([^<]+)</g)].map((q) => q[1])); laku.forEach((l, i) => { l.attr = nama[i] || []; });
  const tm = it && anak(it, 'tmPct') ? persen(anak(it, 'tmPct').a.val) : 0, abs = it && anak(it, 'tmAbs') ? +anak(it, 'tmAbs').a.val : 0;
  r = { c: e.c, laku, accel: persen(akar.a.accel), decel: persen(akar.a.decel), balik: akar.a.autoRev === '1', lama: Math.max(1, ...laku.map((l) => l.mulai + l.dur * (l.balik ? 2 : 1))), dasar: e.ms || 0, skala: !!e.s, huruf: it ? { tm, abs } : null }; SIAP.set(x, r); return r;
}
const lengkung = (p, a, d) => { if (!a && !d) return p; const v = 1 / (1 - a / 2 - d / 2); return p < a ? p * p * v / (2 * a) : p > 1 - d ? 1 - (1 - p) * (1 - p) * v / (2 * d) : v * (p - a / 2); };
const saring = (p, s) => { if (!s) return p; let i = 1; while (i < s.length - 1 && s[i][0] < p) i++; const [a, b] = [s[i - 1], s[i]]; return a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (p - a[0]) / (b[0] - a[0] || 1))); };
// Keadaan pada t (ms sejak efek mulai; negatif = belum mulai). b: {x,y,w,h} pecahan slide (titik tengah).
export function keadaan(E, b, t, ms) {
  const s = { ada: 1, x: b.x, y: b.y, w: b.w, h: b.h, rot: 0, sk: 0, op: 1, saring: [], ry: 0, kx: 1, ky: 1, warna: null, gaya: null }, masuk = E.c === 'entrance'; if (t < 0) { s.ada = masuk ? 0 : 1; return s; }
  const k = E.skala && E.dasar && ms > 1 ? ms / E.dasar : 1; let T = t / k; if (E.balik && T > E.lama) T = Math.max(0, 2 * E.lama - T); T = lengkung(Math.min(1, T / E.lama), E.accel, E.decel) * E.lama + (T > E.lama ? 1e-6 : 0); let px = b.x, py = b.y, pr = 0;
  for (const l of E.laku) {
    let x = T - l.mulai; if (x < 0) continue; const D = l.dur * (l.balik ? 2 : 1), usai = x >= D; if (l.n === 'set') { const a = l.attr[0]; if (a === 'style.visibility') s.ada = l.ke === 'visible' ? 1 : 0; else if (a === 'style.opacity') s.op *= +l.ke; else if (a === 'style.rotation') pr = +l.ke || 0; else if (/color$/i.test(a)) (s.warna ||= []).push({ a, ke: l.warna, p: 1 }); else (s.gaya ||= {})[a] = l.ke; continue; }
    if (usai && l.lepas) continue; let p = usai ? (l.balik ? 0 : 1) : x / (l.dur || 1); if (p > 1) p = 2 - p; p = saring(lengkung(p, l.accel, l.decel), l.saring);
    if (l.n === 'anim') {
      const a = l.attr[0], v = { x: b.x, y: b.y, w: b.w, h: b.h, $: p }; let n;
      if (l.tav) { let i = 1; while (i < l.tav.length - 1 && l.tav[i].tm < p) i++; const A = l.tav[i - 1], B = l.tav[i] || A, q = l.diskret ? 0 : Math.max(0, Math.min(1, (p - A.tm) / (B.tm - A.tm || 1))), m = A.v(v) + (B.v(v) - A.v(v)) * q; n = A.f ? A.f({ ...v, $: m }) : m; }
      else { const d = { ppt_x: b.x, ppt_y: b.y, ppt_w: b.w, ppt_h: b.h, 'style.fontSize': 1 }[a] ?? 0, dari = l.from ? l.from(v) : d, ke = l.to ? l.to(v) : l.by ? dari + l.by(v) : d; n = dari + (ke - dari) * p; }
      if (a === 'ppt_x') px = l.jumlah || l.by ? px + n - b.x : n; else if (a === 'ppt_y') py = l.jumlah || l.by ? py + n - b.y : n; else if (a === 'ppt_w') s.w = n; else if (a === 'ppt_h') s.h = n; else if (a === 'style.rotation' || a === 'r') pr = l.jumlah ? pr + n : n; else if (a === 'xshear') s.sk += n; else if (a === '3d.view.rotation.y' || a === '3d.object.rotation.y') s.ry += n; else if (a === '3d.object.scale.x') s.kx *= n || 1; else if (a === '3d.object.scale.y') s.ky *= n || 1; else if (a === '3d.object.translation.y') s.y -= n * b.h; else if (a === 'style.fontSize') { s.kx *= n; s.ky *= n; } else if (a === 'style.opacity') s.op *= n;
    } else if (l.n === 'animEffect') { const q = l.keluar ? 1 - p : p; if (l.f === 'image') s.op *= l.op; else if (usai && !l.keluar) continue; else if (l.f === 'fade') s.op *= q; else s.saring.push([l.f, l.arg, q]); }
    else if (l.n === 'animMotion') { const [dx, dy] = l.jalan(p); s.x += dx; s.y += dy; } else if (l.n === 'animRot') s.rot += l.sudut * p;
    else if (l.n === 'animScale') { const a = l.from || [1, 1], c = l.to || (l.by ? [a[0] * l.by[0], a[1] * l.by[1]] : [1, 1]); s.kx *= a[0] + (c[0] - a[0]) * p; s.ky *= a[1] + (c[1] - a[1]) * p; }
    else if (l.n === 'animClr') for (const a of l.attr) (s.warna ||= []).push({ a, ke: l.warna, hsl: l.hsl, p });
  } s.x += px - b.x; s.y += py - b.y; s.rot += pr; return s;
}
export const lamaEfek = (E, ms, nHuruf = 1) => { const k = E.skala && E.dasar && ms > 1 ? ms / E.dasar : 1, L = E.lama * k * (E.balik ? 2 : 1); return L + (E.huruf && nHuruf > 1 ? (nHuruf - 1) * (E.huruf.abs * k || E.huruf.tm * E.dasar * k) : 0); };

// Potongan tampak (jalur clip-path) untuk filter animEffect. q = bagian yang tampak 0..1, ukuran piksel.
const acak = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, F = (n) => +n.toFixed(1), R = (x, y, w, h) => (w > .05 && h > .05 ? `M${F(x)} ${F(y)}h${F(w)}v${F(h)}h${F(-w)}z` : ''), jepit = (x) => Math.max(0, Math.min(1, x));
const juring = (cx, cy, r, a, b) => { let s = `M${F(cx)} ${F(cy)}`; const n = Math.max(2, Math.ceil((b - a) / .2)); for (let i = 0; i <= n; i++) { const u = a + (b - a) * i / n; s += `L${F(cx + r * Math.sin(u))} ${F(cy - r * Math.cos(u))}`; } return s + 'z'; };
const URUT = new Map(), urutan = (n) => { let u = URUT.get(n); if (!u) { const a = [...Array(n).keys()].sort((p, q) => acak(p) - acak(q)); u = []; a.forEach((x, i) => { u[x] = i / n; }); URUT.set(n, u); } return u; };
export function potongan(f, arg, q, w, h) {
  const cx = w / 2, cy = h / 2, penuh = R(0, 0, w, h), z = 1 - q; let s = '';
  if (f === 'box') s = arg === 'in' ? penuh + R(cx - cx * z, cy - cy * z, w * z, h * z) : R(cx - cx * q, cy - cy * q, w * q, h * q);
  else if (f === 'circle') { const e = (r) => { const a = w * .7072 * r, b = h * .7072 * r; return r > .001 ? `M${F(cx - a)} ${F(cy)}a${F(a)} ${F(b)} 0 1 0 ${F(2 * a)} 0a${F(a)} ${F(b)} 0 1 0 ${F(-2 * a)} 0z` : ''; }; s = arg === 'in' ? penuh + e(z) : e(q); }
  else if (f === 'diamond') { const e = (r) => `M${F(cx)} ${F(cy - h * r)}L${F(cx + w * r)} ${F(cy)}L${F(cx)} ${F(cy + h * r)}L${F(cx - w * r)} ${F(cy)}z`; s = arg === 'in' ? penuh + e(z) : e(q); }
  else if (f === 'plus') { const a = w * (arg === 'in' ? q / 2 : z / 2), b = h * (arg === 'in' ? q / 2 : z / 2); s = arg === 'in' ? R(0, 0, a, b) + R(w - a, 0, a, b) + R(0, h - b, a, b) + R(w - a, h - b, a, b) : `M${F(a)} 0H${F(w - a)}V${F(b)}H${F(w)}V${F(h - b)}H${F(w - a)}V${F(h)}H${F(a)}V${F(h - b)}H0V${F(b)}H${F(a)}z`; }
  else if (f === 'barn') s = arg === 'inVertical' ? R(0, 0, cx * q, h) + R(w - cx * q, 0, cx * q, h) : arg === 'outVertical' ? R(cx - cx * q, 0, w * q, h) : arg === 'inHorizontal' ? R(0, 0, w, cy * q) + R(0, h - cy * q, w, cy * q) : R(0, cy - cy * q, w, h * q);
  else if (f === 'blinds') for (let i = 0; i < 6; i++) s += arg === 'vertical' ? R(i * w / 6, 0, w / 6 * q, h) : R(0, i * h / 6, w, h / 6 * q);
  else if (f === 'checkerboard') { const a = arg === 'across', n = 8, m = 4; for (let j = 0; j < n; j++) for (let i = -1; i < m; i++) { const o = (i + (j % 2) * .5) / m, u = Math.max(0, o), v = Math.min(1, o + q / m); if (v > u) s += a ? R(u * w, j * h / n, (v - u) * w, h / n + .4) : R(j * w / n, u * h, w / n + .4, (v - u) * h); } }
  else if (f === 'randombar') { const n = 48, u = urutan(n); for (let i = 0; i < n; i++) if (u[i] < q) s += arg === 'vertical' ? R(i * w / n, 0, w / n + .4, h) : R(0, i * h / n, w, h / n + .4); }
  else if (f === 'dissolve') { const n = Math.max(8, Math.min(26, Math.round(w / 14))), m = Math.max(5, Math.min(18, Math.round(h / 14))), u = urutan(n * m); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) if (u[j * n + i] < q) s += R(i * w / n, j * h / m, w / n + .4, h / m + .4); }
  else if (f === 'strips') { const n = 14, kiri = /Right$/.test(arg || ''), atas = /^down/.test(arg || ''); for (let j = 0; j < n; j++) { const a = jepit(q * 2 - (atas ? j : n - 1 - j) / n) * w; s += R(kiri ? 0 : w - a, j * h / n, a, h / n + .4); } }
  else if (f === 'wheel') { const n = +arg || 1, r = Math.hypot(w, h); for (let i = 0; i < n; i++) if (q > 0) s += juring(cx, cy, r, i * 2 * Math.PI / n, (i + q) * 2 * Math.PI / n); } else if (f === 'wedge') { if (q > 0) s = juring(cx, cy, Math.hypot(w, h), -Math.PI * q, Math.PI * q); } else s = penuh;
  return s || 'M0 0h0v0h0z';
}
const ARAH = { left: 'to right', right: 'to left', up: 'to bottom', down: 'to top' };
// Terapkan keadaan ke elemen. g: { W, H: ukuran panggung (px), w, h: kotak gambar (px) }
export function terapkan(el, s, b, g) {
  const c = el.style; if (!s.ada) { if (c.visibility !== 'hidden') c.visibility = 'hidden'; return; } if (c.visibility) c.visibility = '';
  const dx = (s.x - b.x) * g.W, dy = (s.y - b.y) * g.H, kx = s.w / (b.w || 1e-6) * s.kx, ky = s.h / (b.h || 1e-6) * s.ky; let t = '';
  if (Math.abs(dx) > .01 || Math.abs(dy) > .01) t += `translate(${dx.toFixed(2)}px,${dy.toFixed(2)}px)`; if (s.ry) t += `perspective(${Math.round(g.W)}px) rotateY(${s.ry.toFixed(2)}deg)`; if (s.rot) t += ` rotate(${s.rot.toFixed(3)}deg)`; if (s.sk) t += ` skewX(${(-Math.atan(s.sk) * 57.3).toFixed(2)}deg)`; if (Math.abs(kx - 1) > 1e-4 || Math.abs(ky - 1) > 1e-4) t += ` scale(${kx.toFixed(4)},${ky.toFixed(4)})`;
  c.transform = t; c.opacity = s.op < .999 ? s.op.toFixed(3) : ''; let potong = '', topeng = '';
  for (const [f, a, q] of s.saring) { if (f === 'wipe') { const l = 16, e = q * (100 + l); topeng = `linear-gradient(${ARAH[a] || 'to right'},#000 ${(e - l).toFixed(2)}%,transparent ${e.toFixed(2)}%)`; } else potong = `path(evenodd,"${potongan(f, a, q, g.w, g.h)}")`; }
  c.clipPath = potong; c.webkitMaskImage = topeng; c.maskImage = topeng; if (s.warna || s.gaya || el._warna) warnai(el, s);
}
export function bersihkan(el) { for (const p of ['transform', 'opacity', 'clipPath', 'maskImage', 'webkitMaskImage', 'visibility', 'willChange']) el.style[p] = ''; if (el._warna) warnai(el, {}); }
const rgb = (s) => { const m = /(\d+)[, ]+(\d+)[, ]+(\d+)/.exec(s); return m ? [+m[1], +m[2], +m[3]] : null; };
const keHsl = ([r, g, b]) => { r /= 255; g /= 255; b /= 255; const a = Math.max(r, g, b), i = Math.min(r, g, b), l = (a + i) / 2, d = a - i, s = d ? d / (1 - Math.abs(2 * l - 1)) : 0, h = !d ? 0 : a === r ? ((g - b) / d + 6) % 6 : a === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, s, l]; };
// Penekanan warna: tulisan, isi bentuk, dan garis, dari warna asal ke warna tujuan.
function warnai(el, s) {
  if (!el._warna) { const isi = [], teks = [], garis = []; for (const n of el.querySelectorAll('text,path,ellipse,circle,rect')) { const c = getComputedStyle(n); if (n.closest('defs,clipPath')) continue; if (n.tagName === 'text') teks.push([n, 'fill', rgb(c.fill)]); else { if (rgb(c.fill)) isi.push([n, 'fill', rgb(c.fill)]); if (rgb(c.stroke)) garis.push([n, 'stroke', rgb(c.stroke)]); } } el._warna = { fillcolor: isi, 'style.color': teks, 'stroke.color': garis }; }
  for (const k in el._warna) for (const [n, p] of el._warna[k]) n.style[p] = '';
  for (const w of s.warna || []) for (const [n, p, a] of el._warna[w.a.toLowerCase()] || el._warna[w.a] || []) { if (!a) continue; if (w.hsl) { const [h, j, l] = keHsl(a); n.style[p] = `hsl(${h + w.hsl[0] * w.p} ${Math.max(0, Math.min(1, j + w.hsl[1] * w.p)) * 100}% ${Math.max(0, Math.min(1, l + w.hsl[2] * w.p)) * 100}%)`; } else { const c = el.closest('[data-tema]')?._tema?.[w.ke] || (/^[0-9a-f]{6}$/i.test(w.ke || '') ? '#' + w.ke : ''); if (c) n.style[p] = w.p >= 1 ? c : `color-mix(in srgb,${c} ${(w.p * 100).toFixed(1)}%,rgb(${a.join(' ')}))`; } }
  const g = s.gaya; for (const [n] of el._warna['style.color']) { n.style.fontWeight = g?.['style.fontWeight'] === 'bold' ? '700' : ''; n.style.fontStyle = g?.['style.fontStyle'] === 'italic' ? 'italic' : ''; n.style.textDecoration = g?.['style.textDecorationUnderline'] === 'true' ? 'underline' : ''; } if (!s.warna && !s.gaya) el._warna = null;
}
