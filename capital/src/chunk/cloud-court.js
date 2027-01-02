// Block 334, facing the park footbridge. The two occupied levels share one
// structural grid and the same landing datums as the upper gallery houses.
// References for shaded communal decks and external access galleries
// https://www.roots.gov.sg/-/media/Roots/Images/resources/e-books/nhb_ebook_void_decks.pdf
// https://veryrealandrew.com/site-visits/2019/9/25
import {roomEnvelope} from '../room-camera.js';
import {frame} from './room-sites.js';
import {kit,plaster,parquet,metal,wood,brass,tile,stone,steel,
  honey,paper,mist,lamp,bronze} from './room-kit.js';
import {cloudFlat} from './cloud-flat.js';
import {register} from './property.js';
import {tube,quad} from './under-base.js';
import {lay} from '../meshes.js';

const slab=.064,upper=3.564,H=3.054,soffit=upper+H,unitX=-6.066,unitZ=-.95;
const jade=[.042,.187,.154],lagoon=[.122,.36,.342],chalk=[.74,.723,.605],
  butter=[.61,.383,.132],limestone=[.481,.492,.437],iron=[.064,.096,.097],
  orange=[.527,.166,.065],tea=[.29,.16,.067],foam=[.633,.724,.669];
const door=1.118,returnX=-.835,porch=4.724;
export function courtShell(P,width,depth,levels){
  const W=width-.32,e=W/2,front=depth/2-.16,back=-6.63;
  const loft=soffit+.23,pitch=3.24,top=loft+(levels-2)*pitch;
  const bay=(l,r,b,t,n,s,m,c,d=0)=>P((l+r)/2,b,(n+s)/2,r-l,t-b,s-n,m,c,d);
  bay(-e,e,-.11,slab,-6.93,front,'paving',limestone);
  // The open switchback penetrates the slab. Apartment boards and shared
  // gallery tile each have their own recess for the finish course.
  for(const [l,r] of [[-e,-1.884],[2.277,e]])
    bay(l,r,upper-.286,upper-.039,-2.086,3.45,'raw',chalk);
  for(const [l,r] of [[-6.85,-2.086],[3.45,front]])
    bay(-e,e,upper-.286,upper-.039,l,r,'raw',chalk);
  // Cast beams at the longitudinal slab joints hide submillimetre
  // transform differences between adjacent modules on this distant lot.
  for(const [l,r] of [[-e,-1.884],[2.277,e]])for(const z of [-2.086,3.45])
    bay(l,r,upper-.432,upper-.28,z-.124,z+.124,'raw',limestone,750);
  bay(-e,-10.246,upper-.039,soffit,back,4.73,'tile',foam);
  bay(2.277,e,upper-.039,soffit,back,4.73,'tile',foam);
  bay(-1.884,2.277,upper-.039,soffit,back,-3.5,'raw',lagoon);
  // Open first level between service cores, a long view through to the water.
  for(const x of [-e+.34,-13.95,-10.17,-6.51,-2.046,2.516,6.572,10.65,14.2,e-.34]){
    for(const z of [-6.16,-1.21,4.403]){
      P(x,slab,z,.424,upper-.286-slab,.532,'raw',chalk,1250);
      P(x,slab,z,.456,.698,.564,'tile',jade,440);
      P(x,.762,z,.463,.035,.571,'plain',butter,180);
    }
    P(x,upper-.544,-.1,.472,.258,13.453,'raw',limestone,750);
  }
  // Support the open ends at the line of the transfer slab. Do not
  // paint giant blank walls on the river side of the second floor.
  for(const k of [-1,1])for(const z of [-4.887,-1.112,2.433]){
    const X=k*e;
    P(X+k*.055,upper+.905,z,.131,1.507,2.212,'plain',iron,750);
    P(X+k*.064,upper+.814,z,.166,.091,2.348,'raw',chalk,440);
    for(let j=0;j<4;j++)P(X+k*.126,upper+.943,z-.803+.535*j,.053,1.41,.482,'plain',steel,350);
    P(X+k*.147,upper+2.126,z,.044,.045,2.227,'plain',foam,350);
  }
  bay(-16.97,-11.58,slab,upper-.286,-6.35,-1.56,'tile',jade,1250);
  bay(7.389,13.434,slab,upper-.286,-6.35,.432,'ribs',foam,1250);
  for(const x of [-13.89,-11.98,10.769,15.591]){
    P(x,upper,4.744,1.199,2.381,.095,'ribs',jade,440);
    P(x,upper+.937,4.809,.051,.484,.038,'plain',butter,180);
  }
  // Recessed service lift, separate from the open stair.
  bay(2.277,5.766,slab,upper-.286,-1.557,2.703,'tile',foam,750);
  // The upper wings step back at the bridge end. Continuous galleries turn
  // the exposed end into open-air landings, shaded by a vertical screen.
  const span=levels-2;
  bay(-e,e,soffit,loft,-6.97,front,'raw',chalk);
  const cut=loft+4*pitch;
  bay(-e+.32,e,loft,cut,back,4.73,'raw',foam);
  bay(-e+4.41,e,cut,top,back,4.73,'raw',chalk);
  bay(-1.89,2.55,loft,top+1.862,-3.137,5.885,'ribs',lagoon);
  for(let j=0;j<span;j++){
    const y=loft+j*pitch,L=j<4?-e:-e+4.178;
    bay(L,e,y+pitch-.216,y+pitch,back-.273,front,'raw',chalk,1300);
    bay(L,e,y,y+.776,front-.18,front,'tile',j%3===0?foam:chalk,970);
    bay(L,e,y+.954,y+1.023,front-.144,front-.014,'plain',iron,440);
    for(let x=L+.344,i=0;x<e-.6;x+=4.038,i++){
      P(x,y,6.963,.276,pitch-.216,.324,'raw',chalk,750);
      if(Math.abs(x)<2.9)continue;
      const closed=(j*5+i*3)%7,colour=[jade,tea,lagoon,iron,steel,jade,tea][closed];
      const reverse=x<0&&i%2;
      const ux=x+(reverse?3.139:.692),wx=x+(reverse?1.123:2.742);
      P(ux,y,4.828,1.174,2.318,.199,'plain',colour,440);
      P(ux,y+2.371,4.976,1.294,.206,.512,'raw',closed===3?foam:butter,440);
      P(ux+.418,y+.963,4.961,.07,.287,.083,'plain',butter,180);
      P(wx,y+1.027,4.794,1.769,1.231,.17,'plain',iron,440);
      P(wx,y+.938,4.896,1.953,.093,.422,'raw',chalk,440);
      P(wx,y+1.094,4.895,1.641,1.107,.077,'plain',closed<2?tea:lagoon,180);
      for(let k=0;k<(closed===2?3:6);k++)
        P(wx,y+2.127-.173*k,4.976,1.684,.078,.137,'plain',closed%2?foam:steel,180);
      P(wx,y+1.076,5.048,.06,1.16,.031,'plain',iron,180);
      for(let k=0;k<3;k++)P(x+.455+1.32*k,y+.776,front-.094,.057,.184,.053,'plain',iron,350);
      if(j===0&&i===1){
        // Gate latched back against a short return, beside the shoe bench.
        for(let k=0;k<8;k++)P(ux+.567,y,4.99+k*.144,.044,2.164,.04,'plain',jade,180);
        for(const v of [.108,1.043,2.115])P(ux+.567,y+v,5.491,.059,.057,1.151,'plain',jade,180);
      }
      if((j===0&&i===1)||(j===1&&i===6)){
        for(const k of [-1,1])P(wx+k*.639,y,5.032,.067,.661,.434,'plain',tea,180);
        for(let k=0;k<3;k++)P(wx,y+.132+.232*k,5.032,1.39,.063,.476,'plain',honey,180);
        for(let k=0;k<4;k++)P(wx-.484+k*.226,y+.195,5.123,.141,.092,.257,'plain',k<2?steel:tea,180);
      }
    }
    // Individual drying bays on the river elevation and concrete brise-soleil
    // around the short end. Continue these down past the converted storey.
    for(const k of [-1,1]){
      const X=k<0?L+(j<4?.32:.232):e;
      for(const z of [-4.539,-.641,2.521]){
        P(X+k*.066,y+.832,z,.149,1.66,2.241,'plain',iron,750);
        P(X+k*.104,y+.742,z,.254,.09,2.364,'raw',foam,440);
        for(let n=0;n<3;n++)P(X+k*.154,y+.841,z-.766+n*.773,.116,1.644,.089,'raw',limestone,440);
      }
    }
    // A shared service stack runs past the converted unit. The same
    // mounting rails can receive a screen, compressor or drying frame.
    const riser=unitX+3.631;
    const service=(x,y,drying,shade)=>{
      P(x,y+.119,-7.063,2.791,.148,.862,'raw',limestone,970);
      for(const q of [-1,1]){
        P(x+q*1.339,y+.267,-7.069,.107,1.269,.811,'tile',foam,750);
        P(x+q*1.172,y+.267,-7.442,.061,1.153,.056,'plain',iron,350);
      }
      P(x,y+1.414,-7.45,2.578,.085,.089,'plain',jade,440);
      if(drying){
        for(const k of [-1,1])P(x+1.084*k,y+1.49,-7.158,.058,.673,.053,'plain',steel,350);
        P(x,y+2.123,-7.158,2.226,.049,.059,'plain',iron,350);
        for(let h=0;h<3;h++){
          const l=[.741,.915,.562][(j+h)%3];
          const u=x-.69+h*.682;
          P(u,y+2.151-l,-7.153,.576,l,.066,'plain',[chalk,shade,butter][(j+h)%3],350);
          P(u,y+2.224-l,-7.193,.577,.045,.019,'plain',jade,180);
          for(const q of [-1,1])P(u+q*.206,y+2.095,-7.189,.034,.113,.046,'plain',tea,180);
        }
      }else{
        for(const k of [-1,1]){
          const u=x+.568*k;
          P(u,y+.267,-7.057,1.023,.771,.505,'plain',foam,440);
          P(u-.126,y+.316,-7.329,.691,.671,.047,'plain',iron,350);
          for(let l=0;l<7;l++)P(u-.126,y+.354+l*.093,-7.363,.68,.039,.032,'plain',steel,180);
        }
      }
      for(let l=0;l<(drying?3:6);l++)
        P(x,y+.336+l*.149,-7.473,2.573,.076,.074,'plain',shade,440);
    };
    const serviceUnit=j===0||j===3||j===5;
    service(.012,y,j===0||j===4,j%2?foam:lagoon);
    if(serviceUnit)service(11.924,y,j===3,j===3?butter:foam);
    P(riser,y-.16,-6.824,.209,pitch,.215,'plain',lagoon,970);
    P(riser+.196,y-.16,-6.755,.081,pitch,.083,'plain',steel,440);
    P(riser,y+.322,-6.824,.282,.129,.269,'plain',iron,350);
    P((riser-1.34)/2,y+.348,-6.853,-1.34-riser,.074,.121,'plain',steel,350);
    P(.012,y+.268,-6.744,2.295,2.274,.254,'plain',iron,970);
    P(.012,y+.288,-6.902,.063,2.218,.071,'plain',foam,440);
    let index=0;
    for(const x of [-15.875,-8.18,-4.107,4.521,8.631,15.234]){
      if(x-1.7<L)continue;
      P(x,y+.776,-6.725,3.277,1.688,.214,'ribbon',iron,970);
      P(x,y+.613,-6.935,3.512,.163,.572,'raw',chalk,750);
      for(const k of [-1,1])P(x+k*.578,y+.776,-6.868,.068,1.688,.084,'plain',foam,350);
      const setting=(j*11+(index++)*7)%13;
      if(setting<=4){
        const u=x+(setting%2?-1.105:1.105);
        P(u,y+.782,-6.892,.983,1.671,.065,'plain',steel,440);
        for(let l=0;l<4+setting;l++)
          P(u,y+2.308-l*.183,-6.971,.987,.101,.158,'plain',setting===0?butter:foam,350);
      }else if(setting>=9){
        // A shallow steel awning and hinged sash standing proud of the jamb.
        P(x,y+2.462,-6.933,3.492,.088,.627,'plain',setting===10?lagoon:foam,440);
        P(x-.091,y+.817,-7.012,1.099,1.544,.087,'plain',steel,350,-.368);
        P(x+.421,y+.824,-7.218,.054,1.535,.093,'plain',iron,350,-.368);
      }
    }
  }
  for(const x of [-15.36,-12.171,4.372,8.024,11.598,15.287]){
    P(x,upper+.829,-6.723,2.613,1.579,.217,'plain',iron,750);
    P(x,upper+.694,-6.927,2.938,.135,.597,'raw',foam,440);
    for(let k=0;k<4;k++)P(x-.942+k*.628,upper+.877,-6.842,.591,1.471,.065,'plain',steel,350);
    P(x,upper+1.917,-6.884,2.644,.064,.055,'plain',jade,350);
  }
  P(unitX+3.631,upper+.267,-6.824,.165,H-.267+.07,.197,'plain',lagoon,750);
  P(-1.983,upper+.061,-6.78,.082,H-.061,.116,'plain',steel,440);
  P(-1.108,upper+1.273,-6.76,1.652,1.196,.283,'plain',iron,750);
  for(let k=0;k<7;k++)P(-1.108,upper+1.339+k*.164,-6.934,1.594,.081,.19,'plain',foam,440);
  for(const [x,z] of [[-10.672,-6.808],[2.798,-6.815],[13.551,-6.808]]){
    P(x,slab,z,.177,top-slab,.145,'plain',lagoon,440);
    for(let j=0;j<8;j++)P(x,upper-.435+j*3.24,z,.204,.091,.175,'plain',steel,180);
  }
  for(let i=0;i<8;i++)P(-e+.195,upper,4.87+i*.297,.329,cut-upper,.108,'tile',jade,970);
  for(const x of [-10.39,-9.884,-9.378,-8.872,2.711,3.225,3.739,4.253,4.767,5.281]){
    P(x,soffit+.023,front-.095,.149,top-soffit-.023,.453,'raw',Math.abs(x)>8?lagoon:butter,970);
  }
  for(const [x,y,w] of [[-e+2.182,cut,4.341],[2.12,top,31.82]]){
    for(const z of [-6.712,7.126])P(x,y,z,w,.913,.178,'raw',chalk,970);
  }
  P(9.05,top,-1.67,5.69,1.477,4.557,'ribs',limestone,1250);
  P(9.05,top+1.477,-1.67,5.88,.132,4.754,'raw',chalk,970);
  return {entry:[door,slab,porch],height:top+1.862};
}

