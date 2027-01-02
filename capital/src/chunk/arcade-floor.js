// Cut stone is laid flush. The adjacent pieces share a boundary and have no
// overlapping top faces. All three courts keep the same uninterrupted aisle.
import {tile,parquet,stone,metal,brass,linen,ink,bronze,steel,green,blue} from './room-kit.js';
import {lay,MESH} from '../meshes.js';
const {abs,cos,sin,PI,max,min}=Math;
const warm=[.559,.483,.37],salt=[.615,.568,.46],slate=[.078,.111,.123],umber=[.229,.145,.086];
const limestone=tile|64,quarry=tile|128;

// Eight steps per octant, outer endpoints projected exactly to the four
// sides of the square. All rings meet at the same vertices after scaling.
function cutStone(){
  if(MESH.inPiazza0)return;
  const P=[0,.149,.169,.243,.358,.37,.436,.469,.5];
  const pieces=P.slice(1).map(()=>[]);
  for(let i=0;i<64;i++){
    const point=(a,k)=>{
      const t=(a%64)*PI/32,c=cos(t),s=sin(t);
      const r=k===P.length-1?.5/max(abs(c),abs(s)):P[k];
      return [c*r,1,s*r];
    };
    for(let j=0;j<pieces.length;j++){
      const a=point(i+1,j),b=point(i+1,j+1),c=point(i,j+1),d=point(i,j);
      pieces[j].push({P:j?[a,b,c,d]:[b,c,c,d],N:Array(4).fill([0,1,0])});
    }
  }
  for(let j=0;j<pieces.length;j++)lay('inPiazza'+j,pieces[j]);
}

export function arcadeFloor(K,S,V){
  const {w,d,back,center}=V,sub=S.biome==='suburb',tower=S.biome==='towers';
  const gap=min(5.22,w*.234),face=min(w*.5-1.42,gap+2.749);
  const n=max(3,Math.floor((d-.7)/4.234)),span=(d-.7)/n;
  const field=sub?[.482,.332,.219]:tower?[.315,.362,.379]:warm;
  const edge=sub?umber:tower?slate:[.165,.186,.177];
  const mat=sub?quarry:limestone;
  // Continuous base under the finish and an actual recess for the indoor mat.
  K.b(0,-.228,center,w,.202,d,field,stone);
  function layPiece(x0,x1,z0,z1,tone=field,finish=mat){
    if(x1-x0<.001||z1-z0<.001)return;
    K.b((x1+x0)/2,-.026,(z1+z0)/2,x1-x0,.026,z1-z0,tone,finish,0,0,265);
  }
  const half=min(2.346,gap-.94),middle=3.268-span*max(1,Math.floor(n/2));
  const front=3.6,entry=front-2.372,apron=back+2.655;
  for(const q of [-1,1]){
    const row=(a,b,s,t,c,m)=>layPiece(q<0?-b:a,q<0?-a:b,s,t,c,m);
    row(half,half+.047,back,front,sub?umber:tower?steel:bronze,sub?mat:brass);
    row(half+.047,half+.202,back,front,edge);
    row(half+.202,gap-.126,back,front,field);
    row(gap-.126,gap+.163,back,front,sub?[.612,.414,.219]:tower?blue:edge);
    const stop=face-.387;
    for(let j=0;j<=n;j++){
      const z=3.212-span*j;
      const low=j===n?back:z-span+.053;
      row(gap+.163,stop,low,z-.053,sub?[.574,.415,.261]:tower?[.391,.433,.442]:salt);
      row(gap+.163,stop,z-.053,z+.053,edge);
    }
    row(gap+.163,stop,3.265,front);
    row(stop,face,back,front,edge);
    if(S.biome==='city'&&q===-1&&w/2-face>=6.1){
      // Cut the finish at the shared threshold, keeping the existing
      // underlay and floor elevation throughout the accessible route.
      const joint=3.212-span;
      row(face,w/2,back,joint-span,field);
      row(face,w/2,joint-span,joint,[.346,.381,.373],quarry);
      row(face,w/2,joint,3.212,[.649,.456,.265],parquet|128);
      row(face,w/2,3.212,front,field);
    }else row(face,w/2,back,front,field);
    row(1.815,half,entry,front,edge);
  }
  layPiece(-1.815,1.815,entry,front,tower?ink:sub?green:slate,linen|64);
  layPiece(-half,half,back,apron-.121,edge);
  layPiece(-half,half,apron-.121,apron,tower?steel:bronze,brass);
  if(!tower&&!sub&&middle-half>apron+.12&&middle+half<entry-.12){
    layPiece(-half,half,apron,middle-half,salt);
    layPiece(-half,half,middle+half,entry,salt);
    cutStone();
    const palette=[slate,bronze,salt,warm,bronze,salt,slate,salt];
    for(let i=0;i<palette.length;i++)
      K.emit('inPiazza'+i,0,-.026,middle,2*half,.026,2*half,palette[i],palette[i]===bronze?brass:stone,0,.415,265);
  }else{
    const gutter=tower?.239:.097;
    for(const q of [-1,1]){
      const x=q*(half-gutter/2);
      layPiece(x-gutter/2,x+gutter/2,apron,entry,tower?steel:umber,tower?metal:quarry);
    }
    layPiece(-half+gutter,half-gutter,apron,entry,tower?[.224,.281,.312]:[.606,.446,.289]);
  }
}
