import time; T0=time.time()
# 37.5 s, one move: the wafer comes out of the dark, lands on the report, its dies build the next chart; the camera passes the pages,
# somebody asks a question and the slider is pulled; then the whole report, the other decks, and the name.
exec(open('rep/scene.py').read())
DUR=37.5; Q=Quaternion=__import__('mathutils').Quaternion
FLY0,LAND=b(8),b(10); UP3,DOWN3=b(13),b(16.4); ASK,PULL0,PULL1=b(28),b(30.3),b(33); WALL=b(43); SWAP=b(42); PILE=b(47); NAME=b(54)
# ---------- table and light ----------
mesh('desk',[(-300,-300,-.05),(700,-300,-.05),(700,300,-.05),(-300,300,-.05)],[(0,1,2,3)],mat('desk','#DDE3EB',.75))
w=bpy.data.worlds.new('w'); S.world=w; N,L=w.node_tree.nodes,w.node_tree.links; bg=next(n for n in N if n.type=='BACKGROUND'); tc=N.new('ShaderNodeTexCoord'); sp=N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'],sp.inputs[0]); cr=N.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position=.0; cr.color_ramp.elements[0].color=lin('#B9C4D4'); cr.color_ramp.elements[1].position=.75; cr.color_ramp.elements[1].color=lin('#FFFFFF'); L.new(sp.outputs['Z'],cr.inputs[0]); L.new(cr.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=float(os.environ.get('SKY','.72'))
sun=bpy.data.lights.new('sun','SUN'); sun.energy=float(os.environ.get('SUN','2.5')); sun.angle=.22; sun.color=lin('#FFFDFA')[:3]; so=obj('sun',sun); so.rotation_euler=(-Vector((-.62,.70,1.15))).to_track_quat('-Z','Y').to_euler()

# ---------- the sheets as they lie while the camera flies ----------
black=mat('black','#05080F',.95); nodes(black)[2].inputs['Specular IOR Level'].default_value=0
def lay(name,m,n,a=None,c=SWAP,z=0,**k):
    o=sheet(name,m,**k); o.location=at(n,960,540,z)
    show(o,-1 if a is None else a,c); return o
lay('p01',black,1)
for n in (2,3,4,5,6,7,9,10): lay('p%02d'%n,paper('base-%02d'%n),n)
lay('p11',paper('base-11'),11,None,PILE+.3); [lay('p%02d'%n,paper('full-%02d'%n),n) for n in (12,13)]
flight=[]                                                              # everything that stands on a page while the camera passes
# the words of the cover hang in front of the wafer, where the camera sees them exactly as on the page
CAM=at(1,1190,648); ZC=17.34; ZW=9.0; k=(ZC-ZW)/ZC; fades=[]
def hang(name,x0,y0,x1,y1,t0):
    m=bpy.data.materials.new(name); N,L=m.node_tree.nodes,m.node_tree.links; N.clear(); o=N.new('ShaderNodeOutputMaterial'); t=N.new('ShaderNodeTexImage'); t.image=pic('words-01'); e=N.new('ShaderNodeEmission'); tr=N.new('ShaderNodeBsdfTransparent'); v=N.new('ShaderNodeValue'); mu=N.new('ShaderNodeMath'); mu.operation='MULTIPLY'; mx=N.new('ShaderNodeMixShader'); L.new(t.outputs['Color'],e.inputs[0]); L.new(t.outputs['Alpha'],mu.inputs[0]); L.new(v.outputs[0],mu.inputs[1]); L.new(mu.outputs[0],mx.inputs[0]); L.new(tr.outputs[0],mx.inputs[1]); L.new(e.outputs[0],mx.inputs[2]); L.new(mx.outputs[0],o.inputs[0])
    q=sheet(name,m,(x1-x0)/100*k,(y1-y0)/100*k,.0001,(x0/1920,1-y1/1080,x1/1920,1-y0/1080)); c=at(1,(x0+x1)/2,(y0+y1)/2); q.location=(CAM.x+(c.x-CAM.x)*k,CAM.y+(c.y-CAM.y)*k,ZW); q.visible_shadow=False; show(q,0,FLY0+.45)
    for f in range(fno(t0)-1,fno(FLY0+.45)+1): t=f/FPS; v.outputs[0].default_value=eo(t,t0,t0+.5)*(1-io(t,FLY0-.12,FLY0+.22)); v.outputs[0].keyframe_insert('default_value',frame=f)
    q0=q.location.copy()
    for f in range(fno(t0)-1,fno(t0+.7)+1): key(q,f,loc=q0-Vector((0,.16*(1-eo(f/FPS,t0,t0+.65)),0)))
