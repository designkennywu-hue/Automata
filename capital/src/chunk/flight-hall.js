// Three repeated trusses, three separate frontages. Brick, shallow sheet
// canopy and factory skyline from photographs of the ex-Caproni workshops.
// https://fondoambiente.it/luoghi/volandia-parco-e-museo-del-volo
// This fictional building uses an 8.6 metre module with a 17.2 m clear span.
import {lay,MESH} from '../meshes.js';
import {quad,box} from './under-base.js';
import {bar,letters} from './channel-letters.js';
import {glazing} from './vale-glass.js';
import {metal,brass,bronze,wood,honey,stone,ink,steel,porcelain,shade} from './room-kit.js';
const fired=stone|64,clay=[.333,.089,.043],tile=[.241,.059,.026],sill=[.389,.334,.271],
  green=[.05,.123,.113],slate=[.109,.127,.123],black=[.037,.054,.054],bone=[.767,.697,.526],
  zinc=[.151,.196,.202],sun=[.924,.548,.123],dark=[.112,.091,.063],dir=[-1,1],bays=[-8.6,0,8.6];
const rise=(x)=>7.361-Math.abs(x)*.42;
function forms(){
  if(MESH.inMountRoof)return;
  const roof=[],ribs=[],truss=[],returnBay=[],panels=[];
  for(const s of dir){
    const panel=(F,u,v,a,b,z,t)=>{
      const pt=(x,y,d)=>[x*s,rise(x)+y,d];
      for(const [h,n] of [[a,-1],[b,1]])quad(F,[pt(u,h,z),pt(v,h,z),pt(v,h,t),pt(u,h,t)],[0,n,0]);
      for(const [x,n] of [[u,-s],[v,s]])quad(F,[pt(x,a,z),pt(x,b,z),pt(x,b,t),pt(x,a,t)],[n,0,0]);
      for(const [d,n] of [[z,-1],[t,1]])quad(F,[pt(u,a,d),pt(v,a,d),pt(v,b,d),pt(u,b,d)],[0,0,n]);
    };
    panel(roof,0,4.297,0,.134,-9.06,9.142);
    // Raised standing seams use a second range, disappearing at distance.
    for(let j=0;j<=28;j++){
      const z=-8.963+j*.64;
      panel(ribs,.057,4.26,.134,.193,z,z+.023);
    }
    for(const x of [1.214,2.514,3.767])panel(ribs,x,x+.086,-.095,0,-8.629,8.713);
    bar(truss,0,7.278,s*4.235,5.491,.122,-.063,.126);
    for(let j=0;j<4;j++){
      const a=j*1.051,b=a+1.051;
      const p=x=>rise(x)-.11;
      if(j||s===1)bar(truss,s*a,5.427,s*a,p(a),.061,-.051,.105);
      bar(truss,s*a,5.423,s*b,p(b),.051,-.031,.066);
    }
    // Two-sided opaque rear tympanum closes the entire triangle.
    for(const z of [-8.891,-8.624]){
      const tip=[0,7.404,z];
      quad(returnBay,[[0,5.441,z],[s*4.299,5.441,z],[s*4.299,5.635,z],tip],[0,0,z< -8.8?-1:1]);
    }
    for(let j=0;j<5;j++){
      const x=(.5+j)*.849;
      box(panels,s*x-.024,5.467,-.052,s*x+.024,rise(x)-.01,.052);
    }
  }
  box(truss,-4.241,5.326,-.087,4.242,5.478,.087);
  box(truss,-4.233,5.302,-.137,4.235,5.341,.134);
  box(panels,-.058,5.5,-.057,.058,7.375,.057);
  for(const [name,F] of Object.entries({Roof:roof,Seams:ribs,Truss:truss,Gable:returnBay,Clerestory:panels}))lay('inMount'+name,F);
  for(const name of ['OFFICINA','MUSEO','CARICO'])letters(name);
}
function cover(K,E,G){
  for(const x of bays){
    E.emit('inMountRoof',x,0,0,1,1,1,zinc,metal,0,.17,950);
    E.emit('inMountSeams',x,0,0,1,1,1,slate,metal,0,.258,244);
    E.emit('inMountGable',x,0,0,1,1,1,clay,fired,0,.542,480);
    E.emit('inMountClerestory',x,0,8.759,1,1,1,green,metal,0,.329,238);
    for(const s of dir){
      const a=s<0?-4.223:0,h=s<0?0:4.223;
      G.end(x+a,x+h,5.408,rise(a),rise(h),8.779,1);
    }
    E.b(x,7.459,.044,.264,.102,18.29,black,metal);
    for(const z of [-8.3,-4.54,-.78,2.98,6.74,8.625]){
      K.emit('inMountTruss',x,0,z,1,1,1,green,metal,0,.45,197);
    }
    for(const z of [-4.54,2.98,6.74]){
      // Suspend the light fittings from the truss bottom chord, clear of
      // the glider and its two sling beams in the exhibition bay.
      for(const s of dir){
        const u=x+s*2.446;
        K.b(u,4.902,z,.024,.414,.031,black,metal);
        K.b(u,4.782,z,1.484,.143,.299,green,metal);
        K.lit(u,4.754,z,1.391,.035,.231,[1,.877,.678],1.87);
      }
    }
  }
  for(const x of [-12.9,-4.3,4.3,12.9]){
    E.b(x,5.423,0,.179,.202,18.124,black,metal);
    E.b(x,5.51,0,.289,.085,18.143,slate,metal);
    E.cyl(x,.078,9.063,.115,5.488,slate,metal);
    for(const h of [.252,1.866,3.534,5.171])E.cyl(x,h,9.063,.155,.045,bronze,metal);
    if(Math.abs(x)>5)continue;
    for(const v of [-8.756,2.98,6.74,8.625]){
      K.b(x,.014,v,.247,5.398,.241,green,metal);
      K.b(x,.009,v,.417,.474,.399,slate,stone);
      for(const s of dir)K.b(x,.478,v+s*.122,.371,4.837,.043,green,metal);
      K.b(x,5.086,v,.564,.229,.393,black,metal);
    }
    // One long transfer beam carries the trusses above the open bench.
    K.b(x,5.083,-2.899,.187,.249,11.773,slate,metal);
    K.b(x,5.072,-2.899,.258,.04,11.774,green,metal);
  }
}
function front(E,G){
  const {b,emit}=E;
  for(const x of [-12.9,-4.3,4.3,12.9]){
    b(x,-.01,8.777,.737,5.47,.455,clay,fired,0,.546);
    b(x,.035,8.779,.811,.681,.513,slate,stone);
    b(x,.714,8.773,.825,.098,.561,sill,stone);
    b(x,5.047,8.819,.805,.182,.422,tile,fired);
  }
  for(const x of bays){
    const freight=x<0,wide=freight?1.924:1.285,h=freight?3.843:2.773;
    b(x,4.282,8.781,7.874,1.197,.362,clay,fired,0,.546);
    b(x,4.217,8.778,7.952,.117,.416,sill,stone);
    b(x,5.372,8.791,7.914,.129,.511,tile,fired);
    const window=(a,c,base)=>{
      const m=x+(a+c)/2,w=c-a;
      if(base<1){
        b(m,0,8.737,w,base,.321,clay,fired,0,.546);
        b(m,.008,8.779,w-.018,.329,.365,slate,stone);
        b(m,base-.068,8.761,w+.022,.111,.483,sill,stone);
      }
      G.end(x+a,x+c,base,4.24,4.24,8.726,1);
      const n=Math.max(1,Math.ceil(w/.823));
      for(let j=base<1?0:1;j<=(base<1?n:n-1);j++)b(x+a+j*w/n,base,8.723,.056,4.234-base,.114,green,metal);
      for(let y=4.161;y>base;y-=.811)b(m,y,8.712,w,.045,.151,black,metal);
    };
    if(x>0)window(-3.96,3.96,.745);
    else{
      window(-3.956,-wide,.873);window(wide,3.956,.873);
      window(-wide,wide,h);
      b(x,h-.07,8.804,wide*2+.2,.149,.244,green,metal);
      for(const s of dir){
        b(x+s*wide,0,8.808,.102,h,.263,black,metal);
        if(freight){
          b(x+s*(wide+.104),0,8.976,.108,3.864,.112,zinc,metal);
          for(let j=0;j<4;j++)b(x+s*(wide+.111),.11+j*.275,9.047,.118,.125,.04,sun,metal);
        }else{
          const u=x+s*(wide+.076);
          G.side(u,7.491,8.685,.369,2.622,s);
          b(u,.008,8.079,.094,.39,1.241,green,metal);
          for(const v of [7.49,8.67])b(u,.39,v,.102,2.292,.079,green,metal);
          b(u,2.593,8.077,.126,.103,1.22,green,metal);
          b(u-s*.084,.826,7.66,.034,.643,.045,bronze,brass);
        }
      }
      if(freight){
        b(x,3.892,8.442,4.221,.305,.456,slate,metal);
        for(let j=0;j<5;j++)b(x,3.756+j*.094,8.927,3.777,.083,.084,zinc,metal);
      }
    }
    const name=freight?'CARICO':x?'MUSEO':'OFFICINA',w=freight?3.132:x?2.31:4.666;
    b(x,4.428,8.997,w+.497,.789,.128,green,metal);
    for(const h of [4.471,5.146])b(x,h,9.071,w+.423,.018,.025,bronze,brass);
    emit('vale'+name,x,4.576,9.064,w,.454,.062,bone,metal,0,.49,280);
  }
  // Shallow metal marquee supported by overhung brackets.
  b(0,3.363,9.959,7.685,.128,2.254,zinc,metal);
  b(0,3.268,11.084,7.787,.227,.105,green,metal);
  b(0,3.337,11.151,7.74,.048,.044,bronze,brass);
  for(let j=-6;j<=6;j++)b(j*.614,3.479,9.997,.046,.049,2.158,green,metal);
  for(const s of dir){
    b(s*3.698,.018,10.739,.116,3.348,.114,green,metal);
    b(s*3.697,.007,10.74,.222,.366,.231,slate,stone);
    b(s*3.698,3.238,9.98,.167,.123,2.112,green,metal);
    E.lit(s*1.627,3.298,10.039,1.724,.073,.138,[1,.83,.618],1.633);
  }
}
function shell(K,E,G){
  const {b}=K;
  b(0,-.126,0,26.145,.126,17.951,slate,stone);
  b(0,.001,-8.756,26.141,5.499,.312,sill,stone);
  for(const s of dir){
    const x=s*12.9;
    b(x,-.034,0,.329,2.826,17.246,clay,fired);
    b(x,4.535,0,.329,1.093,17.25,clay,fired);
    b(s*12.709,2.706,0,.106,.138,17.206,sill,stone);
    for(let j=0;j<=5;j++){
      const v=-8.615+j*3.446;
      E.b(x,0,v,.413,5.579,.301,tile,fired);
      if(j===5)break;
      G.side(x,v+.122,v+3.322,2.771,4.572,s);
      for(let k=0;k<4;k++)b(x,2.794,v+.402+k*.862,.099,1.761,.061,green,metal);
      b(x,3.924,v+1.734,.113,.054,3.32,green,metal);
    }
  }
  for(const x of bays)for(let j=-2;j<=2;j++){
    const v=.063+j*3.481;
    b(x,.0006,v,8.586,.003,3.467,shade([.244,.224,.187],.91+.13*K.roll()),stone);
  }
  for(const x of [-10.112,-7.088]){
    b(x,.004,2.192,.083,.008,13.56,steel,metal);
    for(let j=0;j<14;j++)b(x,.0119,-4.302+j*.96,.053,.003,.112,black,metal);
  }
  for(const s of dir)for(let j=0;j<9;j++)
    b(-8.6+1.713*s,.004,.457+j*.981,.087,.003,.644,sun,metal);
  b(0,.004,7.364,2.239,.012,1.325,ink,metal);
  for(let j=0;j<15;j++)b(0,.016,6.741+j*.088,2.11,.004,.019,steel,metal);
}
export function flightHall(w,K,E,f){
  forms();
  const previous=w.atrialGlass;delete w.atrialGlass;
  const G=glazing(w,f);
  shell(K,E,G);cover(K,E,G);front(E,G);
  G.finish(0);
  if(previous){(w.shopPanes??=[]).push(w.atrialGlass);w.atrialGlass=previous;}
}
