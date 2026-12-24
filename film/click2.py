# Only a count for rough cut 2 (77.5 s, 96 beats a minute): a low knock where something lands, nothing during the quiet parts.
import numpy as np, wave
SR=48000; DUR=77.5; N=int(DUR*SR); a=np.zeros(N+SR); t=np.arange(SR)/SR; R=40; B=.625; rng=np.random.default_rng(4)
def put(at,s): i=int(at*SR); a[i:i+len(s)]+=s[:max(0,len(a)-i)]
tick=lambda f,g,d: g*np.sin(2*np.pi*f*t[:int(d*8*SR)])*np.exp(-t[:int(d*8*SR)]/d)
low=lambda g: g*np.sin(2*np.pi*(52*t+38*.06*(1-np.exp(-t/.06))))*np.exp(-t/.17)*np.minimum(1,t/.002)
def flick(g): m=int(.09*SR); n=np.convolve(rng.normal(size=m),np.ones(9)/9,'same'); return g*n*np.exp(-t[:m]/.022)*np.minimum(1,t[:m]/.004)
quiet=((0,2.4),(25,32.5),(R+17.4,R+20.5),(R+33.7,99))
for b in range(int(DUR/B)):
    s=b*B
    if any(x<=s<y for x,y in quiet): continue
    put(s,tick(1000,.10,.011) if b%4 else tick(760,.17,.014))
# storm, record, baseball, glasses, cups
for s,g in ((2.5,.8),(7.5,.45),(15,.45),(22.5,.7),(24.375,1.0),(25,.45),(32.5,.45),(34.375,.7)): put(s,low(g))
# the report: lands on page 2, the column is full, the timeline, the column comes up, the question, the answer, three risks, the wafer is whole, all pages, the stack, the name
for s,g in ((0,.45),(6.25,.95),(10.3,.7),(12,.35),(14.375,.5),(17.5,.5),(20.625,.75),(22.95,.4),(23.2,.4),(23.45,.4),(25.625,.7),(28.125,.6),(30.82,.75),(33.75,1.0)): put(R+s,low(g))
for k in range(34): put(R+9.13+1.12*k/33,tick(1700+16*k,.045,.014))
io=lambda x: x**3*(x*(6*x-15)+10); p0,p1=30.3*B,33*B; last=34
for f in np.arange(p0,p1+.01,1/240):
    v=round(34-14*io(min(1,max(0,(f-p0)/(p1-p0)))))
    if v!=last: put(R+f,tick(900+30*(34-v),.12,.016)); last=v
for k in range(18): put(R+29.4+.85+.035*k-.1,flick(.10))
for k in range(9): put(R+(51+k)*B+.12,flick(.34))
a=a[:N]; a/=max(1,abs(a).max()/.85); w=wave.open('rough/click2.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((a*32767).astype('<i2').tobytes()); w.close(); print('click2',N/SR,round(abs(a).max(),2))
