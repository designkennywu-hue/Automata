// Body stations run from the splitter (-Z) to the tail. Heights are above
// the road at rest. Static pieces are batched by finish, not by panel.
import * as T from 'three';
import { bevelBox, cutPlate, drum, merge, shell, skin, panel } from './parts.js';
import { AXLES, RIDE } from './car.js';
import { tag, unit, bolts, socket, motor, brain, pack, finish, taking } from './modules.js';

const V = p => new T.Vector3(...p);
const metal = (color,metalness,roughness,envMapIntensity=1) =>
  new T.MeshStandardMaterial({color,metalness,roughness,envMapIntensity,side:T.DoubleSide});
const pipe = (points,r) => {
  const path = new T.CatmullRomCurve3(points.map(V));
  return new T.TubeGeometry(path,Math.max(12,points.length*4),r,7);
};
function batch(parent) {
  const parts = new Map();
  return {
    add(material,geometry,x=0,y=0,z=0) {
      if (!parts.has(material)) parts.set(material,[]);
      parts.get(material).push(geometry.translate(x,y,z));
    },
    finish() {
      for(const [material,geos] of parts) {
        const mesh = new T.Mesh(merge(geos),material);
        mesh.castShadow = mesh.receiveShadow = true;
        parent.add(mesh);
      }
    }
  };
}

