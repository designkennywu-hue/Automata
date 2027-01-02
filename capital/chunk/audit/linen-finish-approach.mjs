// Keep the physical fixtures, change the angular response once for
// every ceiling source. Prevent illumination *above* the emitting plane.
export function approach(K){
 const {w,h,prior,b,emit,f,src,lamp,patch}=K,{glow,plaster,wood,brass,metal,linen,parquet}=K.mats;
 const {sun,ivory,ink,night,cedar,gilt,peach,amber,sea,pale,tea,sand}=K.palette;
 let c=prior.lightBase;
 for(const {name,mode,data:old} of prior.lamps){
  const data=old.slice(),horizon=Math.hypot(data[8],data[10])+.002;
  if(data[11]<horizon)data[11]=horizon;
  if(mode==='day'){
   w.lights.set(data,c);c+=12;
  }else{
   const q=w.threadLane.street.practicals;
   q.splice(q.length-12*(10-mode),12,...data);
  }
  h.aims.push({name,mode,data});
 }
 if(c!==w.lights.length)throw Error('Light ordinal mismatch');
 // The renderer has no local light shadow map. A broad, low radiance
 // upward lobe under each slab approximates the diffuse floor return.
 for(let j=0;j<=14;j++){
  const odd=!!(j%2),z=odd?8.381:13.522,level=j*1.75-f.H;
  lamp('landing return '+j,2.033,z,level+1.46,3.78,sun,j===14?3.34:2.377,2.35,[0,1,0],.368);
 }
 for(const [id,u,v,k] of [['cut',8.403,5.54,2.966],['press',8.421,8.164,2.74],
  ['kitchen',8.372,11.27,3.689],['entry',7.526,13.617,2.32],['lift',4.923,13.5,2.301]]){
  lamp(id+' reflected',u,v,1.481,4.417,sun,k,2.754,[0,1,0],.324);
 }
 // A pale ceiling under the roof, scribed to the landing trim. Lower
 // only the topmost fixture so it still sits on the finished ceiling.
 for(const it of prior.added)if(it.y>3.3&&it.u<3.9){
  if(['landing light bed','opal landing lamp'].includes(it.name)){
   const d=w.data,k=12*it.id;
   patch(it.id,1,[d[k+1]-.056]);
   h.renamed[it.id]=it.name;
  }
 }
 b('landing limewash',.241,3.90,12.44,14.712,3.444,3.5,ivory,plaster);
 b('sky reveal',.20,.241,12.44,12.555,3.444,3.5,ivory,plaster);
 b('lintel undercoat',4.1,6.45,12.38,14.8,3.408,3.5,ivory,plaster,
   prior.added.find(q=>q.name==='portal beam').id);
 // Lower edge matches the old housing. The rail turns across the top
 // of the existing stair spine. No cut into the continuous load path.
 // Keep the actual loadbearing spine at its old footprint and position.
 // The portion above the landing is the woodguard rather than plaster.
 const spine=f.start+f.records.findIndex(([s])=>s==='spine');
 patch(spine,5,[f.H-.025]);
 h.renamed[spine]='spine to landing';
 b('newel side',1.89,2.21,9.32,12.44,0,1.04,night,wood);
 b('newel face',1.89,2.21,12.44,12.54,0,1.04,night,wood);
 b('guard capping',1.89,2.21,9.32,12.54,1.04,1.105,peach,wood);
 b('newel trim',1.899,2.201,12.54,12.555,.925,1.025,gilt,brass);
 for(const u of [1.907,1.997,2.087,2.177])b('grooved return',u,u+.026,12.54,12.579,.079,.925,cedar,wood);
 // A second, slightly forward aiming lobe beneath the same porch strip.
 // Its beam reaches the road on the approach rather than just the reveal.
 lamp('street tread',1.007,15.489,-21.868,5.49,sun,28.72,1.228,[0,-1,.477],.455);
 b('address rail',.723,1.308,15,15.042,-21.954,-21.789,ink,metal);
 for(const Y of [-21.954,-21.8])b('address rim',.723,1.308,15.042,15.052,Y,Y+.011,gilt,brass);
 for(let j=0;j<2;j++){
  const x=.936+j*.158,y=-21.934;
  for(const h of (j?[1,2]:[0,1,2]))b('8A ink',x-.041,x+.041,15.042,15.047,y+.056*h,y+.056*h+.013,sun,glow,undefined,1.724);
  for(const dx of [-.041,.028])for(const dy of [.013,.069])b('8A ink',x+dx,x+dx+.013,15.042,15.047,y+dy,y+dy+.043,sun,glow,undefined,1.724);
 }
 // Continue the living-room ceiling and parquet through to the doors.
 b('sealed hall ceiling',4.02,6.65,3.92,6.84,3.407,3.5,ivory,plaster);
 b('hall boards',4.02,6.65,3.92,6.84,0,.009,[.393,.222,.119],parquet);
 for(const [x,X] of [[3.95,5.28],[5.50,6.70]])b('sliding threshold',x,X,3.80,3.92,0,.009,peach,wood);
 b('sliding threshold',3.90,4.02,5.13,6.31,0,.009,peach,wood);
 b('bath threshold',6.51,6.65,7.31,8.51,0,.009,gilt,brass);
 b('storage base',4.235,5.875,6.428,6.84,.009,.124,ink,wood);
 b('print chest',4.23,5.88,6.42,6.84,.124,2.14,cedar,wood,src('hall storage'));
 for(let k=0;k<4;k++){
  const x=4.24+k*.407;
  b('panelled storage',x,x+.4,6.391,6.42,.135,2.124,k===3?night:peach,wood);
  const q=x+(k%2?.032:.34);
  b('pull',q,q+.03,6.367,6.391,1.064,1.334,gilt,brass);
 }
 b('hall bed',4.544,5.924,5.128,5.389,3.368,3.407,night,metal);
 b('ceiling inlay',4.572,5.896,5.152,5.363,3.347,3.368,sun,glow,src('ceiling strip',3),1.614);
 lamp('hall',5.234,5.26,3.237,4.63,sun,6.18,.844,[0,-1,0],.05);
 lamp('hall desk switch',5.234,5.26,3.237,4.63,sun,9.87,.844,[0,-1,0],.05,3);
 lamp('hall reflected',5.31,5.431,1.514,3.7,sun,2.474,2.576,[0,1,0],.387);
}
