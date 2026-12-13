# Rend les cartes des PDF « optimized » V1.2 (une carte par page, avec couche de texte) en JPEG.
# Usage : py -3.12 -P tools/extract12.py <dossier_sortie>
# Écrit <set>-NNN.jpg et _index12.json (id, set, page, texte) ; les dos génériques et les doublons sont ignorés.
import sys, json, io, re
import pymupdf
from PIL import Image
sys.stdout.reconfigure(encoding="utf-8")
P = 'E:/ClaudeProjet/calculateur-middara/Middara/1.2 Print and Play/'
SETS = [('accessory', 'Medium Cards/0 Accessories/Accessory Cards 1p2 optimized.pdf'),
        ('rare', 'Medium Cards/4 Rare Items/Rare Items optimized.pdf'),
        ('unique-rare', 'Medium Cards/4 Rare Items/Unique Rare Items optimized.pdf'),
        ('loot', 'Medium Cards/5 Monster Loot/Monster Loot 1p2 optimized.pdf'),
        ('hidden', 'Medium Cards/6 Hidden Items/Medium Hidden Cards optimized.pdf'),
        ('familiar', 'Small Cards/0 Disciplines/Familiars 1p2 optimized.pdf')]
OUT = sys.argv[1]
W = 360
rows = []
for key, fn in SETS:
    d = pymupdf.open(P + fn); n = 0; seen = set(); skipped = 0
    for pi, p in enumerate(d):
        t = ' '.join(re.sub(r'\d+ / \d+.*', '', p.get_text()).split())
        if len(t) < 40 or 'Do not Reveal' in t:
            skipped += 1; continue
        if t in seen: continue
        seen.add(t); n += 1; cid = f'{key}-{n:03d}'
        z = W / p.rect.width
        pix = p.get_pixmap(matrix=pymupdf.Matrix(z, z), colorspace=pymupdf.csRGB)
        Image.open(io.BytesIO(pix.tobytes('png'))).convert('RGB').save(f'{OUT}/{cid}.jpg', quality=82, optimize=True)
        rows.append({'id': cid, 'set': key, 'page': pi, 'text': t})
    print(key, 'cartes', n, 'ignorées', skipped)
json.dump(rows, open(OUT + '/_index12.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
