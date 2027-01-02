// T-059. Service counter kit. Preserve the two opposite hatches and leave
// the entire six metre walk clear to within the 45 mm trim allowance.
function light({inset,box},i,a=.04,b=.024){
 const {l,r,p,q,y,t}=inset(i,a,b);
 for(const u of [l,r-a])box('lamp end',u,u+a,p,q,y,t,'ink');
 for(const v of [p,q-b])box('lamp channel',l+a,r-a,v,v+b,y,t,'steel');
}
function hatch({box,read,f},side){
 const face=side>0?f.lo:f.hi;
 // Millimetre offsets from the plaster. Fit the deep shelf *inside*.
 const trim=(name,p,q,y,t,a,b,c)=>{
   const l=face+side*a/1000,r=face+side*b/1000;
   box(name,Math.min(l,r),Math.max(l,r),p,q,y,t,c);
 };
 const end=read(side>0?72:89),returnEnd=read(side>0?70:87).p;
 const strong=side>0?'vermilion':'jade',other=side>0?'jade':'vermilion';
 trim('skirt',3.2,11.93,.26,.51,0,14,'wet');
 trim('scuff plate',3.2,7.34,.51,.617,0,17,'steel');
 trim('seam cap',3.2,11.93,.617,.643,0,13,'brass');
 trim('drip joint',3.2,11.93,3.452,3.52,0,13,'oxide');
 for(const v of [3.206,3.984,7.334,returnEnd,9.714,10.88,11.895]){
   trim('panel joint',v,v+.018,.643,3.452,0,8,'oxide');
   trim('panel lip',v+.018,v+.03,.643,3.452,0,11,'tile');
 }
 for(const [j,v] of [3.32,3.61,3.82,4.4,5.67,6.61,7.19].entries()){
   const z=.53+(j%2)*.033;
   trim('trolley rub',v,v+.043+.037*(j%3),z,z+.012,17,19,j%2?'ink':'tile');
 }
 // Tile returns and corner guard. The open centre and tray stack remain.
 for(const [j,v] of [4.02,6.91].entries()){
   trim('glazed return',v,v+.398,.643,3.417,0,17,j?other:strong);
   trim('opening stile',v+(j?0:.329),v+(j?.069:.398),1.194,2.59,17,34,'ink');
   trim('trolley guard',v,v+.398,.643,1.044,17,22,'steel');
   for(const p of [v+.05,v+.329])for(const h of [.706,.98])
     trim('guard rivet',p,p+.021,h,h+.021,22,25,'brass');
 }
 trim('frame',4.418,6.91,2.59,2.664,0,34,'ink');
 trim('awning',4.418,6.91,2.664,2.701,0,42,'brass');
 trim('counter fascia',4.418,6.91,1.075,1.194,0,43,'pine');
 trim('steel tray edge',4.418,6.91,1.154,1.194,43,44,'steel');
 trim('tray return',4.418,6.91,.643,1.075,0,12,'tile');
 for(let i=0;i<5;i++)trim('tile joint',4.83+i*.424,4.841+i*.424,.643,1.075,12,14,'oxide');
 // Painted enamel ticket board above each queue. The two icons differ.
 trim('plate',4.643,6.694,2.815,3.335,0,17,'ink');
 trim('enamel',4.671,6.666,2.841,3.31,17,20,side>0?'red':'blue');
 const sign=(p,q,y,t,c='rice')=>trim('menu',p,q,y,t,20,25,c);
 const offset=side>0?0:1.291;
 for(let i=0;i<3;i++){
   const y=2.93+i*.103;
   sign(4.763+offset+i*.038,5.267+offset-i*.038,y,y+.048,i===1?'lemon':'rice');
 }
 const mark=5.469-(side>0?0:.652);
 for(let j=0;j<4;j++){
   const p=mark+j*.258;
   sign(p,p+.173,2.96,3.013);
   sign(p+.029,p+.144,2.91,2.96,'tape');
   for(let i=0;i<(j%3)+1;i++)sign(p+.022+.05*i,p+.05+.05*i,3.065,3.159+.04*((i+j)%2));
 }
 const rack=side>0?6.26:6.13;
 trim('bag tray',rack,rack+.56,1.177,1.203,-402,-42,'steel');
 for(const v of [rack+.028,rack+.3]){
   trim('takeout bag',v,v+.229,1.203,1.49,-331,-111,'rice');
   trim('folded seal',v-.006,v+.235,1.49,1.533,-231,-199,'pine');
   trim('seal stamp',v+.084,v+.148,1.361,1.488,-111,-107,strong);
 }
 // Meter boxes with fed conduit on one side. The other takes the menu
 // change slips. Both keep at least one opaque panel quiet.
 const meter=side>0?10.945:7.433;
 trim('service back',meter,meter+.802,1.17,2.16,0,15,'steel');
 for(let j=0;j<2;j++){
   const p=meter+.045+j*.368;
   trim('meter',p,p+.338,1.258,2.077,15,36,j?'jade':'tile');
   trim('meter face',p+.043,p+.295,1.749,1.976,36,41,'ink');
   trim('dial',p+.084,p+.251,1.831,1.931,41,43,'chalk');
   for(let i=0;i<4;i++)trim('breaker',p+.061+.058*i,p+.087+.058*i,1.336,1.431,36,41,i===2?'vermilion':'ink');
   const x=p+.144;
   for(const [y,t] of [[.643,1.17],[2.16,3.452]])trim('feed',x,x+.053,y,t,0,29,j?'steel':'brass');
   for(const y of [.91,2.377,3.213])trim('wrap',x-.021,x+.074,y,y+.054,29,35,'ink');
 }
 const paper=side>0?7.5:10.997;
 trim('notice rail',paper,paper+.722,1.368,2.231,0,14,'pine');
 trim('daily slip',paper+.066,paper+.656,1.431,2.154,14,17,'paper');
 trim('masthead',paper+.116,paper+.591,1.956,2.062,17,19,strong);
 for(let i=0;i<4;i++)trim('notice type',paper+.122,paper+.575-(i%3)*.056,1.551+i*.085,1.579+i*.085,17,19,'ink');
 for(const p of [end.p+.03,end.q-.098])trim('door frame',p,p+.068,.28,2.85,0,32,'ink');
 trim('door head',end.p+.03,end.q-.03,2.85,2.934,0,32,'ink');
 trim('foot guard',end.p+.098,end.q-.098,.36,.67,0,12,'steel');
 trim('pull',end.p+.584,end.p+.643,1.072,1.57,0,41,'brass');
 for(let i=0;i<5;i++)trim('door grille',end.p+.164,end.q-.164,2.10+i*.095,2.146+i*.095,0,17,'ink');
}

