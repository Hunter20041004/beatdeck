# The score is sewn onto the ball. Seen from above, on a blue table, in hard sun.
import os
exec(open('common.py').read()); sys.path.insert(0,B); from sew import *
rng=np.random.default_rng(12); ev=lambda k,d: float(os.environ.get(k,d)); BL=os.environ.get('BL','#1F7BEA')
# ---- where the ball sits: its own frame has the lettering in front (+z), up is +y
ROLL,TILT,TURN=ev('ROLL','7'),ev('TILT','6'),ev('TURN','0'); ZC=1.0
MB=Matrix.Rotation(math.radians(ROLL),3,'Z')@Matrix.Rotation(math.radians(TILT),3,'X')@Matrix.Rotation(math.radians(TURN),3,'Y'); MBn=np.array(MB)
# ---- lettering
p1,r1=.0082,.0051; p2,r2=.0064,.0040
num,_=outlines(F+'slab.ttf','4:0',1,.0); lo,hi=bounds(num); k=ev('NUM','.60')/(hi[1]-lo[1]); num=shift(num,-(lo[0]+hi[0])/2*k,-(lo[1]+hi[1])/2*k+ev('NY','.215'),k)
han,_=outlines(F+os.environ.get('HF','ball700.ttf'),'贏日本',ev('HS','.40'),ev('HG','.015')); lo,hi=bounds(han); han=shift(han,-(lo[0]+hi[0])/2,-(lo[1]+hi[1])/2+ev('HY','-.365'))
PZ=[stitch(g,math.radians(a),p1,r1,.044,.075,rng,.19) for g,a in zip(num,(28,28,28))]+[stitch(g,math.radians(a),p2,r2,.017,.024,rng,.13) for g,a in zip(han,(38,38,38))]
print('stitches',[len(p) for p,_ in PZ]); L1=np.concatenate([onball(*q) for q in PZ[:3]]); L2=np.concatenate([onball(*q) for q in PZ[3:]])
ends=np.concatenate([L1[:,0],L1[:,-1],L2[:,0],L2[:,-1]]); ends/=np.linalg.norm(ends,axis=1,keepdims=True)
# ---- the seam: 108 pairs of stitches
sm=seam(); d=np.linalg.norm(np.diff(sm,axis=0,append=sm[:1]),axis=1); s=np.concatenate([[0],d.cumsum()]); LEN=s[-1]; closed=np.concatenate([sm,sm[:1]])
def at(q): q=np.mod(q,LEN); return np.stack([np.interp(q,s,closed[:,i]) for i in range(3)],-1)
unit=lambda q:q/np.linalg.norm(q,axis=-1,keepdims=True)
K=108; q0=(np.arange(K)+.5)*LEN/K; hw=.098; adv=.62*LEN/K; M=18; tt=np.linspace(0,1,M); legs=[]; holes=[]
for sd in (-1,1):
    w=sd*hw*(1-tt)**1.0+sd*.006; pos=q0[:,None]+adv*tt**.9; c0=at(pos); tg=unit(at(pos+.004)-at(pos-.004)); side=np.cross(c0,tg); base=unit(c0+side*w[None,:,None]); h=.020*np.sin(math.pi*np.clip(tt*1.02,0,1))**.55-.012*(tt<.03)-.004*(tt>.97); legs.append(base*(1+h)[None,:,None]); holes.append(base[:,0])
