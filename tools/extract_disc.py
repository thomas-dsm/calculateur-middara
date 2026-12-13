# Rend les cartes Discipline du calculateur en une planche JPEG par école : cards/disc-<école>.jpg,
# cartes de 480 x 330 empilées dans l'ordre de DISCIPLINES (calc.js). À relancer après tout ajout de discipline.
# Usage : node -e "..." > names.json ; py -3.12 -P tools/extract_disc.py names.json cards
import sys, json, io, re
import pymupdf
from PIL import Image
sys.stdout.reconfigure(encoding="utf-8")
P = 'E:/ClaudeProjet/calculateur-middara/Middara/1.2 Print and Play/Small Cards/'
names = json.load(open(sys.argv[1], encoding='utf-8')); OUT = sys.argv[2]
norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
# Texte d'une carte sans les mentions d'autres cartes : « the Discipline Summoning », « Intervention tokens ».
NAMES = '|'.join(re.escape(n) for _, n, _ in names)
def own(t):
    t = re.sub(r'(?i)(the )?Discipline (' + NAMES + ')', ' ', t)
    return re.sub(r'(?i)(' + NAMES + r') (tokens?|Discipline|Special)', ' ', t)
pages = []
for fn in ['0 Disciplines/Discipline Cards 1p2 optimized.pdf', '3 Hidden Cards/Hidden Cards 1p2 optimized.pdf']:
    d = pymupdf.open(P + fn)
    for p in d:
        t = ' '.join(p.get_text().split())
        if len(t) > 60 and ('LVL' in t or 'STORY' in t): pages.append((norm(own(t)), p))
# Page sans nom dans sa couche de texte : choisie à la main.
FIX = {'ascension': 202}
W = 480; miss = []; byname = {}
ns = sorted(((norm(n), c) for c, n, _ in names), key=lambda x: -len(x[0]))
for t, p in pages:  # une page va au nom le plus long qu'elle contient (Summoning / Conduit Summoning)
    c = next((c for n, c in ns if n in t), None)
    if c and c not in byname: byname[c] = p
dp = pymupdf.open(P + '0 Disciplines/Discipline Cards 1p2 optimized.pdf')
for c, i in FIX.items(): byname.setdefault(c, dp[i])
sheets = {}
for cid, name, school in names:
    hit = byname.get(cid)
    if not hit: miss.append(name); continue
    z = W / max(hit.rect.width, hit.rect.height)
    pix = hit.get_pixmap(matrix=pymupdf.Matrix(z, z), colorspace=pymupdf.csRGB)
    im = Image.open(io.BytesIO(pix.tobytes('png'))).convert('RGB')
    if im.height > im.width: im = im.rotate(90, expand=True)  # cartes cachées imprimées couchées
    sheets.setdefault(school, []).append(im.resize((480, 330)))
for school, ims in sheets.items():
    sh = Image.new('RGB', (480, 330 * len(ims)))
    for k, im in enumerate(ims): sh.paste(im, (0, 330 * k))
    sh.save(f'{OUT}/disc-{school}.jpg', quality=80, optimize=True)
print('cartes', len(names) - len(miss), 'manquantes', miss, {k: len(v) for k, v in sheets.items()})
