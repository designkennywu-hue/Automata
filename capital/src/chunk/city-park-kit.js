// Small repeatable street details. The plants use the existing canopy LODs.
// Explicit instance seeds keep furniture edits independent of block generation.
import {lay,MESH} from '../meshes.js';
const {sin,cos,PI,max,min}=Math;
const ink=[.029,.043,.047], basalt=[.105,.115,.109],cream=[.44,.409,.334],
      bronze=[.26,.152,.062], russet=[.41,.059,.026],jade=[.028,.109,.082];
export const parkMaterials={
  parkStone:['paving',[.367,.351,.305]], parkSlate:['stone',[.129,.149,.15]],
  parkBrick:['paving',[.287,.125,.074]], parkSand:['stone',[.326,.246,.148]],
  parkTrack:['plain',[.398,.105,.06]], parkTeal:['plain',[.041,.194,.187]],
  parkIvory:['stone',[.674,.629,.502]], parkBed:['stone',[.067,.039,.024]]
};
function shade(c,f){return c.map(a=>a*f);}
function lantern(){
  if(MESH.parkFlare)return;
  // Twelve-sided flared shade, rolled rim and a small downward-facing diffuser.
  const F=[];
  for(let j=0;j<12;j++){
    const a=j*PI/6,b=(j+1)*PI/6;
    const ring=(t,r,h)=>[sin(t)*r,h,cos(t)*r];
    const n=t=>[.59*sin(t),-.807,.59*cos(t)];
    const A=ring(a,.5,.79),B=ring(b,.5,.79),C=ring(b,.5,1),D=ring(a,.5,1),O=[0,1,0];
    F.push({P:[ring(a,.104,0),ring(b,.104,0),B,A],N:[n(a),n(b),n(b),n(a)]},
      {P:[A,B,C,D],N:[n(a),n(b),n(b),n(a)].map(v=>[v[0],0,v[2]])},
      {P:[D,C,O,O],N:Array(4).fill([0,1,0])});
  }
  lay('parkFlare',F);
}
export function parkFrame(put,x,y,z,a){
    const c=cos(a),s=sin(a);
    return (u,v,t,w,h,d,m,col,near=165,mesh='box',seed=.437,turn=0)=>
      put(mesh,x+c*u+s*t,y+v,z+c*t-s*u,w,h,d,m,col,{rot:a+turn,seed,near:near<=74?74:near<=145?145:near<=245?245:near<=420?420:620});
  }
export function parkKit(put,site){
  lantern();
  MESH.parkBush??=MESH['leaf~'];
  const data=site.furniture={seats:[],lights:[],signs:[],beds:[],trees:[]};
  const frame=(...p)=>parkFrame(put,...p);
  function bench(x,y,z,a,length=2.2){
    const f=frame(x,y,z,a);
    data.seats.push([x,z,a,length]);
    for(const side of [-1,1]){
      const u=side*(length*.5-.29);
      f(u,-.037,0,.18,.405,.49,'stone',basalt);
      f(u,.31,-.244,.056,.505,.054,'metal',ink,95);
      f(u,.451,.008,.04,.185,.04,'metal',ink,66);
      f(u,.613,-.003,.055,.045,.451,'metal',ink,66);
    }
    f(0,.341,0,length-.072,.083,.552,'metal',ink);
    for(let i=0;i<5;i++)f(0,.414,(i-2)*.114,length,.058,.101,'wood',shade([.285,.128,.048],.93+.095*sin(i*7.6+x)),142);
    for(let i=0;i<2;i++)f(0,.553+i*.145,-.205,length,.119,.057,'wood',[.247,.109,.044],135);
  }
  function lamp(x,y,z,a=0){
    const f=frame(x,y,z,a);
    data.lights.push([x,z]);
    f(0,-.045,0,.31,.235,.31,'stone',basalt,180,'cyl');
    f(0,.165,0,.108,3.23,.108,'metal',ink,270,'cyl');
    f(0,.635,0,.136,.043,.136,'metal',bronze,60,'cyl');
    f(0,3.33,0,.69,.198,.69,'glow',[1,.763,.448],225,'parkFlare',.85);
    f(0,3.476,0,.78,.18,.78,'metal',ink,245,'parkFlare');
  }
  function tree(x,y,z,h=8,w=h*.7){
    const seed=Math.abs(sin(x*.5673-z*.967)*5827.331)%1;
    data.trees.push([x,z,h,w]);
    put('leaf',x,y-.025,z,w,h,w,'leaf',shade([.051+seed*.03,.127,.042],.83+.35*seed),{rot:seed*2*PI,seed,near:1550});
  }
  function bed(x,y,z,a,length,width=1.6){
    data.beds.push([x,z,a,length,width]);
    const f=frame(x,y,z,a);
    f(0,-.065,0,length-.086,.387,width-.086,'stone',[.247,.245,.224],240);
    f(0,.285,0,length,.099,width,'stone',cream,227);
    f(0,.38,0,length-.32,.015,width-.32,'plain',[.071,.042,.026],105);
    const n=max(1,Math.ceil(length/.97)), rows=max(1,Math.round((width-.3)/1.15));
    for(let i=0;i<n;i++)for(let j=0;j<rows;j++){
      const k=sin(i*4.15+j*3.17+z),u=(i+.5-n*.5)*(length-.22)/n,v=(j+.5-rows*.5)*(width-.25)/rows;
      const w=min(1.22,width*.84,length);
      f(u,.317,v,w,.445+.114*k,w,'leaf',shade(i%4?[.033,.099,.039]:[.086,.145,.034],.98+k*.21),146,'parkBush',.57+.31*k,k*2.4);
    }
  }
  function sign(x,y,z,a){
    const f=frame(x,y,z,a);
    data.signs.push([x,z,a]);
    f(0,-.067,0,1.01,.192,.373,'stone',basalt);
    f(0,.10,0,.858,2.17,.135,'metal',ink,180);
    f(-.414,.1,0,.053,2.307,.18,'metal',russet,164);
    f(.009,.57,.078,.699,1.317,.03,'plain',cream,102);
    f(.009,1.953,.085,.76,.19,.044,'shopSign',jade,123,'box',59);
    // Simplified park diagram. The path, island and today's position stand
    // proud of the enamel panel, legible when passing a trail entrance.
    f(.009,.734,.105,.598,.859,.018,'plain',[.124,.229,.104],71);
    f(-.045,1.073,.124,.367,.251,.023,'plain',[.051,.20,.217],65,'box',.5,-.22);
    f(.18,.758,.13,.035,.764,.014,'plain',cream,65);
    f(.012,.876,.133,.508,.038,.012,'plain',cream,65);
    f(.139,.862,.147,.076,.074,.012,'plain',russet,65);
    for(let i=0;i<3;i++)f(-.043+i*.022,1.65+i*.065,.114,.516+i*.051,.022,.01,'plain',ink,46);
  }
  return {bench,lamp,tree,bed,sign,frame};
}
