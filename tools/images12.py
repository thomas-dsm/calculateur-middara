# Remplace les images V1.1 (mundane, unique-mundane, upgrade 001-015) par la page V1.2 la plus proche.
# Usage : py -3.12 -P tools/images12.py <dossier de sortie> [write]   (write = écrit aussi dans cards/)
# Fait le 2026-12-20 : tools/extract.py lisait encore des PDF V1.1 pour ces trois jeux.
# Choix : la page du PDF V1.2 la plus ressemblante à l'image actuelle (comparaison en niveaux de gris).
import sys, io, json, re, pymupdf
from PIL import Image, ImageChops, ImageStat
sys.stdout.reconfigure(encoding="utf-8")
ROOT = 'E:/ClaudeProjet/calculateur-middara/'
P = ROOT + 'Middara/1.2 Print and Play/'
CARDS = ROOT + 'calculateur-middara/cards/'
OUT = sys.argv[1]; WRITE = len(sys.argv) > 2 and sys.argv[2] == 'write'
PDFS = {
    'mundane': [P + 'Medium Cards/1 Mundane Items/Mundane Items optimized.pdf'],
    'unique-mundane': [P + 'Medium Cards/1 Mundane Items/Unique Mundane Items optimized.pdf',
                       P + 'Medium Cards/4 Rare Items/Unique Rare Items optimized.pdf'],
    'upgrade': [P + 'Small Cards/2 Item Upgrades/Item Upgrades 1p2 optimized.pdf'],
}
SMALL = (48, 74)
def small(im): return im.convert('L').resize(SMALL)
pages = {}
for k, fns in PDFS.items():
    pages[k] = []
    for fn in fns:
        d = pymupdf.open(fn)
        for i, p in enumerate(d):
            t = ' '.join(p.get_text().split())
            if k == 'upgrade' and i % 2 == 1: continue  # dos
            z = 360 / p.rect.width
            im = Image.open(io.BytesIO(p.get_pixmap(matrix=pymupdf.Matrix(z, z), colorspace=pymupdf.csRGB).tobytes('png'))).convert('RGB')
            pages[k].append((fn.split('/')[-1], i, t, im, small(im)))
src = open(ROOT + 'calculateur-middara/items.js', encoding='utf-8').read()
ids = re.findall(r'"id":"((?:unique-mundane|mundane|upgrade)-\d+)","name":"([^"]+)"', src)
report = []
for cid, name in ids:
    k = 'upgrade' if cid.startswith('upgrade') else ('unique-mundane' if cid.startswith('unique') else 'mundane')
    if k == 'upgrade' and int(cid[-3:]) > 15: continue
    cur = small(Image.open(CARDS + cid + '.jpg'))
    sc = sorted(((ImageStat.Stat(ImageChops.difference(cur, s)).mean[0], fn, i, t, im) for fn, i, t, im, s in pages[k]), key=lambda x: x[0])
    d0, fn, i, t, im = sc[0]
    FORCE = {'mundane-037': 112, 'upgrade-001': 0}
    if cid in FORCE:
        d0, fn, i, t, im = next(x for x in sc if x[2] == FORCE[cid])
    base = re.sub(r'\s*\(.*\)$', '', name)
    flag = '' if base.lower() in t.lower() or '(' in name else '  <-- NOM ABSENT'
    print(f'{cid:20} {name[:40]:40} -> {fn[:14]} p{i:<3} diff={d0:5.1f} (2e: p{sc[1][2]} {sc[1][0]:.1f}){flag}')
    report.append({'id': cid, 'name': name, 'pdf': fn, 'page': i, 'diff': round(d0, 1)})
    im.save(f'{OUT}/{cid}.jpg', quality=82, optimize=True)
    if WRITE: im.save(CARDS + cid + '.jpg', quality=82, optimize=True)
json.dump(report, open(OUT + '/_report.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
