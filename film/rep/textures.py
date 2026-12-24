# The pictures the report scene is dressed with: every page small, for the overview and the stack, and the plan of a chip.
# pages/*.jpg stand in for the decks of the other topics.
import glob,json
from PIL import Image,ImageDraw
D='rep/tex/'
for f in glob.glob('pages/*.jpg'): Image.open(f).convert('RGB').resize((1280,720),Image.LANCZOS).save(D+'wall-'+f.split('/')[-1][:-4]+'.png')
for n in range(1,14): Image.open(D+'full-%02d.png'%n).convert('RGB').resize((1280,720),Image.LANCZOS).save(D+'wall-%02d.png'%n)
geo={}
for p in 'abcde':                                                 # page 8 comes in two halves, one for each half of the slider
    for k,v in json.load(open('rep/geo-%s.json'%p)).items(): geo[k]={**geo[k],**v} if k in geo else v
json.dump(geo,open('rep/geo.json','w'))
im=Image.new('L',(160,160),128); d=ImageDraw.Draw(im)            # grey 128 leaves the colour alone
for x,y,w,h,a in [[0,0,40,6,-.45],[2,8,15,11,.3],[19,8,9,5,-.25],[19,14,9,5,.18],[30,8,8,11,-.35],[2,21,8,8,-.2],[11,21,17,17,.14],[13,23,6,6,-.3],[21,23,5,13,.25],[30,21,8,8,.28],[2,31,8,7,.2],[30,31,8,7,-.2]]: d.rectangle([x*4,y*4,(x+w)*4-1,(y+h)*4-1],fill=round(128+127*a))
im.save(D+'chip.png'); print('textures',len(glob.glob(D+'*.png')),'geo',' '.join(sorted(geo)))
