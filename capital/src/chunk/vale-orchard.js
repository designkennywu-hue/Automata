// Cully Grove, Portland. A low communal kitchen garden, wire climbing
// frames, mixed flowers and hose within sight of the covered entries.
// https://cullygrove.org/
// https://www.communitecture.net/cully-grove.html
// https://cullygrove.files.wordpress.com/2021/03/gc-community-garden-cropped.jpeg
import {MESH,lay} from '../meshes.js';
import {tube,quad} from './under-base.js';
import {shade,wood,metal,stone,steel,paper,honey,bronze,brass} from './room-kit.js';

const {PI,sin,cos}=Math;
const soil=[.126,.063,.034],cedar=[.368,.163,.068],pea=[.133,.27,.046],
  kale=[.056,.161,.078],lemon=[.912,.466,.022],poppy=[.747,.161,.047],
  wine=[.214,.046,.068],violet=[.372,.132,.304],hose=[.055,.193,.156];
const leaf=8207;

// The same folded leaf can be a young lettuce, upright greens or a broad
// shrub. Outer leaves roll down, inside leaves turn up toward the heart.
function plantForms(){
  if(MESH.orchardLeaf)return;
  const crown=[],vine=[],daisy=[],sun=[];
  function blade(out,x,y,z,a,r,l,bow,width){
    function P(t,k){
      const s=.034+sin(PI*t*.929)*width,p=r*t,q=k*s;
      return [x+sin(a)*p+cos(a)*q,y+l*t+bow*t*(1-t)+Math.abs(q)*.379,z+cos(a)*p-sin(a)*q];
    }
    for(let j=0;j<2;j++)for(let k=-1;k<1;k++){
      const t=j/2,p=(j+1)/2,F=[P(t,k),P(t,k+1),P(p,k+1),P(p,k)];
      quad(out,F,[0,1,0]);quad(out,F,[0,-1,0]);
    }
  }
  for(let j=0;j<9;j++){
    const s=j/9;
    blade(crown,0,.012,0,j*2.4,.438-.275*s,.172+.729*s,1.388-.901*s,.089-.046*s);
  }
  // Seven leaves departing a slightly sinuous stem. Placements share
  // this mesh, leaving individual blades out of the instance buffer.
  const stalk=Array.from({length:9},(_,j)=>[.036*sin(j*.928),j/8,.016*cos(j)]);
  tube(vine,stalk,.014,5);
  for(let j=1;j<=7;j++)blade(vine,...stalk[j],j*2.35,.418-.018*j,.025,.337,.075);
  // Small daisies on bent stalks, and an oblique sunray disk with a
  // separate seed head. Faces are double sided for views from the porch.
  for(let j=0;j<5;j++){
    const x=.317*sin(j*2.4),z=.319*cos(j*2.4),y=.611+.292*sin(j*3.72);
    tube(daisy,[[x*.29,0,z*.29],[x*.86,y*.778,z*.86],[x,y,z]],.009,3);
    for(let i=0;i<7;i++){
      const petal=(a,r)=>[x+r*sin(a),y+r*(.332+.479*cos(a)),z+r*cos(a)],a=i*2*PI/7;
      const F=[petal(a,.006),petal(a+.446,.099),petal(a,.141),petal(a-.446,.099)];
      quad(daisy,F,[0,1,0]);quad(daisy,F,[0,-1,0]);
    }
  }
  for(let j=0;j<19;j++){
    const a=j*PI*2/19;
    const ray=(s,r,t)=>[r*sin(s),.5+r*cos(s),t-.161*r*cos(s)];
    const P=[ray(a,.106,0),ray(a+.173,.357,.039),ray(a,.489,.073*sin(3*a)),ray(a-.173,.36,.053)];
    quad(sun,P,[0,0,1]);quad(sun,P,[0,0,-1]);
  }
  lay('orchardLeaf',crown);lay('orchardVine',vine);lay('orchardAster',daisy);lay('orchardSun',sun);
}

