# the pictures on both sides of every cut, and how much one frame differs from the next, read back from the finished film.   python joins.py film.mp4 [294,451,...]
import subprocess,sys; from PIL import Image,ImageDraw,ImageChops,ImageStat
D='./'; film=D+'out/'+sys.argv[1]; w,h=640,360
p=subprocess.run(['ffmpeg','-loglevel','error','-i',film,'-vf','scale=%d:%d'%(w,h),'-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE).stdout; n=len(p)//(w*h*3); print('frames in the film',n)
at=lambda i: Image.frombytes('RGB',(w,h),p[i*w*h*3:(i+1)*w*h*3]); cuts=[int(v) for v in sys.argv[2].split(',')] if len(sys.argv)>2 else [180,360,600,780,960]; S=Image.new('RGB',(4*(w+4),len(cuts)*(h+4)),'#f0f')
for y,c in enumerate(cuts):
    for x,i in enumerate((c-8,c-1,c,c+8)): m=at(i); ImageDraw.Draw(m).text((6,4),'%d  %.2fs'%(i,i/24),fill='#fff',stroke_width=2,stroke_fill='#000'); S.paste(m,(x*(w+4),y*(h+4)))
S.save(D+'look1/joins.png'); prev=at(0).resize((160,90)); d=[]
for i in range(1,n): cur=at(i).resize((160,90)); d.append((sum(ImageStat.Stat(ImageChops.difference(prev,cur)).mean)/3,i)); prev=cur
print('biggest changes',[(i,round(v)) for v,i in sorted(d,reverse=True)[:12]]); still=[i for v,i in d if v<.02]; runs=[]
for i in still: 
    if runs and runs[-1][1]==i-1: runs[-1][1]=i
    else: runs.append([i,i])
print('still for 10 frames or more',[(a,b) for a,b in runs if b-a>=9])
# read back at full size: a line of the table along the border, and a picture that goes bright or dark for a moment and comes back
import numpy as np
W,H=(int(x) for x in subprocess.run(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=width,height','-of','csv=p=0',film],capture_output=True,text=True).stdout.strip().split(',')[:2])
q=subprocess.Popen(['ffmpeg','-loglevel','error','-i',film,'-f','rawvideo','-pix_fmt','gray','-'],stdout=subprocess.PIPE); lum=[]; line=[]; flash=[]
def note(l,i):
    if l and l[-1][1]>=i-2: l[-1][1]=i
    else: l.append([i,i])
while len(b:=q.stdout.read(W*H))==W*H:
    a=np.frombuffer(b,np.uint8).reshape(H,W).astype(float); lum.append(a.mean())
    if max(abs(np.median(x-y)) for x,y in ((a[0],a[3]),(a[-1],a[-4]),(a[:,0],a[:,3]),(a[:,-1],a[:,-4])))>6: note(line,len(lum)-1)
for j in range(1,len(lum)-1):
    if any(abs(lum[j]-lum[i])>40 and abs(lum[j]-lum[k])>40 and (lum[j]>lum[i])==(lum[j]>lum[k]) for i in range(max(0,j-7),j) for k in range(j+1,min(len(lum),i+9))): note(flash,j)
print('line along the border for 5 frames or more',[(a,b) for a,b in line if b-a>=4]); print('flashes',flash)
