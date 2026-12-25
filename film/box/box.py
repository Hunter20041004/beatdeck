# One prompt box on an ivory table. What is typed into it takes the box over. Units: cm
# SHOT=r1 three decks, titles in the wrong place | x1 straw and cups | x2 needle, thread and ball | x3 for the boss | x5 the same test again, and the name.
# from the film folder: python box/box.py W H SPP x   (FR=a,b,step or LIST=1,2,3 for some frames, AGAIN=1 to redo, SAME=1 only finds identical frames)
import os; os.environ['HOLD']='1'; SHOT=os.environ.get('SHOT','x1'); BALL=os.getcwd()+'/'; BOXD=BALL+'box/'
os.environ.setdefault('TC','#0E7A5A'); os.environ.setdefault('HF','ball600.ttf'); os.environ.setdefault('NUM','.565'); os.environ.setdefault('NY','.225')
if SHOT=='x1': exec(open(BALL+'tea.py').read())
elif SHOT=='x2': exec(open(BALL+'baseball.py').read())
else:
    exec(open(BALL+'common.py').read())
    sun=bpy.data.lights.new('sun','SUN'); sun.energy=4.6; sun.angle=math.radians(1.6); sun.color=lin('#FFF1DC')[:3]; so=obj('sun',sun); so.rotation_euler=(-Vector((-.95,.62,.92))).to_track_quat('-Z','Y').to_euler(); world('#CFE2FF',.62); camera((0,0,40),(0,0,0),50); render()
exec(open(BALL+'shoot.py').read()); sys.path.insert(0,BALL)
from sew import tubes
from fontTools.ttLib import TTFont
P=BALL+'prints/'; RC=4.75; cam=S.camera; cam.rotation_mode='QUATERNION'; cam.data.dof.use_dof=False
for o in C.objects:
    if o.type=='LIGHT': o.visible_camera=False
FONT=os.environ.get('FT','hun.ttf' if SHOT in ('x1','x2') else 'hun2.ttf');          # hun2 has more characters; Blender draws its letters a little smaller
_tt=TTFont(F+FONT); _cm=_tt.getBestCmap(); _hm=_tt['hmtx']; adv_=lambda ch:_hm[_cm[ord(ch)]][0]/1000 if ch!=' ' else .30
rnd=np.random.default_rng(7); f24=lambda n:n/24
IVORY=os.environ.get('IVORY','#E9E2D3' if SHOT=='x1' else '#EAE2CD'); COL=dict(x1=os.environ['TC'],x2=os.environ.get('BL','#1F7BEA'),x3='#05080F').get(SHOT,'#E8643A')
# ---- the table: ivory, and a colour that runs outwards when a topic takes over
if 'table' in bpy.data.objects: bpy.data.objects['table'].hide_render=True
stage=mat('stage',IVORY,.62); N,L,p=nodes(stage)
ge=N.new('ShaderNodeNewGeometry'); vm=N.new('ShaderNodeVectorMath'); vm.operation='SUBTRACT'; vm.inputs[1].default_value=(0,0,0); vs=N.new('ShaderNodeVectorMath'); vs.operation='MULTIPLY'; vs.inputs[1].default_value=(1,1,0); ln=N.new('ShaderNodeVectorMath'); ln.operation='LENGTH'
lt=N.new('ShaderNodeMath'); lt.operation='LESS_THAN'; lt.inputs[1].default_value=-1; mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[6].default_value=lin(IVORY); mx.inputs[7].default_value=lin(COL)
L.new(ge.outputs['Position'],vm.inputs[0]); L.new(vm.outputs[0],vs.inputs[0]); L.new(vs.outputs[0],ln.inputs[0]); L.new(ln.outputs['Value'],lt.inputs[0]); L.new(lt.outputs[0],mx.inputs[0]); L.new(mx.outputs[2],p.inputs['Base Color'])
floor=mesh('stagefloor',[(-600,-600,0),(600,-600,0),(600,600,0),(-600,600,0)],[(0,1,2,3)],stage)
def flood(r,c=(0,0)): lt.inputs[1].default_value=r; vm.inputs[1].default_value=(c[0],c[1],0)
# ---- the box: a soft slab. One formula from box to lid to ball
NU,NV=256,88; uu=np.linspace(0,2*np.pi,NU,endpoint=False); vv=np.linspace(-np.pi/2,np.pi/2,NV+1); pw=lambda w,m:np.sign(w)*np.abs(w)**m
def shape(a,b,c,e1,e2):
    cu,su=pw(np.cos(uu),e2),pw(np.sin(uu),e2); cv,sv=np.abs(np.cos(vv))**e1,pw(np.sin(vv),e1); return np.stack([a*cv[:,None]*cu,b*cv[:,None]*su,np.repeat(c*sv[:,None],NU,1)],-1).reshape(-1,3)
