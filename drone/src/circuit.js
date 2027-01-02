import * as T from 'three';

// Counter-clockwise in world space. The long western straight leads to a
// double hairpin, a climbing loop in plan, then the short technical section.
const controls = [
  [-464,250],[-464,130],[-464,-40],[-462,-159],[-442,-218],[-386,-224],
  [-363,-185],[-372,-94],[-351,-54],[-293,-61],[-253,-114],[-286,-212],
  [-250,-304],[-204,-406],[-154,-449],[-98,-432],[-89,-379],[-140,-260],
  [-91,-190],[-116,-91],[-171,-22],[-253,40],[-249,99],[-335,142],
  [-324,195],[-212,222],[-171,272],[-205,331],[-326,406],[-414,454],
  [-462,428],[-465,351]
];
export const grid = [-464,273];
export function coursePath() {
  const curve = new T.CatmullRomCurve3(controls.map(([x,z])=>new T.Vector3(x,0,z)),true);
  curve.arcLengthDivisions=4096;
  const count=Math.ceil(curve.getLength()/2);
  let path=curve.getSpacedPoints(count).slice(0,-1).map(p=>[p.x,p.z]);
  // Round joins before offsetting the wide runoff strips.
  for(let k=0;k<3;k++) path=path.map((p,i)=>{
    let x=0,z=0;
    for(let j=-6;j<=6;j++){const a=path[(i+j+count)%count]; x+=a[0]; z+=a[1];}
    return [x/13,z/13];
  });
  const rows=path.map(([x,z],i)=>{
    const a=path[(i+count-1)%count], b=path[(i+1)%count];
    const dx=b[0]-a[0], dz=b[1]-a[1], l=Math.hypot(dx,dz);
    return {x,z,nx:-dz/l,nz:dx/l};
  });
  const length=rows.reduce((sum,p,i)=>{
    const q=rows[(i+1)%count];
    return sum+Math.hypot(p.x-q.x,p.z-q.z);
  },0);
  return {rows,length};
}

// Tileable aggregate at several scales. Mipmaps keep the pebbles from
// shimmering past the camera on the straights.
function asphalt() {
  const size=512, pixels=new Uint8Array(size*size*4);
  let seed=2037;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const levels=[8,32,128].map(n=>{
    const values=Float32Array.from({length:n*n},()=>random()-.5);
    const sample=(x,y)=>values[(y%n)*n+x%n];
    return (x,y)=>{
      const u=x*n/size,v=y*n/size,i=Math.floor(u),j=Math.floor(v);
      const a=T.MathUtils.lerp(sample(i,j),sample(i+1,j),u-i);
      const b=T.MathUtils.lerp(sample(i,j+1),sample(i+1,j+1),u-i);
      return T.MathUtils.lerp(a,b,v-j);
    };
  });
  for(let y=0;y<size;y++) for(let x=0;x<size;x++){
    const fleck=random(), gravel=fleck<.035 ? -70 : fleck>.94 ? 50 : 0;
    const shade=192+levels[0](x,y)*16+levels[1](x,y)*24+levels[2](x,y)*46
      +gravel+(random()-.5)*85;
    const k=(y*size+x)*4;
    pixels[k]=pixels[k+1]=pixels[k+2]=T.MathUtils.clamp(shade,40,255);
    pixels[k+3]=255;
  }
  const grain=new T.DataTexture(pixels,size,size);
  grain.wrapS=grain.wrapT=T.RepeatWrapping;
  grain.magFilter=T.LinearFilter;
  grain.minFilter=T.LinearMipmapLinearFilter;
  grain.generateMipmaps=true;
  grain.anisotropy=8;
  grain.needsUpdate=true;
  return new T.MeshStandardMaterial({
    map:grain,bumpMap:grain,bumpScale:.006,roughness:.91,metalness:0,
    vertexColors:true,polygonOffset:true,polygonOffsetUnits:-2
  });
}

