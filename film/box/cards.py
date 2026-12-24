# The finished pages that lie on the table as cards. From the film folder: python box/cards.py
from PIL import Image; import os
D='box/'; os.makedirs(D+'cards',exist_ok=True)
for a,o,n in (('x1/0148','o-cups','cups'),('x2/0127','o-ball','ball'),('x1/0095',None,'ten')):
    if not os.path.exists(D+'fr/'+a+'.png'): continue
    im=Image.open(D+'fr/'+a+'.png').convert('RGBA')
    if o: im.alpha_composite(Image.open(D+o+'.png').convert('RGBA').resize(im.size))
    im.convert('RGB').save(D+'cards/'+n+'.png')
for n in ('storm','eyes'): Image.open(D+n+'.jpg').save(D+'cards/'+n+'.png')
for k in (1,3,7,8,11): Image.open('rep/tex/full-%02d.png'%k).convert('RGB').resize((1280,720),Image.LANCZOS).save(D+'cards/rep%02d.png'%k)
