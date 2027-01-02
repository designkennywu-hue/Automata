// The western edge of the stair district. The roof, the upper bay, and
// the ground-floor threshold are selected as one building per garden.
// Reference photographs and the modelling assumptions are in mill-road.md.
import {builder} from './ring-house.js';
import {dice} from './ring-kit.js';
import {W,R,B} from './ring-look.js';
import {LEVEL} from './flat.js';
import {millFront} from './mill-front.js';
import {millPath} from './mill-path.js';

const profiles=[
  // type, plaster, joinery, tile, ground storey, upper storey, roof slope
  ['loggia', W.white,B.teal, R.pale,3.23,2.97,.436],
  ['loft',W.ochre,B.ox,R.clay,3.10,2.83,.679],
  ['hip',W.cream,B.green,R.old,3.37,3.04,.505],
  ['pair',W.sky,B.blue,R.clay,3.17,3.13,.573],
  ['store',W.peach,B.oak,R.brown,3.44,2.75,.45]
];
const paint={
  [B.teal]:[.029,.169,.154],[B.ox]:[.24,.055,.04],[B.green]:[.033,.129,.074],
  [B.blue]:[.056,.105,.196],[B.oak]:[.212,.113,.055]
};

function sideRooms(H,Q,plan) {
  const {eaves,st,kind,ground}=plan;
  const sides=H.sides(Q);
  for(const [i,S] of sides.entries()){
    if(!i||plan.openHome)continue;
    const rear=i===2;
    // The open shop has ground-floor cutouts and double-sided walls
    // in mill-room. Keep the upper storey here with the rest of the row.
    const shop=kind==='store';
    H.wall(S,0,S.l,shop?ground:0,eaves,st.wall);
    if(!shop)H.bar(S,0,S.l,.012,.456,0,.036,W.ashlar,'wall');
    if(rear&&!shop)H.door(S,S.l*.5,.018,st,1.09,2.19);
    const bays=rear?[.169,.831]:i===1?[.205,.524,.812]:[.189,.637];
    for(const x of bays){
      // Small, high service lights on the return nearest the stairs.
      const wet=i===1&&x===.524;
      const frame={...st,trim:kind==='loft'?B.stone:B.cream};
      if(!shop)H.window(S,x*S.l,.011,wet?1.59:.86,wet?.69:1.06,wet?.707:1.503,frame,{noshut:wet});
      if(!wet||kind!=='store')
        H.window(S,x*S.l,.012,ground+(wet?1.34:.77),wet?.77:1.10,wet?.94:1.453,frame,
          {noshut:wet,flowers:rear&&x<.4});
    }
    if(i!==1)H.bar(S,.13,S.l-.13,eaves-.267,eaves-.193,.01,.074,st.wood);
  }
}

// Make the long roof, the cross gable, and the hipped roofs from their
// actual corner positions. Ridge and roll caps share the tile pitch.
function roof(H,G,Q,plan,bake){
  const {kind,st,eaves:E,depth:D,pitch}=plan;
  const L=G.l, mid=L*.5, lofty=kind==='loft',gable=kind==='pair';
  const span=lofty?L:D, length=lofty?D:L;
  const o=kind==='loggia'?.583:kind==='store'?.38:.434;
  const hip=lofty||gable?0:Math.min(length*(kind==='hip'?.393:.285),span*.46);
  const top=E+span*.5*pitch,low=E-o*pitch;
  // In the cross gable run the ridge away from the street.
  const P=(x,z,h)=>lofty?G.at(z,-x,h):G.at(x,-z,h);
  const A=P(-o,-o,low),C=P(length+o,span+o,low),
    D0=P(-o,span+o,low),B0=P(length+o,-o,low);
  const t0=hip>0?hip:-o,t1=length-t0;
  const L0=P(t0,span*.5,top),L1=P(t1,span*.5,top);
  function edge(p,q){
    const n=[q[2]-p[2],0,p[0]-q[0]],c=G.at(mid,-D/2,E);
    if((p[0]-c[0])*n[0]+(p[2]-c[2])*n[2]<0){n[0]*=-1;n[2]*=-1;}
    const drop=p=>[p[0],p[1]-.167,p[2]];
    bake('beam',B.cream,[p,q,drop(q),drop(p)],n);
    bake('beam',B.oak,[p,q,drop(q),drop(p)],n.map(x=>-x));
  }
  function roll(p,q,w=.104){
    // Angled cover tile. Sloping hips fall away from the ridge.
    const a=q[0]-p[0], b=q[2]-p[2], r=w/Math.hypot(a,b);
    for(const side of [1,-1]){
      const at=(v,s)=>[v[0]-b*r*s*side,v[1]+.082-.148*s,v[2]+a*r*s*side];
      bake('roof',st.roof,[at(p,0),at(q,0),at(q,1),at(p,1)],[0,1,0]);
    }
  }
  H.slope(st.roof,[A,B0,L1,L0],[0,1,0]);
  H.slope(st.roof,[C,D0,L0,L1],[0,1,0]);
  edge(A,B0);edge(C,D0);roll(L0,L1,.143);
  for(const [a,b,v,index] of [[D0,A,L0,lofty?0:3],[B0,C,L1,lofty?2:1]]){
    if(hip>0){
      H.slope(st.roof,[a,b,v],[0,1,0]);
      edge(a,b);roll(a,v);roll(b,v);
    }else{
      const S=H.sides(Q)[index];
      bake('wall',st.wall,[S.at(0,0,E),S.at(S.l,0,E),S.at(S.l*.5,0,top-.008)],S.n);
      edge(a,v);edge(v,b);
      const wide=lofty?1.253:.823;
      H.window(S,S.l*.5,.04,E+.364,wide,lofty?1.337:.876,
        {...st,trim:B.cream},{noshut:!lofty});
      if(lofty){
        H.beam(S,.22,E-.044,S.l*.5,top-.23,.104,st.wood,.023,.066);
        H.beam(S,S.l-.22,E-.044,S.l*.5,top-.23,.104,st.wood,.023,.066);
        H.bar(S,S.l*.5-.306,S.l*.5+.306,E+1.965,E+2.241,0,.021,B.iron);
        for(let j=0;j<3;j++)H.bar(S,S.l*.5-.32,S.l*.5+.32,E+1.981+j*.092,E+2.008+j*.092,.022,.068,B.white);
      }
    }
  }
  // A hearth vents beside an end wall or through a shared party flue.
  // Each stack grows from within its own slope to above the roof plane.
  for(const f of kind==='pair'?[.134,.866]:kind==='hip'?[.66]:[kind==='store'?.306:.782]){
    const u=L*f, v=kind==='hip'?-D*.66:kind==='loft'?-D*.72:-D*.395;
    const gap=lofty?Math.abs(mid-u):Math.max(Math.abs(D*.5+v),hip?span*.5*Math.max(0,1-Math.min(u,L-u)/hip):0);
    const y=top-gap*pitch,h=y+1.192;
    const box=(w,a,b,d,c,x=u)=>H.set('box',G,x,v,a,w,b-a,d,'plain',c,{near:900});
    box(.694,y-.69,h,.491,[.698,.594,.428]);
    box(.782,h-.164,h-.101,.566,[.346,.182,.109]);
    box(.83,h,h+.107,.628,[.573,.443,.321]);
    for(const j of [-.163,.163]){
      box(.205,h+.107,h+.384,.202,[.416,.137,.055],u+j);
      box(.251,h+.385,h+.472,.238,[.568,.208,.083],u+j);
      box(.171,h+.472,h+.482,.156,[.053,.03,.028],u+j);
    }
  }
  // Closed building envelopes use a compact collision proxy below the roof.
  const bottom=kind==='store'?plan.ground:-.363;
  if(!plan.openHome)H.set('box',G,mid,-D/2,bottom,L-.16,E-.124-bottom,D-.38,'plain',[.047,.032,.026]);
  H.set('gable',G,mid,-D/2,E-.074,(length-.41)*(hip?.52:1),top-E-.244,span-.36,
    'plain',[.06,.045,.035],{turn:lofty?Math.PI/2:0});
}

