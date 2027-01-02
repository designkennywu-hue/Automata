// From capital: node chunk/audit/monument-motion.mjs [--baseline] [--json]
// Optional arguments: full=88 mid=12 spread=.10 output=/tmp/trees.svg --native
// CPU-only perspective raster of the generator's actual indexed triangles.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {writeFileSync} from 'node:fs';
import {tree} from '../../src/chunk/monument-park.js';
import {MESH,VERT,INDEX} from '../../src/meshes.js';

const args=process.argv.slice(2),baseline=args.includes('--baseline');
const option=(name,value)=>Number(args.find(a=>a.startsWith(name+'='))?.split('=')[1]??value);
const full=option('full',88),mid=option('mid',12),spread=option('spread',.1);
const output=args.find(a=>a.startsWith('output='))?.slice(7);
const samples=args.includes('--native')?1:2,perPixel=samples**2;
assert(full>mid&&mid>0&&spread>=0&&spread<.5);
const {min,max,abs,sin,cos,ceil,floor,PI}=Math,rad=PI/180;
const angles=[[0,0],[17,-13],[43,6],[89,19],[133,-24],[202,11],[276,-5],[323,36]];
const focal=1080/(2*Math.tan(36*rad)); // fountain uses a vertical FOV of 72 degrees.
const suffixes=baseline?['','~']:['','Mid','~'];
const comparisons=baseline?[[0,1]]:[[0,1],[1,2],[0,2]];
const sizes=[...new Set([12,24,38,56,88,130,190,...[mid,full].flatMap(n=>[n*(1-spread),n,n*(1+spread)])])].sort((a,b)=>a-b);
const round=x=>+x.toFixed(3);
const meshes=new Map(),models=[],dropouts=[];
function part(name,w,h,d){
  for(const suffix of suffixes){
    const id=name+suffix,m=MESH[id];
    assert(m?.count>0&&m.count%3===0,'Missing triangle mesh '+id);
    const P=new Float64Array(m.count*3);
    for(let i=0;i<m.count;i++){
      const j=INDEX[i+m.first]*6;
      P[3*i]=VERT[j]*w;
      P[3*i+1]=VERT[j+1]*h;
      P[3*i+2]=VERT[j+2]*d;
    }
    assert(P.every(Number.isFinite),'Invalid position in '+id);
    meshes.set(id,P);
  }
  return {name,h,scale:max(w,h,d)};
}
// Use exact emitted dimensions, including the wider leaf spread. No fitting
// meshes to a shared bounding box after projection.
for(const [type,n,k] of [['full',4,1],['slim',3,.6]])for(let i=0;i<n;i++){
  const parts=[];
  tree({
    rnd:(a,b)=>b==null?a*.5:(a+b)/2,
    pick:list=>list[i],
    put:(name,x,y,z,w,h,d)=>parts.push(part(name,w,h,d))
  })(0,0,0,k);
  const [wood,leaf]=parts;
  assert(wood.name.endsWith('wood'+i)&&leaf.name.endsWith('leaf'+i));
  models.push({id:type+i,wood,leaf});
}
function fingerprint(suffix){
  const hash=createHash('sha256');
  let triangles=0;
  for(const name of models.flatMap(m=>[m.wood.name,m.leaf.name]).map(n=>n+suffix).sort()){
    const m=MESH[name],values=new Float32Array(m.count*6);
    triangles+=m.count/3;
    for(let i=0;i<m.count;i++){
      const p=INDEX[i+m.first]*6;
      for(let j=0;j<6;j++)values[6*i+j]=VERT[p+j];
    }
    hash.update(name).update(values);
  }
  return {suffix,triangles,digest:hash.digest('hex')};
}
const geometry=suffixes.map(fingerprint);
const original='3ff6c02c0b8d149d39971f515eb6efce4daad9b9c258c03a477360e5ca807252';
assert.equal(geometry[0].digest,original,'Full-resolution reference changed');
assert.equal(geometry.at(-1).digest,'4635ac481bf5ee9bac6f7ec672a4af9dc59bbe161ac597637219b862e9b239f3',
  'Far reference changed');
