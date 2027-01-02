// Dadaocheng workroom. References (drawers, open split trays, pink papers):
// https://www.travel.taipei/zh-tw/pictorial/article/18469
// Blue-and-white jars, lanterns and counter stools:
// https://www.travelerluxe.com/article/desc/180000919
// https://petit-tw.jp/seng-yuang-yao-hang/
// Arcade dry goods: https://www.robertharding.com/preview/733-1189/dihua-street-sundry-wholesale-goods-market-taipei-city/
// Pharmacy beam and suspension: https://saarland.digicult-museen.net/objekte/10665
// An invented shop, laid out to the site's window, arcade and delivery route.
import {MESH,lay} from '../meshes.js';
import {quad,skin,tube,box} from './under-base.js';
import {wood,brass,metal,stone,china,linen,glow,ink,walnut,honey,bronze,paper,porcelain,steel,shade} from './room-kit.js';
const {PI,sin,cos}=Math, τ=2*PI,turn=-PI/2;
const coal=[.023,.012,.008],elm=[.251,.086,.034],old=[.093,.029,.013],
  blue=[.025,.088,.254],pine=[.017,.134,.122],vermilion=[.655,.047,.013],
  gold=[.743,.421,.091],slip=[.833,.588,.306],rose=[.882,.456,.419],celadon=[.257,.577,.492];
