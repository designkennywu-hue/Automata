import {frontage} from './frontage.js';

// Keep local errands near junctions. The atlas is per build, never global.
export function services(){
  const sites=[];
  return (f,L,D,arcade,depth)=>{
    if(!f.street||depth<3.9)return;
    const {end,main}=f.street, [x,z]=f.at(0,-D/2);
    const market=f.district==='market';
    const far=(kind,d)=>sites.every(s=>s.kind!==kind||Math.hypot(s.x-x,s.z-z)>d);
    let kind;
    if(end&&L>=6.05&&L<=10.55&&depth>=4.22&&far('freshway',215))kind='freshway';
    else if((main||market||end)&&L>6.5&&far('diner',market?90:175))kind='diner';
    else if(main&&arcade&&L>9&&far('bakery',255))kind='bakery';
    if(kind)sites.push({kind,x,z});
    return kind;
  };
}

// The lane is on local -Z. Keep steps and eaves within the front metre.
export function doorstep(f,y,L,D,n){
  const {box,pick,roll}=frontage(f);
  const z=1-D/2, hand=roll()<.5?1:-1;
  const wood=pick([[.19,.095,.048],[.065,.09,.104],[.26,.18,.12]]);
  const glass=[.059,.105,.127], stone=[.36,.34,.32];
  const door=hand*(L/2-1.16),w=L-2.36;
  box(door,y,z-.055,1.08,2.28,.12,'plain',wood,160);
  box(door,y+.89,z-.13,.67,1.11,.045,'plain',glass,120);
  box(door,y,z-.46,1.39,.095,.91,'stone',stone,140);
  box(door,y+2.35,z-.47,1.6,.13,.94,'plain',wood,220);
  box(-hand*.78,y+.72,z-.07,w*.8,1.39,.16,'ribbon',glass,220);
  if(L>6){
    box(-hand*.78,y,z-.58,w*.74,.41,.6,'stone',stone,135);
    box(-hand*.78,y+.41,z-.58,w*.68,.3,.49,'plain',[.076,.14,.047],130);
  }
  for(let j=1;j<Math.min(n,3);j++){
    box(0,y+2.9*j+.74,z-.08,L*.72,1.53,.19,'ribbon',glass,240);
    box(0,y+2.9*j+2.34,z-.25,L*.78,.09,.51,'plain',wood,200);
  }
}
