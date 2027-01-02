// B15 private fit only. Edit selected B14 arcade sections in their original
// finish buckets and append native glazed City rooms at the end of the draw list.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {ext,segment,dot,sub} from './campus-west-mesh.mjs';
import {kit,facade} from './campus-arcade-forms.mjs';

const read=file=>JSON.parse(readFileSync(new URL('../../'+file,import.meta.url)));
const key=(p,y,h)=>[...p.flat().reduce((a,n,i)=>(a[i%2]+=n/4,a),[0,0]),y,h].map(t=>Math.round(t*1e5)).join('/');
function square(K,seven,omit,panes){
  const [{p:g},{p:r},{p:s}]=seven.buildings;
  const studio=facade(s),office=facade([s[0],s[3],s[2],s[1]]);
  const opposite=facade([r[1],r[0],r[3],r[2]]),turn=facade([r[0],r[3],r[2],r[1]]);
  const gallery=facade([g[1],g[0],g[3],g[2]]);
  // x, span, previous head and sill geometry and the new fit. Keep the
  // deep studio sound baffles low and the ticket office's street blind.
  for(const [f,x,w,y,h,n,tone,datum] of [
    [studio,2.27,4.29,7.12,3.36,6,'glass',7.02],
    [studio,9.3,5.8,4.36,4.64,12,'jade'],
    [office,8.18,8.49,8.07,3.63,13,'glass',8.09],
    [opposite,.24,4.26,4.01,2.836,9,'glass',3.398],
    [opposite,2.84,5.24,8.17,2.836,9,'red'],
    [gallery,1.27,5.51,5.36,2.46,8,'glass',4.79],
    [gallery,9.52,4.19,5.36,2.46,6,'jade'],
    [turn,18.79,5.086,4.37,3.459,6,'blue']
  ]){
    omit(f,x,x+w,-.17,0,y,y+h);
    omit(f,x-.09,x+w+.09,-.411,0,y-.119,y);
    for(let i=0;i<n;i++){
      const u=x+.081+i*(w-.19)/n;
      omit(f,u,u+.11,-.32,-.17,y+.06,y+h-.06);
    }
    const line=segment(f.at(x,0),f.at(x+w,0)),l=line.d;
    const side=dot(line.v,sub(f.at(x,-.2),line.at(0)))>0?1:-1;
    const b=K.station('10 square',{at:(u,d)=>line.at(u,d*side)});
    const low=datum??y,high=datum?low+3.5:y+h;
    b(-.12,l+.12,0,.404,low-.116,low,'stone','sill');
    b(-.105,l+.105,0,.318,high,high+.096,'tin','drip');
    for(const u of [-.083,l])b(u,u+.083,0,.218,low,high,'ink','reveal');
    if(datum){
      const [X,Z]=line.at(l/2,side*.068);
      b(0,l,0,.136,low,high,'stone','native glass');
      panes.push({block:K.blocks.at(-1),X,Z,y:low,w:l,a:-Math.atan2(line.u[1],line.u[0])});
      // Deep wood mullions align with the shader's 3 m room divisions.
      const cells=Math.max(1,Math.round(l/3));
      for(let j=1;j<cells;j++){
        const a=l*j/cells;
        b(a-.045,a+.045,.136,.235,low,high,'oak','mullion');
      }
    }else{
      b(0,l,0,.104,low,high,'ink','shutter recess');
      const count=l>5?4:2,pitch=l/count;
      for(let j=0;j<count;j++){
        const a=j*pitch+.044,c=(j+1)*pitch-.044;
        b(a,c,.104,.167,low+.056,high-.056,tone,'folding shutter');
        for(const t of [low+.242,high-.378]){
          b(a+.021,c-.021,.167,.216,t,t+.136,'oak','strap');
          const hook=j%2?c-.17:a+.086;
          b(hook,hook+.084,.216,.254,t+.016,t+.12,'bronze','hinge');
        }
        for(let k=0;k<4;k++){
          const z=high-.61-k*.125;
          b(a+.125,c-.125,.167,.24,z,z+.051,'tin','vent');
        }
        if(high-low>3.2)b(a+.033,c-.033,.167,.217,low+1.39,low+1.51,'oak','rail');
      }
    }
  }
}

