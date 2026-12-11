import sys, pymupdf
sys.stdout.reconfigure(encoding="utf-8")
d=pymupdf.open(sys.argv[1]); out=sys.argv[2]
for i in (0,2,4,6):
    p=d[i]; p.get_pixmap(dpi=150).save(f"{out}/f{i}.png")
    print('=== page',i); print(' '.join(p.get_text().split()))