hang('w-title',0,40,1010,470,b(4)); hang('w-rest',1010,150,1920,480,b(5)); hang('w-tsmc',0,480,1000,700,b(5.5)); hang('w-unit',0,860,900,1010,b(6))

# ---------- the wafer and its dies ----------
dies=G['dies']; NOW=G['now']; P0,P1,P2=.36,.174,.42; TI=-.98; cA=at(1,1190,648,ZC-34*P0); cB=at(2,1610,402,.05); cC=at(11,1376,540,.05)
def lit(x,y,k=1):                                                      # the colours of the cover: cyan at the near edge, violet at the far one
    t=math.hypot(x+13,y-15)*.028+.5; g=k*(.8+.15*(1+math.sin(x*.32+y*.18))); return tuple(lin1(min(255,(m+a*math.cos(2*math.pi*(t+p)))*g)) for m,a,p in ((90,70,.62),(120,80,.3),(190,55,.05)))
def lin1(c): c=max(0,c)/255; return c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
def ash(y,k=1): return tuple(lin1(v*k*(1-.018*y)) for v in (98,106,122))
dm=mat('die','#ffffff',.33,0,.3); N,L,p=nodes(dm); oi=N.new('ShaderNodeObjectInfo'); im=N.new('ShaderNodeTexImage'); im.image=pic('chip'); im.image.colorspace_settings.name='Non-Color'
def mth(op,a,c,cc=None):
    q=N.new('ShaderNodeMath'); q.operation=op
    for i,v in enumerate((a,c,cc)):
        if v is None: continue
        if isinstance(v,(int,float)): q.inputs[i].default_value=v
        else: L.new(v,q.inputs[i])
    return q.outputs[0]
al=oi.outputs['Alpha']; g=mth('ADD',1,mth('MULTIPLY',mth('MULTIPLY_ADD',im.outputs['Color'],2.0,-1.0),mth('MULTIPLY',al,.95)))
vs=N.new('ShaderNodeVectorMath'); vs.operation='SCALE'; L.new(oi.outputs['Color'],vs.inputs[0]); L.new(g,vs.inputs['Scale']); L.new(vs.outputs[0],p.inputs['Base Color']); L.new(vs.outputs[0],p.inputs['Emission Color']); L.new(mth('MULTIPLY',al,float(os.environ.get('GLOW','.55'))),p.inputs['Emission Strength']); L.new(mth('MULTIPLY',al,.75),p.inputs['Metallic'])
c_=.07; dv=[(-.5,-.5,0),(.5,-.5,0),(.5,.5,0),(-.5,.5,0),(-.5,-.5,.75),(.5,-.5,.75),(.5,.5,.75),(-.5,.5,.75),(-.5+c_,-.5+c_,1),(.5-c_,-.5+c_,1),(.5-c_,.5-c_,1),(-.5+c_,.5-c_,1)]
die=bpy.data.meshes.new('die'); die.from_pydata(dv,[],[(8,9,10,11)]+[f for k in range(4) for f in ((k,(k+1)%4,4+(k+1)%4,4+k),(4+k,4+(k+1)%4,8+(k+1)%4,8+k))]); die.update(); u=die.uv_layers.new(name='UVMap'); u.data.foreach_set('uv',[0,0,1,0,1,1,0,1]+[.01,.99]*32); die.materials.append(dm)
def new(name,c=None,a=-1): o=bpy.data.objects.new(name,die); C.objects.link(o); show(o,a,c); return o
Rx=lambda a: Matrix.Rotation(a,3,'X'); Rz=lambda a: Matrix.Rotation(a,3,'Z')
def wafer(t):                                                          # centre, die width, turn, height of a die, 0 cover .. 1 page
    if t<FLY0:
        k=io(t,.55,2.35); return at(1,960,540,cA.z).lerp(cA,k),P0*eo(t,0,1.5,3)*(1+.0*t)+1e-4,Rx(TI*k)@Rz(-2.9*(1-eo(t,0,2.5,3))),.34,0
    k=io(t,FLY0,LAND); c=cA.lerp(cB,k); c.z+=2.6*math.sin(math.pi*k)*(1-k); return c,P0*(P1/P0)**k,Rx(TI*(1-io(t,FLY0,LAND-.12)))@Rz(2*math.pi*k),lerp(.34,.62,k),k
