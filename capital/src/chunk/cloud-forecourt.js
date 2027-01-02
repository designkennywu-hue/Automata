import {MESH,lay} from '../meshes.js';

// Punggol district courts, resting places beside a sheltered route.
// https://www.hdb.gov.sg/-/media/about-us/our-role/plan-and-design-towns/town-design-guides/Punggol-Town-Design-Guide.pdf#page=56
// The road edge, lamp, tree grilles and shared apron belong to cloud-edge.
const chalk=[.66,.627,.538],stone=[.356,.364,.328],slate=[.13,.174,.171],
  steel=[.074,.093,.084],teak=[.377,.189,.076],honey=[.484,.293,.129],
  chalkBlue=[.435,.547,.535],silt=[.114,.082,.055];
const tile=[[.088,.254,.212],[.39,.139,.092],[.127,.22,.283]];

// A low whorl of folded foliage. The outer leaves bend below the rim, the
// younger central blades stand up. Shared by the small rain garden beds.
function lily(){
  if(MESH.cloudLily)return;
  const faces=[];
  function quad(a,b,c,d){
    const u=b.map((v,i)=>v-a[i]),v=d.map((x,i)=>x-a[i]);
    const n=u.map((_,i)=>u[(i+1)%3]*v[(i+2)%3]-u[(i+2)%3]*v[(i+1)%3]);
    const l=Math.hypot(...n);
    faces.push({P:[a,b,c,d],N:Array(4).fill(n.map(x=>x/l))});
  }
  for(let j=0;j<9;j++){
    const a=j*2.4,s=Math.sin(a),c=Math.cos(a),inner=j>5,h=inner?.91:.59-.047*(j%3);
    const point=(t,r,y)=>[t*c+r*s,y,r*c-t*s];
    const row=(r,w,y)=>[point(-w,r,y),point(w,r,y)];
    const [A,B]=row(.025,.016,0),[C,D]=row(inner?.118:.26,.093,h*.87);
    const [E,F]=row(inner?.213:.479,.009,inner?h:.31+.09*(j%3));
    quad(A,B,D,C);quad(C,D,F,E);quad(C,D,B,A);quad(E,F,D,C);
  }
  lay('cloudLily',faces);
}

export function forecourt(P,w,d,lane,variant,plan){
  const {side,palette}=plan,trim=tile[palette],D=d/2;
  const cx=side*(.051+variant%4*.011)*w;
  const edge=D+lane,walk=edge-1.8,clear=lane-1.8;
  // The outer 1.8 m is continuous with the public footpath. The taper at
  // each end uses the existing apron. Keep the inlay away from both grates.
  const start=D+.012,end=walk-.032;
  P(cx,.062,(start+end)/2,3.82,.019,end-start,'paving',stone,440);
  for(const hand of [-1,1]){
    P(cx+hand*1.79,.077,(start+end)/2,.096,.012,end-start-.044,'plain',chalk,180);
    const a=hand*w*.312,b=cx+hand*1.958;
    P((a+b)/2,.054,walk+.048,Math.abs(a-b),.025,.116,'raw',chalkBlue,440);
  }
  P(0,.045,edge-.153,w-.046,.036,.216,'raw',chalk,900);
  P(0,.062,edge-.342,w-.08,.017,.083,'ribs',slate,440);
  for(let i=-2;i<=2;i++)P(w*i*.176,.061,edge-.321,.527,.025,.177,'ribs',steel,180);
  const rows=Math.min(6,Math.round(clear/1.12));
  for(let i=1;i<rows;i++)P(cx,.079,start+i*(end-start)/rows,3.45,.009,.031,'plain',slate,180);

  // A shaded two- or three-person bench looking towards the public route.
  // Alternate deep and shallow setbacks so the widest courts have space
  // behind the shelter too. On the narrowest site it ends before the walk.
  const x=-side*w*(.139+.009*((variant>>2)%4)),v=D+.36+Math.max(0,clear-2.05)*.44;
  const L=(variant&16)?3.81:3.21;
  for(const hand of [-1,1]){
    const sx=x+hand*(L/2-.31);
    P(sx,.058,v,.183,2.513,.167,'plain',steel,900);
    P(sx,.069,v,.277,.183,.268,'raw',stone,440);
    P(sx,2.429,v+.618,.127,.148,1.607,'plain',steel,440);
    P(sx,.064,v+.408,.192,.409,.481,'raw',chalk,440);
    P(sx,.459,v+.378,.223,.42,.078,'plain',steel,180);
    P(sx,.851,v+.519,.081,.05,.402,'plain',teak,180);
  }
  P(x,.407,v+.223,L-.243,.064,.519,'plain',steel,440);
  P(x,.463,v+.397,L-.18,.057,.572,'plain',teak,440);
  P(x,.624,v+.126,L-.28,.311,.093,'plain',teak,440);
  for(let j=0;j<4;j++)P(x,.514,v+.19+j*.139,L-.155,.034,.125,'plain',j%2?honey:teak,180);
  P(x,.793,v+.105,L-.29,.086,.132,'plain',honey,180);
  P(x,2.559,v+.635,L+.41,.131,1.682,'raw',trim,900);
  P(x,2.684,v+.639,L+.478,.058,1.733,'plain',chalk,900);
  P(x,2.535,v+1.439,L+.463,.163,.114,'plain',steel,440);
  P(x,2.514,v+.933,L-.831,.057,.099,'glow',[.967,.769,.505],180);
  for(let i=0;i<4;i++)P(x,1.632+i*.204,v+.101,L-.329,.107,.084,'plain',teak,440);

  lily();
  function bed(u,z,length,high){
    const y=high?.524:.365;
    P(u,.068,z,length,y-.068,.927,'raw',high?stone:trim,440);
    P(u,y-.04,z,length+.06,.098,.995,'tile',chalk,440);
    P(u,y+.038,z,length-.197,.044,.854,'plain',silt,440);
    const n=Math.round(length/.637);
    for(let j=0;j<n;j++){
      const i=(j*5+variant)%9,t=i/8;
      const green=i<4?[.071,.176,.086]:i<7?[.186,.286,.064]:[.093,.221,.168];
      P(u+length*((j+.5)/n-.5),y+.057,z+(j%2?.119:-.119),.779+.2*t,.46+t*.53,.776,
        'leaf',green,440,j*1.41,'cloudLily');
    }
  }
  bed(side*w*.229,D+clear*.562,Math.min(5.54,w*.131),true);
  if(clear>5.54)bed(x-side*.126,v-1.047,L+.675,false);
}
