// Transisi dan animasi asli PowerPoint (p:transition dan p:timing).
import { NS } from './dasar.js';
import { animasi, transisi, varian } from '../gerak/katalog.js';

export function transisiXml(t, o = {}) {
  if (!t && !o.ganti) return ''; const adv = o.ganti ? ` advTm="${Math.round(o.ganti * 1000)}"` : ''; if (!t) return `<p:transition${adv}/>`;
  const e = transisi(t.k); if (!e) return ''; const x = varian(e, t.o), ns = e.r || 'p14', spd = t.ms >= 1000 ? 'slow' : 'med', biasa = e.r ? '<p:fade/>' : x;
  return `<mc:AlternateContent xmlns:mc="${NS.mc}"><mc:Choice xmlns:${ns}="${NS[ns]}" Requires="${ns}"><p:transition spd="${spd}"${ns === 'p14' ? '' : ` xmlns:p14="${NS.p14}"`} p14:dur="${t.ms}"${adv}>${x}</p:transition></mc:Choice><mc:Fallback><p:transition spd="${spd}"${adv}>${biasa}</p:transition></mc:Fallback></mc:AlternateContent>`;
}
// Skala lama: semua dur dan delay dalam satu efek dikalikan bersama (dur 1 = seketika, tetap).
function efekXml(e, { ms, o, tunda }, spid, jenis, node, no) {
  let x = varian(e, o), pertama = true, lama = e.ms || 0; const k = e.s && lama && ms > 1 ? ms / lama : 1, S = (n) => (+n <= 1 ? n : String(Math.max(1, Math.round(+n * k))));
  x = x.replace(/<p:cTn\b[^>]*>/g, (t) => {
    if (pertama) { pertama = false; t = t.replace(/nodeType="[^"]*"/, `nodeType="${node}"`); if (jenis !== 'sp' && jenis !== 'grafik') t = t.replace(/ grpId="[^"]*"/, ''); }
    return t.replace(/ id="[^"]*"/, '').replace('<p:cTn', `<p:cTn id="${no()}"`).replace(/ dur="(\d+)"/, (_, n) => ` dur="${S(n)}"`);
  });
  if (jenis !== 'sp') x = x.replace(/<p:iterate\b[\s\S]*?<\/p:iterate>/g, '');
  let c = 0; x = x.replace(/<p:cond delay="(\d+)"/g, (_, n) => `<p:cond delay="${c++ ? S(n) : tunda}"`);
  return `<p:par>${x.replace(/<p:spTgt\s*(?:spid="[^"]*")?\s*(\/?)>/g, `<p:spTgt spid="${spid}"$1>`)}</p:par>`;
}
// grup dari rencanaSlide; peta: id objek -> { id: spid, jenis: 'sp'|'grp'|'pic'|'grafik'|'tabel' }
export function waktuXml(grup, peta) {
  grup = grup.map((g) => ({ ...g, isi: g.isi.filter((e) => peta.has(e.id) && animasi(e.k)) })).filter((g) => g.isi.length); if (!grup.length) return '';
  let id = 3; const no = () => id++, bangun = new Map(); const isi = grup.map((g, gi) => {
    const luar = no(), dalam = no(), auto = !g.klik, baris = g.isi.map((e, i) => { const s = peta.get(e.id); if (s.jenis === 'sp' || s.jenis === 'grafik') bangun.set(s.id, s); return efekXml(animasi(e.k), e, s.id, s.jenis, i ? 'withEffect' : g.klik ? 'clickEffect' : 'afterEffect', no); }).join('');
    return `<p:par><p:cTn id="${luar}" fill="hold"><p:stCondLst><p:cond delay="indefinite"/>${auto && gi === 0 ? '<p:cond evt="onBegin" delay="0"><p:tn val="2"/></p:cond>' : ''}</p:stCondLst><p:childTnLst><p:par><p:cTn id="${dalam}" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>${baris}</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>`;
  }).join('');
  const bld = [...bangun.values()].map((s) => (s.jenis === 'grafik' ? `<p:bldGraphic spid="${s.id}" grpId="0"><p:bldAsOne/></p:bldGraphic>` : `<p:bldP spid="${s.id}" grpId="0"${s.isi ? ' animBg="1"' : ''}/>`)).join('');
  return `<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst><p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>${isi}</p:childTnLst></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst><p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq></p:childTnLst></p:cTn></p:par></p:tnLst>${bld ? `<p:bldLst>${bld}</p:bldLst>` : ''}</p:timing>`;
}
