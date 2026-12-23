#!/usr/bin/env python3
"""Ringkas katalog gerak ppt-master (lisensi MIT, (c) Hugo He) menjadi data/gerak.json.

  python3 alat/gerak.py <folder skills/ppt-master/scripts dari repo hugohe3/ppt-master>

Isi: 203 animasi (53 masuk, 33 penekanan, 64 jalur, 53 keluar) dan 48 transisi, dengan XML asli PowerPoint.
"""
import json, os, re, sys
import xml.etree.ElementTree as ET
S = sys.argv[1]
sys.path.insert(0, S)
import pptx_transitions as T  # noqa: E402
SINI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = json.load(open(os.path.join(S, 'pptx_animation_presets.json')))


ET.register_namespace('p', 'http://schemas.openxmlformats.org/presentationml/2006/main')
ET.register_namespace('a', 'http://schemas.openxmlformats.org/drawingml/2006/main')


def rapi(x):
    """Awalan nama seragam (p:, a:), tanpa spasi, tanpa id/spid (diisi ulang saat menulis)."""
    e = ET.fromstring(x)
    for n in e.iter():
        n.text = n.text.strip() if n.text and n.text.strip() else None
        n.tail = None
        if n.tag.endswith('}cTn'):
            n.attrib.pop('id', None)
        n.attrib.pop('spid', None)
    x = ET.tostring(e, encoding='unicode').replace(' />', '/>')
    x = re.sub(r' xmlns:\w+="[^"]*"', '', x)
    return x.replace('黑体', '+mj-lt')  # huruf bawaan "Change Font" diganti huruf judul tema


anim = []
for e in P['effects']:
    o = {}
    for k, v in (e.get('effect_options') or {}).items():
        if isinstance(v.get('values'), dict):
            o[k] = {'d': v['default'], 'v': {n: rapi(x) for n, x in v['values'].items()}}
        elif k != 'relative':
            o[k] = {'d': v.get('default'), 't': v.get('type')}
    d = {'k': e['key'], 'n': e['name'], 'c': e['category'], 'id': e['preset_id'], 'ms': e['default_duration_ms'],
         's': 1 if e.get('duration_scalable') else 0, 'x': rapi(e['row_xml'])}
    if o:
        d['o'] = o
        for v in o.values():  # nilai bawaan sudah ada di x
            if 'v' in v and v['v'].get(v['d']) == d['x']:
                v['v'][v['d']] = 0
    anim.append(d)

trans = []
for k in T.NATIVE_TRANSITION_KEYS:
    d = T.describe_transition_effect(k)
    opsi = d['effect_options']
    def inti(o=None):
        x = T.create_transition_xml(k, duration=1.0, effect_options=o or None)
        x = re.sub(r'>\s+<', '><', x.strip())
        m = re.search(r'<p:transition[^>]*>(.*?)</p:transition>', x, re.S)
        r = re.search(r'Requires="([^"]+)"', x)
        return m.group(1).strip(), (r.group(1) if r else '')
    isi, butuh = inti()
    t = {'k': k, 'n': d['name'], 'c': d['category'], 'x': isi}
    if butuh:
        t['r'] = butuh
    o = {}
    for n, v in opsi.items():
        o[n] = {'d': v['default'], 'v': {}}
        for w in v['values']:
            try:
                y = inti({n: w})[0]
            except Exception:
                continue
            o[n]['v'][json.dumps(w) if isinstance(w, bool) else w] = 0 if y == isi else y
    if o:
        t['o'] = o
    trans.append(t)

s = json.dumps({'a': anim, 't': trans}, ensure_ascii=False, separators=(',', ':'))
open(os.path.join(SINI, 'data', 'gerak.json'), 'w').write(s)
print(len(anim), 'animasi,', len(trans), 'transisi,', len(s) // 1024, 'KB')
