import bpy,bmesh,math,random,sys,os
from mathutils import Vector as V,Matrix,Quaternion,Euler,noise
pi=math.pi;sin=math.sin;cos=math.cos;rn=random.uniform
sc=None
def lin(h):
    h=h.lstrip('#');h=h if len(h)==6 else ''.join(q*2 for q in h)
    return tuple(((int(h[i:i+2],16)/255)**2.2) for i in(0,2,4))+(1,)
def reset(world='#000000',ws=1.0):
    global sc
    bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;random.seed(7)
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;b=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground');b.inputs[0].default_value=lin(world);b.inputs[1].default_value=ws
def mat(col='#888888',m=0,r=.5,bump=0,bs=40,rv=0,cv=None,**k):
    M=bpy.data.materials.new('m');M.use_nodes=True;t=M.node_tree;p=next(n for n in t.nodes if n.type=='BSDF_PRINCIPLED')
    p.inputs['Base Color'].default_value=lin(col);p.inputs['Metallic'].default_value=m;p.inputs['Roughness'].default_value=r
    for a,v in k.items(): p.inputs[a.replace('_',' ')].default_value=lin(v) if isinstance(v,str) else v
    tc=t.nodes.new('ShaderNodeTexCoord')
    def nz(s,d=6):
        n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=s;n.inputs['Detail'].default_value=d;t.links.new(tc.outputs['Object'],n.inputs['Vector']);return n
    if bump:
        n=nz(bs);b=t.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=bump;b.inputs['Distance'].default_value=.02;t.links.new(n.outputs[0],b.inputs['Height']);t.links.new(b.outputs[0],p.inputs['Normal'])
    if rv:
        n=nz(5);q=t.nodes.new('ShaderNodeMapRange');q.inputs[1].default_value=.35;q.inputs[2].default_value=.65;q.inputs[3].default_value=max(.02,r-rv);q.inputs[4].default_value=r+rv;t.links.new(n.outputs[0],q.inputs[0]);t.links.new(q.outputs[0],p.inputs['Roughness'])
    if cv:
        n=nz(cv[1] if len(cv)>1 else 3);q=t.nodes.new('ShaderNodeValToRGB');q.color_ramp.elements[0].position=.36;q.color_ramp.elements[1].position=.66;q.color_ramp.elements[0].color=lin(cv[0]);q.color_ramp.elements[1].color=lin(col);t.links.new(n.outputs[0],q.inputs[0]);t.links.new(q.outputs[0],p.inputs['Base Color'])
    if k.get('Transmission_Weight',0)>=.8:
        o=next(n for n in t.nodes if n.type=='OUTPUT_MATERIAL');x=t.nodes.new('ShaderNodeMixShader');lp=t.nodes.new('ShaderNodeLightPath');tr=t.nodes.new('ShaderNodeBsdfTransparent');tr.inputs[0].default_value=lin(col);t.links.new(lp.outputs['Is Shadow Ray'],x.inputs[0]);t.links.new(p.outputs[0],x.inputs[1]);t.links.new(tr.outputs[0],x.inputs[2]);t.links.new(x.outputs[0],o.inputs[0])
    return M
def em(col,s): return mat('#000000',Emission_Color=col,Emission_Strength=s)
def imgmat(path,r=.6,e=0):
    M=mat('#ffffff',0,r);t=M.node_tree;p=next(n for n in t.nodes if n.type=='BSDF_PRINCIPLED');i=t.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(path);t.links.new(i.outputs[0],p.inputs['Base Color'])
    if e:t.links.new(i.outputs[0],p.inputs['Emission Color']);p.inputs['Emission Strength'].default_value=e
    return M
def obj(me,m,loc=(0,0,0),rot=(0,0,0),s=1,smooth=True,bev=0,par=None):
    o=bpy.data.objects.new('o',me);sc.collection.objects.link(o);o.location=loc;o.rotation_euler=rot;o.scale=(s,)*3 if isinstance(s,(int,float)) else s
    if m and not me.materials: me.materials.append(m)
    if smooth and len(me.polygons):me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    if bev:
        b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=4;b.limit_method='ANGLE';w=o.modifiers.new('w','WEIGHTED_NORMAL')
    if par:o.parent=par
    return o
def mesh(vs,fs): me=bpy.data.meshes.new('x');me.from_pydata([tuple(v) for v in vs],[],fs);me.update();return me
def bm(f):
    b=bmesh.new();f(b);me=bpy.data.meshes.new('x');b.to_mesh(me);b.free();return me
def box(x,y,z): return bm(lambda b:(bmesh.ops.create_cube(b,size=1),bmesh.ops.scale(b,vec=(x,y,z),verts=b.verts)))
def cyl(r,h,n=64,r2=None): return bm(lambda b:bmesh.ops.create_cone(b,cap_ends=True,segments=n,radius1=r,radius2=r if r2 is None else r2,depth=h))
def sph(r,s=5): return bm(lambda b:bmesh.ops.create_icosphere(b,subdivisions=s,radius=r))
def plane(x,y,n=1): return bm(lambda b:(bmesh.ops.create_grid(b,x_segments=n,y_segments=n,size=.5),bmesh.ops.scale(b,vec=(x,y,1),verts=b.verts)))
def lathe(p,n=96,cap=False):
    v=[(r*cos(2*pi*i/n),r*sin(2*pi*i/n),z) for r,z in p for i in range(n)];f=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(p)-1) for i in range(n)]
    me=mesh(v,f);b=bmesh.new();b.from_mesh(me);bmesh.ops.remove_doubles(b,verts=b.verts,dist=1e-5);bmesh.ops.recalc_face_normals(b,faces=b.faces);b.to_mesh(me);b.free();return me
