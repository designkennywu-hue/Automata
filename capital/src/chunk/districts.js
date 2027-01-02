import {localCrossings} from './local-crossings.js';
import {marketLane} from './market-lane.js';
import {area,cut,edges,holds} from '../fabric.js';
import {fit} from '../blocks.js';

// Split the large extensions at two scales. Through streets share a midpoint
// on the same boundary. Smaller streets can terminate on either side.
export function district(c,{Q,B,H,flip,rnd,open,free,stand,places,drape,Y0,split,out}) {
  const rail=H.lines.some(l=>l.kind==='rail'&&l.xz.some(p=>holds(c.p,...p)));
  const arterial=c.kinds.includes('main');
  const type=c.district=rail?'market':area(c.lot)>95000?'campus':arterial?'avenue':'garden';
  const [pressure,width,skew]={
    market:[1.06,10,.17],avenue:[1.28,14,.045],campus:[.76,11,.09],garden:[.69,9,.13]
  }[type];
  const y=Y0+.21;
  const parcels=[],trees=[],special=[];
  function divide(p,level){
    const r=fit(p);
    if(area(p)<(type==='market'?6500:10500)||level>=5){parcels.push({p,r});return}
    let a=r.a+(r.L>r.W?0:Math.PI/2)+rnd(-skew,skew);
    const offset=rnd(-.12,.12)*Math.max(r.L,r.W);
    let nx=Math.cos(a),nz=-Math.sin(a),x=r.x+nx*offset,z=r.z+nz*offset;
    if(!level&&c.p.length===4){
      const e=edges(c.p),i=e[0].l+e[2].l>e[1].l+e[3].l?0:1;
      [x,z]=e[i].m;
      const [u,v]=e[i+2].m,d=Math.hypot(v-z,u-x);
      nx=(v-z)/d;nz=(x-u)/d;
    }
    const gap=level?rnd(4.4,6.8):width;
    const side=(s,d)=>q=>cut(q,x+nx*s*d,z+nz*s*d,s*nx,s*nz);
    const halves=[1,-1].map(s=>side(s,gap/2)(p));
    if(halves.some(q=>q.length<3||area(q)<900)){parcels.push({p,r});return}
    if(!level){
      for(const s of [1,-1]){
        const strip=side(-s,-gap/2)(side(s,gap/2-1.7)(p));
        drape('walk',strip,()=>Y0,.195,40);

        for(let t=-r.L-r.W;t<r.L+r.W;t+=14){
          const u=x-nz*t+s*nx*(gap/2-.85),v=z+nx*t+s*nz*(gap/2-.85);
          if(holds(strip,u,v)&&free(u,v,3)&&edges(p).every(e=>(u-e.a[0])*e.in[0]+(v-e.a[1])*e.in[1]>6)){
            trees.push(t);
            Q.tree(u-s*nx*.5,y,v-s*nz*.5,.68);
          }
        }
      }
      c.collector={x,z,nx,nz,width};
    }
    halves.forEach(q=>divide(q,level+1));
  }
  divide(c.lot,0);
  parcels.sort((a,b)=>b.r.A-a.r.A);
  let school=false,halls=0,courts=0;
  const gardens=[];
  for(const {p,r} of parcels){
    const rotate=r.W>r.L, a=r.a+(rotate?Math.PI/2:0),f=Q.frame(r.x,r.z,a);
    const L=Math.max(r.L,r.W)-6,D=Math.min(r.L,r.W)-6;
    const clear=L>42&&D>28&&open(r.x,r.z,a,L+3,D+3);
    const slab=(u,v,w,d,n,turn=0,campus=false)=>{
      const [x,z]=f.at(u,v);
      const styles=Object.values(B.HIGH),front=Q.frame(x,z,a+turn);
      const style=styles[Math.floor(rnd(styles.length))];
      const h=style(front,y,w,d,n);
      if(campus||style===B.HIGH.blank)secondFront(front,y,w,d,n,h,campus);
      stand([x,z,a,w,d]);
    };
    const ground=mat=>{special.push(p);drape(mat,p,()=>Y0,.2,40)};
    const distant=(name,d)=>!places.some(([label,x,z])=>label.startsWith(name)&&Math.hypot(x-r.x,z-r.z)<d);
    if(clear&&!school&&distant('School grounds',560)&&L>65&&D>48&&type!=='market'){
      school=true;ground('grass');
      slab(0,-D/2+7,L*.88,14,4,0,true);
      const w=Math.min(86,L-6),d=Math.min(48,D-20),v=8;
      // Rounded running lanes around a smaller pitch. Draw the markings
      // in the street mesh so there are no raised collision seams.
      const point=(u,b,h)=>{const [x,z]=f.at(u,v+b);return [x,y+h,z]};
      const arc=(s,t,R)=>point(s*((w-d)/2+R*Math.cos(t)),s*R*Math.sin(t),0);
      const ring=(mat,radius,band,h)=>{
        const loop=R=>[1,-1].flatMap(s=>Array.from({length:21},(_,i)=>{
          const q=arc(s,(i/20-.5)*Math.PI,R);q[1]+=h;return q;
        }));
        const inner=loop(radius-band),outer=loop(radius);
        for(let i=0;i<outer.length;i++){
          const j=(i+1)%outer.length;
          flip(mat,outer[i],outer[j],inner[j],inner[i]);
        }
      };
      ring('track',d/2,3.5,.018);
      for(let k=0;k<=3;k++)ring('chalk',d/2-.13-k*1.08,.095,.033);
      const pitchW=w-8-(d-8)*.28,pitchD=(d-8)*.65;
      const line=(u,b,l,t)=>flip('chalk',...[[1,1],[1,-1],[-1,-1],[-1,1]]
        .map(([i,j])=>point(u+i*l/2,b+j*t/2,.02)));
      for(const s of [-1,1]){
        line(0,s*pitchD/2,pitchW,.14);
        line(s*pitchW/2,0,.14,pitchD);
        for(const b of [-1,1])line(s*(pitchW/2-3),b*pitchD*.23,6,.14);
        line(s*(pitchW/2-6),0,.14,pitchD*.46);
      }
      line(0,0,.14,pitchD);
      // Leave the short sides open for access. Connect the outer long
      // side to both surrounding streets and keep gate posts off the walk.
      const edge=v+d/2+1.5;
      const band=(lo,hi)=>cut(cut(p,...f.at(0,lo),Math.sin(a),Math.cos(a)),
        ...f.at(0,hi),-Math.sin(a),-Math.cos(a));
      drape('walk',band(edge-1.18,edge+1.18),()=>Y0,.23,30);
      for(const s of [-1,1]){
        for(const b of [-1,1])f('box',s*w/2,y,edge+b*1.32,.42,1.45,.42,'stone',[.42,.38,.32],{seed:.5});
      }
      // Preserve the displaced field boxes' seed consumption.
      for(let i=0;i<13;i++)rnd();
      places.push(['School grounds',...f.at(0,v)]);
    }else if(clear&&type==='market'&&halls<1&&distant('Covered market',300)){
      ground('pad');halls++;
      const w=Math.min(70,L),d=Math.min(16,D*.39);
      marketLane(f,y,w,d,rnd);
      for(const s of [-1,1])stand([...f.at(0,s*(d/2+3)),a,w,d]);
      places.push(['Covered market',r.x,r.z]);
    }else if(clear&&D>44&&gardens.every(([x,z])=>Math.hypot(x-r.x,z-r.z)>150)&&courts<parcels.length*(type==='garden' ? .17 : .06)){
      gardens.push([r.x,r.z]);courts++;ground('grass');
      const wing=L>63&&rnd()<.55;
      for(const s of [-1,1])slab(wing?8:0,s*(D/2-7),(L-(wing?16:0))*rnd(.72,.97),13,Math.round(rnd(5,10)*pressure),s<0?Math.PI:0);
      if(wing){
        const [x,z]=f.at(-L/2+7,0);
        B.green(Q.frame(x,z,a+Math.PI/2),y,D*.86,13,32);
        stand([x,z,a+Math.PI/2,D*.86,13]);
      }
      // Clip the path to real street edges instead of ending in the lawn.
      // In a three-sided court the west wing closes the far end.
      const ux=Math.cos(a),uz=-Math.sin(a);
      const strip=(poly,nx,nz,lo,hi)=>{
        const at=t=>[r.x+t*nx,r.z+t*nz];
        return cut(cut(poly,...at(lo),nx,nz),...at(hi),-nx,-nz);
      };
      const start=wing?14-L/2:-Infinity;
      let walk=strip(p,-uz,ux,-1.5,1.5);
      if(wing)walk=cut(walk,...f.at(start,0),ux,uz);
      drape('walk',walk,()=>Y0,.228,30);
      const door=wing?8:0,front=D/2-13.5;
      for(const sign of [-1,1]){
        const path=strip(strip(p,ux,uz,door-1.4,door+1.4),-uz,ux,
          sign<0?-front:1.5,sign<0?-1.5:front);
        drape('walk',path,()=>Y0,.228,30);
      }
      // Keep the same parcel seed after retiring the old path box.
      rnd();
      for(let u=(wing?21:5)-L/2;u<L/2-3;u+=8)for(const s of [-1,1]){
        const offset=Math.abs(u-door)<2.6?door+Math.sign(u-door||1)*2.6:u;
        const [x,z]=f.at(offset,s*rnd(4,6));
        Q.tree(x,y,z,rnd(.6,.95));
      }
    }else {
      // Irregular blocks can have a much larger span than their fitted rectangle.
      // Keep a walkable passage instead of stranding a paved interior.
      if(D>37&&L>45){
        // Let a back lane follow the parcel taper. Keep at least 14m of
        // buildable depth on each side at the ends of the fitted rectangle.
        const slack=Math.min(8,D/2-16.5);
        const angle=a+Math.atan2(slack*Math.sin(r.x/41+r.z/28),L);
        const n=[Math.sin(angle),Math.cos(angle)];
        const shift=slack*.45*Math.cos(r.z/51);
        for(const sign of [-1,1]){
          const h=cut(p,r.x+(shift+sign*2.2)*n[0],r.z+(shift+sign*2.2)*n[1],sign*n[0],sign*n[1]);
          split(h,out);
        }
      }else split(p,out);
    }
  }
  if(c.collector)localCrossings(c,[...special,...out],trees,flip,Y0,free);
  c.features={school,halls,courts};
  return pressure;
}

