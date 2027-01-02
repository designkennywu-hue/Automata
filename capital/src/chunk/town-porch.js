// Market church. The open truss and pierced sides follow the timber porches
// at Boxford and Aythorpe Roding. Heights are relative to the nave threshold.
// The porch is seated on the stone stair returns. No solid proxy occupies
// the entrance, and the roof has a real underside visible from the pavement.
import {lay,MESH} from '../meshes.js';
const {PI,min,max,hypot}=Math;
const oak=[.147,.072,.034], adze=[.269,.148,.066], soot=[.05,.031,.019],
  lead=[.117,.124,.117], bronze=[.259,.136,.045], iron=[.052,.049,.043],
  cream=[.534,.454,.317], pale=[.622,.552,.421], chalk=[.853,.769,.59],
  fog=[.33,.304,.247], soil=[.189,.177,.128], moss=[.122,.148,.073],
  tile=[.265,.093,.042], fired=[.386,.154,.073], verdigris=[.088,.151,.119];

// A pair of curved braces for the tie beam. The lower radius widens into
// the post and the top tapers to a short tenon under the tie. The same
// mortise order is used at half scale for the narrower side screens.
function joinery(){
  if(MESH.townHammer)return;
  const braces=[],slope=[];
  function face(F,a,b,c,d){
    const [u,v,w]=b.map((k,i)=>k-a[i]),[x,y,z]=d.map((k,i)=>k-a[i]);
    const n=[v*z-w*y,w*x-u*z,u*y-v*x],m=hypot(...n);
    if(m>.00001)F.push({P:[a,b,c,d],N:Array(4).fill(n.map(q=>q/m))});
  }
  function strip(F,X,Y){
    for(let j=0;j<X.length-1;j++){
      const front=p=>[...p,.5],back=p=>[...p,-.5];
      const a=front(X[j]),b=front(X[j+1]),c=front(Y[j+1]),d=front(Y[j]);
      const p=back(X[j]),q=back(X[j+1]),r=back(Y[j+1]),s=back(Y[j]);
      face(F,a,b,c,d);face(F,p,s,r,q);face(F,d,c,r,s);face(F,p,q,b,a);
      if(!j)face(F,a,d,s,p);
      if(j===X.length-2)face(F,b,q,r,c);
    }
  }
  for(const side of [-1,1]){
    const A=[],B=[];
    for(let i=0;i<=10;i++){
      const a=i*PI/20;
      A.push([side*(.075+.387*Math.cos(a)),.83*Math.sin(a)]);
      B.push([side*(.075+.425*Math.cos(a)),Math.sin(a)]);
    }
    if(side>0){A.reverse();B.reverse()}
    strip(braces,A,B);
  }
  lay('townHammer',braces);
  strip(slope,[[-.5,0],[.5,.936]],[[-.5,.064],[.5,1]]);
  lay('townRailSlope',slope);
}

