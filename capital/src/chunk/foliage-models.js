import {makeLawnMeshes} from './foliage-lawn.js';
import {shadeClusters} from './foliage-volume.js';
import {MESH,lay} from '../meshes.js';
import {registerCrown,OVAL,LANCE,NEEDLE,TURF,OATS,FERN} from './foliage-atlas.js';
const {sin,cos,sqrt,hypot,PI,min}=Math;
const plus=(p,q,r=1)=>p.map((e,i)=>e+r*q[i]);
const times=(p,k)=>p.map(e=>e*k);
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
const unit=p=>times(p,1/(hypot(...p)||1));
const radial=(a,r,y=0)=>[sin(a)*r,y,cos(a)*r];
const rand=s=>()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296);
const gold=2.39996323;
const up=[0,1,0];

// Each mesh combines a tapered skeleton with asymmetric, bent sprays.
// In the two-sided cutout path a single face is visible from both sides.
function model(name){
  const F=[];
  function branch(path,radii,n,flute=0){
    let ring,U;
    path.forEach((p,j)=>{
      const axis=unit(plus(path[j+1]||p,path[j-1]||p,-1));
      if(!U)U=Math.abs(axis[1])>.8?[1,0,0]:up;
      const V=unit(cross(axis,U));U=cross(V,axis);
      const next=[];
      for(let i=0;i<n;i++){
        const a=i*2*PI/n,theta=a+p[1]*1.31;
        const N=plus(times(U,cos(a)),V,sin(a));
        const R=radii[j]*(1+flute*(sin(5*theta)+.44*cos(7*theta)));
        next.push([plus(p,N,R),N]);
      }
      if(ring)for(let i=0;i<n;i++){
        const k=(i+1)%n;
        const face=[ring[i],ring[k],next[k],next[i]];
        F.push({P:face.map(e=>e[0]),N:face.map(e=>e[1])});
      }
      ring=next;
    });
  }
  function spray(kind,p,q,span,bow,segments=1){
    let row;
    const twist=(kind===NEEDLE?.20:.37)*sin(37*q[0]+19*p[1]+29*q[2]);
    for(let i=0;i<=segments;i++){
      const t=i/segments;
      const center=plus(plus(p,plus(q,p,-1),t),up,4*t*(1-t)*bow);
      // Curl opposite edges in different directions, held at the stem.
      // This gives a real twist in silhouette without subdividing the cards.
      const half=times(span,1-.09*t);
      half[1]+=hypot(span[0],span[2])*twist*t;
      const uv=(x,y)=>[x,1-y,8+kind],a=plus(center,half,-1),b=plus(center,half);
      if(row)F.push({P:[row[0],row[1],b,a],N:[uv(0,row[2]),uv(1,row[2]),uv(1,t),uv(0,t)]});
      row=[a,b,t];
    }
  }
  function finish(){
    if(/[0-2]$/.test(name))shadeClusters(F);
    // Encode the intermediate level in the free range above the layer IDs.
    // Duplicate shared normals here so branch and blade tips stay intact.
    if(/Middle[0-2]$/.test(name))for(const f of F)f.N=f.N.map(([x,y,z])=>[x,y,z+64]);
    if(/Close[0-2]$/.test(name)){
      const first=registerCrown(name,F),far=name.replace('Close','Far');
      const views=[];
      for(let axis=0;axis<3;axis++){
        const P=[],N=[];
        for(const [u,v] of [[0,1],[1,1],[1,0],[0,0]]){
          const a=(u-.5)*1.22,b=(.5-v)*1.22;
          P.push(axis===0?[a,.5+b,0]:axis===1?[0,.5+b,a]:[a,.66,b]);
          N.push([u,v,8+first+axis]);
        }
        views.push({P,N});
      }
      lay(far,views);MESH[far].botanical=true;
    }
    lay(name,F);
    MESH[name].botanical=true;
  }
  return {F,spray,branch,finish};
}
export function grow(name,seed,pine,mid=false){
  const {branch,spray,finish}=model(name);
  const rnd=rand(seed),spin=rnd()*2*PI;
  const variant=Math.floor(seed/15747)%3;
  // Independent seeds keep the trunk and main fork identical across LODs.
  if(!mid){
    const jitter=rand(seed^7791);
    for(let i=0;i<7;i++){
      const a=spin+i*.898+.23*jitter();
      branch([radial(a,.016,.071+.039*jitter()),radial(a,.041,.026),radial(a+.32*jitter(),.073+.033*jitter(),-.014)],
        [.016,.014,.003],4);
    }
  }
  if(pine){
    branch([[0,-.035,0],[0,.055,0],[0,.36,0],[0,1,0]],[.055,.036,.024,.004],mid?5:16,.054);
    // The topmost shoots grow toward the leader, above the older whorls.
    for(let i=0;i<7;i++){
      const a=spin+i*gold;
      spray(NEEDLE,[0,.864,0],radial(a,.018+.006*i,1.023-.014*i),
        radial(a+PI/2,.032),0);
    }
    for(let j=0;j<10;j++){
      const count=10-Math.floor(j*.78),h=.284+.074*j;
      for(let i=0;i<count;i++){
        const a=i*2*PI/count+gold*j+spin+.24*rnd();
        const r=(.46-.04*j)*(.74+.34*rnd());
        const level=h+.063*(rnd()-.5);
        const root=[0,level+.026,0],tip=radial(a,r,level-r*(.11+.33*rnd()));
        const side=radial(a+PI/2,r*.34);
        if(!mid)branch([root,radial(a,r*.45,level+.022),tip],[r*.022,r*.012,.0009],3);
        spray(NEEDLE,root,tip,side,r*.09,mid?1:2);
        for(const q of [-1,1]){
          const base=plus(root,plus(tip,root,-1),.24);
          const end=plus(tip,radial(a+q*1.83,r*.26,-r*.16));
          spray(NEEDLE,base,end,radial(a+PI/2,r*.185,r*q*.144),r*.056,mid?1:2);
        }
      }
    }
  }else{
    const fork=radial(spin,.015,.314),leader=radial(spin+.64,.042,.653);
    const top=radial(spin,.032,.868);
    branch([[0,-.036,0],[0,.051,0],radial(spin,-.006,.17),fork,leader,top],
      [.052,.034,.031,.027,.015,.006],mid?6:16,.077);
    function crown(root,r,angle,id){
      const roll=rand(seed+id*7087);
      for(let k=0;k<(mid?6:13);k++){
        const a=angle+k*gold+.39*roll();
        const pitch=.17+1.16*sin(1.87*k+angle)*(.65+.35*roll());
        const length=r*(.84+.44*roll())*(mid?1.13:1);
        const end=plus(root,radial(a,length*cos(pitch),length*sin(pitch)*.74));
        const tilt=roll()-.5;
        const width=r*(mid?.71:.51)*(.81+roll()*.34);
        const side=radial(a+PI/2,width,tilt*width*1.56);
        const kind=variant===2||roll()<.15?LANCE:OVAL;
        spray(kind,root,end,side,.13*r,mid?1:2);
        if(!mid && k%3===1){
          const bud=plus(root,plus(end,root,-1),.52);
          const tip=plus(bud,radial(a+.76,r*.68,-r*.22));
          spray(kind,bud,tip,radial(a+2.33,.27*r,.08*r),0);
        }
      }
    }
    for(let i=0;i<7;i++){
      const a=spin+i*gold+.49*rnd(),p=plus(fork,plus(leader,fork,-1),i*.158);
      const r=(.278-i*.013)*(.83+.28*rnd())*(variant===2?.89:1);
      const elbow=plus(p,radial(a-.22,r*.42,.093+rnd()*.045));
      const tip=plus(p,radial(a+.12,r,.162+.109*rnd()));
      const side=plus(elbow,radial(a-.77,r*.64,.045+.085*rnd()));
      branch([p,elbow,tip],[.016-i*.0009,.01,.004],mid?3:5);
      branch([elbow,side],[.008,.003],mid?3:4);
      crown(tip,.155+.043*rnd(),a,i*2);
      crown(side,.126+.044*rnd(),a+1.93,i*2+1);
    }
    crown(top,.178,spin,14);
  }
  finish();
}
// Compact shrubs use the same cutout, screen-size and far-view machinery.
export function bushModels(){
  if(MESH.bushClose0)return;
  for(const mid of [false,true]){
    const {spray,finish}=model('bush'+(mid?'Middle':'Close')+'0');
    const rnd=rand(45161);
    for(let i=0;i<(mid?18:46);i++){
      const a=gold*i+.38*rnd(),r=.085+.354*rnd();
      const tip=radial(a,r,.79-.74*r+.119*rnd());
      const side=radial(a+PI/2,mid?.202:.145,(rnd()-.5)*.18);
      spray(i%4===0?LANCE:OVAL,radial(a,r*.32,.056),tip,side,.092,mid?1:2);
    }
    finish();
  }
}
export const covers=['turfBlades','bankGrass','wildOats','bankFern'];
export function groundModels(){
  makeLawnMeshes(lay,MESH);
  MESH.turfBlades=MESH.turfBladesFar;
  for(const name of covers)if(name!=='turfBlades')for(const mid of [false,true]){
    const key=name+(mid?'Middle':'Close');
    if(MESH[key])continue;
    const {spray,F,finish}=model(key);
    if(name==='bankFern'){
      const rnd=rand(14091+FERN*683);
      // Short upright inner fronds, then a longer crown curving down.
      for(let i=0;i<(mid?5:10);i++){
        const a=i*gold+.49*rnd(),h=.64+.41*rnd(),age=(i*3%10)/9;
        const tip=radial(a,.175+.261*age+.04*rnd(),h*(.73-.45*age));
        spray(FERN,radial(a,.035,-.127),tip,radial(a+PI/2,mid?.146:.107),.145+.206*age,mid?2:3);
      }
    }else{
      // Tall verges share a field direction. Root position, blade yaw
      // and length vary independently, so the centre stays populated.
      const oats=name==='wildOats',rnd=rand(14091+(oats?OATS:TURF)*683);
      for(let i=0;i<(mid?14:40);i++){
        const a=gold*i+.52*rnd(), yaw=(rnd()-.5)*5.41+.28;
        const p=radial(a,.318*sqrt(rnd()),-.129);
        const h=(.49+.50*rnd())*(oats?.81:1),r=.042+.13*rnd();
        const lean=radial(yaw,r),side=radial(yaw+PI/2,(i<14?.013:.009)*(.73+.54*rnd()));
        const tip=plus(plus(p,lean),up,h+.129);
        const A=plus(p,side,-1),B=plus(p,side),n=unit(radial(yaw,.76,.64));
        if(i<14||i>=32)F.push({P:[A,B,tip,tip],N:[n,n,up,up]});
        else{
          const q=plus(plus(p,lean,.32),up,.63*(h+.129));
          const C=plus(q,side,.72),D=plus(q,side,-.72);
          F.push({P:[A,B,C,D],N:[n,n,n,n]},{P:[D,C,tip,tip],N:[n,n,up,up]});
        }
      }
      if(oats)for(let i=0;i<(mid?1:4);i++){
        const yaw=gold*i-.4,p=radial(yaw,.053+.042*i,-.116);
        const q=plus(p,radial(yaw,.064,.96+.047*sin(i*2.04)));
        const side=radial(yaw+PI/2,.004),n=unit(radial(yaw,.42,.69));
        const end=plus(q,radial(yaw,.051,.183)),neck=plus(q,radial(yaw,.018,.067));
        const A=plus(neck,side,-3.7),B=plus(neck,side,3.7);
        F.push({P:[plus(p,side,-1),plus(p,side),plus(q,side),plus(q,side,-1)],N:[n,n,n,n]},
          {P:[q,A,end,B],N:[n,n,up,n]});
      }
    }
    finish();
  }
  // Base shapes are used for range construction only. The eye and near
  // shadow select a cutout mesh. These plants never enter distant passes.
  for(const key of ['wildOats','bankFern'])MESH[key]=MESH[key+'Close'];
}