def torus(R,r,n=96,k=20): return lathe([(R+r*cos(2*pi*j/k),r*sin(2*pi*j/k)) for j in range(k+1)],n)
def tube(pts,r,cyc=False):
    c=bpy.data.curves.new('c','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=4;s=c.splines.new('POLY');s.points.add(len(pts)-1);s.use_cyclic_u=cyc
    for p,q in zip(s.points,pts):p.co=(*q,1)
    s.use_smooth=True;o=bpy.data.objects.new('c',c);me=bpy.data.meshes.new_from_object(o);bpy.data.objects.remove(o);return me
def area(loc,to,size,e,col='#ffffff',sy=None):
    l=bpy.data.lights.new('l','AREA');l.energy=e;l.color=lin(col)[:3];l.size=size
    if sy:l.shape='RECTANGLE';l.size_y=sy
    o=bpy.data.objects.new('l',l);sc.collection.objects.link(o);o.location=loc;o.rotation_euler=(V(to)-V(loc)).to_track_quat('-Z','Y').to_euler();o.visible_camera=False;return o
def spot(loc,to,e,col='#ffffff',a=.5,r=.1):
    l=bpy.data.lights.new('l','SPOT');l.energy=e;l.color=lin(col)[:3];l.spot_size=a;l.spot_blend=.4;l.shadow_soft_size=r;o=bpy.data.objects.new('l',l);sc.collection.objects.link(o);o.location=loc;o.rotation_euler=(V(to)-V(loc)).to_track_quat('-Z','Y').to_euler();return o
def point(loc,e,col,r=.05):
    l=bpy.data.lights.new('l','POINT');l.energy=e;l.color=lin(col)[:3];l.shadow_soft_size=r;o=bpy.data.objects.new('l',l);sc.collection.objects.link(o);o.location=loc;o.visible_camera=False
def cam(loc,to,lens=50,f=None,fs=2.8):
    c=bpy.data.cameras.new('c');c.lens=lens;o=bpy.data.objects.new('c',c);sc.collection.objects.link(o);o.location=loc;o.rotation_euler=(V(to)-V(loc)).to_track_quat('-Z','Y').to_euler();sc.camera=o;c.clip_start=.001
    if f is not None:c.dof.use_dof=True;c.dof.focus_distance=(V(f)-V(loc)).length;c.dof.aperture_fstop=fs;c.dof.aperture_blades=0
def pic(name,w,h,fn):
    from PIL import Image,ImageDraw
    i=Image.new('RGB',(w,h),'#fff');fn(ImageDraw.Draw(i),i);p=f'/home/claude/r/{name}.png';i.save(p);return p
def grass(nx,ny,t=1.0,h=.05,x0=0,y0=0,cols=('#2f6b1d','#3f8426'),dens=5200):
    ms=[mat(c,0,.45,Subsurface_Weight=.0,Specular_IOR_Level=.35) for c in cols];tiles=[]
    for k in range(3):
        v=[];f=[]
        for i in range(dens):
            x,y=rn(-t/2,t/2),rn(-t/2,t/2);a=rn(0,2*pi);w=rn(.0016,.003);H=h*rn(.55,1.15);l=rn(.1,.75)*H;b=rn(0,2*pi);dx,dy=cos(a)*w,sin(a)*w;n=len(v)
            v+=[(x-dx,y-dy,0),(x+dx,y+dy,0),(x-dx*.8+cos(b)*l*.3,y-dy*.8+sin(b)*l*.3,H*.55),(x+dx*.8+cos(b)*l*.3,y+dy*.8+sin(b)*l*.3,H*.55),(x+cos(b)*l,y+sin(b)*l,H)];f+=[(n,n+1,n+3,n+2),(n+2,n+3,n+4)]
        me=mesh(v,f);[me.materials.append(m) for m in ms];me.polygons.foreach_set('material_index',[(i//2)%2 for i in range(len(f))]);tiles.append(me)
    for i in range(nx):
        for j in range(ny): obj(random.choice(tiles),None,(x0+(i-nx/2+.5)*t,y0+j*t,0),(0,0,random.randrange(4)*pi/2),smooth=False)
S={}
def scene(f): S[f.__name__]=f;return f

@scene
def diya():
    reset('#0a0612',.35);wet=mat('#1b1512',0,.22,bump=.5,bs=9,rv=.16,cv=('#0b0807',4));obj(plane(30,30),wet)
    clay=mat('#a8491f',0,.72,bump=.35,bs=60,cv=('#6f2a10',5));oil=mat('#c98a20',0,.03,Transmission_Weight=.55,IOR=1.47);wick=mat('#1a0f08',0,.9);fl=bpy.data.materials.new('f');fl.use_nodes=True;t=fl.node_tree;t.nodes.clear();o=t.nodes.new('ShaderNodeOutputMaterial');e=t.nodes.new('ShaderNodeEmission');g=t.nodes.new('ShaderNodeTexCoord');s=t.nodes.new('ShaderNodeSeparateXYZ');q=t.nodes.new('ShaderNodeValToRGB');t.links.new(g.outputs['Generated'],s.inputs[0]);t.links.new(s.outputs[2],q.inputs[0]);t.links.new(q.outputs[0],e.inputs[0]);e.inputs[1].default_value=9;t.links.new(e.outputs[0],o.inputs[0])
    cr=q.color_ramp;cr.elements[0].color=lin('#ff5a08');cr.elements[1].color=lin('#ff8a1c');k=cr.elements.new(.4);k.color=lin('#ffd27a')
    bowl=lathe([(0,.0),(.3,0),(.34,.02),(.52,.14),(.62,.27),(.64,.31),(.61,.325),(.57,.30),(.47,.18),(.3,.1),(0,.08)],96)
    for v in bowl.vertices:
        a=math.atan2(v.co.y,v.co.x);r=math.hypot(v.co.x,v.co.y);w=math.exp(-(a/.33)**2)*max(0,(r-.3)/.34);v.co.x+=w*.26;v.co.z+=w*.05;v.co+=V((noise.noise(v.co*4),noise.noise(v.co*4+V((9,0,0))),0))*.008
    ol=lathe([(0,.2),(.5,.2)],64);fp=[(0,0),(.028,.01),(.058,.05),(.07,.1),(.062,.16),(.04,.24),(.018,.33),(0,.40)];fm=lathe(fp,32)
    for v in fm.vertices:v.co.x+=.03*sin(v.co.z*9)
    pm=[mat(c,0,.6,Subsurface_Weight=.25,Subsurface_Scale=.02) for c in('#ff9a08','#ff6a00')];v=[];f=[]
    for L in range(9):
        for i in range(10+L*2):
            a=i/(10+L*2)*2*pi+L*.4+rn(-.1,.1);el=1.45-L*.17+rn(-.06,.06);R=.12+L*.012;d=V((cos(a)*cos(el),sin(a)*cos(el),sin(el)));sd=V((-sin(a),cos(a),0));up=d.cross(sd);n=len(v);w=.034
            for u,ww,b in((0,.4,0),(.5,1,.012),(1,.85,-.012)): c=d*(R*(.45+.55*u))+V((0,0,.05));v+=[c-sd*w*ww+up*b,c+up*(b+.012*sin(i*3)),c+sd*w*ww+up*b]
            f+=[(n,n+1,n+4,n+3),(n+1,n+2,n+5,n+4),(n+3,n+4,n+7,n+6),(n+4,n+5,n+8,n+7)]
    fw=[mesh(v,f),mesh(v,f)];fw[0].materials.append(pm[0]);fw[1].materials.append(pm[1])
    P=[(.75,.2),(-.75,.95),(1.9,1.35),(.4,2.1),(-2,2.3),(2.9,.2)]+[(rn(-7,7.5),rn(3,14)) for _ in range(46)]
    Q=[]
    for x,y in P:
        if any(math.hypot(x-a,y-b)<1.32 for a,b in Q):continue
        Q.append((x,y));r=-pi/2+rn(-.7,.7);c=obj(bowl,clay,(x,y,0),(0,0,r));obj(ol,oil,(0,0,0),par=c);obj(tube([(.2,0,.2),(.5,0,.27),(.74,0,.33),(.79,0,.38)],.022),wick,par=c);obj(fm,fl,(.79,0,.36),(0,0,-r),rn(.9,1.2),par=c)
        if y<6:point((x+cos(r)*.79,y+sin(r)*.79,.66),46,'#ff9238',.07)
    for i in range(40):
        x,y=rn(-4,5),rn(-1.0,5)
        if any(math.hypot(x-a,y-b)<.86 for a,b in Q):continue
        obj(random.choice(fw),None,(x,y,-.01),(rn(-.4,.4),rn(-.4,.4),rn(0,6)),rn(.95,1.4))
    area((-5,-3,6),(0,2,0),5,420,'#7f86ff');area((3,-5,5),(.5,0,0),3,160,'#ffb070');cam((-.25,-4.5,2.5),(.25,.95,.28),46,(.75,-.3,.4),.42)

@scene
def aurm():
    reset('#26303f',.55);st=mat('#c9cdd4',1,.25,rv=.05);dk=mat('#3a3e45',1,.36,rv=.1);br=mat('#c79a45',1,.2,rv=.06);wl=mat('#3b4049',.6,.45,bump=.04,bs=60,rv=.08);obj(plane(40,40),mat('#17181b',.1,.12,rv=.07,cv=('#0c0d0f',2)),(0,0,-2.55))
    w=obj(box(16,.9,9),wl,(0,.45,1.2),bev=.02);c=obj(cyl(2.25,3,160),None,(0.7,.4,0),(pi/2,0,0));b=w.modifiers.new('x','BOOLEAN');b.object=c;b.operation='DIFFERENCE';b.solver='EXACT';c.hide_render=True;w.modifiers.move(2,0)
    for i in range(-3,5):
        for z in(-2.1,2.9):obj(sph(.07,3),dk,(i*2+.0,-.0,z))
    obj(lathe([(2.22,-.5),(2.22,.35),(2.36,.45),(2.62,.45),(2.72,.36),(2.72,.0),(2.72,-.5)],200),st,(.7,.0,0),(pi/2,0,0))
    for i in range(28):a=i/28*2*pi;obj(cyl(.055,.08,24),dk,(.7+2.52*cos(a),-.47,2.52*sin(a)),(pi/2,0,0),bev=.012)
    # vault interior
    dm=mat('#a57c33',1,.3,rv=.09,bump=.03);bx=box(.62,.06,.34);kn=cyl(.035,.05,20)
    def unit(M):
        o=obj(bx,dm,bev=.014,smooth=True);o.matrix_world=M
        k=obj(kn,st);k.matrix_world=M@Matrix.Translation((.2,-.05,0))@Matrix.Rotation(pi/2,4,'X')
    for r in range(15):
        z=-2.35+r*.37
        for i in range(12):unit(Matrix.Translation((-3.3+i*.66+.7-.2,6,z)))
        for i in range(8):
            for sx in(-1,1):unit(Matrix.Translation((.7+sx*2.75,1.3+i*.66,z))@Matrix.Rotation(-sx*pi/2,4,'Z'))
    obj(box(6,6,.1),wl,(.7,3.5,3.2));
    for y in(2,3.6,5.2):obj(box(3.2,.12,.05),em('#ffd9a0',24),(.7,y,3.1))
    area((.7,3.5,3),(.7,3.5,-2),3,240,'#ffc987')
    # door swung open to the left
    e=bpy.data.objects.new('e',None);sc.collection.objects.link(e);e.location=(-1.95,-.55,0);e.rotation_euler=(0,0,-2.25)
    X=2.45;rx=(pi/2,0,0)
    obj(lathe([(0,0),(2.42,0),(2.5,.06),(2.5,.42),(2.4,.5),(2.2,.52),(2.16,.6),(2.16,.92),(2.08,1.0),(1.8,1.0),(1.74,.93),(1.7,.86),(0,.86)],200),st,(X,0,0),(-pi/2,0,0),par=e)
    for i in range(20):a=i/20*2*pi;obj(cyl(.105,.62,40),br if i%2 else st,(X+2.12*cos(a),.76,2.12*sin(a)),(Matrix.Rotation(-a,3,'Y').to_quaternion()@Euler((0,pi/2,0)).to_quaternion()).to_euler(),par=e,bev=.018)
    for i in range(10):a=(i+.5)/10*2*pi;d=1.05;obj(box(1.25,.1,.12),dk,(X+d*cos(a),.93,d*sin(a)),(0,-a,0),par=e,bev=.02)
    obj(cyl(.52,.24,120),br,(X,.98,0),rx,par=e,bev=.03);obj(cyl(.3,.4,100),st,(X,1.06,0),rx,par=e,bev=.03);obj(torus(1.52,.045,160),br,(X,.9,0),rx,par=e)
    for i in range(16):a=i/16*2*pi;obj(cyl(.05,.09,20),dk,(X+1.52*cos(a),.95,1.52*sin(a)),rx,par=e,bev=.01)
    for z in(-1.2,1.2):obj(cyl(.2,.8,60),st,(-2.02,-.62,z),bev=.03);obj(box(.5,.3,.5),dk,(-1.85,-.45,z),bev=.05)
    area((-3,-9,6),(-1,-1,0),7,1500,'#e6ecff');area((8,-6,2),(1,0,0),1.2,900,'#9dbcff',8);area((3.2,-4.5,.5),(-2,-1.5,0),1,420,'#ffd0a0',6);area((-8,-6,0),(-2,-2,0),1.2,700,'#ffffff',8);cam((.55,-10.6,.5),(-.55,0,.05),40,(-1.6,-1.8,0),1.0)

def ball(cells,cols,r=1,sd=7,depth=.028,wd=.05):
    me=sph(1,sd);at=me.attributes.new('Col','FLOAT_COLOR','POINT')
    for v in me.vertices:
        d=v.co.normalized();q=sorted(((d.dot(n)/k,c) for n,k,c in cells),key=lambda x:-x[0])[:2];s=q[0][0]-q[1][0];g=math.exp(-(s/wd)**2);v.co=d*r*(1-depth*g+.012*min(1,s*3));c=lin(cols[q[0][1]]);kk=1-.75*math.exp(-(s/(wd*.35))**2);at.data[v.index].color=(c[0]*kk,c[1]*kk,c[2]*kk,1)
    return me
def colmat(r,bump,bs,**k):
    M=mat('#fff',0,r,bump=bump,bs=bs,**k);t=M.node_tree;p=next(n for n in t.nodes if n.type=='BSDF_PRINCIPLED');a=t.nodes.new('ShaderNodeAttribute');a.attribute_name='Col';t.links.new(a.outputs['Color'],p.inputs['Base Color']);return M
@scene
def nivia():
    reset('#060d1c',.6);g=(1+5**.5)/2;ico=[V(p).normalized() for a in(-1,1) for b in(-g,g) for p in((0,a,b),(a,b,0),(b,0,a))];hx=[]
    for i in range(12):
        for j in range(i):
            for k in range(j):
                if all(abs(ico[x].dot(ico[y])-.4472)<.01 for x,y in((i,j),(j,k),(i,k))):hx.append((ico[i]+ico[j]+ico[k]).normalized())
    cells=[(n,1.0246,1) for n in ico]+[(n,1.0,0) for n in hx]
    R=.22;o=obj(ball(cells,['#f4f3ee','#0b3fae'],R),colmat(.34,.12,900,Coat_Weight=.35,Coat_Roughness=.2),(.16,0,R*.965),(.5,.3,.9))
    obj(plane(60,60),mat('#13260b',0,.95,bump=.6,bs=30));grass(16,16,.5,.042,0,-1.35)
    ch=mat('#f2f2ec',0,.9);ln=[]
    v=[];f=[]
    for i in range(30000):
        x,y=rn(-4,4),.62+rn(-.05,.05)+0;a=rn(0,6.28);n=len(v);w=.0028;h=.040*rn(.6,1.1);v+=[(x-cos(a)*w,y-sin(a)*w,0),(x+cos(a)*w,y+sin(a)*w,0),(x+rn(-.02,.02),y+rn(-.02,.02),h)];f.append((n,n+1,n+2))
    obj(mesh(v,f),ch,smooth=False)
    # goal
    wh=mat('#f5f5f5',0,.3)
    for x in(-2.4,4.6):obj(cyl(.06,2.44,40),wh,(x,9,1.22))
    obj(cyl(.06,7.1,40),wh,(1.1,9,2.44),(0,pi/2,0))
    nt=mat('#cfd6e2',0,.7)
    for i in range(36):x=-2.4+i*.2;obj(tube([(x,9,2.44),(x,10.2,1.9),(x,10.9,0)],.006),nt)
    for i in range(13):z=i*.2;obj(tube([(-2.4,10.9-z*.35,z),(4.6,10.9-z*.35,z)],.006),nt)
    fl=em('#eaf2ff',60);dk=mat('#0a0f1a',.3,.6)
    for x,y,z in((-9,30,9),(-1.5,34,10),(8,32,9.6),(16,28,8.6)):
        for i in range(5):
            for j in range(3):obj(sph(.26,3),fl,(x+i*.75,y,z+j*.75))
    obj(box(80,8,5),dk,(0,34,1.4))
    LM=[];sm=[]
    for c in('#ffd9a8','#ffffff','#9cc4ff','#ff9a6a'):q=sph(.05,1);q.materials.append(em(c,rn(6,14)));sm.append(q)
    for i in range(420):obj(random.choice(sm),None,(rn(-24,26),29.9,rn(.6,3.9)))
    area((-3,2.5,3.2),(0.1,0,.2),1.4,300,'#eef4ff');area((3.6,2.2,2.8),(.1,0,.2),1.0,260,'#dfe9ff');area((-1.4,-3,2),(.1,0,.15),2,60,'#ffeeda')
    cam((-.18,-1.42,.2),(.03,0,.235),44,(.12,-R,.24),1.5)
CR=[]
@scene
def one8():
    reset('#1a120c',.5);R=.036*6;me=sph(1,7);at=me.attributes.new('Col','FLOAT_COLOR','POINT')
    for v in me.vertices:
        d=v.co.normalized();z=d.z;b=math.exp(-(z/.085)**4);s=math.exp(-((abs(d.y))/.008)**2)*(abs(z)>.1);v.co=d*R*(1+.018*b-.006*s);c=lin('#b0101a');k=1-.5*s-.35*math.exp(-((abs(z)-.1)/.012)**2);n=.8+.4*noise.noise(d*3);at.data[v.index].color=(c[0]*k*n,c[1]*k*n,c[2]*k*n,1)
    e=bpy.data.objects.new('e',None);sc.collection.objects.link(e);e.location=(.14,0,R*.99);e.rotation_euler=(.95,.35,.5);obj(me,colmat(.26,.25,260,Coat_Weight=.6,Coat_Roughness=.12),par=e)
    st=mat('#efe6d2',0,.8);sm=bm(lambda b:(bmesh.ops.create_icosphere(b,subdivisions=2,radius=1),bmesh.ops.scale(b,vec=(.0042,.0021,.0021),verts=b.verts)))
    for r in(-.075,-.045,-.016,.016,.045,.075):
        for i in range(84):a=i/84*2*pi;h=R*1.019;obj(sm,st,(cos(a)*h*cos(r),sin(a)*h*cos(r),h*sin(r)),(0,0,a+pi/2+(.5 if r>0 else -.5)),1.25,par=e)
    gd=plane(16,16,420)
    for v in gd.vertices:v.co.z=.012*noise.noise(v.co*2)+.007*noise.noise(v.co*11)+.003*noise.noise(v.co*34)-(.02 if noise.noise(v.co*5+V((3,3,0)))>.985 else 0)
    obj(gd,mat('#a57a4b',0,.95,bump=.9,bs=70,cv=('#76512c',7)))
    peb=mat('#8a6238',0,.95)
    for i in range(900):obj(sph(1,1),peb,(rn(-2.5,3),rn(-1.3,3),.004),(rn(0,3),rn(0,3),0),rn(.0025,.009),smooth=False)
    wd=mat('#d7a868',0,.42,bump=.08,bs=20,cv=('#b98242',2),Coat_Weight=.25)
    for i in(-1,0,1):obj(cyl(.075,2.9,48),wd,(-.75+i*.42,3.4,1.45));
    for s in(-1,1):obj(cyl(.04,.42,24),wd,(-.75+s*.21,3.4,2.93),(0,pi/2,0),bev=.02)
    bt=box(.62,.2,3.3);b=obj(bt,wd,(1.25,1.25,.62),(.0,1.18,.22),bev=.06)
    obj(box(40,.1,9),mat('#2a3b22',0,1,cv=('#141f10',.6)),(0,16,3));area((-3.5,1.8,1.6),(0,0,.2),.7,150,'#ffd2a0');area((2.4,-3,2.4),(0,0,.2),1.6,170,'#fff4ea');area((0,9,5),(0,5,0),5,500,'#ffb673')
    cam((-.1,-1.5,.33),(.02,0,.235),46,(.1,-.2,.24),1.8)

@scene
def badminton():
    reset('#04140f',.5);cr=mat('#0c5a46',0,.3,bump=.1,bs=160,rv=.06);obj(plane(30,30),cr);wl=mat('#eef2ee',0,.4);obj(plane(30,.16),wl,(0,1.3,.002));obj(plane(.16,30),wl,(-1.9,0,.002))
    ck=mat('#f3efe6',0,.38,bump=.12,bs=120);fe=mat('#fbfaf5',0,.6,Subsurface_Weight=.15,Subsurface_Scale=.02);ql=mat('#efe7d2',0,.35);rb=mat('#0a6e3c',0,.4);th=mat('#ffffff',0,.5)
    e=bpy.data.objects.new('e',None);sc.collection.objects.link(e);e.location=(-.32,-.12,.168);e.rotation_euler=(0,pi/2-.29,.42)
    obj(lathe([(0,-.19),(.06,-.183),(.115,-.155),(.152,-.105),(.165,-.04),(.165,.045),(.155,.055),(0,.055)],80),ck,par=e);obj(lathe([(.1655,.0),(.168,.004),(.168,.034),(.1655,.038)],80),rb,par=e)
    N=16;f=[];v=[];L=20;W=8
    for i in range(L+1):
        u=i/L;z=.42+.52*u;w=.105*(sin(pi*min(1,u*.62+.16)))**.8*(1 if u<.86 else max(.05,(1-((u-.86)/.14)**2)**.5))
        for j in range(W+1):s=j/W*2-1;v.append((.0+.018*(1-s*s)+.004*sin(u*70+s*9)*abs(s),s*w,z+.03*abs(s)*u))
    for i in range(L):
        for j in range(W):a=i*(W+1)+j;f.append((a,a+1,a+W+2,a+W+1))
    fm=mesh(v,f)
    for k in range(N):
        a=k/N*2*pi;h=bpy.data.objects.new('h',None);sc.collection.objects.link(h);h.parent=e;h.rotation_euler=(0,0,a);b=obj(fm,fe,(.118,0,.0),(0,.26,.13),par=h);obj(tube([(0,0,.03),(.0,0,.45),(.012,0,.92)],.0075),ql,(.118,0,0),(0,.26,.13),par=h)
    for z,r in((.26,.187),(.38,.221)):obj(torus(r,.006,90,8),th,(0,0,z),par=e)
    q=bpy.data.objects.new('q',None);sc.collection.objects.link(q);q.location=(1.0,1.25,.62);q.rotation_euler=(1.12,.12,-.5)
    fr=mat('#d6263a',.3,.18,Coat_Weight=1);A,B=.92,1.16;obj(tube([(A*cos(t/120*2*pi),B*sin(t/120*2*pi),0) for t in range(120)],.045,True),fr,par=q);s=mat('#f6f6ee',0,.3)
    for i in range(-10,11):x=i*.084;y=B*(1-(x/A)**2)**.5;obj(tube([(x,-y,.0),(x,y,.0)],.0055),s,par=q)
    for i in range(-13,14):y=i*.084;x=A*(1-(y/B)**2)**.5;obj(tube([(-x,y,.004),(x,y,.004)],.0055),s,par=q)
    obj(cyl(.035,2.2,40),fr,(0,-B-1.1,0),(pi/2,0,0),par=q);obj(cyl(.075,1.3,40),mat('#121212',0,.7,bump=.5,bs=50),(0,-B-2.7,0),(pi/2,0,0),par=q)
    for x in(-7,-2,3,8):obj(box(2.6,.2,.3),em('#fff3dc',22),(x,15,6.2))
    area((-3,-2,4),(0,0,.2),1.4,330,'#fff1dc');area((4,2.5,3),(0,.3,.3),1.2,260,'#bfe6ff');cam((-.25,-2.75,.92),(.1,.1,.34),50,(-.2,-.25,.3),1.4)

@scene
def taaswiq():
    reset('#05030a',.3);bk=mat('#0b0a10',.2,.35);obj(plane(60,60),mat('#120f18',.2,.22,rv=.08));obj(box(17,7,1.1),mat('#0d0b12',.3,.18),(0,13,.55),bev=.03)
    p=pic('led',1600,700,lambda d,i:[d.rectangle([x,0,x+4,700],fill=(int(150+90*sin(x/260)),int(12+30*(x/1600)),int(50+110*x/1600))) for x in range(0,1600,4)]+[d.ellipse([800-r*1.5,350-r,800+r*1.5,350+r],outline=(255,190,70),width=9) for r in range(60,900,70)])
    v=mesh([(-6.2,0,-2.6),(6.2,0,-2.6),(6.2,0,2.6),(-6.2,0,2.6)],[(0,1,2,3)]);u=v.uv_layers.new();[setattr(u.data[i],'uv',c) for i,c in enumerate(((0,0),(1,0),(1,1),(0,1)))];obj(v,imgmat(p,.5,2.6),(0,16.2,4.2));area((0,15.5,4),(0,4,1.5),10,1400,'#ff5a80',4);obj(box(12.9,.2,5.7),bk,(0,16.4,4.2))
    tr=mat('#777b84',1,.35)
    for y,z in((10.4,8),):
        for a,b in((0,0),(.35,0),(0,.35),(.35,.35)):obj(cyl(.035,18,12),tr,(0,y+a,z+b),(0,pi/2,0))
        for i in range(46):x=-9+i*.4;obj(tube([(x,y,z),(x+.2,y,z+.35),(x+.4,y,z)],.018),tr);obj(tube([(x,y+.35,z),(x+.2,y,z),(x+.4,y+.35,z)],.018),tr)
    C=['#ffb648','#ff3d6e','#ffd9a0','#ff3d6e','#ffb648','#ff6a3d','#ffb648','#ff3d6e']
    for i in range(8):
        x=-7+i*2;t=(x*.35+(1 if i%2 else -1)*1.2,12.4,1.1);obj(cyl(.17,.42,32),bk,(x,10.5,7.72),(V(t)-V((x,10.5,7.72))).to_track_quat('Z','Y').to_euler());spot((x,10.45,7.5),t,90000,C[i],.26,.08)
    for x in(-6.6,6.6):
        for k in range(5):obj(box(1.5,1.0,.62),bk,(x*1.05,10.6-k*.05,6.6-k*.64),(-.06*k,0,0),bev=.04)
    s1=mat('#4a0c1c',0,.8,bump=.3,bs=90,Sheen_Weight=.5);bkm=box(.86,.2,.95);se=box(.86,.72,.2);ar=box(.1,.7,.5)
    for r in range(7):
        for i in range(-9,10):
            if abs(i)<1:continue
            x=i*1.05+(.0 if i>0 else 0);y=r*1.45-2.2;o=obj(bkm,s1,(x,y,.95),(-.14,0,0),bev=.09);obj(se,s1,(x,y+.45,.5),bev=.08);obj(ar,bk,(x+.52,y+.3,.6),bev=.04)
    CF=[]
    for c in('#ffb21a','#ff3d6e','#ffffff','#35c4ff'):q=plane(.07,.12);q.materials.append(mat(c,.2,.4));CF.append(q)
    for i in range(420):obj(CF[i%4],None,(rn(-7,7),rn(1,13),rn(1.4,7.5)),(rn(0,6),rn(0,6),rn(0,6)))
    fg=bpy.data.materials.new('v');fg.use_nodes=True;t=fg.node_tree;t.nodes.clear();o=t.nodes.new('ShaderNodeOutputMaterial');q=t.nodes.new('ShaderNodeVolumeScatter');q.inputs['Density'].default_value=.017;q.inputs['Anisotropy'].default_value=.35;t.links.new(q.outputs[0],o.inputs['Volume']);obj(box(24,22,10),fg,(0,7,5))
    area((0,-4,7),(0,4,0),7,1500,'#6f7dff');cam((-.6,-5.6,2.75),(.3,10,3.35),30)
CF=[]
@scene
def rolevia():
    reset('#0a0710',.35);wd=mat('#6a3d22',0,.34,bump=.08,bs=14,cv=('#1d0f08',2),rv=.08,Coat_Weight=.3);obj(box(9,4,.12),wd,(0,.4,-.06),bev=.02)
    nk=mat('#cfd2d6',1,.22,rv=.05,bump=.02,bs=200);bk=mat('#101013',.4,.4,bump=.05,bs=200);gd=mat('#d5a248',1,.22)
    m=bpy.data.objects.new('m',None);sc.collection.objects.link(m);m.location=(.42,.1,1.12);m.rotation_euler=(.12,-.16,0)
    obj(lathe([(0,-.62),(.17,-.62),(.215,-.58),(.225,-.5),(.225,.1),(.235,.12),(.235,.17),(.21,.18),(0,.18)],120),nk,par=m);obj(lathe([(.2275,-.06),(.23,-.05),(.23,.02),(.2275,.03)],120),gd,par=m)
    pf=[(.212,.18),(.216,.3),(.214,.42),(.2,.5),(.165,.565),(.11,.605),(.05,.622),(.004,.625)];P=[];[P.extend([(a[0]+(b[0]-a[0])*k/4,a[1]+(b[1]-a[1])*k/4) for k in range(4)]) for a,b in zip(pf,pf[1:])];g=lathe(P,60);o=obj(g,nk,par=m,smooth=False);w=o.modifiers.new('w','WIREFRAME');w.thickness=.0075;w.use_even_offset=False;w.use_replace=True
    obj(lathe([(0,.18),(.12,.18),(.12,.48),(.1,.52),(0,.53)],60),mat('#2a2014',.6,.5),par=m)
    for z in(-.42,-.1):obj(torus(.36,.018,120,14),bk,(0,0,z),par=m)
    for i in range(8):a=i/8*2*pi+.2;obj(tube([(.36*cos(a),.36*sin(a),-.42),(.24*cos(a+.35),.24*sin(a+.35),-.26),(.36*cos(a+.7),.36*sin(a+.7),-.1)],.0085),bk,par=m)
    obj(tube([(.36,0,-.42),(.5,0,-.6),(.52,0,-1.15)],.026),bk,par=m);obj(cyl(.42,.05,120),bk,(.98,.1,.025),bev=.015)
    pw=mat('#0c0c0e',0,.8);pp=obj(cyl(.42,.008,120),mat('#0a0a0c',0,.9,Alpha=.55),(-.02,-.36,1.55),(pi/2-.15,0,.25));obj(torus(.42,.016,120,12),bk,(-.02,-.36,1.55),(pi/2-.15,0,.25));pp.hide_render=True;bpy.data.objects[-1].hide_render=True
    def ph(d,i):
        d.rectangle([0,0,600,1240],fill='#07060d');h=[40,90,170,260,150,330,420,240,360,190,280,120,200,80,50]
        for k,a in enumerate(h):d.rounded_rectangle([66+k*32,560-a/2,84+k*32,560+a/2],9,fill='#ffb21a' if k<9 else '#5b4a28')
        d.rounded_rectangle([60,150,430,186],18,fill='#f4f0e8');d.rounded_rectangle([60,212,300,236],12,fill='#777');d.ellipse([240,960,360,1080],fill='#ff3d5e')
    v=mesh([(-.33,0,-.68),(.33,0,-.68),(.33,0,.68),(-.33,0,.68)],[(0,1,2,3)]);u=v.uv_layers.new();[setattr(u.data[i],'uv',c) for i,c in enumerate(((0,0),(1,0),(1,1),(0,1)))];q=bpy.data.objects.new('q',None);sc.collection.objects.link(q);q.location=(-.78,.55,.72);q.rotation_euler=(-.22,0,.28);obj(box(.72,.05,1.44),bk,bev=.02,par=q);obj(v,imgmat(pic('phone',600,1240,ph),.1,1.5),(0,-.027,0),par=q)
    obj(box(.5,.35,.06),nk,(-.72,.72,.03),bev=.02)
    for i in range(26):obj(sph(.055,2),em(random.choice(['#ffb35a','#ff8a4a','#ffd9a0','#ff5a7a']),rn(8,22)),(rn(-4,4.5),rn(5,8),rn(.4,3.6)))
    obj(box(16,.1,9),mat('#1c1018',0,.9),(0,9,3));area((-2.8,-2.2,2.6),(.4,.1,1.2),1.6,240,'#fff0dc');area((3,.4,1.8),(.4,.1,1.2),.6,190,'#ff9a5a',3);area((-1.0,2.6,2.4),(.4,.1,1.2),.8,240,'#8f98ff');area((0,-3,4.5),(0,.4,0),2,120,'#ffd9b0');cam((-.3,-3.3,1.42),(.02,.1,1.06),50,(.42,-.13,1.4),.42)

@scene
def dropship():
    reset('#10151c',.55);cb=[mat(c,0,.82,bump=.25,bs=70,cv=(d,3)) for c,d in(('#b98a58','#a3753f'),('#c29766','#ab7e4c'),('#a97a49','#94673a'))];tp=mat('#d9b27a',0,.16,Coat_Weight=.6);sl=mat('#a7adb5',1,.28,rv=.08);fr=mat('#1f4f9c',.3,.4)
    def lab(d,i):
        d.rectangle([0,0,600,420],fill='#fbfaf6');d.rectangle([14,14,586,406],outline='#111',width=5);random.seed(3);x=40
        while x<360:
            w=random.choice([4,7,11]);d.rectangle([x,240,x+w,370],fill='#111');x+=w+random.choice([5,8,12])
        [d.rectangle([40,50+k*36,40+[330,260,300,190][k],64+k*36],fill='#333') for k in range(4)];d.rectangle([420,40,560,180],fill='#111');d.rectangle([442,62,538,158],fill='#fbfaf6');d.rectangle([466,86,514,134],fill='#111');d.rectangle([400,240,560,370],outline='#111',width=5);random.seed(7)
    lm=imgmat(pic('label',600,420,lab),.5)
    def bx(x,y,z,a,b,c,r,k,l=1):
        e=bpy.data.objects.new('e',None);sc.collection.objects.link(e);e.location=(x,y,z+c/2);e.rotation_euler=(0,0,r);obj(box(a,b,c),cb[k],par=e,bev=.012);obj(box(.13,b+.006,.004),tp,(0,0,c/2+.001),par=e);obj(box(.13,.004,c*.34),tp,(0,-b/2-.002,c*.33),par=e);obj(box(.004,b+.002,.0025),mat('#4a321c',0,1),(.0,0,c/2+.0),par=e)
        if l:
            w,h=.42,.294;v=mesh([(-w/2,0,-h/2),(w/2,0,-h/2),(w/2,0,h/2),(-w/2,0,h/2)],[(0,1,2,3)]);u=v.uv_layers.new();[setattr(u.data[i],'uv',q) for i,q in enumerate(((0,0),(1,0),(1,1),(0,1)))];obj(v,lm,(a*.5-.3,-b/2-.004,-c*.12),(0,.02,0),par=e)
    rl=cyl(.07,2.5,40);[obj(rl,sl,(-9+i*.19,0,.93),(pi/2,0,0)) for i in range(110)]
    for y in(-1.32,1.32):obj(box(24,.09,.26),fr,(0,y,.93),bev=.02)
    for x in range(-8,10,3):
        for y in(-1.3,1.3):obj(box(.1,.1,.9),fr,(x,y,.4))
    bx(.55,-.1,1.0,1.25,1.0,.78,.12,0);bx(.45,.0,1.78,.86,.74,.52,-.16,1);bx(.55,.05,2.3,.5,.46,.3,.3,2,0);bx(-1.35,.15,1.0,1.0,.9,.62,-.1,2);bx(2.35,.1,1.0,1.1,1.0,1.0,.04,1);bx(-3.2,.1,1.0,1.1,.9,.85,.1,0);bx(4.3,0,1.0,1.2,1,.7,-.1,0)
    obj(plane(60,60),mat('#4c5057',0,.35,rv=.12,cv=('#3b3e44',1)));ra=mat('#d9541e',.2,.4)
    for x in range(-10,13,4):
        for z in range(0,8):
            pass
        obj(box(.14,.14,8),fr,(x,8,4))
        for z in(1.6,3.6,5.6):
            obj(box(4,.9,.14),ra,(x+2,8,z))
            for k in range(3):obj(box(1.0,.9,rn(.7,1.3)),cb[k],(x+.8+k*1.2,8,z+.65),bev=.02)
    for x in(-6,0,6):obj(box(.3,8,.1),em('#f3f7ff',18),(x,5,7.4))
    area((-3,-4,5),(.4,0,1.6),2,420,'#fff2df');area((5,-1,4),(.6,0,1.6),1.4,260,'#cfe0ff');cam((-1.15,-4.9,2.35),(.22,0,1.72),46,(.5,-.55,1.8),.9)

@scene
def nakhra():
    reset('#e8b9b0',.45);bg='#e9a79c';cy=[];n=40
    for i in range(n+1):
        t=i/n
        if t<.5:cy.append((6-t*2*9,0))
        else:a=(t-.5)*2*pi/2;cy.append((-3-1.6*sin(a),1.6-1.6*cos(a)))
    cy.append((-4.6,9));v=[(x,-a,z) for a,z in cy for x in(-14,14)];obj(mesh(v,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(cy)-1)]),mat(bg,0,.75))
    sto=mat('#f3ddd3',0,.55,bump=.12,bs=50,cv=('#e7c6ba',3));obj(cyl(1.25,.36,160),sto,(.55,.3,.18),bev=.03);obj(cyl(.72,.7,160),sto,(1.75,1.35,.35),bev=.03)
    gl=mat('#f6b7a6',0,.05,Transmission_Weight=1,IOR=1.45);lq=mat('#f08f7a',0,.02,Transmission_Weight=.85,IOR=1.36);au=mat('#e0b068',1,.16);rb=mat('#fff6f0',0,.35);cr=mat('#fffaf5',0,.42,Subsurface_Weight=.3,Subsurface_Scale=.05)
    def bot(x,y,z,s):
        e=bpy.data.objects.new('e',None);sc.collection.objects.link(e);e.location=(x,y,z);e.scale=(s,)*3
        obj(lathe([(0,0),(.3,0),(.34,.03),(.35,.08),(.35,.78),(.33,.86),(.24,.93),(.16,.96),(.15,1.06),(.125,1.06),(.125,.95),(.2,.9),(.29,.83),(.31,.77),(.31,.1),(.29,.06),(0,.055)],128),gl,par=e);obj(lathe([(0,.06),(.288,.064),(.306,.1),(.306,.62),(0,.62)],128),lq,par=e)
        obj(lathe([(.0,1.04),(.175,1.04),(.18,1.05),(.18,1.24),(.165,1.255),(0,1.255)],100),au,par=e);obj(lathe([(0,1.25),(.1,1.25),(.115,1.3),(.12,1.44),(.09,1.54),(.04,1.58),(0,1.585)],80),rb,par=e);obj(cyl(.03,.8,30),mat('#ffffff',0,.03,Transmission_Weight=1),(0,0,.66),par=e)
        obj(lathe([(.3525,.24),(.3532,.241),(.3532,.56),(.3525,.561)],128),mat('#fff3ec',0,.5),par=e)
    bot(.28,.22,.36,1.12);bot(1.75,1.35,.7,.84)
    obj(lathe([(0,0),(.3,0),(.35,.03),(.36,.08),(.36,.3),(.33,.31),(.31,.29),(.3,.12),(0,.1)],128),mat('#fff4ee',0,.12,Coat_Weight=1),(1.12,-.12,.36));c=lathe([(r/40*.305,.25+.035*sin(r/40*14)*(1-r/40)+.02*(1-r/40)) for r in range(41)],120);obj(c,cr,(1.12,-.12,.36));obj(lathe([(0,0),(.36,0),(.37,.015),(.37,.12),(.35,.14),(0,.14)],128),au,(1.62,-.62,.33),(1.05,0,.5),bev=.0)
    pet=[];w=12
    for i in range(w+1):
        for j in range(w+1):x=i/w*2-1;y=j/w*2-1;r=max(abs(x),abs(y));d=math.hypot(x,y) or 1;x,y=x*r/d,y*r/d;pet.append((x*.15*(1-.25*y),y*.19,.055*(x*x+y*y)+.02*x*y))
    pm=mesh(pet,[(i*(w+1)+j,i*(w+1)+j+1,(i+1)*(w+1)+j+1,(i+1)*(w+1)+j) for i in range(w) for j in range(w)]);pc=mat('#e0566a',0,.5,Subsurface_Weight=.4,Subsurface_Scale=.05)
    for x,y,z in((-.75,-.2,.03),(-.35,-.75,.03),(.1,-.68,.03),(2.3,-.3,.03),(-1.2,.6,.03),(.85,-.5,.37),(2.0,.1,.03),(-1.7,-.4,.03),(1.0,-1.15,.03)):obj(pm,pc,(x,y,z),(rn(-.25,.25),rn(-.25,.25),rn(0,6)),rn(.8,1.25))
    dr=mat('#ffffff',0,.0,Transmission_Weight=1,IOR=1.33);dm=lathe([(0,.5),(.5,.42),(.85,.2),(1,0),(0,0)],24)
    pass
    for i in range(7):obj(mesh([(-.06,0,0),(.06,0,0),(.32,0,1.5),(0,0,2.5),(-.32,0,1.5)],[(0,1,2,3,4)]),mat('#222',0,1),(-3.7+i*.32,-1.6+i*.16,2.6),(.3,-1.25+i*.33,.5)).visible_camera=False
    l=bpy.data.lights.new('s','SUN');l.energy=4.4;l.angle=.02;l.color=lin('#fff0dc')[:3];o=bpy.data.objects.new('s',l);sc.collection.objects.link(o);o.rotation_euler=(V((1.05,.55,-.95))).to_track_quat('-Z','Y').to_euler();area((4,-3,4),(.6,0,.6),3,120,'#ffe9e2');cam((-.35,-5.1,1.6),(.42,.2,.88),47,(.4,-.2,.9),1.6)

@scene
def perfora():
    reset('#cfe2ea',.55);wh=mat('#f4f3f0',0,.16,rv=.04,cv=('#c9c9cb',1.3));obj(box(9,3.2,.16),wh,(0,.3,-.08),bev=.03)
    ti=mat('#8fc3c8',0,.12,Coat_Weight=.6,bump=.05,bs=6);tm=box(.58,.05,.28)
    for r in range(13):
        for i in range(-9,10):obj(tm,ti,(i*.61+(r%2)*.305,1.95+rn(-.004,.004),.16+r*.31),(rn(-.012,.012),0,rn(-.008,.008)),bev=.014)
    obj(plane(14,7),mat('#e9eeee',0,.9),(0,1.965,2),(pi/2,0,0))
    gl=mat('#ffffff',0,.0,Transmission_Weight=1,IOR=1.45);obj(lathe([(0,0),(.36,0),(.385,.03),(.42,.95),(.405,.965),(.392,.95),(.36,.09),(0,.075)],140),gl,(.45,.1,.0))
    def br(col,loc,rot):
        e=bpy.data.objects.new('e',None);sc.collection.objects.link(e);e.location=loc;e.rotation_euler=rot;h=mat(col,0,.3,Coat_Weight=.4);pt=[(0,0,z/20*1.55) for z in range(21)];me=lathe([(0,0),(.05,.005),(.066,.04),(.07,.35),(.06,.8),(.034,1.05),(.03,1.3),(.036,1.38),(0,1.4)],48);obj(me,h,s=(1,.8,1),par=e);obj(box(.13,.055,.38),h,(0,0,1.52),par=e,bev=.026)
        b=cyl(.0042,.17,6);ms=[mat('#ffffff',0,.4,Subsurface_Weight=.2),mat(col,0,.4)];bs=[b,b.copy()];bs[0].materials.append(ms[0]);bs[1].materials.append(ms[1])
        for i in range(6):
            for j in range(15):
                for k in range(7):a=k*.9;obj(bs[1] if 4<j<10 else bs[0],None,(-.046+i*.0185+.0062*cos(a),-.105,1.365+j*.0225+.0062*sin(a)),(pi/2+rn(-.05,.05),rn(-.05,.05),0),par=e)
    br('#ff6f52',(.3,.12,.085),(0,-.17,.5));br('#1d6f78',(.62,.08,.085),(.05,.2,-.5))
    tb=bm(lambda b:bmesh.ops.create_grid(b,x_segments=1,y_segments=1,size=1));v=[];f=[];n=48;m=26
    for i in range(m+1):
        u=i/m;ry=.17*(1-u**1.6)+.012;rx=.2+.05*u
        for j in range(n):a=j/n*2*pi;v.append((rx*cos(a),ry*sin(a)*1,u*1.25))
    f=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(m) for j in range(n)];e=bpy.data.objects.new('e',None);sc.collection.objects.link(e);e.location=(-.62,-.1,.17);e.rotation_euler=(pi/2,0,-1.15);tw=mat('#fff8f2',0,.22,Coat_Weight=.7);obj(mesh(v,f),tw,par=e);obj(lathe([(0,-.28),(.12,-.28),(.13,-.26),(.14,-.06),(.2,0)],60),mat('#ff6f52',0,.3),par=e);obj(box(.42,.004,.5),mat('#ff6f52',0,.3),(0,-.115,.72),(-.075,0,0),par=e)
    dr=mat('#ffffff',0,0,Transmission_Weight=1,IOR=1.33);dm=lathe([(0,.5),(.5,.42),(.85,.2),(1,0),(0,0)],24)
    for i in range(60):obj(dm,dr,(rn(-.7,1.9),rn(-.9,.6),.0005),s=rn(.01,.032))
    obj(lathe([(0,0),(.28,0),(.34,.05),(.36,.25),(.3,.5),(.16,.72),(.15,.86),(.19,.93),(.17,.93),(.13,.86),(.13,.7),(0,.6)],80),mat('#fdf6ee',0,.35,bump=.05),(1.75,1.0,0))
    lf=mesh([(0,0,0),(.09,0,.2),(.1,.03,.42),(0,.08,.66),(-.1,.03,.42),(-.09,0,.2),(0,.02,.3)],[(0,1,6),(1,2,6),(2,3,6),(3,4,6),(4,5,6),(5,0,6)]);lm=mat('#3c7a45',0,.45,Subsurface_Weight=.1)
    for i in range(14):a=rn(0,6.28);t=rn(.25,.95);obj(lf,lm,(1.75+.06*cos(a),1.0+.06*sin(a),.8+rn(0,.3)),(0,t,a),rn(.6,.95)).modifiers.new('s','SUBSURF').render_levels=3
    area((-4.5,-1.6,3.6),(.3,.2,.6),1.6,300,'#fff0d6',2.2);area((3.4,-3,3),(.4,.2,.6),2.6,80,'#dff1ff');cam((-.45,-4.3,1.55),(.3,.2,.86),44,(.4,-.05,1.2),1.8)

def render(n,w,h,sp):
    global CF
    if n=='taaswiq':pass
    S[n]();sc.render.engine='CYCLES';c=sc.cycles;c.device='CPU';c.samples=sp;c.use_adaptive_sampling=True;c.adaptive_threshold=.03;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.max_bounces=10;c.transmission_bounces=10;c.transparent_max_bounces=8;c.sample_clamp_indirect=6;c.caustics_reflective=False;c.caustics_refractive=False
    r=sc.render;r.resolution_x=w;r.resolution_y=h;r.resolution_percentage=100;r.image_settings.file_format='PNG';sc.view_settings.view_transform='AgX'
    try:sc.view_settings.look='AgX - Medium High Contrast'
    except Exception as e:print(e)
    r.filepath=f'/home/claude/r/{n}_{w}.png';r.threads_mode='AUTO';bpy.ops.render.render(write_still=True)

if __name__=='__main__':
    import time
    w,h,sp=map(int,sys.argv[1:4])
    for n in(sys.argv[4:] or S):
        t=time.time()
        try:render(n,w,h,sp);print(n,round(time.time()-t),flush=True)
        except Exception as e:
            import traceback;traceback.print_exc()