legs=np.concatenate(legs); holes=np.concatenate(holes)
# ---- leather
nl,nn=(500,1000) if W<800 else (900,1800) if W<1500 else (1300,2600); la=np.linspace(-math.pi/2,math.pi/2,nl+1); lo=np.linspace(-math.pi,math.pi,nn+1); LA,LO=np.meshgrid(la,lo,indexing='ij'); D=np.stack([np.cos(LA)*np.sin(LO),np.sin(LA),np.cos(LA)*np.cos(LO)],-1); fl=D.reshape(-1,3)
ds=cKDTree(sm).query(fl,distance_upper_bound=.3)[0]; ds[~np.isfinite(ds)]=.3; dh=cKDTree(holes).query(fl,distance_upper_bound=.1)[0]; dh[~np.isfinite(dh)]=.1; de=cKDTree(ends).query(fl,distance_upper_bound=.1)[0]; de[~np.isfinite(de)]=.1
hgt=.0125*np.exp(-(ds/.055)**2)-.026*np.exp(-(ds/.0085)**2)-.015*np.exp(-(dh/.016)**2)-.0065*np.exp(-(de/.016)**2); V=fl*(1+hgt)[:,None]
uv=np.stack([(LO/ev('SW','.80')+.5).ravel(),((LA-ev('SY','.665'))/(ev('SW','.80')/4)+.5).ravel()],-1); I=np.arange((nl+1)*(nn+1)).reshape(nl+1,nn+1); Q=np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1).reshape(-1,4)
lea=mat('leather','#F1EADC',.46,0,.12); N,L,p=nodes(lea); p.inputs['Subsurface Weight'].default_value=.12; p.inputs['Subsurface Radius'].default_value=(.02,.012,.008); p.inputs['Subsurface Scale'].default_value=1
im=N.new('ShaderNodeTexImage'); im.image=bpy.data.images.load(B+'prints/stamp.png'); im.extension='CLIP'; um=N.new('ShaderNodeUVMap'); um.uv_map='uv'; L.new(um.outputs[0],im.inputs[0])
co=N.new('ShaderNodeTexCoord'); n1=N.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value=5; n1.inputs['Detail'].default_value=5; L.new(co.outputs['Object'],n1.inputs['Vector']); mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[6].default_value=lin('#F6F0E4'); mx.inputs[7].default_value=lin('#DFD0B6'); L.new(n1.outputs[0],mx.inputs[0])
n2=N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=60; n2.inputs['Detail'].default_value=3; L.new(co.outputs['Object'],n2.inputs['Vector']); rp=N.new('ShaderNodeMapRange'); rp.inputs[1].default_value=.28; rp.inputs[2].default_value=.5; rp.inputs[3].default_value=.72; rp.inputs[4].default_value=.97; L.new(n2.outputs[0],rp.inputs[0]); mu=N.new('ShaderNodeMath'); mu.operation='MULTIPLY'; L.new(im.outputs['Alpha'],mu.inputs[0]); L.new(rp.outputs[0],mu.inputs[1])
ink=N.new('ShaderNodeMix'); ink.data_type='RGBA'; ink.inputs[7].default_value=lin('#17337F'); L.new(mu.outputs[0],ink.inputs[0]); L.new(mx.outputs[2],ink.inputs[6]); L.new(ink.outputs[2],p.inputs['Base Color'])
v1=N.new('ShaderNodeTexVoronoi'); v1.inputs['Scale'].default_value=130; L.new(co.outputs['Object'],v1.inputs['Vector']); n3=N.new('ShaderNodeTexNoise'); n3.inputs['Scale'].default_value=34; n3.inputs['Detail'].default_value=6; L.new(co.outputs['Object'],n3.inputs['Vector']); ad=N.new('ShaderNodeMath'); ad.operation='MULTIPLY_ADD'; ad.inputs[1].default_value=.35; L.new(v1.outputs[0],ad.inputs[0]); L.new(n3.outputs[0],ad.inputs[2]); bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=ev('PORE','.6'); bp.inputs['Distance'].default_value=.006; L.new(ad.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],p.inputs['Normal'])
skin=quads('leather',V,uv,Q,lea)
# ---- thread
def yarn(name,col,ply,tw,rough=.42,bmp=.75):
    m=mat(name,col,rough,0,.0); N,L,p=nodes(m); p.inputs['Sheen Weight'].default_value=.35; p.inputs['Sheen Roughness'].default_value=.35; um=N.new('ShaderNodeUVMap'); um.uv_map='uv'; sp=N.new('ShaderNodeSeparateXYZ'); L.new(um.outputs[0],sp.inputs[0])
    a=N.new('ShaderNodeMath'); a.operation='MULTIPLY'; a.inputs[1].default_value=tw; L.new(sp.outputs[0],a.inputs[0]); b=N.new('ShaderNodeMath'); b.operation='MULTIPLY_ADD'; b.inputs[1].default_value=ply; L.new(sp.outputs[1],b.inputs[0]); L.new(a.outputs[0],b.inputs[2]); f=N.new('ShaderNodeMath'); f.operation='PINGPONG'; f.inputs[1].default_value=.5; L.new(b.outputs[0],f.inputs[0]); g=N.new('ShaderNodeMath'); g.operation='POWER'; g.inputs[1].default_value=.55; L.new(f.outputs[0],g.inputs[0])
    bu=N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=bmp; bu.inputs['Distance'].default_value=.0035; L.new(g.outputs[0],bu.inputs['Height']); L.new(bu.outputs[0],p.inputs['Normal'])
    c=N.new('ShaderNodeMix'); c.data_type='RGBA'; h=lin(col); c.inputs[6].default_value=(h[0]*.5,h[1]*.4,h[2]*.4,1); c.inputs[7].default_value=h; L.new(g.outputs[0],c.inputs[0]); L.new(c.outputs[2],p.inputs['Base Color']); return m
