import os
B=os.getcwd()+'/'
exec(open(B+'kit.py').read())
import numpy as np
from mathutils import Vector, Matrix
R=2.1; T=2*R/41
def nodes(m): return m.node_tree.nodes, m.node_tree.links, next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
def turned(name,col,rough=.27,aniso=.75):  # metal with the fine circular marks of a lathe
    m=mat(name,col,rough,1); N,L,p=nodes(m); t=N.new('ShaderNodeTangent'); t.direction_type='RADIAL'; t.axis='Z'; L.new(t.outputs[0],p.inputs['Tangent']); p.inputs['Anisotropic'].default_value=aniso; return m
def lathe(name,ring,m,n=180,smooth=30,**k):
    v=[(q*math.cos(2*math.pi*i/n),q*math.sin(2*math.pi*i/n),z) for q,z in ring for i in range(n)]; c=len(ring)
    f=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(c-1) for i in range(n)]+[tuple(reversed(range(n))),tuple((c-1)*n+i for i in range(n))]
    return mesh(name,v,f,m,smooth,**k)
def torus(name,RR,r,m,loc,n=128,k=14):
    v=[((RR+r*math.cos(b))*math.cos(a),(RR+r*math.cos(b))*math.sin(a),r*math.sin(b)) for a in [2*math.pi*i/n for i in range(n)] for b in [2*math.pi*j/k for j in range(k)]]
    return mesh(name,v,[(i*k+j,((i+1)%n)*k+j,((i+1)%n)*k+(j+1)%k,i*k+(j+1)%k) for i in range(n) for j in range(k)],m,60,loc=loc)
def plate_z(k,lift=0): zm=-R+T*(k+.5); return zm+(lift*((k-13)/27)**1.55 if k>13 else 0)
def ball(c,gold,lift=0,slope=0,cut=.13):
    out=[]; e=T*cut
    for k in range(41):
        zm=-R+T*(k+.5); r=max(.36,math.sqrt(max(0,R*R-zm*zm))); a=T*.45
        sp=lambda z:math.sqrt(max(.12,R*R-z*z)); lo,hi=r+slope*(sp(zm-a)-r),r+slope*(sp(zm+a)-r); out.append(lathe('plate%02d'%k,[(lo-e,-a),(lo,-a+e),(hi,a-e),(hi-e,a)],gold,loc=(c[0],c[1],c[2]+plate_z(k,lift))))
    return out
def cage(c,dark,steel,top=40,per=4):
    torus('ring1',1.99,.1,dark,(c[0],c[1],c[2]-1.0)); torus('ring2',1.42,.08,dark,(c[0],c[1],c[2]-1.72))
    P=lambda q,a,z:(c[0]+q*math.cos(a),c[1]+q*math.sin(a),c[2]+z)
    rods('arms',[[P(1.99,a,-1.0),P(1.42,a,-1.72)] for a in [math.radians(x) for x in range(0,360,45)]],.055,dark)
    seg=[]
    for q in (45,135,225,315):
        a=math.radians(q)
        for i in range(per): x=(i%2-.5)*.13; y=(i//2-.5)*.13; b=P(2.17,a,-1.05); seg.append([(b[0]+x,b[1]+y,b[2]),(b[0]+x,b[1]+y,top)])
        rods('shoe%d'%q,[[P(2.0,a,-1.0),P(2.3,a,-1.0)]],.13,dark)
    rods('cables',seg,.036,steel)
def area(loc,at,size,power,col='#FFFFFF',recv=None,sy=None):
    l=bpy.data.lights.new('a','AREA'); l.size=size; l.energy=power; l.color=lin(col)[:3]
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o=obj('a',l,None,loc); o.rotation_euler=(Vector(at)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    if recv: o.light_linking.receiver_collection=recv
    return o
def world(col,s):
    w=bpy.data.worlds.new('w'); S.world=w
    if w.node_tree is None: w.use_nodes=True
    bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=lin(col); bg.inputs[1].default_value=s
def camera(loc,at,lens,f=None,focus=None,roll=0):
    c=bpy.data.cameras.new('cam'); c.lens=lens; c.clip_end=500; o=obj('cam',c,None,loc); q=(Vector(at)-Vector(loc)).to_track_quat('-Z','Y'); o.rotation_euler=(q.to_matrix()@Matrix.Rotation(math.radians(roll),3,'Z')).to_euler(); S.camera=o
    if f: c.dof.use_dof=True; c.dof.aperture_fstop=f; c.dof.focus_distance=focus or (Vector(at)-Vector(loc)).length
    return o
def pix(p):  # where a point of the scene lands in the picture
    from bpy_extras.object_utils import world_to_camera_view as wv
    S.render.resolution_x,S.render.resolution_y=1920,1080; bpy.context.view_layer.update(); q=wv(S,S.camera,Vector(p)); return round(q.x*1920),round((1-q.y)*1080)
def render(view='Khronos PBR Neutral',exposure=0,bounces=6):
    S.render.engine='CYCLES'; c=S.cycles; c.samples=SPP; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=bounces; c.diffuse_bounces=3; c.glossy_bounces=4; c.caustics_reflective=False; c.caustics_refractive=False
    r=S.render; r.resolution_x=W; r.resolution_y=H; r.filepath=OUT; r.image_settings.file_format='PNG'; S.view_settings.view_transform=view; S.view_settings.exposure=exposure
    if len(sys.argv)>5: r.use_border=True; r.use_crop_to_border=True; r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=[float(q) for q in sys.argv[5:9]]
    if __import__('os').environ.get('HOLD'): return   # an animation script takes over from here
    t0=time.time(); bpy.ops.render.render(write_still=True); print('seconds',round(time.time()-t0,1))