D1=[new('die%03d'%i,SWAP) for i in range(NOW)]; disc=lathe('disc',[(.985,-.02),(1,-.012),(1,0),(.99,.004)],None or mat('disc','#ffffff',.3),180,30); N,L,p=nodes(disc.data.materials[0]); oi2=N.new('ShaderNodeObjectInfo'); L.new(oi2.outputs['Color'],p.inputs['Base Color']); show(disc,-1,SWAP)
DA,DB=lin('#141C2C'),lin('#F1F4F9'); tint=lambda a,c,k: tuple(lerp(x,y,k) for x,y in zip(a,c))
turn=lambda R: R.to_quaternion()
def die_on(i,c,P,R,h,k,t):
    d=dies[i]; v=R@Vector((d['x']*P,-d['y']*P,0)); s=Rz(0); q=R@Vector((0,0,1)); return c+v,(P*.92,P*.92,P*h)
last=[at(3,x,y) for x,y in G['p3']['last']]; seed=[(rng.random(),rng.uniform(-1,1),rng.uniform(-1,1),rng.uniform(-1,1)) for _ in range(400)]
S3=[UP3+1.12*(i/NOW)+.10*seed[i][0] for i in range(NOW)]; D3=.98
for f in range(0,fno(LAND)+2):
    t=f/FPS; c,P,R,h,k=wafer(t); q=turn(R); a=2*math.pi*io(t,FLY0,LAND)-2.9*(1-eo(t,0,2.5,3)) if t<FLY0 else 2*math.pi*k; kc=io(t,FLY0+.35,LAND-.1); ca,sa=math.cos(a),math.sin(a)
    if P<1e-3: P=1e-3
    key(disc,f,c+R@Vector((0,0,-.02*P)),q,(P*lerp(10.9,11.9,io(t,FLY0+.5,LAND)),)*2+(P*4,),(*tint(DA,DB,kc)[:3],1))
    for i,o in enumerate(D1):
        d=dies[i]; pos,sc=die_on(i,c,P,R,h,k,t); x=d['x']*ca+d['y']*sa; y=-(d['x']*sa-d['y']*ca); l=lit(x,y)
        if not d['t']: g=eo(t,b(3)+.9*(d['x']-d['y']+6)/26,b(3)+.9*(d['x']-d['y']+6)/26+.3); l=tint(l,ash(d['y']),g)
        key(o,f,pos,q,sc,(*tint(l,BLUE if d['t'] else GREY,kc),1-kc))
for i,o in enumerate(D1):                                              # from the wafer to the column of the next page
    p0,s0=die_on(i,cB,P1,Rz(0),.62,1,0); p1=last[i]; s1=(.18,.18,.10); ax=Vector(seed[i][1:]).normalized(); up=3.2+2.2*seed[i][0]
    for f in range(fno(S3[i])-1,fno(S3[i]+D3)+2):
        t=f/FPS; k=io(t,S3[i],S3[i]+D3); q=Q(ax,2*math.pi*(1-eo(t,S3[i]+.05,S3[i]+D3,2)) if t>S3[i] else 0)
        key(o,f,p0.lerp(p1,k)+Vector((0,0,up*4*k*(1-k))),q,tuple(lerp(x,y,k) for x,y in zip(s0,s1)))
# what 2027 adds: 73 empty squares around the wafer
ring=mesh('ring0',[(x*r,y*r,z) for z in (0,1) for r in (.5,.31) for x,y in ((-1,-1),(1,-1),(1,1),(-1,1))],[(8+k,8+(k+1)%4,12+(k+1)%4,12+k) for k in range(4)]+[(k,(k+1)%4,8+(k+1)%4,8+k) for k in range(4)]+[(4+(k+1)%4,4+k,12+k,12+(k+1)%4) for k in range(4)],solid(BLUE)); ring.hide_render=True; rg=ring.data.copy(); rg.materials[0]=solid(GREY)
out=sorted(range(NOW,len(dies)),key=lambda i: math.atan2(dies[i]['y'],dies[i]['x']))
for j,i in enumerate(out):
    d=dies[i]; o=bpy.data.objects.new('ring%d'%i,ring.data if d['t'] else rg); C.objects.link(o); o.location=cB+Vector((d['x']*P1,-d['y']*P1,0)); a=LAND+.02+.85*j/len(out); show(o,a,SWAP)
    for f in range(fno(a)-1,fno(a+.32)+2): k=eo(f/FPS,a,a+.3,3)+.35*math.sin(math.pi*lin01(f/FPS,a+.08,a+.32)); key(o,f,scale=(P1*.92*k+1e-4,P1*.92*k+1e-4,.09*k+1e-4))
