import * as T from 'three';

const smooth = t=>{t=T.MathUtils.clamp(t,0,1);return t*t*(3-2*t);};
export const center = z=>309 + 35*Math.sin(z/73) + 12*Math.sin(z/34);

// The same triangles feed the renderer and the height sampler. Taper the
// edge to floor level where the canyon meets the flat chamber.
function terrain(kit) {
  const step=4, x0=104,z0=-476, nx=100,nz=224;
  const points=[],indices=[],heights=new Float32Array((nx+1)*(nz+1)), colors=[];
  const index=(i,j)=>j*(nx+1)+i;
  for(let j=0;j<=nz;j++) for(let i=0;i<=nx;i++){
    const x=x0+step*i,z=z0+step*j, d=x-center(z);
    const edge=smooth(Math.min(i,nx-i,j,nz-j)/14);
    const shoulders=smooth((Math.abs(d)-10)/95);
    const ridge=15+7*Math.cos(z/52)+3*Math.sin(z/28);
    const noise=Math.sin(.057*x+.067*z)*Math.cos(z*.076-x*.024)+.24*Math.sin(.126*x-.09*z);
    const h=edge*(ridge+shoulders*(19+noise*6+7*Math.sin(.053*z+.034*x)));
    heights[index(i,j)]=h;
    points.push(x,h,z);
    const tone=.91-.165*shoulders+.035*noise;
    colors.push(tone,tone+.015,tone+.028);
    if(i&&j) {
      const a=index(i-1,j-1),b=a+1,c=a+nx+1,d=c+1;
      indices.push(a,c,b,b,c,d);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setIndex(indices);
  g.computeVertexNormals();
  kit.mesh(g,3,false);
  return (x,z)=>{
    const u=(x-x0)/step,v=(z-z0)/step;
    if(u<0||u>=nx||v<0||v>=nz)return 0;
    const i=Math.floor(u),j=Math.floor(v),s=u-i,t=v-j,a=index(i,j),b=a+1,c=a+nx+1,d=c+1;
    return s+t<=1 ? heights[a]*(1-s-t)+heights[b]*s+heights[c]*t :
      heights[d]*(s+t-1)+heights[c]*(1-s)+heights[b]*(1-t);
  };
}

export function canyon(kit) {
  const land=terrain(kit);
  kit.boxes.land=land;
  let seed=937;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const vertices=[],shades=[];
  function triangle(a,b,c,value){
    for(const p of [a,b,c]){
      vertices.push(...p);
      shades.push(value,value+.012,value+.03);
    }
  }
  // Unequal fracture planes, inset seams and a pitched cap. The centre of
  // each slice can lean sideways, leaving space to fly beneath the crown.
  function spire(x,z,rx,rz,height,lean,drift,spireType){
    const base=land(x,z)-Math.min(13,height*.29);
    const cuts=spireType ? [[0,1],[.25,.94],[.54,.69],[.565,.8],[.71,1],[.91,.91],[1,.59]]
      : [[0,1],[.26,.91],[.52,.85],[.535,.73],[.8,.655],[.955,.51],[1,.29]];
    const pitch=(rand()-.5)*.33;
    const outline=[[-.98,-.42],[-.59,-.95],[.35,-1],[.86,-.69],[1,.26],[.52,.93],[-.4,1],[-.93,.59]];
    let prev;
    for(const [k,[t,scale]] of cuts.entries()){
      const cx=x+lean*t*t,cz=z+drift*t,cy=base+t*height;
      const ring=outline.map(([a,b])=>[cx+a*rx*scale*(.9+.17*rand()),
        cy+rx*scale*(a*pitch+(rand()-.5)*.12),cz+b*rz*scale*(.9+.19*rand())]);
      if(prev){
        const value=(k===3?.51:.71)+.14*t;
        for(let j=0;j<ring.length;j++){
          const n=(j+1)%ring.length,tone=value*(.84+.16*rand());
          triangle(prev[j],ring[j],prev[n],tone);
          triangle(prev[n],ring[j],ring[n],tone*.98);
        }
        // Narrow stacked hulls follow the lean, so the space below a spur
        // stays open. Facets outside the hull are a visual bevel.
        const [pt,ps]=cuts[k-1],mid=(t+pt)/2,r=(scale+ps)*.415;
        const X=x+lean*mid*mid,Z=z+drift*mid;
        kit.boxes.push({x0:X-rx*r,x1:X+rx*r,z0:Z-rz*r,z1:Z+rz*r,y0:base+height*pt,y1:cy});
      }
      prev=ring;
    }
    for(let j=1;j<prev.length-1;j++) triangle(prev[0],prev[j+1],prev[j],.91);
  }
  for(const e of [-1,1]) for(let i=0;i<7;i++){
    const z=292-i*105+e*15+rand()*22;
    const x=center(z)+e*(72+rand()*20), main=(i===1&&e===-1)||(i===4&&e===1);
    const h=main?183:90+rand()*71;
    spire(x,z,27+rand()*10,36,h,main?-e*47:e*(rand()-.6)*24,rand()*20-10,main);
    for(let j=0;j<4;j++){
      const q=z+(j-1.5)*24;
      const X=T.MathUtils.clamp(x+e*(j%2?29:-9),145,465);
      spire(X,q,12+rand()*10,16+rand()*12,h*(.32+.48*rand()),-e*rand()*13,9*rand(),j===0);
    }
    for(let j=0;j<7;j++){
      const q=z+(rand()-.5)*108;
      const X=center(q)+e*(29+rand()*39);
      spire(X,q,3+rand()*9,4+rand()*10,6+rand()*22,-e*3,2,false);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('color',new T.Float32BufferAttribute(shades,3));
  g.computeVertexNormals();
  kit.mesh(g,3);
}