export function marketPorch(f,y,x,half,spacing,end,steps,low,ground){
  joinery();
  // Seed each piece locally. Adding a knee brace cannot move a town tree.
  let n=17;
  const make=(mesh,u,h,v,w,H,d,mat,c,turn=0,near=520,seed)=>
    f(mesh,x+u,y+h,-v,w,H,d,mat,c,{turn,near,seed:seed??((++n*47)%137)/137});
  const b=(u,h,v,w,H,d,col,mat='wood',near=520)=>
    make('box',u,h,v,w,H,d,mat,col,0,near);
  const post=half+.54,face=7.48+end+.08,back=7.757;
  const depth=face-back,mid=(face+back)/2,span=post*2;
  const sill=1.091,eave=4.237,width=span+1.033,pitch=2.585;
  const stone=(u,h,v,w,H,d,c)=>b(u,h,v,w,H,d,c,'ashlar');
  const fine=(u,h,v,w,H,d,c,mat='wood')=>b(u,h,v,w,H,d,c,mat,175);
  const pegs=(u,h,v,w,c)=>make('disc',u,h,v,w,w,.039,'brass',c,0,175);

  // Recess the existing lamps on projecting iron dogs. Carved timber sits
  // directly on each original cap, behind the two lanterns.
  for(const s of [-1,1]){
    const u=post*s;
    b(u,sill,face,.339,3.104,.349,oak);
    b(u,sill,face+.164,.188,2.996,.066,adze);
    b(u,1.12,face+.284,.181,.174,.614,iron,'metal');
    b(u,2.377,face+.287,.105,.099,.574,iron,'metal');
    for(const h of [1.131,1.351,2.356,3.764,3.951]){
      b(u,h,face,.414,.094,.424,h===3.951?adze:oak);
      for(const t of [-1,1])pegs(u+t*.094,h+.021,face+.225,.052,bronze);
    }
    b(u,3.987,face,.55,.152,.526,adze);
    b(u,4.121,mid,.311,.237,depth+.678,oak);
    b(u,1.138,mid,.285,.154,depth,oak);
    b(u,1.317,mid,.309,.09,depth,adze);
    // Two open, arched side bays, reduced to one on a shallow landing.
    const count=depth>3.3?3:depth>1.71?2:1;
    const step=depth/count;
    for(let i=0;i<count;i++){
      const v=back+step*(i+.5);
      make('townHammer',u,3.089,v,step-.072,1.097,.149,'wood',adze,PI/2);
      if(step>1.119){
        make('townRib',u,2.954,v,step*.91,.931,.107,'wood',oak,PI/2,320);
        for(const q of [-1,1])b(u,1.41,v+q*step*.426,.089,1.572,.066,oak);
      }
      if(i){
        b(u,sill,back+i*step,.173,3.082,.158,oak);
        for(const h of [1.429,3.035])b(u,h,back+i*step,.234,.093,.212,adze);
      }
    }
    // A stone shoe at the base, with capped joints and soot along the bed.
    stone(u,low-y-.047,face,.763,.204,.762,soil);
    stone(u,.701,face,.748,.095,.742,fog);
    stone(u,.775,face,.798,.084,.781,cream);
    for(let j=0;j<3;j++){
      const h=low-y+.291+j*(y-low+.4)/3;
      stone(u,h,face+.367,.702,.052,.027,fog);
      stone(u+s*.356,h,face,.034,.059,.684,fog);
    }
    const rails=steps-1;
    if(rails>2){
      // A true pitched handrail follows the nosings. Its lower end stops at
      // the front pier and the clear walking width stays over 3 metres.
      const v=8.478+rails*.15,run=rails*.3,rise=(y+.02-low)*rails/steps;
      const u=s*(half+.018);
      make('townRailSlope',u,.933-rise,v,run+.09,rise+.078,.063,'metal',bronze,-PI/2,320);
      for(let i=0;i<=rails;i+=max(2,Math.round(rails/3))){
        const z=8.47+i*.3,top=.967-rise*i/rails;
        b(u,top-.817,z,.039,.832,.041,iron,'metal');
        b(u+s*.145,top-.163,z,.289,.037,.046,iron,'metal');
      }
    }
  }
  // A deeply carved open truss allows the masonry wheel over the original
  // door to remain visible. The two roof planes follow the truss slope.
  b(0,eave-.177,face,span+.493,.252,.293,oak);
  b(0,eave-.027,face+.133,span+.501,.066,.112,adze);
  make('townHammer',0,2.788,face,span,1.303,.221,'wood',oak);
  make('townOgive',0,2.77,face+.077,span-.214,1.388,.132,'wood',adze);
  b(0,4.282,face,.181,2.307,.194,oak);
  for(const side of [-1,1]){
    for(let i=1;i<4;i++){
      const u=i*.506*side,h=2.311-i*.478;
      b(u,4.272,face,.069,h,.089,adze);
      b(u,4.414,face+.034,.108,.097,.069,oak);
    }
    pegs(side*1.059,4.127,face+.178,.095,bronze);
  }
  const front=face+.527,wall=7.49,run=front-wall;
  make('townVerge',0,eave-.114,(front+wall)*.5,width,pitch+.123,run,'wood',soot,0,950);
  make('townVerge',0,eave,(front+wall)*.5,width+.019,pitch+.128,run+.036,'tile',tile,0,950);
  make('townVerge',0,eave-.117,front+.082,width+.067,pitch+.239,.192,'wood',adze,0,950);
  make('townVerge',0,eave-.035,front+.176,width+.075,pitch+.221,.067,'wood',oak);
  make('townVerge',0,eave+.057,7.589,width+.107,pitch+.112,.19,'metal',lead);
  const ribs=max(2,Math.ceil(run/.72));
  for(let j=0;j<ribs;j++){
    const v=wall+(j+.5)*run/ribs;
    make('townVerge',0,eave-.236,v,width-.068,pitch+.133,.114,'wood',oak);
  }
  // Hang short rows of overlapping ridge tiles rather than a level slab.
  const caps=Math.ceil(run/.341);
  for(let j=0;j<caps;j++)b(0,6.904,wall+(j+.5)*run/caps,.184,.112,run/caps-.006,j%4?fired:tile,'tile');
  for(const s of [-1,1]){
    const u=s*width*.5;
    b(u,4.161,mid+.101,.123,.15,run+.19,lead,'metal');
    b(u+s*.054,4.255,mid+.101,.044,.061,run+.212,verdigris,'metal');
    for(let i=0;i<16;i++){
      const k=(i+.5)/16;
      b(u*(1-k),eave+k*(pitch+.129)+.024,(wall+front)*.5,.069,.047,run-.063,
        i%3?fired:tile,'tile',320);
    }
    b(u,4.211,face+.569,.163,.114,.485,lead,'metal');
    b(u,4.116,face+.741,.168,.133,.096,verdigris,'metal');
  }
  b(0,6.448,front+.096,.105,1.076,.104,oak);
  b(0,7.173,front+.097,.614,.118,.109,adze);

  // Individually worn edges, repair stones and rain streaks. No extra
  // collision surface over the top of the original tread.
  const rise=(y+.02-low)/steps;
  for(let i=0;i<steps;i++){
    const h=.02-i*rise,z=i?8.48+i*.3:8.48;
    const count=i%2?3:4,w=(span-.656)/count;
    if(rise<.058)continue;
    for(let j=0;j<count;j++)stone((j+.5-count/2)*w,h-.049,z+.009,w-.009,.044,.022,
      (j+3*i)%5===1?fog:(i+j)%3?cream:pale);
  }
  for(const s of [-1,1])for(let i=0;i<4;i++){
    const v=7.788+i*.233;
    fine(s*(half+.133),.048,v,.143,.063,.072,i===0?moss:soil,'stone');
  }

  // A repaired stone apron sits over the existing fall without changing
  // terrain. Skip any flags over discontinuities, including road edges.
  // Staggered bed joints keep the walking strip free of continuous gaps.
  const pave=(u,v,w,d,c)=>{
    const h=[];
    for(const s of [-1,1])for(const q of [-1,1])
      h.push(ground(x+u+s*w/2,-v+q*d/2)-y);
    if(max(...h)-min(...h)>.046||Math.abs(h[0]-low+y)>.34)return;
    const top=max(...h)+.011;
    stone(u,top-.128,v,w-.009,.128,d-.008,c);
    return top;
  };
  if(end<4.75&&spacing>5.98){
    for(let row=0;row<7;row++){
      const v=face+.153+.459*row,W=span-.763+.315*row;
      const count=row%2?8:7;
      for(let j=0;j<count;j++){
        const u=W*((j+.5)/count-.5);
        const k=(j*19+row*37)%13;
        pave(u,v,W/count,.459,k===2?fog:k<6?[.431,.387,.317]:[.379,.342,.284]);
      }
      for(const s of [-1,1])pave(s*(W/2+.136),v,.272,.459,row%2?soil:fog);
    }
    // Cast runnels carry water away from the two projecting drip spouts.
    for(const s of [-1,1]){
      const u=s*(post+.604),v=face+.681;
      const h=pave(u,v,.536,.421,fog);
      if(h!=null){
        fine(u,h,v,.394,.016,.314,iron,'metal');
        for(let i=-3;i<=3;i++)fine(u+.051*i,h+.016,v,.026,.018,.287,lead,'metal');
      }
    }
  }
  // Make a second place to stop beside the crossing. Stay between the
  // buttresses and against the wall so both market approaches remain open.
  if(spacing<6.41)return;
  for(const s of [-1,1]){
    const U=s*spacing;
    const z=8.244,g=ground(x+U,-z)-y;
    const w=min(3.134,spacing-.943);
    for(const t of [-1,1]){
      const u=U+t*w*.332;
      const low=min(g,ground(x+u,-z)-y);
      stone(u,low-.293,z,.422,g-low+.713,.523,fog);
      stone(u,g+.304,z,.488,.115,.574,cream);
      b(u,g+.403,z-.21,.069,.49,.062,iron,'metal');
    }
    for(let k=0;k<4;k++)b(U,g+.413,z-.147+k*.112,w,.061,.097,k===2?adze:oak);
    for(const v of [.591,.782])b(U,g+v,z-.201,w,.151,.063,oak);
    // Extend the dressed buttress down to its plinth on the falling side.
    const pier=U*.5,base=ground(x+pier,-8.949)-y;
    if(base<-.575){
      stone(pier,base-.238,8.39,1.573,-base-.331,1.603,fog);
      stone(pier,base-.172,8.409,1.697,.352,1.711,soil);
      stone(pier,-.604,8.404,1.617,.157,1.642,cream);
    }
    for(let j=0;j<3;j++){
      const h=.114+j*1.077;
      stone(pier,h,9.182,1.469,.03,.021,fog);
      stone(pier+s*(j%2?.281:-.146),h+.046,9.182,.031,1.008,.024,fog);
    }
    // Lead drain against the downhill edge of each dressed buttress.
    const pipe=U-s*(spacing*.5-.821);
    const bottom=ground(x+pipe,-8.092)-y;
    make('cyl',pipe,bottom+.119,8.092,.115,14.631-bottom,.115,'metal',lead,0,950);
    for(const h of [.91,3.268,6.096,9.313,12.745]){
      b(pipe,h,8.082,.172,.052,.154,verdigris,'metal');
      b(pipe,h,7.823,.046,.046,.455,lead,'metal');
    }
    stone(pipe,14.612,8.086,.419,.249,.408,fog);
    stone(pipe,bottom-.109,8.143,.416,.223,.438,soil);
    // A panel of local notices and a wheel relief distinguish the seats.
    if(s<0){
      b(U,1.023,7.559,1.902,1.288,.153,oak);
      b(U,1.094,7.652,1.748,1.144,.046,verdigris,'metal');
      b(U,2.339,7.722,2.023,.096,.416,lead,'metal');
      for(let j=0;j<4;j++){
        const u=U-.601+j*.398,h=1.403+(j%2)*.193;
        fine(u,h,7.691,.319,.493,.028,j===1?cream:chalk,'linen');
        for(let k=0;k<4;k++)fine(u,h+.109+k*.086,7.708,k===3?.226:.178,.015,.009,oak,'linen');
        pegs(u,h+.435,7.716,.046,bronze);
      }
    }else{
      stone(U,.957,7.626,1.774,1.683,.276,fog);
      stone(U,.864,7.796,1.98,.154,.472,cream);
      make('townRib',U,2.622,7.697,1.892,1.389,.283,'ashlar',cream);
      make('townRose',U,1.213,7.82,1.163,1.163,.126,'ashlar',cream,0,320);
      make('disc',U,1.661,7.877,.263,.263,.131,'brass',bronze,0,320);
    }
  }
}
