# The report as one place: every page is a sheet on a table, and the camera flies over them. 1 unit = 100 px of a page.
import os, json; os.environ['HOLD']='1'
exec(open('common.py').read()); exec(open(B+'shoot.py').read())
T=B+'rep/tex/'; G=json.load(open(B+'rep/geo.json')); GAP=21.0; BT=.625; rng=random.Random(7)
def b(n): return n*BT                                                   # the time of a beat
def at(n,x,y,z=0): return Vector(((n-1)*GAP+(x-960)/100,(540-y)/100,z))   # a point of page n while the pages lie in a row
def rgb(s): return tuple(((c/12.92) if c<=.04045 else ((c+.055)/1.055)**2.4) for c in (float(q)/255 for q in s[s.index('(')+1:-1].replace(',',' ').split()[:3]))
hexof=lambda h: lin(h)[:3]; over_white=lambda c,o: tuple(q*o+(1-o) for q in c)
BLUE,GREY,INK,RISK=hexof('#1F4FE0'),hexof('#8A94A6'),hexof('#0D1526'),hexof('#CF4A12')

# ---------- materials ----------
def solid(c,rough=.5,coat=.1,_m={}):
    k=tuple(round(q,3) for q in c)+(rough,)
    if k not in _m: m=mat('s'+str(len(_m)),'#ffffff',rough,0,coat); nodes(m)[2].inputs['Base Color'].default_value=(*c,1); _m[k]=m
    return _m[k]
pics={}
def pic(f):
    if f not in pics: pics[f]=bpy.data.images.load(T+f+'.png' if '/' not in f else f)
    return pics[f]
def paper(f,clear=False):
    m=mat('p-'+f,'#ffffff',.6); N,L,p=nodes(m); t=N.new('ShaderNodeTexImage'); t.image=pic(f); t.extension='EXTEND'; p.inputs['Specular IOR Level'].default_value=.25
    if clear: L.new(t.outputs['Alpha'],p.inputs['Alpha'])
    q=N.new('ShaderNodeMix'); q.data_type='RGBA'; q.blend_type='MULTIPLY'; q.inputs['Factor'].default_value=1; q.inputs['B'].default_value=(.93,.93,.93,1); L.new(t.outputs['Color'],q.inputs['A']); L.new(q.outputs['Result'],p.inputs['Base Color']); return m

# ---------- things ----------
def sheet(name,m,w=19.2,h=10.8,th=.05,uv=(0,0,1,1),edge=None):
    v=[(-w/2,-h/2,0),(w/2,-h/2,0),(w/2,h/2,0),(-w/2,h/2,0)]; v+= [(x,y,-th) for x,y,_ in v]
    o=mesh(name,v,[(0,1,2,3)]+[(4+i,4+(i+1)%4,(i+1)%4,i) for i in range(4)],m); u=o.data.uv_layers.new(name='UVMap'); a,c,d,e=uv
    u.data.foreach_set('uv',[q for p in ((a,c),(d,c),(d,e),(a,e)) for q in p]+[a+.001,c+.001]*16)
    return o
def boxes(name,l,h,m,ch=.018):       # rectangles of a page that stand up, all in one mesh; its floor is the page, so scaling z makes them grow
    vs,fs=[],[]
    for x0,y0,x1,y1 in l:
        o=len(vs); c=min(ch,(x1-x0)/3,(y1-y0)/3,h/3); q=[(x0,y0),(x1,y0),(x1,y1),(x0,y1)]; i=[(x0+c,y0+c),(x1-c,y0+c),(x1-c,y1-c),(x0+c,y1-c)]
        vs+=[(*p,0) for p in q]+[(*p,h-c) for p in q]+[(*p,h) for p in i]
        for k in range(4): n=(k+1)%4; fs+=[(o+k,o+n,o+4+n,o+4+k),(o+4+k,o+4+n,o+8+n,o+8+k)]
        fs.append((o+8,o+9,o+10,o+11))
    return mesh(name,vs,fs,m)
def rect(n,q): a=at(n,q[0],q[1]+q[3]); c=at(n,q[0]+q[2],q[1]); return (a.x,a.y,c.x,c.y)
def bead(name,n,s,h=.13):           # a dot of a chart: full, or a ring when it was drawn hollow
    x,y,w,_=s['box']; c=at(n,x+w/2,y+w/2); r=w/200; sw=(s['sw'] if s['stroke']!='none' else 0)/200; f=rgb(s['fill']); hollow=sw>0 and min(f)>.9
    if hollow: o=lathe(name,[(r+sw,0),(r+sw,h*.7),(r+sw-.012,h*.8),(r-sw+.012,h*.8),(r-sw,h*.7),(r-sw,.012)],solid(rgb(s['stroke'])),64,40); return o,c
    R=r+sw; o=lathe(name,[(R,0),(R,h*.62),(R*.86,h*.9),(R*.5,h)],solid(f),64,50); return o,c
def put(o,c): o.location=c; return o

# ---------- keys: every object gets its place for every frame in which it moves ----------
fno=lambda t: round(t*FPS)
def key(o,f,loc=None,rot=None,scale=None,color=None):
    if loc is not None: o.location=loc; o.keyframe_insert('location',frame=f)
    if rot is not None: o.rotation_mode='QUATERNION'; o.rotation_quaternion=rot; o.keyframe_insert('rotation_quaternion',frame=f)
    if scale is not None: o.scale=(scale,)*3 if isinstance(scale,(int,float)) else scale; o.keyframe_insert('scale',frame=f)
    if color is not None: o.color=color; o.keyframe_insert('color',frame=f)
def show(o,a,c=None):               # visible from a until c (seconds)
    o.hide_render=True; o.keyframe_insert('hide_render',frame=min(-1,fno(a)-1)); o.keyframe_insert('hide_render',frame=fno(a)-1); o.hide_render=False; o.keyframe_insert('hide_render',frame=fno(a))
    if c is not None: o.hide_render=True; o.keyframe_insert('hide_render',frame=fno(c))
def grow(o,a,c,lo=.06):             # rises from the paper between a and c
    for f in range(fno(a)-1,fno(c)+2): t=f/FPS; k=eo(t,a,c,3); over=.10*math.sin(math.pi*lin01(t,a+(c-a)*.35,c)); key(o,f,scale=(1,1,lo+(1-lo)*k+over*(k>0)))
