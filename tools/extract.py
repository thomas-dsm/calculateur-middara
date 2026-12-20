# ATTENTION : mundane, unique-mundane et upgrade viennent ici de PDF V1.1. Les images en ligne ont été
# remplacées par la V1.2 avec tools/images12.py : relancer celui-ci après ce script.
import sys, json, io, re; sys.stdout.reconfigure(encoding="utf-8")
import pymupdf
from PIL import Image
ROOT='E:/ClaudeProjet/calculateur-middara/'
OUT=sys.argv[1]
SETS=[('mundane','Mundane Item Cards Front.pdf'),('common','Common Items optimized.pdf'),('uncommon','Uncommon Item Fronts 1p2.pdf'),
      ('unique-mundane','Unique Item Cards Front.pdf'),('unique-common','Unique Common Items optimized.pdf'),('unique-uncommon','Unique Uncommon Item Fronts 1p2.pdf'),('upgrade','Item Upgrade Cards.pdf')]
W=360
rows=[]
for key,fn in SETS:
    d=pymupdf.open(ROOT+fn); n=0; seen=set(); backs=0
    for pi,p in enumerate(d):
        if p.rect.width<300:
            t=p.get_text().strip()
            core=re.sub(r'\s+',' ',re.sub(r'\d+ / 873.*','',t)).strip()
            if re.fullmatch(r'Common\s+(Unique\s+)?\w+', core): backs+=1; continue
            k=re.sub(r'\s+',' ',t)
            clips=[(p.rect,t,k)]
        else:
            clips=[(pymupdf.Rect(i['bbox']),'',i['xref']) for i in p.get_image_info(xrefs=True) if i['bbox'][2]-i['bbox'][0]>100]
        for r,txt,k in clips:
            if k in seen: continue
            seen.add(k); n+=1; cid=f'{key}-{n:03d}'
            z=W/r.width
            pix=p.get_pixmap(matrix=pymupdf.Matrix(z,z),clip=r,colorspace=pymupdf.csRGB)
            Image.open(io.BytesIO(pix.tobytes('png'))).convert('RGB').save(f'{OUT}/{cid}.jpg',quality=82,optimize=True)
            rows.append({'id':cid,'set':key,'page':pi,'text':txt})
    print(key,'unique',n,'backs',backs)
json.dump(rows,open(OUT+'/_index.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
