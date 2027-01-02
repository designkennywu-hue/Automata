// T-076. Measured City 8 hosts. Local u along the sill, +t out to the
// street. Depth starts at t rather than the centre of a component.
export function schoolFronts(w,put){
 const D=w.data,{abs,ceil,min,max,sin,cos,PI}=Math;
 const blue='244451',ink='263338',slate='46636b',jade='297e79',sage='5c9289',
   pearl='e9e2cd',zinc='aeb4ad',copper='be623d',tile='ba6c42',ochre='efb856',wine='973d32';
 const steel=8265,stone=8197,brick=8261,mosaic=8389,brass=8196,glaze=8194;
 let wing='front';const kit={};w.schoolFronts=kit;
 function face(id,offset=0,direction=-1){
   const [x,y,z,a,b,h,d]=D.subarray(id*12,id*12+7);
   if(!Number.isFinite(x)||x<60||x>310||y<10||y>24||z<7550||z>7790)throw Error('Wrong front host '+id);
   const c=cos(a),s=sin(a),edge=offset??d/2;
   return function trim(label,u,base,t,width,height,depth,color,mat=steel,mesh='box'){
     const v=direction*(edge+t+depth/2),e=.617*width+.291*height+.473*depth;
     const seed=(ceil(e)-e+.004+Math.floor(abs(base*20+u*6))%6)/7.313;
     put(wing+' '+label,x+u*c+s*v,base,z-u*s+c*v,a,width,height,depth,color,mat,seed,mesh);
     kit[wing]=(kit[wing]||0)+1;
   };
 }
 // The original glass panels are retained, including their window shader.
 // A folded surround projects from each panel. Mesh and louvre positions
 // repeat at its own floor interval, not across two different buildings.
 function casement(id,bays,levels,tone,mode,side=-1){
   const [,y,,,b,h]=D.subarray(id*12,id*12+6),bar=face(id,null,side),pitch=b/bays,rise=h/levels;
   const metal=mode===1?slate:blue;
   for(let i=0;i<=bays;i++){
     const x=-b/2+i*pitch;
     bar('jamb',x,y,0,.09,h,.113,i===0||i===bays?tone:metal);
   }
   for(let j=0;j<=levels;j++){
     const k=y+j*rise;
     bar(j===levels?'drip':'sill',0,k-.065,.113,b+.16,.116,j===levels?.285:.176,j===levels?tone:zinc);
     if(j===levels)break;
     for(let i=0;i<bays;i++){
       const x=-b/2+pitch*(i+.5);
       bar('transom',x,k+rise*.692,0,pitch-.09,.056,.081,metal);
       if((mode+3*i+2*j)%5===0&&rise>1.9){
         const w=pitch-.13;
         for(let a=0;a<5;a++)bar('folded shutter',x,k+rise*.692+.084+a*.115,0,w,.065,.102,tone);
       }
     }
     if(mode===2&&j%2===0){
       const L=pitch*min(2,bays),x=-b/2+L/2;
       bar('balcony pan',x,k-.10,.289,L,.14,.49,tone);
       for(const u of [x-L*.45,x+L*.45]){
         bar('seat',u,k-.26,.004,.103,.16,.673,slate);
         bar('upright',u,k+.04,.66,.053,.85,.055,blue);
       }
       bar('guard',x,k+.89,.65,L,.064,.077,blue);
       for(let i=1;i<14;i++)if(Math.abs(i/14-.5)<.44)
         bar('guard infill',x+L*(i/14-.5),k+.04,.67,.027,.85,.035,zinc);
     }
   }
 }
 function rain(id,u,top,bottom,tone=slate,reach=.24){
   const bar=face(id,null),n=Math.ceil((top-bottom)/2.9);
   // Catch water at a boxed hopper. The pipe runs into a shoe, then
   // into the plinth below the elevation rather than an open air end.
   bar('hopper',u,top-.28,0,.33,.28,reach+.1,tone);
   bar('collar',u,top-.09,reach+.10,.36,.072,.023,zinc);
   bar('rain leader',u,bottom+.22,reach-.088,.116,top-bottom-.50,.116,tone);
   bar('pipe shoe',u,bottom,0,.17,.22,reach+.065,ink);
   for(let j=0;j<n;j++){
     const y=bottom+.32+j*(top-bottom-.67)/n;
     bar('saddle',u,y,0,.172,.069,reach-.088,blue);
     bar('clip',u,y,reach+.028,.152,.068,.02,zinc);
   }
 }
 function vent(bar,u,y,t,W,H,tone=slate){
   bar('air box',u,y,t,W,H,.175,tone);
   bar('intake',u,y+.074,t+.175,W-.115,H-.148,.026,ink);
   for(let i=0;i<5;i++)bar('vent fin',u,y+.089+i*(H-.17)/5,t+.201,W-.087,.029,.056,zinc);
 }
 // A hinged slatted screen and a matching deep jamb project either side
 // of a kept glass block. Avoid the panel, fitted sill and planter below.
 function sash(id,tone,sign){
   const [,y,,,b,h]=D.subarray(id*12,id*12+6),bar=face(id,null);
   bar('hood',0,y+h-.06,0,b+.31,.13,.49,tone);
   for(const side of [-1,1]){
     bar('frame',side*(b/2-.03),y,0,.078,h-.06,.104,blue);
     bar('shoe',side*(b/2-.14),y+h-.226,0,.07,.166,.325,slate);
   }
   bar('transom',0,y+h*.67,0,b-.14,.06,.069,slate);
   bar('post',0,y+.206,0,.058,h*.67-.206,.069,slate);
   const k=sign*(b*.5-.498);
   for(let i=0;i<6;i++)bar('shutter stile',k+(i-2.5)*.129,y+.212,.112,.068,h-.476,.124,tone);
   for(const v of [y+.201,y+h-.264])bar('latch',k,v,0,.795,.038,.112,blue);
 }
 function porch(id,u,y,w,tone){
   const bar=face(id,null);
   bar('porch head',u,y,0,w,.154,.535,tone);
   bar('valance',u,y-.163,.46,w,.163,.075,blue);
   for(const d of [-1,1]){
     const x=u+d*(w*.5-.068);
     bar('return',x,y-2.245,0,.065,2.245,.137,tone);
     bar('cleat',x,y-.19,.137,.065,.19,.305,blue);
   }
 }
 // A real foreground pair of street openings under the collector.
 // The right-hand closed shop has a display well between its existing
 // illuminated backdrop and the outer jamb. Leave its end door free.
 wing='collector';
 for(const id of [267010,267011])sash(id,jade,id===267010?1:-1);
 for(const id of [267066,267067])sash(id,ochre,1);
 casement(263713,5,4,copper,2);
 rain(263711,5.74,26.52,10.23);
 rain(263716,-4.02,18.81,10.19,zinc,.19);
 const west=face(263716,null);
 west('inset trim',-.78,12.445,0,5.91,.102,.25,jade);
 for(let j=0;j<6;j++)west('lower jamb',-3.5+1.088*j,10.94,.15,.046,1.33,.074,blue);
 const shop=face(263853,null);
 for(let j=0;j<4;j++){
   const u=-1.845+j*1.845;
   shop('counter plinth',u,10.495,0,1.677,.32,.352,jade,mosaic);
   shop('countertop',u,10.815,0,1.714,.095,.442,pearl,stone);
   shop('tray',u,11.54,0,1.67,.065,.31,copper);
   for(let i=0;i<4;i++){
     const x=u+(i-1.5)*.353;
     shop('ceramic pot',x,11.605,.052,.226,.22+.07*(i%3),.208,[jade,copper,slate,ochre][(j+i)%4],glaze);
     shop('pot lip',x,11.825+.07*(i%3),.039,.244,.029,.229,pearl,glaze);
   }
 }
 const aw=face(263854,null);
 aw('fascia',0,12.99,0,9.62,.365,.095,jade);
 aw('drip',0,12.931,0,9.69,.055,.156,blue);
 for(let j=-4;j<=4;j++)aw('seam',j,12.99,.095,.032,.365,.038,pearl);
 const screening=face(263855,null);
 for(let j=0;j<3;j++){
   const y=14.23+j*3.1;
   screening('bay lintel',.85,y+1.78,0,3.74,.11,.47,slate);
   for(const side of [-1,1])screening('bay frame',.85+side*1.645,y,0,.103,1.78,.20,jade);
   for(let i=0;i<4;i++)screening('sliding screen',2.17-.187*i,y,.095,.107,1.78,.123,j===1?copper:blue);
   if(j===0)vent(screening,-.352,y+.73,0,.75,.69);
 }
 rain(263855,4.50,25.89,13.58);
 // School gallery. Half-height glazed ceramic protection, masonry bases,
 // capped piers and a bracketed shade tie the glass hall to the pavement.
 wing='hall';
 for(let i=0;i<7;i++){
   const id=264395+i,[,y,,,b,h,d]=D.subarray(id*12,id*12+7);
   for(const side of [-1,1]){
     const x=face(id,null,side);
     x('pier foot',0,10.191,0,b+.152,.21,.076,slate,stone);
     x('glazed pier',0,10.401,0,b+.09,.931,.045,i%3?jade:slate,mosaic);
     x('rail',0,11.332,0,b+.119,.068,.06,pearl);
     x('head',0,15.67,0,b+.23,.396,.115,slate);
   }
   const end=face(id,0,1);
   for(const side of [-1,1]){
     end('foot side',side*(b/2+.038),10.191,-d/2,.076,.21,d,slate,stone);
     end('tile side',side*(b/2+.0225),10.401,-d/2,.045,.931,d,i%3?jade:slate,mosaic);
     end('rail side',side*(b/2+.03),11.332,-d/2,.06,.068,d,pearl);
     end('capital',side*(b/2+.0575),15.67,-d/2,.115,.396,d,slate);
   }
 }
 const hall=face(263395,null,1);
 for(let i=0;i<10;i++){
   const x=-11.07+2.411*i;
   hall('head rail',x,14.061,0,2.22,.095,.17,blue);
   hall('rail',x,11.71,0,2.22,.063,.131,slate);
   if(i%3!==0)for(let j=0;j<4;j++)hall('solar fin',x,14.22+j*.31,0,2.275,.075,.317,i%2?pearl:sage);
 }
 const porchTop=face(263478,null),upper=face(264435,null);
 // Keep four art panels, the red canopy and the two warm light strips.
 porchTop('enamel gutter',0,12.932,0,11.16,.024,.115,'7c4635');
 porchTop('canopy cap',0,13.443,0,11.16,.035,.089,copper);
 for(let i=-1;i<6;i++)porchTop('canopy joint',i*.859,13.028,0,.024,.378,.037,'a45435');
 for(const side of [-1,1])upper('return',side*1.973,14.18,0,.062,1.7,.175,slate);
 upper('hood',0,15.88,-.159,4.34,.103,.439,pearl);
 for(let i=-2;i<=2;i++)upper('clay fin',i*.41,14.18,0,.097,1.7,.194,tile);
 const prints=face(261073,0,1);
 for(const level of [11.117,12.388])prints('exhibit rail',-.167,level,-2.24,.134,.057,4.43,'d59755',brass);
 // Record lane: preserve the stair glazing and the open passage at the
 // right. Belt courses frame the two-storey brick studio across from it.
 wing='grove';
 casement(263510,3,2,copper,2);
 casement(263785,4,5,jade,1);
 casement(263787,3,6,slate,0);
 casement(263505,4,2,ochre,1);
 for(const id of [266946,266947])sash(id,slate,-1);
 rain(263509,3.851,20.565,10.205,jade,.21);
 rain(263784,-4.07,29.48,10.201,copper,.22);
 rain(263786,-4.356,32.52,10.19,slate,.18);
 porch(263784,3.386,12.72,1.35,jade);
 porch(263786,3.71,12.72,1.65,copper);
 const stairs=face(264456,null);
 stairs('brow',0,13.38,-.15,5.38,.174,.86,copper);
 for(const side of [-1,1]){
   stairs('cheek',side*2.441,10.38,0,.12,3,.18,jade);
   stairs('hinge',side*2.441,13.129,.18,.12,.251,.43,slate);
 }
 vent(stairs,-1.505,12.365,0,1.39,.69,slate);
 const ladder=face(263784,null);
 vent(ladder,-2.8,12.384,0,1.58,.932,jade);
 for(const i of [-1,1])ladder('duct',-2.8+.45*i,13.316,0,.135,.852,.14,zinc);
 // Keep the three existing street openings. Each fitted service bay sits
 // on the inactive side, with a full-height stack opposite the delivery
 // route. The shallower loading-side leaf rolls up above the clear opening.
 wing='doors';
 function bay(id,type,u,W,color,cloth){
   const b=D[id*12+4],front=face(id),edge=face(id,null),ends=b/2-.47;
   // Reveal starts behind the existing blade and counter light, along
   // the original 10.23 floor. Do not narrow the delivery side.
   for(const side of [-1,1]){
     const x=ends*side;
     if(type==='cantina'?side===-1:side===1){
       const centre=x-side*.58;
       front('roller cover',centre,12.573,-1.24,1.26,.257,.471,color);
       for(let k=0;k<3;k++)front('rolled leaf',centre,12.573+k*.082,-.769,1.16,.045,.041,zinc);
       continue;
     }
     front('folding rail',x,10.23,-1.715,.129,2.592,1.356,color);
     for(let k=0;k<5;k++)front('folded shutter',x-side*(.097+.048*k),10.23,-1.42,.044,2.53,.91,k%2?cloth:slate);
     front('stile',x-side*.19,12.74,-.359,.457,.082,.139,zinc);
   }
   const half=W/2-.086;
   front('pedestal',u,10.23,-1.572,W,.76,.586,color,mosaic);
   front('display sill',u,10.99,-1.626,W+.078,.091,.686,pearl,stone);
   for(const side of [-1,1])front('post',u+half*side,11.081,-1.508,.078,1.735,.089,color);
   front('shelf',u,11.708,-1.506,W-.250,.055,.49,cloth);
   front('pocket',u,12.562,-1.419,W-.06,.247,.373,blue);
   if(type==='cantina'){
     vent(front,u,12.226,-1.50,W-.295,.336,slate);
     for(let k=-2;k<=2;k++){
       const x=u+k*.322;
       front('stockpot',x,11.081,-1.39,.248,.297,.257,slate,8201,'cyl');
       front('lid',x,11.378,-1.407,.286,.043,.286,zinc,8201,'cyl');
       front('grip',x,11.421,-1.30,.079,.045,.079,ink);
       for(let n=0;n<3;n++)front('bowl stack',x,11.763+n*.066,-1.32,.221,.066,.223,n===2?wine:pearl,glaze,'cyl');
     }
   }else if(type==='espresso'){
     for(let i=-3;i<=3;i++){
       const x=u+i*.318;
       front('coffee tin',x,11.763,-1.38,.221,.291,.219,i%2?cloth:tile,steel,'cyl');
       front('tin cap',x,12.054,-1.39,.241,.045,.239,ochre,brass,'cyl');
     }
     front('machine',u-.39,11.081,-1.481,1.08,.446,.476,wine);
     front('pressure bar',u-.39,11.527,-1.50,1.13,.081,.529,zinc);
     for(const x of [u-.735,u-.39,u-.045])front('switch',x,11.33,-1.005,.056,.056,.031,ochre,brass);
     for(let i=0;i<3;i++)front('cups',u+.435+.186*i,11.081,-1.255,.131,.162,.125,pearl,glaze,'cyl');
   }else{
     for(const y of [11.081,11.763])for(let i=0;i<5;i++){
       const x=u+(i-2)*.445;
       for(let k=0;k<4;k++)front('sleeve',x,y,-1.414+k*.073,.406,.439-k*.03,.06,[jade,tile,ochre,pearl,blue][(k+i)%5],steel);
       for(let j=-3;j<=3;j++){
         const b=Math.sqrt(12.25-j*j)*.082;
         front('vinyl',x,y+.152+j*.042,-1.135,b,.042,.019,j?ink:copper);
       }
     }
   }
   for(let i=0;i<4;i++)front('folded return',u+(i-1.5)*W*.217,10.329,-.986,.043,.617,.038,cloth);
   edge('rain lip',0,13.444,0,b,.035,.142,color);
   edge('underside',0,12.931,0,b,.024,.092,slate);
 }
 bay(263704,'espresso',2.068,2.731,jade,ochre);
 bay(264438,'cantina',.576,1.992,wine,ochre);
 bay(263501,'record',-.65,2.49,blue,jade);
 // Local fittings on the actual street runs, independent of the
 // material correction that reaches every matching lamp and bin in City.
 wing='street';
 for(const id of [260821,260696,260681,260685,260695,260682,260693,260683,260867,260713,260870,260868,260710,260871,260872]){
   const bar=face(id),top=D[id*12+1]+D[id*12+5];
   bar('closed lid',0,top,-.85,.5,.059,1.70,ink);
   for(const side of [-1,1]){
     bar('hinge',0,top+.059,side*.726-.023,.394,.035,.046,zinc);
     bar('edge fold',side*.261,top-.123,-.824,.022,.086,1.648,blue);
     for(const x of [-.47,.47]){
       bar('lock',side*.267,top-.037,x-.062,.034,.115,.124,zinc);
       bar('recess',side*.26,top-.638,x-.14,.02,.486,.28,ink);
     }
   }
 }
 // Stand each overhung lamp on its own bracket. A bolted access plate
 // sits on the long face of the standard, above ground-bot height.
 for(const id of [264103,264172,264100,263973,263986,263976,263983,263979,263980,264138,264003,264141,264000,264144,263997]){
   const bar=face(id);
   bar('lamp bracket',-.282,15.217,-.052,.284,.113,.244,blue);
   bar('access plate',0,11.498,.14,.23,.502,.036,blue);
   bar('panel',0,11.53,.176,.182,.438,.017,jade);
   for(const y of [11.503,11.967]){
     for(const side of [-1,1])bar('fixing',side*.08,y,.176,.026,.025,.024,pearl);
   }
   for(const y of [11.381,12.096,15.139]){
     for(const side of [-1,1]){
       bar('strap',side*.157,y,-.14,.034,.076,.28,slate);
       bar('return',0,y,side*.157-.017,.348,.076,.034,slate);
     }
   }
 }
}
