// Existing estate on the other side of the Kopi service lane. Keep the
// host building, overhead shop signs, awnings, piers and occupied floors.
// All positions below are in the new merchant's frame, facing the street.
import {MESH,lay} from '../meshes.js';
import {quad,box,tube} from './under-base.js';
import {metal,stone,wood,plaster,steel,brass,china,bronze,ink,tile} from './room-kit.js';
import {ivory,jade,slate,clay,foliage,bottle} from './fern-materials.js';
import {glazing} from './vale-glass.js';


const {abs,cos,PI}=Math;
const brown=[.143,.054,.026],gold=[.663,.313,.053],shell=[.64,.549,.409];
const screens=[[-12.4437,4.62,bottle],[-5.7615,6.7043,[.032,.046,.053]],[11.4277,7.081,[.067,.089,.103]]];
export function fitMerchant(w,f){
  const t={},old=[],posts=[],fronts=[],racks=[],jambs=[],D=w.data;
  for(const d of w.draws){
    if(d.tenant||d.mover||d.mesh!=='box'&&d.mesh!=='fwares')continue;
    for(let i=d.first*12;i<(d.first+d.count)*12;i+=12){
      if(abs(D[i]-f.x)>23||abs(D[i+2]-f.z)>23||cos(D[i+3]-f.a)>-.99999)continue;
      const [u,v]=f.local(D[i],D[i+2]),y=D[i+1]-f.y;
      const at=(U,V,Y,W,A,B)=>abs(u-U)<.006&&abs(v-V)<.006&&abs(y-Y)<.006&&
        abs(D[i+4]-W)<.006&&abs(D[i+5]-A)<.006&&abs(D[i+6]-B)<.006;
      if(d.mesh==='fwares'){
        if(at(-9.0024,4.2,.192,4.789,2.4,.7)||at(9.3575,4.2,.192,5.117,2.4,.7))racks.push(i);
        continue;
      }
      if(at(u,4.79,.192,.048,2.82,.28)&&u< -6.8&&u> -11.38)jambs.push(i);
      if(at(0,-3,-.068,9.1566,4.2,13.2))t.base=i;
      else if(at(0,-3.5,1.032,9.2066,1.7,7.5))t.lid=i;
      else if(at(.6394,-4.1,.132,5.0361,2.7,11.06))t.back=i;
      else if(at(2.2891,3.68,.282,3.6783,2.6,.12))t.right=i;
      else if(at(-2.2891,3.68,.282,3.6783,2.6,.12))t.left=i;
      else if(abs(u)<3.88&&v>4.301&&v<4.93&&y<3.10&&D[i+5]<3.4)old.push(i);
      else if([2.0893,2.9393,4.6393].some(x=>at(x,6.1,-.118,.5,1.05,1.7)))posts.push(i);
      else if(abs(v-3.68)<.006)for(const [x,width,c] of screens)
        if(at(x-2.7389,3.68,.282,width,2.6,.12))fronts.push([i,c]);
    }
  }
  if(Object.keys(t).length!==5||old.length!==36||posts.length!==3||fronts.length!==3||racks.length!==2||jambs.length!==4)return false;
  function set(i,u,y,v,width,height,depth,c,m){
    const [x,z]=f.at(u,v);
    D.set([x,f.y+y,z,f.a,width,height,depth,m,...c,.573],i);
  }
  set(t.base,0,-.123,-3,9.1566,.096,13.2,slate,stone);
  set(t.lid,0,3.77,-3,9.1566,.362,13.2,shell,plaster|16384);
  set(t.back,0,0,-9.49,8.779,3.77,.22,shell,plaster|16384);
  for(const s of [-1,1])set(s<0?t.left:t.right,s*4.484,0,-3,.188,3.77,13.2,shell,plaster|16384);
  // Two copies of the original kiosk become louvres in the open transom.
  old.forEach((i,n)=>set(i,(n-17.5)*.233,2.724,3.462,.063,.818,.148,brown,wood|16384));
  posts.forEach((i,n)=>set(i,(n-1)*4.2283,.058,5.416,n===1?.678:.657,.561,.044,jade,tile));
  for(const [i,c] of fronts){D[i+7]=metal;D.set(c,i+8)}
  // The old full-height stock mesh filled the glass cases and blocked
  // the new displays. Retain that stock on a high shelf over each case.
  for(const i of racks){
    const camera=f.local(D[i],D[i+2])[0]<0;
    D[i+1]=f.y+(camera?2.406:2.58);
    D[i+5]=camera?.507:.359;
  }
  jambs.sort((a,b)=>f.local(D[a],D[a+2])[0]-f.local(D[b],D[b+2])[0]);
  jambs.forEach((i,j)=>set(i,-8.843+j*1.286-2.7389,.192,4.79,.052,2.82,.28,bronze,brass));
  return true;
}

