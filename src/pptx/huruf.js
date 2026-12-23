// Huruf ditanam ke berkas PowerPoint (.fntdata = pembungkus EOT tanpa kompresi), jadi tampilannya sama di komputer mana pun.
export function bungkusEot(ttf) {
  const b = ttf instanceof Uint8Array ? ttf : new Uint8Array(ttf), v = new DataView(b.buffer, b.byteOffset, b.byteLength), n = v.getUint16(4), T = {};
  for (let i = 0; i < n; i++) { const o = 12 + i * 16; T[String.fromCharCode(...b.subarray(o, o + 4))] = [v.getUint32(o + 8), v.getUint32(o + 12)]; }
  const os = T['OS/2'][0], hd = T.head[0], nm = T.name[0], nama = {}, jml = v.getUint16(nm + 2), isi = nm + v.getUint16(nm + 4);
  for (let i = 0; i < jml; i++) { const o = nm + 6 + i * 12; if (v.getUint16(o) !== 3) continue; const id = v.getUint16(o + 6), p = v.getUint16(o + 8), s = isi + v.getUint16(o + 10); let t = ''; for (let j = 0; j < p; j += 2) t += String.fromCharCode(v.getUint16(s + j)); nama[id] ??= t; }
  const teks = [nama[1] || '', nama[2] || '', nama[5] || '', nama[4] || ''], pj = 82 + teks.reduce((a, t) => a + 2 + t.length * 2 + 2, 0) + 2, out = new Uint8Array(pj + b.length), w = new DataView(out.buffer); let o = 0;
  const u32 = (x) => { w.setUint32(o, x >>> 0, true); o += 4; }, u16 = (x) => { w.setUint16(o, x, true); o += 2; }, u8 = (x) => { out[o++] = x; };
  u32(out.length); u32(b.length); u32(0x00020001); u32(0); for (let i = 0; i < 10; i++) u8(b[os + 32 + i]); u8(1); u8(v.getUint16(os + 62) & 1); u32(v.getUint16(os + 4)); u16(0); u16(0x504C);
  for (let i = 0; i < 4; i++) u32(v.getUint32(os + 42 + i * 4)); for (let i = 0; i < 2; i++) u32(v.getUint16(os) >= 1 ? v.getUint32(os + 78 + i * 4) : 1 - i); u32(v.getUint32(hd + 8)); for (let i = 0; i < 4; i++) u32(0); u16(0);
  for (const t of teks) { u16(t.length * 2); for (const c of t) u16(c.charCodeAt(0)); u16(0); } u16(0); out.set(b, o); if (o !== pj) throw new Error('EOT ' + o + ' ' + pj); return out;
}
