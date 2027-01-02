import {lay,MESH} from '../meshes.js';
import {quad} from './under-base.js';
const {hypot}=Math;
// The same square-section stock makes a diagonal knee brace or a raised
// sign stroke. Shift joined runs slightly in depth to keep mitres clean.
export function bar(F,x,y,X,Y,w,v,d){
  const k=w*.5/hypot(X-x,Y-y),a=(Y-y)*k,b=(x-X)*k;
  const p=[[x+a,y+b],[X+a,Y+b],[X-a,Y-b],[x-a,y-b]];
  const face=t=>p.map(([u,h])=>[u,h,t]);
  const A=face(v),B=face(v+d);
  quad(F,B,[0,0,1]);quad(F,A,[0,0,-1]);
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    quad(F,[A[i],A[j],B[j],B[i]],[p[i][0]+p[j][0]-x-X,p[i][1]+p[j][1]-y-Y,0]);
  }
}
export function letters(name){
  if(MESH['vale'+name])return;
  // Each channel letter is formed from joined uprights and chamfered
  // strokes. Unit dimensions let the signs share the same house face.
  const script={
    '8':[[.132,.502,0,.651,0,.847,.141,1,.51,1,.669,.851,.669,.64,.52,.502,.132,.502,0,.356,0,.154,.134,0,.522,0,.668,.129,.668,.368,.52,.502]],
    '0':[[0,.157,0,.833,.146,1,.487,1,.649,.843,.649,.164,.496,0,.144,0,0,.157]],
    O:[[0,.17,0,.83,.17,1,.5,1,.67,.83,.67,.17,.5,0,.17,0,0,.17]],
    D:[[0,0,0,1,.431,1,.667,.779,.667,.222,.431,0,0,0]],
    L:[[0,1,0,0,.64,0]],
    F:[[0,0,0,1,.7,1],[0,.52,.564,.52]],
    R:[[0,0,0,1,.499,1,.663,.882,.663,.65,.499,.524,0,.524],[.34,.524,.688,0]],
    E:[[.662,1,0,1,0,0,.662,0],[0,.521,.55,.521]],
    S:[[.665,.869,.552,1,.141,1,0,.868,0,.658,.134,.542,.544,.458,.679,.334,.679,.143,.553,0,.13,0,0,.135]],
    G:[[.671,.811,.518,1,.163,1,0,.832,0,.167,.163,0,.519,0,.671,.183,.671,.459,.367,.459]],
    H:[[0,0,0,1],[.677,0,.677,1],[0,.513,.677,.513]],
    W:[[-.027,1,.163,0,.418,.727,.674,0,.88,1]],
    A:[[-.013,0,.345,1,.705,0],[.102,.309,.592,.309]],
    Y:[[-.028,1,.34,.523,.711,1],[.34,.53,.34,0]],
    N:[[0,0,0,1,.676,0,.676,1]],
    M:[[0,0,0,1,.381,.407,.767,1,.767,0]],
    K:[[0,0,0,1],[0,.398,.64,1],[.235,.62,.669,0]],
    T:[[-.01,1,.689,1],[.34,1,.34,0]],
    P:[[0,0,0,1,.505,1,.656,.879,.656,.651,.507,.513,0,.513]],
    I:[[.12,1,.12,0]],
    C:[[.671,.811,.518,1,.163,1,0,.832,0,.167,.163,0,.519,0,.671,.183]],
    U:[[0,1,0,.173,.17,0,.51,0,.679,.173,.679,1]]
  };
  const F=[];let start=0;
  for(const glyph of name){
    for(const seq of script[glyph])for(let i=2;i<seq.length;i+=2){
      let x=seq[i-2],y=seq[i-1],X=seq[i],Y=seq[i+1];
      const d=hypot(X-x,Y-y),dx=.063*(X-x)/d,dy=.063*(Y-y)/d;
      bar(F,start+x-dx,y-dy,start+X+dx,Y+dy,.164,0,.966+.031*(i%4));
    }
    start+=glyph==='W'?1.221:glyph==='I'?.499:1.009;
  }
  for(const q of F)q.P=q.P.map(([x,y,z])=>[(x-(start-.324)/2)/start,(y+.091)/1.182,z]);
  lay('vale'+name,F);
}