assert.equal(Object.keys(MESH).filter(n=>/^monpark(slim)?(leaf|wood)\d$/.test(n)).length,14,'Check all tree families');
if(!baseline)assert(geometry[0].triangles>geometry[1].triangles&&geometry[1].triangles>geometry[2].triangles,
  'Mid detail should sit between full and far geometry costs');

// Four coverage samples per pixel by default. Use perspective divide, opaque backface
// culling, and a common viewport. Keep sky holes inside the crown.
const axes=Array.from({length:32},(_,i)=>[cos(i*PI/16),sin(i*PI/16)]);
function mask(size){
  const n=ceil(size*1.30+3)*2,m=n*samples,bits=new Uint8Array(m*m);
  const coverage=new Uint8Array(n*n),left=new Int32Array(m).fill(m),right=new Int32Array(m).fill(-1);
  let count=0;
  function tri(ax,ay,bx,by,cx,cy){
    const ux=bx-ax,uy=by-ay,vx=cx-ax,vy=cy-ay;
    const area=ux*vy-uy*vx;
    if(area>=0)return;
    const x0=ceil(min(ax,bx,cx)-.5),x1=floor(max(ax,bx,cx)-.5);
    const y0=ceil(min(ay,by,cy)-.5),y1=floor(max(ay,by,cy)-.5);
    assert(x0>=0&&y0>=0&&x1<m&&y1<m,'Silhouette left the viewport');
    for(let y=y0;y<=y1;y++){
      let u=(x0+.5-ax)*vy-(y+.5-ay)*vx,v=(y+.5-ay)*ux-(x0+.5-ax)*uy;
      for(let x=x0;x<=x1;x++,u+=vy,v-=uy){
        const p=y*m+x;
        if(u>0||v>0||u+v<area||bits[p])continue;
        bits[p]=1;
        count++;
        coverage[floor(y/samples)*n+floor(x/samples)]++;
        left[y]=min(left[y],x);
        right[y]=max(right[y],x);
      }
    }
  }
  function finish(){
    if(!count)return {coverage,edge:null,area:0};
    // Outer support in 32 screen directions. Area tests below still count
    // changes in the interior even if the extremities are unchanged.
    const edge=axes.map(([a,b])=>{
      let v=-Infinity;
      for(let y=0;y<m;y++)if(right[y]>=0)v=max(v,a*(a<0?left[y]:right[y])+b*y);
      return v/samples;
    });
    return {coverage,edge,area:count/perPixel};
  }
  return {centre:m/2,tri,finish};
}
function draw(model,kind,suffix,px,yaw,pitch,size){
  const parts=kind==='pair'?[model.wood,model.leaf]:[model[kind]];
  const target=parts.at(-1),distance=target.scale*focal/px,centre=target.h*.65;
  const ca=cos(yaw*rad),sa=sin(yaw*rad),cp=cos(pitch*rad),sp=sin(pitch*rad);
  const {centre:n,tri,finish}=mask(size),p=new Float64Array(6);
  for(const part of parts){
    const V=meshes.get(part.name+suffix);
    for(let i=0;i<V.length;i+=9){
      for(let j=0;j<3;j++){
        const k=i+j*3,x=V[k],y=V[k+1]-centre,z=V[k+2],t=sa*x+ca*z;
        const depth=distance-(cp*t+sp*y);
        assert(depth>.3,'Camera clips a tree');
        const scale=focal*samples/depth;
        p[2*j]=n+(ca*x-sa*z)*scale;
        p[2*j+1]=n+(sp*t-cp*y)*scale;
      }
      tri(p[0],p[1],p[2],p[3],p[4],p[5]);
    }
  }
  const image=finish();
  if(!image.area)dropouts.push({model:model.id,kind,suffix,px:round(px),yaw,pitch});
  return image;
}
function difference(a,b){
  let change=0;
  assert.equal(a.coverage.length,b.coverage.length);
  for(let i=0;i<a.coverage.length;i++)change+=abs(a.coverage[i]-b.coverage[i]);
  change/=perPixel;
  const sum=a.area+b.area;
  const edges=a.edge&&b.edge?a.edge.map((v,i)=>abs(v-b.edge[i])):null;
  return {before:a.area,after:b.area,delta:change,coverage:a.area?(b.area/a.area-1)*100:NaN,
    iou:sum?100*(sum-change)/(sum+change):NaN,
    outline:edges?edges.reduce((a,b)=>a+b)/edges.length:NaN,tip:edges?max(...edges):NaN};
}
function square(u,w){
  const {tri,finish}=mask(20);
  const v=u*samples,t=(u+w)*samples;
  tri(v,5*samples,v,15*samples,t,15*samples);
  tri(v,5*samples,t,15*samples,t,5*samples);
  return finish();
}
const ref=square(5,10),same=difference(ref,square(5,10)),shift=difference(ref,square(8,10));
assert.equal(same.before,100);
assert.equal(same.iou,100);
assert.equal(same.tip,0);
assert.equal(shift.delta,60);
assert.equal(shift.tip,3);
assert.equal(difference(ref,square(5,5)).coverage,-50);
const names=baseline?['full','far']:['full','mid','far'];
const rows=[],regressions=[];
for(const px of sizes)for(const model of models)for(const [yaw,pitch] of angles)for(const kind of ['leaf','wood','pair']){
  const images=suffixes.map(s=>draw(model,kind,s,px,yaw,pitch,px));
  const start=rows.length;
  for(const [i,j] of comparisons){
    const row={id:model.id,kind,px:round(px),yaw,pitch,change:names[i]+'-'+names[j],...difference(images[i],images[j])};
    const limit=i===0&&names[j]==='mid'?full:mid;
    if(abs(px-limit)<=spread*limit+1e-6){
      // A 0.5% dolly and 0.35 degree orbit through the switch. Compare the
      // same motion with both frames rendered at the preceding level.
      const previous=draw(model,kind,suffixes[i],px*1.005,yaw-.35,pitch,px);
      row.control=difference(previous,images[i]).delta;
      row.switch=difference(previous,images[j]).delta;
      row.excess=row.switch-row.control;
    }
    rows.push(row);
  }
  // Test each angle at the proposed full switch and both spread limits.
  // A better group mean must not conceal a regression on a single tree.
  if(!baseline&&abs(px-full)<=spread*full+1e-6){
    const next=rows[start],coarse=rows[start+2];
    if(!(next.delta<coarse.delta&&next.iou>coarse.iou&&next.outline<coarse.outline))
      regressions.push({id:model.id,kind,px:round(px),yaw,pitch,
        delta:[next.delta,coarse.delta],iou:[next.iou,coarse.iou],outline:[next.outline,coarse.outline]});
  }
}
function summarize(group){
  const average=k=>round(group.reduce((s,t)=>s+t[k],0)/group.length);
  const worst=group.reduce((w,t)=>t.tip>w.tip?t:w);
  const sorted=group.map(r=>r.tip).sort((a,b)=>a-b);
  return {n:group.length,before:average('before'),after:average('after'),delta:average('delta'),coverage:average('coverage'),
    iou:average('iou'),outline:average('outline'),p95:round(sorted[ceil(sorted.length*.95)-1]),
    tip:round(worst.tip),worst:worst.id+'@'+worst.yaw+'/'+worst.pitch,
    ...(group[0].control==null?{}:{control:average('control'),switch:average('switch'),excess:average('excess')})};
}
if(dropouts.length){
  console.error('Empty projections',dropouts.length,JSON.stringify(dropouts.slice(0,8)));
  process.exitCode=1;
}
if(regressions.length){
  console.error('Mid failed to improve the direct switch',regressions.length,JSON.stringify(regressions.slice(0,4)));
  process.exitCode=1;
}
if(args.includes('--json'))console.log(JSON.stringify({geometry,angles,full,mid,spread,perPixel,dropouts,regressions,rows}));
else{
  console.log(geometry);
  for(const [i,j] of comparisons){
    const change=names[i]+'-'+names[j];
    console.log(change,'scale, part, samples, area before/after, changed px, area %, IoU %, mean outline, p95/max tip, worst, motion px before/after/excess');
    for(const px of sizes)for(const kind of ['leaf','wood','pair']){
      const group=rows.filter(r=>r.kind===kind&&r.px===round(px)&&r.change===change);
      if(kind!=='pair'&&px!==mid&&px!==full)continue;
      console.log(round(px),kind,...Object.values(summarize(group)));
    }
  }
}

