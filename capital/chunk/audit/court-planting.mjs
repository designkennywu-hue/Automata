// Court Walk study. Local axes are (u, y above street, v along the walk).
// No runtime imports. From capital/ run node chunk/audit/court-planting.mjs --self-test
const {sin,cos,PI,min,max,hypot,abs}=Math;
const plus=(a,b,k=1)=>a.map((n,i)=>n+k*b[i]),diff=(a,b)=>plus(a,b,-1);
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const unit=a=>{const d=hypot(...a);if(!(d>1e-10))throw Error('Degenerate planting face');return a.map(x=>x/d)};
const up=[0,1,0];
const radial=a=>[cos(a),0,sin(a)];
const direction=(a,p)=>[cos(a)*cos(p),sin(p),sin(a)*cos(p)];
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
const tau=2*PI;

// Each arrangement is grouped by colour at a particular ledge. Positions are
// chosen in the same frame as the B7 witness points, not snapped to a grid.
function grow(survey,inspect){
  const result=[];
  function group(spot,u,y,v,seed,clay,green,light){
    const groups=new Map();
    const tones={Pot:['clay',clay],Lip:['paint',[.50,.395,.229]],Soil:['soil',[.097,.052,.023]],
      Shade:['leaf',green],Sun:['leaf',light],Fresh:['leaf',light.map((x,i)=>x*[1.47,1.23,1.15][i])]};
    const roll=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    function face(t,A,B,C,D,N){
      if(!groups.has(t)){
        const [kind,color]=tones[t];
        const rec={name:'cwPlant'+spot+t,u,y,v,faces:[],kind,color};
        groups.set(t,rec);result.push(rec);
      }
      const n=N||Array(4).fill(unit(cross(diff(C,A),diff(D,B))));
      groups.get(t).faces.push({P:[A,B,C,D],N:n});
    }
    // Rings close around the direction of travel. Cap each end instead of
    // adding a coincident reversed face. Sections have a separate underside.
    function sweep(rings,tint){
      for(let j=1;j<rings.length;j++){
        const p=rings[j-1],q=rings[j];
        for(let i=0;i<4;i++){
          const k=(i+1)%4;
          face(tint[i],p[i],p[k],q[k],q[i]);
        }
      }
      face(tint[0],...rings[0].slice().reverse());face(tint[0],...rings.at(-1));
    }
    // One stem, passing through the actual nodes of the hanging shoot.
    function stem(path,r){
      let east;
      const sections=path.map((pt,i)=>{
        const axis=unit(diff(path[min(i+1,path.length-1)],path[max(i-1,0)]));
        east=east?unit(plus(east,axis,-dot(east,axis))):unit(cross(axis,[1,0,1]));
        const north=cross(axis,east),w=r*(1-.52*i/path.length);
        return [plus(pt,east,w),plus(pt,north,w),plus(pt,east,-w),plus(pt,north,-w)];
      });
      sweep(sections,Array(4).fill('Shade'));
    }
    // Three changes of tangent form a bent blade. A shallow folded spine,
    // slimmer underside and rolled tip keep the edge visible from below.
    function leaf(base,a,pitch,bend,len,width,rollAngle,blade){
      const shape=blade?[.14,.85,1,.055]:[.15,.94,.881,.091];
      const rings=[];
      let pt=base;
      for(let j=0;j<=3;j++){
        const t=j/3,p=pitch-t*bend;
        if(j)pt=plus(pt,direction(a,p+bend/6),len/3);
        const pitchUp=direction(a,p+PI/2),across=radial(a+PI/2),bank=rollAngle*(.35+.65*t);
        const b=plus(across.map(x=>x*cos(bank)),pitchUp,sin(bank));
        const n=cross(b,direction(a,p));
        const w=max(.0024,shape[j]*width/2);
        rings.push([plus(pt,b,-w),plus(pt,n,.0013+w*.176),plus(pt,b,w),plus(pt,n,-.0014-w*.037)]);
      }
      const shade=roll()<.45?'Shade':'Sun',sun=roll()<.36?'Fresh':shade;
      sweep(rings,[shade,sun,'Shade',shade]);
    }
    function crown(root,spread,count,angle=0,fan=tau,blade=true){
      const phase=roll()*tau;
      for(let j=0;j<count;j++){
        const a=angle+fan*((j*.61803399+phase)%1-.5);
        const tier=(j+.5)/count;
        const h=spread*(.17+.23*tier),d=spread*(.05+.085*roll());
        const base=plus(plus(root,radial(a),d),up,h);
        const foot=plus(root,radial(a),spot==='Sewing'?.006:d*.33);
        stem([foot,base],max(.004,.013*spread));
        leaf(base,a,(blade?.71:.41)+.73*tier+.13*roll(),(.55+roll()*.59)*(1.23-.69*tier),
          spread*(.64+.35*roll()),spread*(blade?.09+.088*roll():.24+.155*roll()),(roll()-.5)*1.3,blade);
      }
    }
    // A shallow arch clears the rim, passes between balusters and turns
    // down beyond the cornice. Offsets are measured from each pot centre.
    function vine(root,a,reach,lift,drop,count,side){
      const front=radial(a),along=radial(a+PI/2);
      const at=(d,h,q)=>plus(plus(plus(root,front,d),up,h),along,q);
      const path=[at(.021,0,side*.31),at(reach*.25,lift*.89,side*.52),at(reach*.69,lift,side*.92),
        at(reach*.92,lift*.89,side)];
      for(let j=0;j<=count;j++){
        const k=j/count;
        const pt=at(reach+.026*sin(5*k+.4),lift*.59-drop*k,side+.044*sin(5.6*k));
        path.push(pt);
        const sideSign=(j%2===0?1:-1);
        const size=.129+.043*roll()-.046*k;
        leaf(pt,a+sideSign*(.53+.74*roll()),.31-.54*k,.84+roll()*.68,size,
          size*(.52+.23*roll()),sideSign*(roll()*.86+.24),false);
        if(j%3===0)leaf(pt,a-sideSign*1.09,.61,.9,size*.75,size*.46,-.47,false);
      }
      stem(path,.008);
    }
    function pot(du,dv,r,h,support,striped=true,form='taper'){
      const z=v+dv,x=u+du;
      const bearing=support==='cradle'?null:survey.boxes.find(b=>b.id===support&&abs(b.h-y)<1e-6&&
          x-r>=b.u0&&x+r<=b.u1&&z-r>=b.v0&&z+r<=b.v1);
      check(support==='cradle'||bearing,'Missing ledge under '+spot+' '+support);
      const margin=(bearing?min(x-bearing.u0,bearing.u1-x,z-bearing.v0,bearing.v1-z):min(.522-abs(du),.228-abs(dv)))-r;
      check(margin>.025,'Pot rim projects past bearing at '+spot);
      if(inspect)inspect.push({spot,x,y,z,r,h,support,margin});
      // Foot ends on the host plane. Omit its hidden bottom cap.
      const profile=form==='bowl'?[[.58,0],[.58,.121],[.81,.241],[1,.65],[.971,.896],[.889,1],[.814,1],[.831,.865]]:
        form==='jar'?[[.655,0],[.74,.09],[1,.517],[.956,.74],[.786,.916],[.808,1],[.69,1],[.69,.865]]:
        [[.665,0],[.69,.09],[.712,.09],[.936,.842],[1,.864],[1,1],[.885,1],[.846,.865]];
      const point=(i,[w,t])=>[du+r*w*sin(i*tau/12),h*t,dv+r*w*cos(i*tau/12)];
      for(let j=1;j<profile.length;j++)for(let i=0;i<12;i++){
        const p=profile[j-1],q=profile[j];
        const norm=i=>unit([sin(i*tau/12)*h*(q[1]-p[1]),-r*(q[0]-p[0]),cos(i*tau/12)*h*(q[1]-p[1])]);
        face(striped&&j===5?'Lip':'Pot',point(i,p),point(i+1,p),point(i+1,q),point(i,q),
          [norm(i),norm(i+1),norm(i+1),norm(i)]);
      }
      const root=[du,h*.865,dv],last=profile.at(-1);
      for(let i=0;i<12;i+=2)face('Soil',root,point(i,last),point(i+1,last),point(i+2,last));
      return root;
    }
    // Omit buried caps where one piece ends on another or on a rail.
    function member(l,r,b,t,n,f,ends=''){
      const p=[[l,b,n],[l,b,f],[r,b,f],[r,b,n]],q=p.map(v=>[v[0],t,v[2]]);
      for(let i=0;i<4;i++)face('Mount',p[i],p[(i+1)%4],q[(i+1)%4],q[i]);
      if(ends.includes('t'))face('Mount',...q);
      if(ends.includes('b'))face('Mount',...p.reverse());
    }
    function cradle(){
      tones.Mount=['paint',[.065,.141,.135]];
      // Folded saddles bear on the existing 69 mm cap. Two rear arms
      // return under one tray. The edge stands forward of the guard.
      const cap=survey.boxes.find(b=>b.id===1797&&b.finish==='kIron'&&abs(b.h-4.64)<1e-6&&
        b.u0<=u-.5&&b.u1>=u+.5&&abs(b.v0-79.648)<1e-6&&abs(b.v1-79.717)<1e-6);
      check(cap,'Missing guard cap');
      member(-.522,.522,-.034,0,-.228,.228,'bt');
      for(const side of [-.439,.439]){
        const l=side-.023,r=side+.023;
        member(l,r,-.086,-.034,-.204,.228,'b');
        member(l,r,-.086,.84,.228,.268,'b');
        member(l,r,.84,.872,.228,.379,'t');
        member(l,r,.756,.84,.351,.379,'b');
      }
    }
    return {pot,crown,vine,cradle,stem};
  }
  // Red dispatch balcony. Paired small pots use the gaps between uprights.
  {
    const {pot,crown,vine}=group('Dispatch',4.4,5.2,57.168,14,[.412,.136,.052],[.052,.154,.063],[.17,.342,.076]);
    const p=pot(0,0,.178,.258,1686),q=pot(.577,.036,.139,.143,1686,false,'bowl');
    crown(p,.31,11,-PI/2,3.6,false);crown(q,.258,7,-PI/2,3.72);
    vine(p,-PI/2,.554,.165,.459,6,-.026);
  }
  // Hook trays face the open court. Keep every tread and landing intact.
  {
    const {pot,crown,vine,cradle}=group('Landing',-4.596,3.8,79.37,225,[.52,.198,.084],[.057,.186,.079],[.137,.328,.083]);
    cradle();
    const p=pot(-.236,0,.196,.241,'cradle',true,'bowl'),q=pot(.215,.018,.155,.197,'cradle',false);
    crown(p,.394,12,-PI/2,3.56,false);crown(q,.336,9,-PI/2,3.68);
    vine(p,-PI/2,.309,.139,.965,11,.018);vine(q,-PI/2,.326,.135,.668,8,-.052);
  }
  // Window herbs above the tea shutters, with the air intake kept free.
  {
    const {pot,crown,vine}=group('Tea',12.387,4.05,85.961,85,[.295,.106,.052],[.061,.141,.054],[.195,.389,.101]);
    const p=pot(0,0,.154,.221,1798),q=pot(-.015,-.426,.103,.156,1798,false);
    crown(p,.348,12,PI,3.34);crown(q,.228,7,PI,3.4,false);
    vine(p,PI,.372,.148,.916,10,0);
    crown(pot(-.012,.563,.127,.178,1798,true,'jar'),.273,8,PI,3.45,false);
  }
  // Blade fans shelter against the workshop's blank end, outside the mat.
  {
    const {pot,crown}=group('Workbench',-2.925,7.2,99.332,55,[.109,.209,.181],[.039,.121,.061],[.106,.255,.128]);
    const p=pot(0,0,.302,.507,1813,true,'jar');
    crown(p,.961,19,.24,4.22);crown(plus(p,[.127,0,-.05]),.514,11,-.86,4.9,false);
  }
  // Sewing-room terrace, clear of both long rails.
  {
    const {pot,crown,stem}=group('Sewing',8.094,7.2,116.021,512,[.279,.17,.093],[.05,.172,.095],[.138,.284,.109]);
    const p=pot(0,0,.301,.373,1783,true,'bowl');
    for(const [x,z,h,r,n] of [[-.083,-.052,.851,.563,16],[.079,.086,.406,.422,12]]){
      const foot=plus(p,[x,0,z]),top=plus(foot,[x*.68,h,z*1.46]);
      stem([foot,plus(foot,[x*.25,h*.78,z*.56]),top],.043);
      crown(top,r,n,PI/2,5.3);
    }
  }
  // Dye porch. Guide a cutting through the open slot below the middle bar.
  {
    const {pot,crown,vine}=group('Dye',.157,7.2,122.112,987,[.399,.11,.051],[.063,.159,.055],[.148,.311,.067]);
    const p=pot(0,-.067,.207,.178,1771,true,'bowl'),q=pot(-.569,-.099,.137,.216,1771,false,'jar');
    crown(p,.251,13,PI/2,4.37,false);crown(q,.264,8,PI/2,4.12,false);
    vine(q,-PI/2,.668,.235,1.217,12,-.047);
  }
  return result;
}

