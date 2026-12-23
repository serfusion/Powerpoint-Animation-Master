// Grafik dan tabel asli PowerPoint: datanya bisa diedit lewat Excel, warnanya mengikuti tema.
import { zipSync, strToU8 } from 'fflate';
import { NS, KEPALA, X, warna, isian, ukuranTeks, alineaXml, cNv, letak } from './dasar.js';
import { uraiGaya } from '../inti/ukur.js';
import { diAtas, hexWarna, uraiWarna, keRgb, keHex } from '../inti/warna.js';

const kolomXl = (i) => { let s = ''; for (i++; i; i = Math.floor((i - 1) / 26)) s = String.fromCharCode(65 + (i - 1) % 26) + s; return s; };
// Buku kerja kecil: baris pertama judul kolom, kolom pertama kategori.
export function bukuKerja(baris) {
  const sel = (v, r, c) => (v == null || v === '' ? '' : typeof v === 'number' && isFinite(v) ? `<c r="${kolomXl(c)}${r + 1}"><v>${v}</v></c>` : `<c r="${kolomXl(c)}${r + 1}" t="inlineStr"><is><t xml:space="preserve">${X(v)}</t></is></c>`);
  const n = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', T = 'application/vnd.openxmlformats-officedocument.spreadsheetml.', U = (s) => strToU8(KEPALA + s);
  return zipSync({
    '[Content_Types].xml': U(`<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${T}sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${T}worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="${T}styles+xml"/></Types>`),
    '_rels/.rels': U(`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${NS.r}/officeDocument" Target="xl/workbook.xml"/></Relationships>`),
    'xl/workbook.xml': U(`<workbook xmlns="${n}" xmlns:r="${NS.r}"><sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets></workbook>`),
    'xl/_rels/workbook.xml.rels': U(`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${NS.r}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${NS.r}/styles" Target="styles.xml"/></Relationships>`),
    'xl/styles.xml': U(`<styleSheet xmlns="${n}"><fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/></cellXfs></styleSheet>`),
    'xl/worksheets/sheet1.xml': U(`<worksheet xmlns="${n}"><sheetData>${baris.map((b, r) => `<row r="${r + 1}">${b.map((v, c) => sel(v, r, c)).join('')}</row>`).join('')}</sheetData></worksheet>`),
  }, { level: 6 });
}

