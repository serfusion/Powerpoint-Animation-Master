import { swiss, lembut, kaca, teknologi, cetakBiru, majalah } from './a.js';
import { foto, data, brutal, memphis, zine, poster } from './b.js';
import { kertas, sketsa, tinta, papan, lukisan, piksel } from './c.js';
export const GAYA = [lembut, swiss, kaca, majalah, kertas, teknologi, memphis, foto, sketsa, data, poster, cetakBiru, brutal, papan, zine, tinta, lukisan, piksel];
export const cariGaya = (id) => GAYA.find((g) => g.id === id) || GAYA[0];
