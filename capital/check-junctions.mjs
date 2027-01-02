import assert from 'node:assert/strict';
import {streetNetwork,buildJunctions,junctionMaterials} from './src/street-junctions.js';
import {buildSquare} from './src/square.js';
import {MESH,VERT,INDEX} from './src/meshes.js';
const road=(half,...p)=>({half,p});
const trunk=road(8.6,[-70,0],[70,0]);
const side=road(4,[0,7],[0,60]);
const test=(roads)=>{
  const names={};
  const stats=buildJunctions(roads,{flip:(m,...args)=>{
    assert(m==='streetcurb'||junctionMaterials[m]);
    assert(args.slice(0,4).flat().every(Number.isFinite));
    names[m]=(names[m]||0)+1;
  },put(){},reserve:{add(){}},y:()=>0});
  return {...stats,...names};
};
const T=test([trunk,side]);
assert.equal(T.crossings,1);
assert.equal(T.corners,2);
assert.equal(T.zebra,1);
assert.equal(T.terminal,3);
const X=test([trunk,road(8.6,[0,-60],[0,60])]);
assert.equal(X.keepClear,1);
assert.equal(X.corners,4);
assert.equal(X.zebra,4);
assert.equal(test([trunk,road(4,[-25,13],[60,13])]).crossings,0);
const bend=test([road(8.6,[580,5430],[563.6,5391.6]),road(8.6,[580,5430],[620,5430])]);
assert.equal(bend.bends,1);assert(bend.guide);
assert.equal(streetNetwork([trunk]).length,2);
console.log('T, four-way, parallel streets, closed ends and 580/5430 bend passed');
if(process.argv.includes('--city')){
  const {plan}=buildSquare();
  console.log(plan.deep.junctions,plan.outer.surfaceJunctions,plan.outer.caveJunctions);
  const sites=[[521.55,5265.26],[580,5430],[-2218.53,5320.59],[-2961,4911],[-3457,1810],[-1587,4065]];
  for(const [x,z] of sites){
    const counts={};
    for(const [name,{first,count}] of Object.entries(MESH)){
      const mat=Object.keys(junctionMaterials).find(m=>name.startsWith('streetc'+m+'_')||name.startsWith('streeto'+m));
      if(!mat)continue;
      for(let j=first;j<first+count;j+=3){
        const i=6*INDEX[j];
        assert(Number.isFinite(VERT[i]+VERT[i+1]+VERT[i+2]));
        if(Math.abs(VERT[i]-x)<50&&Math.abs(VERT[i+2]-z)<50)counts[mat]=(counts[mat]||0)+1;
      }
    }
    assert(counts.gutter && counts.kerbTop,'missing corner geometry near '+[x,z]);
    if(x===580)assert(counts.guide && counts.apron,'missing bend');
    console.log(x,z,counts);
  }
  const rails=plan.barriers.filter(b=>Math.abs(b.cx-521)<14&&Math.abs(b.cz-5265)<15);
  assert(rails.some(b=>b.y0>-319),'missing upper flyover rail');
  console.log('rails',rails.map(b=>[b.cx,b.cz,b.y0]));
  for(let z=5250;z<5280;z+=.25)for(const off of [-5.3,-2,0,2,5.3]){
    const x=523.3+(z-5273.1)*.24+off;
    assert(!rails.some(b=>b.y0<-319&&Math.abs((x-b.cx)*b.c-(z-b.cz)*b.s)<b.hw&&Math.abs((x-b.cx)*b.s+(z-b.cz)*b.c)<b.hd),'blocked lane '+[x,z]);
  }
}
