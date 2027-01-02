import {districtTours} from './district-tours.js';
// Preview camera for the environment library. Use the exact surveyed route,
// with a smooth look-ahead around its turns. Manual camera input ends the tour.
const clamp=t=>Math.max(0,Math.min(1,t));
export function inspection(world){
  let walk=null;
  world.districtTours=districtTours(world);
  world.previewDistrict=(index,cam,goal)=>{
    const route=world.districtTours[index];
    if(!route)return;
    if(route.airborne){
      Object.assign(cam,route.sample(0));Object.assign(goal,cam);
      world.preview(route,'district');
      return;
    }
    const [[x,z,h],[nx,nz]]=route.track;
    const yaw=Math.atan2(x-nx,z-nz)*180/Math.PI;
    Object.assign(cam,{x,y:h+1.65,z,yaw,dist:0,pitch:3,fov:72});
    Object.assign(goal,cam);
    world.preview(route,'district');
  };
  world.cancelVisit=(arrived=false)=>{
    if(!walk)return;
    walk=null;world.tourState?.(false,false,false,false,arrived===true);
  };
  world.preview=(room,mode=false,address)=>{
    world.cancelVisit();
    const upper=mode===true||mode==='upper',freight=mode==='freight';
    const tour=upper&&room.apartmentTours?.find(t=>t.key===address);
    const district=mode==='district';
    if(district&&room.airborne){
      walk={flight:room,s:0};
      world.tourState?.(true,false,false,true);
      return;
    }
    const route=district?room.track:upper?(tour?.route??room.upperRoute):freight?room.freightRoute:room.route;
    if(!route)return;
    const target=district?room.target:tour?.key??(upper||freight?room.looks.find(l=>l.id===(upper?'windowdesk':'receiving')).key:(room.routeTarget??room.keys[2]));
    const track=district?route:route.map(([u,v,rise])=>[...room.at(u,v),rise??(upper?room.upperFloor:0)]);
    let length=0;
    const ends=track.map(([x,z],i)=>i?length+=Math.hypot(x-track[i-1][0],z-track[i-1][1]):0);
    function point(s){
      const j=ends.findIndex(t=>t>=s);
      if(j<0)return track.at(-1);
      if(j===0)return track[0];
      const a=track[j-1],b=track[j],k=(s-ends[j-1])/(ends[j]-ends[j-1]);
      return a.map((v,i)=>v+(b[i]-v)*k);
    }
    walk={y:district?0:room.y,target,length,point,s:0,district};
    world.tourState?.(true,upper,freight,district);
  };
  world.advanceVisit=(cam,goal,dt,collide)=>{
    if(!walk)return;
    if(walk.flight){
      const {flight}=walk;
      walk.s+=Math.min(dt,.07);
      const aim=flight.sample(walk.s),p=collide([cam.x,cam.y,cam.z],[aim.x,aim.y,aim.z]);
      Object.assign(cam,aim,{x:p[0],y:p[1],z:p[2]});
      Object.assign(goal,cam);
      if(Math.hypot(p[0]-aim.x,p[1]-aim.y,p[2]-aim.z)>.281)world.cancelVisit();
      else if(walk.s>=flight.duration+.8){
        world.onInteriorView?.(flight.target);world.cancelVisit(true);
      }
      return;
    }
    const {length,point,y}=walk;
    walk.s+=Math.min(dt,.07)*1.516;
    const s=Math.min(walk.s,length),[x,z,rise]=point(s),before=point(s-.469),after=point(s+1.011);
    const yaw=Math.atan2(before[0]-after[0],before[1]-after[1])*180/Math.PI;
    const t=clamp((walk.s-length+1.25)/2.6),look=world.shotsExtra[walk.target];
    const arc=d=>d-360*Math.round(d/360);
    const target=yaw+arc(look.yaw-yaw)*t*t*(3-2*t);
    const pos=collide([cam.x,cam.y,cam.z],[x,y+rise+1.65,z]);
    Object.assign(cam,{x:pos[0],y:pos[1],z:pos[2],dist:0,yaw:cam.yaw+arc(target-cam.yaw)*(1-Math.exp(-dt*7.5)),
      fov:72,pitch:3+(look.pitch-3)*t});
    Object.assign(goal,cam);
    if(Math.hypot(x-pos[0],z-pos[2])>.281)world.cancelVisit();
    else if(walk.s>=length+1.7){
      if(walk.district)world.onInteriorView?.(walk.target);
      world.cancelVisit(true);
    }
  };
}
