import {artwork} from './room-art.js';
// Linear reflectances. The near shader uses the low four bits for measured finishes.
export const wood=8192, parquet=8193, tile=8194, linen=8195, brass=8196,
  stone=8197, metal=8201, china=8203, glow=7, sign=71;
// Use static base IDs with both finish flags. Low IDs 6 and 8 trigger
// vertex animation and disable tight room culling before finish shading.
export const plaster=metal|192, jacket=linen|192;
export const ink=[.032,.037,.042], bronze=[.48,.28,.11], paper=[.81,.74,.59],
  porcelain=[.77,.78,.71], rust=[.48,.108,.053], blue=[.045,.12,.16],
  green=[.044,.14,.092], steel=[.22,.245,.24], walnut=[.178,.075,.029],
  honey=[.42,.21,.085], mist=[.46,.51,.49], lamp=[1,.63,.325];
export const shade=(c,k)=>c.map(v=>v*k);

export function kit(site,index,style) {
  const groups=new Map(), lamps=[];
  let key=(Math.floor(site.x*91)^Math.floor(site.z*103)^index)>>>0;
  const roll=()=>((key=(Math.imul(key,1664525)+1013904223)>>>0)/4294967296);
  const pick=a=>a[Math.floor(roll()*a.length)];
  // Structure, furnishings, then objects small enough to fit in a hand.
  // Cull the latter two groups independently at street/courtyard ranges.
  function emit(mesh,u,y,v,w,h,d,c,m=wood,turn=0,seed=roll(),range) {
    const [x,z]=site.at(u,v);
    const near=range??(Math.max(w,h,d)<.42?62:Math.max(w,h,d)<2.9?148:640);
    const id=mesh+'@'+near;
    if(!groups.has(id))groups.set(id,{mesh,near,rows:[]});
    // Finish bit 8192 also occurs on outdoor timber and brass. Reserve bit
    // 16384 for enclosed rooms served by the four local lights.
    const indoor=(m&8192)&&v<(style.frontEdge??3.57)&&y<=style.H?16384:0;
    groups.get(id).rows.push(x,site.y+y,z,site.a+turn,w,h,d,m+indoor+(mesh==='box'?0:16),...c,seed);
  }
  const b=(...a)=>emit('box',...a), cyl=(x,y,z,r,h,c,m=metal)=>emit('cyl',x,y,z,r,h,r,c,m);
  const lit=(x,y,z,w,h,d,c=lamp,power=3)=>b(x,y,z,w,h,d,c,glow,0,power,190);
  function point(u,y,v,r,c,p) {
    const [x,z]=site.at(u,v);
    lamps.push(x,site.y+y,z,r,...shade(c,p),.48,0,-1,0,-.46);
  }
  function plaque(x,y,z,w,id,c) {
    b(x,y,z,w,w/4,.045,c,sign,0,id+32,190);
  }
  function mug(x,y,z,c=porcelain) {
    emit('inCup',x,y,z,.105,.108,.105,c,china);
    cyl(x,y+.087,z,.092,.005,walnut,china);
    b(x+.062,y+.037,z,.037,.044,.022,c,china);
  }
  function bottle(x,y,z,c=pick([green,blue,rust,walnut]),s=.92) {
    cyl(x,y,z,.095*s,.225*s,c,china);
    cyl(x,y+.217*s,z,.058*s,.048*s,c,china);
    cyl(x,y+.26*s,z,.035*s,.085*s,c,china);
    cyl(x,y+.324*s,z,.042*s,.033*s,bronze,brass);
    cyl(x,y+.056*s,z,.099*s,.102*s,pick([paper,mist,honey,ink]),linen);
  }
  function books(x,y,z,n,cases=false) {
    for(let j=0;j<n;j++){
      const w=.05+roll()*.057,h=.19+roll()*.152;
      const c=pick([ink,blue,rust,paper,honey,green,style.accent]);
      if(cases){
        b(x+.09*j,y,z,.079,.304,.28,c,linen);
        b(x+.09*j,y+.18,z+.141,.05,.09,.009,paper,linen);
      } else {
        b(x+w/2,y,z,w,h,.2,c,linen);
        b(x+w/2,y+h*.76,z+.101,w*.73,.014,.008,bronze,brass);
        x+=w+.005;
      }
    }
  }
  function plant(x,y,z,s=1,c=style.accent) {
    emit('inPot',x,y,z,.45*s,.43*s,.45*s,c,china);
    cyl(x,y+.42*s,z,.38*s,.02*s,ink,stone);
    for(let j=0;j<3;j++){
      const k=s*(.55+roll()*.55),u=x+(roll()-.5)*s*.23,v=z+(roll()-.5)*s*.23;
      cyl(u,y+.42*s,v,.021*s,k,green);
      // Tangential sprays of overlapping leaves on three separate stems.
      for(let i=0;i<7;i++){
        const a=j+i*2.4,l=k*(.72-.05*i),t=y+.42*s+k*(.5+i*.085);
        const leaf=shade([.087,.225,.069],.48+.9*roll());
        emit(j===0?'inFrond':'inBlade',u+Math.sin(a)*l*.47,t-.08*l,v+Math.cos(a)*l*.47,
          .29*l,.43*l,.94*l,leaf,15+8192,a,roll(),110);
      }
    }
  }
  function pendant(x,y,z,ceiling,form) {
    const drop=ceiling-y;
    cyl(x,y+.15,z,.025,drop-.15,ink);
    cyl(x,ceiling-.09,z,.21,.09,ink);
    if(form===0) {
      emit('inShade',x,y,z,.52,.31,.52,style.accent,metal);
      cyl(x,y-.04,z,.51,.06,bronze,brass);
      emit('cyl',x,y-.054,z,.46,.025,.46,lamp,glow,0,4);
    } else {
      const d=form===1?.33:.18;
      emit('cyl',x,y,z,d,.46,d,form===1?lamp:[.72,.88,1],glow,0,3.5);
      for(const h of [0,.44])cyl(x,y+h,z,d+.02,.034,bronze,brass);
      for(let j=0;j<6;j++){
        const a=j*Math.PI/3;
        cyl(x+Math.sin(a)*d*.51,y,z+Math.cos(a)*d*.51,.017,.45,ink);
      }
    }
  }
  function counter(x,z,w,d,h,c=style.accent,top=paper) {
    b(x,0,z,w-.12,.13,d-.12,ink,metal);
    b(x,.125,z,w,h-.18,d,c,wood);
    b(x,h-.075,z,w+.1,.075,d+.095,top,stone);
    b(x,h-.125,z,w+.04,.037,d+.035,bronze,brass);
    for(let i=0,n=Math.ceil(w/.61);i<n;i++){
      const u=x+w*((i+.5)/n-.5);
      b(u,.18,z+d/2+.014,w/n-.035,h-.37,.036,shade(c,1.18),wood);
      b(u,h-.27,z+d/2+.04,.155,.028,.038,bronze,brass);
    }
  }
  function stool(x,z,h=.68,r=.42) {
    cyl(x,0,z,r*.89,.048,ink);
    cyl(x,.04,z,.075,h-.08,bronze,brass);
    cyl(x,.21,z,r*.59,.024,bronze,brass);
    emit('inStool',x,h-.08,z,r,.083,r,style.accent,linen);
  }
  function bench(x,z,w,back=-1,c=style.accent) {
    b(x,.075,z,w,.25,.69,walnut);
    b(x,.26,z+back*.35,w,.68,.17,c,linen);
    const n=Math.round(w/.69);
    for(let i=0;i<n;i++){
      const u=x-w/2+(i+.5)*w/n;
      emit('inSeat',u,.325,z,w/n-.02,.13,.7,shade(c,1.2),linen);
      emit('inSeat',u,.465,z+.24*back,w/n-.025,.411,.119,c,linen);
    }
    for(const q of [-1,1]) {
      b(x+q*(w/2-.065),.04,z,.09,.57,.712,walnut);
      b(x+q*(w/2-.065),.61,z,.14,.048,.74,honey);
    }
  }
  function table(x,z,h=.73,w=.85) {
    cyl(x,0,z,.48,.065,ink);
    cyl(x,.06,z,.09,h-.09,bronze,brass);
    cyl(x,h-.07,z,w,.07,honey,wood);
    mug(x+.08,h,z+.15); mug(x-.15,h,z-.1,style.accent);
  }
  function print(x,y,z,w,h,c,angle=0,slot) {
    artwork(emit,style,{wood,linen,brass,china,stone},x,y,z,w,h,c,angle,slot,roll());
  }
  function screen(x,y,z,w=.74) {
    b(x,y,z,w*.42,.03,.25,ink,metal);
    b(x,y,z,.07,.33,.065,steel,metal);
    b(x,y+.17,z,w,.6*w,.06,ink,metal);
    lit(x,y+.205,z+.037,w-.062,.6*w-.07,.01,[.018,.13,.21],1.9);
    for(let j=0;j<5;j++)lit(x-w*.17,y+.235+j*w*.069,z+.045,w*(.16+.22*roll()),.011,.006,[.54,1,.91],1.7);
    b(x,y,z+.24,.41,.019,.149,steel,metal);
  }
  return { b,emit,cyl,lit,point,plaque,plant,bottle,books,pendant,counter,mug,stool,bench,table,print,screen,roll,pick,groups,lamps };
}
