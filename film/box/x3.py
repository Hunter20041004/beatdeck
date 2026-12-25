# 2.9 s. The ball page becomes a card. The third topic, and one more line: it is for the boss. The box closes to a point in the dark; the wafer comes out of that point.
exec(open(BOXD+'trio.py').read()); DUR=70/24; [setattr(o,'location',AWAY) for o in plates]
ph,_=line('你要報告什麼？',1.72,X0+.32,0,grey,.012,0); w1=mkword('晶圓代工展望',1.98,.02); w2=line('要給主管看',1.40,X0,0,ink,.13,.020,.002,.03)[0]; bpy.context.view_layer.update(); ph,w1,w2=[[solid(o) for o in l] for l in (ph,w1,w2)]
K1=[f24(k) for k in (15,16.5,20,21.5,25,26.5)]; ENT=f24(32); K2=[f24(k) for k in (36,37.5,40.5,42,45)]; SEND=f24(51); SHUT0,SHUT1=f24(55),f24(66); Y1,Y2=1.0,-1.28
prev=card(BOXD+'cards/ball.png',16,(16.6,9.0,FZ),-4); prev.rotation_mode='QUATERNION'; pq=prev.rotation_quaternion.copy() if False else Matrix.Rotation(math.radians(-4),4,'Z').to_quaternion(); pl=Vector((16.6,9.0,FZ)); C0=over(prev,50); upc=Vector((math.sin(math.radians(4)),math.cos(math.radians(4)),0))
DOT=(float(os.environ.get('DX','-.05')),float(os.environ.get('DY','.042'))); HT=44.; WV=36/50*HT; CT=Vector((-DOT[0]*WV,-DOT[1]*WV,0))      # where the wafer of the next shot starts in its picture
def pose(t):
    ks=K1+K2+[ENT]; kick=sum(bounce(t-k,16,38) for k in ks)*-.085+bounce(t-SEND,13,30)*-.12; g=1-ei(t,SHUT0,SHUT1,1.9); floor.location.z=FZ; up1=eo(t,ENT,ENT+f24(4),2.4); y1=Y1*up1
    for o in ph: o.location=Vector((o['x'],-.38*o['size'],top(o['x']+o['w']/2,0)+.012+kick)) if t<K1[0] else AWAY
    x,yc=X0+.06,0.
    for l,kk,y in ((w1,K1,y1),(w2,K2,Y2)):
        for o,k in zip(l,kk):
            u=t-k; h=.30; o.location=(o['x']*g,(y-.38*o['size'])*g,(top(o['x']+o['w']/2,y)-h*1.25+h*1.25*(eo(u,0,.085,2)+.42*bounce(u-.05,17,40))+kick+CH)*g-CH) if u>0 and t<SHUT1 else AWAY; o.scale=(g,g,g)
            if u>0: x=o['x']+o['w']+.16; yc=y
    if ENT<=t<K2[0]: x,yc=X0+.06,Y2
    on=(t<K1[0]-.05 and (t%1.0)<.62) or K1[0]-.05<=t<SEND+.02; cur.location=(x,yc,.05+kick) if on else AWAY; cur.scale=(1,(.72 if yc==Y2 else 1),1)
    pr=.13*eo(t,SEND-.04,SEND+.03,2)-.13*eo(t,SEND+.07,SEND+.16,2)
    for o in (btn,arr): o.location=(BX*g,0,(kick-pr+CH)*g-CH) if t<SHUT1 else AWAY; o.scale=(g,g,g*(.7 if o is arr else 1))
    q=BOX; q=(max(q[0]*g,.01),max(q[1]*g,.01),max(q[2]*g,.01),q[3],q[4]); slabset(q,-CH+kick) if t<SHUT1 else slabset((.01,.01,.01,1,1),-60)
    u=t-SHUT0; nodes(stage)[2].inputs['Specular IOR Level'].default_value=.5 if u<=0 else 0; flood(-1 if u<=0 else 2+95*u if u<.6 else 1e4)
    prev.location=pl+Vector((70,30,3))*max(0,u-.03)*1.9; prev.rotation_quaternion=Matrix.Rotation(-max(0,u-.03)*3,4,'Z').to_quaternion()@pq
    zA=1-(1-lin01(t,0,f24(12)))**2.6; z=io(t,f24(3),f24(22))**.80 if t>f24(3) else 0.; k1=io(t,f24(34),SHUT0+f24(3)); loc=mixv(C0+Vector((0,0,26*zA)),(4.2,-21.6,23.0),z); at=mixv(Vector((C0.x,C0.y,0)),(.2,-.35,-.4),z); up=mixv(upc,(0,.35,.65),z)
    loc=mixv(loc,(CT.x,CT.y-.01,HT-CH),k1); at=mixv(at,(CT.x,CT.y,-CH),k1); up=mixv(up,(0,1,0),k1); look(loc,at,up,0,50)
shootmb('x3',DUR,pose,[cam,cur,btn,arr,slab,prev]+ph+w1+w2)
