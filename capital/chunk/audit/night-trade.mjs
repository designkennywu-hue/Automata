// Isolated B16 T-042. Preserve the three views and every draw and lamp
// index. The two REED diagnosis variants change nothing else in B15.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {kit,facade} from './campus-arcade-forms.mjs';
import {ext} from './campus-west-mesh.mjs';
const read=name=>JSON.parse(readFileSync(new URL('../../'+name,import.meta.url)));
const {cos,sin,hypot}=Math;

function room(spec,K){
  // Keep the outer 4.29 x 3.50 m frame and the exact 2.91 x 1.82 m
  // glazed opening of the banded office. Its own native room material
  // now supplies a dim interior, print, furniture, pendant and curtain.
  const n=5563*12,[X,Y,Z,a,w,h,d,m]=spec.data.slice(n,n+8);
  assert(m===66&&Math.abs(w-4.29)<1e-8&&h===3.5&&d===.136);
  const s=cos(a),t=sin(a),y=Y-10;
  const b=K.station('10 LUNA',{at:(u,v)=>[X+s*u+t*v,Z-t*u+s*v]});
  for(const [low,high] of [[0,.84],[2.66,3.50]])b(-w/2,w/2,-d/2,d/2,y+low,y+high,'stone','frame');
  for(const [u,v] of [[-w/2,-1.455],[1.455,w/2]])b(u,v,-d/2,d/2,y+.84,y+2.66,'stone','jamb');
  b(-.035,.035,d/2,d/2+.044,y+.84,y+2.66,'ink','mullion');
  spec.data.splice(n,12,X,Y+.84,Z,a,2.91,1.82,d,7,1,.769,.525,.1851);
}

function wetWall(spec){
  // Existing hood source is 58 mm below the extractor. Throw along the
  // coloured side and rear panels, leaving the countertop out of the cone.
  const i=81*12;
  const {angle:a}=read('chunk/shots/city/B7/survey.json');
  assert.equal(spec.lights[i+4],3.03);
  const u=.736,v=Math.sqrt(1-u*u-.105**2),p=38.4;
  spec.lights.splice(i+3,9,3.26,p,.768*p,.492*p,1.35,u*cos(a)+v*sin(a),-.105,v*cos(a)-u*sin(a),.065);
}

function trough(K,f,m,D,H){
  // Recessed diffuser and thin bezel, all undersides flush with the matte
  // oak reveal. Keep the bright reflection and occluding tray off the
  // polished ceiling above the counter. No protruding fluorescent bar.
  const b=K.station('10 REED',{at:(u,d)=>f.at(m+u,D+d)});
  const panel=(x,X,z,Z,col,tag)=>b(x,X,z,Z,H-.062,H,col,tag);
  panel(-1.252,1.252,-1.946,-.77,'oak','soffit');
  panel(-1.252,1.252,-.237,-.115,'oak','soffit');
  for(const side of [-1,1]){
    const strip=(x,X,z,Z,col)=>panel(...(side<0?[-X,-x]:[x,X]),z,Z,col,'return');
    strip(1.08,1.252,-.77,-.237,'oak');
    strip(.96,1.08,-.77,-.237,'ink');
  }
  panel(-.96,.96,-.77,-.657,'ink','bezel');
  panel(-.96,.96,-.35,-.237,'ink','bezel');
  panel(-.96,.96,-.657,-.35,'lamp','diffuser');
}

export function trade(spec,{mode='final'}={}){
  assert(['fixtureOff','lightOff','final'].includes(mode));
  const final=mode==='final',i=80*12;
  assert.equal(spec.lights[i+4],5.86);
  if(mode==='lightOff'){
    spec.lights.fill(0,i+4,i+7);
    return {mode,silenced:[80]};
  }
  const p=read('research/campus-density.json').blocks[1].buildings[0].p;
  const f=facade([p[1],p[0],p[3],p[2]]),m=.505*f.length/3,D=.49*f.width,H=3.49;
  const slots=new Map();
  function donor(u,v,lo,hi){
    const [x,z]=f.at(m+u,D+v);
    slots.set([x,z,lo,hi].map(t=>Math.round(t*1e5)).join('/'),[u,v]);
  }
  for(const s of [-.884,.884])donor(s,-.51,H-.19,H);
  donor(0,-.5035,H-.316,H-.19);
  donor(0,-.5035,H-.35,H-.316);
  const buckets=[],byMesh=new Map();
  for(const d of spec.draws.filter(d=>d.mesh.startsWith('10Arcade'))){
    const old=spec.rails[d.mesh],keep=[],bucket={d,keep,removed:0,added:0};
    byMesh.set(d.mesh,bucket);buckets.push(bucket);
    for(let k=0;k<old.length;k+=6){
      const P=old[k].P;
      const avg=j=>P.reduce((n,q)=>n+q[j]*.25,0);
      const key=[d.x+avg(0),d.z+avg(2),d.y-10+P[0][1],d.y-10+old[k+1].P[0][1]].map(q=>Math.round(q*1e5)).join('/');
      if(slots.delete(key)){bucket.removed++;continue;}
      keep.push(...old.slice(k,k+6));
    }
  }
  assert(!slots.size,'REED donor missing '+[...slots.keys()]);
  if(final){
    // The diffuser moves up into the rebate. Cut off all upward throw.
    spec.lights[i+1]=10+H-.062-.041;
    spec.lights[i+11]=.04;
    wetWall(spec);
  }
  let proof;
  if(final){
    const temp={...spec,rails:{},draws:[],data:[]},K=kit(temp);
    room(spec,K);
    trough(K,f,m,D,H);
    K.base.push(...kit(spec).base);
    for(const {d,keep:F} of buckets){
      for(let j=0;j<F.length;j+=6){
        const p=F[j].P.map(([u,,v])=>[d.x+u,d.z+v]);
        K.base.push({p,lim:ext(p),y:d.y-10+F[j].P[0][1],h:d.y-10+F[j+1].P[0][1],tag:d.mesh+' '+j/6});
      }
    }
    proof=K.check();
    assert(!proof.faults.length&&!proof.loose.length,JSON.stringify(proof));
    K.emit();
    for(const r of temp.draws){
      const b=byMesh.get(r.mesh),d=b.d,delta=[r.x-d.x,r.y-d.y,r.z-d.z];
      const F=temp.rails[r.mesh];
      for(const face of F){
        const P=face.P.map(q=>q.map((v,j)=>v+delta[j]));
        d.r=Math.max(d.r,...P.map(q=>hypot(...q)+.02));
        b.keep.push({P,N:face.N});
      }
      b.added=F.length/6;
    }
  }
  const changed=[];
  for(const {d,added,removed,keep} of buckets)if(added||removed){
    spec.rails[d.mesh]=keep;changed.push({first:d.first,mesh:d.mesh,added,removed});
  }
  return {mode,changed,proof,lights:final?[80,81]:[],rows:final?[5563]:[],extra:0,
    extraTriangles:changed.reduce((n,v)=>n+12*(v.added-v.removed),0)};
}
