# The whole film: the order of the pictures, the small slide text, and the sound laid on the same frames. From the film folder:
#   python box/film.py list            where every part starts
#   python box/film.py sound out.wav
#   python box/film.py join out.mp4 sound.wav [small]     small: the quick pictures in box/fr/t_* instead of the finished ones
import sys,os,json,subprocess,wave
D='box/'; REP='rough/rep/%04d.png'; small='small' in sys.argv
SAME={s:json.load(open(D+'story/same_%s.json'%s)) for s in ('r1','x5') if os.path.exists(D+'story/same_%s.json'%s)}; P=lambda s:(lambda i:D+'fr/%s/%04d.png'%(s,SAME.get(s,{}).get(str(i),i)))          # identical frames were drawn once
wafer=[min(96,round(1+k*1.22)) for k in range(79)]+[96]*15          # the wafer a little faster than it was drawn, then the finished cover stands still
HOLD=dict(r1=[(86,7),(99,7),(112,7),(210,10)],x1=[(148,14)],x2=[(127,6)],x5=[(167,10)])          # a frame that stands still a little longer, where something has to be read: (frame, how many more)
def frames(k,n): return [f for f in range(n) for _ in range(1+dict(HOLD.get(k,[])).get(f,0))]
parts=[(k,[P(k)(f) for f in frames(k,n)]) for k,n in (('r1',294),('x1',149),('x2',128),('x3',67))]+[('w',[REP%i for i in wafer]),('talk',[P('x3c')(i) for i in range(104)]),('x5',[P('x5')(f) for f in frames('x5',293)])]
at={}; n=0
for k,l in parts: at[k]=n; n+=len(l)
seq=[(k,j,f) for k,l in parts for j,f in enumerate(l)]; END=n
if sys.argv[1]=='list': print(at,'end',END,'seconds',round(END/24,2)); sys.exit()
if sys.argv[1]=='join':
    from PIL import Image
    W,H=1280,720; ov={'x1':(D+'o-cups.png',123,130),'x2':(D+'o-ball.png',100,107)}; ims={k:Image.open(v[0]).convert('RGBA').resize((W,H)) for k,v in ov.items()}
    ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','%dx%d'%(W,H),'-r','24','-i','-','-i',sys.argv[3],'-c:v','libx264','-preset','slow','-crf','15','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-vf','scale=out_color_matrix=bt709:out_range=tv','-af','volume=4dB,alimiter=limit=0.82:attack=2:release=60:level=false','-c:a','aac','-b:a','192k','-movflags','+faststart','-t','%.4f'%(END/24),sys.argv[2]],stdin=subprocess.PIPE)
    last=None; missing=0
    for k,j,f in seq:
        g=f
        if small and k in ('r1','x3','x5'):          # the nearest quick picture that exists
            d=D+'fr/t_%s/'%k; have=[int(q[:4]) for q in os.listdir(d)]; g=d+'%04d.png'%min(have,key=lambda q:abs(q-int(os.path.basename(f)[:4])))
        if not os.path.exists(g) or os.path.getsize(g)==0: missing+=1; im=last or Image.new('RGBA',(W,H))
        else: im=Image.open(g).convert('RGBA'); im=im if im.size==(W,H) else im.resize((W,H),Image.LANCZOS)
        if k in ov and j>=ov[k][1]: q=min(1,(j-ov[k][1]+1)/(ov[k][2]-ov[k][1])); o=ims[k].copy(); o.putalpha(o.getchannel('A').point(lambda v:round(v*q))); im.alpha_composite(o)
        last=im; ff.stdin.write(im.convert('RGB').tobytes())
    ff.stdin.close(); print('frames',len(seq),'missing',missing,'exit',ff.wait()); sys.exit()
# ---------- sound: recorded effects (CC0), each one's own sync point lands on the frame ----------
import numpy as np
K={s['id']:s for s in json.load(open(D+'sfx/kit/sounds.json'))['sounds']}; SR=48000; N=round((END/24+.6)*SR); out=np.zeros((N,2)); rng=np.random.default_rng(3); cache={}
def load(i,rate):
    if (i,rate) not in cache: r=subprocess.run(['ffmpeg','-v','error','-i',D+'sfx/kit/'+K[i]['file'],'-af','aresample=%d,asetrate=%d,aresample=%d'%(SR,round(SR*rate),SR),'-ac','2','-f','f32le','-'],capture_output=True); cache[(i,rate)]=np.frombuffer(r.stdout,np.float32).reshape(-1,2).astype(float)
    return cache[(i,rate)]
def put(i,frame,db=0,rate=1.,pan=0.,cut=None):
    a=load(i,rate); s=round((frame/24-(K[i].get('sync',{}).get('at') or 0)/rate)*SR); a=a*10**(db/20)
    if cut: m=round(cut*SR); a=a[:m].copy(); f=min(m,round(.03*SR)); a[-f:]*=np.linspace(1,0,f)[:,None]
    g=np.array([np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4)])*2**.5; b=max(0,-s); s=max(0,s); m=min(len(a)-b,N-s)
    if m>0: out[s:s+m]+=(a*g)[b:b+m]
