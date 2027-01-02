// Use the same instance format, site frames, leases and orbit camera as load.mjs.
// This mutates no generated district.
import { strict as assert } from 'node:assert';

function fixture(){
  const data=[],draws=[],interiors=[],retail=[];
  const world={draws,interiors,retail,shots:{
    review:{x:0,y:5,z:0,dist:240,yaw:0,pitch:0,fov:60}
  }};
  function box(x,y,z,w,h,d,m=9,a=0,tenant=false,seed=0){
    draws.push({mesh:'box',first:data.length/12,count:1,tenant});
    data.push(x,y,z,a,w,h,d,m,.3,.5,.6,seed);
  }
  function room(id,x,z,a,flip,move=0){
    const c=Math.cos(a),s=Math.sin(a),at=(u,v)=>[x+c*u+s*v,z+c*v-s*u];
    interiors.push({title:id,x,y:0,z,a,at});
    for(const [u,v,w,d,h] of [[1.8+move,1.9,2.5,.8,.98],[-1.8,-1.35,1.1,2.0,1.7],[.6,-.1,.72,.5,.83]]){
      const [X,Z]=at(flip*u,v);
      box(X,0,Z,w,h,d,8192,a,true);
    }
  }
  function bay(id,x,use,depth){
    retail.push({id,x,y:0,z:-10,type:'food',use,width:5.5,depth});
  }
  return {scene:()=>({world:{...world,data:Float32Array.from(data)}}),box,bay,room,world};
}
export async function selfTest(audit){
  // City 8, market plot 2195. Boxes 211115 and 211116 have separate
  // roofs and a 50 mm construction joint in one registered 70 m row.
  function market(f,dx,registered=true){
    const a=-1.715638518333435,d=14.65658569;
    if(registered){
      (f.world.places??=[]).push(['Covered market 1',dx-45.497123,6165.009544]);
      (f.world.log??={plots:[]}).plots.push([dx-35.277,6166.5,a,70,d]);
    }
    for(const [x,z] of [[-37.535019,6188.90918],[-38.256699,6193.85645]]){
      f.box(dx+x,10.21,z,4.95,5,d-2,66,a);
      f.box(dx+x+Math.sin(a),15.21,z+Math.cos(a),5,2.8,d,21,a);
      f.world.draws.at(-1).mesh='gable';
    }
  }
  const hall=fixture();
  market(hall,0);
  const single=await audit(hall.scene());
  assert.equal(single.coverage.building,1);
  assert.equal(single.counts.buildingNear,0,'two neighbouring bays share one registered building');
  market(hall,82);
  const twin=await audit(hall.scene());
  assert.equal(twin.counts.buildingNear,2,'a copied complete market row still counts');
  assert.equal(twin.samples.buildingNear[0].source,'marketRow');
  const houses=fixture();
  market(houses,0,false);
  assert.equal((await audit(houses.scene())).counts.buildingNear,2,'5 m neighbours without a shared market owner');

  const f=fixture();
  f.box(0,0,0,8,10,12);
  f.box(150,0,0,8,10,12,9,Math.PI/2);
  f.box(0,0,199,7,9,15); // different dimensions
  f.bay('A',-2,'bakery',5);
  f.bay('B',-8,'bakery',5);
  f.bay('C',-15,'produce',5);
  f.room('east',20,40,0,1);
  f.room('west',40,40,Math.PI/2,-1);
  f.room('different plan',60,40,0,1,-2.5);
  const a=await audit(f.scene());
  assert.equal(a.counts.buildingNear,2,'150 m includes its boundary');
  assert.equal(a.counts.shopfrontNear,2,'lease type and geometry must both match');
  assert.equal(a.counts.roomNear,2,'rotated and mirrored plan is repeated');
  assert.equal(a.samples.roomNear[0].iou,1);
  assert.equal(a.coverage.room,3);
  const swapped=fixture();
  swapped.box(0,0,0,12,8,7);
  swapped.box(30,0,0,7,8,12,9,Math.PI/2);
  assert.equal((await audit(swapped.scene())).counts.buildingNear,2,'Same mass with swapped local axes');

  const g=fixture();
  g.box(-100,0,0,8,10,12);
  g.box(100,0,0,8,10,12);
  g.box(100,0,400,8,10,12); // behind camera
  const b=await audit(g.scene());
  assert.equal(b.counts.buildingNear,0);
  assert.equal(b.counts.buildingCamera,2,'two beyond-radius houses seen together');
  assert.equal(b.samples.buildingCamera[0].view,'review');
  g.box(50,0,120,24,24,24);
  assert.equal((await audit(g.scene())).counts.buildingCamera,0,'blocking building hides one');
  await assert.rejects(audit(g.scene(),{view:'missing'}),/Unknown camera/);

  const long=fixture();
  long.bay('near left',-90,'bakery',5);
  long.bay('near right',90,'bakery',5);
  long.room('left',-95,-20,0,1);
  long.room('right',95,-20,0,-1);
  long.world.shots.back={...long.world.shots.review,z:480,dist:240,yaw:180};
  const panorama=await audit(long.scene(),{view:'review',limit:0});
  assert.equal(panorama.counts.roomCamera,2);
  assert.equal(panorama.counts.shopfrontCamera,2);
  assert.equal(panorama.samples.roomCamera.length,0,'sample cap does not truncate counts');
  const outside=await audit(long.scene(),{view:'back'});
  assert.equal(outside.counts.roomCamera,0);
  assert.equal(outside.counts.shopfrontCamera,0);

  const h=fixture();
  h.box(0,0,0,8,10,12);
  h.box(20,0,0,8,10,12);
  h.box(0,2.5,6,2.5,.7,.1,71,0,false,2);
  h.box(20,2.5,6,2.5,.7,.1,71,0,false,3);
  const variants=await audit(h.scene());
  assert.equal(variants.counts.buildingNear,0);
  assert.equal(variants.counts.variedSetNear,2,'same envelope with different sign remains visible to reviewer');
  assert.equal(variants.counts.shopfrontNear,0,'sign designs differ');
  console.log('repeat: City 211115 and 211116 share one hall. Copied hall, adjacent separate houses, shell, retail bay, mirrored room and 200 m co-visible pair caught. Different layout, use, dimensions, rear/occluded objects and separately reported sign variants verified.');
}