export function millRoad(T,rnd){
  // Preserve all pre-existing addresses and vegetation outside these lots.
  // The earlier builder consumes random choices both for the facade and
  // for each unseeded instance. Let it advance the street stream without
  // allocating geometry in the main world. New work gets a local stream.
  const reserve=builder({rnd,light(){},bake(){},
    put(mesh,x,y,z,w,h,d,m,c,o){if(o?.seed==null)rnd();}});
  const homes=[];
  function replace(Q,previous,site){
    reserve.house(Q,previous);
    const {raised,F,m,hd,yAt}=site;
    const lift=raised>.05?raised:0;
    const random=dice(1+Math.abs(Math.round(8137*F[0]+9281*F[1]))%2147483646);
    const put=(mesh,x,y,z,w,h,d,mat,col,opt={})=>
      T.put(mesh,x,y,z,w,h,d,mat,col,{...opt,seed:opt.seed??random()});
    const bake=(a,b,P,n)=>T.bake(a,b,P.map(([x,y,z])=>[x,y+lift,z]),n);
    const H=builder({bake,rnd:random,put:(name,x,y,...r)=>put(name,x,y+lift,...r),
      light:(x,y,...r)=>T.light(x,y+lift,...r)});
    const G=H.sides(Q)[0],door=G.l*.5;
    const [kind,wall,wood,tile,ground,h,pitch]=profiles[homes.length];
    const plan={kind,openHome:kind==='pair',st:{wall,wood,roof:tile,sash:[.665,.612,.508],shut:paint[wood],door:paint[wood],trim:B.cream},
      ground,eaves:ground+h,door,depth:hd,pitch};
    millFront(H,G,plan);
    sideRooms(H,Q,plan);
    roof(H,G,Q,plan,bake);
    millPath({...site,H,G,plan,bake:T.bake,put});
    const eye=G.at(door,m+2.45,0),focus=G.at(door,0,3.56+lift);
    const x=eye[0],z=eye[2],y=LEVEL+yAt(x,z)+1.704;
    const view={x,y,z,yaw:Math.atan2(x-focus[0],z-focus[2])*180/Math.PI,
      pitch:Math.atan2(y-focus[1],m+2.45)*180/Math.PI,fov:75,mood:'day',dist:0};
    homes.push({kind,openings:plan.openings,key:'mill'+kind,view,front:Q.slice(0,2),at:F,width:G.l,depth:hd,base:lift,
      eaves:plan.eaves,pitch,gate:site.hw*.3,setback:m,t:site.t,n:site.n});
  }
  return {homes,replace,nextIsHome:()=>profiles[homes.length]?.[0]==='pair',nextIsStore:()=>profiles[homes.length]?.[0]==='store',accepts:(road,side,c)=>road==='Mill Road'&&side===-1&&c[1]>=6568&&c[1]<=6676&&homes.length<profiles.length};
}
