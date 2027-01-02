import {MESH,lay} from '../meshes.js';
import {box,quad} from './under-base.js';
import {bar} from './channel-letters.js';
import {brass,metal,wood,linen,china,ink,mist,steel,porcelain,bronze,paper,shade} from './room-kit.js';

// Block 342, viewed over Tidewash. Tanglin Halt's narrow folding gates,
// protected windows and exposed wiring inform the gallery fittings.
// https://www.historybyeisen.com/post/walks-through-tanglin-halt
// https://levik.blog/1065533.html . Dimensions follow this estate, not a survey.
// Three full floors below the open drying court and two homes at its side.
// The upper right room and the whole floor beneath the gallery stay clear.
const teak=[.291,.115,.052],pea=[.29,.477,.367], blue=[.073,.148,.217],
  clay=[.549,.162,.082],slate=[.114,.15,.165],oak=[.542,.313,.142],
  mustard=[.796,.449,.093],linenBlue=[.121,.304,.473],chalk=[.7,.696,.63];

function fittings(){
  if(MESH.riverScissor)return;
  // Welding each screen into a single prototype keeps fine bars out of the
  // instance buffer. Gate types use different sections and latch heights.
  for(const kind of ['Scissor','Comb','Cross']){
    const F=[];
    box(F,-.494,.011,-.42,-.464,.987,.16);
    box(F,.464,.011,-.42,.494,.987,.16);
    for(const y of [.013,.967])box(F,-.475,y,-.41,.477,y+.018,.141);
    if(kind==='Scissor'){
      for(let j=0;j<7;j++)box(F,j*.152-.466,.025,-.119,j*.152-.446,.972,.246);
      for(let i=0;i<3;i++)for(let j=0;j<6;j++){
        const x=-.456+j*.152,y=.04+.303*i;
        bar(F,x,y,x+.152,y+.303,.016,.219,.103);
        bar(F,x+.152,y,x,y+.303,.016,.323,.103);
      }
    }else if(kind==='Comb'){
      for(let j=-3;j<=3;j++){
        box(F,j*.121-.011,.034,-.13,j*.121+.011,.963,.204);
        box(F,j*.121-.023,.41-Math.abs(j)*.028,.197,j*.121+.023,.56-Math.abs(j)*.028,.332);
      }
      for(const y of [.21,.72,.814])box(F,-.471,y,.13,.471,y+.017,.318);
    }else{
      for(let j=-1;j<=1;j++){
        if(j!==1)box(F,j*.306+.146,.024,-.143,j*.306+.161,.973,.207);
        for(const y of [.108,.5]){
          bar(F,j*.306-.153,y,j*.306+.153,y+.397,.017,.063,.174);
          bar(F,j*.306+.153,y,j*.306-.153,y+.397,.017,.237,.182);
        }
      }
      for(const y of [.098,.483,.884])box(F,-.465,y,.142,.465,y+.017,.328);
    }
    lay('river'+kind,F);
  }
  // Open aluminium trims, no glass plane in front of shader windows.
  const G=[];
  for(const s of [-1,1])box(G,s*.48-.017,0,-.38,s*.48+.017,1,.34);
  for(const y of [.009,.74,.971])box(G,-.49,y,-.29,.49,y+.021,.371);
  box(G,-.012,.009,.196,.012,.984,.47);
  lay('riverCasing',G);
  const gr=[];
  for(let i=-4;i<=4;i++)box(gr,i*.111-.006,.014,-.37,i*.111+.006,.984,.12);
  for(const y of [.22,.352,.795])box(gr,-.484,y,.073,.484,y+.011,.411);
  lay('riverGuard',gr);

  // Drying rack. Each piece goes over the bar, with a shorter return
  // facing into the corridor. The wavy bottom hems are free on both sides.
  const F=[];
  const profile=[[.205,-.245],[.625,-.198],[.935,-.119],[.985,-.062],
    [1,.011],[.986,.074],[.921,.139],[.62,.18],[.309,.21],[.024,.229]];
  const point=(i,j)=>{
    const t=j/14-.5,[y,z]=profile[i],w=1-y;
    return [t+.015*w*Math.sin(7*t+i*.31),y+w*.024*Math.sin(t*16),
      z+w*(.133*Math.sin(17*t+i*.241)+.064*Math.cos(38*t-i*.06))];
  };
  for(let i=0;i<profile.length-1;i++)for(let j=0;j<14;j++){
    const P=[point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j)];
    const N=i===3||i===4?[0,1,0]:[0,0,i>=5?1:-1];
    quad(F,P,N);quad(F,P,N.map(v=>-v));
  }
  lay('riverDrape',F);
}

