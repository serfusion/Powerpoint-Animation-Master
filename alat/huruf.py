#!/usr/bin/env python3
"""Siapkan huruf untuk PowerPoint Master.

Dari huruf Google Fonts (OFL / Apache 2.0) dibuat dua berkas per tebal:
  huruf/<Keluarga>-<Regular|Bold>.ttf    dipakai saat menyematkan huruf ke .pptx
  huruf/<Keluarga>-<Regular|Bold>.woff2  dipakai pratinjau di peramban
dan data/huruf.json: lebar tiap huruf + ukuran baris, supaya tata letak di
pratinjau sama dengan di PowerPoint (juga bisa dihitung tanpa peramban).

  python3 alat/huruf.py <folder berisi keluarga huruf asli>
"""
import json, os, sys, shutil
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset

ASAL = sys.argv[1]
SINI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KELUAR = os.path.join(SINI, 'huruf')

# keluarga: (folder, berkas reguler, sumbu reguler, berkas tebal, sumbu tebal)
KELUARGA = {
    'Inter Tight': ('intertight', 'InterTight[wght].ttf', {'wght': 400}, None, {'wght': 700}),
    'Plus Jakarta Sans': ('plusjakartasans', 'PlusJakartaSans[wght].ttf', {'wght': 500}, None, {'wght': 800}),
    'Outfit': ('outfit', 'Outfit[wght].ttf', {'wght': 400}, None, {'wght': 700}),
    'Space Grotesk': ('spacegrotesk', 'SpaceGrotesk[wght].ttf', {'wght': 400}, None, {'wght': 700}),
    'JetBrains Mono': ('jetbrainsmono', 'JetBrainsMono[wght].ttf', {'wght': 400}, None, {'wght': 700}),
    'Barlow': ('barlow', 'Barlow-Regular.ttf', None, 'Barlow-Bold.ttf', None),
    'Fraunces': ('fraunces', 'Fraunces[SOFT,WONK,opsz,wght].ttf', {'SOFT': 0, 'WONK': 0, 'opsz': 72, 'wght': 400}, None, {'SOFT': 0, 'WONK': 0, 'opsz': 72, 'wght': 700}),
    'Inter': ('inter', 'Inter[opsz,wght].ttf', {'opsz': 24, 'wght': 400}, None, {'opsz': 24, 'wght': 700}),
    'Bricolage Grotesque': ('bricolagegrotesque', 'BricolageGrotesque[opsz,wdth,wght].ttf', {'opsz': 48, 'wdth': 100, 'wght': 400}, None, {'opsz': 48, 'wdth': 100, 'wght': 700}),
    'DM Sans': ('dmsans', 'DMSans[opsz,wght].ttf', {'opsz': 24, 'wght': 400}, None, {'opsz': 24, 'wght': 700}),
    'Newsreader': ('newsreader', 'Newsreader[opsz,wght].ttf', {'opsz': 48, 'wght': 400}, None, {'opsz': 48, 'wght': 700}),
    'Archivo': ('archivo', 'Archivo[wdth,wght].ttf', {'wdth': 100, 'wght': 400}, None, {'wdth': 100, 'wght': 700}),
    'Archivo Black': ('archivoblack', 'ArchivoBlack-Regular.ttf', None, None, None),
    'Space Mono': ('spacemono', 'SpaceMono-Regular.ttf', None, 'SpaceMono-Bold.ttf', None),
    'Poppins': ('poppins', 'Poppins-Regular.ttf', None, 'Poppins-Bold.ttf', None),
    'Bevan': ('bevan', 'Bevan-Regular.ttf', None, None, None),
    'Crimson Pro': ('crimsonpro', 'CrimsonPro[wght].ttf', {'wght': 500}, None, {'wght': 700}),
    'Nunito': ('nunito', 'Nunito[wght].ttf', {'wght': 500}, None, {'wght': 800}),
    'Patrick Hand': ('patrickhand', 'PatrickHand-Regular.ttf', None, None, None),
    'Caveat': ('caveat', 'Caveat[wght].ttf', {'wght': 500}, None, {'wght': 700}),
    'Kalam': ('kalam', 'Kalam-Regular.ttf', None, 'Kalam-Bold.ttf', None),
    'Gaegu': ('gaegu', 'Gaegu-Regular.ttf', None, 'Gaegu-Bold.ttf', None),
    'Cormorant Garamond': ('cormorantgaramond', 'CormorantGaramond[wght].ttf', {'wght': 500}, None, {'wght': 700}),
    'EB Garamond': ('ebgaramond', 'EBGaramond[wght].ttf', {'wght': 500}, None, {'wght': 700}),
    'Jersey 20': ('jersey20', 'Jersey20-Regular.ttf', None, None, None),
}

UNI = list(range(0x20, 0x7F)) + list(range(0xA0, 0x180)) + [
    0x1E9E, 0x2010, 0x2011, 0x2012, 0x2013, 0x2014, 0x2018, 0x2019, 0x201A, 0x201C, 0x201D, 0x201E, 0x2020, 0x2022,
    0x2026, 0x2030, 0x2032, 0x2033, 0x2039, 0x203A, 0x2044, 0x20A9, 0x20AC, 0x20B9, 0x20BF, 0x2116, 0x2122, 0x2190,
    0x2191, 0x2192, 0x2193, 0x2196, 0x2197, 0x2198, 0x2199, 0x2202, 0x2206, 0x2211, 0x2212, 0x221A, 0x221E, 0x2248,
    0x2260, 0x2264, 0x2265, 0x25CF, 0x2713]


