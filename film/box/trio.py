# What the first and the last shot share: three pages in a row, a title plate over each of them, one line of words under them.
FZ=-2*CH; SX3=12.0; W3=11.4; TY=5.0; QY=-5.95; PA,PB,PC=5.62,1.40,.38; TS=1.62; AWAY=(0,0,-70)
T_LOC,T_AT,T_LENS=Vector((0,-15.0,48.6)),Vector((0,-.55,FZ)),50
def solid(o):          # letters as real meshes: text that is shown and hidden can swap its shapes between frames
    me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); n=bpy.data.objects.new(o.name+'_',me); C.objects.link(n); n.location=o.location; n.rotation_euler=o.rotation_euler; n.parent=o.parent
    for k in o.keys(): n[k]=o[k]
    c=o.data; bpy.data.objects.remove(o); bpy.data.curves.remove(c); return n
NAMES=('手搖飲市場','12 強冠軍賽','晶圓代工展望'); WRONG=(2,0,1)          # which title ends up over which page
def ptop(x): return PC*max(0.,1-((abs(x)/PA)**(2/.36))**(.36/.34))**(.34/2)
def plate(word):
    o=mesh('plate',shape(PA,PB,PC,.34,.36).tolist(),[tuple(f.vertices) for f in slab.data.polygons],soap,180); o.rotation_mode='QUATERNION'; g=.03; x=-sum(adv_(c)+g for c in word)*TS/2
    for ch in word:
        if ch!=' ': q=text(ch,FONT,TS,ink,(x,-.38*TS,ptop(x+adv_(ch)*TS/2)),depth=.11,bevel=.020,rot=(0,0,0)); q.data.offset=.003*TS-.020; bpy.context.view_layer.update(); q=solid(q); q.parent=o
        x+=(adv_(ch)+g)*TS
    return o
def say(s,size,y,m=None,g=.03,deep=.07):
    out=[]; x=-sum(adv_(c)+g for c in s)*size/2
    for ch in s:
        if ch!=' ': o=text(ch,FONT,size,m or ink,(x,y-.38*size,FZ),depth=deep,bevel=.016,rot=(0,0,0)); o.data.offset=.004*size-.016; o['size']=size; out.append(o)
        x+=(adv_(ch)+g)*size
    bpy.context.view_layer.update(); out=[solid(o) for o in out]
    for o in out: o['x']=o.location.x; o['y']=o.location.y
    return out
def pop(l,t,a,b=None,step=.75):       # the words come up out of the table one after the other, and go back down
    for j,o in enumerate(l):
        u=t-a-f24(step*j); z=FZ-.16+.19*eo(u,0,.10,2)+.42*bounce(u-.045,15,34); v=0 if b is None else t-b-f24(.35*j)
        if v>0: z-=.45*io(v,0,f24(4))
        o.location=(o['x'],o['y'],z) if u>0 and v<f24(4) else AWAY
def lay(o,x,y,z=0,rot=0,tilt=0): o.location=(x,y,FZ+PC+z); o.rotation_quaternion=Matrix.Rotation(math.radians(rot),4,'Z').to_quaternion()@Matrix.Rotation(math.radians(tilt),4,'Y').to_quaternion()
plates=[plate(n) for n in NAMES]; slotx=lambda i:SX3*(i-1)
def drop(t,a): return (15*(1-ei(t,a-f24(6),a,1.7)) if t<a else .55*abs(math.sin(24*(t-a)))*math.exp(-13*(t-a)))
def trav(k,x0,x1,front,amp): kk=k; return lerp(x0,x1,kk),TY+(-1 if front else 1)*amp*math.sin(math.pi*kk),(1.0 if front else .25)*math.sin(math.pi*kk),(1 if front else -1)*(-7 if x1>x0 else 7)*math.sin(2*math.pi*kk)