# 76% stands up out of the paper when the wafer lands
q=G['p2']['big']; big=text(q['text'],'cap900.ttf',1.2,solid(BLUE,.3,.4),(0,0,0),.055,.012,rot=(0,0,0)); bpy.context.view_layer.update(); xs=[v[0] for v in big.bound_box]; ys=[v[1] for v in big.bound_box]; s=(q['x1']-q['x0'])/100/(max(xs)-min(xs)); lo=at(2,q['x0'],q['y1']); base=Vector((lo.x-min(xs)*s,lo.y-min(ys)*s,0)); big.scale=(s,s,1)
for f in range(fno(LAND)-2,fno(LAND+.7)+2): k=eo(f/FPS,LAND-.04,LAND+.5,3); key(big,f,loc=base+Vector((0,0,-.16+.22*k)))
show(big,LAND-.06,SWAP)
# the three opinions slide to where they belong
for j,s in enumerate(G['p2']['circles']):
    o,c=bead('view%d'%j,2,s); mid=at(2,884,s['box'][1]+13); a=LAND+.45+.22*j; show(o,-1,SWAP)
    for f in range(fno(a)-1,fno(a+.6)+2): key(o,f,loc=mid.lerp(c,eo(f/FPS,a,a+.55,3)))

# ---------- the charts of the other pages stand up as the camera comes ----------
def stand(o,c=SWAP): show(o,-1,c); return o
cols={}
for r in G['p3']['rects']: cols.setdefault((round((r['box'][0]-100)/262-.12),r['fill'],r['op']),[]).append(rect(3,r['box']))
for (kx,fill,op),l in cols.items(): o=stand(boxes('col%d%s'%(kx,fill),l,.10,solid(over_white(rgb(fill),op) if op<1 else rgb(fill)),.012)); a=b(13.6)+.10*kx; grow(o,a,a+.55)
fills={}
for r in G['p4']['rects']: fills.setdefault(r['fill'],[]).append(rect(4,r['box']))
for fill,l in fills.items(): stand(boxes('mix'+fill,l,.16,solid(rgb(fill))))
lay('over04',paper('over-04',True),4,None,SWAP,.166,th=.0001).visible_shadow=False
RUN0,RUN1=b(18.4),b(21.2)
for j,s in enumerate(G['p5']['circles']):
    o,c=bead('road%d'%j,5,s,.17); put(o,c); stand(o); a=lerp(RUN0,RUN1,(s['box'][0]-560)/1110)-.18
    for f in range(fno(a)-1,fno(a+.45)+2): t=f/FPS; k=eo(t,a,a+.35,3)+.5*math.sin(math.pi*lin01(t,a+.05,a+.42)); key(o,f,scale=lerp(.55,1,k))
for n in (6,9):
    for j,s in enumerate(G['p%d'%n]['circles']): o,c=bead('dot%d-%d'%(n,j),n,s); put(o,c); stand(o)
# the chosen column comes off the page
x,y,wd,ht=G['p7']['slab']; SL0=b(23)-.1; slab=sheet('slab',paper('full-07'),wd/100,ht/100,.09,(x/1920,1-(y+ht)/1080,(x+wd)/1920,1-y/1080)); show(slab,-1,SWAP); sc0=at(7,x+wd/2,y+ht/2,.012)
for f in range(fno(SL0)-1,fno(b(26.5))+2): t=f/FPS; k=eo(t,SL0,SL0+.8,3); key(slab,f,sc0+Vector((0,0,.36*k)),Q((0,1,0),0))
# the slider and the bars it moves
val=lambda t: lerp(34,20,io(t,PULL0,PULL1)); E34,E20=G['p8']['34'],G['p8']['20']; BH=.26
state=lambda t: str(round(val(t)))
edges={}                                                               # when each picture of the page is on
for f in range(0,fno(DUR)+1): edges.setdefault(state(f/FPS),[]).append(f)
for v,l in edges.items():
    a,c=l[0]/FPS,(l[-1]+1)/FPS; first=v=='34'; lay('p08-'+v,paper('base-08-'+v),8,-1 if first else a,min(SWAP,c)); o=lay('over08-'+v,paper('over-08-'+v,True),8,-1 if first else a,min(SWAP,c),BH+.006,th=.0001); o.visible_shadow=False
for j,(r,r2) in enumerate(zip(E34['rects'],E20['rects'])):
    x,y,wd,ht=r['box']; o=stand(boxes('bar%d'%j,[(0,-ht/200,1,ht/200)],BH,solid(over_white(rgb(r['fill']),r['op']) if r['op']<1 else rgb(r['fill'])),.02)); o.location=at(8,x,y+ht/2); o.scale=(wd/100,1,1)
    if abs(r2['box'][2]-wd)+abs(r2['box'][0]-x)>.5:
        for f in range(fno(PULL0)-1,fno(PULL1)+2): k=(34-val(f/FPS))/14; key(o,f,at(8,lerp(x,r2['box'][0],k),y+ht/2),scale=(lerp(wd,r2['box'][2],k)/100,1,1))
