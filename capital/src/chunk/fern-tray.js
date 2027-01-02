// Fern House • juvenile bird's nest fern rosettes and expanded mix plugs.
// https://image.made-in-china.com/2f0j00HCucvoqBHIpT/Asplenium-Nidus-Plug-Tray-Plant-Young-Live-Seedling-Plant-Wholesale-Nursery.webp
// https://ferrymorse.com/products/jiffy-36mm-seed-starting-peat-pellets-refill-pack
// The twelve-cell return carrier is an original fit for the trolley.
import {lay,MESH} from '../meshes.js';
import {quad,box} from './under-base.js';
import {metal,china,stone,linen} from './room-kit.js';

const {sin,cos,PI,hypot}=Math;
function badge(){
  if(MESH.fhSun)return;
  const face=[],print=[];
  // A radiused enamel square with a shallow bevel. Back datum z=0.
  const corner=(i,r,h)=>{
    const j=Math.floor(i/4),t=j*PI/2+(i%4)*PI/6;
    return [(j===0||j===3?.409:-.409)+r*cos(t),.5+(j<2?.409:-.409)+r*sin(t),h];
  };
  for(let i=0;i<16;i++){
    const k=(i+1)%16;
    for(const [r,R,h,H] of [[.091,.091,0,.019],[.091,.084,.019,.026]]){
      const p=corner(i,r,h),q=corner(k,r,h);
      quad(face,[p,q,corner(k,R,H),corner(i,R,H)],[p[0],p[1]-.5,.13]);
    }
    const a=corner(i,.084,.026),b=corner(k,.084,.026),c=[0,.5,.026],back=[0,.5,0];
    quad(face,[a,b,c,c],[0,0,1]);
    quad(face,[corner(k,.091,0),corner(i,.091,0),back,back],[0,0,-1]);
  }
  // Five dark blades and a knife-cut yellow vein. The same stamp reads
  // upright on both clips and on the facade.
  function blade(x,y,X,Y,r){
    const dx=X-x,dy=Y-y,d=hypot(dx,dy);
    const at=(t,w)=>[x+dx*t-dy/d*w*r,y+dy*t+dx/d*w*r,.044];
    for(const s of [-1,1]){
      const p=at(0,0),u=at(.39,s*.995),v=at(.78,s*.727),q=at(1,0),w=at(.514,s*.12);
      quad(print,[p,u,v,w],[0,0,1]);
      quad(print,[w,v,q,q],[0,0,1]);
      // The relief returns all the way to the enamel, including
      // the two narrow edges on either side of the vein.
      const outline=[p,u,v,q,w,p],seat=([a,b])=>[a,b,.025];
      for(let j=1;j<outline.length;j++){
        const A=outline[j-1],B=outline[j];
        quad(print,[A,B,seat(B),seat(A)],[s*(A[1]-B[1]),s*(B[0]-A[0]),0]);
      }
    }
  }
  for(const s of [-1,1]){
    blade(.041*s,.233,.363*s,.442,.088);
    blade(.056*s,.483,.32*s,.714,.075);
  }
  blade(0,.622,0,.906,.084);
  box(print,-.03,.105,.022,.03,.609,.043);
  lay('fhSun',face);lay('fhFive',print);
}

// Centre in x,y. The caller chooses the wall plane, facing local +z.
export function fernBadge(K,x,y,z,w,a=0){
  badge();
  const far=w>.12?145:49;
  K.emit('fhSun',x,y-w/2,z,w,w,w,[1,.642,.031],china,a,.541,far);
  K.emit('fhFive',x,y-w/2,z,w,w,w,[.009,.059,.04],metal,a,.443,far);
}

