# Real thread: letters are filled with parallel stitches, lifted like the raised lettering on a cap, and wrapped on a ball.
import numpy as np, math, bpy
from scipy.spatial import cKDTree
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
class Flat(BasePen):
    def __init__(s,g): super().__init__(g); s.c=[]
    def _moveTo(s,p): s.c.append([p])
    def _lineTo(s,p): s.c[-1].append(p)
    def _curveToOne(s,a,b,c):
        p=s.c[-1][-1]
        for i in range(1,13): t=i/12; u=1-t; s.c[-1].append(tuple(u**3*p[k]+3*u*u*t*a[k]+3*u*t*t*b[k]+t**3*c[k] for k in (0,1)))
    def _qCurveToOne(s,a,b):
        p=s.c[-1][-1]
        for i in range(1,11): t=i/10; u=1-t; s.c[-1].append(tuple(u*u*p[k]+2*u*t*a[k]+t*t*b[k] for k in (0,1)))
def outlines(font,body,size,gap=0):  # one list of contours per letter, laid out from x=0, baseline y=0
    f=TTFont(font); g=f.getGlyphSet(); m=f.getBestCmap(); k=size/f['head'].unitsPerEm; x=0; out=[]
    for ch in body:
        n=m[ord(ch)]; p=Flat(g); g[n].draw(p); out.append([[(x+a*k,b*k) for a,b in c] for c in p.c if len(c)>2]); x+=g[n].width*k+gap
    return out,x-gap
def bounds(L): q=np.array([p for g in L for c in g for p in c]); return q.min(0),q.max(0)
def shift(L,dx,dy,s=1): return [[[(a*s+dx,b*s+dy) for a,b in c] for c in g] for g in L]
def edges(g): return np.array([(*a,*b) for c in g for a,b in zip(c,c[1:]+c[:1]) if a!=b])
def inside_len(E,pts):  # distance from points to the outline
    a=E[:,:2]; d=E[:,2:]-a; L=(d*d).sum(1)+1e-15; out=np.empty(len(pts))
    for i in range(0,len(pts),4000):
        q=pts[i:i+4000,None]-a; t=np.clip((q*d).sum(2)/L,0,1); out[i:i+4000]=np.sqrt(((q-t[...,None]*d)**2).sum(2)).min(1)
    return out
def fill(g,ang,pitch,longest,rng,wob=.18):  # parallel stitches; long ones are split like bricks
    c,s=math.cos(ang),math.sin(ang); E=edges(g); U0,V0=E[:,0]*c+E[:,1]*s,-E[:,0]*s+E[:,1]*c; U1,V1=E[:,2]*c+E[:,3]*s,-E[:,2]*s+E[:,3]*c; out=[]; row=0
    for v in np.arange(min(V0.min(),V1.min())+pitch*.5,max(V0.max(),V1.max()),pitch):
        k=(V0<=v)!=(V1<=v); u=U0[k]+(v-V0[k])/(V1[k]-V0[k])*(U1[k]-U0[k]); w=np.where(V1[k]>V0[k],1,-1); o=np.argsort(u); u,w=u[o],np.cumsum(w[o]); st=None
        for a,b in zip(u,w):
            if b and st is None: st=a
            elif not b and st is not None:
                if a-st>pitch*.7:
                    lo,hi=st+rng.normal(0,wob)*pitch,a+rng.normal(0,wob)*pitch; cuts=[lo]
                    if hi-lo>longest*1.35:
                        q=math.floor(lo/longest)*longest+((row*.382)%1)*longest
                        while q<hi-longest*.3:
                            if q>lo+longest*.3: cuts.append(q)
                            q+=longest
                    cuts.append(hi); out+=[(p,q,v+rng.normal(0,.05)*pitch,i>0,i<len(cuts)-2) for i,(p,q) in enumerate(zip(cuts,cuts[1:]))]
                st=None
        row+=1
    return out,c,s,E