function number({b},x,y,z,id,s,colour){
  const segments=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
  for(let n=0;n<id.length;n++){
    for(const a of segments[+id[n]]){
      const hor='adg'.includes(a),u=hor?0:'bc'.includes(a)?.055:-.055;
      const v=({a:.11,b:.055,c:-.055,d:-.11,e:-.055,f:.055,g:0})[a];
      b(x+((n-(id.length-1)/2)*.184+u)*s,y+(v-(hor?.009:.044))*s,z,
        s*(hor?.131:.019),s*(hor?.018:.088),.016,colour,metal);
    }
  }
}

function stair(K){
  const {b,lit,emit}=K,F=[];
  const pipe=(...pts)=>tube(F,pts,.032,9),U=[];
  // Raking soffits provide the reinforced waist of the flights. The
  // treads still carry the machine and can be sampled individually.
  function waist(x,y,z,rise,run,w){
    const pt=(k,a,h)=>[x+k*w,y+a*rise+h,z+a*run];
    for(const k of [-1,1]){
      quad(U,[pt(k,0,0),pt(k,0,.189),pt(k,1,.189),pt(k,1,0)],[k,0,0]);
      const end=(k+1)/2;
      quad(U,[pt(-1,end,0),pt(-1,end,.189),pt(1,end,.189),pt(1,end,0)],[0,0,k*run]);
    }
    for(const h of [0,.189])
      quad(U,[pt(-1,0,h),pt(-1,1,h),pt(1,1,h),pt(1,0,h)],[0,h===0?-1:1,0]);
  }
  waist(1.181,upper-.211,3.351,1.62,-3.151,1.052);
  // Stringers run below each nosing. Posts and a continuous round rail are
  // separate from the treads, keeping the two 1.65 m runs clear.
  for(const [u,h,v,sign] of [[door,slab,3.45,-1],[returnX,slab+1.75,.36,1]]){
    waist(u,h-.294,v,1.75,sign*3.09,.898);
    for(let j=0;j<10;j++){
      const y=h+(j+1)*.175,z=v+sign*(j+.5)*.309;
      b(u,y-.288,z,1.794,.288,.309,limestone,stone);
      b(u,y-.005,z-sign*.088,1.702,.008,.032,iron,metal);
      b(u,y-.044,z-sign*.155,1.772,.034,.009,j===9?butter:chalk,tile);
      for(const x of [u-.854,u+.854]){
        for(const q of [-1,1])b(x,y-.012,z+q*.075,.024,.912+q*.042,.025,iron,metal);
        b(x,y-.276,z,.084,.108,.318,jade,metal);
      }
    }
    for(const x of [u-.854,u+.854]){
      const end=v+sign*3.09;
      pipe([x,h+.944,v-sign*.263],[x,h+.944,v-sign*.114],
        [x,h+2.683,end-sign*.119],[x,h+2.683,end+sign*.211]);
    }
  }
  lay('riverStairRails',F);
  lay('riverSoffit',U);
  emit('riverSoffit',0,0,0,1,1,1,limestone,stone,0,.469,350);
  emit('riverStairRails',0,0,0,1,1,1,bronze,brass,0,.818,148);
  b(.187,slab+1.49,-.863,3.97,.26,2.446,limestone,stone);
  for(const x of [-1.776,2.151]){
    b(x,slab,-.827,.125,1.494,2.32,jade,tile);
    b(x,slab+1.75,-.859,.105,.989,2.438,chalk,plaster);
    b(x,slab+2.739,-.859,.122,.057,2.446,tea,wood);
  }
  b(.18,slab+1.75,-2.012,3.804,.754,.148,jade,tile);
  b(.18,slab+2.504,-2.012,3.836,.079,.197,butter,metal);
  for(let i=0;i<=12;i++){
    const x=-1.623+i*.301;
    b(x,slab+2.583,-2.01,.058,soffit-slab-2.583,.224,foam,metal,.456);
  }
  b(.18,slab+2.787,-1.901,3.721,.063,.054,iron,metal);
  b(-1.775,slab+2.813,-.456,.234,soffit-slab-2.813,.706,lagoon,tile);
  b(-1.766,3.119,-.115,.201,.578,.069,iron,metal);
  number(K,-1.766,3.409,-.075,'2',1.165,paper);
  b(.21,soffit-.247,-.294,1.464,.247,.262,iron,metal);
  lit(.21,soffit-.277,-.294,1.391,.031,.227);
  // Cover the first run where it meets the underside of the top gallery.
  b(door,upper-.039,4.091,1.926,.039,1.282,limestone,tile);
  for(const x of [.229,2.033]){
    b(x,upper,3.517,.091,1.07,.127,iron,metal);
  }
  b(door,upper+1.037,3.526,1.876,.07,.084,tea,wood);
  for(let j=1;j<=12;j++)b(.224+j*.138,upper,3.526,.032,1.039,.032,iron,metal);
}