// Reproduce the plaster shader's local 3.30 m rows and single-precision bay
// hash. Use clearance around its aperture rather than covering shader glass.
// The estate mask in cloud-edge.js restricts this to variant 60300. The long wing
// steps back on level five. The wing beyond the stair retains its own seed.
function apertures(seed,w,x){
  const r=Math.fround,h=k=>{
    const t=r(r(Math.sin(r(r(seed*r(k))*r(12.9898))))*r(43758.5453));
    return t-Math.floor(t);
  };
  const pitch=2.5+1.5*h(41.3),count=Math.max(1,Math.floor((w-.5)/pitch));
  return {pitch,centres:Array.from({length:count},(_,i)=>x+pitch*(i+.5-count/2)),
    width:pitch*(.34+.18*h(17.7))+.181,height:3.3*(.48+.16*h(5.9))+.174};
}
const lower=apertures(.9344483613967896,20.082447,0);
const upper=apertures(.9114867448806763,13.388298,-3.346897);
const returnBay=apertures(.6659095287322998,6.69415,6.694);
const west=apertures(.36735525727272034,15.481278,-22.792769);

export function riverGallery(f,K){
  fittings();
  const o=(name,x,y,z,w,h,d,c,m=metal,range=87,a=0)=>K.emit(name,x,y,z,w,h,d,c,m,a,.64,range),
    b=(...args)=>o('box',...args),s=5.23248;
  function entrance(x,y,i,floor,unit){
    const k=i%3,woodwork=[teak,slate,oak,blue,pea][i%5],rail=[shade(bronze,.82),mist,ink,porcelain][i%4];
    b(x,y,s+.024,1.195,2.458,.054,ink,metal,175);
    b(x,y+.036,s+.057,1.071,2.123,.047,woodwork,wood,175);
    for(const side of [-1,1])b(x+side*.565,y,s+.069,.071,2.261,.131,shade(woodwork,.66),wood,175);
    b(x,y+2.167,s+.07,1.138,.079,.137,rail);
    b(x,y+2.275,s+.053,1.041,.146,.037,slate);
    for(const j of [-1,1])b(x+j*.167,y+2.26,s+.077,.027,.176,.028,rail);
    o(['riverScissor','riverComb','riverCross'][k],x,y+.016,s+.126,1.065,2.139,.073,rail);
    const hand=x+(i%2?.411:-.411);
    b(hand,y+.953,s+.151,.143,.25,.033,ink);
    b(hand,y+.985,s+.177,.067,.184,.024,mist);
    b(hand+.022,y+1.058,s+.197,.126,.025,.039,bronze,brass);
    // Level and unit on the repeated enamel plaques. Share the same
    // bar stock as the block marker, culled outside close drone range.
    b(x,y+2.474,s+.03,.257,.117,.064,blue);
    const glyph=['','bc','abdeg','abcdg','bcfg','acdfg'];
    for(const n of [-1,1])for(const code of glyph[n<0?floor:unit]){
      const hor='adg'.includes(code),u=hor?0:'bc'.includes(code)?.019:-.019;
      const v=({a:.036,b:.018,c:-.018,d:-.036,e:-.018,f:.018,g:0})[code];
      b(x+n*.064+u,y+2.533+v-(hor?.004:.015),s+.065,hor?.042:.008,hor?.008:.03,.007,chalk,metal,38);
    }
    b(x,y+2.529,s+.065,.019,.008,.007,chalk,metal,38);
    if(i%4!==1)b(x,y+.001,s+.462,.79,.014,.435,[clay,ink,pea,oak][i%4],linen,87,.021*(i%5-2));
  }
  function sill(x,y,i,{width,height}){
    const base=y+1.65-height*.5;
    o('riverCasing',x,base,s+.034,width,height,.082,i%3===1?ink:steel,metal,175);
    b(x,base-.067,s+.071,width+.077,.067,.143,i%5?chalk:pea,metal,175);
    if(i%3!==2)o('riverGuard',x,base+.014,s+.108,width-.05,height-.023,.061,i%2?mist:slate);
    if(i%4===1){
      const h=.201+.089*(i%5);
      b(x,base+height-.016,s+.103,width+.051,.075,.13,slate);
      b(x,base+height-.035-h,s+.142,width-.052,h,.027,[pea,paper,blue][i%3],linen);
      b(x,base+height-.053-h,s+.146,width-.031,.023,.036,shade(teak,.61),wood);
    }
  }
  function light(x,y){
    b(x,y+3.052,6.084,1.263,.062,.178,steel,metal,175);
    b(x,y+3.014,6.084,1.138,.043,.126,[.791,.873,.81],china,175);
    b(x,y+3.087,5.637,.033,.026,.802,mist);
  }
  function utility(x,y,i){
    b(x,y+.104,s+.064,.053,2.784,.059,steel);
    b(x,y+1.576,s+.071,.284,.432,.141,ink);
    b(x,y+1.601,s+.148,.258,.382,.036,i%2?chalk:mist);
    b(x,y+1.838,s+.166,.179,.071,.021,slate);
    b(x+.072,y+1.663,s+.177,.027,.068,.021,bronze,brass);
    for(const dy of [.401,2.436])b(x,y+dy,s+.069,.114,.035,.067,mist);
  }
  function cabinet(x,y,i){
    b(x,y,s+.147,.634,.595,.287,i%2?teak:slate,wood);
    b(x,y+.593,s+.163,.696,.039,.331,i%3?oak:mist,wood);
    for(let j=0;j<2;j++){
      b(x,y+.061+j*.248,s+.29,.574,.231,.033,i%2?oak:chalk,wood);
      b(x,y+.223+j*.248,s+.311,.131,.031,.031,ink);
    }
    if(i%2===0){
      o('inPot',x-.092,y+.632,s+.167,.204,.19,.207,clay,china);
      for(let j=0;j<5;j++)o('inBlade',x-.092+.063*Math.sin(j*2.4),y+.773+.024*j,s+.152+.031*Math.cos(j*2.4),
        .084,.205,.254,shade([.137,.261,.087],.71+.096*j),linen,87,j*2.4);
    }
  }
  function dryingRail(x,y,pieces,i){
    // Uprights clamp to the concrete guard. Its rear edge is at z 6.842.
    for(const side of [-1,1]){
      const u=x+side*.927;
      b(u,y+1.036,6.91,.124,.078,.156,steel);
      b(u,y+1.107,6.905,.043,.663,.051,mist);
      b(u,y+1.636,6.902,.04,.104,.041,slate);
    }
    b(x,y+1.712,6.905,1.937,.033,.042,mist);
    let X=x-.854;
    for(const [width,h,c] of pieces){
      const u=X+width*.5;
      o('riverDrape',u,y+1.763-h,6.905,width,h,.267,c,linen,175);
      for(const s of [-1,1])b(u+s*width*.353,y+1.701,6.938,.027,.092,.049,i%2?mustard:slate,china);
      X+=width+.077;
    }
  }
  // Retain the fenestration, gates and alternating blinds above the four
  // detailed decks. Reuse the cast frames without hand-height hardware.
  // Only the last four floors span the double-height common terrace.
  for(let level=4;level<9;level++){
    const y=3.416+3.3*level;
    function wing(plan,gates){
      const {centres,width,height}=plan,base=y+1.65-height/2;
      centres.forEach((x,i)=>{
        const k=(level*3+i+centres.length)%7;
        o('riverCasing',x,base,s+.034,width,height,.082,k<2?slate:steel,metal,175);
        if(k===2||k===5)b(x,base+.694+.093*k,s+.108,width-.074,height-.723-.093*k,.037,
          k===2?paper:pea,linen,175);
      });
      gates.forEach((x,i)=>{
        const k=(level+i+centres.length)%5;
        b(x,y+.012,s+.029,1.083,2.271,.065,[oak,pea,blue,slate,teak][k],wood,175);
        o(k>2?'riverCross':'riverComb',x,y+.026,s+.119,1.095,2.237,.062,k%2?mist:ink,metal,175);
        b(x,y+2.363,s+.044,1.191,.088,.169,mist,metal,175);
        if(level<8)b(x,y+3.033,6.084,1.259,.081,.176,porcelain,china,175);
      });
    }
    wing(west,[west.centres[0]+west.pitch/2,west.centres[3]+west.pitch/2]);
    wing(upper,[upper.centres[0]-upper.pitch/2,upper.centres[2]-upper.pitch/2]);
    if(level>=5)wing(returnBay,[6.694]);
  }
  for(let level=0;level<4;level++){
    const y=3.416+3.3*level,last=level===3,plan=last?upper:lower;
    const end=last?2.88:9.517;
    // Narrow lipped trunking on the wall and conduit at the soffit.
    for(const [dy,d,h,c] of [[2.862,.082,.087,chalk],[2.812,.051,.027,steel]]){
      b((end-9.915)*.5,y+dy,s+d*.5-.003,end+9.915,h,d,c,metal,175);
    }
    const gates=last?[plan.centres[0]-plan.pitch*.5,plan.centres[2]-plan.pitch*.5]:
      [-2*plan.pitch,0,2*plan.pitch];
    gates.forEach((x,j)=>{entrance(x,y,j+level*4,level+2,j+3);light(x,y);});
    plan.centres.forEach((x,j)=>sill(x,y,j+level*5,plan));
    if(!last)utility(-9.446,y,level);
    utility(last?2.624:9.228,y,level+1);
    // Offset small shoe cupboards from entries and avoid structural piers.
    const shelves=[[-7.896,1.348],[4.579],[-1.787,7.937],[-6.627]];
    shelves[level].forEach((x,j)=>cabinet(x,y,level+j));
    // Continue the same cast soffit past the stair on the narrower wing.
    // Its centre window sits behind a projecting pier. Keep the grille
    // flush to the wall, and omit the awning and all furniture in that bay.
    b(-22.594,y+2.858,s+.039,14.764,.071,.086,chalk,metal,175);
    for(const j of [0,1]){
      const x=west.centres[3*j]+west.pitch*.5;
      entrance(x,y,8+level*2+j,level+2,j+1);light(x,y);
    }
    west.centres.forEach((x,j)=>sill(x,y,j===2?3:level*3+j,west));
    utility(-29.661,y,level+1);
    if(level%2)cabinet(-25.396,y,level);
    if(level===0)dryingRail(-18.381,y,[[.553,.457,pea],[.718,.621,mist]],level);
    if(level===2)dryingRail(-26.978,y,[[.548,.633,paper],[.474,.473,clay],[.477,.567,blue]],level);
    if(level===0)dryingRail(-6.141,y,[[.65,.667,linenBlue],[.454,.544,paper],[.312,.431,clay]],level);
    if(level===1)dryingRail(6.35,y,[[.491,.625,pea],[.808,.693,shade(clay,.91)]],level);
    if(level===2)dryingRail(-.587,y,[[.359,.468,oak],[.479,.548,mist],[.696,.686,blue]],level);
    if(level===3)dryingRail(-7.141,y,[[.612,.573,clay],[.436,.459,paper]],level);
  }
}