def pill(name,x0,x1,y,h,m,r=.08): c=[(math.cos(a),math.sin(a)) for a in [math.pi/2+i*math.pi/10 for i in range(11)]]; pts=[(x0+r+r*u,y+r*v) for u,v in c]+[(x1-r-r*u,y-r*v) for u,v in c]; n=len(pts); return mesh(name,[(u,v,0) for u,v in pts]+[(u,v,h) for u,v in pts],[tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],m,60)
knobs=[]
for j,i in enumerate(E34['inputs']):
    x,y,wd,ht=i['box']; yc=y+ht/2; pa,pb=at(8,x,yc),at(8,x+wd,yc); stand(pill('track%d'%j,pa.x,pb.x,pa.y,.05,solid(over_white(INK,.2),.7,0))); kx=lambda v: x+32+v*(wd-64)
    dark=pill('done%d'%j,0,1,0,.056,solid(INK),.0799) if False else stand(boxes('done%d'%j,[(0,-.08,1,.08)],.056,solid(INK,.7,0),.004)); dark.location=at(8,x+6,yc); dark.scale=((kx(i['at'])-x-6)/100,1,1)
    r0=stand(lathe('knob%d'%j,[(.32,.05),(.32,.24),(.30,.27),(.255,.27),(.25,.255)],solid(INK,.62,0),64,40)); r1=stand(lathe('cap%d'%j,[(.25,.1),(.25,.285),(.235,.30)],solid(BLUE if j==0 else GREY,.6,0),64,40)); knobs.append((r0,r1,dark,kx,yc,x))
    for o in (r0,r1): o.location=at(8,kx(i['at']),yc)
r0,r1,dark,_,yc,x0=knobs[0]; kx=lambda v: x0+32+v/60*(540-64)
for f in range(fno(PULL0)-1,fno(PULL1)+2):
    v=val(f/FPS); [key(o,f,at(8,kx(v),yc)) for o in (r0,r1)]; key(dark,f,scale=((kx(v)-x0-6)/100,1,1))
# the pointer that pulls it
ap=[(0,0),(0,-1.62),(.37,-1.27),(.62,-1.86),(.87,-1.76),(.62,-1.18),(1.13,-1.18)]
def plate(name,pts,z0,z1,m): n=len(pts); return mesh(name,[(u,v,z0) for u,v in pts]+[(u,v,z1) for u,v in pts],[tuple(reversed(range(n,2*n))),tuple(range(n))]+[((i+1)%n,i,n+i,n+(i+1)%n) for i in range(n)],m)
def fat(pts,d):                                                        # the same outline, d wider
    out=[]; n=len(pts)
    for i in range(n):
        p,q,r=(Vector(pts[(i+j)%n]) for j in (-1,0,1)); a,c=(q-p).normalized(),(r-q).normalized(); na,nc=Vector((a.y,-a.x)),Vector((c.y,-c.x)); m=(na+nc).normalized(); out.append(tuple(q-m*(-1)*d/max(.35,m.dot(na))*(-1)))
    return out
cu=group('cursor',[],(0,0,0)); wm=solid((.95,.95,.95),.4); parts=[plate('cur-w',fat(ap,-.085),0,.10,wm),plate('cur-k',ap,.05,.125,solid(INK,.75,0))]
for o in parts: o.parent=cu; o.scale=(.62,.62,1); show(o,b(29),b(36.2))
for f in range(fno(b(29))-1,fno(b(36.2))+2):
    t=f/FPS; hold=at(8,kx(val(t))+4,yc-2,.36); far=at(8,1010,1010,1.5); k=io(t,b(29),PULL0-.12); z=.34*(1-io(t,PULL0-.14,PULL0))+.34*io(t,PULL1+.05,PULL1+.25); p=far.lerp(hold,k)+Vector((0,0,z)); g=io(t,PULL1+.35,b(36)); p=p.lerp(at(8,820,900,2.2),g); key(cu,f,p)