function foyer(K){
  const {b,lit,plant}=K;
  b(door,slab,porch+.74,2.109,.009,1.184,iron,metal);
  for(let j=0;j<15;j++)b(door,slab+.009,porch+.241+.071*j,2.055,.005,.019,steel,metal);
  for(const x of [door-1.153,door+1.153]){
    b(x,slab,porch-.072,.137,3.184,.23,jade,tile);
    b(x,slab+.038,porch+.049,.085,2.424,.033,bronze,brass);
  }
  b(door,2.589,porch-.077,2.445,.614,.217,foam,plaster);
  b(door,2.671,porch+.089,1.338,.402,.127,iron,metal);
  number(K,door,2.871,porch+.159,'334',1.216,lamp);
  lit(door,2.551,porch-.095,1.839,.04,.129);
  for(const dx of [-1,1]){
    for(const z of [1.572,5.965]){
      b(door+dx*4.026,3.162,z,1.717,.11,.23,steel,metal);
      lit(door+dx*4.026,3.134,z,1.634,.031,.174);
    }
  }
  // Enamel direction panel on the accessible side of the lift pier.
  b(5.542,.762,2.751,.327,1.055,.137,jade,metal);
  for(let j=0;j<5;j++)b(5.543,.947+j*.154,2.822,.207,.039,.014,foam,metal);
  // A freestanding bank of mailboxes with a seat on the other side.
  b(-1.108,slab,4.262,1.815,.489,.643,jade,tile);
  b(-1.108,.553,4.262,1.815,1.319,.516,iron,metal);
  for(let i=0;i<5;i++)for(let j=0;j<6;j++){
    const u=-1.816+i*.352,v=.578+j*.212;
    b(u,v,4.533,.339,.198,.035,(i+j)%7?foam:butter,metal);
    b(u,v+.119,4.555,.267,.031,.013,iron,metal);
    b(u-.087,v+.043,4.557,.086,.033,.017,paper,metal);
    b(u+.112,v+.033,4.567,.035,.035,.035,bronze,brass);
  }
  b(-1.108,1.872,4.261,1.853,.062,.572,steel,metal);
  for(const x of [-5.53,-3.116])b(x,slab,4.712,.321,.415,.594,limestone,stone);
  for(let j=0;j<6;j++)b(-4.325,.479,4.482+j*.097,3.046,.062,.084,j%2?honey:tea,wood);
  for(let j=0;j<5;j++)b(-4.325,.557+j*.093,4.469,3.046,.077,.066,tea,wood);
  for(const x of [-5.41,-3.218])b(x,.53,4.403,.074,.475,.074,iron,metal);
  plant(-6.891,slab,5.178,1.336,jade);plant(-6.213,slab,5.324,.616,orange);
  b(4.019,slab,2.753,2.247,2.491,.11,iron,metal);
  for(const k of [-1,1]){
    b(4.019+.439*k,slab,2.837,.872,2.246,.064,steel,metal);
    b(4.019+k*.866,slab,2.874,.021,2.263,.024,mist,metal);
  }
  lit(4.019,2.404,2.832,.47,.063,.051);
  b(2.706,.926,2.751,.276,.586,.099,iron,metal);
  for(let j=0;j<2;j++)lit(2.706,1.029+j*.234,2.808,.112,.098,.031,j?lamp:foam);
  // Separate handoff lockers face the courier. Keep the central aisle free.
  b(3.378,slab,4.262,1.267,1.989,.799,jade,metal);
  for(let j=0;j<3;j++)for(let i=0;i<2;i++){
    const x=3.08+.591*i,y=.149+j*.584;
    b(x,y,4.674,.562,.551,.038,i?lagoon:foam,metal);
    b(x+.143,y+.265,4.713,.172,.051,.042,iron,metal);
  }
  lit(3.378,1.921,4.681,.921,.04,.055);
  plant(4.755,slab,4.217,1.537,orange);
  // A shaded tile game table on the thoroughfare from the bridge.
  const a=-4.189,v=-.742;
  for(const k of [0,1,2,3]){
    const u=a+Math.cos(k*Math.PI/2)*1.083,z=v+Math.sin(k*Math.PI/2)*1.083;
    K.cyl(u,slab,z,.348,.401,limestone,stone);
    K.cyl(u,slab+.401,z,.477,.086,k%2?lagoon:jade,tile);
  }
  K.cyl(a,slab,v,.461,.697,foam,stone);
  K.cyl(a,slab+.697,v,1.384,.136,lagoon,tile);
  b(a,slab+.833,v,.921,.018,.921,chalk,tile);
  for(let i=0;i<8;i++)for(let j=i%2;j<8;j+=2)
    b(a+(j-3.5)*.103,slab+.851,v+(i-3.5)*.103,.101,.005,.101,jade,tile);
  for(const [u,z,r] of [[-3,2,1],[-2,-1,1],[-2,-3,0],[2,0,0],[1,3,0],[3,0,0]])
    K.cyl(a+(u+.5)*.103,slab+.856,v+(z+.5)*.103,.076,.023,r?orange:steel,metal);
  for(const x of [-7.773,-4.211]){
    b(x,3.134,v,1.425,.144,.326,steel,metal);
    lit(x,3.108,v,1.368,.028,.277);
  }
  K.point(-4.211,2.963,v,4.82,lamp,5.681);
  K.point(door,2.374,porch,4.275,[1,.842,.671],3.106);
  K.point(-2.907,2.866,5.965,4.519,[.916,.947,.812],4.67);
  K.point(.21,soffit-.53,-.294,5.097,[1,.842,.671],8.36);
}

