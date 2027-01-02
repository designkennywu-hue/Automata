// Court Walk, tree on the side of the junction. Root and branches share
// the planting kit's local axes. The trial packs the same finishes together.
const {sin,cos,hypot,PI,min,max,abs}=Math;
const add=(p,d,t=1)=>p.map((x,i)=>x+d[i]*t);
const sub=(p,q)=>add(p,q,-1);
const dot=(p,q)=>p.reduce((n,x,i)=>n+x*q[i],0);
const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d];
const unit=p=>p.map(x=>x/hypot(...p));
const radial=a=>[sin(a),0,cos(a)];
const up=[0,1,0],tau=2*PI;
const finishes={
  Pot:['clay',[.52,.198,.084]],Rim:['paint',[.50,.395,.229]],
  Bed:['soil',[.097,.052,.023]],Trunk:['wood',[.313,.153,.056]],
  Deep:['leaf',[.039,.121,.061]],Shade:['leaf',[.057,.186,.079]],
  Green:['leaf',[.137,.328,.083]],Tip:['leaf',[.195,.389,.101]]
};
export function canopy(survey){
  // 5 cm back from the end of the paved apron. The circular lip
  // finishes inside its own 1.02 m footprint. No buried base polygon.
  const u=-5.14,y=.009,v=77.65;
  if(!survey.boxes.some(b=>b.id===1797&&abs(b.u0+5.6)<.001&&abs(b.v0-79.6)<.001))
    throw Error('Resurvey the verge beside the repair stall');
  const parts=new Map();
  let seed=714;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  function face(t,P,N){
    if(!parts.has(t)){
      const [kind,color]=finishes[t];
      parts.set(t,{name:'cwPlantTree'+t,u,y,v,kind,color,faces:[]});
    }
    if(!N)N=Array(4).fill(unit(cross(sub(P[2],P[0]),sub(P[3],P[1]))));
    parts.get(t).faces.push({P,N});
  }
  const band=(A,B,emit)=>A.forEach((p,i)=>{
    const k=(i+1)%A.length;
    emit([p,A[k],B[k],B[i]],i,k);
  });
  const disk=(r,h,n)=>Array.from({length:n},(_,i)=>add([0,h,0],radial(i*tau/n),r));
  const soil=.626;
  const pot=[[.381,0],[.381,.058],[.35,.058],[.35,.111],[.444,.253],[.478,.529],[.51,.539],
    [.51,.581],[.492,.59],[.492,.661],[.51,.679],[.51,.713],[.428,.713],[.42,soil]];
  for(const [i,[r,h]] of pot.entries())if(i){
    const [s,k]=pot[i-1],normal=j=>unit(add([0,s-r,0],radial(j*tau/16),h-k));
    band(disk(s,k,16),disk(r,h,16),(P,j,l)=>face([7,10].includes(i)?'Rim':'Pot',P,[j,l,l,j].map(normal)));
  }
  const rim=disk(.42,soil,16);
  for(let j=0;j<16;j+=2)face('Bed',[[0,soil,0],rim[j],rim[j+1],rim[(j+2)%16]]);
  // The pollarded tree forks twice above the pot. Keep the crown out
  // of the corner behind the trunk, where the next building leans in.
  function limb(points,radii,sides=5){
    let last,basis;
    for(const [i,p] of points.entries()){
      const tangent=unit(sub(points[min(points.length-1,i+1)],points[max(i-1,0)]));
      basis=basis?unit(add(basis,tangent,-dot(basis,tangent))):unit(cross(tangent,[.47,.1,1]));
      const side=cross(tangent,basis);
      const ring=Array.from({length:sides},(_,j)=>{
        const a=tau*j/sides,w=radii[i]*(1+.092*sin(3*a+1));
        return add(add(p,basis,w*cos(a)),side,w*sin(a));
      });
      if(last)band(last,ring,(P,j)=>face(j===1&&sides>4?'Bed':'Trunk',P));
      last=ring;
    }
    return last;
  }
  const bend=[-.06,1.47,-.15],fork=[-.33,2.15,-.32],a=[-.07,2.99,-.64],
    b=[-.86,3.04,-.73],c=[-.12,3.77,-1.2],d=[.42,4.37,-1.28];
  limb([[0,soil,0],[.02,.78,-.027],bend,[-.273,1.94,-.25],fork,a,c,d,[.34,5.3,-1.67]],
    [.177,.119,.104,.113,.125,.087,.066,.045,.016],8);
  limb([fork,b,[-1.38,3.58,-1.65],[-1.59,4.12,-1.83]],[.081,.068,.05,.017],6);
  // Centers are intentionally asymmetric. Each spray ends in its own
  // growing tip above the old wood, with gaps between the lower tiers.
  // Lead the street-side sprays from the higher fork to open the view
  // down to the repair sign from the long roof.
  const sprays=[
    [b,-1.77,3.42,-1.57,.68],[b,-2.17,3.89,-2.29,.77],[b,-1.42,4.21,-1.76,.85],
    [b,-.95,3.38,-2.34,.73],[a,-.26,3.45,-2.3,.8],[c,.59,5.14,-2.72,.68],
    [c,.86,4.98,-1.56,.83],[c,1.52,5.18,-1.75,.76],[d,1.91,5.34,-1.17,.67],
    [c,1.2,5.13,-.61,.81],[c,-.39,4.4,-1.12,.76],[c,-.9,4.64,-1.94,.89],
    [c,-1.48,4.99,-2.08,.74],[c,.21,4.63,-2.58,.82],[d,.91,5.22,-1.54,.85],
    [d,.45,5.53,-1.94,.85],[d,-.57,5.26,-1.72,.71],[d,.11,5.18,-.82,.66]
  ];

  function blade(p,a,pitch,w,h,tone){
    const out=radial(a),side=radial(a+PI/2),tip=add(add(p,out,h*cos(pitch)),up,h*sin(pitch));
    const mid=add(add(p,sub(tip,p),.47),up,w*.28);
    const P=[p,add(mid,side,-w),tip,add(mid,side,w)];
    face(tone,P);face('Shade',P.slice().reverse());
  }
  // Keep the original wood random stream fixed. The leaves use a separate
  // stream so changing the size of a spray cannot move a fork or the pot.
  let leafSeed=19113;
  const rng=()=>((leafSeed=(Math.imul(leafSeed,1664525)+1013904223)>>>0)/4294967296);
  function leaf(p,heading,elev,L,w,tone){
    const f=radial(heading),direction=add(radial(heading).map(q=>q*cos(elev)),up,sin(elev));
    const lean=(rng()-.5)*1.25,side=radial(heading+PI/2);
    const flat=unit(cross(direction,side));
    const axis=add(side.map(x=>x*cos(lean)),flat,sin(lean));
    const normal=unit(cross(direction,axis));
    const at=t=>add(p,direction,L*t);
    const shoulder=add(at(.46+.085*rng()),normal,w*.22);
    const P=[p,add(shoulder,axis,-w),add(at(1),axis,(rng()-.5)*w*.39),add(shoulder,axis,w*.87)];
    // Gradually turn the normals along the margin, blending towards the sky.
    const n=unit(add(normal,up,.18));
    const N=[unit(add(n,direction,-.12)),unit(add(n,axis,-.28)),unit(add(n,direction,.21)),unit(add(n,axis,.28))];
    face(tone,P,N);
    face(tone==='Tip'?'Green':'Shade',P.slice().reverse(),N.slice().reverse().map(q=>q.map(x=>-x)));
  }
  function spray(root,r,k){
    // Advance over B12's leaf randomness, including the older tip colour.
    for(let j=0;j<(k<12?89:90);j++)random();
    const phase=rng()*tau,stems=11;
    for(let j=0;j<stems;j++){
      const a=phase+j*2.39996323+(rng()-.5)*.37;
      const out=radial(a),right=radial(a+PI/2);
      const height=.74*(j+.5)/stems-.30+.15*(rng()-.5);
      const run=(.64+.34*rng())*Math.sqrt(1-.69*height*height);
      const end=add(add(root,out,r*run),up,r*height);
      const middle=add(add(add(root,sub(end,root),.56),up,r*(rng()*.13-.01)),right,r*(rng()-.5)*.24);
      // Narrow petioles are part of the leaf mesh. Their inside edge carries
      // the roots of both alternating rows of leaves.
      const links=[root,middle,end];
      for(let i=0;i<2;i++){
        const A=links[i],B=links[i+1];
        const P=[A,B,add(B,right,i?.004:.008),add(A,right,i?.008:.011)];
        face('Deep',P);face('Deep',P.slice().reverse());
        const n=i?12:7;
        for(let m=0;m<n;m++){
          const t=(m+.15+.7*rng())/n,p=add(A,sub(B,A),t);
          const turn=(.54+.94*rng())*(m%2?1:-1);
          const tilt=(rng()-.5)*1.24+.33*height+.12*(i===1);
          const tone=(i&&k>=5&&rng()>.73)?'Tip':rng()<.37?'Shade':'Green';
          leaf(p,a+turn,tilt,.126+.102*rng(),.026+.025*rng(),tone);
        }
      }
      leaf(end,a,.2+height,.145+.05*rng(),.037,'Green');
    }
  }
  for(const [i,[base,x,h,z,r]] of sprays.entries()){
    const tip=[x,h,z];
    const mid=add(base,sub(tip,base),.49);
    mid[1]-=min(.23,(h-base[1])*.16);
    mid[2]+=.13*random()-.07;
    const ring=limb([base,mid,tip],[.037,.027,.012],4);
    spray(ring[0],r,i);
  }
  for(let i=0;i<22;i++){
    const a=i*tau/22,base=add([0,soil,0],radial(a),.207+.06*random());
    blade(base,a,.48+random(),.044,.225+random()*.145,i%3?'Shade':'Green');
  }
  return [...parts.values()];
}


