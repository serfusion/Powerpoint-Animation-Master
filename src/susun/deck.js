// Dari deck (isi + pilihan gaya) menjadi adegan siap gambar per slide.
import { cariGaya } from '../gaya/indeks.js';
import { KANVAS, buatKit, susunSlide } from './tata.js';
import { paletDari } from '../inti/warna.js';
import { polos } from '../inti/ukur.js';

export function paletDeck(deck) {
  const g = cariGaya(deck.gaya); if (deck.palet === 'sendiri' && deck.warna) return { ...paletDari(deck.warna, g.palet[0]), n: 'Warna sendiri' };
  return g.palet[deck.palet | 0] || g.palet[0];
}
export function bahanDeck(deck) {
  const g = cariGaya(deck.gaya), pal = paletDeck(deck), kanvas = KANVAS[deck.kanvas] || KANVAS[169], n = deck.slides.length;
  let bagian = '', bab = 0, isi = 0; const info = deck.slides.map((s, i) => {
    if (s.tipe === 'bab') { bagian = polos(s.judul); bab++; } if (s.tipe === 'penutup') bagian = '';
    const jenisIsi = !['sampul', 'bab', 'penutup', 'kutipan'].includes(s.tipe); if (jenisIsi) isi++;
    return { nomor: i + 1, total: n, maju: n > 1 ? i / (n - 1) : 0, bagian: s.tipe === 'bab' ? '' : bagian, nomorBab: bab, urutIsi: isi };
  });
  return { g, pal, kanvas, F: g.huruf, info, judulDeck: polos(deck.slides[0]?.tipe === 'sampul' ? deck.slides[0].judul : deck.judul || ''), bahasa: deck.bahasa || 'id' };
}
export function adegan(deck, i, B = bahanDeck(deck)) {
  const s = deck.slides[i], f = B.info[i], k = buatKit(B.g, B.pal, B.kanvas, B.F, { ...f, judulDeck: B.judulDeck, bahasa: B.bahasa, besar: deck.besar || 1 });
  const a = susunSlide(k, s.tipe === 'bab' ? { ...s, nomor: f.nomorBab } : s, f.urutIsi); a.kit = k; a.slide = s; return a;
}
export const susunDeck = (deck) => { const B = bahanDeck(deck); return deck.slides.map((_, i) => adegan(deck, i, B)); };
