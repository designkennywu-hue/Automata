// Residents' garden. Singapore reference: planted, timber-lined seating
// alcoves on the CapitaSpring Green Oasis terraces, and window-side tables.
// https://xtra.com.sg/blogs/projects/capitaspring
// https://www.capitaland.com/sg/en/lease/commercial-space-listing/capitaspring.html
// Shallow canopy trees, curved upholstery and library are designed for
// the smaller section of this enclosed housing floor.
import {MESH,lay} from '../meshes.js';
import {artwork} from './room-art.js';
import {quad,tube} from './under-base.js';
import {shade,walnut,honey,bronze,brass,linen,wood,stone,metal,ink,paper,glow,china} from './room-kit.js';
const {PI,sin,cos}=Math;
const teak=[.408,.186,.068],rose=[.641,.203,.134],fern=[.035,.184,.095],
  lagoon=[.041,.21,.209],plum=[.247,.059,.109],iris=[.064,.113,.207],
  straw=[.768,.427,.088],silk=[.801,.721,.566],birch=[.632,.399,.216];
const polar=(a,r,h)=>[r*sin(a),h,-r*cos(a)];
function forms(){
  if(MESH.inSkyBole)return;
  // Sweep the timber, planter, welt and upholstery along the same arc.
  // The lower radius faces the reader. All dimensions here are metres.
  const carcass=[],ribs=[],velvet=[],piping=[],soil=[],cap=[];
  function run(F,P,n=40,l=-1.047,r=1.047){
    const pt=(j,k)=>polar(l+(r-l)*j/n,...P[k]);
    for(let j=0;j<n;j++)for(let i=0;i<P.length;i++){
      const k=(i+1)%P.length,a=l+(r-l)*(j+.5)/n;
      const dr=P[k][0]-P[i][0],dh=P[i][1]-P[k][1];
      quad(F,[pt(j,i),pt(j+1,i),pt(j+1,k),pt(j,k)],[sin(a)*dh,dr,-cos(a)*dh]);
    }
    for(const j of [0,n]){
      const a=j?r:l,s=j?1:-1;
      for(let k=1;k<P.length-1;k++){
        const q=pt(j,k+1);
        quad(F,[pt(j,0),pt(j,k),q,q],[s*cos(a),0,s*sin(a)]);
      }
    }
  }
  const rect=(dest,u,y,X,Y,n,l,r)=>run(dest,[[u,y],[u,Y],[X,Y],[X,y]],n,l,r);
  rect(carcass,1.539,.004,2.378,.306);
  rect(carcass,2.018,.301,2.389,.827);
  // Recess the soil at the cut ends and overhang the cap by 9 mm.
  // Sharing the timber cut plane made both end returns flicker.
  rect(soil,2.076,.82,2.341,.84,40,-1.04,1.04);
  rect(cap,2.006,.817,2.077,.864,40,-1.051,1.051);
  rect(cap,2.34,.815,2.407,.864,40,-1.051,1.051);
  rect(cap,1.466,.278,2.041,.323,40,-1.053,1.053);
  rect(piping,1.469,.263,1.489,.277);
  for(let i=0;i<54;i++){
    const t=-1.042+i*2.089/54;
    rect(ribs,1.513,.036,1.543,.266,1,t,t+.0328);
  }
  for(let i=0;i<6;i++){
    const l=-1.044+.348*i;
    run(velvet,[[1.456,.329],[1.424,.352],[1.418,.422],[1.446,.462],[1.732,.475],
      [1.947,.459],[1.979,.397],[1.968,.329]],8,l,l+.344);
    run(velvet,[[1.896,.455],[1.954,.791],[1.971,.836],[2.02,.846],[2.041,.816],[2.015,.452]],8,l,l+.344);
  }
  rect(piping,1.416,.388,1.424,.4);
  for(const [key,F] of Object.entries({Timber:carcass,Battens:ribs,Back:velvet,Welt:piping,Earth:soil,Rim:cap}))
    lay('inSky'+key,F);

  // Asplenium nidus in the planter beds: overlapping, arched blades
  // with a rippled edge and a contrasting dark central rib.
  // https://www.nparks.gov.sg/florafaunaweb/flora/1/5/1541
  // https://biodiversitysg.nparks.gov.sg/our-biodiversity/ferns/bird-s-nest-fern/
  const move=(p,a,r,y)=>[p[0]+r*cos(a),p[1]+y,p[2]+r*sin(a)];
  function leaf(F,rib,start,angle,length,width,rise,arch,bend,n){
    const p=(t,s)=>{
      const a=angle+bend*t,h=rise*t+sin(t*PI)*arch;
      const mid=move(start,a,length*(.65*t+.35*t*t),h);
      const w=width*(.027+.973*Math.pow(Math.max(0,sin(t*PI)),.71));
      const roll=.23+.26*sin(t*6+angle)+.22*sin(t*14+bend);
      return move(mid,a+PI/2,w*s,Math.abs(s)*w*(.25+roll*s));
    };
    const cross=(a,b,c,d)=>{
      const [x,y,z]=a.map((v,i)=>v-b[i]),[u,v,w]=c.map((val,i)=>val-d[i]);
      const N=[y*w-z*v,z*u-x*w,x*v-y*u],len=Math.hypot(...N)||1;
      return N.map(k=>k/len);
    };
    const G=Array.from({length:n+1},(_,i)=>[-1,0,1].map(s=>{
      const t=i/n;
      return {p:p(t,s),n:cross(p(t,s+.28),p(t,s-.28),
        p(Math.min(1,t+.034),s),p(Math.max(0,t-.034),s))};
    }));
    for(let i=0;i<n;i++){
      for(let j=0;j<2;j++){
        const q=[G[i][j],G[i][j+1],G[i+1][j+1],G[i+1][j]];
        F.push({P:q.map(a=>a.p),N:q.map(a=>a.n)});
        q.reverse();
        // A softer underside to keep the canopy readable against glazing.
        F.push({P:q.map(a=>a.p),N:q.map(a=>a.n.map((v,k)=>k===1?.26-v*.72:-v*.84))});
      }
      if(rib){
        const r=(j,s)=>G[j][1].p.map((v,k)=>v+.0018*G[j][1].n[k]+
          s*.003*(1-j/n*.84)*[-sin(angle),0,cos(angle)][k]);
        const P=[r(i,-1),r(i,1),r(i+1,1),r(i+1,-1)];
        quad(rib,P,G[i][1].n);
        quad(rib,P.map((q,j)=>q.map((v,k)=>v-.0036*G[i+(j>1?1:0)][1].n[k])),G[i][1].n.map(v=>-v));
      }
    }
  }
  const bark=[],fans=[[],[],[]];
  for(let i=0;i<3;i++){
    const a=i*2.094,b=[.035*cos(a),0,.035*sin(a)],fork=move(b,a,.108,.739+.076*i);
    tube(bark,[b,move(b,a-.55,.089,.353),fork],t=>.037-.014*t,8);
    for(let j=0;j<6;j++){
      const t=a+(j-2.5)*.447,u=t+.47*sin(j*2+i),tip=move(fork,t,.286+.127*sin(2*j),.886-.071*j);
      const branch=[fork,move(fork,t+.387,.182,.326),tip];
      for(let k=0;k<4;k++){
        const o=move(tip,u,k*.067,.07*k-.011*k*k);
        if(k)branch.push(o);
        for(const q of [-1,1]){
          const m=k*3.3+i+j*7.5+q;
          leaf(fans[(j+k+i+(q>0?1:0))%3],null,o,u+q*(1.54-.373*k+.22*sin(m)),
            .237+.051*sin(m),.051+.014*cos(m),.127*sin(m*2.03),.072+.027*cos(m),.244*cos(m),5);
        }
      }
      tube(bark,branch,q=>.015-.013*q,5);
    }
  }
  lay('inSkyBole',bark);
  fans.forEach((F,i)=>lay('inSkyLeaf'+i,F));
  for(let k=0;k<2;k++){
    const green=[],rib=[];
    leaf(green,rib,[0,0,0],PI/2,k?.337:.718,k?.089:.109,k?.797:.231,k?.128:.369,k?.38:-.174,9);
    lay('inSkyNest'+k,green);lay('inSkyRib'+k,rib);
  }
  // A spread draped over the binding with a loose red silk marker.
  const page=[],inked=[],ribbon=[];
  for(const q of [-1,1]){
    const p=(t,z,off=0)=>[q*(.001+.153*t),.015+.024*sin(t*PI*.89)+off,z];
    for(let j=0;j<12;j++){
      const a=j/12,b=(j+1)/12;
      quad(page,[p(a,-.105),p(b,-.105),p(b,.105),p(a,.105)],[0,1,0]);
      for(const side of [-1,1]){
        const z=side*.105;
        quad(page,[[q*(.001+.153*a),.003,z],[q*(.001+.153*b),.003,z],p(b,z),p(a,z)],[0,0,side]);
      }
      if(j<1||j>10)continue;
      for(let k=0;k<13;k++){
        const z=.082-.013*k;
        if((k+j)%14===0&&j>=9)continue;
        quad(inked,[p(a,z,.0011),p(b,z,.0011),p(b,z+.0024,.0011),p(a,z+.0024,.0011)],[0,1,0]);
      }
    }
    quad(page,[p(1,-.105),p(1,.105),p(1,.105,-.02),p(1,-.105,-.02)],[q,0,0]);
  }
  for(const [z,y,Z,Y] of [[.084,.034,.106,.034],[.106,.034,.119,.003],[.119,.003,.166,.001]])
    quad(ribbon,[[.028,y,z],[.039,y,z],[.039,Y,Z],[.028,Y,Z]],[0,1,0]);
  lay('inSkySpread',page);lay('inSkyType',inked);lay('inSkySilk',ribbon);

}
export function garden(K,f){
  forms();
  const {b,cyl,emit,lit,point}=K;
  const fabric=(x,y,z,w,h,d,c,a=0)=>emit('inSeat',x,y,z,w,h,d,c,linen,a);
  function shadeLight(x,z,h,r){
    cyl(x,h+.136,z,.015,3.18-h,ink);
    cyl(x,3.269,z,.138,.048,bronze,brass);
    emit('inShade',x,h,z,r,.223,r,teak,wood);
    emit('cyl',x,h-.008,z,.871*r,.022,.871*r,[1,.749,.441],glow,0,1.702);
    cyl(x,h+.222,z,.053,.047,bronze,brass);
  }
  function rosette(x,z,size,n,a){
    for(let k=0;k<n;k++){
      const t=2.399*k+a,i=k%3===1?1:0,s=size*(.82+.29*sin(t*4.53));
      const w=s*(.847+.341*cos(t*2.18)),u=x+.042*sin(t),v=z+.042*cos(t);
      const col=[[.158,.418,.088],[.297,.521,.107],[.058,.232,.078],[.091,.311,.134]][k%4];
      emit('inSkyNest'+i,u,.825,v,w,s,.72*s,shade(col,1+.18*sin(t)),8207,t);
      emit('inSkyRib'+i,u,.825,v,w,s,.72*s,[.164,.109,.034],wood,t,.45,24);
    }
  }
  function tree(x,z,s,a){
    cyl(x,.005,z,.708,.092,walnut,wood);
    emit('inPot',x,.064,z,.881,.74,.881,lagoon,china);
    cyl(x,.776,z,.878,.042,bronze,brass);
    cyl(x,.818,z,.81,.028,ink,stone);
    emit('inSkyBole',x,.834,z,s,s,s,walnut,wood,a);
    for(let j=0;j<3;j++)emit('inSkyLeaf'+j,x,.834,z,s,s,s,
      [[.075,.271,.119],[.241,.458,.086],[.127,.367,.095]][j],8207,a);
    rosette(x,z,.513,15,a);

  }
  // Continuous backdrop and slatted acoustic returns; the viewing side
  // remains clear of the glass. Centre tree sits between the two arcs.
  b(.401,.046,-25.91,10.633,3.217,.123,lagoon);
  for(let i=0;i<47;i++){
    const x=.38+(i-23)*.222;
    b(x,.069,-25.81,.048,3.186,.108,shade(teak,.71+.18*cos(i)));
  }
  for(let j=0;j<3;j++)lit(.393+(j-1)*3.461,2.987,-25.741,3.397,.027,.023,[1,.613,.284],1.1);
  tree(-4.14,-25.154,.707,.56);
  tree(.03,-24.883,1.059,1.194);
  tree(4.892,-24.481,.935,-.23);
  for(const [x,tint] of [[-2.21,rose],[2.295,lagoon]]){
    const z=-22.951;
    for(const [name,c,m] of [['Timber',walnut,wood],['Battens',teak,wood],['Back',tint,linen],
      ['Welt',birch,linen],['Earth',ink,stone],['Rim',honey,wood]])
      emit('inSky'+name,x,0,z,1,1,1,c,m,0,.459,74);
    for(let j=0;j<12;j++){
      const a=(j-5.5)*.172,r=2.208+.033*cos(7*j);
      rosette(x+r*sin(a),z-r*cos(a),.756+.139*sin(9*j+x),8,x*.332+j*1.863);
    }
    for(const q of [-1,1]){
      const a=q*.679;
      fabric(x+1.81*sin(a),.44,z-1.81*cos(a),.421,.345,.174,q>0?straw:paper,-a);
      // Tea on a shared tulip table, individual reading ledges opposite.
      if(x>0){
        if(q>0)continue;
        const v=-23.918;
        cyl(x,.002,v,.553,.046,ink);
        cyl(x,.048,v,.102,.518,bronze,brass);
        cyl(x,.56,v,.764,.085,teak,wood);
        cyl(x,.641,v,.835,.037,silk,stone);
        cyl(x,.678,v,.443,.027,walnut,wood);
        emit('inJar',x,.705,v,.172,.204,.163,lagoon,china);
        for(const sign of [-1,1]){
          cyl(x+sign*.268,.679,v+.081,.195,.017,rose,china);
          K.mug(x+sign*.268,.696,v+.081,paper);
        }
        continue;
      }
      const u=x+q*.554,v=-23.927;
      cyl(u,.004,v,.379,.037,ink);
      cyl(u,.039,v,.065,.573,bronze,brass);
      cyl(u,.593,v,.522,.033,honey,wood);
      cyl(u,.624,v,.539,.037,silk,stone);
      if(q<0)K.mug(u,.661,v,lagoon);
      else{
        b(u,.661,v,.321,.005,.221,iris,linen,.117);
        for(const [name,c] of [['Spread',paper],['Type',ink],['Silk',rose]])
          emit('inSky'+name,u,.664,v,1,1,1,c,linen,.117,.48,28);
      }
    }
    shadeLight(x,-24.144,2.024,.571);
    point(x,2.196,-23.148,4.073,[1,.805,.567],1.3);
  }
  // Reading nook. Shelves face east. Cut the bays at the wall return so
  // the west doorway and the straight secondary approach stay clear.
  b(-4.896,.078,-18.941,.088,2.509,2.634,walnut);
  for(let j=0;j<4;j++)b(-4.679,.052,-20.239+j*.864,.361,2.558,.036,teak);
  for(let i=0;i<7;i++){
    const h=.14+.396*i;
    b(-4.691,h,-18.94,.379,.033,2.62,honey);
    if(i===6)continue;
    for(let j=0;j<3;j++){
      const z=-19.806+j*.864;
      if(i===3&&j===1||i===1&&j===0){
        K.plant(-4.651,h+.033,z,.17,lagoon);
        continue;
      }
      const n=4+((i+3*j)%4);
      for(let k=0;k<n;k++){
        const colour=[iris,paper,rose,fern,straw,plum][(i+j*3+k*5)%6];
        const s=.208+.044*cos(i+k*.7)+.013*j,u=-4.697+.021*sin(3*k+i);
        b(u,h+.033,z-.351+k*.068,.218,s,.063,colour,linen);
        b(u+.112,h+s-.015,z-.351+k*.068,.009,.009,.043,bronze,brass);
      }
      if(i%2===0)for(let k=0;k<3;k++)b(-4.671,h+.033+.028*k,z+.242,.213,.027,.262,
        [paper,iris,straw][k],linen,.043*k);
    }
  }
  lit(-4.493,2.494,-18.941,.019,.031,2.526,[1,.703,.316],1.24);
  // Ribbed wall, book ledge and two original prints above the reading sofa.
  b(-1.614,.103,-17.582,5.324,1.259,.081,[.126,.244,.222]);
  b(-1.614,1.362,-17.679,5.33,.048,.269,honey);
  for(const q of [-1,1])artwork(emit,{type:'office',variant:1},{wood,linen,brass,china,stone},
    -.556+.59*q,1.584,-17.577,.872,1.009,q===1?rose:lagoon,PI,q>0?1:2,.43);
  for(let j=0;j<4;j++)K.books(-3.988+j*.428,1.41,-17.706,4,true);
  // Rounded rug and continuous seat with separate bolsters and pillows.
  emit('cyl',-.477,.002,-19.36,3.898,.017,2.969,plum,linen);
  emit('cyl',-.477,.019,-19.36,3.628,.006,2.717,shade(rose,.82),linen);
  b(-.581,.003,-18.251,2.64,.099,.764,walnut);
  fabric(-.581,.071,-18.251,2.918,.319,.969,iris);
  fabric(-.581,.332,-17.918,2.804,.576,.228,lagoon);
  for(const q of [-1,1]){
    fabric(-.581+q*.674,.366,-18.324,1.313,.152,.723,[.103,.294,.302]);
    fabric(-.581+q*1.342,.342,-18.292,.198,.341,.84,lagoon);
    fabric(-.581+q*.903,.488,-18.117,.466,.36,.215,q>0?straw:rose,.268*q);
  }
  const u=-.41,v=-19.553;
  for(const q of [-1,1])emit('inStool',u+.341*q,.025,v,.356,.381,.481,teak,wood);
  emit('inSeat',u,.396,v,1.447,.072,.732,birch,stone);
  for(const q of [-1,1]){
    const px=u-.183+.086*q;
    b(px,.467,v,.168,.024,.239,paper,linen);
    b(px,.491,v-.06,.131,.003,.071,q<0?lagoon:plum,linen);
    for(let j=0;j<7;j++)b(px,.491,v+.007+j*.012,.107+.017*sin(j*4),.003,.004,ink,linen);
  }
  K.mug(u+.441,.467,v+.051,rose);
  shadeLight(-.41,-19.58,2.202,.587);
  point(-1.753,2.349,-19.27,4.762,[1,.781,.565],1.492);
  // Standing/reading shelf tucked into the glass edge, clear of the bend.
  b(5.457,1.003,-19.826,.548,.069,3.247,honey);
  for(const z of [-21.259,-19.862,-18.363]){
    b(5.494,.008,z,.388,1.006,.052,walnut);
    cyl(4.798,.005,z+.086,.389,.049,ink);
    cyl(4.798,.052,z+.086,.071,.636,bronze,brass);
    emit('inStool',4.798,.682,z+.086,.404,.103,.404,rose,linen);
  }
  b(5.415,1.072,-20.361,.272,.021,.337,iris,linen);
  K.mug(5.382,1.072,-19.608,lagoon);
  point(4.412,2.678,-20.337,3.722,[.812,.928,1],.962);
  f.mark('garden banquette',2.295,-24.61,.47);
  f.mark('reading table',u,v,.467);
  f.mark('residents library',-4.513,-19.778,1.41);
  f.mark('skyline ledge',5.445,-19.902,1.072);
}
