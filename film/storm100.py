# The creative page: a typhoon seen from above, the ball in its eye, the words carried round by the wind.
exec(open('common.py').read())
rng=np.random.default_rng(7); C0=(0,0,.7)
# the colours of the radar map, weak rain to violent rain
scale=[(0,'#0B2BC4'),(.16,'#1561F0'),(.28,'#18B7F2'),(.38,'#12B85A'),(.5,'#0A8F3E'),(.58,'#FFE01F'),(.68,'#FF9A12'),(.78,'#F3301C'),(.9,'#C4123C'),(1,'#D61FA4')]
sx=np.array([a for a,_ in scale]); sc=np.array([lin(c)[:3] for _,c in scale])
def inten(rho,th): w=.5+.5*np.cos(3*(th+np.log(rho/3)/.40)); return 1.02*np.exp(-((rho-3.9)/1.9)**2)+.78*w**1.7*np.exp(-(rho-4)/13)+.05,w
def height(rho,w): return .7-5.6*np.exp(-(rho-2.75)/1.05)-.006*(rho-6)**2+.9*w*np.exp(-((rho-8)/7)**2)
M=30000; rho=2.95+22*rng.random(M)**1.25; th=rng.uniform(0,2*np.pi,M); I,w=inten(rho,th); I=I+rng.normal(0,.06,M); keep=rng.random(M)<np.clip((I-.1)*1.5,0,1); rho,th,I=rho[keep],th[keep],I[keep]; n=len(rho)
K=13; s=np.linspace(0,1,K)[None]; L=(rng.uniform(.25,.95,n)*(5/rho)**.55)[:,None]; TH=th[:,None]+s*L; RO=rho[:,None]*np.exp(-.24*s*L); _,WW=inten(RO,TH)
Z=height(RO,WW)+rng.uniform(-.35,.45,n)[:,None]; P=np.stack([RO*np.cos(TH),RO*np.sin(TH),Z],-1)
tan=np.gradient(P,axis=1); tan/=np.linalg.norm(tan,axis=-1,keepdims=True); er=np.stack([np.cos(TH),np.sin(TH),(height(RO+.05,WW)-height(RO-.05,WW))/.1],-1); er/=np.linalg.norm(er,axis=-1,keepdims=True); nor=np.cross(er,tan); nor/=np.linalg.norm(nor,axis=-1,keepdims=True); er=np.cross(tan,nor)
bank=rng.normal(0,.28,n)[:,None,None]; wd=er*np.cos(bank)+nor*np.sin(bank); nn=np.cross(wd,tan)*-1
wid=(rng.uniform(.05,.26,n)*(.75+rho/16))[:,None]*np.sin(np.pi*np.clip(s*.94+.03,0,1))**.45; t=.016
V=np.stack([P+wd*wid[...,None]/2*a+nn*t*b for a,b in ((-1,-1),(1,-1),(1,1),(-1,1))],2).reshape(-1,3)
base=(np.arange(n)[:,None]*K+np.arange(K-1)[None]).reshape(-1)*4; FC=np.concatenate([np.stack([base+a,base+(a+1)%4,base+4+(a+1)%4,base+4+a],-1) for a in range(4)])
cap=np.arange(n)*K*4; FC=np.concatenate([FC,np.stack([cap+3,cap+2,cap+1,cap],-1),np.stack([cap+(K-1)*4+a for a in range(4)],-1)])
col=np.stack([np.interp(np.clip(I,0,1),sx,sc[:,i]) for i in range(3)],-1)*rng.uniform(.8,1.12,n)[:,None]; col=np.concatenate([np.clip(col,0,1),np.ones((n,1))],1)
me=bpy.data.meshes.new('wind'); me.from_pydata(V.tolist(),[],FC.tolist()); ca=me.color_attributes.new(name='Col',type='FLOAT_COLOR',domain='POINT'); ca.data.foreach_set('color',np.repeat(col,K*4,0).astype(np.float32).ravel())
paint=mat('paint','#FFFFFF',.55,0,.0); N,Lk,p=nodes(paint); p.inputs['Specular IOR Level'].default_value=.3; a=N.new('ShaderNodeAttribute'); a.attribute_name='Col'; Lk.new(a.outputs['Color'],p.inputs['Base Color']); obj('wind',me,paint); print('strips',n)
dm=mesh('deep',[(-90,-90,-7),(90,-90,-7),(90,90,-7),(-90,90,-7)],[(0,1,2,3)],mat('deep','#000000',1)); q=nodes(dm.data.materials[0])[2]; q.inputs['Specular IOR Level'].default_value=0; q.inputs['Emission Color'].default_value=lin('#03082B'); q.inputs['Emission Strength'].default_value=1
gold=turned('gold','#FFC23A',.24,.5); dark=mat('dark','#15181E',.3,.7); steel=mat('steel','#D5D8DC',.2,1); ball(C0,gold); cage(C0,dark,steel,30)
face=mat('letters','#FFFFFF',.28,0,1)
cp=Vector((0,-14.6,13.0)); look=(Vector((0,0,.45))-cp).normalized(); rx=look.cross(Vector((0,0,1))).normalized(); uy=rx.cross(look)
def ride(ch,h,px,py,dist,spin,yaw,pitch,font='dela.ttf',depth=.34,bv=.035):  # a letter in the wind: placed by where it lands in the picture, h pixels tall
    ray=(look+rx*((px-960)/1440)+uy*((540-py)/1440)); p=cp+ray*dist; size=h*dist/1440/(.60 if font[:4]=='dela' else .385); Zv=-look; X=rx; Y=uy
    o=text(ch,font,size,face,(0,0,0),depth,bv,'CENTER'); o.data.offset=-bv
    m=Matrix((X,Y,Zv)).transposed()@Matrix.Rotation(math.radians(yaw),3,'Y')@Matrix.Rotation(math.radians(pitch),3,'X')@Matrix.Rotation(math.radians(spin),3,'Z'); o.matrix_world=Matrix.Translation(p)@m.to_4x4(); return o
for a in (('擺',206,196,648,14.6,16,24,-16,'noto700b.ttf',.34,.012),('了',196,384,772,13.9,10,18,-19,'noto900b.ttf'),('1',262,600,856,13.3,4,10,-21,'dela2.ttf'),('0',262,806,900,12.9,-3,5,-22,'dela2.ttf'),('0',262,1078,908,12.7,3,-2,-22,'dela2.ttf'),('公',208,1348,868,12.9,-5,-10,-22,'noto900b.ttf'),('分',208,1572,784,13.5,-9,-18,-20,'noto900b.ttf')): ride(*a)
lt=bpy.data.collections.new('lt'); [lt.objects.link(o) for o in C.objects if o.type=='FONT']; area((-9,-17,15),(0,-6,2),4,330,'#FFFFFF',lt)
area((-17,9,15),(0,0,0),6,6400,'#FFF4E2'); g=bpy.data.collections.new('g'); [g.objects.link(o) for o in C.objects if o.name.startswith('plate')]; area((-3,9,17),(0,0,1),13,3000,'#FFFFFF',g); area((9,-15,17),(0,-2,0),9,3300); area((15,12,7),(0,2,0),5,2600,'#BFD2FF')
world('#24358F',.22); camera((0,-14.6,13.0),(0,0,.45),27,.7,18.6)
render()