// All checks below run only on the saved survey.
function inspect(survey){
  const groups=canopy(survey),tri=[],bad=[];
  const bounds=[0,1,2].map(()=>[Infinity,-Infinity]);
  let dotMin=1,lowU=-Infinity,teaClear=Infinity;
  const C=cos(survey.angle),S=sin(survey.angle);
  const send=([u,h,v])=>[survey.origin[0]+C*u+S*v,10+h,survey.origin[1]-S*u+C*v].map(Math.fround);
  const normal=([u,h,v])=>[C*u+S*v,h,-S*u+C*v];
  // At the junction the street edge is u=-4. The B10 cross path
  // runs 2 m either side of the surveyed line, with 2.85 m headroom.
  for(const g of groups)for(const {P,N} of g.faces){
    const v=P.map(p=>add(p,[g.u,g.y,g.v]));
    for(const p of v)p.forEach((x,i)=>{
      bounds[i][0]=min(bounds[i][0],x);bounds[i][1]=max(bounds[i][1],x);
    });
    if(v.some(p=>p[1]<2.85)){
      lowU=max(lowU,...v.map(p=>p[0]));
      teaClear=min(teaClear,...v.map(([x,,z])=>(z-74.740029-.138689*(x+6))/1.009572));
    }
    for(const I of [[0,1,2],[0,2,3]]){
      const T=I.map(i=>v[i]),[a,b,c]=T.map(send),n=unit(cross(sub(b,a),sub(c,a)));
      const e=min(...I.map(i=>dot(normal(N[i]),n)));
      dotMin=min(dotMin,e);if(!(e>0))bad.push(g.name);
      tri.push(T);
    }
  }
  // Conservative test against the two faces of 1796 nearest the plant.
  const old=survey.existing.find(t=>t.id===1796).p;
  const intrude=tri.filter(T=>old.every(([x,z],i)=>{
    const [X,Z]=old[(i+1)%old.length];
    return T.some(([u,,v])=>(X-x)*(v-z)-(Z-z)*(u-x)>=0);
  }));
  const touch=survey.boxes.filter(b=>bounds[0][1]>b.u0&&bounds[0][0]<b.u1&&
    bounds[1][1]>b.y&&bounds[1][0]<b.h&&bounds[2][1]>b.v0&&bounds[2][0]<b.v1);
  console.log({groups:groups.length,triangles:tri.length,bounds,dotMin,bad:bad.slice(0,4),count:bad.length,lowU,teaClear,touch:touch.length,near1796:intrude.length,sample:intrude.slice(0,2).flat()});
  function hit(E,target){
    const D=sub(target,E);
    return tri.some(([a,b,c])=>{
      const e=sub(b,a),f=sub(c,a),p=cross(D,f),den=dot(p,e);
      if(abs(den)<1e-10)return false;
      const s=sub(E,a),u=dot(p,s)/den;if(u<0||u>1)return false;
      const q=cross(s,e),v=dot(D,q)/den;if(v<0||u+v>1)return false;
      const t=dot(q,f)/den;
      return t>0&&t<1;
    });
  }
  const eyes=[[0,.95,62],[.12,1.52,69.6]];
  const lines={turn:0,steps:0,roof:0,mend:0,dew:0};
  for(const eye of eyes){
    for(let i=0;i<15;i++)if(hit(eye,[-3.8+.25*i,11.09,90.76]))lines.roof++;
    for(let i=0;i<24;i++)for(const z of [79.61,80.25,81.18,82.3])
      if(hit(eye,[4.2-(i+.5)*7.25/24,.15*(i+1)+.04,z]))lines.steps++;
    for(let i=0;i<19;i++)for(let j=0;j<6;j++)
      if(hit(eye,[-5.265+i/9,2.603+.124*j,79.644]))lines.mend++;
    if(hit(eye,[5.465,3.662,68.438]))lines.dew++;
  }
  if(hit([5.5,1.53,74],[5.465,3.662,68.438]))lines.dew++;
  for(let i=0;i<12;i++)for(const z of [84.11,85,86.2])
    if(hit([10.1,1.65,73.9],[-3.05+(i+.5)*.31,3.6+(i+1)*.15+.04,z]))lines.turn++;
  // Unoccluded bounding spans at 1080p. A projection, not an image test.
  for(let i=0;i<=18;i++)for(let j=0;j<=5;j++)
    if(hit([3.9,13.55,42.1],[-5.135+.096*i,2.786+.05*j,79.644]))lines.mend++;
  const visible=eyes.map((eye,i)=>{
    const a=i?0:10*PI/180,b=i?0:10*PI/180,f=540/Math.tan((i?35:33)*PI/180);
    const p=tri.flat().map(q=>{
      const [u,h,v]=sub(q,eye),x=-u*cos(a)+v*sin(a),z=u*sin(a)+v*cos(a),w=h*sin(b)+z*cos(b);
      return [960+f*x/w,540-f*(h*cos(b)-z*sin(b))/w];
    });
    return [0,1].map(i=>[Math.round(min(...p.map(t=>t[i]))),Math.round(max(...p.map(t=>t[i])))]);
  });
  console.log('projected bounds',JSON.stringify(visible),lines);
  if(bad.length||touch.length||intrude.length||lowU>=-4||teaClear<2||
    Object.values(lines).some(Boolean)||tri.length>26500)throw Error('Tree conflict or budget');
}
if(typeof process!=='undefined'&&process.argv?.[1]?.endsWith('court-canopy.mjs')&&process.argv.includes('--self-test')){
  const file='node:fs';
  import(file).then(({readFileSync})=>inspect(JSON.parse(readFileSync('chunk/shots/city/B7/survey.json'))));
}
