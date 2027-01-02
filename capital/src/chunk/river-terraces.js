// South bank section. The avenue and the park are 7.17 m apart.
// Model offsets from the floor of the existing bay, in metres.
// Parallel ramp and stair references https://mediahub.seoul.go.kr/archives/2009353
import {lay,MESH} from '../meshes.js';
import {quad,tube,box} from './under-base.js';
import {metal,stone,steel,ink,wood,honey,brass,bronze} from './room-kit.js';
const slate=[.174,.219,.244],salt=[.421,.422,.387],white=[.708,.687,.606],terra=[.395,.096,.048],
  pine=[.017,.099,.097],gold=[.991,.529,.071],night=[.033,.058,.067];
export const high=7.19,low=.045,street=42.05,stepStart=36.41,landing=2.178,run=5.404;
const climb=(high-low)/3,left=-31.2,right=-6.36,head=32.05,pitch=5.65,half=1.446,foot=head-3*pitch;
export const stairLine=[[0,street,7.17],[0,stepStart,high]];
for(let j=0;j<3;j++){
  const end=stepStart-(j+1)*run-j*landing,h=high-climb*(j+1);
  stairLine.push([0,end,h]);
  if(j!==2)stairLine.push([0,end-landing,h]);
}
export const wheelLine=[[-4.761,40.86,high],[-4.761,head,high]];
for(let i=0;i<4;i++){
  const v=head-pitch*i,h=high-(high-low)*i/4,k=h-(high-low)/4;
  const west=i%2===0,to=west?left-1.57:right+1.57;
  wheelLine.push([west?right:left,v,h],[west?left:right,v,k],[to,v,k]);
  if(i!==3)wheelLine.push([to,v-pitch,k]);
}
function forms(){
  if(MESH.inRampPath)return;
  const deck=[],rail=[],cap=[],trim=[],lamp=[],base=[],tread=[],stripe=[],beads=[];
  const mark=(F,a,b,r)=>tube(F,[a,b],r,7);
  function guard(A,B){
    const n=Math.ceil(Math.hypot(A[0]-B[0],A[2]-B[2])/1.398);
    const pt=(t,h)=>A.map((q,i)=>q+t*(B[i]-q)+(i===1?h:0));
    for(let i=0;i<=n;i++){
      const p=pt(i/n,-.023);
      mark(rail,p,pt(i/n,1.104),.033);
      if(!(i%3))mark(lamp,pt(i/n,.691),pt(i/n,.796),.036);
    }
    for(const h of [.173,.426,.703,1.088])mark(h>1?cap:rail,pt(0,h),pt(1,h),h>1?.043:.019);
  }
  const wall=(F,x,z,X,Z,y,d)=>box(F,Math.min(x,X),y-d,Math.min(z,Z),Math.max(x,X),y,Math.max(z,Z));
  for(let i=0;i<4;i++){
    const v=head-pitch*i,r=(high-low)/4,h=high-i*r,k=h-r,
      L=i%2?h:k,R=i%2?k:h;
    const H=x=>L+(x-left)*(R-L)/(right-left);
    // Only the end faces meet the horizontal landings. The top, soffit,
    // raised curbs and markings use the same gradient.
    function band(a,b,top,bottom,F){
      const pos=(x,q,y)=>[x,H(x)+y,v+q],u=left-.008,t=right+.008;
      const A=pos(u,a,top),B=pos(t,a,top),C=pos(t,b,top),D=pos(u,b,top);
      const E=pos(u,a,bottom),G=pos(t,a,bottom),J=pos(t,b,bottom),I=pos(u,b,bottom);
      quad(F,[A,B,C,D],[0,1,0]);quad(F,[E,G,J,I],[0,-1,0]);
      quad(F,[A,B,G,E],[0,0,-1]);quad(F,[C,D,I,J],[0,0,1]);
      quad(F,[A,E,I,D],[-1,0,0]);quad(F,[B,G,J,C],[1,0,0]);
    }
    band(-half,half,0,-.321,deck);
    for(const s of [-1,1]){
      band(s*1.39-.055,s*1.39+.055,.107,-.405,base);
      band(s*1.212-.023,s*1.212+.023,.005,.002,trim);
      guard([left+.03,L,v+s*1.39],[right-.03,R,v+s*1.39]);
    }
    for(let j=0;j<5;j++){
      const x=left+1.99+j*5.201,y=H(x);
      wall(base,x-.163,v-1.168,x+.163,v+1.168,y-.303,2.87);
    }
    if(i<3){
      const west=i%2===0,d=west?-1:1,x=west?left:right,X=x+3.198*d;
      wall(deck,x,v+half,X,v-pitch-half,k,.322);
      guard([X,k,v+1.313],[X,k,v-pitch-1.313]);
      for(const m of [v+1.39,v-pitch-1.39])guard([X,k,m],[x+.052*d,k,m]);
      guard([x,k,v-1.471],[x,k,v-pitch+1.471]);
      wall(base,X,v+1.384,X-d*.362,v-pitch-1.384,k-.32,3);
    }
  }
  wall(deck,right,head-half,-3.205,40.068,high,.321);
  wall(deck,-6.361,40.068,3.197,41.94,high,.247);
  wall(deck,-3.205,stepStart,3.196,40.068,high,.327);
  for(const x of [-5.973,-3.62])for(const v of [31.449,35.272,39.27])
    wall(base,x-.173,v-.18,x+.173,v+.18,high-.302,3.26);
  guard([right,high,head+half],[right,high,41.887]);
  guard([right,high,head-1.395],[-3.267,high,head-1.395]);
  guard([-3.15,high,head-1.41],[-3.15,high,stepStart-.108]);
  guard([3.133,high,41.928],[3.133,high,stepStart+.048]);
  // A return at the foot of the fourth run opens onto the plaza.
  wall(deck,right,foot-half,-3.199,foot+half,low-.003,.269);
  guard([right,low,foot-1.373],[-3.655,low,foot-1.373]);
  for(let i=0;i<3;i++){
    const v=stepStart-i*(run+landing),h=high-climb*i,a=v-run,y=h-climb;
    for(let j=0;j<16;j++){
      const z=v-run*j/16,t=h-climb*(j+1)/16;
      wall(tread,-3.197,z+.003,3.198,z-run/16-.003,t-(j===15?.002:0),.435);
      wall(stripe,-3.079,z-run/16+.058,3.079,z-run/16+.014,t+.004,.005);
      if(j%3===0)for(const s of [-1,1])wall(lamp,s*2.847-.15,z-.01,s*2.847+.15,z-.001,t+.103,.035);
    }
    for(const x of [-3.126,0,3.126]){
      guard([x,h,v],[x,y,a]);
      if(i<2)guard([x,y,a-.055],[x,y,a-landing+.055]);
    }
    if(i<2)wall(tread,-3.2,a,3.2,a-landing,y,.332);
    for(const s of [-1,1]){
      const x=s*3.29;
      for(let j=0;j<7;j++){
        const z=v-j*.772;
        wall(base,x-.105,z,x+.105,z-.772,h-j*climb/7+.067,.963);
      }
      if(i<2)wall(base,x-.106,a,x+.106,a-landing,y+.072,.792);
    }
  }
  for(const z of [36.834,15.337])for(const side of [-1,1]){
    const y=z>20?high:low;
    for(let i=0;i<16;i++)for(let j=0;j<3;j++){
      const x=side*(.419+i*.15);
      box(beads,x-.034,y+.001,z+j*.131-.033,x+.034,y+.007,z+j*.131+.033);
    }
  }
  for(const [k,F] of Object.entries({Path:deck,Hand:rail,Cap:cap,Edge:trim,Glow:lamp,Plinth:base,
    Step:tread,Nose:stripe,Dot:beads}))lay('inRamp'+k,F);
}
export function terraces(K){
  forms();
  for(const [n,c,m,r] of [['Path',salt,stone,540],['Hand',steel,metal,198],['Cap',bronze,brass,225],
    ['Edge',gold,metal,188],['Glow',[1,.619,.227],7,157],['Plinth',slate,stone,470],
    ['Step',white,stone,455],['Nose',night,metal,133],['Dot',gold,metal,77]])
    K.emit('inRamp'+n,0,0,0,1,1,1,c,m,0,n==='Glow'?2.366:.421,r);
}