export function publicWalk(w,E,f){
  // Set out the shared grey paving and the facing shops in the coffee
  // house street grid. Maintain the original offset to the drain.
  const {b,lit,emit,cyl}=E,G=glazing(w,f);
  if(!MESH.inKinoBarrel){
    const F=[];
    for(let j=0;j<20;j++){
      const edge=(k,z)=>[.5*Math.cos(k*PI/10),.5+.5*Math.sin(k*PI/10),z];
      quad(F,[edge(j,-.5),edge(j+1,-.5),edge(j+1,.5),edge(j,.5)],edge(j,0));
      for(const z of [-.5,.5])quad(F,[edge(j,z),edge(j+1,z),[0,.5,z],[0,.5,z]],[0,0,z]);
    }
    lay('inKinoBarrel',F);
  }
  b(.108,-.094,-17.969,30.621,.081,1.674,[.352,.337,.293],tile|128);
  b(.108,-.098,-17.066,30.62,.085,.132,slate,stone);
  for(let n=0;n<4;n++)b(.108,-.101,-16.939+n*.12,30.62,.071-.019*n,.12,slate,stone);
  for(const x of [-14.64,-9.71,-5.201,-1.872,2.739,7.38,11.59,14.6]){
    b(x,-.0126,-17.952,.021,.003,1.666,bronze,brass);
    b(x,2.901,-19.114,.045,.076,1.25,steel,metal);
  }
  // At the curb a slim grated channel runs past all four addresses.
  // Keep the tactile edge below the 20 mm rise of the existing curb.
  for(const z of [-17.243,-17.323,-18.545])b(.113,-.012,z,30.568,.006,.035,clay,tile);
  // One grate profile instead of 348 separate boxes. The near road
  // can also retire the teeth together once a slot is subpixel.
  if(!MESH.inTeaDrain){
    const grate=[];
    for(let i=-2;i<=2;i++){
      const x=i*.191;
      box(grate,x-.017,0,-.5,x+.017,1,.5);
    }
    lay('inTeaDrain',grate);
  }
  b(.165,-.023,-17.091,30.815,.019,.083,ink,metal);
  for(let j=0;j<58;j++)emit('inTeaDrain',-14.998+j*.532,-.006,-17.091,.469,.008,.085,steel,metal,0,.661,26);
  for(const [x,c,label] of [[-9.166,ink,'lens'],[-1.476,bottle,'leaf'],[7.832,slate,'cell']]){
    b(x,3.356,-18.197,.067,.065,1.268,steel,metal);
    b(x,2.6,-17.926,.126,.76,.614,c,metal);
    for(const s of [-1,1]){
      b(x+s*.068,2.641,-17.921,.017,.681,.548,bronze,brass);
      b(x+s*.083,2.668,-17.921,.018,.627,.477,c,metal);
      if(label==='lens'){
        for(const [n,d,cc] of [[.104,.364,ivory],[.121,.298,ink],[.139,.204,steel],[.159,.114,bottle]])
          emit('inKinoBarrel',x+s*n,2.978-.5*d,-17.915,d,d,.022,cc,metal,s*PI/2);
      }else if(label==='cell'){
        b(x+s*.102,3.15,-17.926,.016,.038,.117,ivory,metal);
        for(let i=0;i<3;i++)b(x+s*.101,2.787+i*.128,-17.926,.016,.101,.224,i===2?ivory:jade,metal);
      }else{
        emit('inTeahausMark',x+s*.123,2.787,-17.926,.394,.386,.024,ivory,metal,s*PI/2);
      }
    }
  }
  // KINO. Pale values for the cases, dark metal cameras and brass trim
  // follow the photo counters at Singapore's Peninsula Plaza. A full-size
  // tripod has its own bay without the midway glass shelf.
  if(!MESH.inKinoTripod){
    const legs=[],collars=[];
    for(let j=0;j<3;j++){
      const a=j*PI*2/3+.25;
      const p=t=>[(.047+.419*t)*Math.sin(a),1-t,(.047+.419*t)*Math.cos(a)];
      tube(legs,[p(0),p(.56)],.022,8);
      tube(legs,[p(.56),p(.97)],.015,8);
      tube(legs,[[0,.598,0],p(.47)],.008,6);
      for(const t of [.08,.55,.964])tube(collars,[p(t),p(t+.036)],.031,8);
      tube(collars,[p(.32),p(.363)],.024,8);
    }
    lay('inKinoTripod',legs);lay('inKinoBands',collars);
  }
  function camera(x,y,z,s,colour){
    const dark=[.021,.023,.027],band=[.442,.413,.367],blue=[.015,.058,.115];
    const body=(u,h,v,w,H,d,c)=>b(x+u*s,y+h*s,z+v*s,w*s,H*s,d*s,c,metal);
    body(0,0,0,.214,.139,.112,colour);
    body(-.087,.009,.064,.057,.125,.072,dark);
    for(let k=0;k<4;k++)body(-.087,.026+k*.021,.102,.046,.008,.006,steel);
    body(0,.139,0,.214,.02,.109,band);
    body(.023,.159,-.001,.076,.038,.085,ink);
    body(.022,.167,.043,.049,.017,.011,blue);
    body(.024,.197,-.007,.055,.009,.046,steel);
    for(const t of [-1,1])cyl(x+t*.075*s,y+.159*s,z-.006*s,.039*s,.016*s,t===1?bronze:ink);
    body(.092,.103,.061,.016,.014,.011,clay);
    for(const [v,depth,d,c] of [[.062,.036,.133,steel],[.092,.036,.148,dark],[.12,.028,.153,steel],[.153,.039,.157,dark],[.176,.012,.162,bronze],[.196,.03,.157,dark],[.214,.01,.133,blue],[.221,.006,.089,[.053,.099,.119]],[.226,.006,.062,dark]])
      emit('inKinoBarrel',x+.026*s,y+(.072-d*.5)*s,z+v*s,d*s,d*s,depth*s,c,metal);
    body(.012,.089,.23,.013,.009,.002,ivory);
  }
  for(let j=0;j<4;j++){
    const x=-8.2+j*1.286;
    b(x,.192,-19.598,1.263,.417,.867,ink,wood);
    b(x,.609,-19.598,1.275,.043,.874,bronze,brass);
    b(x,.661,-19.993,1.26,1.665,.069,j===1?[.348,.41,.384]:[.524,.456,.333],wood);
    G.end(x-.632,x+.632,.653,2.353,2.353,-19.05,1);
    b(x,2.347,-19.592,1.272,.059,.935,ink,metal);
    lit(x,2.324,-19.393,1.19,.022,.059,[1,.853,.612],2.31);
    if(j===1){
      emit('inKinoTripod',x,.652,-19.513,.89,1.12,.832,ink,metal);
      emit('inKinoBands',x,.652,-19.513,.89,1.12,.832,bronze,brass);
      cyl(x,1.264,-19.513,.032,.596,ink);
      // The visible pan lock bridges the three leg sockets and the
      // underside of the tilt head, even in the wide street view.
      b(x,1.729,-19.513,.135,.147,.114,ink,metal);
      emit('inKinoBarrel',x,1.756,-19.513,.119,.119,.163,steel,metal,PI/2);
      emit('inKinoBarrel',x-.097,1.779,-19.513,.073,.073,.042,bronze,brass,PI/2);
      b(x,1.876,-19.513,.113,.039,.095,steel,metal);
      b(x,1.915,-19.513,.193,.028,.129,steel,metal);
      camera(x,1.943,-19.513,1.059,ink);
      continue;
    }
    for(let i=0;i<2;i++){
      const y=.652+i*.816;
      if(i){
        b(x,y-.034,-19.592,1.255,.034,.784,ink,metal);
        b(x,y-.035,-19.186,1.244,.037,.026,bronze,brass);
        lit(x,y-.062,-19.484,1.149,.017,.046,[1,.87,.647],1.451);
      }
      for(let k=0;k<3;k++){
        const a=x+(k-1)*.382,h=.058+(k===1?.116:.035)+.029*(i*j%3);
        b(a,y,-19.54,.309,h,.412,k===1?ink:slate,wood);
        b(a,y+h-.023,-19.54,.314,.029,.416,bronze,brass);
        b(a,y+.012,-19.324,.119,.047,.011,ivory,metal);
        if(k===1||(i+j+k)%3===1)camera(a,y+h+.011,-19.618,k===1?1:.83,k===1?ink:[.168,.122,.089]);
        else{
          const height=.114+j*.042;
          cyl(a,y+h+.006,-19.556,.14,height,ink);
          for(const v of [.16,.35,.77])cyl(a,y+h+height*v,-19.556,.147,.012,v===.77?bronze:steel);
          cyl(a,y+h+height+.006,-19.556,.118,.01,[.031,.079,.127],china);
        }
      }
    }
  }
  // Keep the entrance recessed behind the last bay return.
  b(-3.697,.197,-19.53,.072,2.216,.868,ink,metal);
  G.finish(-18.5);
  // ION. An accessible bottom bank for exchanged power cells, upper
  // cubbies for their taller counterparts. Leave some bays empty.
  for(let i=0;i<3;i++){
    const y=.315+i*.729;
    b(12.033,y,-19.697,5.596,.06,.782,steel,metal);
    for(let j=0;j<10;j++){
      const x=9.55+j*.551;
      b(x,y+.064,-19.753,.494,.631,.629,ink,metal);
      if((j+i*7)%6===1)continue;
      b(x,y+.081,-19.353,.413,.524,.262,i===2?slate:[.37,.415,.397],metal);
      b(x,y+.466,-19.2,.218,.074,.059,ink,metal);
      lit(x,y+.238,-19.213,.051,.065,.024,j===3?[1,.47,.08]:[.2,.94,.64],2);
    }
  }
  b(12.034,2.503,-19.568,5.604,.077,.79,steel,metal);
  // ROOTS retains its existing nursery plants. Add hanging pots, a shade
  // screen and trays grouped by where stock can be watered.
  for(let i=0;i<13;i++)b(-13.41+i*.259,2.716,-19.436,.128,.081,1.47,brown,wood);
  for(let i=0;i<5;i++){
    const x=-13.3+i*.614,h=1.768+(i%3)*.164;
    cyl(x,h+.13,-18.975,.014,2.743-h-.13,steel);
    emit('inPot',x,h,-18.975,.271,.194,.271,i%2?clay:ivory,china);
    foliage(E,x,h+.183,-18.975,.262,5);
  }
  b(-11.843,0,-18.916,3.303,.377,.43,bottle,metal);
  for(let j=0;j<11;j++){
    const x=-13.307+j*.292;
    emit('inPot',x,.377,-18.928,.235,.201,.235,j%3?clay:jade,china);
    foliage(E,x,.553,-18.928,.194+.04*(j%3),4);
  }
}
