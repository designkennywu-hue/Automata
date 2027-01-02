// Study only. All extents and eye positions are in metres above the wall datum.
import {yards} from './station-yards.mjs';
import {ramps} from './station-ramp.mjs';
import assert from 'node:assert/strict';
const {min,max,ceil,cos,sin,abs,hypot,PI}=Math;
const vec=(a,b)=>b.map((x,i)=>x-a[i]),cross=([a,b,c],[d,e,f])=>[b*f-e*c,c*d-a*f,a*e-b*d];
const face=P=>{const v=cross(vec(P[0],P[1]),vec(P[0],P[2])),n=v.map(t=>t/hypot(...v));return {P,N:P.map(()=>n)}};
const palette={stone:[.34,.37,.38],shade:[.16,.21,.24],dark:[.08,.118,.134],plinth:[.42,.47,.47],
  roof:[.26,.34,.37],rust:[.55,.24,.11],mark:[.96,.54,.10],arch:[.69,.62,.44],ground:[.19,.214,.22],
  bank:[.3,.34,.34],crossing:[.57,.51,.37],blue:[.13,.27,.3],deck:[.48,.46,.405],stair:[.64,.54,.36]};

export function exchange(plan,omit=[]){
  const {section,bridge,plots,frame}=plan,normal=frame.groundRise,s=section.station;
  const [sq0,north,sq1,south]=section.square,V=bridge.v,platform=s.platform;
  const [X,Y,Z]=frame.originXYZ;
  assert(frame.yawRad===0&&normal===.14);
  const groups={},views={},paths={},blockers=[];
  function site(id,fn){
    if(omit.includes(id))return;
    const g=groups[id]={boxes:[],meshes:[]};
    const box=(x,X,v,V,y,h,mat)=>{
      assert(X>x&&V>v&&h>y&&palette[mat],id+' '+[x,X,v,V,y,h,mat]);
      g.boxes.push({x,X,v,V,y,h,mat});
    };
    // Constant-width strips along u. Sloping underside follows the deck.
    const beam=(key,p,v0,v1,mat)=>{
      const faces=[],sides=p.map(([x,bot,top])=>[[x,bot,v0],[x,top,v0],[x,top,v1],[x,bot,v1]]);
      for(let i=1;i<sides.length;i++){
        const a=sides[i-1],b=sides[i];
        for(let j=0;j<4;j++){
          const n=(j+1)%4;
          const quad=[a[j],a[n],b[n],b[j]],uniq=quad.filter((p,i)=>!quad.slice(0,i).some(q=>p.every((x,k)=>q[k]===x)));
          if(uniq.length===3)uniq.push(uniq[2]);
          if(uniq.length===4)faces.push(face(uniq));
        }
      }
      if(p[0][2]>p[0][1])faces.push(face(sides[0].slice().reverse()));
      if(p.at(-1)[2]>p.at(-1)[1])faces.push(face(sides.at(-1)));
      assert(faces.every(f=>f.N.flat().every(Number.isFinite)));
      g.meshes.push({name:'sx'+key,faces,mat});
    };
    fn(box,beam,g);
  }
  function eye(name,u,v,h,target,pitch,fov=66){
    const yaw=Math.atan2(u-target[0],v-target[1])*180/PI;
    views[name]={x:X+u,y:Y+h,z:Z+v,dist:0,yaw,pitch,fov,mood:'day'};
  }
  function trip(name,p,y=normal){paths[name]={p,y}}
  const stationWest=s.u-12.8,stationEast=s.u+12.8;
  const apron=[-1181.4,-902.6];
  site('paving',box=>{
    for(const sign of [-1,1]){
      const edge=sign<0?[-235.25,-11.1]:[11.1,235.25];
      box(...edge,...apron,.02,normal,'ground');
      // Two flat crossings demarcate the principal street without filling
      // the bridge threshold or letting pavement extend into the channel.
      for(const offset of [-1,1]){
        const u=109*sign+offset*10.5;
        for(const [a,b] of [[-1180,-1158],[-1146,-1113],[-1099,-1069],[-1052,-1031]])
          box(u-.18,u+.18,a,b,normal,normal+.014,'arch');
      }
    }
    box(sq0,sq1,north,south,normal,normal+.035,'deck');

  });
  // Two low edge bands follow the actual bend, stopping at the weigh shed,
  // loading driveway and each lateral street. The paved apron is continuous.
  const freight=plan.roads.find(t=>t.name==='Rail exchange');
  const line=freight.p.filter(([_,v])=>v>=-1000&&v<=-903);
  site('roadEdges',(_,__,g)=>{
    function edge(key,path,side,width,mat){
      const points=path.map(([x,z],i)=>{
        const [a,b]=path[max(0,i-1)],[c,d]=path[min(path.length-1,i+1)];
        const l=hypot(c-a,d-b),u=(d-b)/l,v=(a-c)/l;
        return [width/2,width/2+.64].map(q=>[x+side*q*u,normal,z+side*q*v]);
      });
      const faces=[];
      for(let i=1;i<points.length;i++){
        const [a,b]=points[i-1],[c,d]=points[i];
        const bottom=side>0?[a,c,d,b]:[a,b,d,c];
        const top=bottom.map(([x,y,z])=>[x,y+.078,z]);
        faces.push(face(top));
        // The longitudinal faces and the end returns make true kerbs.
        for(const j of [0,1,2,3]){
          const k=(j+1)%4;
          const step=side>0?j%2===0:j%2===1;
          if(!step){
            const end=side>0?j===1:j===2;
            if(end?i!==points.length-1:i!==1)continue;
          }
          faces.push(face([bottom[j],bottom[k],top[k],top[j]]));
        }
      }
      g.meshes.push({name:'sx'+key,faces,mat});
    }
    for(const side of [-1,1]){
      const banks=side<0?[[-1000,-968],[-956,-946],[-922,-905]]:[[-1000,-957],[-940,-912]];
      for(const [l,r] of banks)edge('RailBend'+(-l)+(side>0?'E':'W'),line.filter(q=>q[1]>=l&&q[1]<=r),side,freight.width,side>0?'arch':'stone');
    }
    // Approach apron and a clear freight lane following the actual bend.
    // Split at the junction. A narrow inlaid band picks out either edge.
    const track=(key,P,w,a,b,mat)=>{
      const points=P.map(([x,z],i)=>{
        const [x0,v0]=P[max(i-1,0)],[x1,v1]=P[min(i+1,P.length-1)];
        const l=hypot(x1-x0,v1-v0);
        return [a,b].map(r=>[x+(v1-v0)*r/l,normal+w,z-(x1-x0)*r/l]);
      });
      const faces=points.slice(1).map(([c,d],i)=>face([points[i][0],c,d,points[i][1]]));
      g.meshes.push({name:'sx'+key,faces,mat});
    };
    const p=[[109,-1026],...line];
    track('Freight',p,.005,-10.94,10.94,'shade');
    track('Left',p,.011,-10,-9.7,'deck');
    track('Right',p,.011,9.7,10,'deck');
    track('Division',p,.012,-.16,.16,'mark');
    for(const key of ['Winch bend','Cable return']){
      const section=plan.roads.find(t=>t.name===key);
      const path=section.p;
      // Stop outside each end junction. No kerb crosses the low path.
      const cut=(p,q,w)=>p.map((x,i)=>x+(q[i]-x)*w/hypot(...vec(p,q)));
      const pts=path.slice(1,-1);
      if(key==='Winch bend'){
        pts[0]=cut(pts[0],pts[1],11);pts.push(cut(path.at(-1),path.at(-2),13));
      }else{
        pts[pts.length-1]=cut(pts.at(-1),pts.at(-2),2);pts.unshift(cut(path[0],path[1],13));
      }
      edge(key==='Winch bend'?'Winch':'Return',pts,1,section.width,'arch');
    }
  });
  const points=bridge.points.filter(([x])=>abs(x)<=98);
  site('bridge',(box,beam)=>{
    const [a,b]=bridge.deckV,[inner,outer]=bridge.clearV;
    for(const side of [-1,1])for(const u of [15.5,37,61]){
      const x=u*side,lo=x-.7,hi=x+.7;
      const at=i=>points.find(([q])=>q===i)[2];
      const h=i=>at(Math.floor(i))+(at(ceil(i))-at(Math.floor(i)))*(i-Math.floor(i))-bridge.deckDepth;
      beam('BridgeFoot'+(side<0?'L':'R')+u.toString().replace('.',''),[[lo,normal,h(lo)],[hi,normal,h(hi)]],a+.38,b-.38,'shade');
    }
    // Build a continuous soffit with filled abutments at |u|=77.
    const slab=points.map(([x,v,h])=>[x,abs(x)>=77?normal:h-bridge.deckDepth,h]);
    // At each toe the grade closes to zero thickness on the level street.
    for(const i of [0,slab.length-1])slab[i][1]=normal;
    beam('Deck',slab,a,b,'deck');
    for(const [i,L,R] of [[0,a,inner],[1,outer,b]]){
      const edge=slab.map(([x,_,h])=>[x,h,h+1.12]);
      beam('Sill'+i,edge,L,R,i===0?'rust':'shade');
    }
  });
  // Platform and elevated track are separate. Keep the original track,
  // trains, and passenger positions. The vault reads as two stepped shells.
  site('station',box=>{
    const lo=s.v1,hi=s.v0;
    for(const hand of [-1,1]){
      const x=s.u+hand*9.1;
      box(x-3.7,x+3.7,lo,hi,8.8,platform,'plinth');
      for(let v=lo+10;v<hi;v+=20)box(x-2.1,x+2.1,v-1.6,v+1.6,normal,8.8,'shade');
      const x0=hand<0?stationWest:stationEast-1;
      for(let v=lo;v<hi;v+=20){
        // Keep both stair heads clear and leave the central platform view.
        box(x0,x0+1,v+7.5,v+9,platform,17.6,'stone');
      }
      const [a,b]=hand<0?[s.u-13.2,s.u-7]:[s.u+7,s.u+13.2];
      box(a,b,lo,hi,17.6,19.5,'shade');
      const [c,d]=hand<0?[s.u-10,s.u-1.2]:[s.u+1.2,s.u+10];
      box(c,d,lo,hi,19.5,s.crown,'stone');
      for(const z of [lo+14,hi-14]){
        const u=s.u+hand*15.6;
        box(u-2.2,u+2.2,z-4,z+4,normal,18.4,'rust');
        box(u-2.2,u+2.2,z-4,z+4,18.4,19.4,'mark');
        const gap=s.u+hand*13.1;
        box(gap-.3,gap+.3,z-2,z+2,platform-.7,platform,'arch');
      }
    }
  });
  // Two broad stair runs give a continuous, independently testable route
  // to the square without treating the solid lift block as a working lift.
  const steps=[];
  site('platformStairs',box=>{
    const w=5,inner=stationWest-w,rise=(platform-normal)/70;
    for(const dir of [-1,1]){
      const hi=V-dir*36,at=t=>hi+dir*t;
      const flight=(l,r,y,h,tone)=>{
        const a=at(l),b=at(r);box(inner,stationWest,min(a,b),max(a,b),y,h,tone);
      };
      flight(-5,0,normal,platform,'plinth');
      let t=0;
      for(let j=0;j<70;j++){
        if(j===35){flight(t,t+4,normal,normal+35*rise,'arch');t+=4}
        const top=platform-j*rise;
        flight(t,t+.32,normal,top,'stair');t+=.32;
      }
      steps.push({dir,hi,mid:at(13.2),lo:at(t),x:inner+w/2});
    }
  });
  // A public landing doubles as the square's rain canopy. Freight still
  // has the entire lower 6 m lane and the east-west alignment to intake.
  if(steps.length)site('squareCanopy',box=>{
    const z=steps[1].mid,top=normal+(platform-normal)*.5;
    box(143,stationWest-5,z-2,z+2,top-.58,top,'arch');
    box(137,143,z-2,z+2,top-.58,top,'arch');
    for(const x of [138,157])box(x,x+1.3,z-2,z+2,normal+.035,top-.58,'shade');
    for(const v of [z-2,z+1.58])box(137,stationWest-5,v,v+.42,top,top+1,'rust');
    box(137,137.5,z-1.58,z+1.58,top,top+1,'rust');
    box(137.5,139,z-1.58,z+1.58,top,top+.74,'mark');
    // A sheltered counter beside the open approach.
    box(139.3,145,z-.64,z+.64,normal+.035,1.18,'blue');
  });

  // The intake is a deep, north-lit loading room. End the approach on its
  // weighing table, leaving a 6 m clear passage on the main axis.
  const byRole=role=>plots.find(p=>p[5]===role);
  const extent=([x,v,w,d,h])=>[x-w/2,x+w/2,v-d/2,v+d/2,h];
  site('intake',box=>{
    const [x,X,v,z,h]=extent(byRole('Receiving door'));
    // A pair of flights in the 5 m rear strip takes the worker from
    // the bay up to the lookout on the handling roof.
    const q=(h-normal)/72,r=.29,lo=z-3,hi=lo-36*r;
    box(x,x+5,v,hi,normal,normal+36*q,'arch');
    for(let j=0;j<36;j++){
      box(x+2.5,x+5,lo-(j+1)*r,lo-j*r,normal,normal+(j+1)*q,'stair');
      box(x,x+2.5,hi+j*r,hi+(j+1)*r,normal,normal+(37+j)*q,'stair');
    }
    box(x,x+2.5,lo,z,normal,h,'plinth');
    box(x+2.5,x+5,z-1,z,normal,6,'shade');
    box(x+5,X,v,v+1.2,normal,6,'stone');
    box(x+5,X,z-1,z,normal,6,'stone');
    box(x+2.5,X,lo,z,6,8,'rust');
    box(x+5,X,v,lo,6,8,'rust');
    // Set the high stockroom back to expose the full dock from the old roof eye.
    box(x+5,X-9.3,v,lo,8,h,'stone');box(x+2.5,X-6,lo,z,8,h,'stone');
    trip('handlingRoof',[[90,-1060],[79.55,-1060],[79.55,z-2],[x+3.75,z-2],[x+3.75,hi-1.25],[x+1.25,hi-1.25],[x+1.25,z-1.35],[81,z-1.35],[82,-1058]]);
    box(X-6,X,z-5,z,8,h,'mark');
    box(X-8.2,X-1,v+.5,v+1.2,8,8.75,'blue');
    box(x+5,x+7,v+2,z-6,normal,1.36,'mark');
    for(let i=0;i<2;i++)box(x+10+i*3,x+12.5+i*3,z-6.5,z-4,normal,2.5-i*.56,'blue');
  });
  // Overhead winch across the crossing. It bears on the two buildings
  // together. The hook block sits above the south margin, out of traffic.
  if(!omit.includes('slings')&&!omit.includes('tool'))site('winch',box=>{
    const [x,X,,v,h]=extent(byRole('Slings')),[a,b,t,,H]=extent(byRole('Tool room'));
    const l=max(x,a)+1.7,r=min(X,b)-1.7;
    box(l,r,v-3,v,h,16.4,'shade');box(l,r,t,t+3,H,16.4,'shade');
    box(l,r,v-3,t+3,16.4,18.5,'rust');
    box(l-.7,r+.7,v+1,v+4,18.5,21.7,'mark');
    box(l+1,r-1,v+1,v+4,11.6,16.4,'mark');
  });
  site('scales',box=>{
    const [x,X,v,z,h]=extent(byRole('Rail scales'));
    // Recess the scale room under a projecting yellow weigh cabin.
    // The 11 m clear bay through the south wall links the two arrival roads.
    box(x,x+4,v,v+8,normal,5.5,'blue');
    box(X-3,X,v,v+8,normal,5.5,'shade');
    box(x,X,v,v+8,5.5,6.5,'mark');
    box(x,x+6,v+1,v+8,6.5,h,'blue');
    box(x+6,X,v,v+8,6.5,h-3.5,'rust');
    box(x+7,X-1,v+1,v+7, h-3.5,h-2,'mark');
    box(x+5,x+7,v+2,v+7,normal,2.35,'rust');
    box(X-7,X-4,v+2,v+5,normal,1.4,'arch');
    box(x,x+4,v+8,z,normal,5.5,'shade');box(x+4,X,z-3,z,normal,5.5,'stone');
    box(x,X,v+8,z,5.5,6.5,'mark');
    box(x+4,x+7,v+12,z-7,normal,1.13,'arch');
    box(x+9,X-3,v+10,v+13,normal,2.85,'rust');
  });
  // A pair of parallel unloading racks east of the bridge alignment.
  // Keep transitions through both stairs and the crossing unobstructed.
  site('staging',box=>{
    for(const [x,v,w,d] of [[127,-1086,8,11],[126,-1141,7,9]]){
      box(x,x+w,v,v+d,.175,.95,'shade');
      box(x+.5,x+w-.5,v+.5,v+3,.95,3.45,'rust');
      box(x+.5,x+w-.5,v+3.4,v+6,.95,2.3,'blue');
      for(const u of [x+.55,x+w-1.3])box(u,u+.75,v+d-1.5,v+d-.5,.95,4.8,'shade');
      box(x,x+w,v+1,v+d,4.8,5.4,'arch');
    }
  });
  // Group the rest by frontage. Preserve a service yard at the taller
  // end and leave a short setback between the two adjoining roofs.
  const reserved=['Receiving door','Rail scales'];
  for(const p of plots){
    const [u,v,w,d,h,job]=p,[x,X,t,T]=extent(p);
    if(reserved.includes(job)||x< -235||X>235||t<apron[0]||T>apron[1])continue;
    const id=job==='Slings'?'slings':job==='Tool room'?'tool':job+' '+u+' '+v;
    site(id,box=>{
      const low=h*.58;
      const variant=Math.abs(Math.floor(u*13+v*19))%5;
      const f=['stone','blue','shade','plinth','rust'][variant];
      if(id==='slings'||id==='tool'){
        box(x,X,t,T,normal,h,f);
      }else if(w>=21&&d>19&&variant!==3){
        const front=u<0?x:X,back=front===x?X:x,sgn=front===x?1:-1;
        const run=(a,b,c,d,bottom,top,tone)=>box(min(a,b),max(a,b),c,d,bottom,top,tone);
        run(back,front+sgn*5,t,T,normal,low,f);
        run(front,front+sgn*5,t,t+4,normal,low,'shade');
        run(front,front+sgn*5,T-4,T,normal,low,'shade');
        run(front,back,t,T,low,low+1.4,'plinth');
        run(back,front+sgn*(variant%2?8:2),t+(variant%3)*2,T-3,low+1.4,h,f);
        if(variant%2)run(front+sgn*.25,front+sgn*3.5,t+5,t+8,normal,2,'arch');
      }else{
        box(x,X,t,T,normal,low,f);
        const inset=variant===1?0:Math.min(w/3,4);
        box(x+inset,X,t,T-(variant%3)*1.7,low,h,variant%2?'stone':f);
      }
    });
  }

  yards(groups,site,trip);
  ramps(plan,site,face);
  trip('rampTools',[[94,-613.75],[112,-613.75],[112,-608.2]],.10);
  trip('rampSpare',[[94,-613.75],[217,-613.75],[217,-608.2]],.10);
  trip('boom',[[105,-641],[167,-641],[167,-634]],.10);
  // The same shots are registered in both private worlds.
  eye('exchangePlatform',175,-1106,12.05,[-74,V],9,68);
  eye('exchangeGround',129,-1105,1.65,[172,-1130],-10,67);
  eye('exchangeRoad',112,-992,1.55,[129,-936],-6,69);
  eye('exchangeRoof',82,-1058,12.55,[151,-1118],4,65);
  eye('exchangeAir',-84,-843,154,[26,-1126],24,65);
  eye('exchangeWest',-103,-1106,1.35,[122,-1106],-6,72);
  eye('exchangeQuay',-26,-1140,1.38,[-26,-1070],-6,70);
  eye('exchangeLink',2,-1106,7.92,[-108,-1106],0,64);
  eye('exchangeWork',-82,-1128,14.5,[109,-1096],7,65);
  eye('exchangeRing',109,-1069,1.67,[63,-1226],-17,72);
  eye('exchangeWall',-121,-1140,24,[-42,-526],-13,70);

  eye('exchangeClimb',82,-651,5,[180,-606],-5,75);
  eye('exchangeTurns',358,-710,123,[154,-575],20,66);
  eye('exchangeBasin',104,-1204,126,[24,-1112],33,66);
  eye('exchangeGate',-214,1160,316,[-174,596],17,70);
  eye('exchangeIntake',118,-1058,1.72,[82,-1055],-7,65);
  eye('exchangeHangar',124,-515,74,[126,-605],14,74);
  eye('exchangeStart',172.3,-1106,1.79,[-74,V],0,69);
  if(steps.length){
    for(const {dir,hi,mid,lo,x} of steps){
      const top=hi-dir*2.5;
      trip(dir>0?'northStair':'southStair',[[175,top],[x,top],[x,mid],[x,lo+dir*3],[155,lo+dir*3]],platform);
      if(dir>0)trip('highCanopy',[[154,lo+3],[x,lo+3],[x,mid],[141.4,mid]]);
    }
    const a=steps[0];
    trip('bankToBank',[[175,a.hi+2.5],[a.x,a.hi+2.5],[a.x,V],[-139,V],[-139,-1148],[-81,-1148]],platform);
  }
  trip('intake',[[160,-1060],[110,-1060],[81,-1060]]);
  trip('quayWest',[[-26,-1170],[-26,-1041],[-44,-1058],[-62,-1064],[-88,-1064]]);
  trip('quayEast',[[26,-1170],[26,-1039]]);
  const road=plan.roads.find(t=>t.name==='Rail exchange');
  trip('railBend',[[160,-1060],[109,-1060],...road.p.filter(([u,v])=>v<=-933&&(v%5===0||v===-1026)),[122,-935],[113,-935]]);
  for(const [id,g] of Object.entries(groups))for(const b of g.boxes){
    for(const q of blockers)if(min(q.X,b.X)>max(q.x,b.x)+1e-6&&min(q.V,b.V)>max(q.v,b.v)+1e-6&&min(q.h,b.h)>max(q.y,b.y)+1e-6)
      throw Error('Overlap '+JSON.stringify([q,b,id]));
    blockers.push({...b,id});
  }
  return {groups,views,palette,paths,steps,frame:{...frame,bridgeV:V},apron,omitted:omit,ramp:plan.ramp.halfPath};
}
