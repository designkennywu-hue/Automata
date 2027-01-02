// All fittings share the frontage frame. z=0 is the drip line, positive
// z leads indoors. Leave the middle door and the through path clear.
const steel=[.083,.095,.099], bone=[.61,.55,.44], teak=[.29,.116,.055];
const amber=[1,.54,.19], milk=[.95,.84,.62], jade=[.065,.31,.24];
const garden=[.09,.245,.096], marble=[.37,.33,.292], foil=[.26,.29,.28];

export function occupy(form,Y,frame,bays){
  const {kind,base,seed,entry,recess,trade:commercial,office,tiers,age}=form;
  const w=entry.l, step=(w-.24)/bays;
  const box=(x,y,z,W,H,D,mat,c,k)=>frame('box',x,Y+y,z,W,H,D,mat,c,{detail:true,seed:k});
  const bar=(x,y,z,W,H,D,c=steel)=>box(x,y,z,W,H,D,'plain',c);
  const lamp=(x,y,z,W,H,D,c=amber,strength=1.45)=>box(x,y,z,W,H,D,'glow',c,strength);
  const pot=(x,y,z,size)=>{
    box(x,y,z,size,.34,size,'brick',teak);
    frame('leaf',x,Y+y+.34,z,size*1.4,.43+.86*size,size*1.46,'leaf',garden,{detail:true});
  };
  // Split a display into a recessed pane, lintel, low sill and uprights.
  function lightbox(x,y,z,W,H,shine){
    bar(x,y,z,W,H,.08);
    if(shine)lamp(x,y+.08,z-.052,W-.13,H-.16,.025,shine,.48+(seed%5)*.19);
    else box(x,y+.08,z-.052,W-.13,H-.16,.025,'plain',[.086,.127,.14]);
    for(const end of [-1,1]){
      bar(x+end*(W-.075)/2,y,z-.16,.085,H,.24,foil);
      bar(x,y+(end>0?H-.085:0),z-.16,W,.085,.24,foil);
    }
    bar(x+.14*W,y,z-.125,.043,H,.16);
  }
  // Pull the ends of a straight paving run back at splayed corners.
  // Below zero the setbacks can narrow faster than the arcade above.
  const apron=(w-.46)-1.08*form.splay;
  if(w>3.15&&apron>1.4){
    box(0,.008,.08,apron,.034,.38,'paving',marble);
    box(0,.012,-.174,apron,.028,.114,'ribs',steel);
    if(commercial||office){
      const line=apron;
      box(0,.025,-.395,line,.028,.26,'paving',[.66,.40,.067]);
      for(let i=-1;i<=1;i++)bar(0,.053,-.395+i*.076,line,.01,.027,bone);
    }
  }
  // Downpipe, supply conduit, junction cabinet and a return under the soffit.
  if(w>3.4){
    const edge=(w-.44)*.5;
    for(const dx of [0,.112])bar(edge-dx,0,-.023,.072,base+.73,.085,dx?steel:foil);
    bar(edge-.16,1.1,-.106,.36,.51,.18,marble);
    bar(0,base-.27,.09,w-.3,.067,.08);
  }
  for(let j=0;j<bays;j++){
    const trade=commercial||(form.liveWork&&j===seed%bays);
    const key=seed+j,c=(j+.5-bays*.5)*step,side=key%2?1:-1;
    const door=Math.min(1.2,step*.45),span=(step-.44-door)/2;
    if(step<2.15)continue;
    const z=recess-.215;
    const doorWood=[teak,steel,jade,[.26,.23,.2],[.12,.19,.25]][key%5];
    bar(c,.01,z,door+.08,2.67,.11,steel);
    box(c,.13,z-.064,door-.11,2.35,.025,'plain',trade||office?[.088,.163,.188]:doorWood);
    bar(c+door*.31,.92,z-.124,.047,.51,.102,bone);
    lamp(c,2.56,z-.126,door-.08,.085,.104,key%2?milk:amber);
    if(span>.53){
      for(const s of [-1,1]){
        const x=c+s*(span+door+.04)*.5;
        if(trade||office||key%4===s+1){
          lightbox(x,.43,recess-.07,span,2.22,office?milk:key%4?amber:milk);
          for(let h=0;h<2;h++)bar(x,.82+h*.62,recess-.22,span,.077,.27,teak);
        }else{
          // One shuttered service bay next to a private stair entry.
          box(x,.05,recess-.112,span,2.53,.18,'ribs',age?foil:marble);
          for(let n=1;n<7;n++)bar(x,.04+n*.36,recess-.22,span,.026,.05);
        }
      }
    }
    if(trade&&span>.69){
      if(key%3!==0&&step>2.6){
        const lx=c+side*(step*.5-.42);
        bar(lx,base-1.49,.24,.044,.39,.044);
        frame('cyl',lx,Y+base-1.88,.24,.32,.4,.32,'glow',key%2?[1,.125,.04]:milk,{seed:1.86,detail:true});
        bar(lx,base-1.93,.24,.21,.05,.21);
      }
      const x=c+side*(span+door+.04)*.5,shop=key%6;
      // A kiosk can only occupy one side of the door. Its trading
      // equipment and operator have a separate depth allowance.
      if(recess>=1.4&&key%3!==1){
        frame('person',x,Y+.045,1.077,.52,1.62+.047*(seed%4),.41,'person',
          key%2?jade:teak,{detail:true,seed:1.17+key%7});
      }
      if(shop===2){
        box(x,.05,.46,span*.81,1.45,.43,'ribs',jade);
        for(const i of [-1,1])frame('ring',x+i*span*.223,Y+1.64,.59,span*.39,span*.39,.085,'plain',steel,{detail:true});
        for(let h=0;h<3;h++)bar(x,.37+h*.4,.226,span*.7,.067,.07,bone);
      }else if(shop===3){
        box(x,.05,.48,span*.87,.61,.71,'brick',teak);
        for(let k=0;k<3;k++){
          const y=.66+k*.36;
          bar(x,y,.54,span*.92,.063,.62,bone);
          for(let i=-1;i<=1;i++)frame('dome',x+i*span*.264,Y+y+.063,.39,span*.202,.144,.29,
            'plain',[.68,.34,.103],{detail:true});
        }
        bar(x,1.77,.51,span*.94,.16,.73,teak);
        for(const s of [-1,1])bar(x+s*span*.41,.66,.76,.044,1.11,.058);
      }else if(shop===4){
        for(let shelf=0;shelf<2;shelf++){
          const y=.055+shelf*.52;
          bar(x,y,.52,span*.95,.34,.57,teak);
          for(let bin=0;bin<3;bin++)box(x+(bin-1)*span*.28,y+.34,.51,span*.24,.18,.48,'leaf',
            [garden,[.74,.28,.053],[.48,.088,.053]][(shelf+bin+seed)%3]);
        }
      }else if(shop===5){
        box(x,.05,.47,span*.94,1.93,.57,'ribs',jade);
        for(let k=0;k<3;k++){
          const y=.39+k*.44;
          bar(x,y,.15,span*.85,.055,.22,bone);
          for(let i=-1;i<=1;i++)bar(x+i*span*.24,y+.06,.16,span*.19,.31,.16,[marble,teak,steel][(i+1+k)%3]);
        }
        lamp(x,1.83,.15,span*.91,.12,.099,milk);
      }else{
        box(x,.035,.56,span*.88,.95,.59,'ribs',teak);
        bar(x,.98,.54,span,.08,.68,bone);
        for(const s of [-1,1])bar(x+s*span*.32,1.06,.45,.048,1.37,.05);
        box(x,2.43,.49,span,.14,.74,'ribs',key%2?jade:teak);
        lamp(x,2.34,.49,span*.8,.085,.12);
        if(shop===0){
          frame('cyl',x,Y+1.06,.38,.43,.28,.43,'plain',foil,{detail:true});
          box(x,2.02,.49,span*.78,.21,.48,'ribs',steel);
          bar(x,2.23,.52,.24,base-2.23,.26,foil);
        }else{
          for(let i=-1;i<=1;i++)frame('cyl',x+i*.156,Y+1.06,.35,.116,.19,.116,'plain',bone,{detail:true});
        }
      }
      lamp(c,base-1.27,.63,step*.75,.082,.14,milk);
    }else if(span>.6 && !office){
      const x=c+side*(span+door+.03)*.5;
      if(key%3===0)pot(x,.046,.015,Math.min(.43,span*.74));
      if(key%3===1){
        bar(x,.88,.038,span*.78,.62,.29,foil);
        for(let k=0;k<3;k++)bar(x,.97+k*.19,-.116,span*.62,.047,.05);
      }
      if(key%3===2){
        bar(x,.045,.043,span*.87,.45,.32,teak);
        bar(x,.495,.05,span*.91,.07,.37,bone);
      }
    }
  }
  const living=tiers[1];
  if(living.balcony){
    const count=Math.min(5,Math.round(living.h/form.pitch));
    for(let j=0;j<count;j++){
      const y=base+j*form.pitch;
      if(Math.abs(y-(form.landing?.h??-8))<.2)continue;
      const span=(w-.55)*(age===1?.96:.68), x=(seed%2?1:-1)*(w-.55-span)*.5;
      const n=Math.max(1,Math.floor(span/2.45)), side=(seed+j)%2?1:-1;
      for(let q=0;q<n;q++){
        const u=x+(q+.5-n*.5)*span/n;
        lightbox(u,y+.38,1.012,span/n*.79,2.04,(seed+q+3*j)%5<3?((j+seed)%3?amber:milk):null);
      }
      bar(x,y+1.09,.08,span,.053,.079);
      if((seed+j)%3===1)pot(x-side*(span*.5-.48),y+.2,.44,.46);
      if(j%2===seed%2){
        const px=x+side*(span*.5-.55);
        box(px,y+2.24,.737,.83,.59,.49,'ribs',bone);
        box(px,y+2.31,.474,.58,.43,.04,'ribs',steel);
        bar(px+.19,y+2.45,.72,.54,.05,.08);
      }
      if((seed+j)%3===2){
        const length=span*.53;
        bar(x,y+2.45,.21,length,.035,.04);
        for(let garment=0;garment<3;garment++){
          const h=.73+.13*((seed+garment)%3);
          bar(x+(garment-1)*length*.27,y+2.45-h,.21,Math.min(.53,length*.24),h,.05,[bone,jade,teak][(garment+seed)%3]);
        }
      }
      if((seed+j)%4===2)box(x,y+2.81,.57,span-.08,.13,1.01,'ribs',jade);
    }
  }
}
