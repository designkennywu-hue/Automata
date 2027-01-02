// Shoreline and deck share one coordinate system. The two bridges have
// a constant cross section. Their width stays perpendicular to the run.
// Jamsil gangway reference https://mediahub.seoul.go.kr/archives/2015050
import {lay,MESH} from '../meshes.js';
import {quad,box,tube,skin} from './under-base.js';
import {stone,metal,ink,steel,wood,honey,brass,bronze,linen} from './room-kit.js';
const ivory=[.741,.716,.652],slate=[.094,.136,.142],blue=[.028,.128,.186],
  edge=[.912,.541,.077],steelBlue=[.243,.272,.296],white=[.8,.801,.749];
const dx=14.064,dv=12.541,low=7.908,high=low+dv,rise=1.445;
const L=Math.hypot(dx,dv);
export const bridgeTrack=service=>{
  const x=service?9:0,s=service?1:-1;
  return [[x+s*dx,24.819,1.424],[x+s*dx,high,rise],[x,low,0],[x,6.21,0]];
};
function forms(){
  if(MESH.inNaruTruss)return;
  const deck=[],frame=[],rail=[],mesh=[],paint=[],stripe=[],light=[],jack=[];
  // Place both decks with the same rigid yaw as their railings. The
  // collision model consumes these exact deck triangles.
  const pt=(x,t,y)=>[x,y+rise*t,L*t];
  function band(F,x,X,y,Y,t=0,T=1){
    const a=pt(x,t,y),b=pt(X,t,y),c=pt(X,T,y),d=pt(x,T,y);
    const e=pt(x,t,Y),f=pt(X,t,Y),g=pt(X,T,Y),h=pt(x,T,Y);
    quad(F,[e,f,g,h],[0,1,0]);quad(F,[d,c,b,a],[0,-1,0]);
    quad(F,[a,b,f,e],[0,0,-1]);quad(F,[c,d,h,g],[0,0,1]);
    quad(F,[d,a,e,h],[-1,0,0]);quad(F,[b,c,g,f],[1,0,0]);
  }
  band(deck,-1.462,1.462,-.191,0);
  for(let j=1;j<32;j++)band(mesh,-1.252,1.252,.0007,.0038,j/32-.00068,j/32);
  for(const s of [-1,1]){
    const x=1.368*s;
    band(frame,x-.087,x+.087,-.22,.151);
    band(frame,x-.073,x+.073,1.219,1.349);
    band(stripe,x-.086,x+.085,.146,.181);
    band(paint,1.167*s-.049,1.167*s+.049,.0012,.0048);
    for(let j=0;j<16;j++)tube(frame,[pt(x,j/16,j%2?1.278:.084),pt(x,(j+1)/16,j%2?.084:1.278)],.064,8);
    for(let j=0;j<=16;j++){
      const t=j/16;
      tube(rail,[pt(x-s*.088,t,.121),pt(x-s*.088,t,1.249)],.022,6);
      if(j%4===0)tube(frame,[pt(x,t,.087),pt(x,t,1.261)],.066,8);
      if(j%2===0)band(light,x-.063,x+.063,1.346,1.364,t-.004,t+.004);
    }
    for(const h of [.36,.56,.74,.946])tube(rail,[pt(x-s*.116,0,h),pt(x-s*.116,1,h)],h>.9?.037:.012,7);
    for(let j=0;j<=1;j++)box(jack,x-.12,rise*j-.252,j*L-.101,x+.12,rise*j+.032,j*L+.112);
  }
  // Cut both foundation and paving on the end plane of the ramp.
  // A rectangular platform would conceal the last two metres of slope.
  for(const s of [-1,1]){
    const F=[],P=[[-2.033,2.033*s*dx/dv],[2.033,-2.033*s*dx/dv],[2.033,5.113],[-2.033,5.113]];
    for(const h of [1.207,rise])quad(F,P.map(([x,z])=>[x,h,z]),[0,h<rise?-1:1,0]);
    for(let j=0;j<4;j++){
      const [x,z]=P[j],[u,v]=P[(j+1)%4];
      quad(F,[[x,1.207,z],[x,rise,z],[u,rise,v],[u,1.207,v]],[v-z,0,x-u]);
    }
    lay(s<0?'inNaruWest':'inNaruEast',F);
  }
  const ring=[],rope=[];
  // A continuous radial frame prevents quarter-turn twists at the
  // sides of the torus. Four short bands sit proud of the orange skin.
  function arc(F,R,r,n,t0=0,t1=Math.PI*2,count=40){
    const C=[],G=[];
    for(let i=0;i<=count;i++){
      const t=t0+(t1-t0)*i/count,x=Math.sin(t),y=Math.cos(t);
      C.push([R*x,.405+R*y,0]);
      G.push(Array.from({length:n},(_,j)=>{
        const k=j*Math.PI*2/n,d=R+r*Math.cos(k);
        return [d*x,.405+d*y,r*Math.sin(k)];
      }));
    }
    skin(F,G,C);
  }
  arc(ring,.34,.072,12);
  arc(rope,.425,.012,6);
  for(let i=0;i<4;i++){
    const t=Math.PI*.5*i+.62;
    arc(rope,.34,.076,12,t-.14,t+.14,4);
  }
  for(const [n,faces] of Object.entries({Deck:deck,Truss:frame,Hand:rail,Joint:mesh,Edge:paint,
    Stripe:stripe,Light:light,Bearing:jack,Buoy:ring,Line:rope}))lay('inNaru'+n,faces);
}
function span(E,service){
  const track=bridgeTrack(service),[x,v]=track[2],[X,V]=track[1],a=Math.atan2(X-x,V-v);
  for(const [n,c,m,d] of [['Deck',steelBlue,metal,800],['Truss',ivory,metal,735],['Hand',steel,metal,184],
    ['Joint',ink,metal,52],['Edge',edge,metal,218],['Stripe',slate,metal,265],['Light',[1,.671,.326],7,176],
    ['Bearing',ink,metal,156]])
    E.emit('inNaru'+n,x,0,v,1,1,1,c,m,a,n==='Light'?2.632:.5,d);
  const {b,cyl}=E;
  E.emit(service?'inNaruEast':'inNaruWest',X,0,V,1,1,1,[.388,.363,.314],stone,0,.6,630);
  for(const s of [-1,1]){
    const h=s*(service?1:-1),end=V-h*1.81*dx/dv;
    b(X+s*1.808,.539,end+.397,.283,.712,.382,slate,metal);
    const px=X+s*1.949,pv=V-h*1.949*dx/dv;
    cyl(px,rise,pv,.082,1.186,steel);
    const d=1.949*L/dv-1.362;
    for(const y of [.578,1.136])
      b(X+s*1.431,rise+y,V-h*1.431*dx/dv,d,.056,.058,steel,metal,a);
    b(X+s*1.822,1.445,V+3.912,.212,.831,.211,slate,metal);
    b(X+s*1.822,2.233,V+3.912,.219,.092,.217,ivory,metal);
    for(let j=0;j<5;j++)b(X+s*(1.154-j*.079),1.446,V+3.917,.041,.004,.549,edge,metal);
  }
  // Curved footway side returns stop before the diagonally arriving truss.
  const edgeX=X+(service?1:-1)*1.954;
  for(let j=0;j<5;j++)cyl(edgeX,rise,V-2.136+j*.954,.069,1.085,steel);
  for(const y of [1.973,2.502])b(edgeX,y,V-.226,.064,.057,3.854,steel,metal);
}
function rescue(E,x,v,a){
  const {b,emit}=E;
  b(x,.009,v,.118,1.321,.128,ink,metal,a);
  b(x,.859,v,.838,.119,.204,slate,metal,a);
  for(const [mesh,c] of [['Buoy',[.972,.124,.014]],['Line',white]])
    emit('inNaru'+mesh,x+Math.sin(a)*.152,.574,v+Math.cos(a)*.152,1,1,1,c,linen,a,.17,149);
}
export function pier(E){
  forms();
  const {b,cyl}=E;
  // Existing raft runs x −21..17 and v −8..9. Keep the new finish just
  // above its old surfacing and carry it over the door thresholds.
  b(-2,-.078,.501,37.966,.074,16.962,slate,metal);
  for(const s of [-1,1]){
    b(-2,-.593,.5+s*8.486,37.994,.499,.083,blue,metal);
    b(s*18.987-2,-.58,.5,.074,.482,16.954,blue,metal);
    for(let i=0;i<13;i++)b(-19.882+i*2.982,-.546,.499+s*8.541,.269,.489,.141,ink,metal);
    for(const x of [-20.117,16.159]){
      const v=.5+7.243*s;
      cyl(x,-1.645,v,.492,4.572,slate);
      cyl(x,2.808,v,.504,.084,ivory);
      cyl(x,2.889,v,.509,.057,ink);
      for(const h of [.229,.557,2.724])cyl(x,h,v,.557,.077,steel);
      b(x,.039,v,.814,.194,.843,ink,metal);b(x,.201,v,.744,.07,.758,steelBlue,metal);
      for(const dx of [-.308,.308])for(const dv of [-.318,.318])cyl(x+dx,.269,v+dv,.064,.052,steel);
    }
  }
  for(const [l,r] of [[-20.512,-3.51],[1.078,7.922],[12.51,16.625]]){
    const n=Math.ceil((r-l)/1.532);
    for(let i=0;i<=n;i++)cyl(l+i*(r-l)/n,0,8.818,.071,1.069,steel);
    for(const y of [.316,.578,.854,1.054])b((r+l)/2,y,8.818,r-l,.045,.061,y>1?ivory:steel,metal);
  }
  for(const s of [-1,1]){
    const x=s*18.72-2;
    for(let i=0;i<10;i++)cyl(x,0,-6.411+1.623*i,.068,1.061,steel);
    for(const h of [.414,1.042])b(x,h,.816,.061,.049,14.828,steel,metal);
  }
  rescue(E,4.233,8.711,Math.PI);
  rescue(E,-10.19,8.674,Math.PI);
  span(E,false);span(E,true);boarding(E);
}

