import * as T from 'three';
import {shell,skin,panel,merge,bevelBox} from './parts.js';
import { tag, hollow, unit, bolts, socket, turbine, pack, finish, taking } from './modules.js';
import {valkyrieEffects} from './valkyrie-effects.js';

const metal=(color,roughness=.52,metalness=.37)=>new T.MeshStandardMaterial({
  color,roughness,metalness,side:T.DoubleSide
});
const V=p=>new T.Vector3(...p);
const path=(p,r)=>new T.TubeGeometry(new T.CatmullRomCurve3(p.map(V)),p.length*3,r,5);
const samples=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));

// Thin, rounded leading edges and a sharp trailing edge. Each span station
// describes the location, leading and trailing edge, and section thickness.
function foil(rows,e,cant=0) {
  const pos=[],indices=[], n=28;
  for(const [span,y,front,rear,t] of rows){
    for(let i=0;i<n;i++) {
      const angle=i*Math.PI*2/n,u=.5-.5*Math.cos(angle);
      const offset=t*Math.sin(angle)*(1-.64*u);
      pos.push(e*(span-Math.sin(cant)*offset),y+Math.cos(cant)*offset,front+(rear-front)*u);
    }
  }
  for(let j=0;j<rows.length-1;j++) for(let i=0;i<n;i++){
    const a=j*n+i,b=j*n+(i+1)%n;
    indices.push(a,b,a+n,b,b+n,a+n);
  }
  for(const k of [0,(rows.length-1)*n])for(let i=1;i<n-1;i++)indices.push(k,k+i,k+i+1);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setIndex(e<0 ? indices.reverse() : indices);
  g.computeVertexNormals();
  return g;
}

// Transparent stencils printed on the airframe. The white chevron and
// serial use the same clipped angles as the access doors.
function stencil(text) {
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=128;
  const g=canvas.getContext('2d');
  g.fillStyle='#e9edf1';
  g.font='italic 800 93px Arial, sans-serif';
  g.textAlign='center'; g.textBaseline='middle';
  g.fillText(text,256,68,480);
  const map=new T.CanvasTexture(canvas);
  map.anisotropy=8; map.colorSpace=T.SRGBColorSpace;
  return new T.MeshStandardMaterial({map,transparent:true,depthWrite:false,
    roughness:.76,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1});
}

