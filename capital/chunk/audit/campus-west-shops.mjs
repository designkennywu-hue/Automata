// Four approved refits. Every jamb and counter is part of the same collision
// model as the roof. Store 22 alone uses the street frame.
import assert from 'node:assert/strict';
import {add,sub,dot,mul,segment,edges,rect,mix,near,distance} from './campus-west-mesh.mjs';
export function fitShop(model,q,world,routes){
  const full=q.id===22,stair=q.id===9,lane=q.id===2||stair;
  const label='shop'+q.id,at=full?world:p=>p,base=lane?.17:0;
  const box=(p,y,h,col,part)=>model.solid(label+' '+part,p.map(at),y,h,col);
  const put=(x,X,z,Z,...r)=>box(rect(x,X,z,Z),...r);
  const wall=q.wall,inside=edges(q.p).map((e,i,L)=>{
    const o=L[(i+L.length-1)%L.length];
    return add(e.a,mul(add(e.in,o.in),wall/(1+dot(e.in,o.in))));
  });
  const finish={2:'apricot',9:'jade',22:'brick',29:'blue'}[q.id];
  const height=stair?3.6:q.h,lintel=base+2.36;
  let doors=0;
  for(const [i,e] of edges(q.p).entries()){
    const j=(i+1)%4,f=segment(e.a,e.b),entry=q.opening.every(p=>Math.abs(dot(sub(p,e.a),e.in))<.001);
    const openings=entry?[q.opening.map(f.along).sort((a,b)=>a-b)]:[];
    if(entry&&stair)openings.push([5966.84,5967.94].map(z=>f.along([-732.6,z])).sort((a,b)=>a-b));
    const points=[[e.a,inside[i]]];
    for(const pair of openings.sort((a,b)=>a[0]-b[0]))for(const k of pair)
      points.push([f.at(k),f.at(k,wall)]);
    points.push([e.b,inside[j]]);
    for(let k=1;k<points.length;k++){
      const [a,b]=points[k-1],[c,d]=points[k],door=k%2===0;
      if(door)doors++;
      box([a,c,d,b],door?lintel:base,height-.3,door?'citrus':finish,door?'lintel':'wall');
    }
  }
  assert.equal(doors,stair?2:1);
  if(lane){
    box(q.p,0,base,'dry','threshold');
    put(-733,q.p[0][0],q.p[0][1],q.p[2][1],0,base,'dry','apron');
  }
  if(!stair)box(q.p,height-.3,height,'clay','slab');
  else{
    // Two parallel runs within the 2.25 m by 4.40 m stair reserve. A
    // connected landing and a 1.1 m west entrance keep the shop independent.
    const ex=-732.28,mid=-731.155,far=-730.03,z=5966.8,run=3.26,dy=.15;
    function flight(y){
      for(let i=0;i<12;i++){
        const r=run*i/12,t=run*(i+1)/12;
        const hi=y+(i+1)*dy;
        put(ex,mid,z-t,z-r,hi-.15,hi,i%4===0?'ochre':'step','up');
        const back=y+(24-i)*dy;
        put(mid,far,z-t,z-r,back-.15,back,i%4===0?'ochre':'step','return');
      }
      put(ex,far,5962.4,z-run,y+1.55,y+1.8,'step','landing');
      // Outer stringers support the wall ends and a central screen carries
      // both inner ends. Keep the entire return landing open.
      for(const [a,b] of [[-732.4,ex],[far,far+.105]])
        put(a,b,5962.2,z,y,y+3.6,'sage','stair side');
    }
    // The upper levels fit 3.6 m apart. The shop threshold shares the
    // +170 mm west pavement. A shallow last slab closes the 11 m top.
    flight(base);flight(base+3.6);
    for(const top of [base+3.6,base+7.2]){
      put(-732.4,-726.6,z,5978.6,top-.22,top,'dry','upper floor');
      put(-729.925,-726.6,5962.2,z,top-.22,top,'dry','upper floor');
    }
    // External wall ring with recessed galleries facing the lane.
    const sides=(y,h,c)=>{
      put(-732.6,-726.4,5962,5962.2,y,h,c,'north');
      put(-732.6,-726.4,5978.6,5978.8,y,h,c,'south');
      put(-726.6,-726.4,5962.2,5978.6,y,h,c,'east');
    };
    sides(3.3,q.h-.25,'sage');
    put(-732.6,-732.4,5962.2,z,3.3,q.h-.25,'sage','stair wall');
    for(const top of [base+3.6,base+7.2]){
      put(-732.6,-732.4,z,5978.6,top===base+3.6?3.3:top-.22,top+.98,'sage','gallery sill');
      for(const k of [z,5972.46,5978.34])put(-732.6,-732.4,k,k+.26,top+.98,Math.min(top+3.38,q.h-.25),'jade','gallery post');
    }
    box(q.p,q.h-.25,q.h,'dry','roof');
    const west=-731.7175,east=-730.5925,front=5967.40,turn=5962.97;
    const climb=[[west+.22,turn],[east-.22,turn],[east,front]];
    routes.homeDoor09=[[-734.10,front],[west,front]];
    routes.home09=[[-734.10,front],[west,front],...climb,[west,front],...climb,[-728.15,front],[-728.15,5975.3]];
  }
  for(const [x,z,X,Z,use] of q.fit){
    if(use==='Stair')continue;
    const tall=['Stock','Ink','Rolls','Rack','Display'].includes(use),high=base+(tall?1.80:.94);
    put(x,X,z,Z,base,high-.07,tall?'teal':'copper',use);
    put(x,X,z,Z,high-.07,high,'cream',use+' cap');
  }
  const path=q.approach.map(at);
  assert(near(path.at(-1),q.world,.016));path[path.length-1]=q.world;
  routes[label]=path;
  return {id:q.leaseId,trade:q.name,point:q.world,door:q.worldDoor,threshold:base,
    width:distance(...q.worldDoor),r:q.r};
}
