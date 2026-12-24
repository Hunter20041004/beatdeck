# 6.2 s. A question in a box, an answer typed, a pause, the straw. Then one click: 43 cups.
DUR=149/24; ph,_=line('你要報告什麼？',1.72,X0+.32,0,grey,.012,0); word=mkword('手搖飲市場')
KEYS=[f24(k) for k in (17,21,25,32,36)]; SEND=f24(46); HIT=f24(62); STOP=f24(2); SW=f24(6); CLICK=f24(104)
hx,hy=HL; milk=mat('milk','#D9A066',.18,0,.8); pearl=mat('pearl','#17110F',.10,0,1)
# the other cups: 9 + 8 + 9 + 8 + 9 = 43
pat=['sun','rays','dots','blue','leaf','rings','half']; k_=0
def more(x,y):
    global k_; cup(x,y,pat[k_%7],int(rnd.integers(0,360))); k_+=1
for i in (-4,-3,3,4): more(i*SX,0)
for sg in (1,-1):
    for i in (-3.5,-2.5,2.5,3.5): more(i*SX,sg*SY)
    for i in range(-4,5): more(i*SX,sg*2*SY)
groups={}
for o in C.objects:
    if o.name.split('.')[0] in ('rim','body','film'): groups.setdefault((round(o.location.x,2),round(o.location.y,2)),[]).append(o)
print('cups',len(groups)); base={k:[o.location.copy() for o in g] for k,g in groups.items()}
row=[]      # the nine lids of the middle row turn over
for i in range(9):
    x=round((i-4)*SX,2); old=next(o for o in groups[(x,0.0)] if o.name.startswith('film')); groups[(x,0.0)].remove(old); base[(x,0.0)]=[o.location.copy() for o in groups[(x,0.0)]]; old.rotation_mode='QUATERNION'; row.append((x,old,old.rotation_quaternion.copy(),film('w%d'%i,(x,0,.06),0)))
straw=bpy.data.objects['straw']; drops=[]
for i in range(26):
    big=i<6; o=sph(.46 if big else float(rnd.uniform(.10,.27)),pearl if big else milk); an=rnd.uniform(0,2*math.pi); sp=rnd.uniform(9,19) if big else rnd.uniform(8,30); drops.append((o,Vector((math.cos(an)*sp,math.sin(an)*sp,rnd.uniform(24,38) if big else rnd.uniform(16,44)))))
