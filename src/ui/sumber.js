// Bahan yang dimuat saat dibutuhkan: data gerak, ikon, huruf untuk PowerPoint, gambar milik pengguna.
import { inflateSync, strFromU8 } from 'fflate';
import { pasangKatalog, adaKatalog } from '../gerak/katalog.js';
import { simpanGambar, ambilGambar } from './simpan.js';
const ALAMAT = globalThis.PPM_ALAMAT || {}; // { nama: 'data/x.bin?v=…' } diisi index.html
const ingat = new Map(); export const sekali = (k, f) => { if (!ingat.has(k)) ingat.set(k, f().catch((e) => { ingat.delete(k); throw e; })); return ingat.get(k); };
const biner = async (n) => { for (let i = 0; ; i++) { try { const r = await fetch(ALAMAT[n] || n); if (!r.ok) throw new Error(`${n} ${r.status}`); return new Uint8Array(await r.arrayBuffer()); } catch (e) { if (i > 1) throw e; await new Promise((o) => setTimeout(o, 500 * (i + 1))); } } };
const json = async (n) => JSON.parse(strFromU8(inflateSync(await biner(n))));
export const muatGerak = () => sekali('gerak', async () => { pasangKatalog(await json('data/gerak.bin')); return true; }); export { adaKatalog };
const IKON = {}; export const muatIkon = (gaya) => sekali('ikon-' + gaya, async () => { IKON[gaya] = await json(`data/ikon-${gaya}.bin`); return true; });
export const hurufPptx = (kel, tebal) => { const n = `huruf/${kel.replace(/ /g, '')}-${tebal ? 'Bold' : 'Regular'}.ttf`; return sekali(n, () => biner(n)); };
export const muatPdf = () => sekali('pdf', async () => { const L = await import(new URL(ALAMAT['pdf/pdf.js'] || 'pdf/pdf.js', document.baseURI).href); L.GlobalWorkerOptions.workerSrc = new URL(ALAMAT['pdf/pdf.worker.js'] || 'pdf/pdf.worker.js', document.baseURI).href; return L; });

// ---- gambar: dikecilkan dan dijadikan PNG/JPEG supaya dibaca semua versi PowerPoint
const G = new Map();
async function pasangGambar(g) { const b = new Blob([g.bytes], { type: g.mime }), url = URL.createObjectURL(b), el = new Image(); el.src = url; await el.decode(); const o = { ...g, url, el, w: el.naturalWidth, h: el.naturalHeight }; G.set(g.id, o); return o; }
export async function terimaGambar(g) {
  const url = URL.createObjectURL(new Blob([g.bytes], { type: g.mime })); try {
    const m = new Image(); m.src = url; await m.decode(); let w = m.naturalWidth || 1200, h = m.naturalHeight || 800; const k = Math.min(1, 2200 / Math.max(w, h)); if (k < 1 || !['image/png', 'image/jpeg'].includes(g.mime) || g.bytes.length > 3e6) { w = Math.round(w * k); h = Math.round(h * k); const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(m, 0, 0, w, h); let bening = false; if (g.mime !== 'image/jpeg' && g.mime !== 'image/bmp') { const q = document.createElement('canvas'); q.width = q.height = 40; const z = q.getContext('2d', { willReadFrequently: true }); z.drawImage(m, 0, 0, 40, 40); const d = z.getImageData(0, 0, 40, 40).data; for (let i = 3; i < d.length; i += 4) if (d[i] < 250) { bening = true; break; } } const mime = bening ? 'image/png' : 'image/jpeg', b = await new Promise((r) => c.toBlob(r, mime, .9)); g = { ...g, bytes: new Uint8Array(await b.arrayBuffer()), mime }; }
    const o = { id: g.id, bytes: g.bytes, mime: g.mime, nama: g.nama || 'gambar' }; await simpanGambar(o); return await pasangGambar(o);
  } finally { URL.revokeObjectURL(url); }
}
export async function siapkanGambar(deck) { await Promise.all([...new Set(deck.slides.map((s) => s.gambar).filter(Boolean))].map(async (id) => { if (G.has(id)) return; const g = await ambilGambar(id); if (g) await pasangGambar(g).catch(() => 0); })); }
export const sumber = { ikon: (n, gaya) => IKON[gaya]?.[n], gambar: (id) => G.get(id) };
export const adaIkon = (gaya) => !!IKON[gaya];
