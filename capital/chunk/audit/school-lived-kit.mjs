// City seed 8, B24 street layer only. A chart's u axis follows the sill,
// positive t faces the street. Every object starts at its bearing plane.
export function lived(w,put,parts,light){
 const D=w.data,{abs,min,sin,cos,ceil,PI}=Math,steel=8265,stone=8197,glass=8194;
 const ink='20343e',slate='43636c',tile='217d76',sage='699c86',honey='e6af49',copper='b95436',
   wine='99373b',milk='efe7cc',metal='b5bfb6',warm='ffdc92',smoke='38505a',indigo='354977';
 const changes={},adjusted=[],families={},initial=parts.length;
 w.lived={changes,adjusted,families,initial};
 let family;
 const get=id=>Array.from(D.slice(12*id,12*id+12));
 const alter=(id,at,values)=>{
   if(!changes[id])changes[id]=get(id);
   D.set(values,12*id+at);
 };
 function face(source,sign=-1){
   const [x,,z,a,,,d]=typeof source==='number'?get(source):source;
   if(x<65||x>310||z<7550||z>7790)throw Error('Bad chart '+source);
   const c=cos(a),s=sin(a);
   return function fix(name,u,y,t,b,h,depth,color,m=steel,mesh='box'){
     const e=.617*b+.291*h+.473*depth;
     const seed=(ceil(e)-e+.004+Math.floor(abs(y*20+u*6))%6)/7.313;
     const v=sign*(d/2+t+depth/2);
     put(family+' '+name,x+u*c+v*s,y,z-u*s+v*c,a,b,h,depth,color,m,seed,mesh);
     families[family]=(families[family]??0)+1;
   };
 }
 // Six programmes printed on backlit sheets. Short equaliser graphics
 // alternate with stepped hill lines. A cutout numeral identifies each set.
 family='programme';
 const digits=['010110010010111','111001111100111','111001111001111','101101111001001','111100111001111','111100111101111'];
 const old=parts.slice();
 for(const [i,t] of old.filter(t=>t.label==='landing glass').entries()){
   const fix=face(t.r),y=t.r[1],tone=[tile,wine,indigo,copper,ink,slate][i];
   fix('heading',0,y+.663,0,.35,.058,.021,tone);
   fix('rule',0,y+.05,0,.328,.025,.021,ink);
   for(let k=0;k<5;k++){
     const n=(i%2?[2,4,5,3,1]:[2,5,1,4,3])[(k+i)%5];
     fix('wave',(k-2)*.062,y+.124,0,.051,.035*n,.023,k===2?ink:tone);
   }
   for(let j=0;j<15;j++)if(digits[i][j]==='1')
     fix('set',.049*(j%3-1),y+.355+.051*(4-Math.floor(j/3)),0,.049,.051,.025,ink);
 }
 family='landing';
 for(const [i,t] of old.filter(t=>t.label==='stair light').entries()){
   const fix=face(t.r),[,y,,,b,h]=t.r,tone=i<2||i>=4?slate:tile,side=i%2?-1:1;
   fix('half leaf',0,y,0,b,.45,.043,tone);
   fix('kick rail',0,y+.45,0,b,.062,.06,metal);
   fix('rib',-side*b*.149,y+.512,0,.038,h-.512,.041,ink);
   fix('sash',side*b*.197,y+1.463,0,.356*b,.054,.051,ink);
   fix('reed',side*b*.332,y+.512,0,.04,.951,.029,tone);
   fix('blind',0,y+h-.154,.041,b,.154,.03,tone);
   for(let j=0;j<3;j++)fix('blade',-side*b*.341,y+1.305+j*.121,0,b*.283,.057,.056,slate);
   for(const k of [.646,1.096])fix('socket',side*b*.098,y+k,0,.043,.041,.083,ink);
   fix('pull',side*b*.098,y+.603,.083,.043,.575,.04,metal);
 }
 // Fit all five banks. A photographically dark bay also needs a readable
 // profile in daylight. Drapery can stop short of the sill or stack to one side.
 family='rooms';
 const hosts=[[263785,4,5],[263787,3,6],[263510,3,2],[263505,4,2],[263713,5,4]];
 let cell=0;
 for(const [id,n,m] of hosts){
   const [,y,,,b,h]=get(id),fix=face(id),step=b/n,rise=h/m;
   for(let j=0;j<m;j++)for(let i=0;i<n;i++,cell++){
     const u=(i+.5)*step-b/2,L=step-.15,k=y+j*rise+.065,H=.692*rise-.065;
     const side=(i+j)%3===1?1:-1,shade=[slate,'986955',sage,ink,'936649',tile,indigo][(cell+2*j)%7];
     const kind=(i+2*j+id%3+1)%5;
     const W=kind===2?.61*L:kind===1?.32*L:.18*L;
     const centre=u+side*(L-W)/2,drop=kind===1?H*.71:H*.951;
     fix('drawn curtain',centre,k+H-drop,0,W,drop,.033,shade);
     for(let a=0;a<(kind===2?4:1);a++)
       fix('pleat',centre+side*(.086+a*.155-W/2),k+H-drop,.033,.06,drop,.041,kind===0?tile:ink);
     if(kind===2||kind===4){
       const span=kind===2?L*.189:L*.134;
       fix('stack',u-side*(L-span)/2,k+H*.041,0,span,H*.959,.054,kind===2?shade:slate);
     }
     if(kind===0||kind===3){
       const C=u-side*L*.16,bar=k+.55,W=L*.555;
       fix('shelf',C,bar,0,W,.069,.103,ink);
       for(let a=0;a<4;a++){
         const height=[.341,.237,.405,.286][(a+cell)%4];
         fix('binding',C+(a-1.5)*.155,bar+.069,0,.13,height,.078,[wine,slate,copper,ink][(a+i)%4]);
       }
       if(kind===3)fix('folio',C,k+H-.225,0,W,.225,.049,smoke);
     }
     if(kind===1||kind===4){
       const C=u-side*.115*L;
       fix('cord',C,k+H-.403,0,.043,.403,.041,ink);
       fix('shade',C,k+H-.558,0,.402,.155,.104,kind===1?wine:slate);
       fix('rim',C,k+H-.61,0,.545,.052,.109,ink);
       fix('bulb',C,k+H-.702,0,.113,.092,.103,warm,7);
     }
   }
 }
 // Existing iron standards, flare collars and drain shoe keep their axes.
 // Re-cut only this bright pipe, extending the saddles to its new rear.
 for(const t of old){
   const r=t.r,what=t.label.slice(6);
   if(!t.label.startsWith('grove ')||abs(r[0]-116.07)>.25||abs(r[2]-7633.44)>.06||
      !['rain leader','saddle','clip','pipe shoe'].includes(what))continue;
   adjusted.push([old.indexOf(t),r.slice()]);
   const shift=(n)=>{r[0]+=sin(r[3])*n;r[2]+=cos(r[3])*n};
   if(what==='rain leader')r[4]=r[6]=.074;
   if(what==='clip'){r[4]=.129;shift(.021)}
   if(what==='saddle'){r[6]+=.021;shift(-.0105)}
   if(what==='pipe shoe')r[4]=.142;
 }
 family='green';
 for(const [i,id] of [266845,266881,266844].entries()){
   const fix=face(id),[,y,,,b,h,d]=get(id),n=Math.floor(b/.193),step=b/n;
   for(let k=0;k<n;k++){
     const U=(k+.5)*step-b/2,s=(k*7+3*i)%9;
     const top=.038+.017*(s%7),clr=['456335','68753f','406144','5b7a41','416044'][s%5];
     fix('clipped crown',U,y+h,-d+.021+.031*(s%3),step-.006,top,d-.126-.035*(s%4),clr,8195);
     if(s%3!==0)fix('shoot',U+.023,y+h+top,-.279,.084,.031+s*.008,.101,'6d8b48',8195);
   }
 }
 for(const id of [260356,260357])alter(id,8,id===260357?[.108,.205,.096]:[.083,.161,.087]);
 // Four usable decks above the service shelf. The two older projecting
 // slabs stop short of the rear wall. Seat them in a return before fitting.
 family='terrace';
 const balcony=face(263855),mid=-3.6431;
 const deck=(name,u,...args)=>balcony(name,mid+u,...args);
 function condenser(U,Y,T){
   deck('cooler',U,Y,T,.878,.653,.449,'a2b2ac');
   deck('intake',U-.061,Y+.056,T+.449,.649,.534,.031,ink);
   for(let k=0;k<6;k++)deck('air fin',U-.061,Y+.078+k*.081,T+.48,.649,.037,.062,metal);
   deck('indicator',U+.341,Y+.43,T+.449,.094,.091,.031,tile);
 }
 for(const y of [15.24,18.44,21.64,24.84]){
   const j=Math.round((y-15.24)/3.2);
   if(j<2)deck('threshold',-.05,y-.16,0,2.599,.16,.15,metal,stone);
   else deck('floor',0,y-.16,0,2.379,.16,1.85,metal,stone);
   deck('sill',0,y,1.678,2.379,.118,.094,slate);
   deck('cap',0,y+1.032,1.665,2.379,.079,.127,tile);
   for(let i=-9;i<=9;i++)
     deck('baluster',i*.127,y+.118,1.699,i%3?.032:.057,.914,.046,i%3?metal:ink);
   const H=j===3?1.7:2.315;
   deck('slider',0,y,0,2.074,H,.074,j%2?slate:'645f4f');
   for(const s of [-1,1]){
     deck('track',s*1.067,y,0,.06,H,.146,ink);
     deck('door pane',s*.517,y+.282,.074,.856,H-.39,.031,j===0&&s>0?'cdb583':'506d76',j===0&&s>0?7:glass);
     deck('half curtain',s*.785,y+.3,.105,.193,H-.43,.043,j%2?sage:tile);
     deck('reveal',s*.051,y+.82,.074,.047,.31,.069,metal);
   }
   if(j===0||j===2){
     deck('line',0,y+2.36,1.777,2.38,.045,.047,ink);
     for(const [u,color,drop] of [[-.618,j?tile:'b74f3d',1.04],[.018,j?milk:'597f97',.802],[.63,j?copper:honey,1.169]]){
       deck('linen',u,y+2.36-drop,1.824,.51,drop,.042,color,8195);
       deck('fold',u,y+2.36,1.832,.51,.04,.034,color,8195);
       deck('band',u,y+2.447-drop,1.866,.51,.048,.011,color===honey?tile:milk);
       for(const k of [-.176,.176])deck('pin',u+k,y+2.293,1.866,.036,.116,.024,honey);
     }
   }else condenser(j===3?-.413:.41,y,.693);
 }
 for(let k=-6;k<=6;k++)deck('grille',k*.18,13.48,1.675,.04,1.60,.058,slate);
 for(const y of [13.683,14.08,14.494,14.892])deck('brace',0,y,1.733,2.379,.051,.055,tile);
 for(const k of [-.528,.528])condenser(k,13.48,.98);
 deck('vent',0,14.365,0,1.77,.452,.132,smoke);
 for(let j=0;j<5;j++)deck('screen',0,14.385+j*.081,.132,1.731,.036,.072,metal);
 // A service entrance on the short return adjacent to the shop. No new
 // player interior, interactive door or bolt through the primary facade.
 family='service';
 const [x,y,z,a,b,h,d]=get(263852),side=face([x,y,z,a+PI/2,d,h,b]);
 // The upper shelf needs fresh air. Mount its condenser outside on a
 // pair of cantilevered brackets, with a disconnect and a short service run.
 const [fx,fy,fz,fa,fb,fh,fd]=get(263856),out=face([fx,fy,fz,fa+PI/2,fd,fh,fb]);
 for(const k of [-.354,.354]){
   out('bracket',k,14.085,0,.081,.338,.064,slate);
   out('bearer',k,14.423,0,.081,.076,.608,slate);
 }
 out('fan',0,14.499,.063,1.136,.764,.493,'c8c9b2');
 out('fan cover',.115,14.565,.556,.742,.612,.032,ink);
 for(let j=0;j<7;j++)out('fin',.115,14.589+.081*j,.588,.742,.038,.034,metal);
 out('breaker',-.419,14.77,.556,.166,.253,.037,copper);
 out('cable',-.701,14.742,0,.266,.062,.12,ink);
 out('drip',-.774,14.804,.055,.068,3.37,.065,slate);
 out('sleeve',-.774,18.174,0,.133,.106,.167,tile);
 deck('washer',0,18.209,1.489,1.444,.071,.096,'ffd6a8',7);
 light('dryer',174.517,18.126,7736.861,-.53,-1,.16,14,[1,.743,.465],4.255,3);
 const U=3.463;
 side('leaf',U,10.226,0,1.152,2.274,.058,slate);
 for(const k of [-.624,.624])side('lining',U+k,10.226,0,.096,2.274,.128,tile);
 side('lintel',U,12.50,0,1.344,.126,.19,tile);
 side('silk',U,11.713,.058,.83,.589,.042,'edbb78',7);
 for(let j=0;j<4;j++)side('fanlight',U,11.803+j*.126,.10,.83,.036,.054,slate);
 side('kick',U,10.26,.058,.989,.247,.031,metal);
 side('pull',U-.482,11.077,.058,.085,.353,.095,metal);
 side('lamp case',U,12.775,0,.769,.087,.302,ink);
 side('lamp',U,12.711,.102,.658,.064,.139,'ffdfab',7);
 side('meter box',2.167,11.25,0,.803,.908,.174,metal);
 for(const i of [-1,1]){
   side('fuse',2.167+.184*i,11.56,.174,.291,.431,.066,slate);
   side('gauge',2.167+.184*i,11.767,.24,.199,.122,.031,milk);
   side('key',2.167+.184*i,11.617,.24,.084,.069,.028,copper);
   side('line',2.167+.184*i,12.158,0,.049,1.32,.074,metal);
   side('duct',2.167+.184*i,10.24,0,.066,1.01,.099,ink);
 }
 light('service sill',x-U,12.641,z+b/2+.227,0,-1,.132,13,[1,.762,.469],4.1,4);
 // Set the hall's glass backing inside the former reveal. Rebuild solid
 // shoulders either side of a five-bay exhibition of student city models.
 // The existing plinth, glazing bars, transoms, fins and piers stay fixed.
 family='exhibit';
 const hall=get(263395),[X,Y,Z,A,B,H,T,M]=hall;
 if(M!==66||abs(B-24.63286)>.001)throw Error('Hall changed');
 const fix=face(hall,1),P=2.413,U0=-9.87343,left=U0+P,right=U0+6*P,C=(right+left)/2;
 const c=cos(A),s=sin(A);
 alter(263395,0,[X-s*.475,Y,Z-c*.475,A,B,H,T-.95]);
 const lo=-B/2,hi=12.266;
 fix('back sill',(lo+hi)/2,10.19,-.95,hi-lo,.37,.835,metal,stone);
 fix('soffit',(lo+hi)/2,14.061,-.95,hi-lo,2.009,.92,'566773');
 for(const [a,b] of [[lo,left],[right,9.1495]])fix('shoulder',(a+b)/2,10.56,-.95,b-a,3.501,.92,'526870',glass);
 // The adjoining entrance canopy overlaps this bay from 13.71 to 14.042 m.
 fix('lower glass',(9.1495+hi)/2,10.56,-.95,hi-9.1495,3.15,.92,'526870',glass);
 fix('canopy seat',(9.1495+hi)/2,13.71,-.95,hi-9.1495,.351,.115,smoke);
 for(const u of [left+.036,right-.036])fix('return',u,10.56,-.95,.072,3.501,.92,tile);
 // Preserve full bearing behind the louvres and rails even in the open
 // bays. Slender clips go back to the uprights at either end of the bay.
 for(let n=0;n<10;n++){
   const a=n===0?lo:U0+P*(n-1)+.057,b=U0+P*n-.057;
   fix('seat',(a+b)/2,14.061,-.03,b-a,1.89,.03,ink);
   if(n<2||n>6)fix('packing',(a+b)/2,11.71,-.03,b-a,.063,.03,ink);
   else{
     const E=-11.07+n*2.411;
     for(const [u,v] of [[a,E-1.11],[E+1.11,b]])fix('tie',(u+v)/2,11.71,0,v-u,.063,.065,slate);
   }
 }
 // Recessed sheen, tile joints and a red datum below the models.
 for(let j=0;j<5;j++){
   const u=left+P*(j+.5);
   fix('panel',u,10.56,-.95,P-.151,3.501,.043,j%2?'628a83':'baa88a');
   fix('baseboard',u,10.56,-.907,P-.151,.172,.054,tile);
   fix('datum',u,12.753,-.907,P-.151,.039,.058,copper);
   fix('cord',u,13.806,-.489,.067,.255,.064,ink);
   fix('housing',u,13.724,-.554,1.67,.082,.198,tile);
   fix('strip',u,13.68,-.525,1.51,.044,.131,'ffedc0',7);
   if(j===0||j>=3)light('studio '+j,X+u*c+(T/2-.46)*s,13.62,Z-u*s+(T/2-.46)*c,
       .01,-1,-.098,24,[1,.733,.438],5.1,4,.11);
   if(j===1||j===2){
     // Plans on contrasting card. Open space below reveals the floor.
     fix('board',u,11.162,-.907,1.6,1.341,.055,indigo);
     for(let a=0;a<4;a++){
       fix('drawing',u+(a%2-.5)*.731,11.245+(a>>1)*.58,-.852,.681,.526,.029,milk);
       fix('block',u+(a%2-.5)*.731,11.318+(a>>1)*.58,-.823,.377,.255,.026,a%2?tile:copper);
     }
     continue;
   }
   const top=[11.156,0,0,11.313,11.037][j],tone=j===3?copper:tile;
   fix('plinth',u,10.56,-.736,1.609,top-10.635,.431,tone);
   fix('table',u,top-.075,-.829,1.873,.075,.661,milk);
   for(let k=0;k<3;k++){
     const p=u+(k-1)*.533,q=[.47,1.12,.79,1.233,.535,.973,.689,1.256][k+j],hue=[slate,copper,tile][(k+j)%3];
     fix('tower',p,top,-.638,.426,q,.351,j===3?hue:'f2dc9d');
     fix('roof',p,top+q,-.673,.515,.064,.429,j===3?metal:hue);
     for(let f=.11;f<q-.082;f+=.157)fix('band',p,top+f,-.287,.327,.056,.034,j===3?warm:hue,j===3?7:steel);
     if(k===1)fix('lantern',p,top+q+.064,-.533,.107,.223,.107,warm,7);
   }
   fix('caption',u+.431,top,-.234,.469,.165,.047,ink);
   fix('type',u+.431,top+.064,-.187,.352,.038,.026,milk);
 }
}
