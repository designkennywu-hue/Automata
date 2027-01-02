// The masonry and roof meshes are generated once per span in metres.
// The tile caps follow the fall, the ties and king posts sit under the pitch.
import {MESH,lay} from '../meshes.js';
import {quad,box,tube} from './under-base.js';
import {wood,stone,metal,bronze,ink,steel,walnut,honey,shade} from './room-kit.js';
const {PI,sin,cos,hypot}=Math;
const red=[.50,.123,.05],kiln=[.384,.084,.047],cream=[.785,.712,.553];
function spar(F,a,b,w,d){
  const dx=b[0]-a[0],dy=b[1]-a[1],l=hypot(dx,dy);
  const p=(r,i,j)=>[r[0]-dy/l*w*i/2,r[1]+dx/l*w*i/2,r[2]+j*d/2];
  for(const s of [-1,1]){
    quad(F,[p(a,s,-1),p(b,s,-1),p(b,s,1),p(a,s,1)],[-s*dy,s*dx,0]);
    quad(F,[p(a,-1,s),p(b,-1,s),p(b,1,s),p(a,1,s)],[0,0,s]);
    const r=s>0?b:a;
    quad(F,[p(r,-1,-1),p(r,-1,1),p(r,1,1),p(r,1,-1)],[dx*s,dy*s,0]);
  }
}
export function pitch(K,key,u,y,w,h,light){
  const {emit,b,cyl}=K,r=w/2,m=h/r,L=4.785,tag='azRoof'+key;
  if(!MESH[tag]){
    const roof=[],tile=[],frame=[],gable=[],brace=[],bolts=[];
    for(const s of [-1,1]){
      const A=[0,h,-5],B=[s*(r+.174),-m*.174,-5],C=[B[0],B[1],5],D=[0,h,5];
      quad(roof,[A,B,C,D],[s,1,0]);
      const lower=p=>[p[0],p[1]-.126,p[2]],F=[A,B,C,D].map(lower);
      quad(roof,F,[0,-1,0]);
      quad(roof,[B,C,F[2],F[1]],[s,0,0]);
      for(const q of [-1,1]){
        const i=q===-1?0:3,j=q===-1?1:2;
        quad(roof,[[0,h,q*5],[B[0],B[1],q*5],F[j],F[i]],[0,0,q]);
        // Barge boards stand beyond the rake tiles.
        spar(frame,[0,h-.072,q*5.019],[B[0],B[1]-.072,q*5.019],.208,.063);
      }
      // Short courses with an exposed lip. Horizontal seams are shared.
      const n=Math.ceil(r/.36);
      for(let i=0;i<n;i++){
        const a=i*(r+.178)/n,e=(i+1)*(r+.178)/n;
        const at=(t,b,z)=>[s*t,h-m*t+b,z];
        quad(tile,[at(a,.009,-5),at(e,.034,-5),at(e,.034,5),at(a,.009,5)],[s,1,0]);
        quad(tile,[at(e,.034,-5),at(e,-.002,-5),at(e,-.002,5),at(e,.034,5)],[s,0,0]);
      }
      for(let j=0;j<49;j++){
        const z=(j-24)*.203;
        const at=(t,i)=>[s*t,h-m*t+.029+.047*sin(i*PI/4),z+.061*cos(i*PI/4)];
        for(let i=0;i<4;i++)quad(tile,[at(0,i),at(r+.18,i),at(r+.18,i+1),at(0,i+1)],[0,1,0]);
      }
      for(let j=1;j<=3;j++){
        const x=s*r*j/3,top=h-m*Math.abs(x)-.128;
        box(brace,x-.058,top-.17,-4.63,x+.058,top,4.63);
      }
    }
    tube(tile,[[0,h+.052,-5.051],[0,h+.052,5.051]],.091,10);
    for(const z of [-4.29,-2.12,0,2.12,4.29]){
      const head=h-.314;
      box(brace,-r+.108,-.48,z-.085,r-.108,-.249,z+.085);
      box(brace,-.071,-.29,z-.071,.071,head,z+.071);
      for(const s of [-1,1]){
        const X=(r-.187)*s;
        spar(brace,[X,-.334,z],[0,head+.083,z],.177,.149);
        spar(brace,[s*.066,-.215,z],[X*.515,head*.484-.162,z],.112,.124);
        for(const k of [-1,1]){
          const x=s*(r-.392);
          box(bolts,x-.092,-.512,z+k*.096-.016,x+.092,-.092,z+k*.096+.016);
          box(bolts,-.111,-.5,z+k*.095-.016,.111,-.021,z+k*.095+.016);
        }
      }
    }
    for(const q of [-1,1]){
      const tri=(z,n)=>{
        const A=[-r,-.009,z],B=[r,-.009,z],C=[0,h-.107,z];
        gable.push({P:n>0?[A,B,C,C]:[B,A,C,C],N:Array(4).fill([0,0,n])});
      };
      tri(q*L,q);tri(q*4.54,-q);
    }
    lay(tag,roof);lay(tag+'Cap',tile);lay(tag+'Tie',brace);lay(tag+'Pin',bolts);
    lay(tag+'End',gable);lay(tag+'Barge',frame);
  }
  for(const [id,c,mat,range] of [['',kiln,stone,1750],['Cap',red,stone,236],['Tie',walnut,wood,205],
    ['Pin',ink,metal,65],['Barge',light,stone,530],['End',cream,stone,1700]])
    emit(tag+id,u,y,0,1,1,1,c,mat,0,.471,range);
  for(const q of [-1,1]){
    const x=u+q*(r+.201);
    b(x,y-.267,0,.183,.146,9.973,ink,metal,0,.6,520);
    for(let j=0;j<11;j++)b(x,y-.281,-4.78+.956*j,.197,.14,.043,steel,metal);
    const px=u+q*(r-.126);
    cyl(px,0,4.894,.087,y-.161,steel,metal);
    for(let a=.56;a<y-.6;a+=2.13)cyl(px,a,4.894,.114,.053,bronze,metal);
    b((x+px)*.5,y-.268,4.9,.354,.107,.13,steel,metal);
    b(u,y-.114,q*4.818,w+.149,.114,.166,light,stone);
  }
}
// Curved head in a rectangular opening. The underside is a true reveal,
// and the wedge joints are recessed so the mortar can show through.
export function arch(K,u,y,z,w,h,c){
  if(!MESH.azVault){
    const g=[],t=[];
    const p=(a,r,d)=>[-.5*r*cos(a),r*sin(a),d];
    for(let i=0;i<17;i++){
      const a=i*PI/17,e=(i+1)*PI/17;
      for(const q of [-1,1]){
        const v=q*.5,A=p(a,1,v),B=p(e,1,v);
        quad(g,[A,B,[B[0],1.184,v],[A[0],1.184,v]],[0,0,q]);
        const j=a+.0035,k=e-.0035,r=i===8?1.18:1.13,d=q*(i===8?.886:.722);
        quad(t,[p(j,.988,d),p(k,.988,d),p(k,r,d),p(j,r,d)],[0,0,q]);
        for(const [b,s] of [[j,-1],[k,1]]){
          quad(t,[p(b,.988,v),p(b,r,v),p(b,r,d),p(b,.988,d)],[s*sin(b),s*cos(b),0]);
        }
        for(const R of [r,.988])quad(t,[p(j,R,v),p(k,R,v),p(k,R,d),p(j,R,d)],[0,R===r?1:-1,0]);
      }
      quad(g,[p(a,1,-.5),p(e,1,-.5),p(e,1,.5),p(a,1,.5)],[0,-1,0]);
    }
    lay('azVault',g);lay('azWedges',t);
  }
  K.emit('azVault',u,y,z,w,h,.245,cream,stone,0,.403,590);
  K.emit('azWedges',u,y,z,w,h,.245,c,stone,0,.78,398);
}
