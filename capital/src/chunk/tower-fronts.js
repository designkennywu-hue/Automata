// Dense centre only. Ground-floor entries face both long streets because a
// tower can back onto another alley. All dimensions are in local metres.
// Model the recessed portico and sun screens separately from the windows.
// Reference: Kris Provoost's street photographs of Amorepacific HQ, Seoul.
const graphite=[.064,.074,.08], alloy=[.32,.34,.345], stone=[.47,.456,.415];
const bronze=[.285,.173,.083], glass=[.095,.146,.165], warm=[1,.79,.51];
const profiles={
  slab:      ['office',5.8,alloy,'slots',1.55],
  pinstripe: ['office',6.2,stone,'ribbon',1.24],
  homes:     ['homes',4.3,[.35,.22,.165],'brick',3.25],
  twins:     ['clinic',5.4,[.17,.32,.31],'ribbon',2.8],
  fortress:  ['civic',5.9,[.35,.345,.326],'slots',3.7],
  drum:      ['hotel',5.1,bronze,'ribbon',2.15],
  chamfer:   ['hotel',5.6,[.23,.18,.153],'slots',2.8],
  segments:  ['office',5.0,[.22,.267,.29],'office',2.43]
};
export function cityPodium(k,f,y,L,W,p,material,tile) {
  const [use,lobby,trim,skin,pitch]=profiles[k];
  const hall=Math.min(lobby,p-1.1), office=use==='office', hotel=use==='hotel', home=use==='homes';
  const inset=hotel ? 3.55 : office ? 3.1 : 2.4;
  const depth=W/2-inset, bays=Math.round(L/5), sides=Math.round(W/5), bay=(L-1.1)/bays;
  const door=bay*(Math.floor(bays/2)+.5-bays/2), colour=home ? trim : tile;
  const [cx,cz]=f.at(0,0);
  const seed=Math.abs(Math.sin(cx*3.52+cz*7.32));
  const box=(x,b,z,w,h,d,m,c,near,light=seed)=>f('box',x,y+b,z,w,h,d,m,c,{seed:light,near});
  // Only the original main mass, perimeter columns and two transfer slabs
  // consume implicit seeds. Never shift the city's property/traffic stream.
  f('box',0,y,0,L-3.8,3.78,W-2*inset-2.4,'ribbon',glass);
  if(hall>3.78) box(0,3.78,0,L-3.8,hall-3.78,W-2*inset-2.4,'plain',graphite);
  const pier=office ? 'cyl' : 'box', width=use==='civic' ? 1.03 : hotel ? .54 : .72;
  for(const q of [-1,1]) {
    for(let i=0;i<=bays;i++) f(pier,(i/bays-.5)*(L-1.1),y,q*(W/2-.62),width,hall+.06,width,'stone',home?trim:stone);
    for(let i=1;i<sides;i++) f('box',q*(L/2-.55),y,(i/sides-.5)*(W-1.24),.74,hall+.06,.64,'stone',stone);
  }
  f('box',0,y+hall,0,L,.4,W,'stone',office?stone:trim);
  f('box',0,y+p,0,L,.87,W,'stone',colour);
  const upper=p-hall-.4;
  box(0,hall+.4,0,L-1.4,upper,W-1.42,upper<3.1?'ribs':skin,home?trim:glass);
  // Tactile window jambs, open pedestrian loggia and a recessed vestibule.
  for(const q of [-1,1]) {
    for(const side of [-1,1]) {
      const a=door+side*1.94,b=side*(L/2-1.9);
      box((a+b)/2,0,q*(depth-.62),Math.abs(b-a),hall,1.24,'ribbon',glass);
      box((a+b)/2,.02,q*depth,Math.abs(b-a),.37,.23,'stone',trim);
      box(door+side*1.83,0,q*(depth-.42),.32,hall,1.76,'ribs',trim);
      box(door+side*.802,.05,q*(depth-1.08),1.55,2.79,.26,'plain',glass,210);
      box(door+side*1.59,0,q*(depth-.908),.096,2.89,.12,'plain',alloy,180);
      box(door+side*.138,.78,q*(depth-.87),.055,1.11,.064,'plain',stone,100);
    }
    box(door,0,q*(depth-.96),.092,2.86,.14,'plain',alloy,170);
    box(door,2.81,q*(depth-.92),3.51,.14,.24,'plain',alloy,190);
    box(door,2.95,q*(depth-.98),3.37,hall-2.95,.52,'plain',graphite,230);
    const span=hotel ? 3*bay : home ? bay*1.35 : 2*bay;
    box(door,3.54,q*(W/2-inset*.5),span,.24,inset+1.58,'plain',trim);
    box(door,3.78,q*(W/2-inset*.5),span+.06,.092,inset+1.67,'plain',graphite);
    for(const offset of [.33,.76]) box(door,3.49,q*(depth+inset*offset),span-.64,.05,.09,'glow',warm,135,1.8);
    // No continuous emissive stripe. Short transoms separate the glass bays.
    for(let i=1;i<2*bays;i++) {
      const x=(i/(2*bays)-.5)*(L-3.86);
      if(Math.abs(x-door)>1.93) box(x,.29,q*(depth+.038),.114,hall-.3,.136,'plain',alloy,205);
    }
    if(use==='clinic') {
      const x=door+bay*1.5;
      box(x,5.05,q*(W/2+.08),.45,1.52,.19,'plain',trim);
      box(x,5.58,q*(W/2+.1),1.53,.45,.18,'plain',trim);
    }
    if (upper>2.6) {
      const count=Math.round((L-1.5)/pitch);
      for(let i=0;i<=count;i++) {
        const x=(i/count-.5)*(L-1.55);
        box(x,hall+.38,q*(W/2-.365),office?.17:home?.42:.28,upper+.03,.77,home?'brick':'plain',trim,425);
      }
      for(let i=1;i<=2 && i*3.5<upper-.5;i++) box(0,hall+.32+i*3.5,q*(W/2-.51),L-1.24,.2,.51,'plain',trim);
    }
    // Group the rooftop planting into long parapet troughs.
    box(0,p+.86,q*W*.45,L*.96,.34,1.46,'raw',alloy);
    box(0,p+1.19,q*W*.45,L*.95,.075,1.32,'plain',[.077,.063,.044],230);
  }
  // Glazed vertical circulation and screened service rooms at opposite ends.
  for(const s of [-1,1]) {
    box(s*(L/2-1.12),hall+.39,0,2.17,upper+.02,W*.42,s===1?'slots':'ribs',s===1?glass:tile);
    box(s*(L/2-1.8),0,0,.37,hall,W*.26,material,trim);
    box(s*(L/2-1.52),0,0,.21,2.86,3.03,'ribs',graphite,200);
  }
}