const rates=[120,185,215,137];
const stock=[
  [[.513,.125,.019],[.778,.261,.033]], // curled peel
  [[.151,.165,.04],[.308,.317,.085]], // foliage
  [[.357,.034,.013],[.593,.066,.012]], // dried fruits
  [[.501,.308,.145],[.856,.684,.348]], // root slices
  [[.108,.044,.021],[.273,.103,.077]], // bark
  [[.601,.418,.26],[.871,.754,.532]]
];
function forms(){
  if(MESH.benJar)return;
  let F=[];
  const end=name=>{lay('ben'+name,F);F=[];};
  const circle=(r,y,n)=>Array.from({length:n},(_,j)=>[r*sin(j*τ/n),y,r*cos(j*τ/n)]);
  function turnProfile(name,section,n=10){
    skin(F,section.map(([r,y])=>circle(r,y,n)),section.map(([r,y])=>[0,y,0]));
    end(name);
  }
  // A jar's foot, shoulder and lid share an axis. Painted bands sit on
  // the glaze and the four-petal cobalt blossom turns toward the customer.
  turnProfile('Jar',[[.105,0],[.108,.021],[.127,.04],[.147,.185],[.137,.253],[.103,.293],[.09,.304]],10);
  turnProfile('Lid',[[.106,.299],[.109,.324],[.024,.346],[.025,.361],[.003,.365]],10);
  for(const [y,r,R] of [[.043,.129,.131],[.241,.141,.14],[.264,.131,.121]]){
    const a=circle(r,y,10),b=circle(R,y+.011,10);
    skin(F,[a,b],[[0,y,0],[0,y+.011,0]]);
  }
  end('Band');
  // Keep each petal on a single facet of the tapered body. The two
  // leading facets meet on x=0 and diverge at half a decagon sector.
  const paint=(x,y)=>[x,y,.1284+(y-.04)*.02/.145-Math.abs(x)*Math.tan(PI/10)];
  for(const q of [-1,1]){
    for(const r of [-1,1]){
      const pt=(x,y)=>paint(q*x,.117+r*y);
      quad(F,[pt(.003,.004),pt(.014,.046),pt(.041,.061),pt(.036,.032)],[0,0,1]);
    }
    quad(F,[paint(q*.016,.117),paint(q*.052,.101),paint(q*.068,.117),paint(q*.052,.133)],[0,0,1]);
    quad(F,[paint(0,.108),paint(q*.009,.114),paint(q*.009,.12),paint(0,.126)],[0,0,1]);
  }
  end('Bloom');
  // Number the cabinet and basket tags without a texture per drawer.
  const glyphs=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
  const stroke=([x,y],[X,Y],w,z=0)=>{
    const t=w*.5/Math.hypot(X-x,Y-y),a=(Y-y)*t,b=(x-X)*t;
    quad(F,[[x+a,y+b,z],[X+a,Y+b,z],[X-a,Y-b,z],[x-a,y-b,z]],[0,0,1]);
  };
  for(let i=0;i<10;i++){
    const segs={a:[[-5,22],[6,22]],b:[[6,22],[6,11]],c:[[6,11],[6,0]],d:[[6,0],[-5,0]],e:[[-5,0],[-5,11]],f:[[-5,11],[-5,22]],g:[[-5,11],[6,11]]};
    for(const s of glyphs[i])stroke(...segs[s],2.32);
    end('N'+i);
  }
  // Brushwork for 本草, the two characters on the central fascia.
  for(const [i,letter] of [
    [[-36,14,36,14],[0,42,-2,-43],[-3,13,-19,-8],[-19,-8,-41,-27],[1,13,19,-9],[19,-9,39,-25],[-20,-20,19,-20]],
    [[-41,31,41,31],[-18,43,-16,18],[19,43,17,18],[-25,14,25,14],[-25,16,-25,-14],[25,16,25,-14],[-25,1,25,1],[-25,-11,25,-11],[0,-12,0,-43],[-42,-25,41,-25]]
  ].entries()){
    for(const [x,y,X,Y] of letter)stroke([x,y],[X,Y],5.5);
    end('Mark'+i);
  }
  // Hand-painted board for the outer stand. Prices belong to this fictional
  // shop. The same four numbers appear on the corresponding wicker baskets.
  const strokes={
    甘:["0797","29218189","2484"],
    草:["0898","2927","7977","1686831316","1484","0292","5350"],
    杏:["0797","5954","471504","678594","1383801013"],
    仁:["292605","2620","4888","3191"],
    白:["4937","1787811117","1484"],
    米:["5950","0595","1826","8866","4501","6591"],
    花:["0898","2927","7977","362403","2320","56518192","957443"],
    茶:["0898","2927","7977","563413","567493","2393","5450","2200","7290"],
    元:["1888","0696","35321300","66618193"]
  };
  const letter=(ch,x,y,k)=>{
    for(const path of strokes[ch])for(let i=2;i<path.length;i+=2){
      const v=j=>[x+(+path[j]-4.5)*k,y+(+path[j+1]-4.5)*k];
      stroke(v(i-2),v(i),k*1.041);
    }
  };
  for(const [i,label] of ['甘草','杏仁','花茶','白米'].entries()){
    const y=.18-.12*i;
    letter(label[0],-.156,y,.0081);letter(label[1],-.061,y,.0081);
    letter('元',.191,y,.0069);
  }
  const numerals={a:[-5,22,6,22],b:[6,22,6,11],c:[6,11,6,0],d:[6,0,-5,0],e:[-5,0,-5,11],f:[-5,11,-5,22],g:[-5,11,6,11]};
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
    const u=.073+.051*(j-1),v=.18-.12*i;
    for(const n of glyphs[String(rates[i])[j]]){
      const [x,y,X,Y]=numerals[n];
      stroke([u+.0028*x,v+.0028*(y-11)],[u+.0028*X,v+.0028*(Y-11)],.0087);
    }
  }
  end('Rates');
  // A sample bunch of dried leaves, tied stem-up. The blades alternate
  // about the knot and curl out at their tips.
  for(let i=0;i<12;i++){
    const a=i*τ/12,r=.041+.018*cos(5*a),d=.021+.004*sin(6*a+.7),h=.169+.039*cos(i*4.7);
    const leaf=(k,v,bend=0)=>[(r*k+bend)*cos(a)+v*sin(a),-k*h,(r*k+bend)*sin(a)-v*cos(a)];
    for(const q of [-1,1]){
      const blade=[leaf(0,0),leaf(.42,q*d,.007),leaf(.77,q*.72*d,.016),leaf(1,0,.007)];
      quad(F,blade,[cos(a),0,sin(a)]);
      quad(F,blade,[-cos(a),0,-sin(a)]);
    }
  }
  end('Bunch');
  const front=(l,y,r,Y,z)=>quad(F,[[l,y,z],[r,y,z],[r,Y,z],[l,Y,z]],[0,0,1]);
  front(.079,-.021,.145,.023,.001);
  end('Tag');
  // Stamped brass escutcheon with drop handle, clear of the number tag.
  front(-.033,.019,.033,.037,.004);
  for(const q of [-1,1]){
    quad(F,[[q*.014,.028,.005],[q*.022,.028,.005],[q*.031,-.017,.027],[q*.024,-.017,.027]],[0,0,1]);
    quad(F,[[q*.024,-.017,.027],[q*.031,-.017,.027],[q*.021,-.033,.03],[q*.015,-.026,.03]],[0,0,1]);
  }
  front(-.021,-.033,.021,-.026,.03);
  end('Grip');
  // Repeating lattice on the shadow line of each cabinet.
  for(let j=0;j<9;j++){
    const x=(j-4)*.202;
    for(const q of [-1,1]){
      stroke([x,.099],[x+q*.101,0],.021);
      stroke([x,-.099],[x+q*.101,0],.021);
    }
    front(x-.017,-.017,x+.017,.017,.002);
  }
  end('Lace');
  // Ink studies on the opposite-wall screens. Separate silhouettes for the
  // blade, drybrush veins and fruit retain legibility at room scale.
  for(let kind=0;kind<3;kind++){
    const leaf=[],fruit=[],twig=[];
    for(let stem=0;stem<3;stem++){
      const center=t=>[(stem-1)*(.281*t+.022)+.047*sin(t*5.7+kind),-.504+t*(stem===1?.953:.753)];
      for(let i=0;i<9;i++){
        const [x,y]=center(i/9),next=center((i+1)/9);
        stroke([x,y],next,.011-.0008*i,.001);
        if(i===0)continue;
        const a=.267+.374*sin(kind*3-i)+(i%2===0?.61:0),s=sin(a),c=cos(a)*(i%2===1?-1:1);
        const local=(u,v,z)=>[x+u*c-v*s,y+u*s+v*c,z];
        if(i===8||i%4===0){
          for(let j=0;j<3;j++){
            const u=.044+j*.013,v=(j-1)*.026;
            stroke([x,y],local(u,v,0),.003,.001);
            quad(fruit,[local(u-.018,v,.004),local(u,v+.022,.004),local(u+.021,v,.004),local(u,v-.021,.004)],[0,0,1]);
          }
        }else{
          const length=(.148+.015*kind)*(1.33-i*.051),width=.027+.011*kind;
          for(const q of [-1,1]){
            const G=q===1?leaf:twig;
            quad(G,[local(0,0,.003),local(length*.44,width*q,.003),local(length*.78,width*.69*q,.003),local(length,0,.003)],[0,0,1]);
          }
          stroke([x,y],local(length*.91,0,0),.003,.004);
        }
      }
    }
    end('Ink'+kind);
    F=leaf;end('Leaves'+kind);
    F=twig;end('Vein'+kind);
    F=fruit;end('Fruit'+kind);
  }
  // Rolled bamboo rim, flared sides and a heaped volume. The crown reads
  // through a scatter of curved slivers, leaf fragments or faceted fruit.
  turnProfile('Bin',[[.155,0],[.185,.02],[.217,.132],[.223,.14],[.221,.154],[.209,.157]],12);
  turnProfile('Reed',[[.186,.018],[.192,.034],[.207,.093],[.21,.102]],12);
  turnProfile('Crown',[[.214,.133],[.199,.16],[.128,.194],[.064,.202],[.005,.209]],12);
  for(let kind=0;kind<3;kind++){
    for(let j=0;j<33;j++){
      const r=.187*Math.sqrt((j+.083)/33),x=r*sin(2.4*j),z=r*cos(2.4*j),
        y=.203-.046*(r/.188)**2+.004*sin(j*14),a=(j*3.722)%τ,c=cos(a),s=sin(a),
        at=(u,v,h)=>[x+u*c+v*s,y+h-2.4*(x*(u*c+v*s)+z*(v*c-u*s)),z+v*c-u*s];
      if(kind===0){
        const w=.023+.006*cos(j),d=.011+.003*sin(j);
        quad(F,[at(-w,-d,.014),at(0,-d,.005),at(0,d,.005),at(-w,d,.014)],[0,1,0]);
        quad(F,[at(0,-d,.005),at(w,-d,.017),at(w,d,.017),at(0,d,.005)],[0,1,0]);
      }else if(kind===1){
        const start=at(-.033,0,.004),tip=at(.037,0,.011),crest=at(.004,0,.02);
        for(const q of [-1,1])quad(F,[start,crest,tip,at(.002,q*.017,.004)],[0,1,0]);
      }else{
        const tip=at(0,0,.032);
        const p=[at(-.022,0,.002),at(0,.014,.002),at(.023,0,.002),at(0,-.013,.002)];
        for(let i=0;i<4;i++)quad(F,[p[i],p[(i+1)%4],tip,tip],[0,1,0]);
      }
    }
    end('Goods'+kind);
  }
  // Hanging pans use three lengths of wire per pan, joined above the bowl.
  for(const q of [-1,1]){
    tube(F,[[.003,.015,0],[.16*q,.01,0],[.24*q,0,0]],.006,6);
    tube(F,[[.003,-.019,0],[.16*q,-.011,0],[.24*q,0,0]],.006,6);
    box(F,.118*q-.003,-.014,-.004,.118*q+.003,.012,.004);
    box(F,.24*q-.011,-.009,-.011,.24*q+.011,.011,.011);
  }
  end('Beam');
  turnProfile('Post',[[.053,0],[.053,.022],[.035,.026],[.03,.056],[.018,.067],[.016,.394],[.027,.416],[.031,.471],[.013,.477],[.015,.505],[.002,.514]],12);
  turnProfile('Weight',[[.019,0],[.019,.025],[.016,.035],[.005,.037],[.008,.046],[.003,.049]],8);
  const rim=circle(.101,.027,16),centre=[0,.002,0];
  for(let i=0;i<16;i++){
    const a=rim[i],b=rim[(i+1)%16],P=[a,b,centre,centre];
    quad(F,P,[0,1,0]);
    quad(F,P,[0,-1,0]);
  }
  tube(F,[...rim,rim[0]],.0026,5,true);
  end('Pan');
  for(let i=0;i<3;i++){
    const x=.101*sin(i*τ/3),z=.101*cos(i*τ/3);
    tube(F,[[x,.025,z],[0,.326,0]],.0017,4);
  }
  tube(F,[[0,.325,0],[0,.35,0]],.0028,5);
  end('Chains');
  // Twine bow above a long folded paper packet.
  for(const q of [-1,1])
    tube(F,[[0,0,0],[.049*q,.009,-.024],[.056*q,.013,-.007],[.034*q,.008,.004],[0,0,0],[.038*q,.002,.036],[.043*q,.002,.045]],.0021,4);
  end('Knot');
  // Folded orders on a cream inner sheet, slim strips of the corners tucked in.
  for(const q of [-1,1]){
    const v=[0,.003,q*.012];
    quad(F,[[-.124,0,q*.078],[.124,0,q*.078],v,v],[0,1,0]);
  }
  end('Fold');
  turnProfile('Stamp',[[.027,0],[.024,.017],[.012,.022],[.014,.067],[.026,.083],[.024,.103],[.005,.107]],9);
  turnProfile('Lamp',[[.139,0],[.198,.075],[.198,.374],[.142,.446]],8);
  for(let i=0;i<8;i++){
    const p=(r,y)=>[r*sin(i*τ/8),y,r*cos(i*τ/8)];
    tube(F,[p(.14,0),p(.201,.075),p(.201,.374),p(.143,.446)],.008,5);
  }
  for(const [r,y] of [[.14,.002],[.2,.075],[.2,.374],[.144,.446]]){
    const pts=circle(r,y,8);
    tube(F,[...pts,pts[0]],.011,5,true);
  }
  end('Staves');
}
export function bencaoTrade(K,f){
  forms();
  const emit=(name,x,y,z,w,h,d,c,m,a=0,r=68,t=.476)=>K.emit(name,x,y,z,w,h,d,c,m,a,t,r);
  const b=(x,y,z,w,h,d,c,m=wood,r=68,a=0,t=.476)=>emit('box',x,y,z,w,h,d,c,m,a,r,t);
  const p=(name,x,y,z,c,m=wood,k=1,a=0,r=36,t=.456)=>emit('ben'+name,x,y,z,k,k,k,c,m,a,r,t);
  const cyl=(x,y,z,d,h,c,m=brass,r=36)=>emit('cyl',x,y,z,d,h,d,c,m,0,r);
  const tag=(x,y,z,n,k=1,a=turn)=>{
    const C=cos(a),S=sin(a);
    for(let i=0;i<3;i++){
      const u=(i-1)*.018*k;
      p('N'+Math.floor(n/10**(2-i))%10,x+u*C,y-.011*k,z-u*S,coal,linen,k*.001,a,22);
    }
  };
  const bin=(x,y,z,index,k=1,front=0,n=47)=>{
    const [base,light]=stock[index],a=.53*n;
    p('Bin',x,y,z,honey,wood,k,0,68);
    p('Reed',x,y,z,shade(walnut,1.36),wood,k);
    p('Crown',x,y,z,base,linen,k,a,68);
    p('Goods'+index%3,x,y,z,light,linen,k,a);
    const C=cos(front),S=sin(front);
    const badge=(v,y,w,h,d,c)=>b(x+S*k*v,y,z+C*k*v,w*k,h*k,d*k,c,linen,36,front);
    badge(.211,y+.049*k,.126,.07,.024,vermilion);
    badge(.224,y+.055*k,.112,.058,.004,paper);
    tag(x+S*k*.227,y+.084*k,z+C*k*.227,n,1.52*k,front);
  };
  const jar=(x,y,z,k,mix,a=turn)=>{
    const ground=mix===1?celadon:porcelain,c=mix===2?pine:blue;
    p('Jar',x,y,z,ground,china,k,a,68);
    p('Lid',x,y,z,mix===2?vermilion:c,china,k,a,68);
    p('Band',x,y,z,c,china,k,a);
    p('Bloom',x,y,z,c,china,k,a);
  };

  // Bays are centred on the counter lanterns. Deep drawers pull out above a
  // shadowed plinth. The pull, number and contents all move with that drawer.
  const depth=4.209;
  b(depth,0,-7.784,.536,.141,6.061,old,wood,136);
  b(depth,.141,-7.784,.589,.067,6.231,elm,wood,136);
  b(4.457,.205,-7.784,.051,2.992,6.21,old,wood,136);
  for(let i=0;i<=3;i++){
    const z=-4.692-i*2.061;
    b(4.178,.2,z,.595,2.911,.098,old,wood,136);
    b(3.859,.207,z,.052,2.886,.118,elm,wood,136);
    b(3.829,.219,z,.012,2.862,.025,bronze,brass);
  }
  for(let i=0;i<3;i++){
    const z=-5.7225-i*2.061;
    b(4.205,.206,z,.471,1.209,1.985,coal);
    for(let row=0;row<6;row++)for(let col=0;col<5;col++){
      const u=z+(col-2)*.384,y=.218+row*.198,n=1+i*30+row*5+col;
      const slide=n===52?.389:n===43?.308:0,x=3.904-slide;
      b(x+.036,y,u,.072,.185,.375,shade(elm,.714+(.047*n%.348)),wood,68,0,(n*.751)%1);
      b(x-.004,y+.01,u,.012,.164,.351,shade(honey,.78+.138*sin(n*14)),wood);
      p('Grip',x-.012,y+.09,u,gold,brass,1,turn);
      p('Tag',x-.012,y+.09,u,paper,linen,1,turn);
      tag(x-.014,y+.09,u+.112,n,.94);
      // Book-matched inset to the opposite side of the escutcheon.
      b(x-.011,y+.091,u-.106,.005,.013,.081,old,wood,36);
      if(!slide)continue;
      b(x+.252,y+.004,u,.399,.018,.348,honey);
      for(const q of [-1,0,1])
        b(x+.249,y+.016,u+.164*q,.385,.121,.012,elm);
      b(x+.211,y+.016,u,.014,.121,.32,elm);
      for(let j=0;j<4;j++){
        const X=x+.139+.147*(j%2),Z=u+(j<2?-.082:.082),k=(j+n)%6;
        b(X,y+.023,Z,.124,.101,.139,stock[k][0],linen);
        p('Goods'+k%3,X,y+.074,Z,stock[k][1],linen,.311,j);
      }
    }
    for(const y of [1.408,2.054,2.701]){
      b(4.146,y,z,.644,.052,1.96,elm);
      b(3.816,y+.019,z,.019,.009,1.951,gold,brass);
      if(y>2)b(4.031,y-.018,z,.087,.018,1.911,[1,.595,.219],glow,68,0,1.497);
    }
    for(let col=0;col<5;col++){
      const v=z+(col-2)*.378;
      jar(4.093,1.46,v,1.053+.085*sin(i*3+col),i===1?1:0);
    }
    for(let col=0;col<3;col++)
      jar(4.126,2.106,z+(col-1)*.585,col===1?1.468:1.311,i===1?0:2);
    b(4.043,2.754,z,.309,.339,1.951,i===1?pine:old);
    if(i===1){
      for(const q of [-1,1])b(3.875,2.916+q*.131,z,.035,.016,1.833,gold,brass);
      for(const q of [-1,1])p('Mark'+(q>0?0:1),3.883,2.914,z+.211*q,gold,brass,.00264,turn,68);
    }else p('Lace',3.883,2.917,z,gold,brass,1,turn,68);
    // Soft overhead pools are supplied by the shop shell.
    const X=1.945;
    b(X,2.956,z,.013,.756,.013,ink,metal);
    cyl(X,2.918,z,.102,.071,bronze,brass,68);
    p('Lamp',X,2.49,z,[1,.453,.136],glow,1,0,68,1.79);
    p('Staves',X,2.49,z,old,wood,1,0,68);
    cyl(X,2.483,z,.273,.013,[1,.667,.313],glow,68);
    cyl(X,2.446,z,.049,.045,bronze);
    b(X,2.332,z,.017,.12,.017,vermilion,linen);
  }
  b(4.118,3.09,-7.784,.741,.075,6.327,old,wood,136);
  b(4.107,3.165,-7.784,.769,.041,6.368,elm,wood,136);
  b(4.15,3.206,-7.784,.663,.065,6.314,old);
  f.mark('numbered herb drawers',3.545,-8.168,1.104);

  // Freestanding wainscot on the blank stair side, with a shelf for old
  // order books, a receipt rail and three small specimen illustrations.
  b(-1.296,0,-7.589,.106,2.758,5.676,old,wood,136);
  b(-1.249,.12,-7.589,.103,.735,5.641,pine,wood,136);
  b(-1.119,.855,-7.589,.451,.046,5.727,elm,wood,136);
  b(-1.114,.901,-7.589,.45,.013,5.728,walnut);
  b(-1.22,2.751,-7.589,.256,.073,5.772,elm);
  b(-1.22,2.724,-7.589,.224,.027,5.74,gold,brass);
  for(let i=0;i<6;i++){
    const z=-5.225-i*.949;
    b(-1.099,0,z,.371,.833,.917,pine);
    b(-.906,.111,z,.039,.672,.84,old);
    b(-.883,.136,z,.018,.626,.777,shade(pine,1.29));
    b(-.872,.646,z,.018,.044,.194,bronze,brass);
    b(-1.229,.914,z,.083,1.795,.916,shade(elm,1.2));
  }
  for(let i=0;i<3;i++){
    const z=-5.677-i*1.901;
    b(-1.16,1.043,z,.067,1.498,1.206,pine);
    b(-1.118,1.08,z,.022,1.413,1.137,bronze,brass);
    b(-1.104,1.097,z,.02,1.376,1.102,shade(paper,.925),linen);
    p('Ink'+i,-1.089,1.78,z,old,linen,1,PI*.5,68);
    p('Leaves'+i,-1.089,1.78,z,[pine,stock[1][0],blue][i],linen,1,PI*.5,68);
    p('Vein'+i,-1.08845,1.78,z,[celadon,stock[1][1],steel][i],linen,1,PI*.5,68);
    p('Fruit'+i,-1.089,1.78,z,[vermilion,stock[2][0],honey][i],linen,1,PI*.5,68);
    b(-1.089,1.164,z-.421,.017,.081,.077,vermilion,linen);
    p('Mark'+i%2,-1.077,1.204,z-.421,paper,linen,.00073,PI*.5,36);
    for(let j=0;j<2;j++){
      const Z=z+.726-.284*j;
      for(let k=0;k<3+i%2;k++){
        const Y=.914+.032*k,A=.074*sin(k*7.24+i);
        b(-1.086,Y,Z,.327,.032,.221,[blue,elm,pine][(i+j+k)%3],linen,36,A);
        b(-1.076,Y+.004,Z,.311,.024,.204,paper,linen,36,A);
      }
    }
  }
  b(-1.056,1.794,-8.518,.148,.019,.598,bronze,brass);
  for(let i=0;i<5;i++){
    const z=-8.748+.114*i,y=1.50+.022*sin(i*6.74);
    b(-1.042,y,z,.008,1.798-y,.104,i%2?paper:rose,linen);
    b(-1.029,1.761,z,.023,.068,.031,bronze,brass);
    tag(-1.035,1.719,z,120+i,1.23,PI/2);
    for(let j=0;j<3;j++)b(-1.036,1.689-j*.021,z,.003,.004,.074-j*.008,ink,linen,22);
  }
  f.mark('botanical illustrations',-1.102,-7.578,1.78);

  // Shallow return on the arcade window. Two tiers present the contents to
  // the street, a narrow end basket turns the corner toward the entrance.
  const tiers=[[.695,-3.159],[.919,-3.686]];
  for(const [height,z] of tiers){
    b(2.704,0,z,3.07,.103,.391,old);
    b(2.704,.103,z,3.139,height-.151,.452,pine,wood,136);
    b(2.704,height-.048,z,3.208,.048,.517,elm,wood,136);
    b(2.704,height-.027,z+.258,3.178,.011,.006,bronze,brass);
    for(let i=0;i<6;i++){
      const n=z<-3.5?i+7:i+1,k=(i*5+(n>6?3:2))%6;
      bin(1.405+i*.519,height,z,k,1.047,0,n);
    }
  }
  for(let i=0;i<6;i++)b(1.405+i*.519,.167,-2.928,.444,.398,.016,shade(pine,1.42));
  b(.995,0,-3.548,.208,.741,.593,elm);
  b(.995,.741,-3.548,.261,.055,.606,honey);
  for(let i=0;i<2;i++)jar(.999,.796,-3.391-.305*i,.78,i,turn);
  f.mark('arcade baskets',1.405,-3.686,1.085);

  // Bound brass over pale stone, inset pine panels with tenoned rails.
  b(1.963,0,-7.808,.721,.132,4.789,old,wood,136);
  b(1.963,.12,-7.808,.823,.788,4.902,elm,wood,136);
  b(1.963,.886,-7.808,.9,.043,4.959,old,wood,136);
  b(1.963,.929,-7.808,.96,.049,5.001,[.67,.546,.388],stone,136);
  b(1.48,.935,-7.808,.01,.018,4.992,gold,brass);
  for(let i=0;i<6;i++){
    const z=-5.824-i*.794;
    b(1.53,.198,z,.05,.623,.739,old);
    b(1.503,.234,z,.018,.544,.674,pine);
    b(1.488,.275,z,.015,.462,.598,shade(pine,1.29));
    for(const q of [-1,1]){
      b(1.475,.308,z+q*.263,.013,.394,.012,bronze,brass);
      b(1.476,.506+q*.191,z,.012,.011,.515,bronze,brass);
    }
  }
  // Seal set into the short end of the counter, visible from the arcade.
  b(1.963,.235,-5.342,.707,.543,.038,old);
  b(1.963,.26,-5.314,.65,.49,.021,pine);
  b(1.963,.306,-5.301,.548,.391,.009,bronze,brass);
  b(1.963,.314,-5.294,.529,.373,.009,vermilion);
  for(const q of [-1,1])p('Mark'+(q>0?0:1),1.963+.121*q,.507,-5.285,slip,linen,.00212,0,68);
  for(const z of [-7.237,-8.285]){
    cyl(1.165,.596,z,.359,.048,elm,wood,68);
    cyl(1.165,.644,z,.329,.031,vermilion,linen,68);
    for(const q of [-1,1])for(const r of [-1,1]){
      b(1.165+.096*q,0,z+.096*r,.036,.596,.036,old);
      b(1.165+.096*q,.039,z+.096*r,.039,.044,.039,bronze,brass);
    }
    for(const q of [-1,1]){
      b(1.165,.202,z+.096*q,.174,.026,.023,elm);
      b(1.165+.096*q,.202,z,.023,.026,.172,elm);
    }
  }

  // Twin-pan brass beam on a two-drawer plinth. All quoted dimensions
  // are art dimensions in metres. The small poises descend in size in their case.
  const x=1.967,z=-6.18,y=1.064;
  b(x,.978,z,.31,.015,.765,old);
  b(x,.993,z,.336,.058,.79,elm);
  b(x,1.051,z,.36,.013,.803,walnut);
  for(const q of [-1,1]){
    b(x-.173,1,z+.189*q,.016,.042,.351,honey);
    b(x-.186,1.012,z+.189*q,.018,.018,.034,gold,brass);
  }
  p('Post',x,y,z,gold,brass);
  p('Beam',x,1.496,z,gold,brass,1,turn);
  b(x-.039,1.333,z,.008,.14,.009,bronze,brass);
  b(x-.036,1.325,z,.007,.033,.112,paper,linen);
  for(let i=-3;i<=3;i++)b(x-.041,1.327,z+.015*i,.002,i===0?.018:.008,.002,i===0?vermilion:ink,metal,36);
  emit('disc',x,1.478,z,.039,.039,.098,steel,metal,turn,36);
  emit('disc',x-.051,1.482,z,.031,.031,.015,bronze,brass,turn,36);
  for(const q of [-1,1]){
    p('Chains',x,1.147,z+q*.24,bronze,brass,1,turn);
    p('Pan',x,1.147,z+q*.24,gold,brass);
  }
  p('Weight',x,1.148,z+.24,bronze,brass,1.44);
  p('Goods0',x,1.111,z-.24,stock[3][1],linen,.278);
  const wz=z-.569;
  b(x,.978,wz,.221,.045,.24,walnut);
  b(x,1.023,wz,.199,.004,.221,pine,linen);
  b(x+.114,1.006,wz,.023,.142,.238,old);
  b(x+.1,1.018,wz,.009,.117,.221,pine,linen);
  for(let j=0;j<6;j++){
    const u=x+.046*(j%2===1?-1:1),v=wz+.066*(Math.floor(j/2)-1),k=1.446-j*.123;
    b(u,1.027,v,.055,.002,.055,ink,linen,36);
    if(j!==0)p('Weight',u,1.029,v,gold,brass,k);
  }
  f.mark('beam scale',x,z,1.496);
  f.mark('brass weights',x,wz,1.03);

  function order(x,y,z,i){
    const wrap=i%2?rose:paper;
    b(x,y,z,.253,.067,.161,wrap,linen);
    p('Fold',x,y+.068,z,shade(wrap,.905),linen);
    for(const q of [-1,1]){
      b(x+.127*q,y,z,.004,.071,.005,vermilion,linen);
      b(x,y,z+.081*q,.005,.071,.004,vermilion,linen);
    }
    b(x,y+.071,z,.257,.003,.005,vermilion,linen);
    b(x,y+.071,z,.005,.004,.165,vermilion,linen);
    p('Knot',x,y+.074,z,vermilion,linen);
    b(x-.058,y+.072,z-.041,.064,.002,.037,paper,linen,36,.091);
    b(x-.076,y+.074,z-.04,.018,.001,.018,vermilion,linen,36,.091);
  }
  const sample=(x,y,z,k,a=0)=>{
    b(x,y,z,.286,.002,.265,k%2?rose:paper,linen,36,a);
    p('Goods'+k%3,x,y-.044,z,stock[k][0],linen,.285,a);
    p('Goods'+(k+1)%3,x+.042,y-.021,z-.026,stock[(k+1)%6][1],linen,.161,a+.55);
  };
  // Papers laid out shoulder-to-shoulder, with the filled packets kept on a
  // dark serving tray by the public end. Tiny seals are separate from the inkpad.
  for(let i=0;i<6;i++)sample(1.842+(i%2)*.347,.978,-7.309-Math.floor(i/2)*.35,(i+1)%6,.142*sin(i*27));
  b(1.978,.978,-8.799,.653,.018,.537,old);
  b(1.978,.996,-8.799,.612,.005,.496,pine,linen);
  for(let i=0;i<4;i++)order(1.826+.292*(i%2),1.001,-8.69-.212*Math.floor(i/2),i===2?0:1);
  jar(2.139,.978,-9.767,1.274,2);
  jar(1.796,.978,-9.635,.914,1);
  b(2.084,.978,-5.463,.406,.043,.203,walnut);
  b(2.084,1.021,-5.463,.385,.005,.188,vermilion,linen);
  p('Stamp',2.018,1.026,-5.463,old,wood);
  p('Stamp',2.101,1.026,-5.463,honey,wood,.885);

  // Rear table has an open approach from both sides. Finished orders sit at
  // the end nearest the delivery door while the raw crates stay underneath.
  const tx=2.67,tz=-12.1,top=.88;
  b(tx,.821,tz,2.98,.059,1.06,honey,wood,136);
  b(tx,.728,tz,2.865,.094,.957,elm,wood,136);
  for(const q of [-1,1]){
    for(const r of [-1,1]){
      b(tx+1.319*q,0,tz+.382*r,.111,.729,.113,old);
      b(tx+1.319*q,.028,tz+.382*r,.113,.069,.117,bronze,brass);
    }
    b(tx,.143,tz+.382*q,2.575,.075,.062,elm);
  }
  for(let i=0;i<7;i++)b(tx,.218,tz+(i-3)*.104,2.515,.04,.084,walnut);
  for(let i=0;i<3;i++){
    const X=1.906+.773*i;
    b(X,.258,tz,.68,.363,.536,i===1?pine:elm);
    for(const q of [-1,1]){
      b(X+.248*q,.264,tz,.042,.352,.558,honey);
      b(X,.428,tz+q*.271,.212,.063,.009,coal);
    }
    for(let j=0;j<3;j++)b(X,.279+.137*j,tz,.694,.042,.576,walnut);
    b(X,.494,tz+.272,.172,.061,.01,paper,linen);
    tag(X,.524,tz+.279,i+211,1.64,0);
  }
  b(1.618,top,tz,.681,.009,.801,pine,linen);
  for(let i=0;i<6;i++)order(1.469+i%2*.301,.889,tz+.237*(Math.floor(i/2)-1),i);
  b(2.159,top,tz+.286,.247,.036,.234,elm);
  b(2.159,.916,tz+.286,.222,.004,.207,vermilion,linen);
  p('Stamp',2.144,.92,tz+.286,old,wood,1.074);
  for(let i=0;i<7;i++)
    b(2.214,.88+.008*i,tz-.223,.364,.008,.364,i%2?rose:paper,linen,36,.054*cos(i));
  b(2.926,top,tz,.824,.017,.876,shade(pine,.537),linen);
  bin(2.911,.897,tz,3,1.538,0,24);
  bin(3.706,top,tz-.201,0,1.073,0,41);
  sample(3.631,top,tz+.223,2,-.21);
  p('Stamp',3.975,top,tz+.258,elm,wood,1.21);
  f.mark('pink-paper packing',1.621,-11.85,.94);
  f.mark('sorting basket',2.911,tz,1.164);

  // Return cart in the dead end beyond the stock door. The middle rung
  // provides backing for a removable freight card even when the cart is empty.
  const cartX=-.038,cz=-13.414;
  for(const q of [-1,1]){
    for(const r of [-1,1]){
      const X=cartX+.319*q,Z=cz+.18*r;
      emit('disc',X,0,Z,.124,.124,.036,ink,metal,turn,36);
      b(X,.048,Z,.052,.091,.049,steel,metal);
      b(X,.116,Z,.07,.023,.086,bronze,brass);
    }
    b(cartX+.356*q,.181,cz-.263,.046,1.195,.042,pine,metal);
    b(cartX+.356*q,1.024,cz-.263,.062,.061,.047,gold,brass);
  }
  b(cartX,.139,cz,.817,.051,.61,pine,metal);
  b(cartX,.19,cz,.792,.022,.591,elm);
  b(cartX,1.337,cz-.263,.694,.038,.038,pine,metal);
  b(cartX,1.332,cz-.263,.37,.048,.047,ink,metal);
  b(cartX,1.027,cz-.263,.685,.05,.037,pine,metal);
  b(cartX,1.006,cz-.237,.243,.154,.018,vermilion,linen);
  b(cartX,1.018,cz-.223,.216,.107,.013,paper,linen);
  tag(cartX,1.069,cz-.214,213,2.8,0);
  for(const q of [-1,1]){
    const X=cartX+.177*q;
    cyl(X,.212,cz+.034,.331,.53,q===1?pine:old,metal);
    cyl(X,.742,cz+.034,.339,.049,bronze,brass);
    cyl(X,.791,cz+.034,.313,.012,pine,metal);
    b(X,.377,cz+.187,.141,.221,.041,paper,linen);
    p('Mark0',X,.528,cz+.21,ink,linen,.00108,0,68);
    p('Mark1',X,.439,cz+.21,ink,linen,.00108,0,68);
    b(X,.803,cz+.033,.103,.041,.041,bronze,brass);
  }
  f.mark('tin returns',cartX,cz,.746);

  // Unfinished dispatch slips under the high rear light.
  for(const x of [1.228,3.695])b(x,0,-13.669,.064,1.547,.104,elm);
  b(2.462,1.492,-13.655,2.579,.052,.122,pine);
  b(2.462,.883,-13.655,2.579,.052,.122,walnut);
  for(let i=0;i<6;i++){
    const x=1.426+i*.233;
    b(x,1.112,-13.563,.188,.394,.061,i%3?paper:rose,linen);
    b(x,1.444,-13.521,.062,.072,.027,bronze,brass);
    tag(x,1.379,-13.528,214+i,1.696,0);
    for(let j=0;j<3;j++)b(x-.014,1.303-j*.037,-13.53,.122-j*.017,.009,.006,elm,linen,22);
  }

  // Covered arcade. All timber is carried on four ferruled feet, inside
  // the edge of the square pier and back from the adjoining shopfront sill.
  const stall=4.188,mid=-1.503;
  for(const q of [-1,1]){
    for(const t of [-1,1]){
      const X=stall+.178*q,Z=mid+.835*t;
      b(X,0,Z,.076,.815,.076,elm);
      b(X,.014,Z,.079,.085,.079,bronze,brass);
    }
    b(stall,.154,mid+q*.834,.388,.063,.062,old);
    b(stall+.176*q,.176,mid,.057,.052,1.681,old);
    b(stall,.636,mid+.852*q,.399,.151,.042,elm);
  }
  for(let j=0;j<6;j++)b(stall,.229,mid+(j-2.5)*.26,.413,.028,.244,honey);
  for(let j=0;j<3;j++){
    const Z=mid+.496*(j-1);
    b(stall,.257,Z,.348,.261,.439,j===1?pine:walnut);
    b(stall,.49,Z,.373,.048,.453,elm);
    b(stall-.179,.314,Z,.014,.121,.226,slip,linen);
    p('Mark1',stall-.19,.377,Z+.048,old,linen,.00104,turn);
    p('Mark0',stall-.19,.377,Z-.048,old,linen,.00104,turn);
  }
  b(stall,.631,mid,.406,.155,1.736,pine);
  b(stall,.781,mid,.481,.041,1.81,elm);
  b(stall,.822,mid,.509,.043,1.848,honey);
  b(3.928,.832,mid,.013,.011,1.823,bronze,brass);
  emit('benLace',3.977,.708,mid,.866,.556,1,gold,brass,turn,36);
  const bz=-2.002;
  for(let i=0;i<4;i++){
    const Z=mid+(i-1.5)*.439;
    const y=[.931,.865,.865,.898][i];
    if(y>.866)b(stall,.865,Z,.351,y-.865,.359,walnut);
    const c=[stock[3],stock[5],stock[1],[slip,paper]][i];
    p('Bin',stall,y,Z,honey,wood,.901,0,68);
    p('Reed',stall,y,Z,walnut,wood,.901);
    p('Crown',stall,y,Z,c[0],linen,.901,i,68);
    p('Goods'+[0,2,1,0][i],stall,y,Z,c[1],linen,.913,i+.31);
    if(i===2)p('Goods2',stall,y+.017,Z,[.73,.266,.052],linen,.813,.23);
    b(3.996,y+.047,Z,.024,.065,.139,vermilion,linen,36);
    b(3.983,y+.052,Z,.005,.055,.115,paper,linen,36);
    tag(3.979,y+.079,Z,rates[i],1.811);
  }
  for(const q of [-1,1]){
    b(4.428,.812,bz+q*.245,.05,1.165,.042,old);
    b(4.428,1.134,bz+q*.245,.053,.071,.044,gold,brass);
  }
  b(4.387,1.189,bz,.042,.814,.574,elm);
  b(4.359,1.223,bz,.019,.752,.526,pine);
  b(4.345,1.264,bz,.011,.516,.483,paper,linen);
  b(4.382,2.003,bz,.149,.033,.623,walnut);
  b(4.321,2.037,bz,.025,.012,.578,gold,brass);
  for(const q of [-1,1])p('Mark'+(q>0?1:0),4.344,1.875,bz+q*.107,gold,brass,.00162,turn,68);
  p('Rates',4.337,1.521,bz,ink,linen,1,turn);
  for(let i=0;i<4;i++){
    const y=1.701-i*.12;
    if(i!==3)b(4.338,y-.06,bz,.002,.004,.426,vermilion,linen,36);
  }
  b(4.419,.816,-.719,.054,1.049,.055,old);
  b(4.419,1.865,-1.189,.054,.051,1.084,honey);
  b(4.42,1.742,-.719,.057,.066,.059,gold,brass);
  for(const [i,k] of [1,.84,1.06].entries()){
    const z=-1.483+i*.297,y=1.643-i*.086;
    b(4.408,y,z,.011,1.873-y,.01,bronze,linen,36);
    p('Bunch',4.408,y,z,[pine,honey,stock[1][1]][i],linen,k);
    b(4.408,y-.021,z,.049,.04,.05,vermilion,linen,36);
    b(4.366,y+.02,z-.029,.079,.006,.063,paper,linen,36);
  }
  f.mark('arcade price board',4.34,-2.002,1.62);
}
