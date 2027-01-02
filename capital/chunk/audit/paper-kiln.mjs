// T-092. Run at the end of the existing street installer, before the
// first light upload. None of these functions run in the rendering loop.
export function paperPools(bank,base){
 const a=-3.0591533752787794,c=Math.cos(a),s=Math.sin(a);
 const aim=(du,dv,down,k=Math.hypot(du,dv,down))=>[(c*du+s*dv)/k,-down/k,(c*dv-s*du)/k];
 // Leave the original sources inside the three lenses. Two high heads
 // are behind the deck lip. Give them a sharper cut towards the shops.
 bank[base*12+11]=.84;bank[(base+1)*12+11]=.91;
 // The last lens clears the deck. Throw along the path around the pier.
 bank.set([29,360,278,201,11,...aim(3,2.6,8.1),.35],(base+2)*12+3);
 // Two low cutoffs on the same posts reach the carriageway below the
 // suspended ramp. The other three lamps already light the pavement.
 for(const i of [0,1]){
  const x=bank[(base+i)*12],z=bank[(base+i)*12+2];
  bank.set([x+1.56*s,13.73+1.32*i,z+1.56*c,14.5,88+28*i,70+22*i,47+14*i,10,
   ...aim(0,-.23,4.8),.16],(base+5+i)*12);
 }
}
export function paperKiln(w,bank,base){
 const D=w.data,angle=-3.0591533752787794,c=Math.cos(angle),s=Math.sin(angle);
 const ensure=(ok,t)=>{if(!ok)throw Error('Kiln shop '+t)};
 const row=i=>D.subarray(12*i,12*(i+1));
 const clay=[.266,.071,.034],teal=[.022,.107,.114],ink=[.023,.048,.081],glaze=[.30,.51,.46],cream=[.56,.435,.31];
 const check=(i,mat,x)=>ensure(row(i)[7]===mat&&Math.abs(row(i)[0]-x)<.02,i);
 check(14862,7,173.448);check(14869,7,151.804);check(26804,7,154.494);check(106512,8208,158.931);
 // Find the collision record by its original placement, never by offline
 // buffer offset. Preserve its position in the collision and drawing lists.
 const walls=w.solids.filter(q=>q[1]>145&&q[1]<163&&q[3]>6796&&q[3]<6804&&q[2]<15);
 const sync=(i,mesh,change,next=mesh,material)=>{
  const d=row(i),match=walls.filter(q=>q[0]===mesh&&q.slice(1,8).every((v,j)=>Math.abs(v-d[j])<.001));
  ensure(match.length===1,'contact '+i+' count '+match.length);
  const contact=match[0];
  change(d);
  contact[0]=next;
  for(let j=0;j<7;j++)contact[j+1]=d[j];
  if(material)contact[8]=material;
 };
 const move=(d,u,v)=>{d[0]+=c*u+s*v;d[2]+=c*v-s*u};
 const face=(d,cell,col)=>d.set([71,...col,32+cell],7);
 // Bakery menu rail. The next bay fires ceramics and stocks tile and cups.
 for(const [i,k,p] of [[14862,21,clay],[14863,13,teal],[14864,20,ink],
  [14868,15,teal],[14869,11,clay],[26800,15,teal],[103514,15,ink]]){
  const d=row(i);ensure(i===103514||i===26800?d[11]===33:d[7]===7,'board '+i);face(d,k,p);
 }
 // The three posters use the same wall mounts. Match both pieces of
 // lettering to the direction of the board. Headings are already turned.
 for(let i=0;i<3;i++){
  const index=105573+i*2;
  sync(index,'box',d=>{
   d[3]-=Math.PI/2;
   const thin=d[4];d[4]=d[6];d[6]=thin;
   face(d,[15,11,14][i],[teal,ink,clay][i]);
  },'box','shopSign');
  face(row(index+1),[14,15,11][i],[clay,teal,ink][i]);
 }
 // A long blue sign replaces the overbright pixel letters. Keep the 33
 // original indices for its inset, trim, louvres and two lower pole fittings.
 let next=26804;
 const place=(x,y,z,a,b,h,l,m,col,seed=.4)=>{
  const d=row(next++);ensure(d[7]===7,'fascia');
  d.set([x,y,z,a,b,h,l,m,...col,seed]);
 };
 const arch=(u,y,v,b,h,l,m,col,seed)=>place(196.959+c*u+s*v,y,6805.432-s*u+c*v,angle,b,h,l,m,col,seed);
 const mid=41.218;
 arch(mid,14.592,2.239,5.0,1.1,.101,71,[.025,.072,.134],47);
 for(const h of [14.53,15.71])arch(mid,h,2.221,5.16,.058,.125,9,[.22,.151,.079]);
 for(const side of [-1,1]){
  arch(mid+2.54*side,14.59,2.221,.075,1.12,.125,9,[.22,.151,.079]);
  for(let j=0;j<10;j++){
   arch(mid+(2.84+j*.274)*side,14.56,2.247,.062,1.16,.106,9,[.112,.145,.171]);
  }
 }
 for(let i=0;i<2;i++){
  const [x,y,z]=bank.subarray((base+5+i)*12,(base+5+i)*12+3);
  const at=(v,Y,width,H,L,mat,color,e)=>place(x+v*s,y+Y,z+v*c,angle,width,H,L,mat,color,e);
  at(.313,.062,.292,.28,.291,9,ink);
  at(.119,.131,.177,.14,.247,9,ink);
  at(0,.128,.57,.17,.367,9,ink);
  at(0,.046,.48,.082,.32,7,[.93,.71,.46],1.32);
 }
 ensure(next===26837,'fascia end');
 // Compact kiln on the back wall. The till moves back towards storage,
 // making room for customers to come up to the samples from either end.
 for(let i=103534;i<=103542;i++){
  sync(i,'box',d=>{
   if(i!==103542)d[4]*=.62;
   move(d,-.72,0);
   d.set(i===103534?clay:i===103536||i===103539?[.084,.034,.013]:ink,8);
  });
 }
 for(let i=103547;i<=103551;i++)sync(i,'box',d=>{move(d,.43,.96);if(i===103548)d.set(teal,8)});
 for(let i=103525;i<=103533;i++)row(i).set(i===103525?ink:i%2?teal:[.206,.147,.085],8);
 // Replace the 21 loaves in the same contiguous slots. Two rows of boxed
 // tile samples and one of glazed cups. Reuse the existing cup profile.
 const start=106512,end=start+21;
 const k=w.draws.findIndex(d=>d.mesh==='inBread'&&d.first<=start&&d.first+d.count>=end);
 ensure(k>=0,'goods range');
 const old=w.draws[k];ensure(!old.room&&!old.mover&&old.live===undefined,'static props');
 const colors=[cream,clay,teal,[.64,.62,.53],glaze,ink,[.40,.19,.059]];
 for(let j=0;j<21;j++){
  const i=start+j,r=Math.floor(j/7),n=j%7,kind=r===2?'inCup':'box';
  sync(i,'inBread',d=>{
   const b=.31+(n%3)*.047;
   if(r===2){
    const size=.204+(n%3)*.027;
    d.set([size,.173+(n%2)*.05,size,8208],4);
   }else{
    d.set([b,r===0?.09+.04*(n%2):.14+.045*(n%3),.285,8194],4);
   }
   d.set(colors[(n*3+2*r)%7],8);
  },kind,r===2?'china':'ceramic');
 }
 const section=(first,count,mesh)=>({...old,first,count,mesh});
 w.draws.splice(k,1,...[section(old.first,start-old.first,old.mesh),section(start,14,'box'),
  section(start+14,7,'inCup'),section(end,old.first+old.count-end,old.mesh)].filter(q=>q.count));
}
