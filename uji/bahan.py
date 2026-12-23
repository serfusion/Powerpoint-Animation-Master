# Membuat berkas contoh (Word, Excel, PowerPoint) untuk uji pembaca: python3 uji/bahan.py <folder>
import sys, os, datetime, io
from docx import Document; from docx.shared import Pt, Inches; from docx.enum.text import WD_ALIGN_PARAGRAPH
import openpyxl; from openpyxl.styles import Font
from pptx import Presentation; from pptx.util import Inches as I, Pt as P2; from pptx.chart.data import CategoryChartData; from pptx.enum.chart import XL_CHART_TYPE
from PIL import Image, ImageDraw
F = sys.argv[1]; os.makedirs(F, exist_ok=True); g = Image.new('RGB', (900, 600), (40, 120, 110)); d = ImageDraw.Draw(g)
for i in range(30): d.ellipse([i * 30, i * 18, i * 30 + 160, i * 18 + 160], fill=(40 + i * 7, 150 - i * 2, 90 + i * 4))
g.save(F + '/foto.jpg', quality=88)
# 1. Word dengan gaya Heading
D = Document(); D.add_heading('Rencana Koperasi Tani Makmur', 0); D.add_paragraph('Usulan kerja tahun 2027', style='Subtitle')
D.add_heading('Latar belakang', 1); D.add_paragraph('Petani di tiga desa masih menjual hasil panen sendiri-sendiri. Harga jual jatuh saat panen raya karena tidak ada gudang. Koperasi menyatukan penjualan supaya harga lebih baik. Anggota juga memperoleh pupuk dengan harga grosir.')
D.add_heading('Tujuan', 1)
for a, b in (('Harga adil', 'penjualan bersama ke pembeli besar'), ('Gudang', 'menyimpan gabah hingga harga membaik'), ('Pupuk murah', 'pembelian grosir untuk semua anggota')):
    p = D.add_paragraph(style='List Bullet'); p.add_run(a).bold = True; p.add_run(': ' + b)
D.add_heading('Tahapan kerja', 1)
for s in ('Mendata anggota di tiga desa', 'Menyewa gudang di Desa Sukamaju', 'Membuka pembelian pupuk bersama', 'Menjual panen pertama'): D.add_paragraph(s, style='List Number')
D.add_heading('Perkiraan pendapatan', 1); T = D.add_table(rows=1, cols=2); T.rows[0].cells[0].text = 'Tahun'; T.rows[0].cells[1].text = 'Pendapatan (juta)'
for a, b in (('2024', '120'), ('2025', '185'), ('2026', '260'), ('2027', '410')): r = T.add_row().cells; r[0].text = a; r[1].text = b
D.add_heading('Lokasi gudang', 1); D.add_picture(F + '/foto.jpg', width=Inches(5)); D.add_paragraph('Gudang berada di tepi jalan provinsi dan muat 80 ton gabah.')
D.save(F + '/koperasi.docx')
# 2. Word tanpa gaya: hanya paragraf tebal (makalah sekolah)
D = Document()
def t(s, b=False, c=False):
    p = D.add_paragraph(); r = p.add_run(s); r.bold = b
    if c: p.alignment = WD_ALIGN_PARAGRAPH.CENTER