function gallery({b,plant,lit},width,depth){
  const half=width/2-.16,edge=depth/2-.16;
  b(0,upper-.039,(4.73+edge)/2,half*2,.039,edge-4.73,limestone,tile);
  b(-.942,upper-.039,4.09,1.884,.039,1.28,limestone,tile);
  // Open balustrade between concrete nibs. At the end it turns back to the
  // corridor wall, leaving a view down the row of planted ledges.
  for(const k of [-1,1]){
    b(k*(half-.086),upper,(edge+4.73)/2,.163,1.021,edge-4.73,foam,tile);
    b(k*(half-.086),upper+1.021,(edge+4.73)/2,.181,.06,edge-4.73,jade,metal);
  }
  const widthBay=(2*half-.342)/10;
  for(let i=0;i<10;i++){
    const x=-half+.171+(i+.5)*widthBay;
    b(x,upper,edge-.137,widthBay,.464,.192,foam,tile);
    b(x,upper+.464,edge-.137,widthBay,.041,.208,chalk,stone);
    b(x,upper+1.012,edge-.137,widthBay,.067,.078,jade,metal);
    for(let j=0;j<24;j++)b(x+widthBay*((j+.5)/24-.5),upper+.505,edge-.137,.026,.507,.03,iron,metal);
    if(i%2){
      const p=x-widthBay*.5;
      b(p,upper,edge-.304,.254,H,.286,chalk,plaster);
      b(p,upper,edge-.304,.275,.674,.301,jade,tile);
      plant(p+.565,upper,edge-.596,.925,orange);
      plant(p+1.074,upper,edge-.486,.563,mist);
    }
    b(x,soffit-.122,6.029,1.216,.122,.158,mist,metal);
    lit(x,soffit-.143,6.029,1.158,.026,.14);
  }
  // Shared planting is concentrated near the short end and the lift.
  for(const [x,j,l] of [[-14.8,0,2.161],[-5,1,1.662],[6.31,0,1.898],[13.184,1,2.327],
    [-12.311,2,2.347],[-13.249,4,1.996],[7.608,3,1.614],[-4.141,5,1.773]]){
    const y=soffit+.23+j*3.24;
    b(x,y,edge-.548,l,.544,.524,j%2?lagoon:butter,tile);
    b(x,y+.544,edge-.548,l-.079,.06,.462,tea,stone);
    for(let i=0;i<3;i++)plant(x+(i-1)*l*.315,y+.604,edge-.548,.644+.127*((i+j)%3),jade);
  }
  // Return wall rising to the stair above, leaving daylight at each end.
  b(.074,slab,1.837,.096,soffit-slab,3.066,foam,plaster);
  b(.077,upper+.17,.289,.396,.529,.053,jade,metal);
  // Back of this marker faces the road. Lettering reads from the landing.
  number({b:(x,y,z,...args)=>b(.077-x,y,z,...args)},0,upper+.436,.257,'02',.944,lamp);
  // Keep the headroom beneath the next flight as the stair rises.
  for(let j=0;j<10;j++){
    const h=upper+j*.162;
    b(1.181,h,3.351-(j+.5)*.3151,2.103,soffit-h,.3151,lagoon,tile);
  }
  b(1.18,upper+.802,3.383,1.478,1.719,.068,iron,metal);
  number({b},1.18,upper+1.69,3.43,'02',2.985,foam);
  b(-4.537,upper,4.911,1.476,.104,.344,iron,stone);
  for(let j=0;j<3;j++)plant(-5.021+j*.481,upper+.105,4.962,[.819,.559,.729][j],j===2?orange:jade);
}

