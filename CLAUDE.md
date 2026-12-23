# Catatan untuk Claude: repo PowerPoint Master

Pemilik berbahasa Indonesia. Jawab singkat dan jelas. Alatnya ada di https://superfal-dev.com/tools/powerpoint-master/ (tab Innovation,
daftar umum, tidak dikunci). Komentar, nama fungsi, dan commit di repo ini berbahasa Indonesia; ikuti gayanya. Repo ini **publik**:
jangan menulis kunci atau data pribadi.

## Alur setiap ada perubahan
1. Ubah `src/`, lalu `npm ci && npm run build` (hasilnya `hasil/`, tidak ikut commit).
2. Uji: `npm run uji`, dan sesuai yang diubah `uji/lembar.mjs`, `uji/terbaca.mjs` (lima ukuran: 169, 43, 11, 916, a4), `uji/efek.mjs`,
   `uji/naskah.mjs`, `uji/ubah.mjs`, `uji/berkas.mjs`. Lihat juga tangkapan layarnya dengan mata, di komputer dan di HP.
3. Pasang: `node bangun.mjs --ke <portofolio>/projects/portofolio/tools/powerpoint-master`, lalu commit dan push repo **portofolio** ke
   `main`, dan tutup jawaban dengan perintah VPS yang ada di CLAUDE.md repo itu.

## Yang harus dijaga (permintaan pemilik)
- **Semua tulisan besar**: antarmuka paling kecil 20px, sasaran sentuh paling kecil 44px (diperiksa `uji/jalan.mjs`).
- **Gerak halus dan nyaman dilihat lama**: ikuti repo `serfusion/bang-motion` (pegas, morph, kartu bertumpuk). Pegas hanya dari
  `src/ui/alat.js`, dan hormati `prefers-reduced-motion`.
- **Kata sedikit, menu datar**: tidak ada menu di dalam menu, tidak ada penjelasan panjang. Teks dua bahasa di `src/ui/kata.js`.
- **PowerPoint tetap asli**: grafik, tabel, dan judul harus bisa diedit di PowerPoint; jangan diganti gambar.
- Tulisan di slide selalu terbaca: `src/susun/jaga.js` mengatur warna dan menggeser hiasan, untuk semua gaya dan warna pilihan orang.
- Kredit PPT Master dan lisensi di `PIHAK-KETIGA.txt` tetap ada.