BOX=(9.1,3.05,.85,.32,.34); A,BH,CH=BOX[:3]
def top(x,y,q=BOX): a,b,c,e1,e2=q; r=(abs(x)/a)**(2/e2)+(abs(y)/b)**(2/e2); return c*max(0.,1-r**(e2/e1))**(e1/2)-c      # height of the skin, 0 in the middle
def mixq(q0,q1,m): return [lerp(a_,b_,m) for a_,b_ in zip(q0,q1)]
soap=mat('soap','#FBF9F3',.34,0,.18); N,L,p=nodes(soap); soap_p=p; p.inputs['Subsurface Weight'].default_value=.10; p.inputs['Subsurface Radius'].default_value=(.6,.5,.4); p.inputs['Coat Roughness'].default_value=.18
sm_=N.new('ShaderNodeMix'); sm_.data_type='RGBA'; sm_.inputs[6].default_value=lin('#FBF9F3'); sm_.inputs[7].default_value=lin('#F1EADC'); sm_.inputs[0].default_value=0; L.new(sm_.outputs[2],p.inputs['Base Color']); fade=sm_.inputs[0]
if SHOT=='x1':     # the print of the lid comes through while the box turns round
    tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1/(2*RC),1/(2*RC),1); mp.inputs['Location'].default_value=(.5,.5,0); im=N.new('ShaderNodeTexImage'); im.image=bpy.data.images.load(P+'main.png'); im.extension='CLIP'
    fm=N.new('ShaderNodeMath'); fm.operation='MULTIPLY'; fm.inputs[1].default_value=0; L.new(tc.outputs['Object'],mp.inputs[0]); L.new(mp.outputs[0],im.inputs[0]); L.new(im.outputs['Alpha'],fm.inputs[0]); L.new(fm.outputs[0],sm_.inputs[0]); L.new(im.outputs['Color'],sm_.inputs[7]); fade=fm.inputs[1]
I=np.arange((NV+1)*NU).reshape(NV+1,NU); J=np.roll(I,-1,1); slab=mesh('slab',shape(*BOX).tolist(),np.stack([I[:-1],J[:-1],J[1:],I[1:]],-1).reshape(-1,4).tolist(),soap,180); slab.location=(0,0,-CH)
def slabset(q,z=None): slab.data.vertices.foreach_set('co',shape(*q).ravel()); slab.data.update(); slab.location.z=-q[2] if z is None else z
# ---- words, button, cursor
ink=mat('ink','#16181E',.40,0,.25); grey=mat('grey','#B3AB9C',.6); org=mat('orange','#E8643A',.38,0,.3); wht=mat('white','#FFFFFF',.4)
def line(s,size,x,y,m,deep,bev,w=0,gap=0):
    out=[]
    for ch in s:
        if ch!=' ': o=text(ch,FONT,size,m,(x,y-.38*size,0),depth=deep,bevel=bev,rot=(0,0,0)); o.data.offset=w*size-bev; o['w']=(adv_(ch)+gap)*size; o['x']=x; o['y']=y; o['size']=size; out.append(o)
        x+=(adv_(ch)+gap)*size
    return out,x
