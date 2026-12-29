# Planche des compagnons : cards/x-comp.jpg, cartes de 360 x 556 empilées dans l'ordre de companions.js.
# Usage : py -3.12 -P tools/companions.py
import io
import pymupdf
from PIL import Image
ROOT = 'E:/ClaudeProjet/calculateur-middara/'
M = ROOT + 'Middara/'
UM = M + '1.2 Print and Play/Small Cards/3 Hidden Cards/Hidden Cards 1p2 optimized.pdf'
SH = M + 'Shadow Harbinger Print and Play/Small Cards/SH Hidden Small Cards Optimized.pdf'
TP = M + 'Trail of a Princess Print and Play/Small Cards/TOAP Small Cards Optimized.pdf'
CQ = M + 'Bounty Beta Test Print and Play/Cave Sickle Queen/Hidden Small Cards/Cave Sickle Queen Small Cards Final.pdf'
PB = M + 'Bounty Beta Test Print and Play/The Pit Boss/Small Cards/The Pit Boss Small Cards Final.pdf'
PAGES = [(UM, 90), (UM, 92), (UM, 94), (UM, 96), (SH, 7), (SH, 21), (TP, 5), (CQ, 25), (PB, 21), (PB, 25)]  # 1 = première page
W, H = 360, 556
sheet = Image.new('RGB', (W, H * len(PAGES)))
for k, (fn, n) in enumerate(PAGES):
    p = pymupdf.open(fn)[n - 1]; z = W / p.rect.width
    im = Image.open(io.BytesIO(p.get_pixmap(matrix=pymupdf.Matrix(z, z), colorspace=pymupdf.csRGB).tobytes('png'))).convert('RGB')
    im = im.crop((0, 0, W, im.height - 4))  # liseré de coupe en bas du PDF
    # Carte un peu moins haute que les objets : le bas, uni, est prolongé de sa propre couleur.
    sheet.paste(im.getpixel((12, im.height - 12)), (0, H * k, W, H * (k + 1)))
    sheet.paste(im, (0, H * k))
sheet.save(ROOT + 'calculateur-middara/cards/x-comp.jpg', quality=82, optimize=True)
print(len(PAGES), 'cartes', sheet.size)