// the same model built a step at a time (stepsValkyrie), so a page can spread the work over a few pictures, or all at once (buildValkyrie)
export const buildValkyrie = (kits = false) => finish(stepsValkyrie(kits));
export function* stepsValkyrie(kits = false) {
  const root=new T.Group(), body=new T.Group(); yield;
  root.name='Valkyrie';root.add(body);root.userData.modular=true; yield;
  let part=''; yield; // whatever is added now belongs to this part
  const graphite=metal(0x434951,.47,.46), tip=metal(0xf65517,.42,.17); yield;
  const grey=metal(0x535b64,.55), seam=metal(0x1d232b,.67,.24), edge=metal(0x646b71); yield;
  const black=metal(0x0b0e13,.72,.17), steel=metal(0x383b40,.34,.72); yield;
  const exhaust=new T.MeshBasicMaterial({color:0x231e1c,side:T.DoubleSide}); yield;
  const serial=stencil('XQ-58A'), number=stencil('001'), name=stencil('VALKYRIE'); yield;
  const pieces=new Map(), flaps=[], lights=[]; yield;
  function add(g,m,x=0,y=0,z=0) {
    if(!pieces.has(part)) pieces.set(part,new Map());
    const mine=pieces.get(part);
    if(!mine.has(m)) mine.set(m,[]);
    mine.get(m).push(g.translate(x,y,z));
  }
  function put(g,m,parent=body){
    const mesh=new T.Mesh(g,m);
    mesh.castShadow=mesh.receiveShadow=!m.transparent;
    if(part)tag(mesh,part);
    parent.add(mesh);
    return mesh;
  }
  const fuselage=shell([
    [-4.57,.006,.006,0,-.06],[-4.16,.17,.15,0,-.04],[-3.55,.38,.32,0,-.035],
    [-2.93,.526,.429,0,-.026,2.2],[-2.2,.653,.494,0,-.04,2.6],
    [-1.2,.723,.54,0,-.05,2.9],[-.22,.748,.548,0,-.05,3.2],
    [.72,.733,.526,0,-.053,3.3],[1.65,.691,.479,0,-.046,3.2],
    [2.55,.624,.406,0,-.035,3.1],[3.32,.552,.33,0,-.016,2.9],
    [3.93,.478,.23,0,-.013,2.6],[4.42,.333,.098,0,-.032,2.8]
  ]); yield;
  put(hollow(skin(fuselage,{nv:72,na:72}),.035),graphite); yield;
  const point=(f,t,angle)=>f(t,angle*Math.PI/180); yield;
  const ring=(f,t,r=.006,m=seam)=>add(path(samples(64,u=>point(f,t,u*360)),r),m); yield;
  for(const t of [.185,.315,.42,.668,.773,.856])ring(fuselage,t); yield;
  // Dorsal inlet with a projecting lip, shadowed opening and a rounded spine.
  const spine=shell([
    [-1.937,.375,.163,0,.527,3.1],[-1.65,.464,.229,0,.514,3.4],
    [-1.24,.51,.276,0,.481,3.45],[-.35,.564,.317,0,.438,3.25],
    [.85,.552,.317,0,.401,3.2],[2.2,.515,.292,0,.341,3.2],
    [3.24,.455,.254,0,.267,3.25],[3.91,.389,.22,0,.213,3.4],
    [4.24,.319,.171,0,.172,3.1]
  ]); yield;
  const inlet=(t,a)=>{
    const p=spine(t,a); p[2]-=.22*Math.sin(a)*Math.max(0,1-5*t);return p;
  }; yield;
  put(hollow(skin(inlet,{nv:50,na:56}),.03),graphite); yield;
  ring(inlet,0,.024,grey); yield;
  for(const t of [.218,.425,.625,.853])ring(inlet,t,.005); yield;
  const mouth=new T.CircleGeometry(1,48); yield;
  const mp=mouth.attributes.position; yield;
  for(let i=0;i<mp.count;i++) {
    const a=mp.getX(i), b=mp.getY(i),curve=x=>Math.sign(x)*Math.abs(x)**.64;
    mp.setXYZ(i,.359*curve(a),.527+.153*curve(b),-1.96-.218*b);
  } yield;
  mouth.computeVertexNormals();add(mouth,black); yield;
  for(let i=0;i<9;i++)add(bevelBox(.014,.166,.013,.003).rotateX(-.955),steel,(i-4)*.065,.573,-2.047); yield;
  add(panel(spine,()=>[62,118],{v0:.245,v1:.42,lift:.001,thick:.004,na:12,nv:8}),grey); yield;
  for(let i=0;i<4;i++)add(panel(spine,()=>[75,105],{v0:.695+i*.021,v1:.705+i*.021,na:6,nv:2}),seam); yield;
  // Faceted exhaust shroud and inset heated nozzle.
  add(skin(shell([[3.96,.421,.26,0,.122,3],[4.21,.388,.235,0,.126,3],
    [4.53,.29,.18,0,.125,3]],false),{nv:5,na:8}),steel); yield;
  for(const [size,z,m] of [[1,4.535,black],[.86,4.542,exhaust],[.46,4.55,steel],[.33,4.555,black]])
    add(new T.CircleGeometry(1,8).scale(.294*size,.177*size,1),m,0,.125,z); yield;
  part='Battery';add(bevelBox(.48,.044,1.74,.015),seam,0,-.592,-.18);part=''; yield;
  for(const e of [-1,1]){
    const angle=a=>e===1?a:180-a;
    const trace=(points,r=.006,m=seam)=>add(path(points.map(([u,a])=>point(fuselage,u,angle(a))),r),m);
    for(const a of [6,-32]) trace(samples(42,t=>[.212+.697*t,a]));
    for(const t of [.424,.664])trace([[t,6],[t-.013,-3],[t,-11],[t-.013,-21],[t,-32]]);
    for(let i=0;i<3;i++){
      const start=.315+.009*i;
      add(panel(fuselage,t=>[angle(18),angle(39)],{v0:start,v1:start+.006,nv:2,na:6,thick:.006}),seam);
    }
    for(const t of [.37,.72,.805]){
      const [x,y,z]=point(fuselage,t,angle(-16));
      add(new T.TorusGeometry(.047,.006,5,16).rotateY(Math.PI/2),seam,x,y,z);
    }
    const decal=panel(fuselage,()=>[angle(-6),angle(28)],{v0:.213,v1:.31,nv:12,na:6,thick:.001,lift:.006});
    // One layer of the conformal panel, with lengthwise stencil coordinates.
    const face=decal.index ? decal.toNonIndexed() : decal;
    const positions=face.attributes.position;
    const uv=[];
    for(let i=0;i<positions.count;i++)
      uv.push(.5-e*(positions.getZ(i)+2.805)/.79,(positions.getY(i)+.054)/.196);
    face.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    face.setDrawRange(0,12*6*6);put(face,serial);
    const side=e<0?'Left':'Right';part=side+' wing';
    for(const z of [-.55,.2,.95])add(new T.CylinderGeometry(.045,.045,.34,16).rotateZ(Math.PI/2),steel,e*.52,.04,z);
    // Cut back the trailing edge between the two aileron hinges.
    const wing=[[.38,.03,-1.33,2.02,.245],[.68,.042,-.998,1.716,.177],
      [.78,.05,-.855,1.524,.142],[.93,.054,-.741,1.413,.119],
      [1.14,.059,-.61,1.405,.111],[1.46,.058,-.424,1.48,.097],
      [1.91,.055,-.161,1.615,.089],[1.93,.055,-.15,1.39,.088],
      [2.38,.052,.113,1.527,.078],[3.4,.046,.71,1.835,.063],
      [3.82,.041,.96,1.962,.055],[3.84,.041,.972,2.198,.055],[3.88,.04,.996,2.21,.054]];
    add(foil(wing,e),graphite);
    add(foil([wing.at(-1),[4.11,.035,1.131,2.284,.05]],e),tip);
    const light=new T.MeshBasicMaterial({color:e===1?0x49ffa5:0xff3833});
    lights.push(light);
    add(new T.SphereGeometry(.041,10,8),light,e*4.067,.073,1.229);
    // Hinge the trailing surfaces along their swept axes.
    const pivot=new T.Group();
    tag(pivot,part);
    pivot.position.set(e*1.945,.054,1.393);pivot.rotation.y=-e*.293;
    body.add(pivot);
    const surface=foil([[0,0,-.013,.222,.025],[1.953,-.013,-.013,.227,.019]],e);
    // Square both ends with the span cuts despite the swept hinge.
    const vertices=surface.attributes.position;
    for(let i=0;i<vertices.count;i++)
      vertices.setX(i,vertices.getX(i)+e*Math.tan(.293)*vertices.getZ(i));
    surface.computeVertexNormals();
    const flap=put(surface,grey,pivot);
    flaps.push({flap,e});
    add(path([[e*1.94,.059,1.39],[e*2.83,.053,1.66],[e*3.81,.046,1.955]],.012),seam);
    add(new T.SphereGeometry(1,14,10).scale(.075,.06,.195),steel,e*1.923,.056,1.56);
    const text=put(new T.PlaneGeometry(1.225,.232),name);
    text.rotation.order='YXZ';text.rotation.set(-Math.PI/2,-e*.37,0);
    text.position.set(e*2.815,.11,1.122);
    part=side+' fin';
    const fin=[[.353,.11,2.419,3.577,.104],[.576,.354,2.604,3.698,.088],
      [1.461,1.403,3.471,4.308,.06],[1.57,1.531,3.58,4.266,.054]];
    add(foil(fin,e,.868),graphite);
    add(foil([fin.at(-1),[1.731,1.717,3.727,4.123,.048]],e,.868),tip);
    add(path([[e*.74,.52,3.571],[e*1.207,1.07,3.92],[e*1.521,1.449,4.112]],.009),seam);
    for(const face of [-1,1]){
      const code=put(new T.PlaneGeometry(.585,.194),number);
      code.rotation.order='ZXY';
      code.rotation.set(0,e*face*Math.PI/2,-e*.698);
      code.position.set(e*(1.096+.066*face),.966-.058*face,3.542);
    }
    add(new T.SphereGeometry(.033,10,6),edge,e*1.652,1.655,3.839);
    part='';
  } yield;
  for(const [name,mine] of pieces){part=name;for(const [m,g] of mine)put(merge(g),m);} yield;
  part=''; yield;
  // Production joints: the nose, the long cover over the engine bay, and the hatch under the battery.
  yield* taking(root,'Nose',[[[0,0,-1],3.35]],{small:.3,gap:.008}); yield;
  yield* taking(root,'Engine cover',[[[0,1,0],.17],[[0,0,1],.7],[[0,0,-1],-3.45]],{small:.3,gap:.008}); yield;
  yield* taking(root,'Battery',[[[0,-1,0],.40],[[0,0,1],-1.06],[[0,0,-1],-.7],[[1,0,0],-.27],[[-1,0,0],-.27]],{small:.3,gap:.006}); yield;
  pack(body,'Battery',[0,-.3,-.18],{w:.5,h:.3,l:1.6,up:true},kits); yield;
  for(const e of [-1,1]){const B=unit(body,e<0?'Left engine':'Right engine',[e*.255,-.06,2.1]);turbine(B,[0,0,0],.225,2.5);
    B.box('steel',.06,.05,.1,[0,.235,-.5]).box('steel',.06,.05,.1,[0,.235,.5]);B.done();
    const S=unit(body,'');for(const z of [1.35,2.85])S.box('steel',.16,.05,.12,[e*.255,-.33,z]);
    S.box('dark',.03,.085,1.7,[e*.742,.04,.25]);S.done();} yield;
  {const B=unit(body,'Nose',[0,-.035,-3.345]);socket(B,[0,0,0],.25);B.done();}
  return {root,body,flaps,lights,exhaust,effects:valkyrieEffects(root,body,exhaust)};
}

export function poseValkyrie(model,c,time) {
  model.body.position.fromArray(c.p);
  model.body.rotation.set(c.pitch,c.yaw,c.roll,'YXZ');
  for(const {flap,e} of model.flaps)
    flap.rotation.x=.23*e*c.roll-.31*c.elevator+.56*c.brake;
  model.effects.update(c,time);
  for(const m of model.lights)m.color.setHex(
    time%1.35<.065 ? 0xffffff : m===model.lights[0]?0xff3d24:0x2affe1);
}