keys=['keyboard-letter-firm','keyboard-letter-medium','keyboard-letter-firm','keyboard-letter-soft']
def typed(off,ks,send):
    for n,k in enumerate(ks): put(keys[n%4],off+k,2.5+float(rng.uniform(-1,1)),float(rng.choice([.92,.97,1.,1.05])),-.35+.12*(n%7)); put('pop-small-in',off+k+1,-5,.8+.06*(n%7),-.35+.12*(n%7))
    if send: put('keyboard-return-firm',off+send,4,.85,.4); put('click-button-firm',off+send,1,.8,.4)
def words(off,f,n,step,db=-8):                       # letters come up out of the table
    for j in range(n): put('pop-small-in',off+f+j*step,db,.86+.028*(j%9),-.4+.8*j/max(1,n-1))
class Shot:          # a frame of a shot as a frame of the film: what comes after a hold moves along
    def __init__(s,k): s.k=k
    def __add__(s,f): return at[s.k]+f+sum(m for a,m in HOLD.get(s.k,[]) if f>a)
# ---- three decks, the titles in the wrong place
R=Shot('r1')
for n,f in enumerate((1,7,13)): put('foley-card-slide',R+f-2,4,.95+.06*n,(-.6,0,.6)[n]); put('foley-card-touch',R+f+2,3,.85+.05*n,(-.6,0,.6)[n])
for n,f in enumerate((12,17,22)): put('foley-plastic-touch',R+f,5,.72+.05*n,(-.6,0,.6)[n]); put('impact-light-firm',R+f,-2,.9+.06*n,(-.6,0,.6)[n])
words(R,9,7,.75); words(R,50,12,.75)
for n in range(7): put('data-tick',R+64+n*11.9,-3+.2*n,.9 if n%2 else 1.05,0)
for n,f in enumerate((77,89,102)): put('swish-soft',R+f-1,1,1.0+.05*n,(-.5,0,.5)[n]); put('foley-plastic-touch',R+f+8,-3,.8,(-.5,0,.5)[n])
put('whoosh-medium-soft',R+117,-1,1.1)
f=126
for n,(d,r) in enumerate(((12,5),(10,3),(8,2),(6,1),(5,1),(4,0))): put('swish-medium' if n<3 else 'swish-hard',R+f+d*.5,-1+n*.5,.95+.09*n,(-.4,.4,0,.4,-.4,0)[n]); put('foley-plastic-touch',R+f+d,3+.4*n,.78+.06*n,(-.4,.4,0,.4,-.4,0)[n]); put('impact-light-soft',R+f+d,-2+.6*n,.9+.05*n); f+=d+r
words(R,185,7,.75,-6); words(R,221,16,.62)
put('whoosh-medium-hard',R+243,2,.9,.6); put('impact-medium-firm',R+244.7,4,.95,.5); put('foley-card-touch',R+245.2,3,.9,0); put('foley-card-touch',R+245.7,3,1.,-.5); put('foley-card-slide',R+247,3,1.1,-.7); put('foley-plastic-slide',R+249,0,.8,.2); put('impact-light-soft',R+258,-2,.7); put('whoosh-slow-soft',R+276,-4,1.1)
# ---- the cups
A1=Shot('x1'); typed(A1,(17,21,25,32,36),46)
put('whoosh-fast-hard',A1+61,1,.85,.4); put('impact-medium-hard',A1+62,7,.8,.2); put('impact-deep-hard',A1+62,0,1.1); put('pop-large-bubble',A1+64,5,.8,.2); put('props-splash',A1+64.5,4,1.05)
for n,f in enumerate((70,71.2,72,73.1,74,75.3,76)): put('foley-plastic-touch',A1+f,1-.4*n,.8+.07*(n%4),(-.7,.6,-.3,.7,-.6,.2,.5)[n])
put('foley-plastic-slide',A1+71,0,.9)
put('click-mouse-firm',A1+104,5); put('pop-medium-out',A1+106,3,.9,.3); put('whoosh-medium-medium',A1+110,-1,.9)
for n in range(12): put('foley-plastic-touch',A1+110+n*.8,-7,.75+.05*(n%5),float(rng.uniform(-.9,.9)))
for n in range(9): put('appear-flip-quick',A1+116.4+n*1.6,1.5,.95+.04*n,-.8+.2*n); put('pop-small-in',A1+116.6+n*1.6,(4 if n in (6,7) else -1),.75+.075*n,-.8+.2*n)
# ---- the ball
A2=Shot('x2'); B2=A2+8
put('whoosh-medium-hard',A2+3,-1,1.05); put('foley-card-touch',A2+8,3,.8,-.3); put('whoosh-medium-medium',A2+15,-5,1.1,.2); typed(B2,(15,17,22,26,30,33),40)
put('swish-hard',B2+44,2,1.1,.6)
for n in range(5): put('mechanical-ratchet-light',B2+45+n*4.4,-1+.8*n,1.0+.09*n,(.7,.1,-.7,-.2,.5)[n],cut=.26)
put('zip-in-hard',B2+70.5,3,.95,.3); put('transform-stretch',B2+65,-3,1.25,0,cut=.26); put('appear-burst',B2+71.5,2,.95); put('pop-large-out',B2+72,6,.8); put('impact-medium-hard',B2+80,1,.75); put('impact-light-hard',B2+84,-3,.7)
for n in range(4): put('mechanical-ratchet-light',B2+75+n*4,-3,1.25+.05*n,(-.2,.2,-.2,.2)[n],cut=.2)
put('click-mouse-firm',B2+99,3); put('impact-medium-hard',B2+100,5,.7); put('foley-wood-touch',B2+100,4,.8)
# ---- the report for the boss
A3=Shot('x3'); put('whoosh-medium-hard',A3+3,-1,1.0); put('foley-card-touch',A3+7,3,.85,.3); put('whoosh-medium-medium',A3+13,-5,1.05,-.2); typed(A3,(15,16.5,20,21.5,25,26.5),None); put('keyboard-return-soft',A3+32,3,.95); typed(A3,(36,37.5,40.5,42,45),51)
put('reverse-whoosh-short-soft',A3+65,3,.9); put('bass-sub-drop-short',A3+56,1,1.)
AW=Shot('w'); put('boom-hit-soft',AW+1,1,1.); put('shimmer-medium-soft',AW+10,-6,.9); put('whoosh-slow-soft',AW+36,-2,.95); put('tone-ding-low',AW+54,-9,1.); put('data-tick',AW+62,-3,1.,.4); put('data-tick',AW+66,-3,.94,-.4)
AT=Shot('talk'); put('click-mouse-firm',AT+0,5); put('props-page-turn',AT+1,-3,1.15); put('pop-medium-in',AT+10,4,.85,.5); put('swish-soft',AT+42,-7,1.1); put('click-mouse-medium',AT+49,4)
for n in range(14): put('data-tick',AT+51+21*np.arccos(1-2*(n+.5)/14)/np.pi,-1,1.12-.025*n,-.4)
put('click-mouse-soft',AT+75,3); put('data-number-land',AT+76,-4,1.); put('pop-small-out',AT+93,-4,.9,.5)
# ---- the same question again
A5=Shot('x5'); put('whoosh-medium-hard',A5+3,0,.95); put('foley-paper-slide',A5+10,3,1.,.5); put('foley-card-touch',A5+20,5,.85,.6)
for n,f in enumerate((23,28,33)): put('foley-plastic-touch',A5+f,5,.72+.05*n,(-.6,0,.6)[n]); put('impact-light-firm',A5+f,-2,.9+.06*n,(-.6,0,.6)[n])
words(A5,38,4,1.2,-5)
for n,f in enumerate((60,79,97)): put('swish-soft',A5+f-1,1,1.0+.05*n,(-.5,0,.5)[n]); put('notification-failure-knock',A5+f+3,-5,1.0+.05*n,(-.5,0,.5)[n])
put('whoosh-medium-soft',A5+116,-1,1.1); put('swish-medium',A5+125,1,1.05,-.2); put('swish-medium',A5+130,0,1.15,.3)
for n,f in enumerate((131,134.5,138)): put('click-latch-firm',A5+f,5,.9+.06*n,(-.6,0,.6)[n]); put('impact-light-hard',A5+f,0,.9+.08*n,(-.6,0,.6)[n]); put('tone-step-%d'%(n+1),A5+f,-9,1.,(-.6,0,.6)[n])
words(A5,139,9,.8,-7)
put('whoosh-medium-hard',A5+181,1,.95); put('impact-medium-firm',A5+183.8,3,.95); put('foley-card-slide',A5+185,3,.95)
for n in range(6): put('foley-card-slide',A5+187+1.6*n,0,.95+.05*(n%4),(-.7,.7,-.6,-.2,.2,.6)[n]); put('foley-card-touch',A5+196+1.6*n,-1,.85+.05*(n%4),(-.7,.7,-.6,-.2,.2,.6)[n])
words(A5,198,8,.8,-4); words(A5,208,24,.5,-11); put('notification-success-soft',A5+211,-11,1.)
pk=np.abs(out).max(); out=np.tanh(out/max(1e-9,pk)*2.0)/np.tanh(2.0)*10**(-1.0/20); w=wave.open(sys.argv[2],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype('<i2').tobytes()); w.close(); print('seconds',round(N/SR,2),'peak before',round(pk,2),'sounds',len(cache))
