// Station 07, B15. Only the private B14 exchange spec and its local
// loader are inputs. The public wall, engine and all shaders stay intact.
import assert from 'node:assert/strict';
const {min,max,hypot,ceil,abs}=Math;
const key='gx07Finish';
const paint={
  // Raw board concrete, bolted plate, Garrison machinery, plain steel.
  lime:[65,.338,.333,.309], grey:[65,.245,.243,.233], cast:[65,.202,.21,.209],
  pier:[81,.205,.212,.211], porcelain:[193,.319,.314,.286], jacket:[193,.234,.237,.232],
  intake:[194,.177,.184,.181], repair:[194,.129,.145,.155], stack:[194,.222,.214,.197],
  galv:[193,.222,.224,.21], fold:[16,.302,.298,.274], trim:[16,.179,.187,.189],
  louvre:[16,.094,.102,.107], tar:[16,.029,.034,.037], washed:[16,.151,.15,.14],
  pit:[16,.088,.082,.073], scale:[16,.196,.147,.108], cap:[16,.439,.408,.348],
  safety:[16,.77,.354,.061], seal:[16,.051,.052,.052], chalk:[16,.528,.519,.484],
  lamp:[23,2.45,1.34,.53], amber:[23,1.83,.596,.107], blue:[23,1.02,1.47,1.75],
  way:[23,.953,.472,.104], label:[23,.667,.757,.819]
};
const tag=k=>'fx_'+k;
export const eyes=['exchangeGround','exchangePlatform','exchangeRoof','exchangeLink'];
export function finish(old){
  const s=structuredClone(old),{groups:g}=s;
  const lamps=s.workLights=[],boxes=[];
  for(const [k,[m,...rgb]] of Object.entries(paint)){
    s.palette[tag(k)]=rgb;s.finishes[tag(k)]=m;
  }
  // The district slab (195) loses whole corners at this range. Use
  // cast concrete with tie holes on plinths, bolted panels on housings.
  for(const [name,group] of Object.entries(g)){
    if(['paving','roadEdges','rampWorks'].includes(name)||name.startsWith('climbs'))continue;
    for(const q of group.boxes){
      if(q.V< -1182||q.v> -1009||q.X< -231||q.x>224)continue;
      const low=q.y<.9,high=q.h-q.y>=5;
      const mat={
        poured:low?'grey':'lime',ashlar:low?'cast':'grey',warm:'grey',
        rust:high?'stack':'jacket',blue:high?'repair':'jacket',
        stone:low?'cast':high?'intake':'grey',shade:high?'intake':'louvre',
        arch:'galv',plinth:low?'cast':high?'repair':'grey',mark:'trim',
        deck:'galv',roof:'galv'
      }[q.mat];
      if(mat)q.mat=tag(mat);
    }
  }
  const assign=(group,index,t)=>g[group].boxes[index].mat=tag(t);
  // Darker central boiler room with a light flue collar. Keep the 07
  // signs and all painted mechanical parts of the accepted yard.
  assign('Over Station 81.5 -1162.5',0,'repair');
  assign('Over Station 84.5 -1130.5',0,'jacket');
  assign('Over Station 84.5 -1130.5',1,'porcelain');
  assign('Over Station 78.5 -1082.5',0,'jacket');
  assign('station',0,'pier');
  assign('winch',2,'jacket');
  assign('Outbound',5,'porcelain');
  assign('Tow gear 1',0,'grey');
  assign('Tow gear 2',0,'cast');
  assign('Cable payout',7,'stack');
  assign('Forgings',7,'repair');
  assign('Press room',7,'intake');
  assign('Wheel lathe',7,'jacket');
  g[key]={boxes,meshes:[]};
  const add=(x,X,v,V,y,h,t)=>{
    assert(paint[t]&&min(X-x,V-v,h-y)>.003,JSON.stringify([x,X,v,V,y,h,t]));
    boxes.push({x,X,v,V,y,h,mat:tag(t)});
    return boxes.length-1;
  };
  const face=(alongX,p,side)=>(a,b,l,h,r,R,t)=>{
    const c=p+r*side,d=p+R*side;
    return alongX?add(a,b,min(c,d),max(c,d),l,h,t):add(min(c,d),max(c,d),a,b,l,h,t);
  };
  const east=x=>face(false,x,1),south=v=>face(true,v,1),north=v=>face(true,v,-1),west=x=>face(false,x,-1);
  // Sealed rainscreen joints. Oxide starts directly under one fastener,
  // with a narrow, paler tail and a bright inside fold.
  function join(f,a,y,h,seed=0){
    f(a,a+.126,y,h,0,.044,'louvre');
    f(a+.126,a+.178,y,h,0,.067,'fold');
    for(const b of [y+.28,h-.39]){
      f(a+.016,a+.112,b,b+.103,.044,.092,'cap');
    }
    const l=h-.39,t=l-.42-seed*.095;
    f(a+.035,a+.103,t,l,.044,.057,'scale');
    f(a+.054,a+.092,t-.27,t,.044,.053,'washed');
  }
  function spill(f,a,y,h,edge=0){
    // Flared outlet and drain pipe, with run-off darkening on the
    // concrete behind it. Stop the damp line at the plinth return.
    f(a-.146,a+.35,y,h-.39,0,.027,'washed');
    f(a-.089,a+.32,y+.18,h-.53,.027,.047,'pit');
    f(a-.05,a+.34,h-.39,h,0,.28,'trim');
    f(a-.08,a+.35,h-.15,h,.28,.329,'fold');
    f(a,a+.26,y+.16,h-.39,.047,.247,'louvre');
    f(a+.02,a+.087,y+.16,h-.39,.247,.27,'trim');
    for(let z=y+.53+edge;z<h-.62;z+=2.82){
      f(a-.039,a+.307,z,z+.121,.27,.329,'fold');
      f(a-.039,a,z,z+.121,.047,.27,'trim');
      f(a+.26,a+.307,z,z+.121,.047,.27,'trim');
    }
    f(a-.04,a+.3,y,y+.16,.027,.34,'seal');
    f(a+.001,a+.239,y+.044,y+.116,.34,.36,'tar');
  }
  function soffit(f,a,b,y,h){
    f(a,b,y,h,0,.094,'tar');
    f(a-.11,b+.11,h,h+.2,0,.56,'galv');
    for(let t=y+.1;t<h-.1;t+=.31)f(a+.084,b-.084,t,t+.109,.094,.29,'trim');
  }
  // Roof cassettes at the two quays. Folded edges wrap the top corner.
  // Pads of accumulated grit meet the foot of the curb or the vent.
  function flashing(f,a,b,y,pitch){
    f(a,b,y+.01,y+.15,0,.14,'seal');
    f(a,b,y+.83,y+.98,0,.17,'fold');
    const n=ceil((b-a)/pitch);
    for(let i=0;i<n;i++){
      const u=a+(b-a)*i/n,v=a+(b-a)*(i+1)/n;
      f(u,v,y+.15,y+.83,0,.064,i%5===3?'washed':'trim');
      f(u+.07,v-.036,y+.26,y+.81,.064,.103,i%4===1?'galv':'fold');
      f(u+.07,u+.16,y+.26,y+.81,.103,.143,'louvre');
      f(u+.21,u+.31,y+.61,y+.73,.103,.134,'cap');
      if(i%3===1)f(u+.225,u+.29,y+.26,y+.61,.103,.123,'scale');
      if(i%4===0)for(let l=0;l<3;l++)f(u+.41,v-.21,y+.33+l*.14,y+.386+l*.14,.103,.16,'seal');
    }
  }
  function sheets(x,X,v,V,y,n,vent){
    const step=(V-v)/n;
    for(let j=0;j<n;j++){
      const a=v+step*j;
      add(x,X,a,a+step-.087,y,y+.052,['trim','fold','fold','galv','washed'][j%5]);
      add(x,X,a+step-.087,a+step,y,y+.135,'louvre');
      if(j%3===0)add(X-.66,X-.13,a+.09,a+step-.12,y+.052,y+.067,'washed');
    }
    // Dirt runs into the outer edge gutter. Two service caps lift
    // clear of shallow folds across the sheets on socketed runners.
    for(const a of [x+.18,X-.33])add(a,a+.15,v,V,y+.135,y+.214,'trim');
    const [l,r,b,d]=vent;
    for(const a of [l,l+.78,r-.21])
      add(a,a+.21,b,d,y+.135,y+.287,'seal');
    add(l,r,b,d,y+.287,y+.419,'pit');
    add(l+.13,r-.14,b+.18,d-.18,y+.419,y+1.31,'galv');
    add(l+.024,r-.03,b+.05,d-.05,y+1.31,y+1.45,'fold');
    const F=east(r-.14);
    F(b+.32,d-.32,y+.51,y+1.23,0,.04,'tar');
    for(let j=0;j<4;j++)F(b+.41,d-.41,y+.58+j*.163,y+.63+j*.163,.04,.16,'trim');
    for(const q of [b+.48,d-1.29]){
      add(l+.29,r-.29,q,q+.81,y+1.45,y+1.535,'seal');
      for(let i=0;i<4;i++)add(l+.39,r-.39,q+.043+.193*i,q+.127+.193*i,y+1.535,y+1.625,'trim');
    }
  }
  flashing(south(-1120),-22,-13,11,2.32);
  flashing(east(-13),-1147,-1120,11,2.71);
  flashing(north(-1093),-21,-13,7,2.86);
  flashing(east(-13),-1093,-1074,7,2.39);
  sheets(-21.9,-13.1,-1128.98,-1120.08,12,8,[-19.79,-15.68,-1126.85,-1123.4]);
  sheets(-20.91,-13.08,-1092.91,-1087.24,8,5,[-17.62,-13.75,-1091.74,-1088.31]);
  spill(south(-1120),-21.848,.14,10.45);
  spill(north(-1093),-20.848,.14,6.43,.25);
  for(const z of [-1120.92,-1131.9,-1138.6])join(east(-13),z,.25,10.94,2);
  for(const z of [-1092.29,-1082.16,-1079.85])join(east(-13),z,.25,6.97,1);
  // Check the two worked faces seen from Platform. Flashings and tie
  // bolts on dry ends, boxed gutters on the pier and the service corner.
  for(const z of [-1178.54,-1172.1,-1165.49,-1158.84,-1152.3])
    join(east(95),z,.23,9.94,Math.round(-z)%4);
  spill(east(95),-1146.8,.2,9.95);
  for(const x of [68.32,73.47,78.83,84.38,89.68])join(south(-1146),x,.26,x<72?5.72:9.93,2);
  for(const z of [-1177.61,-1171.5,-1165.9,-1160.43])join(east(94.2),z,10.18,20.86,1);
  for(const z of [-1132.94,-1129.92,-1123.98,-1120.07])join(east(92.2),z,12.35,14.5);
  for(const z of [-1093.66,-1087.21,-1081.27,-1076.96,-1070.54])join(east(89.2),z,7.17,8.93,2);
  spill(south(-1158),143.49,.45,20.3,.31);
  for(const x of [123.43,129.37,135.53,139.47])join(south(-1158),x,8.23,10.14);
  // Continue the 07 colour family in the dispatch shops west of the
  // hoist. Vent banks, elbow risers and narrow clerestories break up
  // long walls at occupancy scale without closing the street.
  for(const [x,v,V,y,h] of [[-144.1,-1146.5,-1118.5,21,30],[-131,-1060,-1048,17,29.5],[-149.9,-1073,-1044,20,25],[-124.1,-1097.5,-1074.5,14,17],[-215.8,-1128,-1112.7,11,24]]){
    const f=east(x);
    f(v+.24,V-.22,h-.67,h-.33,0,.47,'trim');
    const n=ceil((V-v)/9);
    for(let i=0;i<n;i++){
      const a=v+(V-v)*i/n,b=v+(V-v)*(i+1)/n;
      join(f,a+.36,y+.05,h-.83,i);
      if(i%2===1||h-y<5.2)soffit(f,a+1.05,b-.56,h-2.66,h-1.21);
      else{
        f(a+1.07,b-.57,h-2.57,h-1.18,0,.141,'seal');
        for(let u=a+1.22;u<b-1.36;u+=1.48)
          f(u,u+.79,h-2.36,h-1.38,.141,.208,((i+Math.floor(u))%3===0)?'label':'louvre');
      }
    }
    if(h-y>6)spill(f,V-.59,y+.06,h-2.9);
  }
  // A pair of return stacks at the forge and an offset cap on the
  // cable mill. The large top silhouettes distinguish them at night.
  for(const [x,v,y,h] of [[-134.78,-1057.75,30.7,5.17],[-134.78,-1052.77,30.7,3.12],[-151.55,-1143.65,30,2.33]]){
    add(x,x+2.51,v,v+2.56,y,y+.46,'seal');
    add(x+.16,x+2.35,v+.18,v+2.38,y+.46,y+h,'galv');
    add(x-.08,x+2.59,v-.1,v+2.66,y+h,y+h+.36,'trim');
    add(x+.23,x+2.28,v+.25,v+2.31,y+h+.36,y+h+.58,'pit');
    add(x+2.35,x+2.415,v+.18,v+.82,y+h-.54,y+h,'amber');
  }
  // Units for lamps follow the native world.lights table. Each source
  // sits just in front of the glass. Every aim is a real work surface.
  const light=(id,item,o,target,radius,power,spread,cos,tint)=>{
    const dx=target.map((p,j)=>p-o[j]),length=hypot(...dx);
    assert(radius>length&&lamps.every(l=>l.id!==id));
    const [x,y,v]=o;
    lamps.push({id,item,o,target,packed:[x,10+y,6360+v,radius,...tint.map(a=>a*power),spread,...dx.map(a=>a/length),cos]});
  };
  const warm=[1,.548,.213],cool=[.79,.923,1],white=[1,.844,.597];
  // A short cantilever from each side of the receiving desk throws a
  // separate pool towards the reversing marks. The traveller crosses
  // beneath the canopy between them.
  for(const [j,x] of [138.66,143.97].entries()){
    add(x-.14,x+.14,-1126.8,-1124.59,4.88,5.145,'trim');
    add(x-.23,x+.23,-1126.8,-1126.48,4.78,4.88,'louvre');
    add(x-.72,x+.72,-1125.18,-1124.43,4.59,4.88,'seal');
    add(x-.71,x+.71,-1124.43,-1124.24,4.71,4.88,'fold');
    const glass=add(x-.61,x+.61,-1124.99,-1124.31,4.48,4.59,'lamp');
    light('bay'+(j?1:2),glass,[x,4.42,-1124.63],j?[140.8,.175,-1112.49]:[137.88,.175,-1117.72],j?22:16,j?338:135,j?40:20,j?.68:.61,warm);
  }
  add(139.52,144.7,-1129.28,-1129.04,2.499,2.57,'seal');
  const desk=add(139.62,144.6,-1129.26,-1129.06,2.449,2.499,'lamp');
  light('counter',desk,[142.09,2.394,-1129.16],[142.09,1.31,-1128.36],3.26,4.9,1.2,.13,white);
  add(128.41,133.61,-1085,-1084.51,4.64,4.8,'louvre');
  const check=add(128.62,133.38,-1084.97,-1084.72,4.55,4.64,'blue');
  light('locker',check,[131,4.47,-1084.85],[130,.175,-1089.76],11.5,81,12,.43,cool);
  // Aisle lights under the station roof. Amber markers use the same
  // pitches as the raised fascias. Use one continuous passage at 07.
  for(const v of [-1153,-1144,-1135,-1125,-1114,-1106,-1095,-1086,-1075,-1068,-1054]){
    add(172.86,173.44,v-1.41,v+1.41,17.41,17.6,'louvre');
    const q=add(172.96,173.29,v-1.29,v+1.29,17.317,17.41,'blue');
    if(v===-1106)light('platform',q,[173.11,17.259,v],[172.94,10.524,v],13.45,114,9,.47,cool);
  }
  for(const v of [-1115,-1106,-1096]){
    add(171.012,171.2,v-1.18,v+1.18,10.33,10.453,'louvre');
    add(170.968,171.012,v-1.03,v+1.03,10.345,10.426,'blue');
  }
  for(const v of [-1109.25,-1103.13])add(171.365,171.393,v+.035,v+.345,11.582,11.636,'way');
  for(const [i,{hi,dir,mid}] of s.steps.entries()){
    // Lamps below the return rail on actual posts. The stepped line
    // seen from ground leads to the brighter intermediate landing.
    for(const x of [166.25,170.97]){
      const front=x<170?x-.046:x+.12;
      for(const j of [0,35])for(const k of [0,10,20,30]){
        const z=hi+dir*((k+.5)*.32+(j?15.2:0)),y=10.5-.148*(k+j);
        add(front,front+.046,z-.062,z+.062,y+.564,y+.87,'amber');
      }
    }
    add(170.53,170.88,mid-.38,mid+.38,8.09,8.32,'louvre');
    add(170.88,171.2,mid-.11,mid+.11,8.17,8.32,'trim');
    // Hanger from the platform soffit outside the stair envelope.
    add(171.064,171.41,mid-.1,mid+.1,8.32,8.8,'trim');
    const lamp=add(170.584,170.808,mid-.34,mid+.34,8.025,8.09,'lamp');
    light('stair'+i,lamp,[170.699,7.975,mid],[168.7,5.32,mid],8.9,28,6,.28,warm);
  }
  // Emit below the centre approach and on the underside of the 07
  // transfer beam. Cool lights identify rails, warm ones identify work.
  for(const [j,v] of [-1111.2,-1101.36].entries()){
    add(171.2,172.67,v-.25,v+.25,8.61,8.8,'louvre');
    const item=add(171.24,172.59,v-.164,v+.164,8.53,8.61,'blue');
    if(j===0)light('underpass',item,[171.84,8.45,v],[166,.14,-1106],18,181,21,.36,cool);
  }
  add(-85.7,-84.73,-1109.61,-1102.39,16.16,16.4,'louvre');
  const beam=add(-85.57,-84.86,-1109.29,-1102.71,16.046,16.16,'lamp');
  light('hoist',beam,[-85.22,15.98,-1106],[-85.22,.9249077,-1106],26,447,31,.61,warm);
  for(const v of [-1110.8,-1100.6]){
    add(-80.52,-79.27,v-1.14,v+1.14,15.79,16.02,'trim');
    const bar=add(-80.33,-79.34,v-1.01,v+1.01,15.67,15.79,'blue');
    if(v===-1110.8)light('drum',bar,[-79.77,15.593,v],[-79.68,13.91,-1112.22],7.21,25,5,.47,white);
  }
  // Amber pilot bars face the traffic lane. Existing steel caps and
  // their collision stay in place.
  for(const [v,sign] of [[-1110.88,1],[-1101.7,-1]]){
    const f=sign===1?south(v+.516):north(v+.074);
    for(const x of [-13.2,-5.2,4.5,12.8])f(x+.16,x+.59,7.89,7.965,0,.053,'way');
  }
  // Thresholds in the handling yard. Amber squares on the post match
  // the 07 label, with a cool diffuser set over the service shutter.
  for(const z of [-1152,-1060]){
    west(165.67)(z-1.54,z+1.54,3.43,3.524,0,.042,'blue');
    const sign=west(166.08);
    sign(z+1.31,z+1.51,10.01,11.579,0,.058,'amber');
    sign(z+.243,z+1.51,11.579,11.811,0,.058,'amber');
    for(const a of [-1.544,-.452])sign(z+a,z+a+.185,10.012,11.81,0,.048,'label');
    for(const y of [10.012,11.625])sign(z-1.359,z-.452,y,y+.185,0,.048,'label');
  }
  for(const [f,a,b,h] of [[south(-1157.47),128.7,139.17,5.83],[north(-1052.53),128.7,136.19,5.83],[east(87.53),-1092.9,-1087.74,3.44]])
    f(a,b,h+.1,h+.22,0,.05,'lamp');
  // Split lower running light at the intake roof. No fittings above
  // the rail line where they would obscure the next stair.
  for(const v of [-1063.98,-1061.8,-1059.62,-1057.44,-1055.26]){
    add(83.495,83.55,v,v+.64,11.494,11.571,'trim');
    add(83.462,83.495,v+.08,v+.56,11.501,11.551,'way');
  }
  // Clip-on grating at the foot of the guard, outside its post line
  // and the 07 handling roof trip. Each cap bears directly on the bed.
  for(let j=0;j<8;j++){
    const a=-1064.67+1.53*j;
    add(83.071,83.458,a,a+1.491,11,11.026,'seal');
    for(const x of [83.081,83.397])add(x,x+.051,a+.016,a+1.468,11.026,11.057,'fold');
    if(j%3===1){
      add(83.135,83.394,a+.016,a+1.468,11.026,11.048,'galv');
      for(const z of [a+.113,a+1.22])add(83.183,83.341,z,z+.09,11.048,11.059,'safety');
    }else for(let k=0;k<10;k++)
      add(83.132,83.397,a+.016+k*.145,a+.082+k*.145,11.026,11.052,'trim');
  }
  return s;
}

