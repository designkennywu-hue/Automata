import * as T from 'three';

const {clamp,smoothstep}=T.MathUtils;
const V=T.Vector3;

// Concentric, elliptical gas layers. Pinch the inner stream into a row of
// bright cells and fade each layer along its length, including on white floors.
function stream(radius,length,opacity,cells,warm,cool) {
  const geometry=new T.CylinderGeometry(1,1,1,24,64,true);
  const pos=geometry.attributes.position, color=[];
  for(let i=0;i<pos.count;i++){
    const u=pos.getY(i)+.5;
    const shock=.5+.5*Math.cos(u*8.5*Math.PI);
    const r=radius*Math.pow(1-u,.6)*(1+.24*Math.sin(u*5.6))*(1-cells*(1-shock));
    pos.setXYZ(i,r*pos.getX(i),-.65*r*pos.getZ(i),length*u);
    color.push(1,1,1,(1-u*u)*(1-cells*(1-shock)));
  }
  geometry.setAttribute('color',new T.Float32BufferAttribute(color,4));
  const material=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,
    side:T.DoubleSide,toneMapped:false});
  material.forceSinglePass=true;
  const mesh=new T.Mesh(geometry,material);
  mesh.renderOrder=cells?3:1;
  return {mesh,opacity,warm:new T.Color(warm),cool:new T.Color(cool)};
}

function halo(){
  const bytes=new Uint8Array(64*64*4).fill(255);
  for(let i=0;i<4096;i++){
    const radius=Math.hypot(i%64-31.5,Math.floor(i/64)-31.5)/32;
    bytes[i*4+3]=255*Math.max(0,1-radius)**3;
  }
  const map=new T.DataTexture(bytes,64,64);
  map.magFilter=T.LinearFilter;
  map.needsUpdate=true;
  const glow=new T.Sprite(new T.SpriteMaterial({map,blending:T.AdditiveBlending,
    transparent:true,depthWrite:false,toneMapped:false}));
  glow.renderOrder=4;
  return glow;
}

// Both wakes share a fixed buffer. The soft blue-grey edges keep the white
// centres legible against the chamber. Each sample stays in world space.
const rows=96, columns=5, life=.62;
function vapour(root){
  const size=2*rows*columns;
  const points=new T.BufferAttribute(new Float32Array(3*size),3).setUsage(T.DynamicDrawUsage);
  const colors=new T.BufferAttribute(new Float32Array(4*size),4).setUsage(T.DynamicDrawUsage);
  const indices=[];
  for(let i=0;i<rows;i++)for(let k=0;k<2;k++)for(let j=0;j<columns;j++){
    const a=(k*rows+i)*columns+j,b=a+columns;
    if(i<rows-1 && j<columns-1)indices.push(a,b,a+1,b,b+1,a+1);
    if(j===2)colors.setXYZ(a,1,1,1);
    else colors.setXYZ(a,.26,.45,.67);
  }
  const geo=new T.BufferGeometry().setAttribute('position',points).setAttribute('color',colors);
  geo.setIndex(indices);
  const material=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide});
  material.forceSinglePass=true;
  const trails=new T.Mesh(geo,material);
  trails.frustumCulled=false;
  trails.visible=false;
  root.add(trails);
  const history=Array.from({length:rows},()=>({tips:[new V(),new V()],axis:new V()}));
  let head=0,count=0,previous;
  function update(body,jet,t){
    if(previous!==jet) {count=0;previous=jet;}
    const load=clamp((Math.abs(jet.turn)+Math.abs(jet.elevator))*jet.speed/115,0,1);
    const intensity=jet.landed?0:smoothstep(jet.speed,26,85)*(.12+.42*jet.boost+.55*load);
    if(count && t-history[head].time>life)count=0;
    if(!count || t-history[head].time>=1/150){
      head=(head+1)%rows;
      count=Math.min(count+1,rows);
    }
    const row=history[head];
    row.time=t;
    row.axis.set(1,0,0).applyQuaternion(body.quaternion);
    row.strength=Math.min(intensity,1);
    for(let k=0;k<2;k++) row.tips[k].set(k?4.06:-4.06,.04,2.24)
      .applyQuaternion(body.quaternion).add(body.position);
    trails.visible=false;
    for(let i=0;i<count;i++){
      const r=history[(head-i+rows)%rows], age=(t-r.time)/life;
      if(age>=1){count=i;break;}
      const alpha=r.strength*(1-age)**2;
      if(alpha>.01 && i>0)trails.visible=true;
      for(let k=0;k<2;k++){
        const tip=r.tips[k],dir=r.axis;
        for(let j=0;j<columns;j++){
          const index=(k*rows+i)*columns+j;
          const w=(j-2)*(.044+age*.29);
          points.setXYZ(index,tip.x+w*dir.x,tip.y+w*dir.y,tip.z+w*dir.z);
          colors.setW(index,j===2?alpha:j===1||j===3?alpha*.48:0);
        }
      }
    }
    if(trails.visible){
      geo.setDrawRange(0,(count-1)*2*(columns-1)*6);
      points.needsUpdate=colors.needsUpdate=true;
    }
  }
  return {trails,update};
}

export function valkyrieEffects(root,body,exhaust){
  const flame=new T.Group();
  flame.position.set(0,.125,4.558);
  flame.visible=false;
  body.add(flame);
  const layers=[
    stream(.345,1,.24,0,0xff5415,0x2155ff),
    stream(.25,.86,.53,.18,0xff9928,0x159aff),
    stream(.178,.77,.94,.63,0xfff5bc,0xe1ffff)
  ];
  for(const layer of layers)flame.add(layer.mesh);
  const glow=halo();
  glow.position.set(0,.125,4.7);
  glow.visible=false;
  body.add(glow);
  const wake=vapour(root);
  const off=new T.Color(0x231e1c),warm=new T.Color(0xff9736),cool=new T.Color(0x57dfff);
  function update(jet,t){
    const {boost,ignition}=jet;
    const heat=jet.landed?0:jet.thrust*(1-jet.brake);
    const burn=smoothstep(heat,.25,.78);
    const ripple=.026*Math.sin(47*t)+.019*Math.cos(69*t);
    flame.visible=burn>.005;
    flame.scale.set(1+.19*boost,1+.19*boost,(2.38+2.14*boost+.65*ignition)*burn*(1+ripple));
    for(const [i,{mesh,warm,cool,opacity}] of layers.entries()){
      mesh.scale.z=1+i*.032*Math.sin(32*t+i);
      mesh.material.color.copy(warm).lerp(cool,boost);
      mesh.material.opacity=opacity*burn;
    }
    glow.visible=heat>.03;
    glow.scale.setScalar(1.3+burn+boost+.65*ignition);
    glow.material.opacity=heat*(.84+ripple);
    glow.material.color.copy(warm).lerp(cool,boost);
    exhaust.color.copy(off).lerp(glow.material.color,Math.min(heat*1.28,1));
    wake.update(body,jet,t);
  }
  return {flame,glow,trails:wake.trails,update};
}
