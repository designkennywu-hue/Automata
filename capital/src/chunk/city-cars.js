// Dense Centre sedan, in the existing vehicle unit hull. Front is -Z.
// Parts are discontinuous at the seams. Normal length carries the finish;
// the geometry vertex path already normalises it before lighting.
const tyre=3, alloy=4, rubber=5, lamp=6, tail=7, plate=8, glass=9, paint=2;
const {cos,sin,PI,hypot}=Math;
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
const dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0);
function sedan(close) {
  const out=[];
  // The intended outside direction also fixes winding on reflected parts.
  function face(a,b,c,d,axis,part=paint){
    let normal=cross(sub(c,a),sub(d||c,b));
    if(dot(normal,axis)<0){
      normal=normal.map(v=>-v);
      if(d)[b,d]=[d,b]; else [b,c]=[c,b];
    }
    const len=hypot(...normal);
    if(len<1e-9)return;
    out.push({P:[a,b,c,d||c],N:Array(4).fill(normal.map(v=>part*v/len))});
  }
  function block(x,y,z,w,h,d,part) {
    const p=(i,j,k)=>[x+i*w*.5,y+j*h*.5,z+k*d*.5];
    for(const s of [-1,1]){
      face(p(s,-1,-1),p(s,-1,1),p(s,1,1),p(s,1,-1),[s,0,0],part);
      face(p(-1,s,-1),p(-1,s,1),p(1,s,1),p(1,s,-1),[0,s,0],part);
      face(p(-1,-1,s),p(-1,1,s),p(1,1,s),p(1,-1,s),[0,0,s],part);
    }
  }
  // z, half beam, shoulder height, half roof width, roof height
  const sections=[
    [-.5,.392,.442,.33,.467],[-.457,.465,.493,.388,.548],
    [-.324,.491,.535,.421,.607],[-.218,.495,.585,.421,.635],
    [-.042,.499,.602,.352,.955],[.054,.5,.61,.368,.995],
    [.207,.497,.627,.358,.961],[.367,.489,.63,.409,.696],
    [.458,.461,.59,.391,.655],[.5,.418,.539,.36,.57]
  ];
  const wheels=[-.307,.308];
  const outline=(z)=>{
    let i=1; while(sections[i][0]<z)i++;
    const a=sections[i-1],b=sections[i],k=(z-a[0])/(b[0]-a[0]);
    return a.map((v,j)=>v+(b[j]-v)*k);
  };
  const arch=.087, shoulder=z=>Math.max(.153,...wheels.map(c=>{
    const t=(z-c)/arch;
    return Math.abs(t)<1?.201+.258*Math.sqrt(1-t*t):.153;
  }));
  const stations=sections.map(a=>a[0]);
  for(const c of wheels) for(const t of close?[-1.01,-.96,-.76,-.39,0,.4,.77,.96,1.01]:[-1.01,-.69,0,.69,1.01])
    stations.push(c+t*arch);
  stations.sort((a,b)=>a-b);
  const rings=stations.map(z=>{
    const [,w,b,r,t]=outline(z),y=shoulder(z);
    const side=[[w*.934,y],[w,.49*y+.51*b],[w*.982,b],[r,t-.018],[0,t]];
    return [...side.map(([x,h])=>[-x,h,z]),...side.slice(0,-1).reverse().map(([x,h])=>[x,h,z])];
  });
  for(let i=1;i<rings.length;i++){
    const a=rings[i-1],b=rings[i];
    for(let j=0;j<8;j++){
      const dir=j<4?-1:1;
      face(a[j],b[j],b[j+1],a[j+1],j===3||j===4?[0,1,0]:[dir,0,0]);
    }
  }
  for(const s of [-1,1]){
    const r=s===1?rings.at(-1):rings[0];
    for(let j=0;j<4;j++)face(r[j],r[j+1],r[7-j],r[8-j],[0,0,s]);
    // The radiator, registration plate, and trim sit under narrow lamps.
    const q=(x,y)=>[x,y,s*.501];
    const litY=s===1?.423:.349;
    face(q(-.229,.19),q(.229,.19),q(.244,litY+.018),q(-.244,litY+.018),[0,0,s],rubber);
    for(const t of [-1,1]){
      const x=s===1?.408:.388;
      face(q(t*.227,litY),q(t*x,litY+.035),q(t*x,litY+.094),q(t*.227,litY+.071),[0,0,s],s===1?tail:lamp);
    }
    face(...[[-.12,.242],[.12,.242],[.12,.312],[-.12,.312]].map(([x,y])=>[x,y,s*.502]),[0,0,s],plate);
    // Mask the axle interior without exposing a bright body-colour wheel well.
    const p=(y,z)=>[s*.335,y,z];
    face(p(.156,-.472),p(.485,-.472),p(.485,.471),p(.156,.471),[s,0,0],rubber);
    if(close){
      block(s*.476,.17,0,.032,.047,.429,rubber);
      block(s*.487,.669,-.128,.091,.059,.052,rubber);
      block(s*.501,.696,-.132,.076,.033,.053,paint);
      for(const z of [.006,.207])block(s*(outline(z)[1]*.988),.552,z,.018,.024,.043,alloy);
      block(s*.484,.614,.033,.022,.022,.381,alloy);
      for(let j=0;j<3;j++)block(0,.207+j*.058,s*.503,.428,.009,.003,alloy);
    }
    const count=close?16:8;
    for(const c of wheels){
      const p=(i,x,r)=>[s*x,.218+.218*r*cos(2*PI*i/count),c+.074*r*sin(2*PI*i/count)];
      for(let i=0;i<count;i++){
        const a=p(i,.489,1),b=p(i+1,.489,1),dir=[0,a[1]-.218,a[2]-c];
        face(a,b,p(i+1,.323,1),p(i,.323,1),dir,tyre);
        if(!close)face(p(i,.489,0),a,b,null,[s,0,0],tyre);
        else {
          const u=p(i,.5,.695),v=p(i+1,.5,.695);
          face(a,b,v,u,[s,0,0],tyre);
          face(u,v,p(i+1,.495,.56),p(i,.495,.56),[s,0,0],alloy);
          face(p(i,.495,0),p(i,.495,.56),p(i+1,.495,.56),null,[s,0,0],i%2?rubber:alloy);
        }
      }
    }
  }
  face([-.35,.156,-.475],[.35,.156,-.475],[.35,.156,.475],[-.35,.156,.475],[0,-1,0],rubber);
  if(close){
    // Recessed panoramic roof, a short shark fin, and centre brake strip.
    for(const s of [-1,1])face([0,.996,.054],[s*.265,.983,.054],[s*.263,.961,.176],[0,.97,.176],[0,1,0],glass);
    block(0,.974,.212,.024,.043,.029,rubber);
    block(0,.72,.354,.237,.023,.014,tail);
  }
  return out;
}
export function cityCars(lay){
  lay('car',sedan(false));
  lay('carClose',sedan(true));
}