// The vessel sits higher than the pontoon. Its short transfer ramp
// stays locked upright between crossings, with a high-contrast free end.
function boarding(E){
  const {b,cyl,lit}=E,x=-6.44,v=-7.713;
  for(const [lo,hi] of [[-20.715,x-1.34],[x+1.34,16.715]]){
    const n=Math.ceil((hi-lo)/1.616);
    for(let i=0;i<=n;i++)cyl(lo+(hi-lo)*i/n,0,v,.072,1.16,steel);
    for(const h of [.304,.557,.806,1.108])b((lo+hi)/2,h,v,hi-lo,.043,.056,h>1?ivory:steel,metal);
  }
  b(x,.053,v,2.466,1.696,.085,steelBlue,metal);
  b(x,1.746,v,2.482,.119,.11,edge,metal);
  for(let i=-4;i<=4;i++)b(x+i*.271,1.752,v+.061,.134,.108,.018,ink,metal);
  for(let i=-3;i<=3;i++){
    b(x+i*.338,.213,v+.049,.034,1.517,.028,steel,metal);
    b(x+i*.338,.071,v+.062,.206,.123,.158,ink,metal);
  }
  for(const s of [-1,1]){
    const u=x+s*1.313;
    b(u,0,v,.158,1.466,.227,blue,metal);
    b(u,.013,v,.25,.18,.293,ink,metal);
    b(u,1.154,v+.119,.238,.085,.081,ivory,metal);
    b(u,1.442,v,.193,.057,.236,steel,metal);
    lit(u,1.494,v,.105,.092,.112,[1,.096,.019],3.12);
    for(const j of [-1,1])cyl(u+j*.084,.185,v+.122,.036,.021,steel);
  }
  rescue(E,x+2.689,v+.148,0);
}

