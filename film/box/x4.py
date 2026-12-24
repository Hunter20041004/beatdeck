# 3.75 s. The ball page becomes a card too. More pages come in from all sides; the name is typed; one line under it.
DUR=108/24; ph,_=line('你要報告什麼？',1.72,X0+.32,0,grey,.012,0); word=mkword('Beatdeck',2.75,.015)
KEYS=[f24(k) for k in (17,19,22,24,28,30,33,35)]; SEND=f24(43); LINE=f24(48); FZ=-2*CH; CB=BOXD+'cards/'
W_=10.9; PL=[('ball',(5.75,8.75),-2.5),('cups',(-5.75,8.9),2.0),('storm',(-17.6,8.2),-3.5),('rep01',(17.7,8.5),3.0),('rep03',(-17.6,-.7),2.5),('eyes',(17.7,-1.0),-2.5),('ten',(-17.2,-9.9),-2.0),('rep08',(-5.75,-10.2),1.5),('rep07',(5.9,-10.1),-2.4),('rep11',(17.5,-9.9),2.2)]
cards=[card(CB+n+'.png',W_,(x,y,FZ),r) for n,(x,y),r in PL]; ORDER=[0,1,3,2,8,5,7,4,6,9]; base=[(c.location.copy(),Matrix.Rotation(math.radians(r),4,'Z').to_quaternion()) for c,(_,_,r) in zip(cards,PL)]
sub=[]; x=0; SB='給 Claude 用的簡報技能'; SZ=1.22; wd=sum(adv_(c)*SZ+.05 for c in SB); soft=mat('soft','#5B5548',.5); x=-wd/2
for ch in SB:
    if ch!=' ': o=text(ch,FONT,SZ,soft,(x,-5.15,FZ),depth=.020,bevel=.008,rot=(0,0,0)); o.data.offset=.010*SZ-.008; sub.append(o)
    x+=adv_(ch)*SZ+.05
first=cards[0]; C0=over(first,50); r0=math.radians(PL[0][2]); up0=Vector((-math.sin(r0),math.cos(r0),0)); floor.location.z=FZ
def pose(t):
    boxparts(t,ph,word,KEYS,SEND,True); slabset(BOX,-CH+(bounce(t-SEND,13,30)*-.12+sum(bounce(t-k,16,38) for k in KEYS)*-.085))
    for n,i in enumerate(ORDER):
        o=cards[i]; b,q=base[i]
        if i==0: continue
        a=f24(2+1.9*n); s=eo(t,a,a+f24(11),3.4); v=Vector((b.x,b.y*1.5,0)).normalized(); o.location=b+v*34*(1-s)+Vector((0,0,.0)); o.rotation_mode='QUATERNION'; o.rotation_quaternion=Matrix.Rotation(math.radians(38*(1-s)*(1 if i%2 else -1)),4,'Z').to_quaternion()@q; o.hide_render=t<a
    for j,o in enumerate(sub): u=t-LINE-j*f24(.55); o.location.z=FZ-.12+.148*eo(u,0,.10,2)+.10*bounce(u-.06,15,36); o.hide_render=u<=0
    z=1-(1-lin01(t,0,f24(24)))**3.0; drift=io(t,f24(20),DUR+.4); loc=mixv(C0,(0,-13.0,54.5),z); at=mixv(Vector((C0.x,C0.y,0)),(0,-.75,FZ),z); loc=mixv(loc,(0,-12.0,51.5),drift*z); look(loc,at,mixv(up0,(0,1,0),z),0,50)
shootmb('x4',DUR,pose,[cam,cur,btn,arr,slab]+word+sub+cards)