// The outer end carries both a continuous collector and a narrow overflow.
// Terminate each piece on an existing beam or lamp, away from vertical rays.
function runoff({box},x,X,v,y,colour){
 box('drip channel',x,X,v-.107,v,y+.053,y+.102,'steel');
 box('rolled lip',x,X,v-.107,v-.078,y+.102,y+.191,colour);
 for(const p of [x,X-.024])box('endplate',p,p+.024,v-.078,v,y+.102,y+.191,'ink');
 for(let j=0;j<4;j++){
   const u=x+.139+j*(X-x-.328)/3;
   box('strap',u,u+.05,v-.114,v-.107,y+.053,y+.197,'brass');
   box('bracket',u,u+.05,v-.114,v,y+.016,y+.053,'brass');
 }
}
export function diner(group){
 for(const side of [1,-1])group(1674,side>0?'rice kitchen':'tea kitchen',api=>hatch(api,side));
 group(1674,'arcade',api=>{
   for(const i of [101,103,105])light(api,i);
   const {box,read}=api;
   for(const i of [61,62]){
     const pier=read(i);
     box('stone plinth',pier.l,pier.r,pier.p-.022,pier.p,.23,.54,'wet');
     box('heel strip',pier.l,pier.r,pier.p-.026,pier.p,.54,.599,'steel');
     for(const z of [pier.p-.015,pier.q])
       box('high seam',pier.l,pier.r,z,z+.015,3.2,3.233,'oxide');
   }
   const face=read(107);
   box('parapet stripe',face.l,face.r,face.q,face.q+.063,3.794,3.924,'rice');
 });
 for(const [j,k] of [12,114].entries())group(1674,j?'parcel return':'meal return',api=>{
    const {box,read}=api,cap=read(k+9);
    const crown=read(k+8);
    light(api,k+24-j);
    runoff(api,crown.l+.097,crown.r-.097,crown.p,crown.y,'jade');
    for(const i of [1,3,5,7]){
      const post=read(k+i);
      box('spandrel',post.l,post.r,post.p-.046,post.p,3.16,3.49,'ink');
      for(const y of [3.216,3.411])
        box('bolt',post.u-.023,post.u+.023,post.p-.057,post.p-.046,y,y+.032,'brass');
    }
    const x=cap.l+.22;
    box('price strip',x,cap.r-.22,cap.p-.012,cap.p,cap.y,cap.t,'pine');
 });
 group(1674,'locker porch',api=>{
   const {box}=api;
   for(const i of [162,194])light(api,i);
   runoff(api,32.01,37.12,20.38,3.082,'ink');
   runoff(api,37.64,42.55,20.63,2.312,'jade');
   for(let j=0;j<4;j++){
     const x=38.26+j*1.098;
     box('steel label',x,x+.354,21.212,21.25,1.971,2.095,'ink');
     for(let i=0;i<=j;i++)box('key',x+.034+i*.068,x+.069+i*.068,21.196,21.212,1.999,2.073,'rice');
   }
 });
 group(1674,'radio table',api=>{
   for(const i of [231,237,243])light(api,i);
   const {box}=api;
   for(const i of [228,234,240]){
     const a=api.read(i);
     for(const x of [a.l+.148,a.r-.185])
       box('bakelite handle end',x,x+.037,a.q-.389,a.q-.317,a.t,a.t+.11,'ink');
     box('carry handle',a.l+.148,a.r-.148,a.q-.389,a.q-.317,a.t+.11,a.t+.158,'pine');
   }
 });
}