const tx = (u, c, K, b = 0) => `<c:txPr><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr sz="${ukuranTeks(u, K)}" b="${b}">${isian(c)}<a:latin typeface="+mn-lt"/><a:ea typeface="+mn-ea"/><a:cs typeface="+mn-cs"/></a:defRPr></a:pPr><a:endParaRPr lang="${K.lang}"/></a:p></c:txPr>`;
const KOSONG = '<c:spPr><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr>';
export function grafikXml(o, K, kit) {
  const G = o.grafik, op = G.opsi, seri = G.seri, kat = G.kategori, n = kat.length, m = seri.length, W = kit.g.grafik.warna, w = (i) => W[i % W.length], u = op.u, lingkar = G.jenis === 'donat' || G.jenis === 'pai';
  const semua = seri.flatMap((s) => s.nilai).filter((v) => v != null), bulatSemua = semua.every((v) => Number.isInteger(v)), fmt = (bulatSemua ? '#,##0' : semua.every((v) => Number.isInteger(+(v * 10).toFixed(6))) ? '#,##0.0' : '#,##0.00') + (G.satuan === '%' ? '"%"' : '');
  const kolom = (c) => `Sheet1!$${kolomXl(c)}$2:$${kolomXl(c)}$${n + 1}`;
  const nama = (i) => `<c:tx><c:strRef><c:f>Sheet1!$${kolomXl(i + 1)}$1</c:f><c:strCache><c:ptCount val="1"/><c:pt idx="0"><c:v>${X(seri[i].nama || (K.lang === 'en-US' ? 'Series ' : 'Data ') + (i + 1))}</c:v></c:pt></c:strCache></c:strRef></c:tx>`;
  const catXml = `<c:cat><c:strRef><c:f>${kolom(0)}</c:f><c:strCache><c:ptCount val="${n}"/>${kat.map((k, i) => `<c:pt idx="${i}"><c:v>${X(k)}</c:v></c:pt>`).join('')}</c:strCache></c:strRef></c:cat>`;
  const val = (i) => `<c:val><c:numRef><c:f>${kolom(i + 1)}</c:f><c:numCache><c:formatCode>General</c:formatCode><c:ptCount val="${n}"/>${seri[i].nilai.slice(0, n).map((v, j) => (v == null ? '' : `<c:pt idx="${j}"><c:v>${+v}</c:v></c:pt>`)).join('')}</c:numCache></c:numRef></c:val>`;
  const lbl = (pos, c, b = 1, persen = 0, uu = u) => `<c:dLbls><c:numFmt formatCode="${persen ? '0%' : X(fmt)}" sourceLinked="0"/>${KOSONG}${tx(uu, c, K, b)}${pos ? `<c:dLblPos val="${pos}"/>` : ''}<c:showLegendKey val="0"/><c:showVal val="${persen ? 0 : 1}"/><c:showCatName val="0"/><c:showSerName val="0"/><c:showPercent val="${persen}"/><c:showBubbleSize val="0"/></c:dLbls>`;
  const tanpaLabel = '<c:dLbls><c:showLegendKey val="0"/><c:showVal val="0"/><c:showCatName val="0"/><c:showSerName val="0"/><c:showPercent val="0"/><c:showBubbleSize val="0"/></c:dLbls>';
  const letakM = (q, dalam) => (q ? `<c:layout><c:manualLayout>${dalam ? '<c:layoutTarget val="inner"/>' : ''}<c:xMode val="edge"/><c:yMode val="edge"/><c:x val="${N((q[0] - o.x) / o.w)}"/><c:y val="${N((q[1] - o.y) / o.h)}"/><c:w val="${N(q[2] / o.w)}"/><c:h val="${N(q[3] / o.h)}"/></c:manualLayout></c:layout>` : '<c:layout/>'), N = (v) => Math.max(0, Math.min(1, v)).toFixed(5);
  const ln = (c, t) => `<a:ln w="${Math.round(t * K.emu)}" cap="rnd">${isian(c)}<a:round/></a:ln>`, s = kit.s;
  let isi = '', legenda = '';
  if (lingkar) {
    const donat = G.jenis === 'donat', v = seri[0].nilai.map((x) => Math.max(0, x || 0)), tot = v.reduce((a, b) => a + b, 0) || 1;
    const dl = `<c:dLbls>${v.map((x, i) => (x / tot <= .055 ? `<c:dLbl><c:idx val="${i}"/><c:delete val="1"/></c:dLbl>` : `<c:dLbl><c:idx val="${i}"/><c:numFmt formatCode="0%" sourceLinked="0"/>${KOSONG}${tx(u * 1.12, diAtas(w(i), K.pal), K, 1)}${donat ? '' : '<c:dLblPos val="ctr"/>'}<c:showLegendKey val="0"/><c:showVal val="0"/><c:showCatName val="0"/><c:showSerName val="0"/><c:showPercent val="1"/><c:showBubbleSize val="0"/></c:dLbl>`)).join('')}<c:numFmt formatCode="0%" sourceLinked="0"/>${KOSONG}${tx(u * 1.12, 'fg', K, 1)}<c:showLegendKey val="0"/><c:showVal val="0"/><c:showCatName val="0"/><c:showSerName val="0"/><c:showPercent val="1"/><c:showBubbleSize val="0"/><c:showLeaderLines val="0"/></c:dLbls>`;
    const ser = `<c:ser><c:idx val="0"/><c:order val="0"/>${nama(0)}${kat.map((_, i) => `<c:dPt><c:idx val="${i}"/><c:bubble3D val="0"/><c:spPr>${isian(w(i))}${ln('bg', 4 * s)}</c:spPr></c:dPt>`).join('')}${dl}${catXml}${val(0)}</c:ser>`;
    isi = donat ? `<c:doughnutChart><c:varyColors val="1"/>${ser}<c:firstSliceAng val="0"/><c:holeSize val="60"/></c:doughnutChart>` : `<c:pieChart><c:varyColors val="1"/>${ser}<c:firstSliceAng val="0"/></c:pieChart>`;
    legenda = `<c:legend><c:legendPos val="r"/>${letakM(op.leg)}<c:overlay val="0"/>${tx(op.uK || u, 'fg', K)}</c:legend>`;
  } else {
    const dat = G.jenis === 'batang', tum = G.jenis === 'tumpuk', garis = G.jenis === 'garis' || G.jenis === 'area', S = op.S, sp = (i) => `<c:spPr>${isian(w(i))}<a:ln><a:noFill/></a:ln></c:spPr>`, ax = '<c:axId val="111111111"/><c:axId val="222222222"/>';
    if (!garis) {
      isi = `<c:barChart><c:barDir val="${dat ? 'bar' : 'col'}"/><c:grouping val="${tum ? 'stacked' : 'clustered'}"/><c:varyColors val="0"/>${seri.map((_, i) => `<c:ser><c:idx val="${i}"/><c:order val="${i}"/>${nama(i)}${sp(i)}<c:invertIfNegative val="0"/>${tum ? lbl('ctr', diAtas(w(i), K.pal), 1, 0, u * .92) : op.label ? lbl('outEnd', 'fg') : tanpaLabel}${catXml}${val(i)}</c:ser>`).join('')}<c:gapWidth val="${tum ? 72 : dat ? 61 : m > 1 ? Math.round(28 / 72 * m * 100) : 79}"/>${tum ? '<c:overlap val="100"/>' : m > 1 ? '<c:overlap val="-6"/>' : ''}${ax}</c:barChart>`;
    } else {
      const area = G.jenis === 'area';
      if (area) isi += `<c:areaChart><c:grouping val="standard"/><c:varyColors val="0"/>${seri.map((_, i) => `<c:ser><c:idx val="${i}"/><c:order val="${i}"/>${nama(i)}<c:spPr>${isian({ g: [[0, w(i) + '/45'], [100, w(i) + '/5']], sudut: 90 })}<a:ln><a:noFill/></a:ln></c:spPr>${tanpaLabel}${catXml}${val(i)}</c:ser>`).join('')}${ax}</c:areaChart>`;
      const g = area ? m : 0;
      isi += `<c:lineChart><c:grouping val="standard"/><c:varyColors val="0"/>${seri.map((_, i) => `<c:ser><c:idx val="${g + i}"/><c:order val="${g + i}"/>${nama(i)}<c:spPr>${ln(w(i), 5 * s)}</c:spPr><c:marker><c:symbol val="circle"/><c:size val="${Math.max(5, Math.min(40, Math.round(14 * s * K.emu / 12700)))}"/><c:spPr>${isian('bg')}<a:ln w="${Math.round(4 * s * K.emu)}">${isian(w(i))}</a:ln></c:spPr></c:marker>${op.label ? lbl('t', 'fg') : tanpaLabel}${catXml}${val(i)}<c:smooth val="0"/></c:ser>`).join('')}<c:marker val="1"/>${ax}</c:lineChart>`;
    }
    const kisi = `<c:majorGridlines><c:spPr><a:ln w="${Math.round(1.5 * s * K.emu)}">${isian(kit.g.grafik.kisi)}</a:ln></c:spPr></c:majorGridlines>`;
    isi += `<c:catAx><c:axId val="111111111"/><c:scaling><c:orientation val="${dat ? 'maxMin' : 'minMax'}"/></c:scaling><c:delete val="0"/><c:axPos val="${dat ? 'l' : 'b'}"/><c:numFmt formatCode="General" sourceLinked="0"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="low"/><c:spPr><a:ln w="${Math.round(1.5 * s * K.emu)}">${isian('fg/35')}</a:ln></c:spPr>${tx(op.uK || u, 'fg', K)}<c:crossAx val="222222222"/><c:crosses val="autoZero"/><c:auto val="1"/><c:lblAlgn val="ctr"/><c:lblOffset val="100"/><c:noMultiLvlLbl val="0"/></c:catAx>`;
    isi += `<c:valAx><c:axId val="222222222"/><c:scaling><c:orientation val="minMax"/><c:max val="${+S.atas.toFixed(6)}"/><c:min val="${+S.bawah.toFixed(6)}"/></c:scaling><c:delete val="${op.label ? 1 : 0}"/><c:axPos val="${dat ? 't' : 'l'}"/>${kisi}<c:numFmt formatCode="${X(fmt)}" sourceLinked="0"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/><c:spPr><a:ln><a:noFill/></a:ln></c:spPr>${tx(u * .95, 'fg2', K)}<c:crossAx val="111111111"/><c:crosses val="${dat ? 'max' : 'autoZero'}"/><c:crossBetween val="between"/><c:majorUnit val="${+S.langkah.toFixed(6)}"/></c:valAx>`;
    if (op.ket) legenda = `<c:legend><c:legendPos val="t"/>${G.jenis === 'area' ? seri.map((_, i) => `<c:legendEntry><c:idx val="${i}"/><c:delete val="1"/></c:legendEntry>`).join('') : ''}${''}<c:overlay val="0"/>${tx(u, 'fg', K)}</c:legend>`;
  }
  const xml = `${KEPALA}<c:chartSpace xmlns:c="${NS.c}" xmlns:a="${NS.a}" xmlns:r="${NS.r}"><c:date1904 val="0"/><c:roundedCorners val="0"/><c:chart><c:autoTitleDeleted val="1"/><c:plotArea>${letakM(op.plot, true)}${isi}${KOSONG}</c:plotArea>${legenda}<c:plotVisOnly val="1"/><c:dispBlanksAs val="gap"/></c:chart>${KOSONG}${tx(u, 'fg', K)}<c:externalData r:id="rId1"><c:autoUpdate val="0"/></c:externalData></c:chartSpace>`;
  return { xml, xlsx: bukuKerja([['', ...seri.map((q, i) => q.nama || 'Data ' + (i + 1))], ...kat.map((k, i) => [k, ...seri.map((q) => q.nilai[i])])]) };
}
export const bingkaiGrafik = (o, K, rId, alt, catat) => `<p:graphicFrame><p:nvGraphicFramePr>${cNv(K, o.nama, { alt, catat })}<p:cNvGraphicFramePr><a:graphicFrameLocks noGrp="1"/></p:cNvGraphicFramePr><p:nvPr/></p:nvGraphicFramePr>${letak(o, K, 'p:xfrm')}<a:graphic><a:graphicData uri="${NS.c}"><c:chart xmlns:c="${NS.c}" r:id="${rId}"/></a:graphicData></a:graphic></p:graphicFrame>`;