# the three risks pull the share down
for j in range(3):
    rod,bl,rd=G['p10']['marks'][3*j:3*j+3]; o,c=bead('safe%d'%j,10,bl,.16); put(o,c); stand(o); o,c1=bead('risk%d'%j,10,rd,.20); stand(o); a=b(36.3)+.24*j; bar=stand(boxes('fall%d'%j,[(-1,-.06,0,.06)],.085,solid(RISK),.012)); ln=c.x-c1.x
    for f in range(fno(a)-1,fno(a+.7)+2): k=eo(f/FPS,a,a+.62,3); key(o,f,loc=c.lerp(c1,k)); key(bar,f,loc=c,scale=(max(1e-3,ln*k),1,1))
# the last page: the wafer again, with what 2027 adds
D2=[new('end%03d'%i,PILE+.3,b(38)) for i in range(len(dies))]; e2=lathe('disc2',[(.985,-.02),(1,-.012),(1,0),(.99,.004)],disc.data.materials[0],180,30); show(e2,-1,PILE+.3); key(e2,0,cC+Vector((0,0,-.012)),scale=(P2*11.9,P2*11.9,1),color=(*DA[:3],1))
for i,o in enumerate(D2):
    d=dies[i]; r=math.hypot(d['x'],d['y']); old=i<NOW; a=(b(38.6)+.052*r+.12*seed[i][0]) if old else b(41)+.012*((d['x']+d['y'])+14); du=.75 if old else .42; p1=cC+Vector((d['x']*P2,-d['y']*P2,0)); an=seed[i][1]*3.1; p0=p1+Vector((math.cos(an)*(5+6*seed[i][0]),math.sin(an)*5,9+8*seed[i][0])) if old else p1+Vector((0,0,1.6)); ax=Vector(seed[i][1:]).normalized(); col=(lit(d['x'],d['y'],.5 if old else 1.12) if d['t'] else ash(d['y'],.6 if old else 1.6)); o.color=(*col,1)
    for f in range(fno(a)-1,fno(a+du)+2): t=f/FPS; k=eo(t,a,a+du,3); key(o,f,p0.lerp(p1,k),Q(ax,(5.5 if old else 0)*(1-k)),tuple(max(1e-4,q*min(1,6*lin01(t,a,a+du))) for q in (P2*.92,P2*.92,P2*.42)))

# ---------- all the pages ----------
rows=[['01','storm','03','cups'],['02','05','11','ball','13'],['record','04','08','06','eyes'],['09','10','12','07']]; o11=at(11,960,540); gc=o11-Vector((0,6.0,0)); WL=[]
for r,l in enumerate(rows):
    for c,n in enumerate(l): WL.append((n,gc+Vector(((c-(len(l)-1)/2)*20.3,(1.5-r)*12.0,0))))
order=['storm','record','ball','eyes','cups','01','08','07','02','05','03','10','04','09','06','11','12','13']; NP=len(order); DZ=.17; sc=gc+Vector((11.4,.4,0)); FL=[b(51)+BT*j for j in range(9)]; FD=.52
zrank=lambda r: .02+(NP-1-r)*DZ
for n,slot in WL[:8]+WL[17:]+WL[9:17]+WL[8:9]:                         # this order keeps every page's place in the stack
    o=sheet('w-'+n,paper('wall-'+n)); num=n.isdigit(); j=order.index(n); show(o,PILE+.3 if n=='11' else SWAP); s0=at(int(n),960,540) if num else slot+Vector((55*(1 if slot.x>gc.x else -1),30*(1 if n in('storm','cups') else -1),46)); a=WALL-.1+.052*((WL.index((n,slot))*7)%18)+(0 if num else .35); du=1.05 if num else 1.0; rz=0 if num else .7*(1 if slot.x>gc.x else -1); jit=(rng.uniform(-.16,.16),rng.uniform(-.12,.12),math.radians(rng.uniform(-1.6,1.6)))
    for f in range(fno(SWAP)-1,fno(b(46.2))+1):
        t=f/FPS; k=eo(t,a,a+du,4) if num else eo(t,a,a+du,3); p=s0.lerp(slot,k); p.z=(slot.z if num else s0.z*(1-k))+(.25+.35*(j%6))*(math.sin(math.pi*lin01(t,a,a+du))**.6 if num and t>a else 0); key(o,f,p,Q((0,0,1),rz*(1-k)))
    pa=PILE+.035*(NP-1-j); pd=.85
    for f in range(fno(pa)-1,fno(DUR)+1):
        t=f/FPS; done=sum(t>=x+FD for x in FL); cur=[x for x in FL if x<=t<x+FD]; rank=(j-done)%NP; z=zrank(rank); p=sc+Vector((jit[0],jit[1],z)); q=jit[2]
        if t<pa+pd: k=io(t,pa,pa+pd); base=slot.lerp(sc+Vector((jit[0],jit[1],0)),k); p=Vector((base.x,base.y,lerp(0,z,k)+(1.2+.25*(NP-j))*math.sin(math.pi*k))); q=jit[2]*k
        elif cur:
            k=lin01(t,cur[0],cur[0]+FD); e=io(k,0,1)
            if rank==0: out=math.sin(math.pi*e); side=eo(k,0,.5,2) if k<.5 else 1-ei(k,.5,1,2); zz=lerp(z+.5*eo(k,0,.2,2),zrank(NP-1)-.0,io(k,.38,.62)); p=sc+Vector((jit[0],jit[1]+11.6*side,zz)); q=jit[2]+.10*side
            else: p=sc+Vector((jit[0],jit[1],lerp(z,zrank(rank-1),io(k,.3,1))))
        elif t>FL[-1]+FD+.05 and f>fno(FL[-1]+FD)+2: break
        key(o,f,p,Q((0,0,1),q))