// Depth, half-width, centre height and fender crown. Interpolate in metres
// along the car, so extra samples near the wheel openings don't kink the paint.
const profile = [
  [-2.47,.924,.386,.411],[-2.35,.989,.428,.47],[-2.11,1.038,.511,.629],
  [-1.84,1.075,.572,.819],[-1.44,1.094,.614,.906],[-1.12,1.061,.642,.852],
  [-.79,1.011,.683,.764],[-.36,.981,.699,.729],[.11,.976,.72,.742],
  [.52,1.019,.734,.804],[.93,1.107,.759,.912],[1.39,1.146,.788,.976],
  [1.72,1.139,.807,.953],[2.07,1.117,.821,.902],[2.28,1.093,.839,.879],
  [2.43,1.054,.816,.839]
];
const mix = (a,b,t) => a+(b-a)*t;
const smooth = t => { t=T.MathUtils.clamp(t,0,1); return t*t*(3-2*t); };
const samples = (n,f) => Array.from({length:n+1},(_,i)=>f(i/n));
function station(z) {
  const i = Math.max(1,profile.findIndex(a=>a[0]>=z));
  const a=profile[i-1], b=profile[i], left=profile[i-2]??a, right=profile[i+1]??b;
  const span=b[0]-a[0], t=(z-a[0])/span;
  return a.map((v,k)=>{
    const ma=(b[k]-left[k])/(b[0]-left[0]), mb=(right[k]-v)/(right[0]-a[0]);
    return mix(v,b[k],smooth(t))+span*t*(1-t)*((1-t)*ma-t*mb);
  });
}
function surface(rows) {
  const g = new T.BufferGeometry(), indices=[], count=rows[0].length;
  for(let i=1;i<rows.length;i++) for(let j=1;j<count;j++) {
    const a=(i-1)*count+j-1;
    indices.push(a,a+count,a+1,a+1,a+count,a+count+1);
  }
  g.setAttribute('position',new T.Float32BufferAttribute(rows.flat(2),3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}
const grid = (n,m,f) => surface(samples(n,t=>samples(m,u=>f(t,u))));
const archRadius = [.431,.455];
const axleZ = [AXLES[0][1],AXLES[2][1]];
const wheelY = [.365,.39];
const endZ = (z,u) => z - .219*smooth((z-1.95)/.48)*u**4 + .176*smooth((-z-1.97)/.5)*u**4;
function crossSection(z) {
  const [,w,h,crown]=station(z), axle=z>0?1:0;
  const r=archRadius[axle], d=Math.abs(z-axleZ[axle]);
  const arch = d<=r+.00001 ? wheelY[axle]+Math.sqrt(Math.max(0,r*r-d*d)) :
    mix(wheelY[axle],.142+.149*smooth((z-1.88)/.49),smooth((d-r)/.044));
  const waist = smooth((z+1.06)/.5)*smooth((1.01-z)/.6);
  const belt = Math.max(crown-.142,arch+.036);
  const side = Math.max(.012,belt-arch);
  const inset = .018+.076*waist;
  const row=[
    [0,h],[w*.27,h-.005],[w*.49,h-.008],[w*.603,mix(h,crown,.095)],
    [w*.718,mix(h,crown,.66)],[w*.81,crown-.005],[w*.871,crown],
    [w*.932,crown-.012],[w*.978,mix(crown,belt,.35)],[w*.997,mix(crown,belt,.74)],
    [w,belt],[w-.004,belt-side*.205],[w-inset*.56,belt-side*.52],
    [w-inset,arch+side*.19],[w-inset*.92,arch+.006],[w-inset-.009,arch],
    [w-inset-.042,arch+.004]
  ];
  // Sample each interval separately to keep corresponding vertices aligned
  // over a moving arch. A mirrored tangent keeps the centreline smooth.
  const curve = new T.CatmullRomCurve3([[-w*.27,h-.005],...row].map(([x,y])=>new T.Vector3(x,y,z)));
  return samples((row.length-1)*2,t=>{
    const p=curve.getPoint((1+t*(row.length-1))/row.length);
    return [p.x,p.y,endZ(z,p.x/w)];
  });
}
function bodyRows() {
  const depths = new Set(samples(90,t=>mix(-2.47,2.43,t)));
  axleZ.forEach((z,i)=>{
    const r=archRadius[i];
    for(const dz of samples(36,t=>r*Math.cos(Math.PI*t))) depths.add(z+dz);
    for(const e of [-1,1]) for(const delta of [.009,.022,.034,.044]) depths.add(z+e*(r+delta));
  });
  const rows=Array.from(depths).sort((a,b)=>a-b).map(crossSection);
  return rows.map(row=>[...row.slice(1).reverse().map(([x,y,z])=>[-x,y,z]),...row]);
}

// A small studio reflection map gives the visor a bright overhead sweep
// and long reflections along the fenders even in the empty white room.
function studio() {
  const width=256, height=128, data=new Uint16Array(width*height*4);
  for(let y=0;y<height;y++) for(let x=0;x<width;x++) {
    const a=2*Math.PI*(x+.5)/width, h=Math.sin(Math.PI*((y+.5)/height-.5));
    const strip=Math.abs(Math.sin(a*2+.44));
    const ceiling=smooth((h-.075)/.49);
    const key=strip<.32 && h>.02 && h<.93 ? 1.55 : 0;
    const rim=Math.abs(h-.21-.084*Math.sin(3*a))<.014 ? .92 : 0;
    const value=.04+.12*smooth(-h*1.4)+ceiling*(.86+.19*Math.cos(a))+key+rim;
    data.set([value*.89,value*.935,value,1].map(T.DataUtils.toHalfFloat),4*(y*width+x));
  }
  const texture=new T.DataTexture(data,width,height,T.RGBAFormat,T.HalfFloatType);
  texture.minFilter=texture.magFilter=T.LinearFilter;
  texture.mapping=T.EquirectangularReflectionMapping;
  texture.needsUpdate=true;
  return texture;
}

function finishGrain() {
  // A tiny repeatable variation in clear-coat roughness breaks up long highlights.
  let seed=313;
  const pixels=new Uint8Array(64*64*4);
  for(let i=0;i<pixels.length;i+=4) {
    seed=seed*16807%2147483647;
    pixels.set([255,185+seed%71,255,255],i);
  }
  const map=new T.DataTexture(pixels,64,64);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.magFilter=T.LinearFilter;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.generateMipmaps=true;
  map.needsUpdate=true;
  return map;
}

// the same model built a step at a time (stepsCar), so a page can spread the work over a few pictures, or all at once (buildCar)
export const buildCar = (kits = false) => finish(stepsCar(kits));
export function* stepsCar(kits = false) {
  const root = new T.Group(), body = new T.Group(), shellGroup = new T.Group(); yield;
  root.name='Vector GT'; root.userData.modular=true; root.add(body); body.add(shellGroup); shellGroup.position.y=-RIDE; yield;
  const {add,finish} = batch(shellGroup); yield;
  const envMap=studio(); yield;
  const lacquer=(color,metalness,roughness,clearcoat,clearcoatRoughness,envMapIntensity)=>
    new T.MeshPhysicalMaterial({color,metalness,roughness,clearcoat,clearcoatRoughness,
      envMap,envMapIntensity,side:T.DoubleSide}); yield;
  const graphite=lacquer(0x323742,.51,.39,.4,.29,.49); yield;
  const lip=metal(0x555e70,.67,.29), steel=metal(0x9099a7,.83,.22); yield;
  const glass=lacquer(0x101525,.68,.095,.98,.056,.29); yield;
  const visor=lacquer(0x889bb7,.86,.09,1,.047,1.38); yield;
  const carbon=metal(0x14161c,.32,.4), cavity=metal(0x060709,.04,.73); graphite.userData.body=carbon.userData.body=true; yield; // body: what the player's paint goes on (coat.js)
  const gold=metal(0xd0a75d,.62,.26); yield;
  const tail=metal(0x8a0916,.12,.19), stop=metal(0x4e0410,.31,.23); yield;
  tail.emissive.set(0xff0414); stop.emissive.set(0xff0210); yield;
  const light=new T.MeshBasicMaterial({color:0xe4faff,side:T.DoubleSide}); yield;
  const box=(m,w,h,d,x,y,z,r)=>add(m,bevelBox(w,h,d,r),x,y,z); yield;
  const strip=(m,P,r)=>add(m,pipe(P,r)); yield;
  const hull = bodyRows(); yield;
  const skinGeo=surface(hull), uv=[]; yield;
  for(const row of hull) for(const [x,y,z] of row) uv.push(6*(x+Math.sign(x)*(.8-y)*.48),z*6); yield;
  skinGeo.setAttribute('uv',new T.Float32BufferAttribute(uv,2)); yield;
  const coat=graphite.clone(); yield;
  coat.clearcoatRoughnessMap=finishGrain(); yield;
  const paint = new T.Mesh(skinGeo,coat); yield;
  paint.castShadow=paint.receiveShadow=true; yield;
  shellGroup.add(paint); yield;
  // The floor and the crash frame stay when the ends come off.
  const floor=batch(shellGroup), stood=shellGroup.children.length; yield;
  floor.add(cavity,bevelBox(1.245,.302,3.6,.07),0,.31,-.02); yield;
  floor.add(carbon,bevelBox(1.74,.076,2.05,.025),0,.126,0); yield;
  for(const e of [-1,1]) for(const z of [-1.43,1.42]) for(const y of [.3,.42])
    floor.add(steel,new T.CylinderGeometry(.018,.018,.24,10).rotateZ(Math.PI/2),e*.66,y,z+(y>.4?.09:-.09)); yield;
  floor.finish(); yield;
  for(const o of shellGroup.children.slice(stood)) tag(o,'Cabin'); yield;

  // The mirrored windscreen reaches down into the folded nose. A black
  // perimeter remains visible between the glass and the satin roof rails.
  const canopy=shell([
    [-1.898,.17,.012,0,.545,2.1],[-1.57,.566,.058,0,.592,2.5],
    [-1.18,.702,.14,0,.692,2.65],[-.62,.791,.237,0,.832,3.15],
    [-.036,.803,.278,0,.915,3.35],[.503,.75,.252,0,.907,3.25],
    [1.07,.689,.186,0,.86,3],[1.688,.616,.12,0,.824,2.94],
    [2.17,.465,.05,0,.793,3.3]
  ]); yield;
  add(glass,skin(canopy,{nv:60,na:68})); yield;
  add(visor,panel(canopy,t=>[20+14*t,160-14*t],{v0:.031,v1:.492,lift:.002,thick:.004,nv:36,na:36})); yield;
  add(graphite,panel(canopy,t=>[36-18*t,144+18*t],{v0:.502,v1:.995,thick:.014,nv:34})); yield;
  add(glass,panel(canopy,()=>[78,102],{v0:.491,v1:.643,lift:.016,thick:.003,na:10})); yield;

  // Carry the curvature of the last body section down over each end.
  // The tail recedes under its light ribbon and flares around the diffuser.
  function fascia(row,back) {
    const span=row.slice(12,-12);
    return surface(samples(16,t=>span.map(([x,y,z])=>{
      const u=Math.abs(x)/(back?1.054:.924);
      const lower = back ? .185 + .126*u*u : .143;
      const recess=back ? -.104*smooth(t*1.95)+.068*smooth((t-.52)*2.1) : .062*Math.sin(t*Math.PI);
      return [x*(1-.048*t*t),mix(y,lower,t),z+recess-(back ? .055 : 0)];
    })));
  }
  // Wrap the valance underneath the recessed grille, sealing the corners
  // between the fender returns, exhaust surround and diffuser.
  add(carbon,skin(shell([
    [1.842,.801,.132,0,.267,3.5],[2.048,1.027,.162,0,.298,4.6],
    [2.191,1.046,.151,0,.312,4.8],[2.296,.888,.117,0,.288,4],
    [2.366,.556,.097,0,.274,3.5],[2.391,.18,.061,0,.266,3]
  ]),{nv:23,na:40})); yield;
  add(carbon,fascia(hull.at(-1),true)); yield;
  add(cavity,fascia(hull[0],false)); yield;
  add(carbon,grid(10,48,(t,u)=>{
    const x=(u*2-1)*.966;
    return [x,.101+.093*t+.057*x*x,1.94+t*(.565-.203*x**4)];
  })); yield;
  add(carbon,grid(8,48,(t,u)=>{
    const x=(u*2-1)*1.017;
    return [x,.11+.034*t+.016*x*x,-2.04-t*(.488-.182*x**4)];
  })); yield;

  for(const e of [-1,1]) {
    const side=P=>P.map(([x,y,z])=>[e*x,y,z]);
    const line=(m,P,r)=>strip(m,side(P),r);
    const angles=(a,b)=>e===1?[a,b]:[180-b,180-a];
    const patch=(m,points)=>{
      const p=side(points), pos=[];
      for(let j=1;j<p.length-1;j++) pos.push(...p[0],...p[j],...p[j+1]);
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      g.computeVertexNormals();
      add(m,g);
    };
    const blade=(m,a,b,r1,r2=r1)=>patch(m,[
      [a[0],a[1]-r1,a[2]],[a[0],a[1]+r1,a[2]],
      [b[0],b[1]+r2,b[2]],[b[0],b[1]-r2,b[2]]]);
    add(graphite,panel(canopy,t=>angles(19+13*t,23+14*t),{v0:.14,v1:.514,thick:.013,na:5}));
    add(graphite,panel(canopy,t=>angles(1,41),{v0:.546,v1:.985,thick:.013,na:12}));
    // Six tapering extraction slots on the engine cover.
    for(let i=0;i<3;i++) {
      const start=.657+i*.092;
      add(cavity,panel(canopy,t=>angles(51+2*i+t*6,86-t*2),{
        v0:start,v1:start+.072,lift:.016,thick:.006,na:9,nv:6}));
      add(lip,panel(canopy,t=>angles(51+2*i,86),{
        v0:start,v1:start+.006,lift:.022,thick:.005,na:9,nv:2}));
    }
    for(const i of [0,1]) {
      const r=archRadius[i], z0=axleZ[i], h=wheelY[i];
      const arch=samples(38,t=>{
        const angle=t*Math.PI,z=z0+r*Math.cos(angle);
        return [station(z)[1]-.023,h+r*Math.sin(angle),z];
      });
      line(carbon,arch,.012);
      add(cavity,surface(arch.map(([x,y,z])=>[[e*x,y,z],[e*.724,y-.123,z]])));
      add(cavity,drum(r-.107,.054,.012,48),e*.682,h-.061,z0);
    }

    // Floating shoulder planes form the leading and trailing edges of
    // the side duct. Their creases meet at the narrow waist of the door.
    const shoulder=[1.115,.925,1.065], waist=[1.008,.532,-.46];
    patch(graphite,[[.732,1.023,.656],[.869,.97,1.341],shoulder,waist,[.79,.772,-.643]]);
    patch(graphite,[[.866,.97,1.341],[.773,.94,1.958],[1.079,.873,2.124],[1.161,.865,1.48],shoulder]);
    patch(carbon,[[.792,.786,-.72],[.769,.784,.461],[.732,1.023,.656],waist]);
    patch(cavity,[waist,shoulder,[1.122,.719,.947],[1.097,.414,.879],[.989,.24,.558],[.965,.251,-.648]]);
    patch(carbon,[[.971,.239,-.862],[1.098,.389,.879],[1.108,.144,.967],[1.049,.123,-.938]]);
    patch(graphite,[[1.059,.147,-.93],[1.049,.212,-.602],[1.099,.223,.61],[1.116,.279,.89],[1.103,.137,.925]]);
    blade(lip,[1.072,.143,-.93],[1.119,.151,.873],.004,.011);
    patch(graphite,[[.928,.835,-1.16],[1.067,.783,-1.019],waist,[.775,.773,-.642]]);
    patch(carbon,[[1.07,.774,-1.021],[1.044,.247,-.938],waist]);
    blade(light,[1.134,.592,1.931],[1.116,.563,2.118],.01,.006);
    // A thin trim line follows the glass down the A pillar.
    add(carbon,panel(canopy,t=>angles(18+13*t,19.5+13*t),{
      v0:.18,v1:.503,lift:.012,thick:.005,na:3}));
    add(carbon,panel(canopy,t=>angles(0,32+3*t),{
      v0:.529,v1:.547,lift:.012,thick:.009,na:10,nv:3}));

    // The front is a long central spear flanked by two high wheel pods.
    const tip=[0,.404,-2.554], corner=[.984,.454,-2.331], ridge=[.758,.723,-1.831];
    patch(graphite,[tip,[0,.596,-1.705],[.528,.699,-1.42],ridge,[.475,.497,-2.394]]);
    patch(graphite,[tip,[.475,.497,-2.394],corner]);
    patch(graphite,[[.528,.699,-1.42],[.692,.849,-.891],[.984,.877,-1.424],ridge]);
    patch(carbon,[[.276,.625,-1.659],[.451,.787,-1.207],[.57,.7,-1.339]]);
    patch(graphite,[[.77,.717,-1.84],[.942,.867,-1.57],[1.066,.806,-1.797],corner]);
    const eye=[.408,.486,-2.452],upper=[.902,.681,-2.135],lower=[.972,.47,-2.358];
    patch(cavity,[eye,upper,lower]);
    patch(glass,[eye,[.774,.59,-2.286],lower]);
    patch(graphite,[upper,eye,ridge,[.875,.796,-1.815]]);
    patch(graphite,[upper,[.875,.796,-1.815],[1.069,.808,-1.799],corner,lower]);
    blade(light,[.539,.51,-2.448],[.827,.574,-2.329],.003,.009);
    blade(light,[.648,.501,-2.431],[.807,.538,-2.367],.002,.008);
    blade(light,[.788,.609,-2.267],[.866,.65,-2.209],.009,.013);
    patch(carbon,[tip,corner,[.944,.175,-2.322],[.496,.211,-2.47],[.331,.135,-2.535],[0,.13,-2.542]]);
    patch(cavity,[[.099,.341,-2.541],[.88,.409,-2.397],[.733,.216,-2.458],[.475,.261,-2.518],[.329,.143,-2.544],[.099,.136,-2.551]]);
    patch(graphite,[[.661,.374,-2.456],[.956,.408,-2.364],[.871,.298,-2.412]]);
    patch(carbon,[corner,[1.033,.366,-2.132],[.994,.14,-2.093],[.944,.175,-2.322]]);
    patch(graphite,[corner,[1.069,.808,-1.799],[1.033,.366,-2.132]]);
    patch(carbon,[[.331,.135,-2.535],[.496,.211,-2.47],[.944,.175,-2.322],[.99,.125,-2.238],[.301,.115,-2.5]]);
    const splitter=[[0,.124,-2.562],[.301,.126,-2.559],[.458,.235,-2.528],[.586,.143,-2.498],[.954,.154,-2.369]];
    splitter.slice(1).forEach((p,i)=>blade(lip,splitter[i],p,.006));
    // Original inset chevron badge.
    patch(carbon,[[0,.461,-2.342],[.062,.502,-2.206],[.057,.513,-2.172],[0,.518,-2.17]]);
    blade(gold,[0,.466,-2.345],[.056,.507,-2.206],.005,.006);
    blade(gold,[0,.518,-2.178],[.056,.515,-2.192],.004);
    blade(gold,[0,.483,-2.294],[.022,.501,-2.233],.006,.009);

    // Smoked rear mask, narrow red forked lamps and twin hexagonal outlets.
    const high=[.956,.849,2.362], low=[1.039,.494,2.31];
    const mask=[
      [[0,.828,2.47],[0,.486,2.47]],[[.572,.871,2.435],[.631,.412,2.427]],
      [high,low]
    ];
    add(cavity,surface(mask.map(side)));
    patch(graphite,[high,[1.067,.851,2.179],[1.105,.54,2.134],low]);
    patch(carbon,[low,[1.105,.54,2.134],[1.067,.266,2.165],[.898,.214,2.3]]);
    patch(graphite,[[0,.828,2.47],[0,.871,2.297],[.573,.894,2.247],[.572,.871,2.435]]);
    patch(graphite,[[.572,.871,2.435],[.573,.894,2.247],[.944,.893,2.049],high]);
    // Split the light strips where they wrap over the two planes of the mask.
    const fork=[.799,.751,2.404], elbow=[.581,.745,2.443];
    blade(tail,[.304,.737,2.46],elbow,.006,.009);
    blade(tail,elbow,fork,.009,.012);
    blade(tail,fork,[.931,.834,2.373],.013,.005);
    blade(tail,fork,[.922,.662,2.371],.013,.008);
    blade(tail,[.922,.662,2.371],[.978,.622,2.35],.008,.005);
    blade(stop,[.307,.726,2.459],[.581,.734,2.442],.004,.006);
    blade(stop,[.581,.734,2.442],[.794,.739,2.404],.006,.008);
    // Deep diffuser, cut back between the tyre shoulders.
    patch(carbon,[[0,.478,2.47],[.237,.474,2.465],[.63,.41,2.435],[1.041,.497,2.312],
      [.898,.214,2.3],[.236,.116,2.466],[0,.099,2.465]]);
    blade(lip,[.227,.484,2.478],[.632,.415,2.449],.006);
    blade(lip,[.632,.415,2.449],[1.043,.497,2.317],.006);
    for(const x of [.156,.341,.583,.804]) {
      const rear=2.527-.193*x*x;
      add(carbon,cutPlate([[1.88,.118],[rear-.12,.091],[rear,.134],[rear-.054,.377],[2.08,.295]],.021,.004),e*x);
    }
    const port=[[.104,.545],[.064,.601],[.122,.659],[.309,.657],[.366,.602],[.307,.542]];
    patch(cavity,port.map(([x,y])=>[x,y,2.482]));
    const loop=port.concat([port[0]]);
    add(steel,surface(loop.map(([x,y])=>[[e*x,y,2.503],[e*(.211+(x-.211)*.91),.6+(y-.6)*.86,2.503]])));
    add(carbon,surface(loop.map(([x,y])=>[[e*x,y,2.503],[e*x,y,2.415]])));
    blade(steel,[0,.723,2.48],[.052,.759,2.478],.006,.009);
  } yield;
  finish(); yield;

  // The low air brake sits between the rear haunches until braking.
  const wing=tag(new T.Group(),'Wing'); shellGroup.add(wing); wing.position.set(0,.88,2.055); yield;
  const aero=batch(wing); yield;
  const blade=grid(6,28,(v,u)=>{
    const x=2*u-1;
    return [.64*x,.018*x*x-.013*v+.008*Math.sin(Math.PI*v),.261*v-.083*x*x];
  }); yield;
  aero.add(graphite,blade); yield;
  aero.add(carbon,pipe(samples(20,t=>{
    const x=t*2-1;
    return [.64*x,.018*x*x-.014,.261-.083*x*x];
  }),.006)); yield;
  aero.finish(); yield;
  // The whole front and the cover over the engine lift away in one piece each.
  yield* taking(root,'Front',[[[0,0,-1],1.02]],{gap:.004}); yield;
  yield* taking(root,'Engine cover',[[[0,1,0],.56-RIDE],[[0,0,1],.62],[[0,0,-1],-2.02]],{gap:.004}); yield;
  pack(shellGroup,'Battery',[0,.515,-1.42],{w:.86,h:.085,l:.66,up:true},kits); yield;
  {const B=unit(shellGroup,'Engine',[0,.585,1.2]);
    for(const e of [-1,1]) motor(B,[e*.19,-.01,.05],.115,.72);
    brain(B,[0,.10,-.05],.22,.06,.5); B.box('steel',.78,.03,.9,[0,-.125,0]);
    B.cyl('steel',.03,.03,.7,[0,0,.44],[0,0,Math.PI/2]);
    bolts(B,[[-.36,-.10,-.41],[.36,-.10,-.41],[-.36,-.10,.41],[.36,-.10,.41]],.02);B.done();} yield;
  {const B=unit(shellGroup,'Cabin');for(const e of [-1,1])socket(B,[e*.5,.33,-1.80],.06);
    B.box('dark',1.3,.30,.03,[0,.58,.66]);B.done();} yield;


  const rubber=metal(0x16161a,.025,.69); yield;
  const rim=lacquer(0x22242b,.76,.25,.55,.19,.54); yield;
  const wheels=AXLES.map(([x],i)=>{
    const e=Math.sign(x), r=wheelY[i>>1], face=i<2?.186:.209, bead=r-.065;
    const hub=new T.Group(), rotor=new T.Group();
    root.add(hub); hub.add(rotor);
    const spinning=batch(rotor), fixed=batch(hub);
    const lathe=(m,points)=>spinning.add(m,new T.LatheGeometry(
      points.map(([radius,d])=>new T.Vector2(radius,e*d)),64).rotateZ(-Math.PI/2));
    const band=(radius,thick,material,depth)=>spinning.add(material,
      new T.TorusGeometry(radius,thick,6,64).rotateY(Math.PI/2),e*depth);
    // Rounded slick shoulders and two narrow rain grooves in the tread.
    const section=[[bead,face-.009],[bead+.011,face],[r-.037,face+.002],
      [r-.019,face-.004],[r-.006,face-.018],[r-.001,face-.037],
      [r,.065],[r-.009,.062],[r-.009,.057],[r,.054]];
    lathe(rubber,[...section,...section.slice().reverse().map(([r,d])=>[r,-d])]);
    band(bead+.02,.0019,rubber,face+.002);
    lathe(rim,[[bead,-face],[bead,face-.009],[bead+.004,face],
      [bead-.008,face+.006],[bead-.018,face],[bead-.024,face-.047],[bead-.024,-face]]);
    band(bead-.005,.0026,lip,face+.006);
    spinning.add(cavity,drum(bead-.016,.021,.005,48),e*(face-.132));
    spinning.add(carbon,drum(bead-.058,.018,.005,48),e*(face-.104));
    fixed.add(lip,bevelBox(.036,.163,.058,.01),e*(face-.075),0,.204);
    for(let j=0;j<5;j++){
      const a=j*Math.PI*2/5;
      for(const fork of [-1,1]) {
        const spoke=(v,u)=>{
          const radius=mix(.041,bead-.013,v);
          const theta=a+.22*v+fork*(.039+.11*v*v)+(u-.5)*(.032-.013*v)/radius;
          return [e*(face-.071+.073*v**.68-.009*Math.abs(u*2-1)),radius*Math.cos(theta),radius*Math.sin(theta)];
        };
        spinning.add(rim,grid(9,4,spoke));
      }
    }
    spinning.add(rim,drum(.067,.059,.009,32),e*(face-.076));
    spinning.add(gold,drum(.027,.018,.005,12),e*(face-.042));
    band(.05,.002,lip,face-.046);
    spinning.finish(); fixed.finish();
    return {hub,rotor};
  }); yield;
  return {root,body,wing,tail,stop,wheels};
}


export function poseCar(car,c) {
  car.body.position.fromArray(c.p);
  car.body.rotation.set(c.pitch,c.yaw,c.roll,'YXZ');
  car.wing.rotation.x = -c.flap*.81;
  car.tail.emissiveIntensity = 1.65 + c.brake * 1.3;
  car.stop.emissiveIntensity = c.brake * 4.5;
  car.wheels.forEach(({hub,rotor},i)=>{
    const w=c.legs[i];
    hub.position.fromArray(w.foot);
    hub.position.y += w.r;
    const steer = i<2 ? Math.atan(Math.tan(c.steer)/(1-AXLES[i][0]*Math.tan(c.steer)/2.85)) : 0;
    hub.rotation.set(0,c.yaw-steer,-Math.sign(AXLES[i][0])*.025,'YXZ');
    rotor.rotation.x = -w.spin;
  });
}