t('MAKALAH PENCEMARAN AIR SUNGAI', True, True); t('Disusun oleh kelompok 3', False, True); t('BAB I', True, True); t('PENDAHULUAN', True, True); t('1.1 Latar Belakang', True)
t('Air sungai dipakai warga untuk mandi dan mencuci. Limbah rumah tangga dan pabrik kecil membuat mutunya turun setiap tahun. Penelitian ini mengamati tiga titik di sepanjang sungai selama dua bulan.')
t('1.2 Tujuan', True); t('- Mengukur mutu air di tiga titik'); t('- Menemukan sumber pencemaran'); t('- Menyusun usulan untuk kelurahan')
t('BAB II', True, True); t('PEMBAHASAN', True, True); t('2.1 Hasil pengukuran', True); t('Titik hilir paling tercemar dengan kadar oksigen 2,1 mg/L. Titik tengah masih layak untuk irigasi. Titik hulu paling jernih dan aman untuk mencuci.')
t('BAB III', True, True); t('KESIMPULAN', True, True); t('Pencemaran terutama berasal dari limbah rumah tangga di hilir.')
D.save(F + '/makalah.docx')
# 3. Excel: ringkasan, bulanan, daftar panjang
W = openpyxl.Workbook(); w = W.active; w.title = 'Omzet 2026'; w.append(['Bulan', 'Omzet', 'Biaya'])
for i in range(8): w.append([datetime.date(2026, i + 1, 1), 42e6 + i * 5.5e6, 30e6 + i * 2.1e6]); w.cell(row=i + 2, column=1).number_format = 'mmm yyyy'; w.cell(row=i + 2, column=2).number_format = '"Rp"#,##0'
w = W.create_sheet('Porsi'); w.append(['Produk', 'Porsi'])
for a, b in (('Kopi', .46), ('Teh', .22), ('Roti', .18), ('Lainnya', .14)): w.append([a, b]); w.cell(row=w.max_row, column=2).number_format = '0%'
w = W.create_sheet('Cabang'); w.append(['Cabang', 'Kota', 'Penjualan', 'Karyawan'])
for i in range(20): w.append([f'Cabang {i + 1}', ['Bandung', 'Bogor', 'Depok'][i % 3], 1000 + (i * 737) % 900, 4 + i % 7])
W.save(F + '/data.xlsx')
# 4. PowerPoint lama
Q = Presentation(); s = Q.slides.add_slide(Q.slide_layouts[0]); s.shapes.title.text = 'Pelatihan Guru Digital'; s.placeholders[1].text = 'Dinas Pendidikan, semester ganjil'
s = Q.slides.add_slide(Q.slide_layouts[1]); s.shapes.title.text = 'Mengapa perlu'; b = s.placeholders[1].text_frame; b.text = 'Murid sudah terbiasa dengan gawai'
for x in ('Materi daring makin lengkap', 'Laporan nilai menjadi lebih cepat'): b.add_paragraph().text = x
s.notes_slide.notes_text_frame.text = 'Ceritakan pengalaman sekolah percontohan.'
s = Q.slides.add_slide(Q.slide_layouts[2]); s.shapes.title.text = 'Bagian dua'; s.placeholders[1].text = 'Hasil tahun lalu'
s = Q.slides.add_slide(Q.slide_layouts[5]); s.shapes.title.text = 'Jumlah peserta'; c = CategoryChartData(); c.categories = ['2022', '2023', '2024', '2025', '2026']; c.add_series('Peserta', (40, 95, 180, 260, 410)); s.shapes.add_chart(XL_CHART_TYPE.LINE, I(1), I(2), I(8), I(4.5), c)
s = Q.slides.add_slide(Q.slide_layouts[5]); s.shapes.title.text = 'Biaya'; tb = s.shapes.add_table(4, 2, I(1), I(2), I(8), I(3)).table
for i, (a, b) in enumerate((('Pos', 'Keterangan'), ('Laptop', 'Pinjaman dinas'), ('Internet', 'Paket sekolah'), ('Pelatih', 'Guru inti'))): tb.cell(i, 0).text = a; tb.cell(i, 1).text = b
s = Q.slides.add_slide(Q.slide_layouts[5]); s.shapes.title.text = 'Suasana kelas'; s.shapes.add_picture(F + '/foto.jpg', I(2), I(2), I(6))
s = Q.slides.add_slide(Q.slide_layouts[6]); x = s.shapes.add_textbox(I(1), I(.5), I(8), I(1)).text_frame; x.text = 'Tiga dukungan'
for i, (a, b) in enumerate((('Modul', 'Disusun bersama guru inti tiap bulan.'), ('Pendamping', 'Satu pendamping untuk lima sekolah.'), ('Forum', 'Tempat bertanya setiap hari Jumat.'))):
    s.shapes.add_textbox(I(1), I(2 + i * 1.5), I(3), I(.6)).text_frame.text = a; s.shapes.add_textbox(I(1), I(2.6 + i * 1.5), I(7), I(.7)).text_frame.text = b
Q.save(F + '/pelatihan.pptx')
open(F + '/suara.csv', 'w').write('Kecamatan;Suara\nCiputat;"12.400"\nPamulang;"18.250"\nSerpong;"9.800"\n')
open(F + '/catatan.md', 'w').write('# Resep Sukses Warung\nUntuk pemula\n\n## Tiga hal penting\n- **Rasa**: konsisten setiap hari\n- **Harga**: cocok dengan sekitar\n- **Lokasi**: mudah dilihat\n')
