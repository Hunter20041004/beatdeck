# 7.5 s. The cups wait, the straw comes down on the third beat and goes through the film, then the camera falls into the straw.
import os; os.environ['HOLD']='1'
src=open('tea.py').read(); exec(src); exec(open(B+'shoot.py').read())
bpy.context.view_layer.update(); cam=S.camera; torn=[o for o in C.objects if o.name.startswith('film') and abs(o.location.x)<.01 and abs(o.location.y)<.01][0]; straw=bpy.data.objects['straw']
whole=film('main0',(0,0,.06),0,None); HIT=1.875
base=torn.location.copy(); mouth=a0+ax*19
def pose(t):
    wob=math.exp(-3.2*max(0,t-HIT))*math.sin(26*max(0,t-HIT)); torn.hide_render=t<HIT; whole.hide_render=t>=HIT; torn.scale=(1,1,1+.9*wob); torn.location=base+Vector((0,0,.07*wob)); whole.scale=(1,1,1-1.1*ei(t,HIT-.10,HIT,2))
    s=22*(1-ei(t,HIT-.62,HIT,2.2))+.55*wob; straw.location=ax*s; straw.hide_render=t<HIT-.62
    k1=eo(t,0,1.6,3); k2=io(t,HIT,6.2); k3=io(t,6.0,7.05); k4=ei(t,6.85,7.5,1.6)
    loc=mixv((0,-.6,15.5),(0,-5.2,33.6),k1); at=mixv((0,0,0),(0,-.1,0),k1); roll=lerp(-20,0,k1)
    loc=mixv(loc,(.5,-5.6,31.6),k2); shake=.16*math.exp(-7*max(0,t-HIT))*math.sin(38*max(0,t-HIT)); loc=loc+Vector((shake,shake*.6,0))
    top=mouth+ax*7.5; loc=mixv(loc,top,k3); at=mixv(at,a0+ax*2,k3); loc=mixv(loc,a0+ax*3.0,k4); aim(cam,loc,at,roll+30*k3+24*k4,lerp(52,30,k3))
shoot('s3',7.5,pose)
