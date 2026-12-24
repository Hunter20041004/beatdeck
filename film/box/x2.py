# 5 s. The last page lies on the table as a card. A new answer; red thread runs round the box, is pulled tight, and the box becomes a ball.
DUR=128/24; G8=8; KB=5.0; ph,_=line('你要報告什麼？',1.72,X0+.32,0,grey,.012,0); word=mkword('12 強冠軍賽',1.98,.02)
KEYS=[f24(k+G8) for k in (15,17,22,26,30,33)]; SEND=f24(40+G8); SEW0,SEW1=f24(45+G8),f24(66+G8); PULL=f24(67+G8); POP=f24(71+G8); LET0,LET1=f24(74+G8),f24(90+G8); STAMP=f24(100+G8)
SC=Matrix.Scale(KB,4); place=SC@Matrix.Translation((0,0,ZC))@MB.to_4x4(); G={o.name:o for o in objs}
for m in (lea,y1,y2):
    for n in m.node_tree.nodes:
        if n.type=='BUMP': n.inputs['Distance'].default_value*=KB
nodes(lea)[2].inputs['Subsurface Scale'].default_value=KB
for n in ('letters','letters2','tail'): G[n].hide_render=True
# ---- the same 108 pairs of stitches, once round the box and once on the ball
BI=.72; ue=np.linspace(0,2*np.pi,8000,endpoint=False); a_,b_=A-BI,BH-BI; loop=np.stack([a_*pw(np.cos(ue),BOX[4]),b_*pw(np.sin(ue),BOX[4])],1)
def closed_at(pts):
    d=np.linalg.norm(np.diff(pts,axis=0,append=pts[:1]),axis=1); s_=np.concatenate([[0],d.cumsum()]); c=np.concatenate([pts,pts[:1]]); return s_[-1],lambda q:np.stack([np.interp(np.mod(q,s_[-1]),s_,c[:,i]) for i in range(pts.shape[1])],-1)
LB,atb=closed_at(loop); topz=np.vectorize(lambda x,y:top(x,y))
ballp=(np.array(MB)@legs.reshape(-1,3).T).T.reshape(legs.shape)*KB; ballc=np.array([0,0,KB])      # relative to the middle of the ball
seamdir=(np.array(MB)@at(q0).T).T; best=None
for sgn in (1,-1):
    for off in np.linspace(0,1,72,endpoint=False):
        xy=atb((off+sgn*(np.arange(K)+.5)/K)*LB); dd=np.concatenate([xy,np.full((K,1),CH)],1); dd/=np.linalg.norm(dd,axis=1,keepdims=True); e=((dd-seamdir)**2).sum(); best=min(best or (9e9,),(e,sgn,off))
_,SGN,OFF=best; step=LB/K; hwb=.30; pos=((OFF*LB+SGN*(np.arange(K)+.5)*step)[:,None]+SGN*.62*step*tt**.9); boxp=[]
for sd in (-1,1):
    c0=atb(pos); tg=(atb(pos+.01*SGN)-atb(pos-.01*SGN)); tg/=np.linalg.norm(tg,axis=-1,keepdims=True); side=np.stack([-tg[...,1],tg[...,0]],-1); w=sd*hwb*(1-tt)+sd*.03; xy=c0+side*w[None,:,None]; h=.10*np.sin(math.pi*np.clip(tt*1.02,0,1))**.55-.06*(tt<.03)-.02*(tt>.97); boxp.append(np.concatenate([xy,(topz(xy[...,0],xy[...,1])+CH+h[None])[...,None]],-1))
boxp=np.concatenate(boxp)                       # relative to the middle of the box
along=np.mod((OFF+SGN*(np.arange(K)+.5)/K)-.985,1); order=np.concatenate([along,along]) if True else 0       # sewing starts at the right, goes round against the clock
def far(d,q): a,b,c,e1,e2=q; F_=((np.abs(d[...,0])/a)**(2/e2)+(np.abs(d[...,1])/b)**(2/e2))**(e2/e1)+(np.abs(d[...,2])/c)**(2/e1); return F_**(-e1/2)
def dirs(p): r=np.linalg.norm(p,axis=-1,keepdims=True); return p/r,r[...,0]
d0,r0=dirs(boxp); h0=r0-far(d0,BOX); d1,r1_=dirs(ballp); h1=r1_-KB
seamo=tubes('stitches',boxp,.0165*KB,y2,14); nring=15; ang=np.linspace(0,2*math.pi,nring)
def tubev(Pt,r):
    T_=np.gradient(Pt,axis=1); T_/=np.maximum(np.linalg.norm(T_,axis=-1,keepdims=True),1e-9); N_=Pt/np.maximum(np.linalg.norm(Pt,axis=-1,keepdims=True),1e-9); B_=np.cross(T_,N_); B_/=np.maximum(np.linalg.norm(B_,axis=-1,keepdims=True),1e-9); N_=np.cross(B_,T_); return (Pt[:,:,None]+r*(-np.cos(ang)[:,None]*N_[:,:,None]+np.sin(ang)[:,None]*B_[:,:,None])).reshape(-1,3)
