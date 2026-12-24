# the recorded sounds of the film (CC0), laid on the frames they belong to.  python box/mix.py out.wav
import sys,json,subprocess,wave; import numpy as np
D='box/'; K={s['id']:s for s in json.load(open(D+'sfx/kit/sounds.json'))['sounds']}; SR=48000; A1,A2,A4,END=0,157,291,399
N=round((END/24+.6)*SR); out=np.zeros((N,2)); rng=np.random.default_rng(3); cache={}
def load(i,rate):
    if (i,rate) not in cache:
        r=subprocess.run(['ffmpeg','-v','error','-i',D+'sfx/kit/'+K[i]['file'],'-af','aresample=%d,asetrate=%d,aresample=%d'%(SR,round(SR*rate),SR),'-ac','2','-f','f32le','-'],capture_output=True); cache[(i,rate)]=np.frombuffer(r.stdout,np.float32).reshape(-1,2).astype(float)
    return cache[(i,rate)]
def put(i,frame,db=0,rate=1.,pan=0.,cut=None):      # the sound's own sync point lands on the frame
    a=load(i,rate); s=round((frame/24-(K[i].get('sync',{}).get('at') or 0)/rate)*SR); a=a*10**(db/20)
    if cut: n=round(cut*SR); a=a[:n].copy(); f=min(n,round(.03*SR)); a[-f:]*=np.linspace(1,0,f)[:,None]
    g=np.array([np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4)])*2**.5; b=max(0,-s); s=max(0,s); m=min(len(a)-b,N-s)
    if m>0: out[s:s+m]+=(a*g)[b:b+m]
keys=['keyboard-letter-firm','keyboard-letter-medium','keyboard-letter-firm','keyboard-letter-soft']
def typed(off,ks,send):
    for n,k in enumerate(ks): put(keys[n%4],off+k,2.5+float(rng.uniform(-1,1)),float(rng.choice([.92,.97,1.,1.05])),-.35+.12*n); put('pop-small-in',off+k+1,-5,.8+.06*n,-.35+.12*n)
    put('keyboard-return-firm',off+send,4,.85,.4); put('click-button-firm',off+send,1,.8,.4)
# ---- the cups
typed(A1,(17,21,25,32,36),46)
put('whoosh-fast-hard',A1+61,1,.85,.4); put('impact-medium-hard',A1+62,7,.8,.2); put('impact-deep-hard',A1+62,0,1.1); put('pop-large-bubble',A1+64,5,.8,.2); put('props-splash',A1+64.5,4,1.05)
for n,f in enumerate((70,71.2,72,73.1,74,75.3,76)): put('foley-plastic-touch',A1+f,1-.4*n,.8+.07*(n%4),(-.7,.6,-.3,.7,-.6,.2,.5)[n])
put('foley-plastic-slide',A1+71,0,.9)
put('click-mouse-firm',A1+104,5); put('pop-medium-out',A1+106,3,.9,.3); put('whoosh-medium-medium',A1+110,-1,.9)
for n in range(12): put('foley-plastic-touch',A1+110+n*.8,-7,.75+.05*(n%5),float(rng.uniform(-.9,.9)))
for n in range(9): put('appear-flip-quick',A1+116.4+n*1.6,1.5,.95+.04*n,-.8+.2*n); put('pop-small-in',A1+116.6+n*1.6,(4 if n in (6,7) else -1),.75+.075*n,-.8+.2*n)
# ---- the ball
B2=A2+8
put('whoosh-medium-hard',A2+3,-1,1.05); put('foley-card-touch',A2+8,3,.8,-.3); put('whoosh-medium-medium',A2+15,-5,1.1,.2); typed(B2,(15,17,22,26,30,33),40)
put('swish-hard',B2+44,2,1.1,.6)
for n in range(5): put('mechanical-ratchet-light',B2+45+n*4.4,-1+.8*n,1.0+.09*n,(.7,.1,-.7,-.2,.5)[n],cut=.26)
put('zip-in-hard',B2+70.5,3,.95,.3); put('transform-stretch',B2+65,-3,1.25,0,cut=.26); put('appear-burst',B2+71.5,2,.95); put('pop-large-out',B2+72,6,.8); put('impact-medium-hard',B2+80,1,.75); put('impact-light-hard',B2+84,-3,.7)
for n in range(4): put('mechanical-ratchet-light',B2+75+n*4,-3,1.25+.05*n,(-.2,.2,-.2,.2)[n],cut=.2)
put('click-mouse-firm',B2+99,3); put('impact-medium-hard',B2+100,5,.7); put('foley-wood-touch',B2+100,4,.8)
# ---- the name
put('whoosh-medium-hard',A4+3,0,.95)
for n in range(9): f=2+1.9*(n+1); put('foley-card-slide',A4+f,1.5,.95+.05*(n%4),(-.4,.6,-.7,.7,.3,.0,-.7,-.4,.7)[n]); put('foley-card-touch',A4+f+8,0,.85+.05*(n%4),(-.4,.6,-.7,.7,.3,.0,-.7,-.4,.7)[n])
typed(A4,(17,19,22,24,28,30,33,35),43)
for n in range(12): put('pop-small-in',A4+48+n*.55,-9,.9+.03*n,-.3+.05*n)
pk=np.abs(out).max(); out=np.tanh(out/ max(1e-9,pk) *1.25)/np.tanh(1.25)*10**(-2/20); w=wave.open(sys.argv[1],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype('<i2').tobytes()); w.close(); print('seconds',round(N/SR,2),'peak before',round(pk,2))