export function vehicleGeo(src){
  const marker='  } else if(m==15u){ // leaves and needles';
  if(src.split(marker).length!==2)throw Error('City vehicle finishes: geometry insertion missing');
  return src.replace(marker,()=>vehicleFinish+marker);
}

const vehicleFinish=/* wgsl */`
    // Unit normal meshes (far proxies and coaches) retain the legacy fallback.
    let part=i32(round(length(o.ln)));
    if(!tall && part>=2){
      let sx=abs(q.x);
      let sideOn=abs(gn.y)<.73 && sx>.32;
      let edgeY=.635+.059*(q.z+.22);
      let roofY=select(.945,.971,!sideOn);
      let cabin=q.z>-.209 && q.z<.353 && q.y>edgeY && q.y<roofY;
      let pillar=sideOn && (abs(q.z-.065)<.014 || q.z<-.173 || q.z>.286);
      let lights=part==6 || part==7;
      let uvWheel=vec2f((abs(q.z)-.3075)/.074,(q.y-.218)/.218);
      let radius=length(uvWheel);
      let clearcoat=pow(1.-clamp(abs(dot(n,normalize(g.eye.xyz-o.w))),0.,1.),4.);
      col=I.c.rgb*(.74+.27*q.y+.12*mid)+vec3f(.025,.031,.039)*clearcoat;
      rough=.23+.07*mid; metal=.46; em=vec3f(0.); h=0.;
      if(part==3 || part==5 || (part==2 && cabin && pillar)){
        col=vec3f(.012,.014,.017); rough=.76; metal=0.;
        if(part==3 && sx>.48 && radius<.68){
          let metalRim=radius>.57 || radius<.22 || sx<.494;
          if(metalRim){col=vec3f(.263,.265,.268);rough=.33;metal=.79;}
        }
      }else if(part==4){
        col=vec3f(.395,.419,.43);rough=.21;metal=.82;
      }else if(lights){
        let colour=select(vec3f(.85,.94,1.),vec3f(.88,.044,.013),part==7);
        col=colour*.52;rough=.13;metal=.18;
        em=colour*mix(.21,select(7.,3.,part==7),g.misc.z);
      }else if(part==8){
        col=vec3f(.63,.621,.55);rough=.46;metal=.07;
        if(abs(q.y-.276)<.017 && abs(q.x)<.097 && fract(q.x*34.+seed)>.42){col*=.13;}
      }else if(part==9 || cabin){
        col=mix(vec3f(.012,.023,.032),vec3f(.086,.129,.178),clamp(clearcoat+.28*n.y,0.,1.));
        rough=.095;metal=.24;
      }else if(sideOn && q.y<edgeY){
        let seam=min(abs(q.z-.062),min(abs(q.z+.201),abs(q.z-.217)));
        col*=1.-.44*(1.-smoothstep(.001,.0032,seam))*(1.-smoothstep(.014,.044,far));
      }
    }
`;