BX=A-2.42; btn=lathe('btn',[(1.46,-.7),(1.46,.08),(1.43,.15),(1.36,.18)],org,96,40,loc=(BX,0,0)); arr=rods('arr',[[(0,-.60,.16),(0,.58,.16)],[(-.52,.10,.16),(0,.62,.16),(.52,.10,.16)]],.13,wht); arr.location=(BX,0,0); arr.scale=(1,1,.7)
cur=mesh('cursor',shape(.10,1.12,.34,.5,.4).tolist(),[tuple(f.vertices) for f in slab.data.polygons],org,180)
def sph(r,m,n=20): return mesh('drop',[(r*math.sin(a)*math.cos(b),r*math.sin(a)*math.sin(b),r*math.cos(a)) for a in np.linspace(0,math.pi,n//2+1) for b in np.linspace(0,2*math.pi,n,endpoint=False)],[(i*n+j,(i+1)*n+j,(i+1)*n+(j+1)%n,i*n+(j+1)%n) for i in range(n//2) for j in range(n)],m,180)
# ---- a finished page as a card on the table. Its picture is undone through the film curve, so it looks the same when it fills the frame
def neutral_inverse(c):
    c=np.asarray(c,float); s=.76; pk=c.max(-1,keepdims=True); d=1-s; hi=pk>s; op=d*d/np.maximum(1-np.minimum(pk,.985),1e-6)-d+s; g=1-1/(.15*(op-pk)+1); y=(c-g*pk)/(1-g)*op/pk; c=np.where(hi,y,c); m=c.min(-1,keepdims=True); off=np.where(m<.04,np.sqrt(np.maximum(m,0)/6.25)-m,.04); return np.maximum(c+off,0)
def srgb2lin(c): return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
LIGHT=[float(v) for v in os.environ.get('LIGHT','1.401,1.338,1.348').split(',')]      # what the light on this table does to a flat white card
CARDS=[]
def card(path,w,loc,rot=0,thick=.22,name='card'):
    src=bpy.data.images.load(path); src.colorspace_settings.name='Non-Color'; iw,ih=src.size; px=np.empty(iw*ih*4,np.float32); src.pixels.foreach_get(px); px=px.reshape(ih,iw,4); seen=px[...,:3].copy(); a=neutral_inverse(srgb2lin(px[...,:3]))/np.array(LIGHT); out=bpy.data.images.new(name,iw,ih,float_buffer=True); out.colorspace_settings.name='Linear Rec.709'; px[...,:3]=a; px[...,3]=1; out.pixels.foreach_set(px.ravel()); out.pack()
    m=bpy.data.materials.new(name); m.node_tree is None and setattr(m,'use_nodes',True); N,L=m.node_tree.nodes,m.node_tree.links; p=next(n for n in N if n.type=='BSDF_PRINCIPLED'); N.remove(p); df=N.new('ShaderNodeBsdfDiffuse'); ti=N.new('ShaderNodeTexImage'); ti.image=out; ti.extension='EXTEND'; uv=N.new('ShaderNodeUVMap'); uv.uv_map='uv'; L.new(uv.outputs[0],ti.inputs[0]); L.new(ti.outputs[0],df.inputs[0]); L.new(df.outputs[0],next(n for n in N if n.type=='OUTPUT_MATERIAL').inputs[0])
    h=w*ih/iw; r=w*.018; ring=[]
    for cx_,cy_,a0_ in ((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)): ring+=[(cx_+r*math.cos(math.radians(a0_+k*15)),cy_+r*math.sin(math.radians(a0_+k*15))) for k in range(7)]
    n=len(ring); v=[(x,y,thick) for x,y in ring]+[(x,y,0) for x,y in ring]; f=[tuple(range(n))]+[(i,n+i,n+(i+1)%n,(i+1)%n) for i in range(n)]; f=[f[0]]+[tuple(reversed(q)) for q in f[1:]]
    edge=bpy.data.materials.get('edge') or mat('edge','#FBF9F3',.5); o=mesh(name,v,f,m); o.data.materials.append(edge); [setattr(q,'material_index',1) for q in list(o.data.polygons)[1:]]
    ul=o.data.uv_layers.new(name='uv')
    for pl in o.data.polygons:
        for li in pl.loop_indices: q=o.data.vertices[o.data.loops[li].vertex_index].co; ul.data[li].uv=(q.x/w+.5,q.y/h+.5)
    o.location=loc; o.rotation_euler=(0,0,math.radians(rot)); o['w']=w; o['thick']=thick; CARDS.append(o); SIZES[o.name]=(o,ti,iw,ih,seen,{iw:out}); return o
# a page that is far away is drawn from a smaller copy of its picture, near the size it has on the screen: small words stay whole, and fewer samples are needed
SIZES={}
def fitcards():
    from PIL import Image as PI
    for o,ti,iw,ih,seen,have in SIZES.values():
        d=max(.1,(o.matrix_world.translation-cam.matrix_world.translation).length); need=1.1*o['w']*cam.data.lens/36*S.render.resolution_x/d; W=next((q for q in (400,480,560,640,800,960,1120,1280,1600) if q>=need and q<iw),iw)
        if W not in have:
            H=round(ih*W/iw); im=bpy.data.images.new('%s_%d'%(o.name,W),W,H,float_buffer=True); im.colorspace_settings.name='Linear Rec.709'; q=np.ones((H,W,4),np.float32); q[...,:3]=neutral_inverse(srgb2lin(np.clip(np.stack([np.asarray(PI.fromarray(np.ascontiguousarray(seen[...,c])).resize((W,H),PI.Resampling.LANCZOS)) for c in range(3)],-1),0,1)))/np.array(LIGHT); im.pixels.foreach_set(q.ravel()); im.pack(); have[W]=im
        if ti.image is not have[W]: ti.image=have[W]
def over(o,lens): d=o['w']*lens/36; return Vector((o.location.x,o.location.y,o.location.z+o['thick']+d))          # from here the card fills the picture
# ---- camera with a steady up direction
def look(loc,at,up=(0,1,0),roll=0,lens=None):
    loc,at=Vector(loc),Vector(at); f=(at-loc).normalized(); r=f.cross(Vector(up)).normalized(); u=r.cross(f); M=Matrix((r,u,-f)).transposed()@Matrix.Rotation(math.radians(roll),3,'Z'); cam.matrix_world=Matrix.Translation(loc)@M.to_4x4()
    if lens: cam.data.lens=lens
# ---- frames with motion blur: every moving thing is keyed just before, at and after the frame
bpy.context.preferences.edit.keyframe_new_interpolation_type='LINEAR'
def shootmb(name,dur,pose,movers,shutter=.5):
    fr=os.environ.get('FR'); a,b,st=[int(x) for x in fr.split(',')] if fr else (0,round(dur*FPS),1); d=BOXD+'fr/'+os.environ.get('INTO',name)+'/'; os.makedirs(d,exist_ok=True); r=S.render; r.use_persistent_data=True; S.cycles.use_animated_seed=False; r.use_motion_blur=shutter>0; r.motion_blur_shutter=shutter; t1=time.time(); n=0
    movers=list({o.name:o for o in movers}.values())
    for o in movers: o.rotation_mode='QUATERNION'
    todo=[int(x) for x in os.environ['LIST'].split(',')] if os.environ.get('LIST') else range(a,b,st)
    import json; sf=BOXD+'story/same_%s.json'%name
    if os.environ.get('SAME'):          # only look: which frames show exactly the same picture as an earlier one (nothing moved by a tenth of a pixel)
        seen,same={},{}
        for i in range(round(dur*FPS)):
            sig=[]
            for dt in (-1/FPS,1/FPS,0): pose(max(0,i/FPS+dt)); bpy.context.view_layer.update(); sig+=[(round(v,3 if c==3 else 5 if o is cam else 4)+0.) for o in movers for row in o.matrix_world[:3] for c,v in enumerate(row)]+[o.hide_render for o in movers]
            k=hash(tuple(sig)); same.update({str(i):seen[k]}) if k in seen else seen.update({k:i})
        json.dump(same,open(sf,'w')); print('SAME',name,len(same),'of',round(dur*FPS)); return
    skip=json.load(open(sf)) if os.path.exists(sf) and not os.environ.get('LIST') else {}
    for i in todo:
        f=d+'%04d.png'%i
        if (os.path.exists(f) and not os.environ.get('AGAIN')) or str(i) in skip: continue
        if not os.environ.get('AGAIN'): open(f,'w').close()          # taken: several of these can share the work
        for o in movers: o.animation_data_clear()
        last={}
        for fn,dt in ((0,-1/FPS),(2,1/FPS),(1,0)):
            pose(max(0,i/FPS+dt)); bpy.context.view_layer.update()
            for o in movers:
                if o.hide_render and o is not cam: continue
                q=o.rotation_quaternion.copy()
                if o.name in last and last[o.name].dot(q)<0: o.rotation_quaternion=-q
                last[o.name]=o.rotation_quaternion.copy(); [o.keyframe_insert(k,frame=fn) for k in ('location','rotation_quaternion','scale')]
        S.frame_set(1); [fitcards() for _ in '1' if not os.environ.get('NOFIT')]; r.filepath=f; bpy.ops.render.render(write_still=True); n+=1
    print('SHOT',name,'frames',n,'seconds',round(time.time()-t1,1),flush=True)
def bounce(t,k=13,w=34): return math.exp(-k*t)*math.sin(w*t) if t>0 else 0.
X0=-A+1.35
def typing(gl,keys,t,h=.30):     # each character is pushed up out of the skin; returns where the cursor stands
    x=X0
    for o,k in zip(gl,keys):
        u=t-k; up=eo(u,0,.085,2)+.42*bounce(u-.05,17,40); o.location=(o['x'],o['y']-.38*o['size'],top(o['x']+o['w']/2,0)-h*1.25+h*1.25*up); o.hide_render=u<=0
        if u>0: x=o['x']+o['w']
    return x
def boxparts(t,ph,word,KEYS,SEND,stay=False):      # the words, the cursor and the button up to the moment it is sent; returns how far the skin is pushed down
    kick=sum(bounce(t-k,16,38) for k in KEYS)*-.085+bounce(t-SEND,13,30)*-.12
    for o in ph: o.hide_render=t>=KEYS[0]; o.location.z=top(o['x']+o['w']/2,0)+.012+kick
    x=typing(word,KEYS,t)
    for o in word: o.location.z+=kick
    blink=(t<KEYS[0]-.05 and (t%1.0)<.62) or KEYS[0]-.05<=t<SEND+.02; cur.location=(x+.16 if t>=KEYS[0] else X0+.06,0,.05+kick-(0 if blink else .55)); cur.hide_render=not blink
    pr=.13*eo(t,SEND-.04,SEND+.03,2)-.13*eo(t,SEND+.07,SEND+.16,2)+(0 if stay else .55*io(t,SEND+.15,SEND+.36)); btn.location.z=arr.location.z=kick-pr; btn.hide_render=arr.hide_render=t>SEND+.40 and not stay; return kick
WSIZE=2.15; mkword=lambda s,size=WSIZE,g=.035: line(s,size,X0,0,ink,.17,.024,.002,g)[0]
exec(open(BOXD+SHOT+'.py').read())
