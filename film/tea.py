# Drinks page: sealed cups seen from above, the words are printed on the film, the straw goes through it. Units: cm
import os
exec(open('common.py').read())
P=B+'prints/'; RC=4.75
def film_mat(name):
    m=mat('film_'+name,'#FFFFFF',.45,0,.7); N,L,p=nodes(m); p.inputs['Coat Roughness'].default_value=.07; n=N.new
    tc=n('ShaderNodeTexCoord'); mp=n('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1/(2*RC),1/(2*RC),1); mp.inputs['Location'].default_value=(.5,.5,0); im=n('ShaderNodeTexImage'); im.image=bpy.data.images.load(P+name+'.png'); im.extension='CLIP'
    L.new(tc.outputs['Object'],mp.inputs[0]); L.new(mp.outputs[0],im.inputs[0]); L.new(im.outputs['Color'],p.inputs['Base Color'])
    tr=n('ShaderNodeBsdfTransparent'); gl=n('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value=.07; fr=n('ShaderNodeMixShader'); fr.inputs[0].default_value=.055; L.new(tr.outputs[0],fr.inputs[1]); L.new(gl.outputs[0],fr.inputs[2])
    mx=n('ShaderNodeMixShader'); L.new(im.outputs['Alpha'],mx.inputs[0]); L.new(fr.outputs[0],mx.inputs[1]); L.new(p.outputs[0],mx.inputs[2]); o=next(q for q in N if q.type=='OUTPUT_MATERIAL'); L.new(mx.outputs[0],o.inputs['Surface']); return m
rng=np.random.default_rng(4)
def film(name,loc,rot,hole=None):   # thin plastic pulled tight over the rim: a low dome with small creases
    nr,na=64,288; r=np.linspace(0,1,nr)[:,None]; a=np.linspace(0,2*np.pi,na,endpoint=False)[None]; X=RC*r*np.cos(a); Y=RC*r*np.sin(a)
    z=.16*(1-r**2)+0*a; e=np.clip((r-.55)/.45,0,1)**1.6
    for k in range(9): f=int(rng.integers(9,46)); z=z+e*(1-r**14)*.018*np.sin(f*a+rng.uniform(0,6.3)+2.2*r*rng.uniform(-1,1))
    for k in range(5): t=rng.uniform(0,6.3); z=z+.012*np.sin((X*np.cos(t)+Y*np.sin(t))*rng.uniform(.7,1.7)+rng.uniform(0,6))*(1-r**6)
    if hole is not None: d=np.hypot(X-hole[0],Y-hole[1]); w=np.arctan2(Y-hole[1],X-hole[0]); z=z-.42*np.exp(-(d/.62)**2)+.05*np.exp(-((d-.95)/.35)**2)*np.sin(7*w)
    v=np.stack([X,Y,z],-1).reshape(-1,3); f=[(i*na+j,i*na+(j+1)%na,(i+1)*na+(j+1)%na,(i+1)*na+j) for i in range(nr-1) for j in range(na)]
    o=mesh('film',v.tolist(),f,film_mats.setdefault(name,film_mat(name)) if name in film_mats else film_mats.setdefault(name,film_mat(name)),180); o.location=loc; o.rotation_euler=(0,0,math.radians(rot)); return o
film_mats={}
rim=mat('rim','#F4F6F5',.22,0,1); wall=mat('wall','#EEF3F2',.12,0,1); tea=mat('tea','#B9793F',.12,0,1); N,L,p=nodes(tea); tn=N.new('ShaderNodeTexNoise'); tn.inputs['Scale'].default_value=.55; tn.inputs['Detail'].default_value=5; tn.inputs['Distortion'].default_value=2.4; cr=N.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color=lin('#B9713A'); cr.color_ramp.elements[1].color=lin('#F0C48C'); cr.color_ramp.elements[0].position=.36; cr.color_ramp.elements[1].position=.64; oc=N.new('ShaderNodeTexCoord'); L.new(oc.outputs['Object'],tn.inputs['Vector']); L.new(tn.outputs['Fac'],cr.inputs[0]); L.new(cr.outputs[0],p.inputs['Base Color'])
pw=nodes(wall)[2]; pw.inputs['Alpha'].default_value=.28
def cup(x,y,name,rot=0,hole=None):
    torus('rim',RC-.02,.15,rim,(x,y,0),160,12); lathe('body',[(3.1,-13.4),(3.15,-13.5),(4.66,-.3),(4.62,-.24)],tea,120,20,loc=(x,y,0)); film(name,(x,y,.06),rot,hole)
SX,SY=10.55,9.15; HL=(2.95,2.05)
cup(0,0,'main',0,HL); cup(-SX,0,'left'); cup(SX,0,'right'); [cup((i-.5)*SX,SY,n,r) for i,n,r in ((-1,'blue',62),(0,'rays',5),(1,'dots',20),(2,'rings',0))]; [cup((i-.5)*SX,-SY,n,r) for i,n,r in ((-1,'rings',0),(0,'dots',10),(1,'rays',14),(2,'blue',-50))]; cup(-2*SX,0,'dots'); cup(2*SX,0,'rays')
# the straw: 12 mm wide, coming at the camera
st=mat('straw',os.environ.get('SC','#F6C21C'),.3,0,1); ax=Vector((.36,.27,1)).normalized(); a0=Vector((HL[0],HL[1],-1.2)); a1=a0+ax*19; q=ax.to_track_quat('Z','Y'); n=72
v=[]; ringz=[(.6,0),(.6,19),(.545,19),(.545,1)]
for r,z in ringz: v+= [tuple(a0+q@Vector((r*math.cos(2*math.pi*i/n),r*math.sin(2*math.pi*i/n),z))) for i in range(n)]
mesh('straw',v,[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(3) for i in range(n)],st,40)
tb=mat('table',os.environ.get('TC','#17B3A3'),.5,0,.3); mesh('table',[(-200,-200,-13.6),(200,-200,-13.6),(200,200,-13.6),(-200,200,-13.6)],[(0,1,2,3)],tb)
sun=bpy.data.lights.new('sun','SUN'); sun.energy=float(os.environ.get('SUN','3.5')); sun.angle=math.radians(1.6); sun.color=lin('#FFF3DD')[:3]; so=obj('sun',sun,None,(0,0,50)); so.rotation_euler=(Vector((0,0,0))-Vector((-11,9,17))).to_track_quat('-Z','Y').to_euler()
area((-27,25,42),(0,0,0),9,5600,'#FFFFFF',sy=18); area((22,-6,40),(0,0,0),5,1500,'#FFFFFF',sy=16); world('#DCEBFF',.42)
camera((0,-5.2,33.6),(0,-.1,0),52,None); print('centre',pix((0,0,0)),'left',pix((-RC,0,0)),'right',pix((RC,0,0)),'top',pix((0,RC,0)))
render(bounces=8)
