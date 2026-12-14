# Planches d'images des objets d'extension : une image par extension (cards/x-<code>.jpg), cartes de 360 px de large
# empilées dans l'ordre de tools/cartes.txt. L'artifact en ligne refuse plus de 512 fichiers : une planche par extension
# au lieu d'une image par carte. build_items.js donne à chaque carte img = cards/x-<code>.jpg#<rang>-<nombre>, et
# index.html recadre l'image (object-position).
# Usage : py -3.12 -P tools/build_sheets.py   (lit tools/ext_pages.txt : id <TAB> page du PDF, 1 = première page)
import io, re, sys
import pymupdf
from PIL import Image
sys.stdout.reconfigure(encoding='utf-8')
ROOT = 'E:/ClaudeProjet/calculateur-middara/'
M = ROOT + 'Middara/'
PDF = {
    'ks1': M + '1.2 Print and Play/Promotional Cards/KS 1 Promo Pack/2-Medium Cards/KS1 PP Medium Cards optimized.pdf',
    'lup': M + '1.2 Print and Play/Promotional Cards/Valentines Resin Kits - Lupercalia 2021/2-Medium Cards/Lupercalia 2021 Item Cards.pdf',
    'ht': M + 'Hungry Tide Print and Play/Medium Cards/HT All Item Cards Optimized.pdf',
    'sh': M + 'Shadow Harbinger Print and Play/Medium Cards/SH Hidden Items Optimized.pdf',
    'tp': M + 'Trail of a Princess Print and Play/Medium Cards/TOAP Item Cards Optimized.pdf',
    'pb': M + 'Bounty Beta Test Print and Play/The Pit Boss/Medium Cards/The Pit Boss Medium Cards Final.pdf',
    'csq': M + 'Bounty Beta Test Print and Play/Cave Sickle Queen/Hidden Medium Cards/Cave Sickle Queen Medium Cards Final.pdf',
}
APP = ROOT + 'calculateur-middara/'
W, H = 360, 556
page = dict(l.split('\t') for l in open(APP + 'tools/ext_pages.txt', encoding='utf-8').read().split('\n') if l.strip() and not l.startswith('#'))
order = [l.split(' | ')[0] for l in open(APP + 'tools/cartes.txt', encoding='utf-8').read().split('\n') if re.match(r'^[a-z0-9]+-\d+ \| (?!dup:)', l)]
for code, fn in PDF.items():
    ids = [i for i in order if i.rsplit('-', 1)[0] == code]
    if not ids: continue
    d = pymupdf.open(fn)
    sheet = Image.new('RGB', (W, H * len(ids)), 'white')
    for k, cid in enumerate(ids):
        p = d[int(page[cid]) - 1]; z = W / p.rect.width
        im = Image.open(io.BytesIO(p.get_pixmap(matrix=pymupdf.Matrix(z, z), colorspace=pymupdf.csRGB).tobytes('png'))).convert('RGB')
        sheet.paste(im.resize((W, H)), (0, H * k))
    sheet.save(APP + 'cards/x-' + code + '.jpg', quality=80, optimize=True)
    print(code, len(ids), 'cartes')
