# 7.5 s. Quiet. Close on one lens, then the whole chart; the glasses slide along it and the letters under them turn sharp. Out through the black of one letter.
import os; os.environ['HOLD']='1'
exec(open('lens2.py').read()); exec(open(B+'shoot.py').read())
cam=S.camera; ls=sorted([o for o in C.objects if o.name=='a' or o.name.startswith('a.')],key=lambda o:o.name); gl=group('gl',[o for o in C.objects if o.name.startswith(('lens','rim','bridge','end','pin'))]+[ls[1]],(lx,ly,0))
def at6(x): return x*1.0
X_=lambda i:246+i*127.5+(24 if i>5 else 0)+(24 if i>8 else 0)
INK=px(1236.5,561)   # a black bar of a sharp letter under the glass
def pose(t):
    s=io(t,1.7,4.75); xs=lerp(372,1211,s); ys=lerp(560,551,s)-26*math.sin(math.pi*s); x,y=px(xs,ys); gl.location=(x,y,0); gl.rotation_euler=(0,0,math.radians(lerp(-7,0,s)+2.4*math.sin(2*math.pi*s)*(1-s)))
    k=io(t,.35,1.75); o=ei(t,6.72,7.5,1.0); z=lerp(5.2,19.2,k); z=z*math.exp(-5.9*o**1.8); c=mixv((x,y,30),(0,0,30),k); c=mixv(c,(INK[0],INK[1],30),io(t,6.72,7.1)); cam.data.ortho_scale=z; cam.location=c
shoot('s6',7.5,pose)
