# One set, one ball: storm on the left, a still room on the right.
import bpy, math, os, random, sys, time
W,H,SPP,OUT=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
F=os.getcwd()+'/fonts/'
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; C=S.collection
def lin(h): return tuple(((c/12.92) if c<=.04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2],16)/255 for i in (1,3,5)))+(1,)
def mat(name,col,rough=.4,metal=0,coat=0,emit=0):
    m=bpy.data.materials.new(name)
    if m.node_tree is None: m.use_nodes=True
    p=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'); p.inputs['Base Color'].default_value=lin(col); p.inputs['Roughness'].default_value=rough; p.inputs['Metallic'].default_value=metal; p.inputs['Coat Weight'].default_value=coat; p.inputs['Coat Roughness'].default_value=.06
    if emit: p.inputs['Emission Color'].default_value=lin(col); p.inputs['Emission Strength'].default_value=emit
    return m
def obj(name,data,m=None,loc=(0,0,0),rot=(0,0,0)):
    o=bpy.data.objects.new(name,data); C.objects.link(o); o.location=loc; o.rotation_euler=rot
    if m: data.materials.append(m)
    return o
def mesh(name,v,f,m,smooth=None,**k):
    d=bpy.data.meshes.new(name); d.from_pydata(v,[],f); d.update()
    if smooth: d.polygons.foreach_set('use_smooth',[True]*len(d.polygons)); d.set_sharp_from_angle(angle=math.radians(smooth))
    return obj(name,d,m,**k)
def rods(name,segs,r,m):
    c=bpy.data.curves.new(name,'CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=3; c.use_fill_caps=True
    for pts in segs:
        s=c.splines.new('POLY'); s.points.add(len(pts)-1)
        for q,p in zip(s.points,pts): q.co=(*p,1)
    return obj(name,c,m)
fonts={}
def text(body,font,size,m,loc,depth=.004,bevel=0,align='LEFT',rot=(math.pi/2,0,0)):
    c=bpy.data.curves.new(body,'FONT'); c.body=body; fonts.setdefault(font,bpy.data.fonts.load(F+font)); c.font=fonts[font]; c.size=size; c.extrude=depth; c.bevel_depth=bevel; c.bevel_resolution=4; c.offset=-bevel; c.align_x=align; c.align_y='CENTER' if align=='CENTER' else 'TOP_BASELINE'
    return obj(body,c,m,loc,rot)
