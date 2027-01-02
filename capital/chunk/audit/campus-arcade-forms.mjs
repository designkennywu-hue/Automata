// Convex shop sections with the native Court Walk grouping and finish LUT.
// Local s runs along the frontage, d into the building and y above pavement.
import assert from 'node:assert/strict';
import {area,edges,ext,dot,sub,apart,intersect,rect,mix,distance} from './campus-west-mesh.mjs';
import {cluster} from './court-cluster.mjs';
export const palette={
  ink:['paint',[.026,.055,.062]],bronze:['paint',[.615,.375,.142]],tin:['paint',[.108,.154,.15]],
  jade:['sign',[.024,.185,.159]],rice:['sign',[.97,.83,.586]],red:['sign',[.644,.085,.038]],blue:['sign',[.033,.081,.218]],
  oak:['wood',[.313,.153,.056]],stone:['stone',[.39,.359,.298]],slate:['stone',[.151,.181,.176]],
  brick:['stone',[.285,.155,.098]],lamp:['lit',[1,.723,.324]]
};
const kinds=['leaf','clay','soil','paint','wood','sign','lit','stone'];
const norm=([x,y,z])=>{const n=Math.hypot(x,y,z);return [x/n,y/n,z/n]};
const face=P=>{
  const [a,b,c]=P,s=b.map((q,i)=>q-a[i]),t=c.map((q,i)=>q-a[i]);
  const n=norm([s[1]*t[2]-s[2]*t[1],s[2]*t[0]-s[0]*t[2],s[0]*t[1]-s[1]*t[0]]);
  assert(n.every(Number.isFinite));
  return {P,N:[n,n,n,n]};
};
export function facade(p){
  const length=distance(p[0],p[3]),width=distance(p[0],p[1]);
  const at=(s,d)=>mix(mix(p[0],p[3],s/length),mix(p[1],p[2],s/length),d/width);
  return {at,length,width};
}
export function kit(spec){
  const blocks=[],lamps=[],base=[];
  for(const d of spec.draws){
    if(d.x< -746||d.x> -584||d.z<5850||d.z>6010)continue;
    const [x,y,z,a,w,h,l]=spec.data.slice(12*d.first,12*d.first+7);
    const v=spec.volumes[d.mesh];if(!v&&d.mesh!=='box')continue;
    const p=v?v.p.map(([u,,w])=>[x+u,z+w]):rect(-w/2,w/2,-l/2,l/2).map(([u,v])=>[x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a)]);
    base.push({p,y:y-10,h:y-10+(v?Math.max(...v.p.map(q=>q[1])):h),lim:ext(p),tag:d.mesh+' '+d.first,d});
  }
  function put(tag,p,y,h,tone){
    assert(y>=-1e-6&&h>y&&palette[tone]&&Math.abs(area(p))>.00002,'Bad '+tag+' '+tone);
    if(area(p)<0)p=p.slice().reverse();
    blocks.push({p,y,h,tone,tag,lim:ext(p),index:blocks.length});
  }
  function station(tag,{at}){
    const box=(a,b,d,e,y,h,col,part='')=>{
      assert(a<b&&d<e,tag+' '+part+' '+[a,b,d,e]);
      put(tag+' '+part,[at(a,d),at(b,d),at(b,e),at(a,e)],y,h,col);
    };
    box.at=at;
    box.lamp=(a,d,y,r,p,cool=false)=>{
      const [x,z]=at(a,d),q=[x,10+y,z,r,...(cool?[.58,.82,1]:[1,.64,.33]).map(t=>p*t),.76,0,-1,0,-.50];
      spec.lights.push(...q);lamps.push({tag,x,z,y,r,p});
    };
    return box;
  }
  function check(){
    const all=[...base],edgesByObject=new Map(),faults=[],contacts=blocks.map(()=>new Set()),fixed=new Set();
    function edgeSet(t){if(!edgesByObject.has(t))edgesByObject.set(t,edges(t.p));return edgesByObject.get(t);}
    const close=(a,b)=>!a.some(([l,h],i)=>h<b[i][0]-1e-5||l>b[i][1]+1e-5);
    function side(a,b){
      for(const e of edgeSet(a))for(const f of edgeSet(b)){
        if(dot(e.in,f.in)>-.999999||Math.abs(dot(e.in,sub(f.a,e.a)))>1e-5)continue;
        const v=dot(e.t,sub(f.a,e.a));
        if(Math.min(v,e.l)-Math.max(v-f.l,0)>.0001)return true;
      }
      return false;
    }
    for(const b of blocks){
      if(b.y<=1e-6)fixed.add(b.index);
      for(const a of all){
        const h=Math.min(a.h,b.h)-Math.max(a.y,b.y);
        if(h<-.00001||!close(a.lim,b.lim))continue;
        const hit=apart(a.lim,b.lim)?0:Math.abs(area(intersect(a.p,b.p)));
        if(h>1e-5&&hit>1e-5)faults.push([a.tag,b.tag,+h.toFixed(4),+hit.toFixed(5),b.index]);
        if(hit>1e-6||h>1e-5&&side(a,b)){
          if(a.index===undefined)fixed.add(b.index);
          else{contacts[a.index].add(b.index);contacts[b.index].add(a.index);}
        }
      }
      all.push(b);
    }
    for(const k of fixed)for(const i of contacts[k])fixed.add(i);
    return {faults,loose:blocks.filter(b=>!fixed.has(b.index)).map(t=>[t.tag,t.index]),supported:fixed.size};
  }
  function emit(){
    const records=[];
    for(const which of ['07','10']){
      const parts=blocks.filter(t=>t.tag.startsWith(which)).map(({p,y,h,tone})=>{
        const low=p.map(([x,z])=>[x,y,z]),hi=p.map(([x,z])=>[x,h,z]);
        const faces=[face(low),face([...hi].reverse())];
        for(let i=0;i<4;i++){const j=(i+1)%4;faces.push(face([low[i],hi[i],hi[j],low[j]]));}
        const [kind,color]=palette[tone];return {u:0,y:0,v:0,kind,color,faces};
      });
      for(const {name,kind,faces,color,u:x,y,v:z} of cluster(parts)){
        const mesh=which+'Arcade'+name,r=faces.reduce((m,f)=>Math.max(m,...f.P.map(q=>Math.hypot(...q))),0);
        assert(!spec.rails[mesh]);spec.rails[mesh]=faces;
        spec.draws.push({first:spec.data.length/12,count:1,mesh,x,y:10+y,z,r:r+.02});
        spec.data.push(x,y+10,z,0,1,1,1,8208,...color,-8-kinds.indexOf(kind));
        records.push({mesh,faces:faces.length,r});
      }
    }
    assert.equal(records.reduce((n,q)=>n+q.faces,0),6*blocks.length);
    return records;
  }
  return {base,blocks,put,station,lamps,check,emit};
}
