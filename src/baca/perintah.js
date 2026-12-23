// Perintah untuk ChatGPT, Gemini, atau Claude supaya jawabannya langsung bisa dijadikan slide.
export function perintahAI({ topik, untuk, jumlah = 12, bahasa = 'id' }) {
  if (bahasa === 'en') return `Write a presentation script about: ${topik || '[topic]'}
${untuk ? `Audience: ${untuk}\n` : ''}Length: about ${jumlah} slides. Language: English.

Use exactly this format, with nothing before or after it:

# Presentation title
One short subtitle
~ Name or date

## Slide title
- **Point**: one short sentence
- **Point**: one short sentence
- **Point**: one short sentence
Notes: what the speaker says here

Rules:
- Each ## is one slide. A slide title is a short statement, 8 words at most.
- 3 to 5 items per slide, 12 words at most per item.
- Use # Section name to open a new section.
- Vary the slides. Add a tag after the title: {steps} for a process (numbered list), {timeline} for dates (- 2024 | Event | details), {numbers} for key figures (- 85% | Label | details), {compare} for two sides (two ### subheadings with items below each), {cycle}, {pyramid}, {funnel}, {hub}, {swot}.
- For a chart, write a table under ## Title {chart columns} or {chart line} or {chart donut}: | Year | Value | then the rows. Use real figures only and name the source in Notes.
- For a quote: > Sentence — Name
- Bold one key phrase with **…** where it helps.
- End with: # Closing sentence {closing}`;
  return `Tulis naskah presentasi tentang: ${topik || '[topik]'}
${untuk ? `Penonton: ${untuk}\n` : ''}Panjang: sekitar ${jumlah} slide. Bahasa: Indonesia yang mudah dipahami.

Pakai persis format ini, tanpa kalimat pembuka atau penutup lain:

# Judul presentasi
Satu subjudul pendek
~ Nama atau tanggal

## Judul slide
- **Poin**: satu kalimat pendek
- **Poin**: satu kalimat pendek
- **Poin**: satu kalimat pendek
Catatan: yang diucapkan pembicara di slide ini

Aturan:
- Setiap ## adalah satu slide. Judul slide berupa pernyataan pendek, paling banyak 8 kata.
- 3 sampai 5 butir per slide, paling banyak 12 kata per butir.
- Pakai # Nama bab untuk membuka bab baru.
- Buat slide yang beragam. Tambahkan tanda sesudah judul: {langkah} untuk proses (daftar bernomor), {linimasa} untuk tanggal (- 2024 | Peristiwa | penjelasan), {angka} untuk angka penting (- 85% | Label | penjelasan), {banding} untuk dua sisi (dua subjudul ### dengan butir di bawahnya), {siklus}, {piramida}, {corong}, {pusat}, {swot}.
- Untuk grafik, tulis tabel di bawah ## Judul {grafik kolom} atau {grafik garis} atau {grafik donat}: | Tahun | Nilai | lalu barisnya. Pakai angka yang nyata saja dan sebutkan sumbernya di Catatan.
- Untuk kutipan: > Kalimat — Nama
- Tebalkan satu frasa penting dengan **…** bila perlu.
- Akhiri dengan: # Kalimat penutup {penutup}`;
}