def lift(d,w,h): return h*np.sqrt(np.clip(1-(1-np.minimum(d/w,1))**2,0,1))
def stitch(g,ang,pitch,r,h,w,rng,longest=.17,M=15,puff=.35):  # -> flat points and heights of every stitch
    segs,c,s,E=fill(g,ang,pitch,longest,rng); t=(1-np.cos(np.linspace(0,math.pi,M)))/2; P=np.empty((len(segs),M,2)); Z=np.empty((len(segs),M))
    for i,(a,b,v,_,_) in enumerate(segs): u=a+(b-a)*t; P[i]=np.stack([u*c-v*s,u*s+v*c],1)
    Z=lift(inside_len(E,P.reshape(-1,2)),w,h).reshape(len(segs),M)
    for i,(a,b,v,l,q) in enumerate(segs):
        e=np.clip(np.minimum(t if l else 1,(1-t) if q else 1)*(b-a)/(r*2.6),0,1); Z[i]+=r*(.55+puff*0)-(1-np.sqrt(1-(1-e)**2))*r*1.15
        if not l: Z[i,0]-=r*2.2
        if not q: Z[i,-1]-=r*2.2
    return P,Z
def onball(P,Z,R=1):  # flat (x,y) -> longitude and latitude around the middle of the lettering
    la=P[...,1]/R; lo=P[...,0]/R/np.cos(la); return np.stack([np.cos(la)*np.sin(lo),np.sin(la),np.cos(la)*np.cos(lo)],-1)*(R+Z)[...,None]
def quads(name,V,uv,F,m):
    me=bpy.data.meshes.new(name); me.vertices.add(len(V)); me.vertices.foreach_set('co',V.astype(np.float32).ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index',F.astype(np.int32).ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start',np.arange(0,F.size,4,dtype=np.int32)); me.polygons.foreach_set('use_smooth',np.ones(len(F),bool)); me.update(calc_edges=True)
    l=me.uv_layers.new(name='uv'); l.data.foreach_set('uv',uv[F.ravel()].astype(np.float32).ravel()); me.materials.append(m); o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o); return o
def tubes(name,P,r,m,k=9,N=None):  # P: (threads, points, 3)
    n,M,_=P.shape; unit=lambda q:q/np.maximum(np.linalg.norm(q,axis=-1,keepdims=True),1e-12); T=unit(np.gradient(P,axis=1)); N=unit(P) if N is None else np.broadcast_to(np.asarray(N,float),P.shape); B=unit(np.cross(T,N)); N=np.cross(B,T); a=np.linspace(0,2*math.pi,k+1); rr=np.broadcast_to(np.asarray(r,float).reshape(-1,1) if np.ndim(r)==1 else np.asarray(r,float),(n,M))[:,:,None,None]
    V=P[:,:,None]+rr*(-np.cos(a)[:,None]*N[:,:,None]+np.sin(a)[:,None]*B[:,:,None]); L=np.concatenate([np.zeros((n,1)),np.linalg.norm(np.diff(P,axis=1),axis=2).cumsum(1)],1)/(2*math.pi*rr[:,:,0,0]); rnd=np.random.default_rng(5).random((n,1))
    uv=np.stack([np.broadcast_to((L+rnd*7)[:,:,None],(n,M,k+1)),np.broadcast_to(a/(2*math.pi),(n,M,k+1))],-1); I=np.arange(n*M*(k+1)).reshape(n,M,k+1); F=np.stack([I[:,:-1,:-1],I[:,:-1,1:],I[:,1:,1:],I[:,1:,:-1]],-1).reshape(-1,4)
    return quads(name,V.reshape(-1,3),uv.reshape(-1,2),F,m)
def seam(n=4000,b=.4):  # the line where the two pieces of leather meet, seen from the wide side, open at the top
    t=np.linspace(0,4*math.pi,n,endpoint=False); th=math.pi/2-(math.pi/2-b)*np.cos(t); ph=t/2+b*np.sin(2*t); x,y,z=np.sin(th)*np.cos(ph),np.sin(th)*np.sin(ph),np.cos(th); return np.stack([-x,z,y],1)
