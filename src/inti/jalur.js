// Pembaca jalur SVG: semua perintah diubah menjadi M, L, C, Z mutlak supaya bisa ditulis sebagai bentuk asli PowerPoint.
const B = (n, k = 2) => { const s = (+n).toFixed(k); return s.includes('.') ? s.replace(/\.?0+$/, '') : s; };
export function busurKeKubik(x1, y1, rx, ry, rot, besar, arah, x2, y2) {
  if (!rx || !ry) return [[x1, y1, x2, y2, x2, y2]];
  const f = rot * Math.PI / 180, c = Math.cos(f), s = Math.sin(f), dx = (x1 - x2) / 2, dy = (y1 - y2) / 2;
  const xp = c * dx + s * dy, yp = -s * dx + c * dy; rx = Math.abs(rx); ry = Math.abs(ry);
  const l = xp * xp / (rx * rx) + yp * yp / (ry * ry); if (l > 1) { rx *= Math.sqrt(l); ry *= Math.sqrt(l); }
  let q = (rx * rx * ry * ry - rx * rx * yp * yp - ry * ry * xp * xp) / (rx * rx * yp * yp + ry * ry * xp * xp);
  q = Math.sqrt(Math.max(0, q)) * (besar === arah ? -1 : 1);
  const cxp = q * rx * yp / ry, cyp = -q * ry * xp / rx, cx = c * cxp - s * cyp + (x1 + x2) / 2, cy = s * cxp + c * cyp + (y1 + y2) / 2;
  const sudut = (ux, uy, vx, vy) => { const d = Math.acos(Math.max(-1, Math.min(1, (ux * vx + uy * vy) / (Math.hypot(ux, uy) * Math.hypot(vx, vy))))); return ux * vy - uy * vx < 0 ? -d : d; };
  const t1 = sudut(1, 0, (xp - cxp) / rx, (yp - cyp) / ry); let dt = sudut((xp - cxp) / rx, (yp - cyp) / ry, (-xp - cxp) / rx, (-yp - cyp) / ry);
  if (!arah && dt > 0) dt -= 2 * Math.PI; if (arah && dt < 0) dt += 2 * Math.PI;
  const n = Math.max(1, Math.ceil(Math.abs(dt) / (Math.PI / 2) - 1e-6)), d = dt / n, k = 4 / 3 * Math.tan(d / 4), out = [];
  for (let i = 0; i < n; i++) {
    const a = t1 + i * d, b = a + d, e = (ca, sa) => [c * rx * ca - s * ry * sa + cx, s * rx * ca + c * ry * sa + cy];
    const p1 = e(Math.cos(a) - k * Math.sin(a), Math.sin(a) + k * Math.cos(a)), p2 = e(Math.cos(b) + k * Math.sin(b), Math.sin(b) - k * Math.cos(b)), p = e(Math.cos(b), Math.sin(b));
    out.push([...p1, ...p2, ...p]);
  }
  return out;
}
export function uraiJalur(d) {
  const t = d.match(/[a-zA-Z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) || []; let i = 0, c = '', x = 0, y = 0, sx = 0, sy = 0, px = 0, py = 0, pc = ''; const out = [];
  // bendera busur boleh menempel ("a5 5 0 01.5"): pisahkan sendiri
  const angka = () => parseFloat(t[i++]);
  const bendera = () => { const s = t[i]; if (/^[01]/.test(s) && s.length > 1) { t[i] = s.slice(1); return +s[0]; } i++; return +s; };
  while (i < t.length) {
    if (/[a-zA-Z]/.test(t[i])) c = t[i++]; const r = c === c.toLowerCase(), C = c.toUpperCase(), ox = r ? x : 0, oy = r ? y : 0;
    if (C === 'Z') { out.push(['Z']); x = sx; y = sy; pc = 'Z'; continue; }
    if (C === 'M') { x = ox + angka(); y = oy + angka(); sx = x; sy = y; out.push(['M', x, y]); c = r ? 'l' : 'L'; }
    else if (C === 'L') { x = ox + angka(); y = oy + angka(); out.push(['L', x, y]); }
    else if (C === 'H') { x = ox + angka(); out.push(['L', x, y]); }
    else if (C === 'V') { y = oy + angka(); out.push(['L', x, y]); }
    else if (C === 'C' || C === 'S') {
      let a, b; if (C === 'C') { a = ox + angka(); b = oy + angka(); } else { a = pc === 'C' ? 2 * x - px : x; b = pc === 'C' ? 2 * y - py : y; }
      const e = ox + angka(), f = oy + angka(), g = ox + angka(), h = oy + angka(); out.push(['C', a, b, e, f, g, h]); px = e; py = f; x = g; y = h; pc = 'C'; continue;
    } else if (C === 'Q' || C === 'T') {
      let a, b; if (C === 'Q') { a = ox + angka(); b = oy + angka(); } else { a = pc === 'Q' ? 2 * x - px : x; b = pc === 'Q' ? 2 * y - py : y; }
      const g = ox + angka(), h = oy + angka(); out.push(['C', x + 2 / 3 * (a - x), y + 2 / 3 * (b - y), g + 2 / 3 * (a - g), h + 2 / 3 * (b - h), g, h]); px = a; py = b; x = g; y = h; pc = 'Q'; continue;
    } else if (C === 'A') {
      const rx = angka(), ry = angka(), ro = angka(), la = bendera(), sw = bendera(), g = ox + angka(), h = oy + angka();
      for (const k of busurKeKubik(x, y, rx, ry, ro, la, sw, g, h)) out.push(['C', ...k]); x = g; y = h;
    } else throw new Error('perintah jalur tidak dikenal: ' + c);
    pc = C;
  }
  return out;
}
export const tulisJalur = (p, k = 1) => p.map((a) => a[0] + a.slice(1).map((n) => B(n, k)).join(' ')).join('').replace(/ -/g, '-');

// Bagian-bagian berkas SVG sederhana (path, circle, rect, polygon) beserta tembus pandangnya.
export function bagianSvg(svg) {
  const out = []; const op = (s) => { const m = /opacity="([\d.]+)"/.exec(s); return m ? +m[1] : 1; };
  for (const m of svg.matchAll(/<(path|circle|rect|polygon)\b([^>]*)>/g)) {
    const a = (n) => { const q = new RegExp(`\\b${n}="([^"]*)"`).exec(m[2]); return q ? q[1] : null; };
    if (a('fill') === 'none') continue; let d;
    if (m[1] === 'path') d = a('d');
    else if (m[1] === 'circle') { const [x, y, r] = ['cx', 'cy', 'r'].map((n) => +a(n)); d = `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`; }
    else if (m[1] === 'rect') { const [x, y, w, h] = ['x', 'y', 'width', 'height'].map((n) => +(a(n) || 0)), r = +(a('rx') || 0); d = r ? `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z` : `M${x} ${y}h${w}v${h}h${-w}z`; }
    else d = 'M' + a('points').trim().split(/\s+/).join(' ') + 'z';
    out.push({ d, o: op(m[2]) });
  }
  return out;
}

// Bentuk kotak pembatas jalur (titik kendali ikut dihitung; cukup untuk penempatan).
export function batasJalur(p) {
  let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
  for (const s of p) for (let i = 1; i < s.length; i += 2) { a = Math.min(a, s[i]); c = Math.max(c, s[i]); b = Math.min(b, s[i + 1]); d = Math.max(d, s[i + 1]); }
  return [a, b, c, d];
}
