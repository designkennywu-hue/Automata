// CPU projection of just the changing wall factor. The engine builds the
// 64³ noise atlas from a four-cell lattice in channel 0. Reproduce it, with
// the same byte quantisation, then do trilinear filtering at level zero.
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const base='/tmp/astra-b10/court',root=base+'/rain/capital',old='/tmp/astra-b9/court/repair/capital';
const spec=dir=>JSON.parse(readFileSync(dir+'/src/chunk/trial.json'));
const previous=spec(old),next=spec(root);
assert.deepEqual(previous,next);
process.env.ROOT=root;
process.argv=[...process.argv.slice(0,2),'city',base,'size=1440x810','range=260','seed=8'];
const {width:W,height:H,world,paint,png,render,depth,instance}=await import('./geometry.mjs');
const {floor,sin,cos,PI,min,max,abs,sqrt}=Math;
const fract=x=>x-floor(x),mix=(a,b,f)=>a+(b-a)*f,sm=x=>x*x*(3-2*x);
const smooth=(a,b,v)=>sm(min(1,max(0,(v-a)/(b-a))));
const hash=(x,y)=>fract(sin(x*127.1+y*311.7)*43758.5453);
function sample(get,x,y,z,ec){
 const a=floor(x),b=floor(y),c=floor(z);
 const u=ec(fract(x)),v=ec(fract(y)),w=ec(fract(z));
 const row=(j,k)=>mix(get(a,j,k),get(a+1,j,k),u);
 return mix(mix(row(b,c),row(b+1,c),v),mix(row(b,c+1),row(b+1,c+1),v),w);
}
let seed=5;
const grid=Float32Array.from({length:64},()=> (seed=seed*16807%2147483647)/2147483647);
const g=(x,y,z)=>grid[(x&3)+4*(y&3)+16*(z&3)];
const data=Uint8Array.from({length:64**3},(_,i)=>255*Math.fround(sample(g,(i&63)/16,((i>>6)&63)/16,(i>>12)/16,sm)));
const get=(x,y,z)=>data[(x&63)+64*(y&63)+4096*(z&63)]/255;
const noise=(x,y,z)=>sample(get,x/5.3*64-.5,y/61*64-.5,z/5.3*64-.5,q=>q);
const results={};
for(const d of ['oldRain','newRain'])mkdirSync(base+'/'+d,{recursive:true});
for(const label of ['surface40-day','surface10-day','courtTurn','courtBridge']){
 const cam=next.views[label],a=cam.yaw*PI/180,p=cam.pitch*PI/180;
 const c=cos(a),s=sin(a),v=cos(p),h=sin(p),f=H/(2*Math.tan(cam.fov*PI/360));
 render(cam);
 const {raw}=paint(),before=Buffer.from(raw),after=Buffer.from(raw),D=world.data;
 let samples=0,marked=0,oldBands=0,wideAfter=0;
 for(let i=0;i<W*H;i++){
  const k=instance[i]*12;
  if(k<0||D[k+11]!==-3||D[k+5]<=.44)continue;
  const d=1/depth[i],dx=(i%W+.5-W/2)*d/f,dy=(H/2-floor(i/W)-.5)*d/f;
  const x=cam.x+dx*c+s*(dy*h-d*v),y=cam.y+dy*v-d*h,z=cam.z-dx*s+c*(dy*h-d*v);
  const down=D[k+1]+D[k+5]-y;
  if(down<.00015||abs(y-D[k+1])<.00015)continue;
  const A=D[k+3],u=(x-D[k])*cos(A)-(z-D[k+2])*sin(A),t=(x-D[k])*sin(A)+(z-D[k+2])*cos(A);
  const across=abs(abs(u)-D[k+4]/2)<.001?t:u,slot=across/.91;
  const seedWall=floor(D[k]*11+D[k+2]*3+D[k+1]*7);
  const fall=hash(floor(slot)+1,seedWall+7),bias=hash(floor(slot)+2,seedWall+17);
  const w=.011+.032*bias*bias,l=min(.86*D[k+5],.21+2.38*fall*fall);
  const off=abs((fract(slot)-(.19+.62*bias))*.91+.006*sin(4.6*down+9*fall));
  const span=d/f/3.2,foot=min(.11,max(.003,span*.62));
  const gain=(1-smooth(.003,w+foot,off))*(1-smooth(.21*l,l,down))*w/(w+foot)*(1-smooth(.07,.23,span));
  const intensity=gain*(.12+.15*fall),orig=.30*smooth(.36,.62,noise(x,y,z));
  const scale=smooth(-.2,.3,.25),light=(1-.084*scale)*(1-intensity);
  samples++;if(intensity>.01)marked++;
  if(down>2.59){if(orig>.17)oldBands++;if(intensity>0)wideAfter++}
  const j=1+i*3+floor(i/W);
  for(let t=0;t<3;t++){
   before[j+t]=Math.round(raw[j+t]*sqrt(1-orig*scale));
   after[j+t]=Math.round(raw[j+t]*sqrt(light));
  }
 }
 results[label]={samples,marked,oldBands,wideAfter};
 assert(samples>0&&!wideAfter);
 png(base+'/oldRain/city-'+label+'.png',before);
 png(base+'/newRain/city-'+label+'.png',after);
}
console.log(results);
writeFileSync(base+'/runoff.json',JSON.stringify(results,null,2)+'\n');
