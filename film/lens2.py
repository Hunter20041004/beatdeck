# A lens lying on the printed eye chart. Seen through the glass the paper is sharp, beside it the paper is as printed.
import os
exec(open('common.py').read()); ev=lambda k,d: float(os.environ.get(k,d)); MODE=os.environ.get('MODE','glasses')
U=100; px=lambda x,y:((x-960)/U,(540-y)/U)   # one unit is 100 px of the 1920 page
def tex(m,f): t=m.node_tree.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(B+'prints/'+f); t.interpolation='Cubic'; t.extension='EXTEND'; return t
paper=mat('paper','#FFFFFF',.75); N,L,p=nodes(paper); a,b=tex(paper,'eye2-blur.png'),tex(paper,'eye2-sharp.png'); lp=N.new('ShaderNodeLightPath'); mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; L.new(lp.outputs['Is Transmission Ray'],mx.inputs[0]); L.new(a.outputs[0],mx.inputs[6]); L.new(b.outputs[0],mx.inputs[7]); L.new(mx.outputs[2],p.inputs['Base Color']); p.inputs['Specular IOR Level'].default_value=0
d=bpy.data.meshes.new('paper'); d.from_pydata([(-9.6,-5.4,0),(9.6,-5.4,0),(9.6,5.4,0),(-9.6,5.4,0)],[],[(0,1,2,3)]); u=d.uv_layers.new(name='uv'); [setattr(u.data[i],'uv',q) for i,q in enumerate(((0,0),(1,0),(1,1),(0,1)))]; obj('paper',d,paper)
mesh('desk',[(-60,-60,-.01),(60,-60,-.01),(60,60,-.01),(-60,60,-.01)],[(0,1,2,3)],mat('desk','#FFFFFF',.8))
g=bpy.data.materials.new('glass'); g.use_nodes=True; N,L=g.node_tree.nodes,g.node_tree.links; N.clear(); o=N.new('ShaderNodeOutputMaterial'); gl=N.new('ShaderNodeBsdfGlass'); gl.inputs['Roughness'].default_value=0; gl.inputs['IOR'].default_value=1.5; gl.inputs['Color'].default_value=(.985,.995,1,1); tr=N.new('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value=(.975,.98,.985,1); lp=N.new('ShaderNodeLightPath'); mi=N.new('ShaderNodeMixShader'); mo=N.new('ShaderNodeMath'); mo.operation='MAXIMUM'; L.new(lp.outputs['Is Shadow Ray'],mo.inputs[0]); L.new(lp.outputs['Is Diffuse Ray'],mo.inputs[1]); L.new(mo.outputs[0],mi.inputs[0]); L.new(gl.outputs[0],mi.inputs[1]); L.new(tr.outputs[0],mi.inputs[2]); L.new(mi.outputs[0],o.inputs[0])
RR=ev('RR','2.02'); lx,ly=px(ev('LX','1211'),ev('LY','551')); zb=.16
def lens(x,y,R,name):  # flat below, hollow above: a glass for short sight
    ri=R*.985; edge=ev('EDGE','.52'); mid=.10; prof=[(ri*i/40,zb+mid+(edge-mid)*(i/40)**2) for i in range(1,41)]
    lathe(name,[(ri*.02,zb),(ri,zb)]+prof[::-1],g,200,40,loc=(x,y,0))
def rim(x,y,R,w,h,m,name,b=.05):
    q=[(R,zb-.10+b),(R+b,zb-.10),(R+w-b,zb-.10),(R+w,zb-.10+b),(R+w,h-b),(R+w-b,h),(R+b,h),(R,h-b)]; n=220; c=len(q); v=[(r*math.cos(2*math.pi*i/n),r*math.sin(2*math.pi*i/n),z) for r,z in q for i in range(n)]
    mesh(name,v,[(j*n+i,j*n+(i+1)%n,((j+1)%c)*n+(i+1)%n,((j+1)%c)*n+i) for j in range(c) for i in range(n)],m,50,loc=(x,y,0))
if MODE=='trial':
    st=turned('steel','#C9CED4',.24,.5); lens(lx,ly,RR,'lens'); rim(lx,ly,RR,.20,.86,st,'rim'); an=math.radians(ev('TAB','38')); ca,sa=math.cos(an),math.sin(an); w,l,t=.36,1.25,.13; pts=[]
    for k in range(9): f=math.pi/2-math.pi*k/8; pts.append((l-.36+.36*math.cos(f),.36*math.sin(f)))
    pts=[(0,.36)]+pts+[(0,-.36)]; q=lambda x,y,z:(lx+(RR+.12+x)*ca-y*sa,ly+(RR+.12+x)*sa+y*ca,z); n=len(pts); v=[q(x,y,z) for z in (.42,.42+t) for x,y in pts]; mesh('tab',v,[tuple(reversed(range(n))),tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],mat('tab','#C9CED4',.28,1),30)
else:
    ac=mat('acetate','#050607',.10,0,.6); G=ev('GAP','.86')
    for i,x in enumerate((lx,lx+2*RR+G+.6)): lens(x,ly,RR,'lens%d'%i); rim(x,ly,RR,.27,.90,ac,'rim%d'%i,.09)
    br=[(lx+RR+.12+(G+.36)*t,ly+.55+.42*math.sin(math.pi*t),.62) for t in [i/24 for i in range(25)]]; rods('bridge',[br],.17,ac); 
    an=math.radians(139); e0=(lx+(RR+.15)*math.cos(an),ly+(RR+.15)*math.sin(an)); pts=[(.12,-.30),(-.30,-.22),(-.52,-.20),(-.60,-.12),(-.60,.12),(-.52,.20),(-.10,.26),(.22,.10)]; n=len(pts); v=[(e0[0]+x*s,e0[1]+y*s,z) for z,s in ((.30,1),(.84,1),(.90,.9)) for x,y in pts]; mesh('end',v,[tuple(reversed(range(n))),tuple(range(2*n,3*n))]+[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(2) for i in range(n)],ac,40)
    pin=mat('pin','#E6E9ED',.18,1); [lathe('pin%d'%i,[(.045,.88),(.045,.925),(.03,.94)],pin,24,40,loc=(e0[0]-.20-.0*i,e0[1]+dy,0)) for i,dy in enumerate((-.08,.09))]
lit=bpy.data.collections.new('lit'); only=bpy.data.collections.new('only'); [(only if o.name.startswith('lens') else lit).objects.link(o) for o in list(C.objects)]
area((-14,12,22),(0,0,0),ev('KS','8'),ev('KEY','3900'),'#FFFAF2',lit); area((lx+1-17,ly+15,24.5),(lx+1,ly,0),9,ev('ST','1500'),'#FFFFFF',only,.9); area((10,-6,18),(0,0,0),16,ev('FILL','1000'),'#F2F6FF'); world('#FFFFFF',ev('AMB','.43'))
o=camera((0,0,30),(0,0,0),50); o.data.type='ORTHO'; o.data.ortho_scale=19.2; o.rotation_euler=(0,0,0)
S.cycles.transparent_max_bounces=16; render(os.environ.get('VIEW','Standard'),ev('EX','0'),12)
