// Penyimpanan di perangkat (IndexedDB): proyek dan gambar. Tidak ada yang dikirim ke server.
let buka; const DB = () => (buka ||= new Promise((ok, no) => { const r = indexedDB.open('powerpoint-master', 1); r.onupgradeneeded = () => { const d = r.result; d.createObjectStore('proyek', { keyPath: 'id' }); d.createObjectStore('gambar', { keyPath: 'id' }); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); r.onblocked = () => no(new Error('blokir')); }));
const pakai = async (toko, cara, f) => { try { const d = await DB(); return await new Promise((ok, no) => { const x = d.transaction(toko, cara), r = f(x.objectStore(toko)); x.oncomplete = () => ok(r?.result); x.onerror = x.onabort = () => no(x.error); }); } catch { return undefined; } };
export const simpanProyek = (p) => pakai('proyek', 'readwrite', (s) => s.put(p)), ambilProyek = (id) => pakai('proyek', 'readonly', (s) => s.get(id)), simpanGambar = (g) => pakai('gambar', 'readwrite', (s) => s.put(g)), ambilGambar = (id) => pakai('gambar', 'readonly', (s) => s.get(id));
export const daftarProyek = async () => ((await pakai('proyek', 'readonly', (s) => s.getAll())) || []).sort((a, b) => b.waktu - a.waktu);
const idGambar = (deck) => new Set(deck.slides.map((s) => s.gambar).filter(Boolean));
// Menghapus proyek beserta gambar yang tidak dipakai proyek lain.
export async function hapusProyek(id) { const semua = await daftarProyek(), p = semua.find((x) => x.id === id); await pakai('proyek', 'readwrite', (s) => s.delete(id)); if (!p) return; const dipakai = new Set(semua.filter((x) => x.id !== id).flatMap((x) => [...idGambar(x.deck)])); for (const g of idGambar(p.deck)) if (!dipakai.has(g)) await pakai('gambar', 'readwrite', (s) => s.delete(g)); }
// Paling banyak 12 proyek terakhir yang disimpan.
export async function rapikanProyek() { for (const p of (await daftarProyek()).slice(12)) await hapusProyek(p.id); }
export const ingat = { ambil: (k, b) => { try { return localStorage.getItem(k) ?? b; } catch { return b; } }, simpan: (k, v) => { try { localStorage.setItem(k, v); } catch { /* mode privat */ } } };
