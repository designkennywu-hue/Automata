// Three block studies outside the frozen through-routes. Frame depths
// are measured from the original street edge. Baseline sources kept intact.
import assert from 'node:assert/strict';
import {host,origin,model} from './passage-model.mjs';
import {json} from './campus-join-model.mjs';
const h=.028;
export function ends(spec,changes,survey){
  changes.ends={};
  for(const id of [1674,1677]){
    // Existing constructor measures the two original volumes. Use only
    // its appended records. No replacement of the later upper storeys.
    const layer=json(model(origin)),start=layer.draws.length,li=layer.lights.length;
    const S=host(layer,id,true),bounds=[];
    const box=(tag,l,r,d,D,y,H,tone)=>{
      const k=S.box(tag,l,r,d,D,y,H,tone);
      bounds.push({k:spec.draws.length+k-start,l,r,d,D,y,H,tag});
      return k;
    };
    function tree(i,y=0){
      const t=survey.trees.find(q=>q.i===i),shift=survey.shifts.find(q=>q.i===i);
      const row=t.source.slice();
      if(shift)[row[0],row[2]]=shift.to;
      row[1]=10+y;
      S.emit((shift?'garden move ':'garden tree ')+i,row,t.m);
    }
    function light(name,u,d,y,r,bright=11){
      box(name+' diffuser',u-.61,u+.61,d-.17,d+.17,y-.076,y,'lamp');
      S.lamp(name,u,d,y-.106,r,bright);
    }
    (id===1674?west:east)({...S,box,light,tree});
    const offset=spec.draws.length-start;
    for(let i=start;i<layer.draws.length;i++)spec.draws.push({...layer.draws[i],first:i+offset});
    spec.data.push(...layer.data.slice(start*12));
    spec.lights.push(...layer.lights.slice(li));
    Object.assign(changes.paths,S.paths);
    changes.lamps.push(...S.lights);
    changes.ends[id]={bounds,records:S.records.map(t=>({...t,k:t.k+offset}))};
    // Box supports by face contact, using a graph rooted on the ground.
    const touches=(p,q)=>{
      const delta=[Math.min(p.r,q.r)-Math.max(p.l,q.l),Math.min(p.D,q.D)-Math.max(p.d,q.d),Math.min(p.H,q.H)-Math.max(p.y,q.y)];
      assert(Math.min(...delta)<.0005,'overlap '+p.tag+' / '+q.tag);
      return Math.min(...delta)>-1e-6&&delta.filter(n=>n>.001).length>=2;
    };
    const anchored=new Set(bounds.filter(t=>t.y===0));
    let n=0;
    for(const [i,p] of bounds.entries())for(const q of bounds.slice(i+1))touches(p,q);
    while(anchored.size>n){
      n=anchored.size;
      for(const p of bounds)if(!anchored.has(p)&&[...anchored].some(q=>touches(p,q)))anchored.add(p);
    }
    assert.deepEqual(bounds.filter(p=>!anchored.has(p)).map(p=>p.tag),[]);
  }
  changes.draws=spec.draws.length;
}
function west({box:b,mid:m,light,tree,route}){
  // The lane begins ten metres past the south exit. A collection shelter
  // sits *behind* an unobstructed 2.6 m pavement in the existing kerb line.
  b('pickup path',26,48,18.2,22.91,0,h,'stone');
  b('kerb edge',26,48,22.91,22.97,0,h,'rice');
  b('road sample',6,69,22.97,50.48,0,.015,'slate');
  for(const i of [192807,192808])tree(i,h);
  b('delivery back',32.24,36.96,22.39,22.59,h,2.94,'sky');
  b('bench left',32.74,33.17,21.74,22.34,h,.46,'soot');
  b('bench right',36.02,36.45,21.74,22.34,h,.46,'soot');
  b('waiting bench',32.44,36.74,21.59,22.39,.46,.57,'oak');
  b('backrest',32.44,36.74,22.27,22.39,.78,1.18,'oak');
  b('collection board',32.57,36.63,22.30,22.39,1.4,2.61,'rice');
  for(const [j,l] of [32.82,34.05,35.28].entries()){
    b('menu field',l,l+1.08,22.225,22.30,1.58,2.39,['red','jade','sky'][j]);
    b('menu tag',l+.18,l+.9,22.18,22.225,1.76,1.91,'lamp');
  }
  b('waiting roof',31.97,37.19,20.47,22.8,2.94,3.16,'red');
  b('cream rim',31.97,37.19,20.38,20.47,2.94,3.16,'rice');
  light('pickup bench',34.46,21.08,2.94,5.9);
  // Last pickup lockers and a three-tray light to the right of the pine.
  b('locker base',37.86,42.32,21.33,22.56,h,.19,'soot');
  b('lockers',37.86,42.32,21.33,22.56,.19,2.17,'sky');
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
    const x=37.925+i*1.1,y=.25+j*.63;
    b('pickup hatch',x,x+1.07,21.25,21.33,y,y+.58,['ochre','brick','aqua'][(i+j)%3]);
    b('hatch handle',x+.75,x+.94,21.17,21.25,y+.27,y+.35,'soot');
  }
  b('locker hood',37.58,42.59,20.63,22.71,2.17,2.39,'red');
  b('courier totem',38.55,40.98,21.56,22.32,2.39,4.63,'rice');
  for(const [i,t] of ['red','red','sky'].entries())b('tray mark',39.02,40.51,21.45,21.56,2.76+i*.56,3.06+i*.56,t);
  light('courier lamp',39.96,20.91,2.17,5.2,7.6);
  route('mealPickup',[m,-4.17],[m,6.1],[m,18.63],[39.68,19.52]);
  route('collectionBench',[m,15.45],[m,19.2],[34.72,19.60]);

  // 1673 has a 90.52 m wall 35.439 m away. The outward service
  // counter occupies the stretch BETWEEN the two reserved future cuts.
  for(const i of [192797,192798,192799,192800,192801,192802,192803,192804,192830,192831])tree(i);
  b('radio walk',m-1.42,m+1.42,-29.74,-19.12,0,h,'stone');
  b('west branch',22.39,52.60,-19.12,-16.32,0,h,'ash');
  b('diner walk',m-1.42,m+1.42,-16.32,-4.9,0,h,'stone');
  b('listening terrace',27.9,47,-35.436,-29.74,0,h,'ash');
  b('radio wall',28.1,46.8,-35.436,-35.12,h,4.35,'jade');
  b('dial board',29.1,45.8,-35.12,-35.01,1.43,3.57,'soot');
  for(const [i,a] of [29.28,33.06,37.34,41.62].entries()){
    const w=i===0?3.58:4.04;
    b('counter shutters',a,a+w,-35.01,-34.9,1.57,3.46,i%2?'sky':'clay');
    b('dial light',a+.28,a+w-.28,-34.9,-34.78,2.82,3.11,'lamp');
    for(let k=0;k<4;k++)b('set',a+.37+.75*k,a+.98+.75*k,-34.9,-34.45,1.57,2.1,k%2?'rice':'ochre');
  }
  for(const x of [28.33,34.48,40.55,46.24])b('arcade post',x,x+.31,-32.27,-31.96,h,3.72,'red');
  for(const x of [28.96,35.12,41.19]){
    b('receiver pedestal',x,x+4.72,-33.44,-32.51,h,.91,'sky');
    b('tuning bench',x-.14,x+4.86,-33.61,-32.35,.91,1.08,'oak');
    b('receiver',x+1.4,x+3.25,-33.38,-32.5,1.08,1.76,'rice');
    b('receiver inset',x+1.54,x+2.68,-32.5,-32.42,1.21,1.63,'soot');
    b('dial',x+2.78,x+3.1,-32.5,-32.39,1.32,1.52,'red');
    light('tuning table '+x,x+2.31,-32.01,3.72,6.12,12);
  }
  b('radio awning',27.9,47,-35.12,-31.49,3.72,4.1,'ochre');
  b('top rail',27.9,47,-31.49,-31.31,3.72,4.1,'red');
  // A stereo silhouette above the radio arcade. Twin dark speakers,
  // amber signal bars, a tuning needle and an offset aerial.
  b('radio sign',30.4,38.07,-33.79,-33.22,4.1,7.7,'red');
  b('handle left',31.74,32.09,-33.68,-33.29,7.7,8.47,'soot');
  b('handle right',36.38,36.73,-33.68,-33.29,7.7,8.47,'soot');
  b('handle top',31.74,36.73,-33.68,-33.29,8.47,8.78,'soot');
  b('aerial',37.47,37.61,-33.65,-33.42,7.7,10.11,'gilt');
  for(const x of [30.77,35.6]){
    b('speaker',x,x+2.10,-33.22,-33.08,4.52,6.68,'soot');
    b('speaker inset',x+.4,x+1.7,-33.08,-32.92,4.92,6.28,'slate');
    b('speaker cone',x+.73,x+1.37,-32.92,-32.8,5.28,5.92,'rice');
  }
  b('light strip',30.77,37.7,-33.22,-33.08,6.95,7.35,'lamp');
  b('dial fascia',33.12,35.35,-33.22,-33.08,4.52,6.68,'ochre');
  for(let i=0;i<5;i++)b('frequency',33.37,35.1,-33.08,-32.94,4.81+i*.37,4.94+i*.37,'soot');
  route('radioWindow',[m,6.59],[m,-4.45],[m,-17.72],[m,-30.35],[31.41,-30.35]);
  route('radioBranch',[22.41,-17.72],[m,-17.72],[52.56,-17.72]);
}

