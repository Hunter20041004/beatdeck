# From the film folder: python box/talk.py
# The slider page of the real report, full picture: somebody asks, the slider is pulled, the page answers. The picture is the real page at every step.
import math,os; from PIL import Image
D='box/'; O=D+'fr/x3c/'; os.makedirs(O,exist_ok=True); W,H=1280,720; N=104
lin=lambda t,a,b:max(0.,min(1.,(t-a)/(b-a))); io=lambda k:k*k*(3-2*k); pages={u:Image.open(D+'story/up%d.png'%u).convert('RGB').resize((W,H),Image.LANCZOS) for u in range(20,35)}
ask=Image.open(D+'story/ask.png').convert('RGBA'); bb=ask.getbbox(); ask=ask.crop(bb); acx,acy=(bb[0]+bb[2])/2,(bb[1]+bb[3])/2; mouse=Image.open(D+'story/mouse.png').convert('RGBA').crop((30,30,130,140)); TIP=(14,14)
knob=lambda u:((130+480*u/60)/1.5,415.6/1.5); ASK,OFF=9,92; IN0,IN1,PRESS,D0,D1,UP=34,47,49,51,72,75
def put(im,p,cx,cy,s,a=1):
    q=p.resize((max(1,round(p.width*s)),max(1,round(p.height*s))),Image.LANCZOS)
    if a<1: q.putalpha(q.getchannel('A').point(lambda v:round(v*a)))
    im.alpha_composite(q,(round(cx-q.width/2),round(cy-q.height/2))) if cx-q.width/2>=0 and cy-q.height/2>=0 else None
for f in range(N):
    v=34-14*io(lin(f,D0,D1)); im=pages[round(v)].convert('RGBA'); t=(f-ASK)/24
    if f>=ASK and f<OFF+5: s=1-math.exp(-13*t)*math.cos(21*t) if t>0 else 0; k=lin(f,OFF,OFF+5); put(im,ask,acx,acy+10*k,max(.05,s)*(1-.12*k),min(1,t*24/2)*(1-k))
    if f>=IN0:
        k=io(lin(f,IN0,IN1)); kx,ky=knob(v); x,y=880+(kx-880)*k,760+(ky-760)*k; e=io(lin(f,UP+4,UP+18)); x+=170*e; y+=120*e; g=1-.10*(lin(f,PRESS,PRESS+2)-lin(f,UP,UP+3)); m=mouse.resize((round(mouse.width*g),round(mouse.height*g)),Image.LANCZOS); a=1-lin(f,UP+14,UP+22)
        if a<1: m.putalpha(m.getchannel('A').point(lambda q:round(q*a)))
        px,py=round(x-TIP[0]*g),round(y-TIP[1]*g)
        if 0<=px<W and 0<=py<H: im.alpha_composite(m,(px,py))
    im.convert('RGB').save(O+'%04d.png'%f)
print('frames',N)
