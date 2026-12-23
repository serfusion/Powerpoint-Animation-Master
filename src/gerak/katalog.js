// Katalog 203 animasi dan 48 transisi PowerPoint (data/gerak.json, dari ppt-master).
let A = new Map(), T = new Map();
export function pasangKatalog(j) { A = new Map(j.a.map((x) => [x.k, x])); T = new Map(j.t.map((x) => [x.k, x])); }
export const adaKatalog = () => A.size > 0;
export const animasi = (k) => A.get(k), transisi = (k) => T.get(k), semuaAnimasi = () => [...A.values()], semuaTransisi = () => [...T.values()];
// XML efek sesuai pilihannya (misalnya arah); pilihan yang tidak dikenal kembali ke bawaan.
export function varian(e, o) { if (o) for (const n in o) { const p = e.o?.[n]; if (p?.v && String(o[n]) !== String(p.d) && p.v[o[n]]) return p.v[o[n]]; } return e.x; }
// Lama transisi bawaan (milidetik): dibuat tenang, tidak selama bawaan PowerPoint.
export const LAMA = { morph: 1200, fade: 700, push: 900, wipe: 900, split: 1000, reveal: 1600, cut: 100, random_bars: 900, shape: 1000, uncover: 900, cover: 900, flash: 900, fall_over: 1500, drape: 1800, curtains: 2600, wind: 1800, prestige: 1800, fracture: 1700, crush: 1700, peel_off: 1300, page_curl: 1300, airplane: 1500, origami: 1500, dissolve: 1000, checkerboard: 1300, blinds: 1200, clock: 1100, ripple: 1500, honeycomb: 2400, glitter: 2200, vortex: 2400, shred: 1700, switch: 1300, flip: 1200, gallery: 1400, cube: 1200, doors: 1300, box: 1400, comb: 1000, zoom: 1100, random: 1000, pan: 900, ferris_wheel: 1300, conveyor: 1400, rotate: 1200, window: 1300, orbit: 1400, fly_through: 1000 };