RED=os.environ.get('RED','#D90D24'); y1=yarn('yarn',RED,2,.55,.34,.32); y2=yarn('waxed',RED,3,2.3,.5,.95)
objs=[skin,tubes('letters',L1,r1,y1),tubes('letters2',L2,r2,y1,8),tubes('seam',legs,.0165,y2,14)]
# ---- needle half way through the leather, and the thread running off
def sph(lon,lat,r=1): a,b=math.radians(lon),math.radians(lat); return np.array([math.cos(b)*math.sin(a),math.sin(b),math.cos(b)*math.cos(a)])*r
A,Bp=sph(ev('A1','45'),ev('A2','-20')),sph(ev('B1','28'),ev('B2','-37')); ax=unit(A-Bp); LN=1.12; tip=Bp-ax*.15; eye=tip+ax*LN
st=mat('needle','#D9DEE4',.16,1); z=np.linspace(0,1,60); prof=np.where(z<.22,.0125*(z/.22)**.7,.0125); prof=np.where(z>.90,.0125*(1-.25*(z-.90)/.1),prof); body=tip+ax*(z[:,None]*LN*.90); pts=np.stack([body]); objs.append(tubes('needle',pts,prof[None],st,20,N=(0,0,1)))
sidev=unit(np.cross(ax,(0,0,1))); an=np.linspace(0,2*math.pi,49); ring=eye-ax*.062+ax*(.066*np.cos(an))[:,None]+sidev*(.0165*np.sin(an))[:,None]; objs.append(tubes('eye',ring[None],.0062,st,12,N=(0,0,1)))
def smooth(P,n=260):
    P=np.array(P,float); P=np.concatenate([[2*P[0]-P[1]],P,[2*P[-1]-P[-2]]]); out=[]
    for i in range(1,len(P)-2):
        for t in np.linspace(0,1,n//(len(P)-3),endpoint=False): a,b,c,d=P[i-1:i+3]; out.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(out+[P[-2]])
ho=eye-ax*.070; toball=lambda q: MBn.T@(np.array(q)-np.array([0,0,ZC]))  # table coordinates -> ball frame
tail=[sph(27,-46,.985),sph(29,-44.5,1.02)]+[]
free=[ho+np.array([-.03,-.02,-.03]),ho,ho+np.array([.05,.03,.03])]+[toball(q) for q in ((1.44,.16,.60),(1.60,.38,.22),(1.62,.62,.03),(1.42,.76,.013),(1.24,.60,.013),(1.36,.42,.013),(1.62,.46,.030),(1.95,.70,.013),(2.5,.9,.013),(3.4,.8,.013))]
objs.append(tubes('tail',smooth(free,420)[None],.0076,y1,12,N=(0.02,0.03,1)))
for o in objs: o.matrix_world=Matrix.Translation((0,0,ZC))@MB.to_4x4()
# ---- table and light
tb=mat('table',BL,.62); N,L,p=nodes(tb); mesh('table',[(-30,-30,0),(30,-30,0),(30,30,0),(-30,30,0)],[(0,1,2,3)],tb)
sun=bpy.data.lights.new('sun','SUN'); sun.energy=ev('SUN','4.6'); sun.angle=math.radians(ev('SOFT','1.6')); sun.color=lin('#FFF1DC')[:3]; so=obj('sun',sun); so.rotation_euler=(-Vector((-ev('SX','.95'),ev('SV','.62'),ev('SZ','.92')))).to_track_quat('-Z','Y').to_euler()
world('#CFE2FF',ev('SKY','.62'))
cx,cy,DIST=ev('CX','.10'),ev('CY','.06'),ev('DIST','9'); LNS=ev('LENS','96'); camera((cx,cy-ev('LEAN','0'),DIST),(cx,cy,ZC),LNS,ev('FST','5.6'),DIST-ZC-.93)
def onpage(lon,lat): q=MBn@sph(lon,lat)+np.array([0,0,ZC]); return pix(q)
print('top',onpage(0,90),'left',onpage(-90,0),'right',onpage(90,0),'bottom',onpage(0,-90),'middle',onpage(0,0)); print('verts',sum(len(o.data.vertices) for o in objs))
render(exposure=ev('EX','0'))
