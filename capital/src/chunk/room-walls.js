// On the side walls z runs along the face. Keep controls, taps and textile
// rails in reach and clear of the centre aisle and the cupboard doors.
import {wood,brass,metal,tile,linen,china,ink,bronze,porcelain,paper,honey,
  walnut,rust,steel,mist,blue,green,lamp,shade} from './room-kit.js';

export function wallDetails(S,K){
  const {type,wall,accent,flip:F,partition:v,H}=S;
  const {b,lit,roll,pick,cyl,emit}=K;
  const kitchen=['noodles','cafe','bakery','market'].includes(type);
  const technical=['building','quick','grocery','radio','repair','ops','supply','parcel'].includes(type);
  const gallery=['book','records','reading','archive','pottery','bank','lounge'].includes(type);
  for(const side of [-1,1]){
    const right=side===F;
    // Build up the wall in layers, including actual depth behind the frame.
    const face=(z,y,depth,w,h,d,c,m=wood)=>b(side*(4-depth),y,z,d,h,w,c,m);
    const rail=(z,y,w)=>face(z,y,.091,w,.059,.18,bronze,brass);
    const pool=(z,y,w,c=lamp)=>lit(3.842*side,y,z,.058,.033,w,c,2.27);
    function frame(z,y,w,h,colour){
      face(z,y,.036,w,h,.078,walnut);
      face(z,y+.041,.081,w-.082,h-.082,.023,paper,linen);
      face(z,y+.091,.099,w-.18,h-.182,.019,colour,linen);
    }
    function view(z,y,w,h,slot){
      if(type!=='home'){
        K.print(side*3.957,y,z,w,h,accent,-side*Math.PI/2,slot);
        return;
      }
      frame(z,y,w,h,ink);
      // Silhouette of the home district cut from coloured paper.
      const n=14;
      for(let i=0;i<n;i++){
        const k=(w-.2)/n,l=.12+.41*roll();
        face(z+(i-(n-1)/2)*k,y+.092,.113,k,l*h,.012,shade(honey,.49+.55*roll()),linen);
      }
      face(z,y+.092,.124,w-.18,h*.081,.018,green,linen);
    }
    function notes(z,y,w,h){
      frame(z,y,w,h,shade(walnut,1.82));
      for(let j=0;j<2;j++)for(let i=0;i<4;i++){
        const u=z+(i-1.5)*w*.207+.04*roll(), t=y+h*(.158+.372*j)+.065*roll();
        face(u,t,.121,.139+.056*roll(),.21+.06*roll(),.012,pick([paper,porcelain,mist]),linen);
        for(let line=0;line<4;line++)face(u,t+.053+line*.028,.131,.055+roll()*.053,.008,.008,ink,linen);
        face(u,t+.215,.136,.025,.025,.024,pick([rust,blue,bronze]),metal);
      }
    }
    const z=(v-2.74)*.5;
    if(technical){
      if(type==='radio'){
        // Stepped slats of a studio diffuser over acoustic felt.
        for(const u of [z,1.23]){
          const w=u===z?1.16:2.623;
          face(u,.665,.043,w,1.892,.108,ink,linen);
          for(let j=0;j<17;j++){
            const depth=.044+.109*((j*j)%11)/10;
            face(u+(j-8)*w/17,.706,.095+depth*.5,w/17-.016,1.816,depth,walnut);
          }
          pool(u,2.634,w*.91,[1,.23,.117]);
        }
      }else{
        if(type==='quick'&&!right)continue; // Dining art and dish-return wall belong to the tenant.
        else notes(z,1.24,1.208,.984);
        face(z,.42,.069,1.13,.55,.135,steel,metal);
        for(let j=-3;j<=3;j++){
          face(z+.134*j,.607,.147,.104,.23,.063,ink,metal);
          face(z+.134*j,.681,.189,.067,.093,.042,j===0?rust:mist,metal);
        }
        const u=v+.90;
        for(const t of [0,.144]){
          if(type==='quick'&&!right)continue;
          cyl(3.887*side,0,u+t,.079,H-.16,t?bronze:steel,t?brass:metal);
          for(const y of [.21,1.92,2.64])cyl(3.887*side,y,u+t,.108,.053,ink);
        }
        if(type==='ops'){
          face(1.423,1.2,.067,1.96,1.192,.123,ink,metal);
          for(let j=0;j<9;j++)face(1.423,1.279+j*.124,.138,1.881,.041,.042,steel,metal);
          for(let j=0;j<4;j++)pool(.887+j*.303,1.351+j*.248,.316,[.345,.888,.949]);
        }
      }
    }else if(kitchen&&right){
      face(z,.19,.035,1.479,2.164,.058,shade(porcelain,.77),tile);
      rail(z,1.855,1.524);
      for(let j=0;j<6;j++){
        const u=z+(j-2.5)*.197,h=.205+roll()*.199;
        face(u,1.883-h,.121,.027,h,.05,steel,metal);
        face(u,1.704-h,.132,j%2?.086:.137,.18,.061,j%2?walnut:bronze,j%2?wood:brass);
      }
      rail(z,2.287,1.5);pool(z,2.272,1.351);
      face(z,.06,.198,1.091,.684,.39,accent,metal);
      face(z,.74,.234,1.182,.071,.464,steel,metal);
      for(let j=-1;j<=1;j++)emit('inJar',side*3.749,.815,z+j*.309,.232,.293,.232,j?green:rust,china);
    }else if(type==='marine'){
      for(const t of [1.1,z]){
        emit('rigLoop',3.829*side,1.027,t,.942,.942,.133,t===z?rust:honey,linen,Math.PI*.5);
        for(const q of [-1,1])face(t+.428*q,1.429,.171,.112,.168,.142,paper,linen);
        rail(t,2.151,1.256);
      }
    }else if(type==='home'){
      // Wet-room panels and the fitted galley already line their walls.
      // Only install work and household fittings on the remaining bays.
      const {biome}=S;
      const round=(z,y,d,depth,c,m)=>emit('disc',side*(4-depth),y-d/2,z,d,d,.021,c,m,Math.PI/2);
      if(right){
        if(biome==='city'||biome==='towers')notes(1.109,1.124,1.413,.991);
        else{
          const mat=biome==='town'?walnut:biome==='future'?green:honey;
          for(const h of [1.29,1.793]){
            face(1.134,h,.149,1.781,.057,.292,mat);
            pool(1.134,h-.022,1.592);
            for(let k=0;k<7;k++){
              const t=.578+k*.169+roll()*.019,l=.196+.166*roll();
              face(t,h+.059,.148,.127,l,.207,pick([green,mist,rust,walnut,blue]),linen);
              face(t,h+.11,.253,.122,.013,.011,paper,linen);
            }
          }
        }
      }else if(biome==='town'){
        // Hand glazed plates in a wooden rack above the atelier sideboard.
        face(1.579,1.301,.043,2.123,1.076,.068,walnut);
        for(let j=0;j<2;j++){
          const u=1.342+.499*j;
          face(1.579,u,.143,2.126,.044,.286,honey);
          for(let i=0;i<5;i++){
            const d=.269+.116*roll(),t=.76+i*.41;
            for(const [k,a,c] of [[1,.096,porcelain],[.83,.121,i%2?green:rust],[.684,.142,mist],[.232,.165,j?rust:blue]])
              round(t,u+.05+d*.5,d*k,a,c,china);
          }
        }
        pool(1.579,2.365,1.983);
        frame(-1.754,1.089,.974,1.249,green);
        round(-1.754,1.884,.497,.138,bronze,brass);
      }else if(biome==='suburb'){
        for(let i=0;i<3;i++){
          const t=.472+.691*i,h=i===1?.95:.699;
          frame(t,1.804-h*.5,.614,h,paper);
          round(t,1.807,.342,.139,[rust,blue,green][i],linen);
          face(t,1.653,.154,.388,.127,.013,[honey,mist,bronze][i],linen);
        }
        for(const q of [-1,1]){
          const t=-2.1+q*.869;
          face(t,1.159,.078,.197,.406,.111,bronze,brass);
          lit(side*3.823,1.216,t,.134,.279,.211,lamp,2.32);
        }
      }else if(biome==='city'){
        view(1.49,1.286,1.795,.948);
        rail(-2.263,1.911,1.251);pool(-2.263,1.864,1.182);
      }else if(biome==='future'){
        for(let i=-5;i<=5;i++)face(-2.108+i*.167,.091,.051,.129,2.212,.083,i%2?green:honey);
        face(-2.108,1.566,.131,1.819,.051,.241,walnut);
        pool(-2.108,1.521,1.624);
      }else{
        face(-1.661,1.209,.061,.871,.677,.079,blue,metal);
        for(let i=0;i<4;i++)face(-1.666,1.287+i*.144,.125,.729,.061,.057,steel,metal);
        pool(-1.66,1.912,.814,mist);
      }
    }else if(gallery){
      view(z,1.084,1.221,1.283,right?2:1);
      rail(z,2.412,1.3);pool(z,2.389,1.073);
      // A long mural faces smaller framed studies across the reading
      // tables. Let the records side keep its public notice board.
      const n=type==='records'||right?1:3;
      for(let i=0;i<n;i++){
        const u=1.391+(i-(n-1)*.5)*.843;
        if(type==='records')notes(u,1.193,1.682,1.193);
        else view(u,1.148,right?2.391:.736,1.198,right?3:i);
      }
    }else if(type==='garden'){
      for(const u of [z,.481,1.563]){
        const x=3.731*side;
        const y=1.85+.276*roll();
        cyl(x,y,u,.019,H-y,ink);
        K.plant(x,y,u,.351+roll()*.225,honey);
      }
    }else if(type==='police'){
      const town=S.biome==='town',city=S.biome==='city';
      if(right)view(z,1.03,1.179,1.064,1);
      else if(town)view(z,1.181,1.19,.938,1);
      else if(city)view(z,1.111,.789,1.086,1);
      else view(z,1.141,1.279,.883,2);
      if(right&&city){
        // Three panels by the ticket dispenser illustrate the order of service.
        const site=[blue,[.021,.281,.284],rust];
        for(let i=0;i<3;i++){
          const u=1.38+(i-1)*.597*side;
          frame(u,1.18,.569,.828,site[i]);
          const rect=(a,y,w,h,c,d=.12)=>face(u+side*a,1.18+y,d,w,h,.008,c,linen);
          if(i===0){
            rect(0,.339,.255,.212,paper);
            rect(0,.426,.187,.04,ink,.13);
            rect(0,.288,.117,.15,mist,.139);
          }else if(i===1){
            rect(0,.294,.213,.284,paper);
            rect(0,.553,.11,.055,ink,.13);
            for(let j=0;j<3;j++)rect(-.011,.361+j*.046,.129,.014,blue,.13);
          }else{
            emit('inMedal',side*3.88,1.18+.482,u,.136,.136,.008,paper,linen,-side*Math.PI/2);
            rect(0,.336,.192,.127,paper);
            rect(0,.288,.288,.035,paper);
          }
          rect(0,.182,.224,.021,paper);
        }
      }else if(right&&town){
        view(1.031,1.161,1.354,1.066,0);
        // Three colour-coded walking itineraries hung from an oak rail.
        rail(2.117,2.187,.714);
        for(let i=0;i<3;i++){
          const u=1.953+.197*i;
          face(u,1.551,.087,.164,.619,.033,[green,rust,honey][i]);
          face(u,1.688,.11,.116,.232,.018,paper,linen);
          face(u,1.948,.11,.097,.034,.018,paper,linen);
        }
      }else if(right){
        // An enamel civic medallion against the fluted oak return.
        face(1.421,1.083,.044,1.994,1.218,.074,green);
        for(let j=-9;j<10;j++)face(1.421+j*.103,1.089,.085,.072,1.207,.054,honey);
        for(const [mesh,d,w,c,m] of [
          ['inMedal',.124,.956,bronze,brass],['inMedal',.138,.893,blue,china],
          ['inRosette',.155,.829,paper,china],['inMedal',.167,.232,bronze,brass]
        ])emit(mesh,side*(4-d),1.693-.5*w,1.421,w,w,.015,c,m,-side*Math.PI/2);
      }else if(city)notes(1.373,1.102,1.79,1.158);
      else if(town){
        // Framed pressed specimens along the walk from the visitor desk.
        for(let i=0;i<3;i++){
          const u=.704+.621*i;
          frame(u,1.203,.548,.81,paper);
          emit('inBough',side*3.88,1.344,u,.329,.537,.013,i===1?rust:green,linen,-side*Math.PI/2);
          face(u,1.322,.119,.308,.017,.009,bronze,brass);
        }
      }else view(1.224,1.211,1.483,.906,1);
    }else{
      if(kitchen)notes(z,1.08,1.226,1.095);
      else view(z,1.03,1.179,1.064,right?1:2);
      if(right||kitchen||type!=='wine'){
        view(1.29,1.237,kitchen?2.198:1.611,.917,right?2:0);
      }
    }
    // Finish the return behind the jambs.
    if(['wine','book','pottery','radio','archive','records','bank','supply'].includes(type)){
      b(side*2.658,.036,v-.115,2.438,.109,.097,shade(wall,.56));
      b(side*2.658,H-.25,v-.115,2.438,.116,.127,accent);
    }
  }
}