# ---------- the name ----------
def line(name,f,w,h,x,y,a,c):
    m=paper(f,True); N,L,p=nodes(m); v=N.new('ShaderNodeValue'); mu=N.new('ShaderNodeMath'); mu.operation='MULTIPLY'; L.new(next(n for n in N if n.type=='TEX_IMAGE').outputs['Alpha'],mu.inputs[0]); L.new(v.outputs[0],mu.inputs[1]); L.new(mu.outputs[0],p.inputs['Alpha']); o=sheet(name,m,w,h,.0001); o.location=(x+w/2,y-h/2,-.044); o.visible_shadow=False; show(o,a-.05,c)
    for t0,t1,u,w_ in ((a,a+.45,0,1),)+(((c-.35,c-.05,1,0),) if c else ()):
        for f_ in range(fno(t0)-1,fno(t1)+2): v.outputs[0].default_value=lerp(u,w_,io(f_/FPS,t0,t1)); v.outputs[0].keyframe_insert('default_value',frame=f_)
LX=gc.x-23.4; LY=gc.y
line('la','line-a',21.6,21.6*172.8/1537.8,LX,LY+1.6,b(49.4),NAME-.1); line('lb','line-b',17.6,17.6*276/1176.2,LX+.1,LY-.5,NAME+.35,None)
nm=text('Beatdeck 2.3','cap900.ttf',3.4,solid(INK,.7,0),(0,0,0),.20,.03,rot=(0,0,0)); bpy.context.view_layer.update(); xs=[v[0] for v in nm.bound_box]; ys=[v[1] for v in nm.bound_box]; s=21.6/(max(xs)-min(xs)); nm.scale=(s,s,1); show(nm,NAME-.08)
for f in range(fno(NAME)-3,fno(NAME+.8)+2): k=eo(f/FPS,NAME-.05,NAME+.55,3); key(nm,f,loc=(LX-min(xs)*s,LY+.75-min(ys)*s,-.05-.46+.66*k))

# ---------- the camera ----------
cam=camera((0,0,10),(0,0,0),40,1,10); cam.data.dof.use_dof=True; cam.rotation_mode='QUATERNION'
V=lambda n,x,y,d,th,ph,z=0,lens=40,sx=0,sy=0,ap=.15: [*at(n,x,y,z),d,th,ph,lens,sx,sy,ap]      # what it looks at, from how far, tilt, side, lens, shift, how much is out of focus
cov=[CAM.x,CAM.y,0,ZC,0,0,32.61,-230/1920,108/1920,.0]; G0=[gc.x,gc.y,0]
ST=[(0,FLY0,cov,cov),
    (LAND,UP3,V(2,1330,440,13.0,36,-12),V(2,830,455,17.6,30,-5)),
    (b(15.2),b(17.8),V(3,1010,500,19.0,34,9),V(3,1430,490,12.8,32,13)),
    (b(19.2),b(21.8),V(5,700,440,18.6,40,-14),V(5,1230,420,14.6,41,-7)),
    (b(23.4),b(25.8),V(7,840,500,19.4,36,-3),V(7,895,492,17.6,32,3)),
    (b(27.3),b(35),V(8,950,540,21.2,24,-7,ap=.10),V(8,920,556,19.7,19,-3,ap=.10)),
    (b(36.5),b(38.3),V(10,1130,420,17.0,38,10),V(10,1330,410,13.2,38,12)),
    (b(40),WALL,V(11,960,540,21.33,0,0,lens=40.12,ap=.03),V(11,960,540,21.33,0,0,lens=40.12,ap=.03)),
    (b(46.3),PILE+.2,[gc.x+1,gc.y-1.2,0,110,23,-5,40,0,0,.2],[gc.x+1,gc.y-1.2,0,105,24,-4,40,0,0,.2]),
    (b(50.2),DUR,[gc.x-.7,gc.y+.1,0,62.5,40,-7,40,0,0,.22],[gc.x-.7,gc.y+.1,0,59.0,35,-3,40,0,0,.22])]