// The engine usually adds a seed-dependent 0–30 mm to simple boxes.
// Choose a stable seed on a low part of that curve for the new joints.
// Keep every unmodified B14 seed, the order and all original groups.
export function loader(source){
  const swap=(a,b)=>{
    assert.equal(source.split(a).length,2,a);
    source=source.replace(a,b);
  };
  swap('    data.push(U+x,',`    const f=spec.finishes[tone]??material;
    let seed=f===material?.26:((data.length/12*997)%8179)/8179;
    if(tone.startsWith("fx_")){
      const offset=.617*a+.291*b+.473*d;
      seed=(Math.ceil(offset+((f&15)===7?6.45:seed*5.78))+.0015-offset)/7.313;
    }
    data.push(U+x,`);
  swap('spec.finishes[tone]??material,...spec.palette[tone],spec.finishes[tone]==null?.26:((data.length/12*997)%8179)/8179','f,...spec.palette[tone],seed');
  swap('for(const q of draws)w.draws.push',`const extra=draws.pop(),prior=draws.at(-1);
  if(extra.mesh!=='box'||prior.mesh!=='box'||prior.first+prior.count!==extra.first||extra.count!==spec.groups.gx07Finish.boxes.length)throw Error('Expected contiguous box runs');
  prior.count+=extra.count;
  w.lights=new Float32Array([...w.lights,...spec.workLights.flatMap(l=>l.packed)]);
  for(const q of draws)w.draws.push`);
  return source;
}
export function check(old,s){
  const cleaned=structuredClone(s),parts=cleaned.groups[key];
  delete cleaned.groups[key];delete cleaned.workLights;
  for(const t of ['palette','finishes'])for(const k of Object.keys(cleaned[t]))
    if(k.startsWith('fx_'))delete cleaned[t][k];
  const changes={};
  for(const [name,g] of Object.entries(cleaned.groups)){
    for(const [i,b] of g.boxes.entries()){
      const was=old.groups[name].boxes[i].mat;
      if(was===b.mat)continue;
      assert(b.mat.startsWith('fx_')&&s.finishes[b.mat]&&s.palette[b.mat]);
      const k=old.finishes[was]??8208;
      changes[k]=(changes[k]??0)+1;
      b.mat=was;
    }
  }
  assert.deepEqual(cleaned,old);
  assert.deepEqual(s.groups.gx07Floor,old.groups.gx07Floor);
  assert.deepEqual(s.groups.paving,old.groups.paving);
  assert.equal(s.workLights.length,10);
  for(const {item,o,target,packed} of s.workLights){
    const b=parts.boxes[item];
    assert.equal(s.finishes[b.mat],23);
    const [x,y,v]=o;
    assert(x>b.x&&x<b.X&&v>b.v&&v<b.V&&b.y-y>0&&b.y-y<.11,'Light separated from lens');
    const d=target.map((a,i)=>a-o[i]),r=hypot(...d);
    assert(packed.length===12&&packed.every(Number.isFinite)&&r<packed[3]);
    assert(d.every((a,i)=>abs(a/r-packed[i+8])<.00001),'Beam off target');
  }
  return {boxes:parts.boxes.length,changes,lights:s.workLights.length,glazing:parts.boxes.filter(q=>s.finishes[q.mat]===23).length};
}
