// Singapore's Nature Ways use a graded roadside edge. The low flowering
// groups on the walk and taller broken line behind borrow from Yishun.
// https://www.channelnewsasia.com/singapore/singapore-wildlife-conservation-city-in-nature-reserves-hornbill-1339231
// https://wildsingaporehappenings.blogspot.com/2013/10/2-nov-sat-guided-walk-at-nature-ways-in.html
import {MESH,lay} from '../meshes.js';
import {quad,tube} from './under-base.js';
import {BREEZE} from './foliage-pass.js';
import {kit,shade} from './room-kit.js';

const {sin,cos,PI,hypot}=Math;
const greens=[[.054,.137,.043],[.087,.174,.038],[.035,.125,.055],[.103,.192,.092]];
const ginger=[[.726,.061,.023],[.997,.243,.012],[.882,.113,.021]];

// A rooted ginger clump. The bracts share the same scale, lean, yaw
// and breeze phase as the stems. No alpha cards across the sidewalk.
function flowers(){
  if(MESH.fhGinger)return;
  const leaves=[],heads=[];
  for(let j=0;j<8;j++){
    const a=j*2.4,h=.53+.056*j,d=.5-.032*j;
    const p=(r,y,w)=>[sin(a)*r+cos(a)*w,y,cos(a)*r-sin(a)*w];
    const base=p(0,0,0),joint=p(.324*d,h*.508,0),tip=p(d,h,0);
    if(j%3===1){
      tube(leaves,[base,joint,tip],.008,3);
      for(let i=0;i<4;i++){
        const q=(i%2?1:-1)*.077,r=d+.004*i,y=h+.025*i;
        const points=[p(r,y-.037,0),p(r-.021,y,0),p(r,y+.064,q),p(r+.021,y+.022,0)];
        for(const s of [-1,1])quad(heads,points,[0,s,0]);
      }
    }
    for(const s of [-1,1]){
      const edge=p(.27*d,h*.49,s*.046),outer=p(.785*d,h*.897,s*.063);
      const mid=p(.744*d,h*.929,0),end=p(d*1.06,h*.866,s*.003);
      for(const q of [-1,1]){
        quad(leaves,[base,p(.026,.047,s*.009),edge,joint],[0,q,0]);
        quad(leaves,[joint,edge,outer,mid],[0,q,0]);
        quad(leaves,[mid,outer,end,p(d*1.09,h*.873,0)],[0,q,0]);
      }
    }
  }
  lay('fhGinger',leaves);
  lay('fhBracts',heads);
}

export function fernVerge(world,home,batches,start){
  flowers();
  // Fitted to the seed 8 plot selected in fernExchange. Both kerb
  // drains and the top of the bank follow v = .2283u + constant.
  // Beyond t=45.15, the mesh falls away by 17 mm per metre.
  const v=(u,t)=>.2283*u+t,grade=t=>-.09-.01704*(t-45.15);
  const K=kit(home,66,{frontEdge:-1,H:0}),{roll,emit}=K;
  const colour=i=>shade(greens[i%4],.721+.53*roll());
  // Branching crowns use the existing screen-space tree levels. Offset
  // a few smaller trees towards the path and keep the train deck clear.
  const grove=[
    [-22,55,9.6,10.2],[-17.4,49,4.3,4.4],[-13.8,54,11.1,8.6],[-8.6,50.1,5.1,5.8],
    [-4.6,58.1,4.4,3.9],[1.8,53.9,3.7,4.5],[4,59,4.5,4.3],
    [7.82,49.5,4.76,4.24],[11.94,54.3,8.85,7.19],[15.84,50.1,5.85,6.12],
    [20.95,55.9,12.61,11.61],[24.12,49.15,4.32,3.72],[27.42,51.8,8.68,8.21],
    [33.87,57.2,10.02,10.16],[36.7,49.97,5.72,5.3],[40.24,53.31,7.39,6.1],
    [45.51,55.61,13.7,12.1],[48.9,50.44,5.02,4.29],[54.29,52.81,9.11,7.6],
    [9.76,60,4.23,4.28],[15.09,57.4,6.29,5.34]
  ];
  for(const [i,[u,t,h,w]] of grove.entries()){
    emit('leaf',u,grade(t)-.048,v(u,t),w,h,w*(.78+roll()*.201),colour(i),
      BREEZE|15,roll()*2*PI,roll(),485);
  }
  // Leave a maintenance approach to the viaduct pier, which meets
  // the walk at u=.79. Keep the 2 m paved strip free of stems.
  for(let i=0;i<2;i++){
    for(let u=-23;u<56;u+=i?2.17+roll()*1.71:1.67+roll()*.92){
      if(u>-2.81&&u<4.1)continue;
      const t=i?50.7+4.9*roll():47.49+.74*roll();
      const h=i?2.31+roll()*1.89:1.17+roll()*.74+.27*sin(.713*u);
      const d=i?3.63+roll()*2.14:2.53+roll()*.76;
      emit('gbush',u,grade(t)-h*.144,v(u,t),d,h,d*.77,colour(i+Math.floor(u+23)),
        BREEZE|15,roll()*PI,roll(),183);
    }
  }
  // Separate sweeps of red bracts break up the greens, leaving enough
  // open ground at the ends for runoff and for the existing bank ferns.
  for(const [anchor,count] of [[-15,5],[-6,4],[5.2,5],[12.7,6],[22.4,5],[32,4],[42,7],[51,3]]){
    for(let j=0;j<count;j++){
      const u=anchor+j*.573,t=46.18+roll()*.49,h=.69+roll()*.591,d=.76+roll()*.38;
      const yaw=roll()*PI*2,seed=roll();
      for(const [mesh,c] of [['fhGinger',colour(j+2)],['fhBracts',ginger[j%3]]]){
        emit(mesh,u,grade(t)-.027,v(u,t),d,h,d,c,BREEZE|15,yaw,seed,94);
      }
    }
  }
  // Lower evergreen skirts between the taller bushes catch the cut
  // edge of the flower groups. Sink the proxy's lowest leaf at grade.
  for(const [u,t] of [[-13.5,46.9],[-5.2,47],[6.3,47.4],[14,46.96],[23.47,47.3],
    [32.7,46.97],[43.6,47.1],[51.3,46.93]]){
    for(let j=-1;j<=1;j++){
      const a=u+j*1.02,h=.647+.271*roll();
      emit('gbush',a,grade(t)-h*.142,v(a,t),1.547,h,1.389,colour(j+1),
        BREEZE|15,roll()*PI,roll(),183);
    }
  }
  for(const {mesh,near,rows} of K.groups.values()){
    const [x,z]=home.at(16,v(16,52));
    const y=home.y+4;
    let r=0;
    for(let i=0;i<rows.length;i+=12){
      r=Math.max(r,hypot(rows[i]-x,rows[i+1]-y,rows[i+2]-z)
        +hypot(rows[i+4]*.61,rows[i+5]*1.14,rows[i+6]*.61));
    }
    world.draws.push({mesh,near,first:start/12,count:rows.length/12,x,y,z,r});
    batches.push(rows);start+=rows.length;
  }
  const [x,z]=home.at(17.941,v(17.941,44.04));
  world.shotsExtra.fernverge={x,y:home.y+1.294,z,dist:0,yaw:home.a*180/PI+99,
    pitch:4,fov:60,mood:'day',indoor:false};
  return start;
}
