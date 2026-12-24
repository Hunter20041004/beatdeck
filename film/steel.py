# The damper on its own, in real metres (5.5 m across, 41 plates of 12.5 cm), cut out so a page can stand behind it.
# usage: steel.py W H SPP OUT [minx maxx miny maxy]   the ball's centre lands on (380,640) of 1920x1080, 200 px = 1 m
import os
exec(open('common.py').read())
R=2.75; T=.125; D=40; EL=math.radians(float(os.environ.get('EL','15'))); E=lambda k,d:float(os.environ.get(k,d))
def shade(name,col,rough,var=.05,bump=.0009,aniso=.55):
    m=turned(name,col,rough,aniso); N,L,p=nodes(m); n=N.new
    tc=n('ShaderNodeTexCoord'); sx=n('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'],sx.inputs[0]); at=n('ShaderNodeMath'); at.operation='ARCTAN2'; L.new(sx.outputs[1],at.inputs[0]); L.new(sx.outputs[0],at.inputs[1])
    ln=n('ShaderNodeVectorMath'); ln.operation='LENGTH'; L.new(tc.outputs['Object'],ln.inputs[0]); oi=n('ShaderNodeObjectInfo'); w=n('ShaderNodeMath'); w.operation='MULTIPLY'; L.new(oi.outputs['Random'],w.inputs[0]); w.inputs[1].default_value=50
    def cyl(a,b,c):   # noise that runs round the plate, the way a cutting tool does
        cb=n('ShaderNodeCombineXYZ'); mm=[]
        for src,k in ((at.outputs[0],a),(ln.outputs['Value'],b),(sx.outputs[2],c)):
            q=n('ShaderNodeMath'); q.operation='MULTIPLY'; L.new(src,q.inputs[0]); q.inputs[1].default_value=k; mm.append(q)
        for i,q in enumerate(mm): L.new(q.outputs[0],cb.inputs[i])
        t=n('ShaderNodeTexNoise'); t.noise_dimensions='4D'; L.new(cb.outputs[0],t.inputs['Vector']); L.new(w.outputs[0],t.inputs['W']); t.inputs['Scale'].default_value=1; t.inputs['Detail'].default_value=4; return t
    fine=cyl(5,160,420); smear=cyl(2.2,1.4,5)
    b=n('ShaderNodeBump'); b.inputs['Distance'].default_value=bump; b.inputs['Strength'].default_value=1; L.new(fine.outputs['Fac'],b.inputs['Height']); L.new(b.outputs[0],p.inputs['Normal'])
    r=n('ShaderNodeMapRange'); L.new(smear.outputs['Fac'],r.inputs[0]); r.inputs[1].default_value=.3; r.inputs[2].default_value=.7; r.inputs[3].default_value=rough-.07; r.inputs[4].default_value=rough+.09; L.new(r.outputs[0],p.inputs['Roughness'])
    h=n('ShaderNodeHueSaturation'); h.inputs['Color'].default_value=lin(col); v=n('ShaderNodeMapRange'); L.new(oi.outputs['Random'],v.inputs[0]); v.inputs[3].default_value=1-var; v.inputs[4].default_value=1+var*.4; L.new(v.outputs[0],h.inputs['Value']); L.new(h.outputs[0],p.inputs['Base Color'])
    return m
gold=shade('gold',os.environ.get('GC','#E9B04C'),E('RG',.3)); steel=mat('steel','#8E959D',.32,1); core=mat('core','#1C1F23',.6,.3)
for k in range(41):
    zm=-R*0-41*T/2+T*(k+.5); r=math.sqrt(R*R-zm*zm); a=T/2-.0012; e=.0075
    lathe('p%02d'%k,[(r-e,-a),(r,-a+e),(r,a-e),(r-e,a)],gold,n=360,loc=(0,0,zm))
lathe('core',[(1.0,-2.5),(1.0,2.5)],core)
def rope(x,y,z0,z1,q=.045,strands=6):   # a real wire rope: strands laid round a core
    s=q*.36; c=q-s; seg=[]
    for i in range(strands): seg.append([(x+c*math.cos(2*math.pi*i/strands+z*2*math.pi/.62),y+c*math.sin(2*math.pi*i/strands+z*2*math.pi/.62),z) for z in np.arange(z0,z1,.03)])
    rods('rope',seg,s,steel); rods('heart',[[(x,y,z0),(x,y,z1)]],c*.9,core)
q=R+.17; cs=math.cos(math.radians(45))*q
for sx in (1,):
    for sy in (-1,1):
        t=Vector((sx,-sy,0)).normalized()
        for s in (-.085,.085): rope(sx*cs+t.x*s,sy*cs+t.y*s,-4.2,9)
def card(loc,at,w,h,power,col='#FFFFFF',soft=2.0):   # a light with soft borders, so the metal shows a gradient and no hard box
    m=bpy.data.materials.new('card'); 
    if m.node_tree is None: m.use_nodes=True
    N,L=m.node_tree.nodes,m.node_tree.links; N.clear(); o=N.new('ShaderNodeOutputMaterial'); em=N.new('ShaderNodeEmission'); em.inputs[0].default_value=lin(col); tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Location'].default_value=(-1,-1,0); mp.inputs['Scale'].default_value=(2,2,0); g=N.new('ShaderNodeTexGradient'); g.gradient_type='SPHERICAL'
    pw=N.new('ShaderNodeMath'); pw.operation='POWER'; pw.inputs[1].default_value=1/soft; ml=N.new('ShaderNodeMath'); ml.operation='MULTIPLY'; ml.inputs[1].default_value=power
    L.new(tc.outputs['Generated'],mp.inputs[0]); L.new(mp.outputs[0],g.inputs[0]); L.new(g.outputs['Fac'],pw.inputs[0]); L.new(pw.outputs[0],ml.inputs[0]); L.new(ml.outputs[0],em.inputs[1]); L.new(em.outputs[0],o.inputs[0])
    c=mesh('card',[(-w/2,-h/2,0),(w/2,-h/2,0),(w/2,h/2,0),(-w/2,h/2,0)],[(0,1,2,3)],m,loc=loc); c.rotation_euler=(Vector(at)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); c.visible_camera=False; return c
card((-11,-15,1.5),(0,0,-.5),11,20,E('KEY',5),'#FFF6E8'); card((14,E('RY',2),-2),(0,0,0),E('RW',7),24,E('RIM',7),'#FFF6E0',1.6); card((6,26,-6),(0,0,0),44,40,E('BACK',1.0),'#FFF3DC',3); card((1,-2,13),(0,0,0),15,15,E('TOP',4),'#FFFFFF'); card((5,-19,-9),(0,0,0),10,8,E('LOW',.7),'#DDE6F2')
world('#DDD0C2',E('AMB',.2)); S.render.film_transparent=True
c=camera((E('CAMX',2.9),-D*math.cos(EL),D*math.sin(EL)),(E('CAMX',2.9),0,0),150); up=c.matrix_world  # then slide the picture so the centre sits 100 px below the middle
c.data.shift_y=100/1920
S.render.image_settings.color_mode='RGBA'; print('centre',pix((0,0,0)),'right',pix((R,0,0)),'100cm',pix((R+1,0,0)))
render(exposure=E('EX',0),bounces=6)