function reed(K,ten,omit){
  const {p}=ten.buildings[0],f=facade([p[1],p[0],p[3],p[2]]);
  const a=f.length*.11/3,c=f.length*.90/3,mid=(a+c)/2,D=.49*f.width,H=3.49;
  // Keep the same luminous area. Drop the trough clear of its flush
  // mounting, hung on two narrow stems with positive space above it.
  omit(f,mid-1.08,mid+1.08,D-.77,D-.237,H-.153,H);
  omit(f,mid-.96,mid+.96,D-.657,D-.35,H-.187,H-.153);
  const tray=K.station('10 REED',f);
  for(const s of [-.884,.884])tray(mid+s-.041,mid+s+.041,D-.56,D-.46,H-.19,H,'bronze','pendant');
  tray(mid-1.08,mid+1.08,D-.77,D-.237,H-.316,H-.19,'ink','tray');
  tray(mid-.96,mid+.96,D-.657,D-.35,H-.35,H-.316,'lamp','diffuser');
  // Project only over the narrow strips between the bench, counter and
  // side walls. On the left, restored woodwinds sit on separate felt pads.
  const rack=K.station('10 REED',{at:(u,d)=>f.at(c-d,u)});
  rack(.56,2.83,0,.075,.76,2.53,'oak','sound board');
  rack(.622,2.768,.075,.095,.865,2.453,'ink','felt');
  rack(.478,2.912,0,.308,2.53,2.614,'jade','rack cap');
  rack(.507,2.883,.095,.325,.922,1.003,'bronze','stand');
  for(let j=0;j<5;j++){
    const x=.83+.429*j,h=[2.19,1.98,2.32,1.774,2.06][j],body=j%2?'bronze':'oak';
    rack(x-.141,x+.141,.119,.302,1.003,1.055,'jade','foot');
    rack(x-.096,x+.096,.104,.296,1.055,1.148,'bronze','bell');
    rack(x-.069,x+.069,.131,.269,1.148,1.211,body,'collar');
    rack(x-.044,x+.044,.156,.244,1.211,h,body,'pipe');
    rack(x-.059,x+.059,.141,.259,h,h+.042,'rice','ferrule');
    rack(x-.029,x+.029,.171,.229,h+.042,h+.12,'oak','mouthpiece');
    for(let i=0;i<5;i++){
      const q=1.308+i*(h-1.39)/4;
      rack(x-.026,x+.026,.244,.274,q,q+.04,'rice','key');
    }
    rack(x-.033,x+.033,.095,.156,h-.193,h-.154,'tin','retainer');
  }
  // Opposite the pipes, three levels of different hard cases, a lower
  // open cubby of scores and leather grips bright against the dark shell.
  const shelf=K.station('10 REED',{at:(u,d)=>f.at(a+d,u)});
  for(const u of [.573,1.659,2.8])shelf(u,u+.076,0,.064,.83,2.657,'tin','bracket');
  for(let j=0;j<3;j++){
    const y=.947+.556*j;
    shelf(.499,2.95,.064,.36,y,y+.066,'oak','shelf');
    if(j===0)for(let i=0;i<7;i++){
      const u=.63+.118*i;
      shelf(u,u+.109,.08,.321,y+.066,y+.406+i%3*.046,['jade','rice','blue','red'][i%4],'score');
    }
    for(let i=j?0:1;i<2;i++){
      const u=.618+1.135*i,z=y+.066;
      const col=['jade','red','ink','blue','ink','red'][j*2+i],w=.988-.107*((2*i+j)%3);
      shelf(u,u+w,.081,.307,z,z+.261,col,'case');
      shelf(u-.017,u+w+.017,.07,.318,z+.261,z+.324,'tin','lid');
      for(const v of [u+.069,u+w-.134])shelf(v,v+.065,.318,.337,z+.27,z+.311,'bronze','latch');
      shelf(u+w/2-.139,u+w/2+.139,.307,.349,z+.106,z+.163,'oak','handle');
    }
  }
  tray.lamp(mid,D-.505,H-.391,5.62,5.86);
}