export function circuit(kit) {
  const {rows,length}=coursePath(), {block,detail}=kit;
  const xyz=[],colors=[],uv=[],indices=[];
  const pavement=new T.Color(0x41454b), shoulder=new T.Color(0x70757a);
  const seam=new T.Color(0x25292c), white=new T.Color(0xffffff);
  const red=new T.Color(0xe62e32), yellow=new T.Color(0xffbf2c);
  const level=.005; // Below the tyre marks left by the vehicles.
  const point=(p,w)=>[p.x+p.nx*w,level,p.z+p.nz*w];
  function vertex([x,y,z],color) {
    xyz.push(x,y,z);
    uv.push(x/8,z/8);
    colors.push(color.r,color.g,color.b);
  }
  // Cross-sections run from left to right, in the direction of travel.
  function join(a,b) {
    indices.push(a,a+1,b,b,a+1,b+1);
  }
  function strip(a,b,l,r,color) {
    const start=xyz.length/3;
    vertex(point(a,l),color); vertex(point(a,r),color);
    vertex(point(b,l),color); vertex(point(b,r),color);
    join(start,start+2);
  }

  // A line of worn rubber sweeps towards the inside of each bend. Blend
  // across both tyre paths so the effect stays subtle in the driving view.
  const at=i=>rows[(i+rows.length)%rows.length];
  const sections=rows.map((p,i)=>{
    const a=at(i-17),b=at(i+17);
    const turn=(a.x+b.x-2*p.x)*p.nx+(a.z+b.z-2*p.z)*p.nz;
    const offset=7*Math.tanh(turn/19);
    const wear=.10+.26*Math.min(1,Math.abs(turn)/17);
    const start=xyz.length/3;
    const lane=(w,t)=>vertex(point(p,w),pavement.clone().multiplyScalar(1-wear*t));
    lane(-13,0);
    for(const [w,t] of [[-4,0],[-1.6,.62],[-1,1],[-.55,.63],[0,.45],[.55,.63],[1,1],[1.6,.62],[4,0]])
      lane(offset+w,t);
    lane(13,0);
    return {start,count:xyz.length/3-start};
  });
  rows.forEach((p,i)=>{
    const q=at(i+1), a=sections[i], b=sections[(i+1)%rows.length];
    for(let j=0;j<a.count-1;j++) join(a.start+j,b.start+j);
    for(const e of [-1,1]){
      const band=(l,r,color)=>strip(p,q,e<0?-r:l,e<0?-l:r,color);
      band(13,13.34,white);
      band(13.34,13.58,seam);
      band(13.58,15.2,(i>>1)%2 ? red : white);
      band(15.2,15.34,seam);
      band(15.34,18.5,shoulder);
      band(18.5,18.8,seam);
    }
  });

  // The apron meets the outer edge of the straight, with tapered entries.
  const pit=rows.filter(p=>p.x < -455 && p.z>=-125 && p.z<=226);
  const edge=p=>point(p,18.8);
  const outer=p=>{
    const [x,y,z]=edge(p);
    const width=T.MathUtils.clamp(Math.min(pit[0].z-p.z,p.z-pit.at(-1).z)/44,0,1);
    return [T.MathUtils.lerp(x,-421,width),y,z];
  };
  for(const [i,p] of pit.entries()){
    const start=xyz.length/3;
    vertex(edge(p),shoulder);
    // One vertex at either tip keeps the taper free of zero-area triangles.
    if(i===0) continue;
    if(i===pit.length-1) {
      indices.push(start-2,start-1,start);
      continue;
    }
    vertex(outer(p),shoulder);
    if(i===1) indices.push(start-1,start+1,start);
    else join(start-2,start);
  }
  function paint(x,z,w,d,color) {
    const start=xyz.length/3;
    for(const v of [z+d/2,z-d/2]) for(const u of [x-w/2,x+w/2])
      vertex([u,.009,v],color);
    join(start,start+2);
  }
  paint(-443,52,.22,260,white);
  paint(-433,52,.18,260,yellow);
  for(let i=0;i<10;i++){
    const z=-31+i*19;
    paint(-427,z,9,.2,yellow);
    for(const e of [-1,1]) paint(-427+e*4.4,z+3,.2,6,yellow);
  }
  // Start grid and chequered finish sit just above the tarmac.
  for(let i=0;i<26;i++) for(let j=0;j<3;j++)
    paint(-476.5+i,249+j,1,1,(i+j)%2 ? white : seam);
  for(let i=0;i<8;i++) {
    const x=-464+(i%2?4:-4),z=260+i*9;
    paint(x,z,3.6,.24,white);
    for(const e of [-1,1]) paint(x+e*1.7,z+1,.2,2,white);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(indices);
  g.computeVertexNormals();
  const road=new T.Mesh(g,asphalt());
  road.receiveShadow=true;
  road.name='Circuit · racing surface';
  kit.group.add(road);
  // Repeated pairs of low edge markers give a readable sense of speed.
  for(let i=0;i<rows.length;i+=10) for(const e of [-1,1]) {
    const [x,,z]=point(rows[i],e*18.2);
    detail(x,z,.31,1.08,.31,0,0);
    detail(x,z,.34,.19,.34,.74,2);
  }
  for(const e of [-1,1]) block(-464+e*16.6,250,1.2,9.7,2);
  block(-464,250,34.4,1.7,1.85,8,1);
  for(let i=0;i<22;i++) for(let j=0;j<2;j++)
    detail(-471.35+i*.7,250.94,.7,.7,.06,8.14+j*.7,(i+j)%2?0:4);
  // A covered pit lane and a stepped spectator terrace flank the straight.
  for(let i=0;i<10;i++) {
    const z=-31+i*19;
    block(-414,z,14,5.4,18.7,0,1);
    block(-421.6,z-8.9,1.5,6,1);
    detail(-421.08,z,.22,3.95,15.9,.18,2);
    for(let j=0;j<4;j++) detail(-421.24,z,.17,.065,15.8,.62+j*.87,0);
    block(-417,z,23,.55,19,5.4);
    block(-414,z,11,2.7,18.9,5.95,2);
    block(-415,z,15,.44,19,8.65);
  }
  for(let i=0;i<10;i++) block(-490-i*1.65,82,1.65,(i+1)*.67,132,0,i%2);
  for(let i=0;i<8;i++) block(-506,20+i*18,.7,13,.8);
  block(-498,83,18,.54,136,13);
  return {rows,length};
}

// A lap requires sequential progress. Rejoining after cutting across the
// infield resets the timer. The nearest point search is local during a lap.
export function lapClock({rows,length}) {
  const count=rows.length;
  let last=null, start=null, best=null, progress=0, laps=0;
  function reset(){ last=null; start=null; progress=0; }
  function tick(x,z,time) {
    let near=-1, min=22*22;
    const n=last===null?count:33, from=last===null?0:last-16;
    for(let j=0;j<n;j++){
      const i=(from+j+count)%count,p=rows[i],d=(x-p.x)**2+(z-p.z)**2;
      if(d<min){ near=i; min=d; }
    }
    if(near<0) {reset();return 'Off track';}
    if(last!==null) {
      const step=near-last;
      const delta=step < -count/2 ? step+count : step > count/2 ? step-count : step;
      progress+=delta;
      if(step < -count/2) {
        if(start!==null && progress>=count-12) {
          best=Math.min(best??Infinity,time-start);
          laps++;
        }
        start=time; progress=0;
      }
      if(progress < -10) {start=null;progress=0;}
    }
    last=near;
    return start===null ? (length/1000).toFixed(2)+' km' :
      'Lap '+(laps+1)+'   '+(time-start).toFixed(1)+' s'+(best===null?'':'   Best '+best.toFixed(1)+' s');
  }
  return {reset,tick};
}
