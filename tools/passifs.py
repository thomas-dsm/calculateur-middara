# Extrait les passifs (nom + description) des cartes ennemis Large Cards V1.2.
# Usage : py tools/passifs.py "<dossier Large Cards>" tools/ennemis_passifs.json
# Un titre en Cinzel-Bold ~10 pt à gauche est une capacité ; s'il a un coût en SP (chiffre OptimaLTStd-Black 9 pt
# à sa gauche), c'est une capacité active, sinon un passif. Les passifs s'arrêtent à la première question de
# comportement (OptimaLTStd-Black 8.5 pt) ou à la première capacité active. Le gras du texte est gardé en **...**.
import sys, json, re
import pymupdf
sys.stdout.reconfigure(encoding="utf-8")
root, out = sys.argv[1], sys.argv[2]
SETS = [('ic', '1 Intelligent Combatant Cards/Intelligent Combatant Cards 1p2 optimized.pdf', None),
        ('as', '2 Assemblage Command Cards/Assemblage Command Cards 1p2 optimized.pdf', None),
        ('co', '3 Conduit Cards/Conduit Cards 1p2 optimized.pdf', None),
        ('hd', '4 Hidden Large Cards/Hidden Large Cards 1p2 optimized.pdf', {0, 1, 90, 91})]
res = {}
for cat, f, skip in SETS:
    d = pymupdf.open(root + '/' + f); n = 0
    for i in range(0, d.page_count, 2):
        if skip and i in skip: continue
        n += 1; cid = f'{cat}-{n:02d}'
        spans = []
        for b in d[i].get_text('dict')['blocks']:
            for l in b.get('lines', []):
                for s in l['spans']:
                    if s['text'].strip() or s['text'] == ' ':
                        spans.append((s['origin'][1], s['bbox'][0], s['font'], s['size'], s['text']))
        left = [s for s in spans if s[1] < 262]
        heads = [s for s in left if s[2].startswith('Cinzel-Bold') and s[3] >= 9.5 and s[1] >= 30]
        titles = []
        for s in sorted(heads, key=lambda s: (s[0], s[1])):
            if titles and abs(titles[-1][0] - s[0]) < 2: titles[-1] = (titles[-1][0], titles[-1][1], s[2], s[3], titles[-1][4] + s[4])
            elif 30 < s[1] < 45: titles.append(s)
        titles = [t for t in titles if not re.match(r'\s*(Conviction|Casting)', t[4])]
        costs = [s for s in left if 'Black' in s[2] and abs(s[3] - 9) < .3 and s[1] < 30]
        quest = [s[0] for s in left if 'Black' in s[2] and abs(s[3] - 8.5) < .3]
        active = [t[0] for t in titles if any(abs(c[0] - t[0]) < 4 for c in costs)]
        stop = min(quest + active + [9999])
        passive = [t for t in titles if t[0] < stop - 2]
        bottom = min([s[0] for s in spans if re.fullmatch(r'\s*(CONVICTION:|H)\s*', s[4]) and s[3] < 9] + [stop, 9999])
        items = []
        for k, t in enumerate(passive):
            y1 = passive[k + 1][0] if k + 1 < len(passive) else min(stop, bottom)
            body = [s for s in left if t[0] + 3 < s[0] < y1 - 3 and s[1] >= 35 and s[2].startswith('Optima') and s[3] < 8.6 and 'PASSIVE' not in s[4]]
            body.sort(key=lambda s: s[0]); lines = []
            for s in body:
                if lines and abs(lines[-1][-1][0] - s[0]) < 2.5: lines[-1].append(s)
                else: lines.append([s])
            body = [s for l in lines for s in sorted(l, key=lambda s: s[1])]
            txt = ''
            for s in body:
                w = s[4]
                if 'Bold' in s[2] and w.strip(): w = re.sub(r'^(\s*)(.*?)(\s*)$', r'\1**\2**\3', w)
                txt += w if txt.endswith((' ', '-')) or w.startswith(' ') or not txt else ' ' + w
            txt = re.sub(r'\s+', ' ', txt).replace('** **', ' ').strip()
            txt = re.sub(r'\s*\*\*(\d:\s*)+\*\*', '', txt).strip()
            txt = re.sub(r'(\*\*)? ([.,;:])', r'\1\2', txt)
            items.append([re.sub(r'^H0$', 'H2O', t[4].strip()), txt])
        res[cid] = items
json.dump(res, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for k, v in res.items(): print(k, ' | '.join(a + ': ' + b[:70] for a, b in v))