// A diagnostic contact sheet preserves the actual sampling grid. Show both
// sides of the worst outline switch and the largest local change at each size.
function sheet(path){
  assert(!baseline&&path.endsWith('.svg'),'Use output=...svg with the three-level sweep');
  const svg=['<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="1130" viewBox="0 0 1440 1130">',
    '<rect width="1440" height="1130" fill="#f7f8f6"/>'];
  const label=(x,y,value,size=18,color='#263e49',weight=400)=>
    svg.push(`<text x="${x}" y="${y}" font-family="Arial, sans-serif" font-size="${size}" fill="${color}" font-weight="${weight}">${value}</text>`);
  label(44,49,'Monument park trees',34,'#102731',700);
  label(44,84,`Detail switches at 1,080p   /   ${perPixel} sample${perPixel===1?'':'s'} per pixel   /   56 views per scale   /   magnified pixels`,18);
  label(1037,50,'Lost',19,'#b6401b',700);
  label(1112,50,'Gained',19,'#007a67',700);
  label(1210,50,'Retained',19,'#798993',700);
  const cols=[312,593,874,1155];
  for(const [j,t] of ['Approach','Same mesh','After switch','Gain and loss'].entries())label(cols[j],134,t,20,'#132f38',700);
  let row=0;
  for(const [px,i] of [[full,0],[mid,1]]){
    const choices=rows.filter(r=>r.change===names[i]+'-'+names[i+1]&&r.px===px&&r.kind==='pair');
    for(const key of ['tip','delta']){
      const r=choices.reduce((a,b)=>b[key]>a[key]?b:a);
      const model=models.find(m=>m.id===r.id),y=153+row++*229;
      const frames=[draw(model,'pair',suffixes[i],px*1.005,r.yaw-.35,r.pitch,px),
        draw(model,'pair',suffixes[i],px,r.yaw,r.pitch,px),draw(model,'pair',suffixes[i+1],px,r.yaw,r.pitch,px)];
      const n=Math.sqrt(frames[0].coverage.length);
      let l=n,h=0,t=n,b=0;
      for(const f of frames)for(const [idx,v] of f.coverage.entries())if(v){
        l=min(l,idx%n);h=max(h,idx%n);t=min(t,floor(idx/n));b=max(b,floor(idx/n));
      }
      const zoom=max(1,floor(min(238/(h-l+1),183/(b-t+1))));
      label(44,y+31,`${px} px    ${names[i]} → ${names[i+1]}`,22,'#12353b',700);
      label(44,y+62,key==='tip'?'Largest tip shift':'Most changed pixels',17,'#42616d',700);
      label(44,y+90,`${r.id}   /   ${r.yaw}°   /   ${r.pitch}°`,17);
      label(44,y+123,`Area   ${r.before} → ${r.after} px`,17);
      label(44,y+151,`Changed   ${r.delta} px`,17);
      label(44,y+179,`Tip   ${r.tip.toFixed(2)} px     Zoom  ${zoom}×`,17);
      for(const [j,x] of cols.entries()){
        svg.push(`<rect x="${x}" y="${y}" width="256" height="207" fill="#ffffff" stroke="#cbd6d6"/>`);
        const paths=new Map();
        for(let v=t;v<=b;v++)for(let u=l;u<=h;u++){
          const k=v*n+u,a=frames[1].coverage[k],d=frames[2].coverage[k];
          const color=j<3?'#173842':d===a?'#a6b1b7':d>a?'#00856c':'#ca5023';
          const opacity=(j<3?frames[j].coverage[k]:d===a?a:abs(d-a))/perPixel;
          if(!opacity)continue;
          const style=`fill="${color}" opacity="${opacity}"`;
          paths.set(style,(paths.get(style)||'')+`M${u-l} ${v-t}h1v1h-1z`);
        }
        const X=x+floor((256-zoom*(h-l+1))/2),Y=y+floor((207-zoom*(b-t+1))/2);
        svg.push(`<g shape-rendering="crispEdges" transform="translate(${X} ${Y}) scale(${zoom})">`);
        for(const [style,d] of paths)svg.push(`<path ${style} d="${d}"/>`);
        svg.push('</g>');
      }
    }
  }
  label(44,1101,'Approach moves 0.35° toward the next view. The final three panels share one camera. Colour strength shows the change in coverage.',17);
  svg.push('</svg>');
  writeFileSync(path,svg.join('\n'));
}
if(output)sheet(output);