// The arcade faces the public street. Give the opposite elevation windows,
// covered doors and a shared walk facing the field or the residential lane.
function secondFront(f,y,w,d,n,h,campus){
  const face=d/2,storey=(h-4.2)/(n-1);
  const bays=Math.max(3,Math.floor(w/(campus?7.8:6.6))),span=w/bays;
  const shell=campus?[.58,.54,.42]:[.39,.385,.36],glass=[.06,.112,.14];
  const panel=(x,b,z,l,H,t,mat,c,near=340)=>
    f('box',x,y+b,face+z,l,H,t,mat,c,{seed:.61,near});
  const doors=new Set([Math.floor(bays*.25),Math.floor(bays*.75)]);
  for(let i=0;i<bays;i++){
    const x=(i+.5)*span-w/2;
    const entry=doors.has(i);
    if(entry){
      panel(x,0,.085,3.4,3.1,.18,'plain',shell);
      panel(x,0,.19,2.8,2.72,.08,'plain',glass);
      panel(x,0,.245,.08,2.72,.045,'plain',shell,140);
      panel(x,3.1,.77,4.7,.23,1.62,'plain',campus?[.13,.24,.23]:shell);
    }else{
      panel(x,1,.045,span*.71,1.92,.12,'ribbon',glass);
    }
    // Vertical frames divide the broad bands into individual opening lights.
    for(const s of [-1,0,1]){
      const from=entry?4.2:0;
      if(!campus&&entry)break;
      panel(x+s*span*.202,from+.72,.14,.088,h-from-.95,.11,'plain',shell,180);
    }
    if(!campus&&entry){
      panel(x,4.2,.09,2.7,h-4.2,.24,'slots',glass,660);
      continue;
    }
    for(let k=0;k<n-1;k++){
      const base=4.2+k*storey;
      panel(x,base+.77,.05,span*.82,storey*.56,.15,'ribbon',glass,620);
      panel(x,base+storey-.44,.19,span-.07,.15,.43,'plain',shell);
    }
  }
  if(campus){
    panel(0,0,1.35,w,.04,2.7,'paving',[.33,.32,.3]);
    for(let i=0;i<=bays;i++)
      panel((i/bays-.5)*(w-.4),0,1.48,.25,3.1,.28,'stone',shell);
    panel(0,3.08,.88,w,.27,1.81,'stone',shell,700);
  }
}