function east({box:b,mid:m,tree,light,route,plant}){
  for(const i of [203611,203612,203613,203614,203615,203616,203655,203656,203657,203658,203659,203660,203661,203662])tree(i);
  // A continuous six-metre clear line. The narrow stone strip runs on
  // to the cross walk and opens into the potting shed beyond it.
  b('garden path',m-1.4,m+1.4,-40.47,-4.7,0,h,'stone');
  b('border',m+1.4,m+1.52,-40.47,-4.7,0,h,'ochre');
  b('cross garden',9.23,43.37,-43.27,-40.47,0,h,'ash');
  b('potting deck',33.81,42.48,-51.24,-43.27,0,h,'stone');
  for(const s of [-1,1]){
    const a=m+3.56*s;
    for(const v of [-16.05,-13.62]){
      b('gate pier',a-.34,a+.34,v-.34,v+.34,0,.64,'slate');
      b('gate post',a-.24,a+.24,v-.24,v+.24,.64,4.61,'red');
    }
    b('gate tie',a-.35,a+.35,-16.43,-13.24,4.61,4.95,'oak');
    b('gate return',a-.22,a+.22,-15.8,-13.88,.82,1.18,'ochre');
    for(let j=0;j<4;j++){
      const d=-15.59+.46*j;
      b('gate slat',a-.08,a+.08,d,d+.22,1.18,3.95,'red');
    }
    b('gate rail',a-.22,a+.22,-15.8,-13.88,3.95,4.61,'ochre');
  }
  b('garden lintel',m-4.17,m+4.17,-16.52,-13.12,4.95,5.28,'red');
  b('copper cap',m-4.32,m+4.32,-16.87,-12.77,5.28,5.54,'jade');
  b('garden mark',m-1.48,m+1.48,-13.36,-12.67,4.13,4.95,'ochre');
  for(let i=0;i<5;i++)b('sprout',m-1.09+i*.47,m-.79+i*.47,-12.67,-12.57,4.25,4.86-.13*Math.abs(i-2),'jade');
  // The garden trade mark rises above the open sight line.
  b('brass stem',m-.16,m+.16,-15.02,-14.51,5.54,7.96,'ochre');
  b('western leaf',m-1.66,m-.16,-14.99,-14.54,6.02,6.79,'jade');
  b('western tip',m-2.28,m-1.66,-14.99,-14.54,6.39,7.29,'jade');
  b('eastern leaf',m+.16,m+1.49,-14.99,-14.54,6.91,7.84,'red');
  b('eastern tip',m+1.49,m+2.41,-14.99,-14.54,7.44,8.45,'red');
  light('garden threshold',m,-14.84,4.95,8.25,18);
  // A three-bay garden store behind the east crosswalk. Open in front.
  b('store back',34.1,42.19,-50.97,-50.65,h,4.07,'clay');
  for(const a of [34.1,36.64,39.23,41.9])b('garden column',a,a+.29,-46.32,-46.03,h,4.07,'jade');
  b('shade roof',33.94,42.35,-51.12,-45.52,4.07,4.4,'brick');
  b('barge',33.94,42.35,-45.52,-45.29,4.07,4.4,'ochre');
  b('high vents',35.86,42.02,-50.89,-46.97,4.4,5.75,'sky');
  b('upper cap',35.61,42.26,-51.11,-46.62,5.75,6.05,'brick');
  for(const x of [36.15,38.09,40.03])b('high light',x,x+1.67,-46.97,-46.87,4.61,5.53,'lamp');
  for(const [i,x] of [34.56,39.69].entries()){
    b('pot bench',x,x+2.04,-47.59,-46.34,h,.91,'oak');
    for(let j=0;j<2;j++){
      const p=x+.26+.91*j;
      b('clay pot',p,p+.61,-47.29,-46.68,.91,1.42,'red');
      plant('sale sapling',p+.305,-46.985,1.42,.82,1.44-.31*j,i!==j);
    }
  }
  b('service shutter',36.47,39.68,-50.65,-50.48,h,3.41,'jade');
  b('back panel',36.81,39.34,-50.48,-50.39,1.48,3.03,'lamp');
  light('potting light',38.09,-47.03,4.07,7.6,15);
  route('pottingStop',[m,7.21],[m,-5.45],[m,-14.83],[m,-41.87],[38.07,-43.71],[38.07,-48.33]);
  route('gardenBranch',[11.09,-41.87],[m,-41.87],[41.52,-41.87]);
}