print('verts',len(seamo.data.vertices),'want',boxp.shape[0]*boxp.shape[1]*nring,'turn',SGN,round(OFF,2))
def stitches(sew,m,q,cz,pulled=0):
    if m<=0 and pulled<=0:
        Pt=boxp.copy(); hid=order>sew; Pt[hid]=np.array([0,0,-.2]); V_=tubev(Pt,.0165*KB); V_=V_.reshape(boxp.shape[0],-1,3); V_[hid]=(0,0,-.3)
    else: d=d0*(1-m)+d1*m; d/=np.linalg.norm(d,axis=-1,keepdims=True); V_=tubev(d*(far(d,q)+h0*(1-m)+h1*m)[...,None],.0165*KB)
    seamo.data.vertices.foreach_set('co',V_.astype(np.float32).ravel()); seamo.data.update(); seamo.location=(0,0,cz)
def front(s): xy=atb(np.array([(.985+s)*LB]))[0]; tg=atb(np.array([(.985+s)*LB+.05]))[0]-xy; return Vector((xy[0],xy[1],top(*xy)+.02)),Vector((tg[0],tg[1],0)).normalized()
nm=G['needle'].data.materials[0]; np_=nodes(nm)[2]; np_.inputs['Base Color'].default_value=lin('#6B727C'); np_.inputs['Roughness'].default_value=.22; nd=[G['needle'],G['eye']]; ax0=Vector(ax)
tip0=Vector(tip); NL=6.4; STRAIGHT=Matrix.Diagonal((KB*2.1,KB*2.1,NL/LN,1))@ax0.rotation_difference(Vector((0,0,1))).to_matrix().to_4x4()@Matrix.Translation(-tip0)       # tip at the origin, eye along +z
for o in nd: o.data.transform(STRAIGHT); o.data.update()
def surf(a): xy=atb(np.array([a]))[0]; return Vector((xy[0],xy[1],top(*xy)))
tl=[None]
# ---- the lettering on the ball, in pieces
cnt=[len(p_) for p_,_ in PZ]; rows=np.concatenate([L1,L2]); start=np.cumsum([0]+cnt); mid=(LET0+LET1)/2; plan=[(LET0,mid)]*3+[(mid,LET1)]*3; chunks=[]
for g,(a0,b0) in enumerate(plan):
    n=round((b0-a0)*24); cuts=np.linspace(start[g],start[g+1],n+1).round().astype(int)
    for j in range(n):
        if cuts[j+1]>cuts[j]: chunks.append((a0+(b0-a0)*j/n,tubes('sew',rows[cuts[j]:cuts[j+1]],r1 if g<3 else r2,y1,7)))