// Fitted only to the berthed vessel. Leave the through-running ferry
// family light. Coordinates follow the existing ferry and its two decks.
export function mooring(E){
  const {b,cyl,emit,lit}=E;
  const cream=[.816,.802,.719],sea=[.009,.062,.101],foam=[.033,.324,.367];
  for(const s of [-1,1]){
    for(const [lo,hi,w,y,h] of [[-9,18,4.3,.724,2.9],[-6,16.5,3.9,3.724,2.7],[-5,.5,2.6,6.524,2.4]]){
      const x=(lo+hi)/2,d=hi-lo,v=-14+s*w;
      b(x,y+h-.447,v+s*.052,d+.772,.309,.13,sea,metal);
      b(x,y+h-.165,v+s*.074,d+.824,.089,.139,foam,metal);
      b(x,y+.778,v+s*.039,d+.065,.117,.13,sea,metal);
      for(let u=lo;u<hi+.001;u+=1.5){
        b(u,y+.855,v+s*.101,.074,h-1.343,.058,sea,metal);
        b(u,y+h-.619,v+s*.13,.114,.142,.046,steel,metal);
      }
      for(let u=lo+.743;u<hi;u+=3)lit(u,y+h-.494,v+s*.131,.331,.042,.043,[.92,.737,.467],1.662);
    }
    for(let i=0;i<4;i++)b(9.47,7.334+i*.203,-14+s*1.106,2.524,.118,.061,ink,metal);
    for(let j=0;j<=12;j++)cyl(.216+1.361*j,6.417,-14+s*3.702,.052,.93,steel);
    for(const y of [6.748,7.277])b(8.393,y,-14+s*3.702,16.41,.058,.054,ivory,metal);
    b(9.617,8.881,-14+s*1.1,3.038,.187,.164,foam,metal);
  }
  // Stern signage and gasketed boarding door opposite the raised gate.
  b(3.162,3.057,-9.526,4.223,.737,.129,sea,metal);
  emit('valeNARU',3.162,3.21,-9.448,2.638,.404,.036,cream,metal,0,.164,190);
  b(-6.44,1.274,-9.573,2.167,2.121,.133,sea,metal);
  for(const s of [-1,1]){
    const u=-6.44+s*.495;
    b(u,1.34,-9.49,.966,1.994,.085,cream,metal);
    b(u,2.302,-9.438,.689,.832,.038,sea,metal);
    b(u,2.352,-9.411,.592,.73,.033,steelBlue,metal);
    b(u-s*.348,1.871,-9.409,.039,.386,.109,steel,metal);
  }
  b(-6.44,1.215,-9.383,2.288,.123,.419,edge,metal);
  for(const u of [-4.316,1.65,6.445,11.228,14.393]){
    const v=u<0?-9.45:-9.15;
    cyl(u,-.461,v,.514,1.486,ink);
    for(const y of [-.372,.715])cyl(u,y,v,.553,.131,steel);
    b(u,1.002,v-.115,.128,.414,.229,ink,metal);
  }
}
