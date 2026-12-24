# tile.py folder out columns [width] [every] : the frames of a folder on one sheet, with their time
import glob,sys
from PIL import Image,ImageDraw
D='./'; f=sorted(glob.glob(D+'rough/'+sys.argv[1]+'/*.*g'))[::int(sys.argv[5]) if len(sys.argv)>5 else 1]; c=int(sys.argv[3]); w=int(sys.argv[4]) if len(sys.argv)>4 else 640; h=w*9//16; r=(len(f)+c-1)//c; S=Image.new('RGB',(c*(w+6),r*(h+6)),'#f0f')
for i,q in enumerate(f): m=Image.open(q).convert('RGB').resize((w,h)); ImageDraw.Draw(m).text((6,4),q[-8:-4]+' %.2fs'%(int(q[-8:-4])/24),fill='#fff',stroke_width=2,stroke_fill='#000'); S.paste(m,((i%c)*(w+6),(i//c)*(h+6)))
S.save(D+'look1/'+sys.argv[2]); print(S.size,len(f))