function modules(){
  if(MESH.fhPan)return;
  const pan=[],trim=[],plugs=[],crumb=[],rib=[],crowns=[[],[],[]],coarse=[[],[],[]];
  // Shallow drain pan with a stepped rail, open slots in both long
  // faces and a solid pad behind the clips. The short returns grip
  // underneath the rim, leaving room for a gloved hand.
  box(pan,-.326,0,-.154,.326,.015,.154);
  for(const q of [-1,1]){
    const bar=(F,x,X,z,Z,y,Y)=>box(F,x,y,q<0?-Z:z,X,Y,q<0?-z:Z);
    bar(pan,-.326,.326,.144,.157,.015,.041);
    bar(pan,-.328,.328,.143,.159,.086,.103);
    bar(pan,-.059,.059,.143,.162,.012,.094);
    bar(trim,-.035,.035,.161,.164,.024,.089);
    bar(trim,-.339,.339,.14,.17,.103,.114);
    for(let i=0;i<8;i++){
      const x=(i<4?i-4:i-3)*.078;
      bar(pan,x-.01,x+.01,.145,.156,.041,.086);
    }
    const x=q*.319;
    box(pan,x-.008,.015,-.144,x+.008,.055,.144);
    box(trim,q*.33-.01,.101,-.139,q*.33+.01,.114,.139);
    box(pan,x-.009,.084,-.143,x+.009,.101,.143);
    for(const s of [-1,1]){
      box(pan,x-.007,.055,s*.108-.031,x+.007,.084,s*.108+.031);
      bar(trim,s*.191-.078,s*.191+.078,.157,.16,.021,.029);
    }
  }
  box(pan,-.313,.015,-.005,.313,.066,.005);
  for(let j=-2;j<=2;j++)box(pan,.102*j-.003,.015,-.143,.102*j+.003,.061,.143);
  for(let i=0;i<12;i++){
    const x=(i%6-2.5)*.102,z=i<6?-.073:.073;
    const h=.101+.006*sin(i*6.69),r=.044+.002*cos(i*4.21);
    // A fibrous compressed wall, broken edge and moist central dent.
    const ring=(j,s,t)=>{
      const a=j*2*PI/10+.32*i;
      return [x+r*s*sin(a),t,z+r*s*cos(a)];
    };
    const lip=j=>ring(j,1+.039*sin(j*PI*.8+i),h+.003*cos(j*PI*.6+i));
    for(let j=0;j<10;j++){
      const a=(j+.5)*2*PI/10+.32*i,p=lip(j),q=lip(j+1);
      quad(plugs,[ring(j,.79,.015),ring(j+1,.79,.015),q,p],[sin(a),0,cos(a)]);
      const root=[x,h-.006,z];
      quad(plugs,[p,q,root,root],[0,1,0]);
      if(j%3===1){
        // Loose ochre husk fragments and short exposed roots.
        const t=ring(j,.687,h+.001),w=.0025+.001*sin(i+j);
        quad(crumb,[[t[0]-w,t[1],t[2]-w],[t[0]+w,t[1]+.001,t[2]-w],
          [t[0]+w,t[1]+.002,t[2]+w],[t[0]-w,t[1]+.001,t[2]+w]],[0,1,0]);
      }
    }
    // A few fine roots emerge through the pressed fibre, following
    // the taper of the plug down inside the ventilated return crate.
    const track=(t,k)=>{
      const a=(i<6?PI:0)+.44*sin(i*5)-.35*t+.15*cos(t*7+i)+k*.026;
      const y=h-.014-t*.059,R=r*(.83+.21*(y-.015)/(h-.015));
      return [x+R*sin(a),y,z+R*cos(a)];
    };
    for(let j=0;j<4;j++){
      const t=j/4,u=t+.25;
      quad(crumb,[track(t,-1),track(t,1),track(u,1),track(u,-1)],[0,0,z]);
    }
    // An arching spray of outer blades around one upright spear. Each
    // half of the lamina folds away from a pronounced midrib. The close
    // mesh keeps the wavy edge and twist, the far one the same tips.
    const size=.849+.123*cos(i*2.262);
    for(let j=0;j<4;j++){
      const a=i*2.337+j*2.399,c=cos(a),s=sin(a),reach=[.079,.072,.051,.029][j];
      const height=size*(.119+j*.039),base=h-.009,L=j===3?.014:.0235;
      const pos=(t,k=0)=>{
        const wave=sin(t*13+i+j),span=L*k*(.045+.955*sin(PI*t)**.61)*(1+.185*wave*k);
        const y=base+height*t*(1+(3-j)*.556*(1-t))+.34*Math.abs(span)+.27*span*wave;
        const bend=.008*sin(PI*t)*sin(i*1.8+j);
        return [x+reach*s*t+c*(bend+span),y,z+reach*c*t-s*(bend+span)];
      };
      const tone=(j+(i%4===0?1:0))%3;
      // Shade smoothly along each blade, but retain the fold at its
      // central rib. In the distance only the outline is needed.
      const rows=Array.from({length:7},(_,k)=>[-1,0,1].map(side=>pos(k/6,side)));
      for(const far of [false,true]){
        const G=(far?coarse:crowns)[tone],step=far?2:1;
        for(let m=0;m<2;m+=step){
          const normals=rows.map((p,k)=>{
            const prev=rows[Math.max(0,k-1)],next=rows[Math.min(6,k+1)];
            const along=p[m].map((_,n)=>next[m][n]+next[m+step][n]-prev[m][n]-prev[m+step][n]);
            const across=p[m].map((w,n)=>p[m+step][n]-w);
            const normal=along.map((_,i)=>along[(i+1)%3]*across[(i+2)%3]-along[(i+2)%3]*across[(i+1)%3]);
            const len=hypot(...normal);
            return normal.map(v=>v/len);
          });
          for(let k=0;k<6;k++){
            const p=rows[k],q=rows[k+1],A=normals[k],B=normals[k+1];
            const P=[p[m],q[m],q[m+step],p[m+step]],N=[A,B,B,A];
            G.push({P,N},{P:[...P].reverse(),N:[...N].reverse().map(n=>n.map(v=>-v))});
          }
        }
      }
      if(j<3){
        const vein=(t,q)=>{
          const [X,Y,Z]=pos(t),w=.0014*q*(1-t*.82);
          return [X+w*c-.0008*s,Y+.001,Z-w*s-.0008*c];
        };
        for(let n=0;n<5;n++){
          const t=n/6,T=(n+1)/6;
          quad(rib,[vein(t,-1),vein(T,-1),vein(T,1),vein(t,1)],[-s,.77,-c]);
        }
      }
    }
  }
  lay('fhPan',pan);lay('fhLip',trim);lay('fhRoot',plugs);lay('fhFibre',crumb);lay('fhVein',rib);
  for(let i=0;i<3;i++){
    const name='fhNest'+i;
    lay(name,crowns[i]);lay(name+'~',coarse[i]);
    MESH[name].radialError=.011;
  }
}

export function fernTray(K,x,y,z,a=0){
  modules();
  // Keep this tiny model in metres. Its source geometry is shared by
  // home, store and pickup with no draws from the site's random stream.
  const n=Math.abs(Math.round(531*x-797*z+y*113));
  const turn=a+(n%2?0:PI);
  const part=(name,c,m,range=49)=>K.emit(name,x,y,z,1,1,1,c,m,turn,.227,range);
  part('fhPan',[.018,.052,.044],metal);
  part('fhLip',[.05,.157,.127],metal);
  part('fhRoot',[.107,.048,.018],stone);
  part('fhFibre',[.514,.344,.175],linen,17);
  part('fhVein',[.313,.528,.093],8207,17);
  const colours=[[.038,.189,.035],[.108,.305,.029],[.243,.446,.058]];
  for(let i=0;i<3;i++)part('fhNest'+i,colours[(i+n)%3],8207);
  for(const q of [-1,1])fernBadge(K,x+q*.164*sin(a),y+.055,z+q*.164*cos(a),.09,a+(q<0?PI:0));
}
