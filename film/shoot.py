# Shared by the shots: easing, camera, groups, and the loop that writes the frames.
import os
FPS=float(os.environ.get('FPS','24'))
def cl(x): return max(0.,min(1.,x))
def lin01(t,a,b): return cl((t-a)/(b-a))
def io(t,a,b): x=lin01(t,a,b); return x*x*x*(x*(6*x-15)+10)          # slow in, slow out
def eo(t,a,b,p=3): return 1-(1-lin01(t,a,b))**p                       # fast in, slow out
def ei(t,a,b,p=3): return lin01(t,a,b)**p
def mixv(a,b,k): return Vector(a).lerp(Vector(b),k)
def lerp(a,b,k): return a+(b-a)*k
def aim(cam,loc,at,roll=0,lens=None,focus=None,fstop=None):
    loc,at=Vector(loc),Vector(at); q=(at-loc).to_track_quat('-Z','Y'); cam.matrix_world=Matrix.Translation(loc)@(q.to_matrix()@Matrix.Rotation(math.radians(roll),3,'Z')).to_4x4()
    if lens: cam.data.lens=lens
    if focus: cam.data.dof.focus_distance=focus
    if fstop: cam.data.dof.aperture_fstop=fstop
def group(name,objs,pivot=(0,0,0)):
    bpy.context.view_layer.update(); e=bpy.data.objects.new(name,None); C.objects.link(e); e.location=pivot; bpy.context.view_layer.update(); inv=e.matrix_world.inverted()
    for o in objs: o.parent=e; o.matrix_parent_inverse=inv
    return e
def shoot(name,dur,pose):
    fr=os.environ.get('FR'); a,b,st=[int(x) for x in fr.split(',')] if fr else (0,round(dur*FPS),1); d=B+'rough/'+name+'/'; os.makedirs(d,exist_ok=True)
    S.render.use_persistent_data=True; S.cycles.use_animated_seed=False; t1=time.time(); n=0
    for i in range(a,b,st):
        f=d+'%04d.png'%i
        if os.path.exists(f) and not os.environ.get('AGAIN'): continue
        pose(i/FPS); bpy.context.view_layer.update(); S.render.filepath=f; bpy.ops.render.render(write_still=True); n+=1
    print('SHOT',name,'frames',n,'seconds',round(time.time()-t1,1),flush=True)
