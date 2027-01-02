// Mill Road. The sizes are model choices for this run of plots.
// Restelo, Rua Fernão Mendes Pinto 42. Loggias, pale stone and green blinds.
// https://search.savills.com/pt/pt/imovel-pormenor/pt1149l146066
// Alvalade, Rua Duarte Lobo. Boxed window heads and deep garden openings.
// https://www.idealista.pt/imovel/34945304/
// Horizontal rooms and tall stair pane on a 1960s Alvalade villa.
// https://www.jamesedition.com/real_estate/lisboa-portugal/charming-villa-in-alvalade-for-sale-13559102
import {B,W} from './ring-look.js';

const iron=[.029,.033,.03],lime=[.696,.633,.516],brass=[.496,.291,.076],
  lioz=[.48,.386,.286],oak=[.258,.133,.056],slate=[.097,.125,.132],
  glaze=[.034,.049,.054],azure=[.021,.061,.188];
const {PI,min,max}=Math;

export function millFront(H,G,plan){
  const {st,kind,door:C,eaves:E,ground:F,openHome}=plan;
  const L=G.l,loggia=kind==='loggia',loft=kind==='loft',pair=kind==='pair',
    hip=kind==='hip',store=kind==='store',wood=st.wood,trim=loft?B.white:B.cream,
    body=hip?W.cream:st.wall;
  const bar=(u,w,y,h,o,id=trim,from=0)=>H.bar(G,u-w*.5,u+w*.5,y,y+h,from,o,id);
  // Each mesh, spatial cell and distance band is a separate draw.
  // Share the street kit's existing bands across all five houses.
  const solid=(u,o,y,w,h,d,c,m='plain',near=130)=>H.set('box',G,u,o,y,w,h,d,m,c,{near});
  const hardware=(u,o,y,w,h,d,c=iron)=>solid(u,o,y,w,h,d,c,'plain',130);
  const roofLine=E-.422,high=min(roofLine,F+2.393);
  // Widths are rough openings. A purpose-made projecting timber sash
  // and set-back glazing occupy a cut in the plaster, not a wall decal.
  const bottom=[],upper=[];
  const bay=(row,x,w,y,Y,n=2,flags={})=>row.push({x,w,y,Y,n,...flags});
  const spacing=loft?L*.301:hip?L*.318:L*.284;
  bay(bottom,C,store?1.326:1.174,0,store?2.517:2.443,1,{entry:true});
  for(const q of [-1,1]){
    const u=C+q*spacing;
    if(store){
      bay(bottom,u,min(L*.302,3.172),.587,2.504,q>0?4:3,{display:true});
      bay(upper,u,1.361,F+.807,high,2,{shut:true});
    }else if(loft){
      bay(bottom,u,1.428,.811,2.401,2,{shut:true});
      bay(upper,u,1.275,F+.732,high,2,{shut:true});
    }else if(hip){
      bay(bottom,u,1.944,.773,2.427,3,{box:true});
      bay(upper,u,1.337,F+.76,high,2,{box:true});
    }else if(pair){
      bay(bottom,u,2.139,.732,2.446,3,{box:true});
      bay(upper,C+q*L*.253,1.576,F+.062,high,2,{french:true,shut:true});
    }else{
      bay(bottom,u,min(2.448,L*.247),.618,2.505,3);
      bay(upper,u,1.627,F+.493,high,2,{shut:true});
    }
  }
  if(pair)bay(upper,C,.789,F+.316,high-.193,1,{stair:true});
  else if(store)bay(upper,C,1.085,F+.793,high,2);
  else if(loft)bay(upper,C,1.269,F+.593,high+.051,2,{shut:true});
  else bay(upper,C,hip?1.679:1.572,F+.063,high,2,{french:true});

  // The room lining, clear panes and collision use the actual builder openings.
  if(openHome)plan.openings=[...bottom,...upper].map(o=>({...o,x:o.x-C}));
  // Jamb returns reach the glass plane. Each strip stops at the next
  // opening. The opposite reveal is a short wall with its own normal.
  function cut(row,low,cap){
    let last=0;
    for(const opening of row.sort((a,b)=>a.x-b.x)){
      const {x,w,y,Y,entry}=opening,l=x-w/2,r=x+w/2;
      H.wall(G,last,l,low,cap,body);
      if(y>low)H.wall(G,l,r,low,y,body);
      H.wall(G,l,r,Y,cap,body);
      last=r;
      const setback=entry?.105:opening.display?.125:.092;
      for(const [u,q] of [[l,1],[r,-1]]){
        const A=G.at(u,0,0),D=G.at(u,-setback,0),P=G.at(u-q,0,0);
        const side=H.facing([A[0],A[2]],[D[0],D[2]],[P[0],P[2]]);
        H.wall(side,0,setback,y,Y,body);
      }
      H.lid(G,l,r,-setback,0,Y,trim);
      if(!entry)H.lid(G,l,r,-setback,0,y,B.stone,1);
      if(entry)portal(opening);
      else windows(opening,setback);
    }
    H.wall(G,last,L,low,cap,body);
  }
  function portal({x,w,Y}){
    if(!store&&!openHome)H.set('ringdoor',G,x,-.103,.039,w,2.085,.116,'plain',st.door,{near:900});
    bar(x,w+.129,0,.043,.193,B.stone,-.109);
    const pane=2.126;
    H.set('ringpane',G,x,-.091,pane,w,Y-pane,1,'pane',glaze,{seed:.337,near:1500});
    for(const s of [-1,1]){
      const X=x+s*(w*.5+.071);
      bar(X,.139,.002,Y+.094,.107,trim);
      bar(X,.175,.004,.376,.146,B.stone);
      hardware(x+s*.163,-.046,pane,.021,Y-pane,.097,st.sash);
      // The upper field sits on the timber door leaf, above the low panels.
      if(!store&&!openHome)hardware(x+s*w*.189,-.033,1.386,w*.322,.51,.037,st.door);
    }
    bar(x,w+.026,2.071,.079,.035,wood,-.097);
    bar(x,w+.32,Y-.012,.153,.127,trim);
    if(!loggia)bar(x,w+.511,Y+.112,.079,store?.332:.26,store?wood:B.white);
    if(!store&&!openHome){
      hardware(x+w*.312,.005,.854,.067,.281,.081,brass);
    hardware(x+w*.312,.071,.923,.028,.176,.058,iron);
    hardware(x,.012,.818,.288,.054,.047,brass);
      hardware(x,.04,.838,.254,.014,.012);
    }
    const plate=x+w*.5+.328;
    hardware(plate,.015,1.375,.154,.216,.034,azure);
    hardware(plate,.035,1.387,.127,.192,.013,lime);
    H.set('disc',G,plate,.049,1.451,.06,.06,.019,'plain',azure,{near:130});
    const u=x-w*.5-.341;
    hardware(u,.075,1.975,.089,.093,.161);
    H.set('cyl',G,u,.149,1.731,.129,.265,.129,'plain',lime,{near:130});
    for(const h of [1.723,1.977])hardware(u,.153,h,.167,.039,.158);
  }
  function windows({x,w,y,Y,n,display,shut,box,french,stair},setback){
    const h=Y-y,l=x-w/2,d=display?.168:.018,paint=display?wood:trim,
      t=display?.106:.071;
    if(!display&&!openHome)H.set('ringpane',G,x,-setback,y,w,h,1,'pane',glaze,{near:1500,seed:display?1.28:.217+.61*x/L});
    for(let k=0;k<=n;k++){
      const X=l+t*.5+k*(w-t)/n;
      const b=k===0||k===n?t:t*.703;
      solid(X,(d-setback)/2,y,b,h,d+setback,display?oak:st.sash,'plain',520);
    }
    const transom=stair?y+h*.54:display?Y-.409:french?Y-.391:Y-.327;
    for(const [a,b] of [[y,.081],[transom,.056],[Y-.081,.081]])
      bar(x,w-.008,a,b,d+.007,paint,-setback+.008);
    if(french)bar(x,w-.05,y+.256,.047,d+.004,paint,-.057);
    if(stair)for(const t of [.245,.773])bar(x,w-.061,y+h*t,.033,.032,trim,-.037);
    // Limestone lip and an upper drip course. The door sill touches
    // the balcony. The shutter leaves stay outside the jamb trims.
    if(!french)bar(x,w+.26,y-.092,.091,display?.335:.185,display?wood:B.stone,-.041);
    bar(x,w+.16,Y,.104,display?.299:box?.238:.109,paint);
    if(box||display)for(const q of [-1,1])
      bar(x+q*(w*.5+.055),.11,y-.019,h+.02,display?.211:.124,paint);
    if(box)bar(x,w+.215,Y+.101,.044,.264,B.white);
    if(shut)H.set('ringshutters',G,x,.037,y-.013,w,h+.025,.065,'plain',st.shut||st.door,{near:520});
    if(display)toolWindow(x,w,y,n);
  }
  // Shelves built into the repair shop's deep light boxes. The tool
  // handles sit beyond the rail. Heads differ on opposite sides.
  function toolWindow(x,w,y,n){
    if(n===3){
      for(const q of [-1,1])solid(x+q*w/3,-.297,y+.643,w/3-.071,.041,.252,oak);
    }else solid(x,-.297,y+.643,w-.142,.041,.252,oak);
    for(let j=0;j<n;j++){
      const U=x+w*((j+.5)/n-.5)+(n===3?.115:.074)*(j===1?1:-1);
      const centre=n===3&&j===1;
      if(!centre){
        const handle=n===3?.747:.617;
        solid(U,-.284,y+.679,.03,handle,.032,oak);
        if(n===3){
          hardware(U,-.277,y+1.297,.168,.219,.042,slate);
          hardware(U,-.254,y+1.449,.187,.059,.05,iron);
        }else{
          hardware(U,-.280,y+1.263,.297,.041,.046);
          for(const t of [-.109,-.041,.041,.109])hardware(U+t,-.282,y+1.283,.014,.132,.021,slate);
        }
      }
      const count=j===1&&n!==3?3:2;
      const plinth=x+w*((j+.5)/n-.5);
      for(let i=0;i<count;i++)solid(plinth,-.290,y+.079+i*.106,.359-i*.027,i===2?.101:.103,.192,i%2?oak:lioz);
    }
    solid(x,-.181,y+.808,w-.214,.032,.03,iron);
  }

  function terrace(x,w,depth){
    const a=x-w/2,b=x+w/2;
    bar(x,w+.192,F-.191,.185,depth,B.cream);
    bar(x,w+.216,F-.043,.071,depth+.018,B.white);
    const n=Math.ceil(w/1.38),e=depth-.094;
    for(let i=0;i<n;i++){
      const u=a+w*(i+.5)/n;
      H.set('ringrail',G,u,e,F+.037,w/n,1.004,1,'plain',iron,{near:520});
    }
    for(let i=0;i<=n;i++){
      const u=a+w*i/n;
      solid(u,e,F+.025,.046,1.053,.047,iron);
      hardware(u,e,F+.117,.067,.071,.064,brass);
    }
    for(const u of [a,b]){
      H.set('ringrail',G,u,e/2,F+.035,e,.997,1,'plain',iron,{turn:PI/2,near:520});
      if(!loggia)H.set('ringcorbel',G,u,.001,F-.482,.142,.298,e-.079,'stone',lioz,{near:260});
    }
    bar(x,w+.085,F+1.043,.048,e+.04,B.iron,e-.034);
  }
  function veranda(){
    const w=L-.858,a=C-w*.5,b=C+w*.5;
    terrace(C,w-.159,1.126);
    // A broad slab carried by four slim posts with a masonry base.
    // The middle bay is the entrance, well clear of both inner posts.
    for(const u of [a+.106,C-1.264,C+1.264,b-.106]){
      solid(u,.879,.003,.371,.541,.361,lioz,'stone',520);
      solid(u,.879,.516,.413,.081,.412,lime,'stone',520);
      solid(u,.879,.586,.228,F-.832,.229,lime,'plaster',520);
      solid(u,.879,F-.395,.354,.209,.329,lime,'stone',520);
    }
    bar(C,w-.122,F-.316,.159,1.024,trim,.728);
    for(const [A,B0] of [[a+.103,C-1.272],[C+1.272,b-.103]]){
      const v=(A+B0)/2,r=B0-A-.34;
      solid(v,.873,.034,r,.574,.177,lime,'plaster',520);
      solid(v,.873,.607,r+.078,.065,.237,lioz,'stone',520);
      for(let j=0;j<5;j++)hardware(v+(j-2)*r*.169,.977,.22,.118,.118,.035,azure);
    }
  }

  cut(bottom,0,F);
  cut(upper,F,E);
  // One plinth joint each side of the raised threshold.
  for(const [l,r] of [[.01,C-.733],[C+.733,L-.01]]){
    H.bar(G,l,r,0,store?.376:.454,0,.052,loft?W.gold:W.ashlar,'wall');
    H.bar(G,l,r,store?.364:.448,store?.426:.491,0,.079,B.cream);
  }
  if(loggia)veranda();
  else if(hip)terrace(C,2.894,.818);
  else if(pair)for(const q of [-1,1])terrace(C+q*L*.253,1.937,.498);
  else if(loft){
    bar(C,L-.04,F-.142,.094,.099,B.cream);
    for(const u of [C-spacing,C+spacing])bar(u,1.781,2.501,.083,.214,B.white);
  }else{
    bar(C,L-.062,F-.278,.208,.113,wood);
    bar(C,L-.024,F-.086,.063,.214,B.plank);
    // Distinct bracket rhythm, paired either side of the narrow door.
    for(const q of [-1,1])for(const d of [1.08,L*.412])
      H.set('ringcorbel',G,C+q*d,.044,F-.552,.098,.276,.258,'plain',oak,{near:260});
  }
  // Return pipes stay close to the corner piers. Each iron shoe is
  // raised above the stone foot. Leave the eaves to the roof generator.
  const p=loft||hip?.212:L-.212;
  H.set('cyl',G,p,.129,.133,.081,E-.304,.081,'plain',slate,{near:520});
  H.set('cyl',G,p,.129,.104,.099,.231,.099,'plain',iron,{near:130});
  for(const y of [.413,F-.488,E-.395])hardware(p,.09,y,.099,.043,.198,iron);
  bar(C,L-.008,E-.229,.071,.088,trim);
  bar(C,L-.025,E-.156,.062,.132,loft||store?wood:B.white);
}

