// Trim the uphill side of the block to the inside of each occupied plinth.
// Only the Suburbs page builds these terrain sheets in world coordinates.
// Split triangles crossing a wall so the garden outside keeps its grade.
import {VERT as V, INDEX as I, MESH} from '../meshes.js';

function trim(poly, pad) {
  const outside=[];
  for (const side of pad.planes) {
    const keep=[],cut=[];
    let a=poly.at(-1),da=side(a);
    for (const b of poly) {
      const db=side(b);
      if ((da>0)!==(db>0)) {
        const t=da/(da-db);
        const id=V.length/6;
        for(let k=0;k<6;k++)V.push(V[a*6+k]+(V[b*6+k]-V[a*6+k])*t);
        keep.push(id);cut.push(id);
      }
      (db>0?keep:cut).push(b);
      a=b;da=db;
    }
    if(keep.length>=3)outside.push(keep);
    if(cut.length<3)break;
    poly=cut;
  }
  return outside;
}
export function foundations(world){
  const pads=[];
  function add(f,half,a,b,offset=0){
    const mid=(a+b)/2, [x,z]=f.at(offset,mid), c=Math.cos(f.a),s=Math.sin(f.a);
    const depth=(b-a)/2,ex=Math.abs(c)*half+Math.abs(s)*depth,ez=Math.abs(s)*half+Math.abs(c)*depth;
    const planes=[1,-1].flatMap(q=>[
      id=>q*((V[6*id]-x)*c-(V[6*id+2]-z)*s)-half,
      id=>q*((V[6*id]-x)*s+(V[6*id+2]-z)*c)-depth
    ]);
    pads.push({x,z,c,s,half,depth,ex,ez,planes,y:f.y});
  }
  for (const f of world.interiors) {
    if(f.volume){
      add(f,f.volume.w*.5-.069,f.volume.back+.081,3.46);
      // Cut through to the service threshold. The channel and flanking
      // curbs cover the junction with the remaining pavement.
      if(f.receiving){
        const {start,x,gate}=f.receiving;
        // Tuck 12 mm of asphalt below the upper end of the ramp. Cutting
        // exactly at the first vertex can leave a sub-millimetre crack.
        const lap=start+.012;
        add(f,(x+.164-lap)/2,gate-1.641,gate+1.641,(lap+x+.164)/2);
      }
      // The shop window projects beyond the long wall. Cut back only
      // the apron inside its three plinths, retaining the outer footway.
      const wing=f.volume.alder;
      if(wing){
        const l=f.volume.w/2-.115,r=wing.right+.068;
        add(f,(r-l)/2,wing.rear-.066,wing.front+.066,(r+l)/2);
        add(f,1.274,f.volume.back-6.601,f.volume.back+.109,wing.door);
      }
    }
    else{
      add(f,4.071,-3.54,3.453);
      if(f.extra)add(f,2.931,-3.6-f.extra+.081,-3.53);
    }
  }
  // The valley mesh sits 1.6 m below the occupied suburb. Keep it as the
  // subgrade, removing just the lawn, path and paved top sheets.
  let changed=0;
  for(const name of ['tar','court','lawn','walk','drive','turf','brickpave','gravel']){
    const mesh=MESH[name];
    if(!mesh)continue;
    const first=I.length;
    let hit=false;
    for(let i=mesh.first;i<mesh.first+mesh.count;i+=3){
      const a=I[i],b=I[i+1],c=I[i+2],x=6*a,y=6*b,z=6*c;
      const x0=Math.min(V[x],V[y],V[z]),x1=Math.max(V[x],V[y],V[z]);
      const z0=Math.min(V[x+2],V[y+2],V[z+2]),z1=Math.max(V[x+2],V[y+2],V[z+2]);
      let pieces;
      for(const p of pads){
        if(x0>p.x+p.ex||x1<p.x-p.ex||z0>p.z+p.ez||z1<p.z-p.ez)continue;
        if(p.planes.some(test=>test(a)>0&&test(b)>0&&test(c)>0))continue;
        pieces=(pieces||[[a,b,c]]).flatMap(poly=>trim(poly,p));
      }
      if(!pieces){I.push(a,b,c);continue;}
      hit=true;changed++;
      for(const poly of pieces)for(let k=2;k<poly.length;k++){
        const a=6*poly[0],b=6*poly[k-1],c=6*poly[k];
        if(Math.abs((V[b]-V[a])*(V[c+2]-V[a+2])-(V[c]-V[a])*(V[b+2]-V[a+2]))>1e-8)
          I.push(poly[0],poly[k-1],poly[k]);
      }
    }
    if(hit){
      // Reuse the old index span when a cut doesn't require extra triangles.
      const count=I.length-first;
      if(count<=mesh.count){I.copyWithin(mesh.first,first); I.length=first;}
      else mesh.first=first;
      mesh.count=count;
    }else I.length=first;
  }
  world.foundationCuts=changed;
  const at=world.plan.ground.at;
  world.foundationGround=(x,z)=>{
    const ground=at(x,z)?.y??-400;
    for(const p of pads){
      const u=x-p.x,v=z-p.z;
      if(Math.abs(u)>p.ex||Math.abs(v)>p.ez)continue;
      if(Math.abs(u*p.c-v*p.s)<p.half&&Math.abs(u*p.s+v*p.c)<p.depth)
        return Math.min(ground,p.y-.23);
    }
    return ground;
  };
}