fly=[(Vector(((o['x']+o['w']/2-hx)*3.4+rnd.uniform(-6,6)-9,rnd.choice([-1,1])*rnd.uniform(15,26),rnd.uniform(20,32))),Vector(rnd.normal(size=3)).normalized(),rnd.uniform(7,13)) for o in word]
Qx=lambda a:Matrix.Rotation(a,4,'X').to_quaternion()
def pose(t):
    tw=t if t<HIT else max(HIT,t-STOP); u=tw-HIT; cups=u>=SW; pre=u<0         # time stands still for two frames when the straw lands
    kick=boxparts(min(t,HIT),ph,word,KEYS,SEND)
    if not cups:
        m=eo(u,0,SW,2.2) if u>0 else 0; sq=math.exp(-10*max(0,u)) if u>=0 else 0; q=mixq(BOX,(5.35,5.35,.55,.28,1.0),m)
        q=(q[0]*(1+.05*sq),q[1]*(1+.13*sq),q[2]*(1-.42*sq),q[3],q[4]); slabset(q,-q[2]+kick-.10*sq); fade.default_value=io(u,f24(1),f24(4.5)); floor.location.z=-2*CH
    else: floor.location.z=-13.6
    slab.hide_render=cups; flood(-1 if u<=0 else 2.4+92*u if u<.6 else 1e4,(hx*.4,hy*.4))
    c=t-CLICK
    for (gx,gy),g in groups.items():
        r=math.hypot(gx,gy); near=abs(gx)<=2.01*SX and abs(gy)<=1.01*SY
        dl=.018*(abs(gx)+abs(gy))/10+.03*((gx*7+gy*3)%1); s=eo(u,SW-f24(1)+dl,SW+f24(9)+dl,3.2) if near else eo(c,.02+.0035*r,.02+.0035*r+f24(9),3)
        nudge=.55*bounce(u-SW-f24(6)-dl,9,24) if near else .8*bounce(c-.0035*r-f24(6),9,24); off=Vector((gx,gy,0)).normalized()*((15 if near else 34)*(1-s)+nudge) if r>.1 else Vector((0,0,0)); hide=not cups or (not near and c<=0)
        for o,b0 in zip(g,base[(gx,gy)]): o.location=b0+off; o.hide_render=hide
        if abs(gy)<.1:     # the lids of the middle row
            i=int(round(gx/SX))+4; x,old,q0,new=row[i]; wob=bounce(u-SW+f24(1),8,30) if r<.1 else 0; a=c-f24(5)-i*f24(1.6); k=io(a,0,f24(8)); land=bounce(a-f24(7.4),11,34); up=7.5*math.sin(math.pi*k); th=math.pi*k
            old.location=Vector((x,0,.06+up))+off; old.scale=(1+.10*wob,1+.10*wob,1+.6*wob); old.rotation_mode='QUATERNION'; old.rotation_quaternion=Qx(th)@q0; old.hide_render=hide or k>=.5
            new.location=Vector((x,0,.06+up))+off; new.scale=(1+.05*land,1+.05*land,1+1.2*land); new.rotation_mode='QUATERNION'; new.rotation_quaternion=Qx(th-math.pi); new.hide_render=hide or k<.5
    s=26*(1-ei(t,HIT-f24(5),HIT,1.5)) if t<HIT else .5*bounce(u,9,30); s+=70*ei(c,-f24(1),f24(6),1.8); straw.location=ax*s; straw.hide_render=t<HIT-f24(5) or c>f24(6)
    for o,v in drops: tt=max(0,u); o.location=Vector((hx,hy,.2))+v*tt+Vector((0,0,-46))*tt*tt; o.hide_render=u<=0 or u>.75 or o.location.z<-.1
    for o,(v,axis,w) in zip(word,fly):
        o.rotation_mode='QUATERNION'
        if u>0: o.location=Vector((o['x'],o['y']-.38*o['size'],.1))+v*u+Vector((0,0,-30))*u*u; o.rotation_quaternion=Matrix.Rotation(w*u,4,axis).to_quaternion(); o.hide_render=u>.62
        else: o.rotation_quaternion=(1,0,0,0)
    # camera: low and near while it is typed, straight above when the straw comes, far back after the click
    k0=io(t,-.6,SEND); k1=io(t,KEYS[3],HIT-f24(6)); loc=mixv((-5.0,-22.6,22.6),(-3.4,-21.4,24.2),k0); at=mixv((-.35,-.75,-.4),(-.1,-.55,-.4),k0); up=(0,k1,1-k1); loc=mixv(loc,(0,-5.2,32.6),k1); at=mixv(at,(0,-.1,0),k1); ll=lerp(50,52,k1)
    if u>0: sh=.42*math.exp(-8*u); loc=loc+Vector((sh*math.sin(61*u),sh*math.cos(47*u),1.6*eo(u,0,.5,3)-.8*io(u,.5,1.9))); at=at+Vector((sh*.5*math.sin(61*u),sh*.5*math.cos(47*u),0))
    k2=io(c,-f24(1),f24(21)); k2=k2**.72 if k2>0 else 0; loc=mixv(loc,(0,-9,160),k2); at=mixv(at,(0,-.4,0),k2); look(loc,at,up,0,ll)
shootmb('x1',DUR,pose,[cam,cur,btn,arr,slab,straw]+word+[o for o,_ in drops]+[o for g in groups.values() for o in g]+[o for r in row for o in (r[1],r[3])])
