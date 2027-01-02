// Components use orthogonal frames. The surface behind a unit is at d=0.
// Negative d projects over the arcade or recess, positive d enters a room.
export function sash(F,x,X,y,Y,panes,{light=[],border='ink',tint='glass',shade=false,door=false}={}){
 const e=.084,k=x+e,r=X-e,m=y+e,n=Y-e,w=(r-k)/panes;
 const trim=(a,b,h,H)=>F('frame',a,b,-.162,0,h,H,border,'metal');
 trim(x,k,y,Y);trim(r,X,y,Y);trim(k,r,y,m);trim(k,r,n,Y);
 if(!door)F('sill',x-.067,X+.067,-.28,0,y-.096,y,'cement','rough');
 for(let i=0;i<panes;i++){
   const a=k+i*w,b=a+w,c=a+(i?.036:0),d=b-(i<panes-1?.036:0);
   if(i)F('mullion',a-.036,a+.036,-.148,0,m,n,border,'metal');
   const warm=light.includes(i);
   F(warm?'paper blind':'smoked glass',c,d,-.055,0,m,n,warm?'milk':i%2?tint:'mirror',warm?'light':'glass',warm?.36:i%2?.76:.64);
   if(shade||door){
     const h=door?n-.48:n-.39;
     F('transom',c,d,-.135,-.055,h,h+.065,border,'metal');
     if(shade&&(i%2||panes===1))F('rolled shade',c,d,-.099,-.055,h+.065,n,'rice','tile');
   }
   if(door){
     F('kick plate',c,d,-.112,-.055,m,m+.32,border,'metal');
     F('pull',d-.18,d-.112,-.211,-.055,y+.89,y+1.36,'brass','brass');
   }
 }
}
export function roll(F,x,X,y,Y,tone='slate'){
 const t=.126;
 for(const a of [x,X-t])F('shutter track',a,a+t,-.176,0,y,Y,'steel','metal');
 F('coil box',x+t,X-t,-.29,0,Y-.28,Y,'cement','metal');
 F('roller shutter',x+t,X-t,-.048,0,y,Y-.28,tone,'metal');
 F('rub strip',x+t,X-t,-.12,-.048,y,y+.16,'ink','metal');
 for(let h=y+.37;h<Y-.33;h+=.238)F('shutter joint',x+t,X-t,-.061,-.048,h,h+.028,'steel','metal');
}
export function balustrade(F,x,X,d,h,tone='forest',solid=false){
 const n=Math.ceil((X-x)/1.53),w=(X-x)/n;
 F('top rail',x,X,d,d+.125,h+1.014,h+1.095,tone,'metal');
 F('lower rail',x,X,d,d+.11,h+.116,h+.181,tone,'metal');
 if(solid)F('screen',x,X,d+.035,d+.09,h+.181,h+1.014,'jade','tile');
 for(let i=0;i<=n;i++){
   const a=x+.04+i*(X-x-.08)/n;
   F('socket',a-.04,a+.04,d,d+.11,h,h+.116,tone,'metal');
   if(!solid)F('stanchion',a-.04,a+.04,d,d+.11,h+.181,h+1.014,tone,'metal');
 }
 if(!solid)for(let i=0;i<n;i++)for(let j=1;j<=6;j++){
   const a=x+i*w+j*w/7;
   F('guard bar',a-.021,a+.021,d,d+.103,h+.181,h+1.014,tone,'metal');
 }
}
export function louvres(F,x,X,d,y,Y,n,tone){
 const k=(X-x-.09)/n;
 for(let i=0;i<=n;i++){
   const a=x+k*i;F('shade blade',a,a+.09,d,d+.175,y,Y,tone,'metal');
 }
}
export function exhaust(F,x,y,w=1.15){
 F('condenser back',x,x+w,-.4,0,y,y+.8,'ash','metal');
 for(let h=0;h<7;h++)F('air fin',x+.093,x+w-.093,-.452,-.40,y+.07+.10*h,y+.124+.10*h,'shade','metal');
 for(const a of [x+.14,x+w-.23])F('steel angle',a,a+.09,-.471,0,y-.11,y,'steel','metal');
}
export function pipe(F,x,y,Y,t='coal'){
 F('fall pipe',x,x+.137,-.21,-.084,y,Y,t,'metal');
 for(let h=y+.24;h<Y-.11;h+=2.9){
   F('holdfast',x-.021,x+.158,-.084,0,h,h+.089,t,'metal');
   F('pipe clamp',x-.021,x+.158,-.237,-.21,h,h+.089,'ash','metal');
 }
}
export function service(F,x,X,y,light=true,t='forest'){
 F('counter base',x,X,-.53,0,y,1.24,t,'tile');
 F('counter top',x-.08,X+.08,-.69,0,1.24,1.36,'oak','wood');
 sash(F,x,X,1.456,3.1,3,{border:'ink',tint:'glass',light:light?[0,1]:[],shade:true});
 F('transom head',x,X,-.3,0,3.1,3.41,t,'tile');
}
export function shade(F,x,X,d,y,t='wine'){
 F('canopy',x,X,d,0,y,y+.136,t,'metal');
 F('folded edge',x,X,d,d+.098,y-.21,y,t,'metal');
 const n=Math.max(1,Math.floor((X-x)/2.5));
 for(let i=0;i<=n;i++){
   const a=x+.15+i*(X-x-.43)/n;
   F('arm',a,a+.13,d+.14,0,y-.124,y,'ink','metal');
   F('wall plate',a,a+.13,-.15,0,y-.314,y-.124,'ink','metal');
 }
}
export function lightBar(house,u,q,y,width,light=3,t='opal'){
 const {put,lamp}=house;
 put('fixture',u-width/2,u+width/2,q-.167,q+.167,y-.105,y,'ink','metal');
 put('diffuser',u-width/2+.06,u+width/2-.06,q-.123,q+.123,y-.164,y-.105,t,'light',1.23);
 lamp(u,q,y-.218,7.6,light*3.8,t);
}
export function hanging(house,u,q,y,r,tone='red'){
 const {cyl,lamp}=house;
 cyl('drop',u,q,y-.54,y,.053,'ink');
 cyl('top collar',u,q,y-.67,y-.54,.51*r,'brass','brass');
 cyl('upper fold',u,q,y-.84,y-.67,.82*r,tone,'light',.92);
 cyl('paper shade',u,q,y-1.34,y-.84,r,tone,'light',1.2);
 cyl('lower fold',u,q,y-1.51,y-1.34,.82*r,tone,'light',.92);
 cyl('bottom collar',u,q,y-1.62,y-1.51,.51*r,'ink');
 cyl('tassel',u,q,y-1.91,y-1.62,.087,'amber','brass');
}
