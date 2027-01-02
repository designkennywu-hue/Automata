// node chunk/audit/thread-lane.mjs
// The shutter is part of geometry, not the time-of-day lighting selector.
// Reconstruct both conditions, then use the same collision and travel data
// as the library to test the service approach and the upstairs route.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {access,points} from './walk-access.mjs';

for(const closedShop of [false,true]){
  const scene=await load('city',8,{closedShop}),{world:w,W}=scene;
  const f=w.interiors.find(t=>t.property.id===w.threadLane?.shop);
  assert(f?.pickup && f.intake && f.property.above.bay);
  const upper=f.y+f.upperFloor;
  assert(w.shotsExtra.threadtrade&&w.shotsExtra.threadview,'Opposite frontage needs a new survey');
  const {VERT,INDEX,MESH}=scene;
  for(const key of Object.keys(MESH).filter(key=>key.startsWith('thread'))){
    const {first,count}=MESH[key];
    assert(count>0,key+' has no geometry');
    for(let i=first;i<first+count;i++){
      const at=INDEX[i]*6;
      for(let j=0;j<6;j++)assert(Number.isFinite(VERT[at+j]),key+' invalid vertex or normal');
    }
  }
  const contact=(u,v,y)=>!!W.solid(...f.at(u,v),f.y+y-.009,f.y+y+.009);
  console.log(closedShop?'Shuttered':'Trading');
  assert.equal(f.shopClosed,closedShop);
  assert.equal(f.property.openForIntake,!closedShop);
  for(const u of [-.87,-.42,0,.42,.87,1.54,2.23,3]){
    for(const y of [1.12,1.47,1.856,2.117])assert.equal(contact(u,3.941,y),closedShop,'Shutter at '+[u,y]);
  }
  for(const u of [-5.2,-4.08,-2.912,-1.725])assert(contact(u,3.475,1.18),'Missing display glass');
  for(const u of [-.88,0,.88])assert(!contact(u,3.475,1.18),'Glazed across doorway');
  assert(!contact(2.234,3.475,1.27),'Glazed across service counter');
  // Both properties now contribute to a single transparent draw.
  // Count only this shop's sheets, using physical coordinates.
  const sheets=w.atrialGlass.vertices;
  let localPanes=0;
  for(let i=0;i<sheets.length;i+=6*8){
    const [u,v]=f.local(sheets[i],sheets[i+2]);
    if(Math.abs(u)<7&&[3.475,3.471,1.744].some(z=>Math.abs(v-z)<.002))localPanes++;
  }
  // The facing workroom conversion slides two more lower sashes clear
  // of the desk, removing both sheets and the corresponding barriers.
  const workroom=!!w.threadLane.workroom;
  assert.equal(localPanes,workroom?13:15);
  for(let j=0;j<5;j++){
    const u=-6.834+1.524*(j+.5);
    assert(contact(u,1.744,f.upperFloor+2.363),'Missing transom '+j);
    const glazed=j>2||(!workroom&&j<2);
    assert.equal(contact(u,1.744,f.upperFloor+1.597),glazed,'Lower sash '+j);
  }
  const fixture=role=>f.property.fixtures.find(o=>o.role===role);
  const hatch=fixture('collection hatch'),counter=fixture('alterations handoff'),door=fixture('separate apartment entry');
  for(const p of [hatch,counter,door])assert(p);
  for(const [pt,destination] of [[hatch,f.pickup],[counter,f.intake]]){
    const [u,v]=f.local(pt.x,pt.z),[x,z]=destination.at(-1);
    assert(Math.abs(x-u)<.22&&z>v&&z-v<1.25,'Stand-off from working face');
    assert(!contact(x,z,.72),'Blocked waiting point');
    let blocked=false;
    for(let i=1;i<20;i++){
      const t=i/20;
      const hit=contact(x+t*(u-x),z+t*(v-z),1.149);
      if(hit)assert(z+t*(v-z)<4.2,'Obstruction in front of the shutter');
      blocked ||= hit;
    }
    // W.solid has a probe radius for shaped meshes such as rolled slats.
    assert.equal(blocked,pt===counter&&closedShop,'Expected obstruction only at the closed service window');
  }
  const seat=w.shotsExtra.threadseat,eye=[seat.x,seat.y,seat.z];
  assert.deepEqual(scene.cameraCollision(W)(eye,eye),eye);
  assert.equal(W.cameraRadius(eye),.304);
  const [x,z]=f.at(0,6.43);
  assert.equal(W.cameraRadius([x,f.y+1.65,z]),.72);
  assert.equal(f.routeTarget??f.keys[2],closedShop?'threadpost':'tailor-back');
  const {test,finish}=access(scene,f);
  const shop=w.interiors.find(t=>t.property.id===w.threadLane.market);
  const grocery=points(shop,shop.route.slice(1)).reverse();
  const [g]=f.local(...grocery.at(-1));
  test('Shop route',points(f));
  test('Grocer to outside collection',[...grocery,...points(f,[[g,6.43],...f.pickup])]);
  test('Locker to upstairs controls',points(f,[...f.pickup.slice().reverse(),...f.upperRoute]),{to:upper});
  test('Bay to outside collection',points(f,[[-2.25,2.46],...f.upperRoute.slice(0,8).reverse(),...f.pickup]),{from:upper});
  if(!closedShop){
    test('Grocer to measuring shelf',[...grocery,...points(f,[[g,6.43],...f.intake])]);
    test('Pressing room to staff side of sash',points(f,[[0,-5.185],[0,1.872],[2.178,1.872],[2.178,2.162]]));
  }
  const target=closedShop?'threadpost':'threadsash';
  const link=w.districtTours.find(l=>l.origin===shop.keys[2] && l.target===target);
  assert(link,'No continuous grocer connection');
  assert.equal(f.route.at(-1)[1],closedShop?f.pickup.at(-1)[1]:-5.185);
  finish();
}
