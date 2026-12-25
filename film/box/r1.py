# 12.3 s. Three decks with their titles in the wrong place, and nobody can tell. The titles change places faster and faster; it never matters. Then the box pushes all of it off the table.
exec(open(BOXD+'trio.py').read()); DUR=294/24
olds=[card(BOXD+'story/old%d.png'%i,W3,(slotx(i),0,FZ),r,name='old%d'%i) for i,r in enumerate((-.8,.5,-.6))]; oq=[Matrix.Rotation(math.radians(r),4,'Z').to_quaternion() for r in (-.8,.5,-.6)]
for o in olds: o.rotation_mode='QUATERNION'
FT_,FONT=FONT,'hun.ttf'; ph,_=line('你要報告什麼？',1.72,X0+.32,0,grey,.012,0); FONT=FT_; bpy.context.view_layer.update(); ph=[solid(o) for o in ph]; boxed=[slab,btn,arr,cur]+ph; home=[o.location.copy() for o in boxed]
l0=say('這裡有三份簡報',2.35,QY); l1=say('標題放錯了，看得出來嗎？',2.02,QY); l2=say('換來換去都一樣',2.35,QY); l3=say('同樣的題目，換 Beatdeck 做',2.02,QY)
DROP=[f24(k) for k in (12,17,22)]; FIRST=f24(9); ASK=f24(50); LOOK=[f24(k) for k in (73,86,99)]; BACK=f24(112); HOP=[k+f24(4) for k in LOOK]; S0=126; SW=[(0,1,12,5),(1,2,10,3),(0,2,8,2),(1,2,6,1),(0,1,5,1),(0,2,4,0)]; SAME=f24(185); NEW=f24(221); BOXIN=f24(241); DOWN0,DOWN1=f24(259),f24(293)
moves=[]; at_=[0,1,2]; f=S0                           # at_[slot] = plate
for a,b,d,r in SW: moves.append((f24(f),f24(f+d),a,b,at_[a],at_[b])); at_[a],at_[b]=at_[b],at_[a]; f+=d+r
print('titles at the end',at_,'frame',f); assert tuple(at_)==WRONG
def slot_of(p,t):
    s=p
    for t0,t1,a,b,pa,pb in moves:
        if t>=t1: s=b if p==pa else a if p==pb else s
    return s
BX0=44.; BIN=f24(19); boxx=lambda t:BX0*(1-eo(t,BOXIN,BOXIN+BIN,2.3)); HITT=next(k/2400 for k in range(int(BOXIN*2400),int((BOXIN+BIN)*2400)) if boxx(k/2400)-A<=SX3+W3/2)
V1=[(-126,9,-70),(-114,-7,55),(-104,5,-42)]; print('box meets the pages at frame',round(HITT*24,1))
def swept(i,t): u=max(0,t-HITT-(2-i)*f24(.45)); vx,vy,w=V1[i]; return vx*u,vy*u,w*u
S0L=Vector((-5.0,-22.6,22.6)); k00=io(0,-.6,f24(46)); XLOC=mixv((-5.0,-22.6,22.6),(-3.4,-21.4,24.2),k00); XAT=mixv((-.35,-.75,-.4),(-.1,-.55,-.4),k00)       # where the next shot starts
# while the camera goes down, the light turns into the light of the next shot, so that both shots meet in the same picture
add=[area((-27,25,42),(0,0,0),9,5600,'#FFFFFF',sy=18),area((22,-6,40),(0,0,0),5,1500,'#FFFFFF',sy=16)]; [setattr(o,'visible_camera',False) for o in add]; sky=next(n for n in S.world.node_tree.nodes if n.type=='BACKGROUND'); D1,D2=Vector((-.95,.62,.92)).normalized(),Vector((-11,9,17)).normalized(); mixc=lambda a,b,k:[lerp(p,q,k) for p,q in zip(lin(a),lin(b))]
def light(k):
    for o,e in zip(add,(5600,1500)): o.data.energy=e*k; o.hide_render=k<=0
    sun.energy=lerp(4.6,3.5,k); sun.color=mixc('#FFF1DC','#FFF3DD',k)[:3]; so.rotation_euler=(-mixv(D1,D2,k)).to_track_quat('-Z','Y').to_euler(); sky.inputs[0].default_value=mixc('#CFE2FF','#DCEBFF',k); sky.inputs[1].default_value=lerp(.62,.42,k); mx.inputs[6].default_value=mixc('#EAE2CD','#E9E2D3',k)
