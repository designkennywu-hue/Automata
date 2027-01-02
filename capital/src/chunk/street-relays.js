// RF hardware has no charging surface. Register the centre of the antenna,
// independently of the floor markers used for charging and parcel delivery.
import {metal,stone,brass,glow,ink,steel,bronze,mist,paper,blue,green} from './room-kit.js';

const spec={
  city:['radio','sector'],towers:['radio','sector'],future:['radio','sector'],
  town:['police','yagi'],suburb:['repair','yagi'],oldtown:['wine','yagi'],
  coast:['supply','whip'],under:['noodles','whip'],square:['records','whip'],
  wall:['ops','sector'],monument:['bank','sector']
};
const base={wall:4.346,square:5.372,under:3.84,coast:3.84,monument:5.112};
const {sin,cos,PI}=Math;
export function relays(world,name,lots,put){
  const list=world.relays=[];
  if(!spec[name])return;
  const [target,type]=spec[name];
  const site=Math.max(0,lots.findIndex(f=>f.type===target));
  const f=lots[site];
  if(!f?.type)return;
  // On pitched roofs use stand-off brackets on the street-facing gable.
  // Taller commercial blocks take the array on the parapet, clear of signs.
  const wall=type==='yagi';
  const u=wall?-(f.host?.L??8.4)/2+.437:name==='monument'?-3.406:2.582;
  const v=wall?4.29:name==='wall'?1.73:1.514;
  const bottom=wall?f.y+2.834:f.host?f.host.y+f.host.h:f.y+base[name];
  if(!Number.isFinite(bottom))return;
  const marine=name==='coast'||name==='future';
  const paint=marine?mist:name==='wall'?[.157,.18,.145]:steel;
  const accent=marine?blue:wall?bronze:green;
  const h=type==='whip'?2.312:wall?2.419:name==='wall'?3.404:4.139;
  function part(mesh,x,y,z,w,H,d,c,m=metal,angle=0,solid=false,power){
    const [X,Z]=f.at(u+x,v+z);
    put(mesh,X,bottom+y,Z,f.a+angle,w,H,d,c,m,Math.max(w,d,H)>1?1100:309,solid,power);
  }
  const box=(...q)=>part('box',...q);
  const cyl=(x,y,z,d,H,c)=>part('cyl',x,y,z,d,H,d,c);
  const cx=wall?0:-.718,cz=wall?-.521:0;
  if(wall){
    for(const j of [0,.551]){
      box(0,j,-.69,.418,.231,.161,ink);
      box(0,j+.081,-.344,.073,.062,.799,steel);
      cyl(0,j+.039,0,.179,.144,accent);
    }
  }else{
    box(-.268,-.132,0,1.512,.321,.964,steel,stone,0,true);
    box(0,.186,0,.466,.083,.491,ink);
    for(const q of [-1,1])for(const r of [-1,1])cyl(.176*q,.268,.182*r,.048,.047,bronze);
  }
  const e=wall?.25:.186;
  box(cx,e,cz,.499,.572,.323,paint,metal,0,true);
  box(cx,e+.054,cz+.171,.421,.457,.054,ink);
  box(cx,e+.072,cz+.211,.394,.423,.052,paint);
  for(let i=0;i<5;i++)box(cx,e+.128+.043*i,cz+.238,.284,.021,.017,ink);
  box(cx+.103,e+.387,cz+.247,.117,.031,.026,[.13,.724,.512],glow,0,false,2.763);
  box(cx/2,e+.218,cz/2,.794,.06,.064,ink,metal,wall?PI/2:0);
  cyl(0,.045,0,.117,h,paint);
  cyl(-.076,.371,.018,.029,h-.746,ink);
  for(let i=0;i<4;i++)cyl(0,.315+i*(h-.751)/3,0,.168,.088,accent);
  if(type==='yagi'){
    const a=name==='town'?-.56:name==='oldtown'?.31:.72;
    box(0,h-.122,0,1.972,.052,.058,steel,metal,a);
    for(let i=0;i<8;i++){
      const x=-.86+.247*i;
      box(x*cos(a),h-.084,-x*sin(a),.035,.038,.434+.073*i,mist,metal,a);
    }
    box(0,h-.657,0,.471,.162,.169,accent);
  }else if(type==='sector'){
    for(let k=0;k<3;k++){
      const a=k*PI*2/3+.251;
      for(const j of [h-1.34,h-.469])box(.284*sin(a),j,.284*cos(a),.084,.093,.621,ink,metal,a);
      part('inPillow',.563*sin(a),h-1.61,.563*cos(a),.379,1.494,.213,marine?paper:mist,metal,a,true);
      box(.462*sin(a),h-1.56,.462*cos(a),.264,1.367,.079,paint,metal,a);
    }
    part('cyl',0,h+.04,0,.125,.118,.125,[1,.075,.028],glow,0,false,3.73);
  }else{
    cyl(0,h-.52,0,.169,.69,paper);
    for(const side of [-1,1]){
      box(.281*side,h-.82,0,.563,.072,.089,ink);
      cyl(.526*side,h-.991,0,.053,1.645,mist);
    }
    cyl(0,h+.127,0,.042,marine?1.47:.824,steel);
  }
  const [x,z]=f.at(u,v);
  list.push({id:name+'-'+site+'-relay',role:'relay',label:wall?'Street aerial':marine?'Radio beacon':'Signal relay',
    site,x,y:bottom+h-.17,z,yaw:f.a});
}
