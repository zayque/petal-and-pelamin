"""Run with Blender 5.2 in background or its bpy Python package, from project root."""
import bpy, random, sys
from math import sin, cos, pi, sqrt
from mathutils import Vector as V, Euler
from pathlib import Path

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
random.seed(37)
u = random.uniform
tau = 2*pi
parts = {}
halos=[]
def finish(name, rgb, metal=0, rough=.42, light=0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes=True
    bs=mat.node_tree.nodes.get('Principled BSDF').inputs
    color=tuple((v/255)**2.2 for v in bytes.fromhex(rgb))+(1,)
    bs['Base Color'].default_value=color
    bs['Metallic'].default_value=metal
    bs['Roughness'].default_value=rough
    if light:
        bs['Emission Color'].default_value=color
        bs['Emission Strength'].default_value=light
    parts[mat]=([],[])
    return mat

gold=finish('Gilt','e9aa55',.85,.22)
silk=finish('Canopy','11504b',.15,.5)
wall=finish('Night','062328')
ivory=finish('Velvet','ffe9cd')
rim=finish('Piping','c79d63',.42)
floor=finish('Mirror','142427',.56,.115)
base=finish('Jade','153c38',.45,.23)
lit=finish('Glow','ffbd64',light=5)
flame=finish('Fire','ffe6ad',light=16)
moon=finish('Moon','ffcb74',.42,.28,.82)
leaves=[finish('Myrtle','174237'),finish('Laurel','597041'),finish('Fern','273c28')]
colors=[finish('Pearl','fff4e6'),finish('Tea','ffbb9c'),finish('Peony','da5b53'),finish('Wine','992443')]
def grid(m,n,k,func):
    vs,fs=parts[m]
    for j in range(k+1):
        for i in range(n+1):
            a=len(vs)
            vs.append(func(i/n,j/k))
            if i*j:fs.append((a-n-2,a-n-1,a,a-1))
def lathe(m,x,y,profile,n=32,ratio=1):
    def point(t,s):
        z,r=profile[round(s*(len(profile)-1))]
        return x+r*cos(t*tau),y+ratio*r*sin(t*tau),z
    grid(m,n,len(profile)-1,point)
def orb(m,x,y,z,r,h=None,n=8):
    if m==flame: halos.extend([round(x,4),round(z,4),round(-y,4)])
    h=h or r
    grid(m,n,6,lambda t,s:(x+r*cos(t*tau)*sin(s*pi),y+r*sin(t*tau)*sin(s*pi),z-h*cos(s*pi)))
def line(m,points,r,n=6):
    frames=[]
    for i,p in enumerate(points):
        tangent=(V(points[min(i+1,len(points)-1)])-V(points[max(i-1,0)])).normalized()
        a=tangent.cross(V((0,1,0))).normalized()
        frames.append((V(p),a,tangent.cross(a)))
    def pt(t,s):
        p,a,b=frames[round(s*(len(points)-1))]
        return p+r*(cos(t*tau)*a+sin(t*tau)*b)
    grid(m,n,len(points)-1,pt)

# Theatre, pleated silk, nested lancet arches
grid(floor,1,1,lambda t,s:(t*50-25,s*50-25,0))
grid(wall,1,1,lambda t,s:(t*48-24,4,s*13))
def curtain(t,s):
    x=32*t-16
    w=21*x+.65*sin(x*5)+.25*sin(6*s+x)
    return (x,3+.14*sin(w)+.05*sin(w*2)+.2*cos(x*4),s*10)
grid(silk,1800,9,curtain)
for side in [-1,1]:
    for j in range(3):
        x=side*(3.75+j*2.5)
        for d in [0,.09,.22]:
            pts=[(x+side*(1.21+d),1.88,0)]
            pts += [(x+side*(1.21+d)*cos(i*pi/64),1.88,2.2+(1.9+d)*sin(i*pi/64)+.7*(1-cos(i*pi/64))**4) for i in range(65)]
            pts.append((x-side*(1.21+d),1.88,0))
            line(lit if d==.09 else gold,pts,.012 if d==.09 else .043)
for i in range(4):
    r=2.49+i*.082
    line(lit if i==1 else gold,[(r*cos(tau*j/144),1.38,2.04+r*sin(tau*j/144)) for j in range(145)],.012 if i==1 else .029)
for i in range(112):
    a=tau*i/112
    orb(gold,2.695*cos(a),1.38,2.04+2.695*sin(a),.034)

# Hammered crescent, inclined horns
def lunar(t,s,y=1):
    a=.34*pi+1.32*pi*t
    x=1.97*cos(a)+.61*sin(pi*t)**1.3*s
    z=1.97*sin(a)
    return (.9*x+.435*z,y,2.29-.435*x+.9*z)
grid(moon,128,5,lunar)
for s in [0,1]:
    line(lit,[lunar(i/128,s,.976) for i in range(129)],.019)
for i in range(490):
    x,y,z=lunar(u(.09,.91),u(.06,.94))
    orb(random.choice([lit,gold]),x,.975,z,u(.006,.025),n=5)

# Stepped stone and champagne inlay
for i in range(3):
    r=4.38-.31*i
    z=.115*i
    lathe(base,0,0,[(z,r),(z+.11,r),(z+.115,r-.03),(z+.115,0)],128,.61)
    lathe(gold,0,0,[(z+.07,r+.005),(z+.101,r+.005)],128,.61)
    lathe(lit,0,0,[(z+.025,r+.005),(z+.033,r+.005)],128,.61)
for r in [4.9,5,6.6,6.64]:
    lathe(gold,0,0,[(.006,r),(.006,r-.025)],144,.7)
# Curved, fluted settee
lathe(gold,0,-.32,[(.345,1.17),(.48,1.17),(.52,1.23)],96,.44)
lathe(ivory,0,-.32,[(.47,0),(.47,1.2),(.51,1.29),(.57,1.31),(.72,1.31),(.79,1.26),(.82,1.18),(.84,.96),(.85,0)],96,.45)
lathe(rim,0,-.32,[(.746,1.307),(.757,1.304)],96,.45)
for i in range(37):
    a=pi*i/36
    x,y=1.275*cos(a),-.32+.54*sin(a)
    h=1.02+.47*sin(a)**1.6
    lathe(ivory,x,y,[(.49,.08),(.56,.125),(h-.11,.13),(h-.06,.118),(h-.02,.084),(h,.04),(h,0)],16)
    lathe(gold,x,y,[(.41,.09),(.51,.09),(.52,.105)],12)

# Falling constellations, cut-glass pendants and taper clusters
for i in range(166):
    x,y=u(-9,9),u(.5,2.5)
    z=u(1.05,6.8) if abs(x)>2.6 else u(4.3,7)
    line(gold,[(x,y,z),(x,y,9)],.004,4)
    orb(lit,x,y,z,.024,.062,6)
def star(x,y,z,r):
    pts=[]
    for j in range(17):
        a=tau*j/16
        size=r*(.38 if j%2 else 1)
        pts.append((x+size*cos(a),y,z+size*sin(a)))
    line(lit,pts,.009)
    orb(flame,x,y,z,.035)
    line(gold,[(x,y,z+r),(x,y,8)],.006)
star(.49,.55,3.06,.34)
for sign in [-1,1]:
    for i in range(9):
        x=sign*(2.82+i*.58)
        y=u(-.65,.44)
        z=u(2.62,4.95)
        if i%2:star(x,y,z,u(.12,.24));continue
        line(gold,[(x,y,z+.25),(x,y,8)],.007)
        lathe(gold,x,y,[(z-.41,0),(z-.28,.047),(z-.19,.14),(z-.15,.14)],8)
        lathe(gold,x,y,[(z+.14,.14),(z+.17,.15),(z+.31,.04),(z+.37,.025)],8)
        orb(flame,x,y,z,.048,.136)
        for j in range(8):
            a=tau*j/8
            line(gold,[(x+.14*cos(a),y+.14*sin(a),z+d) for d in [-.16,.15]],.009)
    for i in range(23):
        x=sign*u(1.25,3.17)
        y=u(-1.43,-.9)*sqrt(1-(x/3.8)**2)
        z=.39+u(.03,.82)*(abs(x)-1)
        lathe(gold,x,y,[(.345,.081),(.38,.068),(.42,.018),(z,.014),(z+.05,.055),(z+.085,.054)],12)
        lathe(ivory,x,y,[(z+.08,.038),(z+.31,.038),(z+.32,0)],10)
        orb(flame,x,y,z+.365,.017,.049)
# Cupped rose petals, loosely spiralled around a tilted local axis
def flower(p,r):
    mat=random.choices(colors,[4,3,2,1])[0]
    rot=Euler((u(.2,1.55),u(-.81,.81),u(-.8,.8))).to_matrix()
    for j in range(16):
        a=2.4*j
        f=(j+1)/16
        def petal(t,s):
            b=a+1.04*(t*2-1)
            d=r*(.07+.25*f+s*(.12+.65*f))*(1-.25*(2*t-1)**2)
            h=r*(s*(1-.42*f)-.16*(2*t-1)**2+.05*sin(11*t)*s)
            return p+rot@V((d*cos(b),d*sin(b),h))
        grid(mat,4,3,petal)
def bouquet(x,y,z,r,num):
    p=V((x,y,z))
    for i in range(num*3):
        a=u(0,tau)
        d=V((cos(a),u(-1,.6),sin(a))).normalized()
        b=d.cross(V((0,1,0)))
        l=r*u(.75,1.54)
        grid(random.choice(leaves),2,4,lambda t,s:p+d*l*s+b*(t-.5)*.15*sin(pi*s)+V((0,.03*abs(t-.5),-.14*s*s)))
    for i in range(num):
        a=u(0,tau)
        d=V((cos(a),u(-1,0),sin(a))).normalized()*r*u(.45,1)
        flower(p+d,u(.079,.16))
for side in [-1,1]:
    for i in range(7):
        bouquet(side*(1.5+.32*i),-.21,.63+.21*sin(i),.39,17)
    for i in range(5 if side<0 else 3):
        bouquet(side*(2.43+.14*sin(i)),.7,1.1+i*.39,.34,15)
    for i in range(3):
        bouquet(side*(3.2+i*.53),-1.74,.24,.33,13)
    for i in range(5):
        bouquet(side*(2.88+i*.8),-.3,5.13+u(-.24,.24),.58,15)
for mat,(verts,faces) in parts.items():
    mesh=bpy.data.meshes.new(mat.name)
    mesh.from_pydata(verts,[],faces)
    mesh.update()
    mesh.materials.append(mat)
    obj=bpy.data.objects.new(mat.name,mesh)
    scene.collection.objects.link(obj)
    if mat==flame: obj["halos"]=halos
    if mat!=floor:mesh.polygons.foreach_set('use_smooth',[True]*len(faces))
    mat.use_backface_culling=False

bpy.ops.export_scene.gltf(filepath=str(Path('art/bulan.glb').resolve()),export_format='GLB',export_apply=True,export_extras=True)
def aim(obj,target):
    obj.rotation_euler=(V(target)-obj.location).to_track_quat('-Z','Y').to_euler()
def area(p,target,power,color,size):
    bpy.ops.object.light_add(type='AREA',location=p)
    lamp=bpy.context.object
    lamp.data.energy=power*.74
    lamp.data.color=color
    lamp.data.shape='DISK'
    lamp.data.size=size
    aim(lamp,target)
area((-3,-4,5),(0,0,1),420,(1,.76,.53),4)
area((3,-2,4),(0,0,.9),280,(1,.84,.69),3)
area((0,1,3),(0,3,2),130,(.32,.84,.95),3)
for s in [-1,1]:
    area((s*4,1,.3),(s*4,3,3),155,(.23,.87,1),2)
    area((s*2,1,3),(s*2,0,.8),200,(1,.49,.21),1.5)
bpy.ops.object.camera_add(location=(0,-12,1.96))
scene.camera=bpy.context.object
aim(scene.camera,(0,0,2.12))
scene.camera.data.lens=35
scene.camera.data.shift_x=-.205
scene.render.engine='CYCLES'
prefs=bpy.context.preferences.addons['cycles'].preferences
if any(dev.type=='OPTIX' for dev in prefs.get_devices_for_type('OPTIX')):
    prefs.compute_device_type='OPTIX'
    for dev in prefs.devices:dev.use=dev.type=='OPTIX'
    scene.cycles.device='GPU'
scene.cycles.samples=24
scene.cycles.max_bounces=5
scene.cycles.use_denoising=True
scene.render.resolution_x=2160
scene.render.resolution_y=1216
scene.render.image_settings.file_format='PNG'
scene.render.filepath=str(Path('art/bulan.png').resolve())
scene.render.use_persistent_data=False
scene.render.use_file_extension=True
scene.render.resolution_percentage=100
scene.render.film_transparent=False
scene.render.use_compositing=True
tree=bpy.data.node_groups.new("Candlelight","CompositorNodeTree")
scene.compositing_node_group=tree
tree.interface.new_socket(name="Image",in_out="OUTPUT",socket_type="NodeSocketColor")
out=tree.nodes.new('NodeGroupOutput')
rl=tree.nodes.new('CompositorNodeRLayers')
glow=tree.nodes.new('CompositorNodeGlare')
glow.inputs['Type'].default_value='Fog Glow'
tree.links.new(rl.outputs['Image'],glow.inputs['Image'])
tree.links.new(glow.outputs['Image'],out.inputs['Image'])
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(Path('art/Bulan.blend').resolve()))
if 'draft' in sys.argv:
    scene.render.resolution_percentage=40
    scene.cycles.samples=5
if 'model' not in sys.argv:
    bpy.ops.render.render(write_still=True)
