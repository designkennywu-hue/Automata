// T-042 · rank the actual blank faces in the B14 fixed cameras.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const root='/tmp/astra-b14/shops/after/capital',out='/tmp/astra-b15/walls';
mkdirSync(out,{recursive:true});
process.env.ROOT=root;
const read=p=>JSON.parse(readFileSync(p));
const model=read(root+'/src/chunk/campus-mass.json');
const list=['surface10','courtTurn','kitLong','stage07','fitDiner','arcadeNear','arcadeBend'];
process.argv.splice(2,100,'city',out,'size=960x540','range=800','seed=8');
const {render,instance,depth,world,width,height}=await import('./geometry.mjs');
const first=world.copies-model.draws.length,visible={};
for(const view of list){
 const cam=model.views[view+'-day'];assert(cam);
 const {sin,cos,tan,abs}=Math,angle=Math.PI/180,p=angle*cam.pitch,a=angle*cam.yaw;
 const sa=sin(a),ca=cos(a),cp=cos(p),sp=sin(p),k=height/(2*tan(angle*cam.fov/2));
 const X=cam.x+sa*cp*cam.dist,Y=cam.y+sp*cam.dist,Z=cam.z+ca*cp*cam.dist;
 render(cam);
 for(let i=0;i<instance.length;i++){
  const id=instance[i]-first;
  if(id<0||model.draws[id]?.mesh!=='box')continue;
  const off=id*12,d=model.data;
  if(d[off+5]<5&&![2606,3172,3204,3235,3269,3302].includes(id)||Math.max(d[off+4],d[off+6])<4)continue;
  const rec=visible[id]??={id,row:d.slice(off,off+12),views:{}};
  const [x,y,z,r,w,h,l]=rec.row;
  const s=1/depth[i],u=(i%width+.5-width/2)*s/k,v=(height/2-Math.floor(i/width)-.5)*s/k;
  const ahead=sp*v+cp*s,dx=X+ca*u-sa*ahead-x,dz=Z-sa*u-ca*ahead-z,dy=Y+cp*v-sp*s-y;
  const t=cos(r)*dx-sin(r)*dz,b=sin(r)*dx+cos(r)*dz;
  const gaps=[abs(t+w/2),abs(t-w/2),abs(b+l/2),abs(b-l/2),abs(dy-h),abs(dy)];
  const face=['W','E','N','S','top','base'][gaps.indexOf(Math.min(...gaps))];
  const stats=rec.views[view]??={count:0,faces:{},box:[width,height,0,0]};
  stats.faces[face]=(stats.faces[face]||0)+1;stats.count++;
  const sx=i%width,sy=Math.floor(i/width);
  stats.box=[Math.min(sx,stats.box[0]),Math.min(sy,stats.box[1]),Math.max(sx,stats.box[2]),Math.max(sy,stats.box[3])];
 }
}
writeFileSync(out+'/faces.json',JSON.stringify(visible,null,2));
const atlas=read('/tmp/astra-b9/campus/atlas.json');
const reg=read('research/campus-register.json');
const extensions={2128:[1685,'street wing'],2129:[1685,'rear annex'],2605:[1698,'shop flank'],2606:[1698,'upper workroom'],...Object.fromEntries([3172,3204,3235,3269,3302].map(i=>[i,[1771,'linen wing']])),5152:[1812,'repair rooms']};
const blocks=Object.values(visible).filter(t=>(t.id>=3550&&t.id<=3900||extensions[t.id])&&Object.values(t.views).some(t=>t.count>=150)).map(t=>{
 const {id,row:[x,y,z,angle,w,h,d],views}=t;
 const plot=extensions[id]?.[0]??atlas.plots.findIndex(p=>Math.hypot(p.x-x,p.z-z)<.0005);
 assert(plot>=0,'No plot at '+id);
 const shop=reg.leases.find(q=>q.plot===plot),flat=reg.source.flats.find(q=>q.plot===plot);
 const use=extensions[id]?.[1]||[shop?.use,flat?.form].filter(Boolean).join(' + ')||(h>18?'upper flats*':'walk-up*');
 const counts={},eyes=[];
 for(const [eye,q] of Object.entries(views)){
  for(const [k,c] of Object.entries(q.faces))counts[k]=Math.max(counts[k]||0,c);
  if(q.count>=100)eyes.push(eye);
 }
 const faces=Object.keys(counts).filter(k=>k!=='base'&&counts[k]>=65).sort((a,b)=>counts[b]-counts[a]);
 return {id,plot,use,x,z,w,h,d,y:y-10,angle,counts,faces,eyes};
});
writeFileSync(out+'/blocks.json',JSON.stringify(blocks,null,2));
const lines=blocks.map(t=>'| '+[t.id,t.plot,t.h.toFixed(2),t.use,t.faces.join(' '),t.eyes.join(', ')].join(' | ')+' |');
writeFileSync('research/wall-faces.md',`# T-042 · Which walls need a working face?

The diner’s neighbour 1711 covers 24.9% of fitDiner. Both returns of plot 1796 behind the tree cover 12.1% of surface10. On the skyline, the linen block 1772 and the gallery pair 1769 and 1770 cover 12.1% of kitLong between them. The blank faces beside the stage belong mainly to produce plot 1963 and its neighbour 1962.

The [survey](../chunk/audit/wall-faces.mjs) projects each visible sample at 960 × 540 back onto its nearest box plane. It uses the approved B14 joined shops, seed 8. Each block below covers 150 or more pixels in at least one view. Eyes under 100 pixels and faces under 65 are omitted. W and E mean negative and positive local x. N and S mean negative and positive local z. The lot rotation matters. Heights are wall heights in metres. The ground datum is 10 m. Uses come from the [lease register](campus-register.md) and the street plan. A star marks a proposed architectural use only. No addresses change.

| Draw | Plot | Height | Use | Seen | Eyes |
|---:|---:|---:|---|---|---|
${lines.join('\n')}

The [Court Walk kit](court-kit.md) sets the scale of sashes, projecting shades, condensers and gaps between groups. [Wanhua](taipei-geometry.md) informs the distinction between deep sites and shallow additions. The B14 review asks for more depth on the skyline, selected service windows on side walls and clear stretches of plaster. Leave the ground floors and every trip intact. The new work is a private test.
`);
console.log(blocks.length,'blocks',blocks.map(t=>t.id+':'+t.faces.join('')).join(' '));