const padat = (c, dasar, pal) => { const a = uraiWarna(c).a, x = keRgb(hexWarna(c, pal)), y = keRgb(hexWarna(dasar, pal)); return keHex(x.map((v, i) => v * a + y[i] * (1 - a))); };
export function tabelXml(o, K, alt, catat) {
  const T = { ...o.tabel, warna: { ...o.tabel.warna, garis: o.tabel.warna.garis && padat(o.tabel.warna.garis, 'bg', K.pal), belang: o.tabel.warna.belang && uraiWarna(o.tabel.warna.isi).a > .95 && uraiWarna(o.tabel.warna.belang).a < 1 ? padat(o.tabel.warna.belang, o.tabel.warna.isi, K.pal) : o.tabel.warna.belang } }, E = (v) => Math.round(v * K.emu), G = T.warna, sp = E(T.sisip), ls = (n, c, t) => `<a:${n} w="${c ? E(t) : 0}">${c ? isian(c) : '<a:noFill/>'}</a:${n}>`, s = o.bentuk[0], y0 = o.y;
  const sel = (isi, r, i) => {
    const t = { u: T.u, b: !r || i === 0 ? 1 : 0, f: 'i', c: r ? 'fg' : G.kepalaC, lh: 1.2, jarak: 0, spasi: 0, rata: T.angka[i] ? 'r' : 'l', jangkar: 't' }, latar = !r ? G.kepala : r % 2 === 0 && G.belang ? G.belang : G.isi;
    return `<a:tc><a:txBody><a:bodyPr/><a:lstStyle/>${alineaXml({ isi: uraiGaya(isi ?? '') }, 0, t, K)}</a:txBody><a:tcPr marL="${sp}" marR="${sp}" marT="${E(4)}" marB="${E(4)}" anchor="ctr">${ls('lnL')}${ls('lnR')}${ls('lnT', r > 1 || (r === 1 && !G.belang) ? G.garis : null, 1.5)}${ls('lnB', r && r < T.baris.length ? G.garis : null, 1.5)}${isian(latar)}</a:tcPr></a:tc>`;
  };
  const f = { ...o, x: s.x, y: y0, w: s.w, h: s.h };
  return `<p:graphicFrame><p:nvGraphicFramePr>${cNv(K, o.nama, { alt, catat })}<p:cNvGraphicFramePr><a:graphicFrameLocks noGrp="1"/></p:cNvGraphicFramePr><p:nvPr/></p:nvGraphicFramePr>${letak(f, K, 'p:xfrm')}<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table"><a:tbl><a:tblPr firstRow="1" bandRow="1"/><a:tblGrid>${T.lebar.map((w) => `<a:gridCol w="${E(w)}"/>`).join('')}</a:tblGrid>${[T.kepala, ...T.baris].map((b, r) => `<a:tr h="${E(T.tinggi[r])}">${T.kepala.map((_, i) => sel(b[i], r, i)).join('')}</a:tr>`).join('')}</a:tbl></a:graphicData></a:graphic></p:graphicFrame>`;
}
