# 12.2 s. The three new decks lie where the old ones lay, with the titles over the wrong ones again. This time everybody sees it. The titles go home. Then the box asks you.
exec(open(BOXD+'trio.py').read()); DUR=293/24; CB=BOXD+'cards/'; ROT=(-.8,.5,-.6)
three=[card(CB+'cups.png',W3,(slotx(0),0,FZ),0),card(CB+'ball.png',W3,(slotx(1),0,FZ),0),card(CB+'rep01.png',W3,(slotx(2),0,FZ),0)]; front=card(BOXD+'story/up20.png',W3,(slotx(2),0,FZ),0); C0=over(front,50); r2=math.radians(ROT[2]); up0=Vector((-math.sin(r2),math.cos(r2),0))
W_=10.9; more=[('storm',(-20.6,-1.0),-3.2),('eyes',(20.7,-1.5),2.6),('ten',(-17.6,-14.3),-2.2),('rep11',(-5.9,-14.8),1.4),('record',(5.9,-14.6),-1.5),('rep04',(17.7,-14.2),2.4)]; side=[card(CB+n+'.png',W_,(x,y,FZ),0) for n,(x,y),_ in more]
for o in three+[front]+side: o.rotation_mode='QUATERNION'
ph,_=line('你要報告什麼？',1.72,X0+.32,0,grey,.012,0); bpy.context.view_layer.update(); ph=[solid(o) for o in ph]; boxed=[slab,btn,arr]+ph; home=[o.location.copy() for o in boxed]
soft=mat('soft','#5B5548',.5); l1=say('這次呢？',2.5,QY); l2=say('一看就知道是哪一份',2.2,QY); name=say('Beatdeck',2.75,-5.65,None,.0,.09); sub=say('給 Claude 用的簡報技能，GitHub 免費下載',1.18,-8.75,soft,.04,.03)
DROP=[f24(k) for k in (23,28,33)]; ASK=f24(38); LOOK=[f24(k) for k in (56,75,93)]; BACK=f24(111); NO=[k+f24(6) for k in LOOK]; HOME0=f24(119); DOCK=[f24(k) for k in (131,134.5,138)]; TELL=f24(138); GONE=f24(173); BOXIN=f24(176); BIN=f24(17); RING=f24(185); NAME=f24(198); SUB=f24(208)
plate_at=[WRONG.index(p) for p in range(3)]; by=lambda t:-31*(1-eo(t,BOXIN,BOXIN+BIN,2.6)); TC=next(k/2400 for k in range(int(BOXIN*2400),int((BOXIN+BIN)*2400)) if by(k/2400)+BH>=-W3*9/32); print('box meets the pages at frame',round(TC*24,1))
Rz_=lambda a:Matrix.Rotation(math.radians(a),4,'Z').to_quaternion(); Ry_=lambda a:Matrix.Rotation(math.radians(a),4,'Y').to_quaternion()
def pose(t):
    floor.location.z=FZ; lift=9.2*eo(t,TC,TC+f24(13),2.6); th=180*io(t,f24(3),f24(20)); hz=W3/2*abs(math.sin(math.radians(th)))
    for i,o in enumerate(three):
        u=t-NO[i]; sh=5.0*math.exp(-6.5*u)*math.sin(38*u) if u>0 else 0; hop=.9*math.sin(math.pi*lin01(t,DOCK[i],DOCK[i]+f24(8))); o.location=(slotx(i),lift,FZ+hop+(hz if i==2 else 0)+.25*min(1,abs(sh))); o.rotation_quaternion=Rz_(ROT[i]+sh)@(Ry_(th-180) if i==2 else Ry_(0))
    front.location=(slotx(2),lift,FZ+hz) if t<f24(21) else AWAY; front.rotation_quaternion=Rz_(ROT[2])@Ry_(th)
    for p,o in enumerate(plates):
        a,b=plate_at[p],p; u=t-NO[a]; sh=math.exp(-6.5*u)*math.sin(38*u) if u>0 else 0; k=io(t,HOME0+f24((0,3.5,7)[p]),DOCK[p]); x,y,z,r=trav(k,slotx(a),slotx(b),p!=2,2.6 if p!=2 else 3.6); lay(o,x,y+lift*1.15,drop(t,DROP[a])+z+.45*abs(sh),r-4*sh)
        if t<DROP[a]-f24(6): o.location=AWAY
    pop(l1,t,ASK,f24(121),1.2); pop(l2,t,TELL,GONE,.8); pop(name,t,NAME,None,.8); pop(sub,t,SUB,None,.5); yb=by(t)
    for o,h in zip(boxed,home): o.location=h+Vector((0,yb,0))
    for o in ph: o.location.z=top(o['x']+o['w']/2,0)+.012
    cur.location=(X0+.06,yb,.05) if (t-BOXIN+.2)%1.0<.62 else AWAY
    for n,(o,(_,(x,y),r)) in enumerate(zip(side,more)): s=eo(t,RING+f24(1.6*n),RING+f24(1.6*n+12),3.2); v=Vector((x,y*1.2,0)).normalized(); o.location=Vector((x,y,FZ))+v*30*(1-s); o.rotation_quaternion=Rz_(r+30*(1-s)*(1 if n%2 else -1))
    z=1-(1-lin01(t,0,f24(23)))**3.0; loc=mixv(C0,T_LOC,z); at=mixv(Vector((C0.x,C0.y,FZ)),T_AT,z); up=mixv(up0,(0,1,0),z); loc=loc+(at-loc)*.03*io(t,f24(30),f24(60)); near=io(t,LOOK[0],LOOK[0]+f24(8))*(1-io(t,BACK,BACK+f24(10))); T2=Vector((slotx(0)+SX3*(io(t,LOOK[1],LOOK[1]+f24(6))+io(t,LOOK[2],LOOK[2]+f24(6))),1.55,FZ)); loc=mixv(loc,T2+(T_LOC-T_AT)*.50,near); at=mixv(at,T2,near)
    e=io(t,BOXIN-f24(2),BOXIN+f24(22)); loc=mixv(loc,(0,-15.8,53.4),e); at=mixv(at,(0,-2.55,FZ),e); loc=loc+(at-loc)*.045*io(t,BOXIN+f24(20),DUR+1.5); look(loc,at,up,0,50)
shootmb('x5',DUR,pose,[cam,cur]+boxed+three+[front]+side+plates+l1+l2+name+sub)