export function planting(survey){return grow(survey)}

// All checks below are offline. Test the triangles actually used by lay,
// including thin shoots whose vertices straddle a window or guard.
function verify(survey){
  const bases=[],groups=grow(survey,bases),all=[],stats={};
  const ext=ps=>[0,1,2].map(i=>[min(...ps.map(p=>p[i])),max(...ps.map(p=>p[i]))]);
  const AABB=b=>[[b.u0,b.u1],[b.y,b.h],[b.v0,b.v1]];
  const overlaps=(a,b)=>a.every(([l,h],i)=>l<b[i][1]-1e-7&&h>b[i][0]+1e-7);
  const X=[1,0,0],Z=[0,0,1],axes=[X,up,Z];
  function crosses(T,B){
    const centre=B.map(([a,b])=>(a+b)/2),r=B.map(([a,b])=>(b-a)/2),V=T.map(p=>diff(p,centre));
    const E=V.map((p,i)=>diff(p,V[(i+1)%3]));
    for(const n of [cross(E[0],E[1]),...E.flatMap(e=>axes.map(x=>cross(x,e)))]){
      const len=hypot(...n);if(len<1e-12)continue;
      const d=dot(r,n.map(abs)),p=V.map(v=>dot(v,n));
      if(min(...p)>=d-1e-7*len||max(...p)<=-d+1e-7*len)return false;
    }
    return true;
  }
  const blockers=new Set(),bad=new Set(),names=new Set();
  let normalMin=1,roundedMin=1,clearance=Infinity,roofGap=Infinity;
  const c=cos(survey.angle),s=sin(survey.angle),[U,V]=survey.origin;
  const world=([x,y,z])=>[U+c*x+s*z,y+10,V+c*z-s*x].map(Math.fround);
  const roofPaths=[[[5.86,81.13],[-4.26,81.13],[-4.26,85.52],[2.6,85.52],[2.6,91.6],[1.66,94.3],
    [2.6,98],[2.6,111.12],[5.54,111.12],[5.54,123.54],[2.6,123.54],[2.6,127.47],
    [14.66,127.47],[14.66,131.5],[2.3,131.5],[2.3,136.2]],[[14.3,123.54],[-.65,123.54],[-.65,126.3]]];
  // A point every 20 mm along the complete upper centreline. Test the
  // distance to each clump's encompassing rectangle, conservative at bends.
  const path=[];
  for(const points of roofPaths)for(const [i,a] of points.slice(0,-1).entries()){
    const b=points[i+1],n=Math.ceil(hypot(...diff(b,a))/.02);
    for(let j=0;j<=n;j++)path.push(plus(a,diff(b,a),j/n));
  }
  const boxes=survey.boxes.map(AABB);
  for(const {name,u,y,v,kind,color,faces} of groups){
    check(!names.has(name)&&name.startsWith('cwPlant'),'Name '+name);names.add(name);
    check(color.every(c=>c>0&&c<1)&&faces.length>0,'Tint '+name);
    const B=ext(faces.flatMap(f=>f.P).map(p=>plus(p,[u,y,v])));
    const candidates=boxes.map((b,i)=>overlaps(b,B)?i:-1).filter(i=>i>=0);
    const key=name.slice(7).replace(/(Pot|Lip|Shade|Soil|Mount|Sun|Fresh)$/,'');
    const rec=stats[key]??={triangles:0,low:Infinity,top:-Infinity,route:Infinity};
    rec.low=min(rec.low,B[1][0]);rec.top=max(rec.top,B[1][1]);
    clearance=min(clearance,B[1][0]);
    for(const [x,z] of path)rec.route=min(rec.route,hypot(max(0,x-B[0][1],B[0][0]-x),max(0,z-B[2][1],B[2][0]-z))-.01);
    roofGap=min(roofGap,rec.route);
    for(const {P,N} of faces){
      check(P.length===4&&N.length===4&&P.flat().every(Number.isFinite)&&
        N.every(n=>abs(hypot(...n)-1)<1e-6),'Malformed '+name);
      for(const tri of [[0,1,2],[0,2,3]]){
        const T=tri.map(i=>plus(P[i],[u,y,v])),[A,C,D]=T;
        const normal=unit(cross(diff(C,A),diff(D,A)));
        const dp=min(...tri.map(i=>dot(normal,N[i])));
        if(dp<=0)bad.add(name);normalMin=min(normalMin,dp);
        const [a,b,d]=T.map(world),rounded=unit(cross(diff(b,a),diff(d,a)));
        roundedMin=min(roundedMin,...tri.map(i=>{
          const [x,h,z]=N[i];return dot(rounded,[c*x+s*z,h,c*z-s*x]);
        }));
        const bounds=ext(T);
        for(const i of candidates)if(overlaps(bounds,boxes[i])&&crosses(T,boxes[i]))blockers.add(name+' #'+i);
        all.push(T);rec.triangles++;
      }
    }
  }
  function blocks(T,E,D){
    const [a,b,c]=T,e=diff(b,a),f=diff(c,a),p=cross(D,f),den=dot(p,e);
    if(abs(den)<1e-10)return false;
    const s=diff(E,a),u=dot(p,s)/den;if(u<0||u>1)return false;
    const q=cross(s,e),v=dot(q,D)/den;if(v<0||u+v>1)return false;
    const t=dot(q,f)/den;
    return t>0&&t<1;
  }
  const lines={beacon:0,bridge:0,canopy:0,stair:0,turn:0};
  function ray(id,eye,target){
    const dir=diff(target,eye);
    if(all.some(T=>blocks(T,eye,dir)))lines[id]++;
  }
  for(let i=0;i<16;i++)for(let j=0;j<13;j++)ray('beacon',[-.42,1.45,38.5],[4.05+i*.21,.1+j*.4,56.8]);
  for(let i=0;i<23;i++)ray('bridge',[1.1,8.7,99.42],[-3.8+i*.2,10.45,121.8]);
  for(let i=0;i<15;i++)ray('canopy',[0,.95,62],[-3.8+i*.25,11.09,90.76]);
  for(let i=0;i<24;i++)for(const z of [79.61,80.25,81.18,82.3])ray('stair',[0,.95,62],[4.2-(i+.5)*7.25/24,(i+1)*.15+.04,z]);
  for(let i=0;i<12;i++)for(const z of [84.11,85,86.2])ray('turn',[10.1,1.65,73.9],[-3.05+(i+.5)*.31,3.6+(i+1)*.15+.04,z]);
  console.log(JSON.stringify({stats,records:groups.length,triangles:all.length,lines,clearance,roofGap,normalMin,roundedMin,bad:[...bad],blockers:[...blockers],bases},(k,v)=>typeof v==='number'?+v.toFixed(4):v,2));
  check(groups.length<=45&&all.length<=12000,'Above study budget');
  check(!blockers.size&&!bad.size&&roundedMin>0,'Surface clash or inverted face');
  check(clearance>2.85&&roofGap>.8,'Route intrusion');
  check(!Object.values(lines).some(Boolean),'Sightline cut');
  // Negative controls for a displaced balcony and a missing bracket seat.
  for(const id of [1686,1797]){
    let rejected=false;
    try{planting({...survey,boxes:survey.boxes.filter(b=>b.id!==id)})}catch(e){rejected=true}
    check(rejected,'Removed support ignored');
  }
}
if(typeof process!=='undefined'&&process.argv?.[1]?.endsWith('court-planting.mjs')&&process.argv.includes('--self-test')){
  const file='node:fs';
  import(file).then(({readFileSync})=>verify(JSON.parse(readFileSync('chunk/shots/city/B7/survey.json'))));
}