export function trade(spec){
  const [seven,ten]=read('research/campus-density.json').blocks,panes=[],cut=new Set();
  const fresh={...spec,rails:{},data:[],draws:[]};
  const K=kit(spec); // use native kit.check against every adjacent B14 mass
  const omit=(f,a,b,d,e,y,h)=>cut.add(key([f.at(a,d),f.at(b,d),f.at(b,e),f.at(a,e)],y,h));
  square(K,seven,omit,panes);
  reed(K,ten,omit);
  const removed=cut.size,buckets=new Map();
  for(const d of spec.draws.filter(q=>q.mesh.startsWith('10Arcade'))){
    const {mesh,x,y,z}=d,F=spec.rails[mesh],keep=[];
    let dropped=0;
    for(let k=0;k<F.length;k+=6){
      const p=F[k].P.map(([u,,v])=>[x+u,z+v]),lo=y-10+F[k].P[0][1],h=y-10+F[k+1].P[0][1];
      if(cut.delete(key(p,lo,h))){dropped++;continue;}
      K.base.push({p,y:lo,h,lim:ext(p),tag:mesh+' '+k/6});
      keep.push(...F.slice(k,k+6));
    }
    buckets.set(mesh,{d,dropped,added:0,keep});
  }
  assert(!cut.size,'Missing donor sections '+[...cut].join(' '));
  const proof=K.check();
  assert(!proof.faults.length&&!proof.loose.length,JSON.stringify(proof).slice(0,1600));
  const glass=[];
  for(const [k,{block,X,Z,y,w,a}] of panes.entries()){
    const first=spec.data.length/12;
    assert.equal(spec.draws.length,first);assert(w>=3);
    glass.push(first);
    spec.draws.push({first,count:1,mesh:'box',x:X,y:y+11.75,z:Z,r:Math.hypot(w,3.5,.136)/2+.011});
    spec.data.push(X,10+y,Z,a,w,3.5,.136,66,.37,.366,.32,[.227,.58,.846,.469][k]);
  }
  const T=kit(fresh);
  T.blocks.push(...K.blocks.filter(t=>!panes.some(v=>t===v.block)));
  T.emit();
  for(const {mesh,x,y,z} of fresh.draws){
    const bucket=buckets.get(mesh),{d}=bucket;
    const delta=[x-d.x,y-d.y,z-d.z];
    for(const {P,N} of fresh.rails[mesh]){
      const pts=P.map(q=>q.map((u,i)=>u+delta[i]));
      bucket.keep.push({P:pts,N});
      d.r=Math.max(d.r,...pts.map(q=>Math.hypot(...q)+.02));
    }
    bucket.added=fresh.rails[mesh].length/6;
  }
  const changed=[];
  for(const [mesh,{d,dropped,added,keep}] of buckets)if(dropped||added){
    spec.rails[mesh]=keep;
    changed.push({mesh,first:d.first,dropped,added});
  }
  // A narrow warm wash under the lip of the existing range hood.
  // Aim toward the corner and tile return, clear of the gap to the kitchen.
  const {angle:A,origin:[X,Z]}=read('chunk/shots/city/B7/survey.json');
  const S=Math.sin(A),C=Math.cos(A),u=6.09,v=5.86,p=3.03,dx=.736,dz=Math.sqrt(1-dx*dx-.24**2);
  const wash=[X+C*u+S*v,12.002,Z-S*u+C*v,3.19,p,p*.595,p*.286,.68,dx*C+dz*S,-.24,dz*C-dx*S,-.18];
  spec.lights.push(...wash);
  return {removed,proof,changed,glass,wash,reedLight:K.lamps[0],extra:panes.length,extraTriangles:(K.blocks.length-removed)*12};
}