for l in list(mu.inputs[1].links): lea.node_tree.links.remove(l)
prev=card(os.environ.get('CARD1',BOXD+'cards/cups.png'),16,(-16.5,8.6,-2*CH),4); prev.rotation_mode='QUATERNION'; pq=prev.rotation_quaternion.copy(); pl=prev.location.copy(); C0=over(prev,50); upc=Vector((-math.sin(math.radians(4)),math.cos(math.radians(4)),0))
def pose(t):
    kick=boxparts(t,ph,word,KEYS,SEND); floor.location.z=-2*CH
    sew=lin01(t,SEW0,SEW1)**1.15*1.03; pull=io(t,PULL,POP); m=eo(t,POP,POP+f24(4),2.2); u=t-POP
    # the box: drawn together, then full of air
    q=mixq(BOX,(7.9,3.35,1.25,.42,.45),pull) if t<POP else mixq((7.9,3.35,1.25,.42,.45),(KB,KB,KB,1,1),m); ov=1+.10*math.exp(-9*max(0,u-f24(3)))*math.sin(30*max(0,u-f24(3))) if u>0 else 1
    q=[q[0]*ov,q[1]*ov,q[2]*ov,q[3],q[4]]; hop=2.6*math.sin(math.pi*lin01(u,0,f24(9))) if u>0 else 0; sg=(math.exp(-11*max(0,u-f24(9)))*math.sin(32*max(0,u-f24(9)))) if u>0 else 0
    ball=u>=f24(4); cz=-2*CH+q[2]+hop; slabset(q,cz if t>=PULL else -CH+kick); slab.hide_render=ball; seamo.hide_render=ball or t<SEW0; fade.default_value=m
    if not ball and t>=SEW0: stitches(sew,m,q,cz if t>=PULL else -CH+kick,pull)
    for o in word: o.hide_render=o.hide_render or t>=POP+f24(2); sx=min(1.,q[0]/BOX[0]); o.location.z+=(2*(min(q[2],1.25)-CH) if t>=PULL else 0)-.05*pull; o.location.x*=sx; o.scale=(sx,sx,1)
    body=Matrix.Translation((0,0,-2*CH+hop))@Matrix.Diagonal((ov*(1+.05*sg),ov*(1+.05*sg),ov*(1-.09*sg),1))@place
    for n in ('leather','seam'): G[n].matrix_world=body; G[n].hide_render=not ball
    for a0,o in chunks: o.matrix_world=body; o.hide_render=t<a0
    flood(-1 if u<=0 else 3+120*u if u<.6 else 1e4)
    prev.location=pl+Vector((-46,30,14))*max(0,u-.02)*2.2+Vector((0,0,-60))*max(0,u-.02)**2; prev.rotation_mode='QUATERNION'; prev.rotation_quaternion=Matrix.Rotation(max(0,u-.02)*9,4,Vector((.6,.8,.3)).normalized()).to_quaternion()@pq; prev.hide_render=u>.42
    # the needle goes round, then off to the right with the thread
    arc=(.985+min(1.,max(0.,sew)))*LB; go=ei(t,SEW1-f24(1),POP,1.7); enter=1-eo(t,SEW0-f24(5),SEW0+f24(1),2); wv=math.sin(2*math.pi*3.2*t)
    E_=surf(arc)+Vector((0,0,.10)); T_=surf(arc+NL*.98)+Vector((0,0,.16+.30*wv)); ax_=(E_-T_).normalized(); out_=Vector((-1,-.10,-.16)).normalized(); ax_=ax_.lerp(out_,min(1,go*4)).normalized(); E_=E_+ax_*(13*enter)-out_*(46*go); on=SEW0-f24(5)<=t<POP+f24(1)
    for o in nd: o.matrix_world=Matrix.Translation(E_-ax_*NL)@Vector((0,0,1)).rotation_difference(ax_).to_matrix().to_4x4(); o.hide_render=not on
    if tl[0]: me=tl[0].data; bpy.data.objects.remove(tl[0]); bpy.data.meshes.remove(me); tl[0]=None
    if on and go>0: a_e=np.array(surf(1.985*LB)+Vector((0,0,2*(q[2]-CH)))); b_e=np.array(E_-ax_*.3); tl[0]=tubes('thread',np.linspace(a_e,b_e,40)[None],.058,y1,8,N=(0.02,0.03,1))
    mu.inputs[1].default_value=.93*(t>=STAMP)
    # camera: off the card, over to the box, up while it is sewn, straight above for the page
    zA=1-(1-lin01(t,0,f24(13)))**2.6; z=io(t,f24(4),f24(25))**.80 if t>f24(4) else 0.; k1=io(t,SEW0-f24(3),POP+f24(1)); L0=lerp(50,50,z); loc=mixv(C0+Vector((0,0,27*zA)),(-4.4,-22.2,23.0),z); at=mixv(Vector((C0.x,C0.y,0)),(-.3,-.35,-.4),z); up=mixv(upc,(0,.35,.65),z)
    loc=mixv(loc,(cx*KB,cy*KB-.6,45.6-2*CH),k1); at=mixv(at,(cx*KB,cy*KB,KB-2*CH),k1); up=mixv(up,(0,1,0),k1); ll=1/lerp(1/50,1/92,k1); push=io(t,0,SEND)*(1-k1); loc=loc+(at-loc)*.05*push
    ex=u-.0; sh=.30*math.exp(-8*u)*(u>0)+.12*math.exp(-9*(t-STAMP))*(t>=STAMP); loc=loc+Vector((sh*math.sin(61*t),sh*math.cos(47*t),1.5*math.exp(-6*max(0,u))*(u>0))); at=at+Vector((sh*.6*math.sin(61*t),sh*.6*math.cos(47*t),0)); look(loc,at,up,0,ll)
shootmb('x2',DUR,pose,[cam,cur,btn,arr,slab,prev,seamo,G['leather'],G['seam']]+nd+word+[o for _,o in chunks])
