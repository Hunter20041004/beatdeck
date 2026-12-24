# 7.5 s. Dark, the ball swings once; on the third beat of bar 2 the storm comes in with the words.
import os; os.environ['HOLD']='1'
exec(open('storm100.py').read()); exec(open(B+'shoot.py').read())
bpy.context.view_layer.update(); cam=S.camera; wind=bpy.data.objects['wind']; let=[o for o in C.objects if o.type=='FONT']; fin=[o.matrix_world.copy() for o in let]
sw=group('sw',[o for o in C.objects if o.name.startswith(('plate','ring','arms','cables','shoe'))],(0,0,30))
lamps=[(l,l.energy) for l in bpy.data.lights]; bg=next(n for n in S.world.node_tree.nodes if n.type=='BACKGROUND').inputs[1]; bg0=bg.default_value; deep=nodes(bpy.data.materials['deep'])[2].inputs['Emission Strength']
HIT=2.5
def pose(t):
    k=.05+.10*io(t,0,1.6)+.85*eo(t,HIT-.05,HIT+.35)
    for l,e in lamps: l.energy=e*k
    bg.default_value=bg0*k; deep.default_value=k
    a=math.radians(2.6)*math.cos(2*math.pi*(t-.1)/5.0)*(1-.75*io(t,HIT,HIT+1.5)); sw.rotation_euler=(0,a,0)       # one slow swing from side to side
    wind.hide_render=t<HIT-.12; g=eo(t,HIT-.12,HIT+1.35,3); q=lerp(3.4,1,g); wind.scale=(q,q,1+.6*(1-g)); wind.rotation_euler=(0,0,.42*(t-5.4)-2.2*(1-g))
    for i,(o,m) in enumerate(zip(let,fin)):
        s=HIT+.18+i*.085; u=eo(t,s,s+1.25,3); out=ei(t,5.70+i*.03,6.55+i*.03,2.6); th=-2.5*(1-u)+.02*math.sin(1.7*t+i)*u+1.5*out; r=1+1.9*(1-u)+2.1*out; p=m.to_translation(); z=Matrix.Rotation(th,4,'Z')
        w=z@Vector((p.x*r,p.y*r,p.z+2.2*(1-u)+.06*math.sin(1.9*t+i*.8)*u)); o.matrix_world=Matrix.Translation(w)@z@m.to_3x3().to_4x4(); o.hide_render=t<s or out>=1
    k1=io(t,HIT-.9,HIT+2.0); k2=ei(t,6.7,7.5,2.4)
    loc=mixv(mixv((.6,-3.3,9.4),(0,-14.6,13.0),k1),(0,-3.0,6.4),k2); at=mixv(mixv((.1,0,.7),(0,0,.45),k1),(0,0,1.6),k2); aim(cam,loc,at,lerp(-14,18.6,k1)+10*k2,27,(Vector(at)-loc).length,lerp(1.6,.7,k1))
shoot('s1',7.5,pose)