function envelope(K){
  const {b,lit}=K;
  b(0,-.039,0,8,.039,11,[.432,.242,.107],parquet);
  b(0,H-.014,0,8,.014,11,chalk,plaster);
  for(const k of [-1,1]){
    b(k*4.09,-.039,0,.18,H+.039,11.36,chalk,plaster);
    b(k*3.984,0,0,.032,.124,11,tea,wood);
    b(k*3.973,H-.099,0,.054,.085,11,foam,plaster);
  }
  // Solid panels fill only the complement of each opening. Keep all four
  // sills and the open front door legible from both sides of the wall.
  for(const [side,cuts] of [[1,[[-3.72,-1.97,.97,2.44,3],[-1.67,-.21,0,2.35,0],[1.84,3.68,1.16,2.53,3]]],
    [-1,[[-3.70,.34,.57,2.67,5],[1.09,3.682,.84,2.52,3]]]]){
    const wall=5.59*side;
    const panel=(a,c,y,t)=>{if(t>y)b((a+c)/2,y,wall,c-a,t-y,.18,chalk,plaster)};
    let last=-4;
    for(const [l,r,y,t,n] of cuts){
      const u=(l+r)/2,w=r-l;
      panel(last,l,-.039,H);panel(l,r,-.039,y);panel(l,r,t,H);
      last=r;
      if(!n)continue;
      b(u,y,wall,w,.062,.348,limestone,stone);
      b(u,t-.061,wall,w,.061,.116,iron,metal);
      for(let j=0;j<=n;j++)b(l+.026+j*(w-.052)/n,y+.062,wall,.052,t-y-.123,.093,iron,metal);
      const vent=side===1&&l>0;
      b(u,t-.369,wall,w,.039,.089,iron,metal);
      for(let j=0;j<n;j++){
        const X=l+w*(j+.5)/n;
        if(vent){
          for(let i=0;i<7;i++)b(X,y+.109+i*.132,wall,w/n-.045,.057,.152,foam,metal);
        }else{
          b(X,y+.635,wall,w/n-.043,.033,.084,steel,metal);
          b(X+w/n*.5-.06,y+.706,wall-side*.071,.031,.171,.068,bronze,brass);
        }
      }
      if(side<0){
        b(u,y-.081,-5.831,w+.242,.081,.439,foam,stone);
        b(u,t+.064,-5.885,w+.386,.114,.57,chalk,plaster);
        for(const k of [-1,1])b(u+k*(w/2+.058),y,-5.849,.112,t+.064-y,.411,foam,tile);
      }
    }
    panel(last,4,-.039,H);
  }
  b(-.94,-.013,5.59,1.44,.023,.182,steel,metal);
  for(const x of [-1.67,-.21])b(x,0,5.587,.089,2.368,.232,jade,metal);
  b(-.94,2.31,5.587,1.567,.089,.232,jade,metal);
  b(-1.743,.016,4.968,.079,2.267,1.224,tea,wood);
  for(let j=0;j<6;j++)b(-1.696,.119,4.472+.173*j,.025,2.052,.148,honey,wood);
  b(-1.649,.871,4.557,.081,.321,.056,iron,metal);
  b(-1.588,1.061,4.612,.075,.038,.212,bronze,brass);
  b(.246,1.352,5.723,.644,.366,.082,jade,metal);
  number(K,.246,1.535,5.773,'0203',.769,lamp);
  b(.214,.921,5.734,.176,.281,.112,iron,metal);
  lit(.214,1.086,5.793,.113,.04,.019,foam);
  b(-.957,.001,6.109,1.31,.013,.653,tea,stone);
  // Continuous tray outside sleeping room, pipe down the party wall.
  b(2.62,.178,-6.081,2.427,.112,.829,limestone,stone);
  b(3.631,.292,-5.826,.086,H-.292,.088,mist,metal);
  for(const x of [2.087,3.124]){
    for(const k of [-1,1])b(x+k*.321,.29,-6.033,.089,.088,.397,iron,metal);
    b(x,.378,-6.033,.929,.617,.355,foam,metal);
    b(x-.113,.421,-6.226,.522,.514,.037,iron,metal);
    for(let i=0;i<11;i++)b(x-.113,.444+i*.045,-6.252,.51,.019,.022,steel,metal);
  }
}