def pose(t):
    floor.location.z=FZ
    for i,o in enumerate(olds):
        a=f24((-8,-3,3)[i]); s=eo(t,a,a+f24(11),3.0); d=Vector(((-26,-30,0),(6,-34,0),(34,-26,0))[i]); hop=math.sin(math.pi*lin01(t,HOP[i],HOP[i]+f24(9))); sx,sy,sr=swept(i,t); o.location=Vector((slotx(i),0,FZ+.03*i+.9*hop+1.6*math.sin(math.pi*s)*(1-s)))+d*(1-s)+Vector((sx,sy,0)); o.rotation_quaternion=Matrix.Rotation(math.radians((-46,30,58)[i]*(1-s)+sr),4,'Z').to_quaternion()@oq[i]@Matrix.Rotation(math.radians(5*hop),4,'X').to_quaternion()
        if o.location.x<-60: o.location=AWAY
    for p,o in enumerate(plates):
        mv=next((m for m in moves if m[0]<=t<m[1] and p in m[4:6]),None); s=slot_of(p,t); x,y,z,r=slotx(s),TY,0,0
        if mv: t0,t1,a,b,pa,pb=mv; k=io(t,t0,t1) if t1-t0>f24(6.5) else lin01(t,t0,t1); x,y,z,r=trav(k,slotx(a if p==pa else b),slotx(b if p==pa else a),p==pa,2.5 if b-a==1 else 3.3)
        hop=math.sin(math.pi*lin01(t,HOP[p]+f24(1),HOP[p]+f24(9))); sx,sy,sr=swept(s,t-f24(.6)); lay(o,x+sx,y+sy*1.6,(drop(t,DROP[p])+1.1*hop if not mv else z),r+sr*.8)
        if t<DROP[p]-f24(6) or o.location.x<-60: o.location=AWAY
    pop(l0,t,FIRST,f24(45)); pop(l1,t,ASK,f24(164)); pop(l2,t,SAME,f24(217)); pop(l3,t,NEW,f24(266),.62)
    bx=boxx(t); knock=.35*bounce(t-HITT,14,30)
    for o,h in zip(boxed,home): o.location=h+Vector((bx,0,0))
    for o in ph: o.location.z=top(o['x']+o['w']/2,0)+.012
    cur.location=(X0+.06+bx,0,.05); slab.rotation_mode='QUATERNION'
    k=io(t,DOWN0,DOWN1); light(k); jolt=.16*math.exp(-9*max(0,t-HITT))*(t>=HITT)
    # the camera goes and looks at the three pages one after the other, like somebody who searches
    near=io(t,LOOK[0],LOOK[0]+f24(8))*(1-io(t,BACK,BACK+f24(11))); px=slotx(0)+SX3*(io(t,LOOK[1],LOOK[1]+f24(6))+io(t,LOOK[2],LOOK[2]+f24(6))); T2=Vector((px,1.55,FZ)); L2=T2+(T_LOC-T_AT)*.50
    d=(T_AT-T_LOC); loc=T_LOC+d*(.03*io(t,f24(20),f24(60))*(1-k)); loc=mixv(loc,L2,near); tat=mixv(T_AT,T2,near); loc=mixv(loc,XLOC,k)+Vector((jolt*math.sin(63*t),jolt*math.cos(49*t),0)); at=mixv(tat,XAT,k); up=mixv(Vector((0,1,0)),Vector((0,0,1)),k); look(loc,at,up,0,50)
shootmb('r1',DUR,pose,[cam]+boxed+olds+plates+l0+l1+l2+l3)
