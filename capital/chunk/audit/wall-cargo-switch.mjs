// B23 / T-072. Copy only into a private Wall 8 page, via wall-cargo-stage.
// Do not hide a range because its pivot, a nearby crate, or its rack is far.
import {replaceOnce} from './idle-city-base.mjs';

// This function is also run verbatim by wall-cargo-check on the Node scene.
export function cargoPilot(world,meshes,vertices,indices){
  const D=world.data, state={enabled:false,invalid:null,saved:0,maskedCalls:0,eligible:0};
  function require(ok,why){if(!ok)throw Error('Cargo trial: '+why)}
  const groups=new Map(),trucks=[],spare=[],base=D.length/12,expected={
    crate:['body','dark','stencil'],truck:['body','dark','glass','mark','lamp'],
    tarp:['body','dark'],missile:['body','dark','mark']
  };
  require(Number.isInteger(base)&&D instanceof Float32Array,'instance length');
  for(const d of world.draws){
    const name=/^arms_(crate|truck|tarp|missile)_(.*)$/.exec(d.mesh);
    if(!name)continue;
    require(expected[name[1]].includes(name[2])&&!meshes[d.mesh+'~'],'unrecognised finish');
    require(!d.mover&&d.live===undefined&&!d.room&&d.first>=0&&d.first+d.count<=base,'not fixed');
    const m=meshes[d.mesh];
    if(!groups.has(m))groups.set(m,{kind:name[1],key:d.mesh,ids:[],keep:[],hidden:0});
    const g=groups.get(m);
    require(g.key===d.mesh,'aliased mesh');
    for(let id=d.first;id<d.first+d.count;id++){
      g.ids.push(id);
      if(d.mesh==='arms_truck_body')trucks.push(id*12);
    }
  }
  require(groups.size===13&&trucks.length===209,'expected frozen Wall 8 cargo');
  // Match wall-arms.js A.truck. Aircraft stores, rack-mounted and crane loads
  // share the missile meshes. Match both rails, not just shape or elevation.
  function rail(i){
    for(const j of trucks){
      const s=D[j+4]/4,t=D[j+3],dx=D[i]-D[j],dz=D[i+2]-D[j+2];
      if(Math.abs(D[i+3]-t)>.00001||Math.abs(D[i+1]-D[j+1]-1.73*s)>.001)continue;
      const c=Math.cos(t),a=Math.sin(t),u=dx*c-dz*a,v=dx*a+dz*c;
      if(Math.abs(Math.abs(u)-.85*s)<.001&&Math.abs(v-1.4*s)<.001&&
        Math.abs(D[i+4]-1.5*s)<.001&&Math.abs(D[i+5]-1.5*s)<.001&&
        Math.abs(D[i+6]-10.5*s)<.001)return j+(u>0?1:0);
    }
    return -1;
  }
  // Inscribe one safe camera region around the two test lenses. Every vertex
  // of every targeted instance must remain >700 m away, even with maximum
  // shader scale jitter, rotation and a 2 cm floating-point margin.
  let limit=Infinity;
  for(const [m,g] of groups){
    const ext=[0,0,0],rails=new Set();
    for(let k=m.first;k<m.first+m.count;k++){
      const j=indices[k]*6;
      for(let q=0;q<3;q++)ext[q]=Math.max(ext[q],Math.abs(vertices[j+q]));
    }
    g.ids.sort((a,b)=>a-b);
    g.offset=base+spare.length;
    for(const id of g.ids){
      const i=id*12,flags=D[i+7];
      require(!(flags&(256|1024|32))&&![6,10].includes(flags&15),'dynamic flags');
      if(g.kind==='missile'){
        const key=rail(i);
        if(key<0){g.keep.push(id);spare.push(id);continue}
        require(!rails.has(key),'duplicate rail');
        rails.add(key);
      }
      const r=Math.hypot(ext[0]*(D[i+4]+.03),ext[1]*(D[i+5]+.01),ext[2]*(D[i+6]+.03));
      limit=Math.min(limit,Math.hypot(D[i],D[i+1]-14,D[i+2]-7300)-r-.02-700);
      g.hidden++;
    }
    if(g.kind==='missile'){
      require(rails.size===104&&g.keep.length===40,'payload count');
      for(const key of rails)require(rails.has(key^1),'incomplete rail pair');
    }
    require(g.hidden===({crate:1450,truck:209,missile:104,tarp:56})[g.kind],'cargo census '+g.key);
  }
  require(Number.isFinite(limit)&&limit>30,'unproved lens distance');
  // A single original call can interleave unrelated stores with truck loads.
  // Append only the unchanged survivors, preserving order and every byte.
  // This is a private GPU staging copy. Do not permute the original world.
  const data=new Float32Array(D.length+spare.length*12);
  data.set(D);
  spare.forEach((id,i)=>data.set(D.subarray(id*12,id*12+12),D.length+i*12));
  let hide=false;
  function begin(eye){
    state.saved=state.maskedCalls=state.eligible=0;
    const safe=Math.hypot(eye[0],eye[1]-14,eye[2]-7300)<limit;
    state.invalid=state.enabled&&!safe?'Outside verified cargo camera region':null;
    hide=state.enabled&&safe;
  }
  function submit(p,m,first,count){
    const g=groups.get(m),keep=g.keep;
    let lo=0,hi=0;
    while(lo<keep.length&&keep[lo]<first)lo++;
    hi=lo;
    while(hi<keep.length&&keep[hi]<first+count)hi++;
    const retained=hi-lo, delta=m.count/3*(count-retained);
    state.eligible+=delta;
    if(!hide||!delta){
      p.drawIndexed(m.count,count,m.first,0,first);
      return m.count/3*count;
    }
    // Zero-index draw is intentional. Do not credit a reduction in API
    // calls. For a partially retained draw use one compacted span.
    if(!retained)p.drawIndexed(0,count,m.first,0,first);
    else p.drawIndexed(m.count,retained,m.first,0,g.offset+lo);
    state.maskedCalls++;
    state.saved+=delta;
    return m.count/3*retained;
  }
  return {groups,begin,submit,state,data,spare,limit};
}
export function pilotSource(source){
  const create='const draws = drawRanges(world, MESH, VERT, meshIndices);';
  source=replaceOnce(source,create,create+'\n  const cargo = new URLSearchParams(globalThis.location.search).get("biome")==="wall" ? ('+cargoPilot.toString()+')(world,MESH,VERT,meshIndices) : null;\n  if(cargo)globalThis.__cargoTrial=cargo.state;');
  source=replaceOnce(source,'inst = buf(world.data,','inst = buf(cargo?.data ?? world.data,');
  const begin='const solids = (p, crowd, lod, keep) => {';
  source=replaceOnce(source,begin,begin+'\n      const cargoEye=keep===inView?cargo:null;\n      cargoEye?.begin(cam.eye);');
  return replaceOnce(source,
    'p.drawIndexed(pending.count, count, pending.first, 0, start);\n        batches++; drawn += pending.count / 3 * count;',
    'if(cargoEye?.groups.has(pending))drawn+=cargoEye.submit(p,pending,start,count);\n        else {p.drawIndexed(pending.count, count, pending.first, 0, start); drawn+=pending.count/3*count;}\n        batches++;');
}