export function courtFlat(w,batches,start){
  const p=w.riverCourt;
  if(!p)return start;
  const c=frame(p.x,10,p.z,p.a),[X,Z]=c.at(unitX,unitZ);
  const f=frame(X,c.y+upper,Z,c.a);
  w.cameraRadius=roomEnvelope(c,22,14.9,soffit);
  const S={biome:'towers',type:'home',H,frontEdge:5.565,offset:-.94,accent:jade,flip:1,variant:1};
  const A=kit(c,334,{...S,H:-1}),K=kit(f,203,S);
  stair(A);foyer(A);gallery(A,p.width,p.depth);envelope(K);
  const {route,views}=cloudFlat(K);
  // Keep the ground lights centred below the flat. The kitchen must
  // still use its own lights at the laundry window above the lockers.
  (w.lampZones??=[]).push({x:X,y:c.y+1.13,z:Z,lights:new Float32Array(A.lamps)});
  Object.assign(f,{type:'home',title:'Riverside 334 · Flat 02–03',layout:'Gallery apartment',
    keys:['gallery334','fernroom','riverdesk'],looks:[],volume:{center:0,w:8,H,back:-5.5,d:11},
    lights:new Float32Array(K.lamps),route:[[-.94,6.43],...route],
    flights:[[door,3.45,-1,slab],[returnX,.36,1,slab+1.75]].map(([x,z,dir,h])=>
      ({x:x-unitX,z:z-unitZ,y:h-upper,dir,run:3.09,rise:1.75}))});
  register(f,'towers',f.title,S);
  const [x,z]=f.at(-.94,5.59);
  Object.assign(f.property,{district:'Riverside court',x,z,housing:['Riverside 334','Rent'],
    work:'Bring parcels up from the letterboxes and service the workstation overlooking the river.'});
  f.property.fixtures.length=0;
  // Service approaches and fixture centres are separate. In particular
  // the body can stop alongside a cabinet, never inside its footprint.
  const entry=f.route.slice(0,3),turn=[...entry,[-.841,3.425],[1.16,3.425],[2.421,3.425]];
  f.serviceRoutes={
    galley:[...turn,[2.426,2.487]],laundry:[...turn,[2.453,4.477]],
    vanity:[...entry,[-.934,.381],[.804,.381],[1.62,-.15]],
    linen:[...entry,[-.89,-.334],[-.973,-2.585],[1.72,-2.585]],
    equipment:[...entry,[-.976,0],[-.875,-2.675],[-2.865,-2.779]]
  };
  f.mark('threshold',-.94,5.59);
  f.mark('entry',door-unitX,porch-unitZ,slab-upper);
  f.mark('locker',3.08-unitX,4.71-unitZ,slab-upper+1.01);
  f.mark('workstation',-2.12,-4.84,.77);f.mark('linen',2.084,-4.16,.63);
  f.mark('galley',3.56,1.72,.94);f.mark('laundry',3.275,4.62,.62);
  f.mark('vanity',2.461,.486,.85);f.mark('equipment',-3.75,-3.65,1.44);
  delete f.mark;
  const add=(site,key,label,u,h,v,yaw,pitch,fov)=>{
    const [x,z]=site.at(u,v);
    const shot=w.shotsExtra[key]={x,y:site.y+h,z,yaw:yaw+site.a*180/Math.PI,pitch,fov,dist:0,mood:'day',indoor:true};
    w.walkSpots.push(shot);
    if(!f.keys.includes(key))f.looks.push({key,id:key,label});
  };
  add(f,'gallery334','Open door',-.94,1.65,6.43,0,6,77);
  for(const args of views)add(f,...args);
  add(c,'letterboxes','Mail deck',-4.775,1.064,6.803,-55,-7,77);
  add(c,'draughts','Sheltered games',-6.043,1.607,1.832,-35,11,72);
  add(c,'switchback','Half landing',.12,3.376,-.902,159,-5,77);
  add(c,'verandah','Common gallery',-.792,upper+1.479,5.714,88,5,75);
  add(c,'sill334','River windows',-10.436,upper+1.892,-10.074,-142,6,75);
  add(c,'rainwalk','Garden walk',1.012,1.568,-21.943,175,1,74);
  add(c,'rivercourt','From the garden',-15.852,6.739,-31.775,-159,-9,64);
  add(c,'dryingbays','Laundry ledges',-10.661,13.935,-17.314,-144,-2,57);
  add(c,'courtside','Block 334',-22.325,10.91,22.23,-41,-9,72);
  w.places.push([f.title,...f.at(-.94,6.43),'gallery334']);
  w.interiors.push(f);
  const track=[[door,porch+2.45,slab],[door,3.45,slab],[door,.36,slab+1.75],[door,-.607,slab+1.75],
    [returnX,-.607,slab+1.75],[returnX,.36,slab+1.75],[returnX,3.45,upper],[returnX,5.48,upper]]
    .map(([x,z,h])=>[...c.at(x,z),c.y+h]);
  for(const [x,z] of f.route)track.push([...f.at(x,z),f.y]);
  w.highStreet.push(['Entrance 334 to the river flat','porch','riverdesk',track]);
  for(const [part,o,r,y] of [[K,f,8.3,1.5],[A,c,24.2,12]]){
    for(const {mesh,near,rows} of part.groups.values()){
      w.draws.push({mesh,near,first:start/12,count:rows.length/12,x:o.x,y:o.y+y,z:o.z,r,tenant:true});
      batches.push(rows);start+=rows.length;
    }
  }
  return start;
}