export function orchardGarden(w,f,K){
  plantForms();
  // Keep the public walk, treads and drive free. The soil is tessellated
  // against the measured grade, which drops 39 cm across the front yard.
  const {emit:o,roll}=K;
  const ground=(x,z)=>w.plan.ground.at(...f.at(x,z)).y+.15-f.y;
  const dirt=[],canes=[],lines=[],line=[];
  const b=(x,y,z,w,h,d,c,m=wood,a=0)=>o('box',x,y,z,w,h,d,c,m,a,roll(),116);
  const plant=(x,y,z,w,h,c)=>o('orchardLeaf',x,y-.026,z,w,h,w,shade(c,.71+.52*roll()),leaf,6.28*roll(),roll(),97);
  const bloom=(x,y,z,w,h,c)=>o('orchardAster',x,y,z,w,h,w,c,leaf,roll()*PI*2,roll(),67);
  function sunflower(x,y,z,height,diameter,a){
    o('orchardVine',x,y,z,.594,height,.594,pea,leaf,a,roll(),97);
    o('orchardSun',x,y+height-diameter*.53,z,diameter,diameter,diameter,lemon,leaf,a,roll(),97);
    o('inFruit',x+sin(a)*.015,y+height-diameter*.747,z+cos(a)*.015,
      diameter*.466,diameter*.445,diameter*.243,[.137,.053,.011],stone,a,roll(),97);
  }
  // Kitchen wing. A shallow nursery shelf above the rear half of the
  // soil leaves room for herbs, plant labels and a terracotta crock.
  for(const x of [-5.314,-3.524]){
    b(x,-.235,4.847,.074,.628,.074,cedar);
    b(x,.232,4.927,.076,.063,.412,honey);
  }
  b(-4.414,.286,4.901,2.039,.057,.392,honey);
  for(const [x,s,c] of [[-5.141,.371,poppy],[-4.709,.295,honey],[-4.248,.367,cedar],[-3.721,.247,paper]]){
    o('inPot',x,.343,4.907,s,s*.774,s,c,stone,0,roll(),97);
    const y=.343+s*.667;
    o('inFruit',x,y-.026,4.907,s*.875,.042,s*.875,soil,stone,0,roll(),97);
    plant(x,y,4.907,s*1.157,s*1.188,x< -4?pea:kale);
    if(x< -4.5)bloom(x,y,4.907,s,.402,violet);
    b(x+.035,y-.031,4.908+s*.251,.061,.138,.02,paper);
  }
  for(let j=0;j<6;j++){
    const x=-5.361+j*.389;
    plant(x,-.202,5.342,.5,.44+.196*roll(),j%3?kale:pea);
    if(j%2)bloom(x,-.191,5.332,.387,.536,paper);
  }
  // Lower evergreen mounds and early asters keep the view from the
  // other room open. Concentrate the tallest clump at the end post.
  for(const [x,z,s,c] of [[4.226,4.831,.717,kale],[4.939,4.87,.864,pea],
    [5.647,4.896,.773,[.2,.335,.221]],[6.121,5.14,.576,kale]]){
    plant(x,-.2,z,s,s*.82,c);
    bloom(x,-.201,z,s*.94,s*1.1,x<5.1?poppy:paper);
  }
  for(let j=0;j<7;j++)plant(4.13+.309*j,-.209,5.357,.449,.277+roll()*.153,j%3?[.2,.341,.267]:wine);
  for(let j=0;j<3;j++)o('orchardVine',6.028+j*.088,-.211,4.736+j*.099,
    .452,.89+.194*sin(j*1.975),.493,kale,leaf,3.1*j,roll(),97);
  function mulch(x,z,a,d){
    const ring=(i,k)=>{
      const q=i*PI/9,r=1+.096*sin(q*3+x)+.057*sin(q*5+z);
      const X=x+k*a*sin(q)*r,Z=z+k*d*cos(q)*r;
      return [X,ground(X,Z)+(.068-.098*k*k*k),Z];
    };
    for(let j=0;j<18;j++)for(const [inner,outer] of [[0,.736],[.736,1]])
      quad(dirt,[ring(j,inner),ring(j,outer),ring(j+1,outer),ring(j+1,inner)],[0,1,0]);
  }
  function border(x,z,a,d,n){
    mulch(x,z,a,d);
    for(let j=0;j<n;j++){
      const u=j*2.4,r=Math.sqrt((j+.35)/n)*.873,X=x+a*r*cos(u),Z=z+d*r*sin(u);
      const y=ground(X,Z)+.034,s=.427+.431*roll();
      plant(X,y,Z,s,s*(.447+.484*roll()),[kale,pea,[.151,.239,.102],wine][j%4]);
      if(j%2===0)bloom(X,y,Z,s*.73,.421+.392*roll(),[lemon,poppy,paper,violet][(j/2)%4]);
    }
  }
  function bed(x,z,width,depth,climbing){
    const top=ground(x,z)+.274;
    b(x,top-.438,z,width-.058,.441,depth-.05,soil,stone);
    for(const q of [-1,1]){
      b(x+q*width*.5,top-.366,z,.053,.413,depth+.079,cedar);
      for(let i=0;i<3;i++)b(x,top-.337+.132*i,z+q*depth*.5,width,.127,.052,
        shade(cedar,.879+.279*roll()));
      for(const t of [-1,1])b(x+t*(width*.5-.149),top-.423,z+q*(depth*.5+.033),.069,.523,.069,honey);
    }
    const n=Math.round(width/.4);
    for(let q=0;q<2;q++)for(let j=0;j<n;j++){
      const X=x+width*((j+.484)/n-.5),Z=z+(q-.5)*depth*.453;
      if(climbing&&!q){
        const h=.719+.668*roll();
        o('orchardVine',X,top,Z,.51,h,.457,shade(pea,.828+roll()*.444),leaf,.656*j,roll(),97);
        plant(X,top,Z,.416,.417,kale);
      }else plant(X,top,Z,.467,.234+.122*roll(),q?j%3?pea:wine:kale);
    }
    // The front labels cant a little with use.
    for(let j=0;j<2;j++){
      const X=x+width*(j-.5)*.491,Z=z+depth*.373;
      b(X,top,Z,.043,.323,.026,honey);
      b(X,top+.228,Z+.023,.179,.084,.025,paper,metal,.114*j);
      b(X,top+.264,Z+.04,.124,.019,.007,kale,metal,.114*j);
    }
    if(!climbing)return;
    const span=width*.438;
    const rail=(u,h,d=0)=>[x+u,top+h,z-.324+.109*h+d];
    for(const q of [-1,1]){
      const u=span*q;
      tube(canes,[rail(u,-.046),rail(u,1.667)],.027,6);
      tube(canes,[rail(u,0,.678),rail(u,1.552)],.021,6);
    }
    tube(canes,[rail(-span-.114,1.586),rail(span+.114,1.586)],.024,6);
    for(let i=0;i<9;i++){
      const u=span*((i+1)*.2-1);
      tube(lines,[rail(u,.209),rail(u,1.58)],.007,4);
    }
    for(let i=0;i<6;i++){
      const h=.218+i*.229;
      tube(lines,[rail(-span,h),rail(span,h)],.008,4);
    }
  }
  // A sloping growing plot in front of the kitchen wing. Leave a path
  // behind the beans, leading from the water point to the small berries.
  bed(-4.136,7.087,3.027,1.079,true);
  bed(-2.796,9.291,2.337,1.067,false);
  border(-6.648,7.994,1.158,1.86,19);
  border(-5.238,9.572,1.047,.768,9);
  border(-.788,9.035,.599,1.323,9);
  border(3.596,8.595,.79,1.795,14);
  border(5.302,7.431,1.277,.831,9);
  border(5.508,9.56,1.481,.69,12);
  for(const [x,z,h,s,a] of [[-6.731,7.687,1.986,.318,-.352],[-6.275,8.155,1.555,.292,.417],
    [-6.664,8.513,1.72,.306,.226],[4.655,7.176,1.479,.257,.801],[5.216,7.182,1.858,.316,-.3],
    [5.66,7.331,1.629,.254,.378],[3.413,7.81,1.218,.207,.085]]){
    sunflower(x,ground(x,z),z,h,s,a);
  }
  // A shallow service pad, hose on its fork, and a loose last turn
  // resting in the grass. No attachment to the existing house shell.
  const x=-1.963,z=5.836,y=ground(x,z);
  b(x,y-.122,z,.144,1.115,.145,cedar);
  b(x,y+.863,z+.145,.32,.064,.309,honey);
  b(x,y+.927,z,.181,.048,.187,steel,metal);
  b(x,y+.526,z+.121,.059,.073,.19,bronze,brass);
  for(let j=0;j<=101;j++){
    const a=j*.299,r=.269+.018*sin(2*a);
    line.push([x+sin(a)*r,y+.593+cos(a)*r,z+.108+j*.0014]);
  }
  line.push([x-.336,y+.111,z+.251],[x-.314,y+.02,z+.312]);
  for(let j=0;j<31;j++){
    const t=j/30,X=x-.314+.765*t,Z=z+.312+1.568*t+.181*sin(t*PI*3);
    line.push([X,ground(X,Z)+.017,Z]);
  }
  tube(lines,line,.017,6);
  const [X,Y,Z]=line.at(-1);
  b(X,Y-.019,Z+.084,.056,.054,.207,bronze,brass);
  for(const [mesh,F,c,m,r] of [['orchardSoil',dirt,soil,stone,137],['orchardFrame',canes,honey,wood,137],['orchardTwine',lines,hose,metal,72]]){
    lay(mesh,F);o(mesh,0,0,0,1,1,1,c,m,0,.177,r);
  }
}