LIFT={3:3.0,4:2.0,6:3.5}                                                # rises on the way when pages are skipped
def campose(t):
    for i,(a,c,A,Z) in enumerate(ST):
        if t<=c or i==len(ST)-1:
            if t>=a: k=(t-a)/max(1e-6,c-a); return [lerp(x,y,k) for x,y in zip(A,Z)]
            a0,c0,A0,Z0=ST[i-1]; T_=a-c0; s=(t-c0)/T_; o=[]
            for x0,x1,z,y in zip(A0,Z0,A,Z):
                v0=(x1-x0)/max(1e-6,c0-a0)*T_; v1=(y-z)/max(1e-6,c-a)*T_; h=z-x1; o.append(x1+v0*s+(10*h-6*v0-4*v1)*s**3+(-15*h+8*v0+7*v1)*s**4+(6*h-3*v0-3*v1)*s**5)
            o[3]+=LIFT.get(i,0)*math.sin(math.pi*s)**2; return o
qq=None
for f in range(-1,fno(DUR)+2):
    x,y,z,d,th,ph,le,sx,sy,ap_=campose(max(0,min(DUR,f/FPS))); th,ph=math.radians(th),math.radians(ph); Z=Vector((math.sin(th)*math.sin(ph),-math.sin(th)*math.cos(ph),math.cos(th))); X=Vector((math.cos(ph),math.sin(ph),0)); Y=Z.cross(X); q=Matrix((X,Y,Z)).transposed().to_quaternion()
    if qq: q.make_compatible(qq)
    qq=q; key(cam,f,Vector((x,y,z))+Z*d,q); cd=cam.data; cd.lens=le; cd.shift_x=sx; cd.shift_y=sy; cd.dof.focus_distance=d; cd.dof.aperture_fstop=le/1000/(2*max(.0005,ap_)); [cd.keyframe_insert(n,frame=f) for n in ('lens','shift_x','shift_y')]; [cd.dof.keyframe_insert(n,frame=f) for n in ('focus_distance','aperture_fstop')]
render(exposure=float(os.environ.get('EXP','0')),bounces=4); S.cycles.max_bounces=4; S.cycles.diffuse_bounces=2; S.cycles.glossy_bounces=2; S.cycles.transparent_max_bounces=8; S.cycles.adaptive_threshold=float(os.environ.get('NOISE','.06')); S.render.fps=24
S.render.use_motion_blur=os.environ.get('MB','1')=='1'; S.render.motion_blur_shutter=.42; S.render.use_persistent_data=True; S.cycles.use_animated_seed=False
from bpy_extras.object_utils import world_to_camera_view as wv
def edge(f,pts): S.frame_set(f); bpy.context.view_layer.update(); q=[wv(S,cam,Vector(p)) for p in pts]; return [(round(a.x*1920),round((1-a.y)*1080)) for a in q]
if os.environ.get('EDGE'):
    top=NP*DZ; st=[(sc.x+x*9.6,sc.y+y*5.4,z) for x in (-1,1) for y in (-1,1) for z in (0,top)]
    for f in (750,800,899): print('EDGE',f,'stack',edge(f,st),'words',edge(f,[(LX,LY+3.4,0),(LX+21.6,LY+3.4,0),(LX,LY-4.7,0)]))
    for f in (695,704): print('EDGE',f,'wall',edge(f,[(gc.x+x*51,gc.y+y*23.6,0) for x in (-1,1) for y in (-1,1)]))
print('objects',len(C.objects),'built',round(time.time()-T0,1) if 'T0' in globals() else '')
if __name__=='__main__' and not os.environ.get('BUILD'):
    d=B+'rough/'+os.environ.get('DIR','rep')+'/'; os.makedirs(d,exist_ok=True); fr=[int(x) for x in os.environ['FR'].split(',')] if os.environ.get('FR') else [0,fno(DUR),1]; L_=[int(x) for x in os.environ['AT'].split(',')] if os.environ.get('AT') else range(*fr); t1=time.time(); n=0
    for i in L_:
        f=d+'%04d.png'%i
        if os.path.exists(f) and not os.environ.get('AGAIN'): continue
        S.frame_set(i); S.render.filepath=f; bpy.ops.render.render(write_still=True); n+=1
    print('SHOT rep frames',n,'seconds',round(time.time()-t1,1),flush=True)
