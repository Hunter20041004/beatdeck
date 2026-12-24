# 10 s. A blank ball rolls in, the needle sews 4 : 0 and the two words, the stamp lands, and the ball is hit into the camera.
import os; os.environ['HOLD']='1'; os.environ.setdefault('HF','ball600.ttf'); os.environ.setdefault('NUM','.565'); os.environ.setdefault('NY','.225')
exec(open('baseball.py').read()); exec(open(B+'shoot.py').read())
G={o.name:o for o in objs}; place=Matrix.Translation((0,0,ZC))@MB.to_4x4(); cam=S.camera; X0,Y0=cx,cy
cnt=[len(p) for p,_ in PZ]; plan=[(1.25,3.125),(3.125,3.70),(3.75,5.45),(5.625,6.25),(6.25,6.85),(6.85,7.40)]   # when each letter is sewn
rows=np.concatenate([L1,L2]); start=np.cumsum([0]+cnt); chunks=[]
for g,(a,b) in enumerate(plan):
    n=max(2,round((b-a)*24)); cuts=np.linspace(start[g],start[g+1],n+1).round().astype(int)
    for j in range(n):
        if cuts[j+1]>cuts[j]: o=tubes('sew',rows[cuts[j]:cuts[j+1]],r1 if g<3 else r2,y1,7); chunks.append((a+(b-a)*(j+.6)/n,o))
G['letters'].hide_render=G['letters2'].hide_render=G['tail'].hide_render=True
nd=[G['needle'],G['eye']]; ax0=Vector(ax); tip0=Vector(tip); up0=Matrix(MB).inverted()
def where(t):   # the stitch being made now, in the frame of the ball
    for g,(a,b) in enumerate(plan):
        if t<=b: k=start[g]+lin01(t,a,b)*(cnt[g]-1); q=rows[int(k)]; return Vector(q[-1] if int(k)%2 else q[0]).normalized()
    return Vector(rows[-1][-1]).normalized()
def smoothwhere(t): return sum((where(t+d) for d in (-.10,-.05,0,.05,.10)),Vector()).normalized()
stampmul=mu; tailbase=[toball(q) for q in ((1.36,.42,.013),(1.62,.46,.030),(1.95,.70,.013),(2.5,.9,.013),(3.4,.8,.013))]; tl=[None]
def pose(t):
    HITS=9.375; roll=1-eo(t,0,1.15,3); fly=ei(t,HITS,10,1.7); spin=Matrix.Rotation(math.radians(-250)*roll,4,'Y')@Matrix.Rotation(math.radians(60)*roll,4,'X')
    lift=Matrix.Translation((-3.2*roll*0,0,0)); body=Matrix.Translation((0,0,5.6*fly))@place@Matrix.Rotation(math.radians(-70)*fly,4,'X')@spin
    for n in ('leather','seam'): G[n].matrix_world=body
    for a,o in chunks: o.matrix_world=body; o.hide_render=t<a
    # the needle
    w=where(max(t,1.26)); n=w; right=Vector((0,1,0)).cross(n).normalized(); u=n.cross(right); d=(n*.62+right*.70+u*.22).normalized(); st=abs(math.sin(math.pi*4.8*t)); inn=.07-.20*st
    work=io(t,7.42,8.05); enter=1-eo(t,.95,1.25,2); d1=d.lerp(ax0,work).normalized(); p1=(w*1.0-d*inn).lerp(tip0,work)+d1*(2.4*enter); pull=ei(t,8.72,9.2,2); p1=p1+d1*(3.2*pull)
    M=Matrix.Translation(p1)@ax0.rotation_difference(d1).to_matrix().to_4x4()@Matrix.Translation(-tip0)
    for o in nd: o.matrix_world=place@M; o.hide_render=t<.95 or t>9.2
    eyep=M@Vector(eye-ax*.070); e2=np.array(eyep); dn=np.array(d1)
    if tl[0]: me=tl[0].data; bpy.data.objects.remove(tl[0]); bpy.data.meshes.remove(me); tl[0]=None
    if .95<=t<=9.2:
        if work>.98 and pull==0: pts=free
        else:
            sag=toball((2.05,.55+.12*math.sin(3*t),.35)); pts=[np.array(M@Vector(tip))*.97+dn*.25,e2-dn*.02,e2+dn*.10+np.array([.05,.03,0])]+[e2*.45+np.array(sag)*.55+np.array([0,.10*math.sin(9*t),0])]+([np.array(q) for q in tailbase[2:]])
        tl[0]=tubes('tail',smooth(pts,300)[None],.0076,y1,8,N=(0.02,0.03,1)); tl[0].matrix_world=place
    stampmul.inputs[1].links and L_unlink(); stampmul.inputs[1].default_value=.93*(t>=7.5)
    # the camera: near the needle while it works, back for the stamp
    close=io(t,.7,1.7)*(1-io(t,6.95,7.62)); q=place@smoothwhere(max(1.3,min(t,7.3))); thump=.035*math.exp(-9*max(0,t-7.5))*math.sin(46*max(0,t-7.5)) if t>=7.5 else 0
    c=Vector((lerp(X0,lerp(X0,q.x,.55),close),lerp(Y0,lerp(Y0,q.y,.62),close)+thump,DIST)); back=io(t,7.62,8.35); c.y-=.17*back; aim(cam,c,(c.x,c.y,ZC),-9*roll,LNS*lerp(1,1.75,close)*(1-.30*roll)*lerp(1,.77,back),DIST-ZC-.93-5.6*fly)
def L_unlink():
    for l in list(stampmul.inputs[1].links): lea.node_tree.links.remove(l)
print('chunks',len(chunks),'stitches',cnt); shoot('s5',10,pose)