def namai(f, keluarga, tebal):
    """Nama keluarga polos (RIBBI) supaya cocok dengan typeface= di PowerPoint."""
    gaya = 'Bold' if tebal else 'Regular'
    n = f['name']
    hak = n.getDebugName(0) or ''
    lisensi = n.getDebugName(13) or ''
    url = n.getDebugName(14) or ''
    n.names = []
    ps = keluarga.replace(' ', '') + '-' + gaya
    for i, s in ((0, hak), (1, keluarga), (2, gaya), (3, ps + ';pptmaster'), (4, keluarga + ('' if not tebal else ' Bold')),
                 (5, 'Version 1.000'), (6, ps), (13, lisensi), (14, url)):
        if s:
            n.setName(s, i, 3, 1, 0x409)
    os2 = f['OS/2']
    os2.fsType = 0
    os2.usWeightClass = 700 if tebal else 400
    os2.fsSelection = (os2.fsSelection & ~0b1100001) | (0x20 if tebal else 0x40)
    f['head'].macStyle = 1 if tebal else 0


def seragam(f):
    """Tinggi baris semua huruf disamakan menjadi 1,2 x ukuran di hhea, typo, dan win.

    PowerPoint Windows, Mac, dan LibreOffice membaca tabel yang berbeda; dengan angka yang sama di semuanya, jarak baris di
    berkas .pptx persis seperti di pratinjau (lihat BARIS di src/inti/bentuk.js)."""
    hh, os2 = f['hhea'], f['OS/2']
    upm = f['head'].unitsPerEm
    naik, turun = round(.96 * upm), round(.24 * upm)
    hh.ascent, hh.descent, hh.lineGap = naik, -turun, 0
    os2.sTypoAscender, os2.sTypoDescender, os2.sTypoLineGap = naik, -turun, 0
    os2.usWinAscent, os2.usWinDescent = naik, turun
    os2.version = max(os2.version, 4)
    os2.fsSelection |= 0x80


def buat(jalur, sumbu, keluarga, tebal):
    f = TTFont(jalur)
    if sumbu:
        f = instancer.instantiateVariableFont(f, sumbu, inplace=False)
    o = subset.Options()
    o.layout_features = ['kern', 'liga', 'mark', 'mkmk', 'ccmp', 'locl']
    o.name_IDs = ['*']; o.notdef_outline = True; o.glyph_names = False; o.hinting = False
    o.drop_tables += ['STAT', 'DSIG', 'MVAR', 'HVAR', 'avar', 'fvar', 'gvar', 'cvar', 'meta']
    s = subset.Subsetter(o); s.populate(unicodes=UNI); s.subset(f)
    seragam(f)
    namai(f, keluarga, tebal)
    nama = keluarga.replace(' ', '') + ('-Bold' if tebal else '-Regular')
    ttf = os.path.join(KELUAR, nama + '.ttf')
    f.flavor = None; f.save(ttf)
    w = TTFont(ttf); w.flavor = 'woff2'; w.save(os.path.join(KELUAR, nama + '.woff2'))
    return ttf


def ukur(ttf):
    f = TTFont(ttf)
    upm = f['head'].unitsPerEm
    hh, os2 = f['hhea'], f['OS/2']
    tipo = bool(os2.fsSelection & 0x80)
    naik, turun, sela = (os2.sTypoAscender, -os2.sTypoDescender, os2.sTypoLineGap) if tipo else (hh.ascent, -hh.descent, hh.lineGap)
    cmap, hmtx = f.getBestCmap(), f['hmtx']
    lebar = {}
    for u in UNI:
        if u in cmap:
            lebar[u] = round(hmtx[cmap[u]][0] / upm * 1000)
    # ringkas: daftar lebar berurutan menurut kode huruf; 0x20..0x7E lalu 0xA0..0x17F lalu lainnya
    dasar = [lebar.get(u, -1) for u in list(range(0x20, 0x7F)) + list(range(0xA0, 0x180))]
    lain = {format(u, 'x'): lebar[u] for u in UNI if u >= 0x180 and u in lebar}
    kap = getattr(os2, 'sCapHeight', 0) or 700 / 1000 * upm
    return {'n': round(naik / upm, 4), 't': round(turun / upm, 4), 's': round(sela / upm, 4), 'k': round(kap / upm, 4), 'l': dasar, 'x': lain}


def utama():
    os.makedirs(KELUAR, exist_ok=True)
    os.makedirs(os.path.join(KELUAR, 'lisensi'), exist_ok=True)
    hasil = {}
    for kel, (fol, reg, sr, teb, st) in KELUARGA.items():
        d = os.path.join(ASAL, fol)
        a = buat(os.path.join(d, reg), sr, kel, False)
        hasil[kel] = {'r': ukur(a)}
        if teb or st:
            b = buat(os.path.join(d, teb or reg), st, kel, True)
            hasil[kel]['b'] = ukur(b)
        for l in ('OFL.txt', 'LICENSE.txt'):
            if os.path.exists(os.path.join(d, l)):
                shutil.copy(os.path.join(d, l), os.path.join(KELUAR, 'lisensi', kel.replace(' ', '') + '-' + l))
        print(kel, os.path.getsize(a) // 1024, 'KB', 'baris', round(hasil[kel]['r']['n'] + hasil[kel]['r']['t'] + hasil[kel]['r']['s'], 3))
    with open(os.path.join(SINI, 'data', 'huruf.json'), 'w') as fo:
        json.dump(hasil, fo, separators=(',', ':'))
    print('data/huruf.json', os.path.getsize(os.path.join(SINI, 'data', 'huruf.json')) // 1024, 'KB')


utama()