// Give each skyline type a different section. Floor bands follow the shader's
// 4.4 m office, 3.5 m ribbon and 3.3 m apartment window modules.
export function cityCrown(k,f,y,L,W,H) {
  const [, ,trim]=profiles[k], [cx,cz]=f.at(0,0);
  const seed=Math.abs(Math.sin(cx+cz));
  const box=(x,b,z,w,h,d,m,c,near,turn=0)=>f('box',x,y+b,z,w,h,d,m,c,{seed,near,turn});
  const cap=(x,b,z,w,d)=>{
    box(x,b,z,w,3.26,d,'ribs',alloy);
    box(x,b+3.24,z,w+.32,.29,d+.32,'plain',graphite);
    for(const side of [-1,1]) box(x+w*.26*side,b+3.53,z,w*.36,1.26,d*.67,'ribs',trim,420);
  };
  if (k==='slab') {
    const w=L*.82, d=W*.56;
    const n=Math.floor((w-.5)/4.6);
    for(const q of [-1,1]) {
      for(let i=0;i<=n;i++) box((i-n*.5)*4.6,1,q*(d/2+.31),.34,H-.5,.68,'plain',trim);
      for(let b=8.8;b<H-2;b+=8.8) box(0,b-.22,q*(d/2+.18),w,.4,1.1,'stone',stone,510);
    }
    const e=seed<.5?1:-1;
    box(e*L*.207,0,W*.295,L*.23,H+6,W*.22,'ribs',stone);
    box(e*L*.207,2,W*.404,L*.102,H+2,.47,'slots',graphite);
    cap(e*L*.207,H+6,W*.295,L*.21,W*.18);
  } else if(k==='pinstripe') {
    for(const s of [-1,1]) {
      box(0,H*.66,s*W*.331,L*.74,3.3,1.35,'ribs',graphite);
      box(0,H*.66+3.26,s*W*.334,L*.75,.28,1.58,'plain',stone);
    }
    cap(-L*.127,H+4.5,0,L*.36,W*.52);
    box(L*.207,H+4.5,0,L*.191,6.2,W*.45,'slots',glass);
  } else if(k==='homes') {
    for(const [u,v,scale] of [[-.26,-.12,1],[.02,.12,.92],[.29,-.06,.78]]) {
      const depth=W*.5, height=H*scale;
      for(const q of [-1,1]) {
        const z=v*W+q*(depth/2+.79);
        for(let b=6.6;b<height-2;b+=3.3) {
          const x=u*L+q*L*.014;
          box(x,b,z,L*.205,.19,1.79,'stone',stone,495);
          box(x,b+.19,z+q*.846,L*.205,.88,.11,'plain',alloy,260);
        }
      }
      box(u*L,height-.4,v*W,L*.256,.7,depth+.46,'stone',stone);
    }
  } else if(k==='twins') {
    for(const [u,v,scale,pitch] of [[-.2,.08,1,4.4],[.19,-.08,.84,3.5]]) {
      const w=L*.32,d=W*.56;
      for(let b=pitch*2;b<H*scale-1;b+=pitch*2) box(u*L,b-.12,v*W,w+1.08,.41,d+1.08,'stone',stone,540);
      for(const s of [-1,1]) box(u*L+s*(w/2+.15),0,v*W,.84,H*scale+1,d*.46,'ribs',trim);
      box(u*L,H*scale-.31,v*W,w+.66,1.05,d+.66,'stone',stone);
    }
    cap(-L*.2,H+.74,W*.08,L*.22,W*.32);
  } else if(k==='fortress') {
    for(const q of [-1,1]) {
      box(0,1,q*W*.31,L*.526,H*.77,.76,'slots',glass);
      for(let i=-3;i<=3;i++) box(i*.073*L,1,q*(W*.31+.42),.58,H*.79,1.1,'raw',stone);
      box(0,H*.78,q*W*.31,L*.54,1.44,2.38,'stone',trim);
    }
    cap(0,H*.9,0,L*.4,W*.36);
  } else if(k==='segments') {
    const w=Math.min(L,W)*.66;
    for(const q of [-1,1]) {
      box(q*w*.44,1,0,w*.18,H,w*.31,'ribs',trim);
      box(q*w*.53,2,0,.33,H-3,w*.137,'slots',graphite);
    }
  } else {
    const round=k==='drum', radius=Math.min(L,W)*(round?.37:.4);
    const n=round?14:8;
    for(let i=0;i<n;i++) {
      const a=i*2*Math.PI/n, r=radius+(round?.15:.04), high=round?H:H*.72;
      box(Math.sin(a)*r,1,Math.cos(a)*r,round?.245:.51,high-.8,.81,'plain',trim,630,a);
    }
    box(0,1,radius*.79,radius*.67,H+2.6,radius*.65,'ribs',trim);
    box(0,2,radius*1.116,radius*.25,H-3,.39,'slots',graphite);
  }
}
