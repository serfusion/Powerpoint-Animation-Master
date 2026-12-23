# PowerPoint Master

Tempel teks, jadi PowerPoint asli yang bisa diedit, lengkap dengan transisi dan animasi.
Semua dikerjakan di peramban: tanpa akun, dan berkas tidak pernah dikirim ke server.

**Buka:** https://superfal-dev.com/tools/powerpoint-master/ (tab Innovation)

![Layar utama](docs/awal.jpg)
![Studio](docs/studio.jpg)

## Isi

- **Masuk:** teks, Word, PDF, Excel, CSV, Markdown, PowerPoint lama, atau naskah dari ChatGPT, Gemini, dan Claude.
- **Gaya:** 18 gaya, tiap gaya punya beberapa warna, warna merek sendiri, 5 ukuran slide, dan 3 besar tulisan.
- **Gerak:** 48 transisi dan 203 animasi PowerPoint asli. Pratinjaunya memakai rumus yang sama dengan berkasnya.
- **Asli:** grafik, tabel, catatan pembicara, master slide, tema warna, dan hurufnya semua milik PowerPoint, bukan gambar.
- **Keluar:** PPTX, PDF, dan PNG.

## Menjalankan

Butuh Node 20 ke atas.

```bash
npm ci
npm run build
npm run buka
```

`npm run build` menghasilkan folder `hasil/`: situs statis yang siap dipasang di mana saja.

## Susunan

| Folder | Isi |
|---|---|
| `src/baca` | membaca teks dan berkas menjadi slide |
| `src/susun` | tata letak tiap jenis slide, grafik, dan penjaga keterbacaan |
| `src/gaya` | 18 gaya |
| `src/gerak`, `src/putar` | pilihan animasi, pemutar animasi, dan transisi (WebGL) |
| `src/pptx` | menulis berkas PowerPoint |
| `src/ui` | antarmuka; semua katanya (Indonesia dan Inggris) di `kata.js` |
| `data`, `huruf` | animasi, ikon, dan huruf (dibuat oleh `alat/`) |
| `uji` | pemeriksaan |

## Menguji

```bash
npm run uji
```

Itu menjalankan seluruh antarmuka di Chromium (butuh Playwright). Pemeriksaan lain, dijalankan satu per satu:

| Perintah | Yang diperiksa |
|---|---|
| `node uji/lembar.mjs <folder>` | tulisan tidak keluar dari kotaknya dan tidak terpotong, di semua gaya |
| `node uji/terbaca.mjs 169` | kontras setiap baris tulisan, diukur dari piksel |
| `node uji/efek.mjs` | semua animasi dan transisi |
| `node uji/naskah.mjs`, `ubah.mjs`, `berkas.mjs` | pembaca teks, ganti bentuk slide, pembaca berkas |
| `node uji/pptx.mjs <folder>` | menulis satu PowerPoint tiap gaya untuk dibuka dan diperiksa |

## Memasang ke portofolio

```bash
node bangun.mjs --ke ../portofolio/projects/portofolio/tools/powerpoint-master
```

## Terima kasih

Dibangun dengan mengacu pada [PPT Master](https://github.com/hugohe3/ppt-master) karya Hugo He (lisensi MIT).
Karya lain yang dipakai ada di [PIHAK-KETIGA.txt](PIHAK-KETIGA.txt).
