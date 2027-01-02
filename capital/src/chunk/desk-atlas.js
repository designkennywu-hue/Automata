// Additional 1024 x 512 regions of the existing monochrome sign atlas.
// Original 512 x 256 instrument faces, baked once from the actual
// generated address book. No simulation state, timers or extra draw pass.
export function instrumentFaces(ctx,world){
  const rooms=world.interiors||[], office=rooms.find(f=>f.type==='office'&&f.volume);
  const home=rooms.find(f=>f.type==='home')||office;
  if(!home)return;
  const h=home.property, neighbours=h.neighbours||[];
  const nearby=neighbours.slice(0,5).map(a=>({
    ...a,site:rooms.find(f=>f.property.id===a.id)?.property
  })).filter(a=>a.site);
  const services=[...(world.infrastructure||[]),...(world.relays||[])].filter(s=>Number.isFinite(s.x+s.z));
  const dist=s=>Math.hypot(s.x-h.x,s.z-h.z);
  services.sort((a,b)=>dist(a)-dist(b));
  const shade=n=>'rgb('+n+','+n+','+n+')';
  const fill=(x,y,w,t,c)=>{ctx.fillStyle=shade(c);ctx.fillRect(x,y,w,t);};
  const label=(txt,x,y,size,value=218,w=472,right=false)=>{
    ctx.textAlign=right?'right':'left';ctx.textBaseline='middle';
    ctx.font='600 '+size+'px "Helvetica Neue", Arial, sans-serif';
    ctx.fillStyle=shade(value);ctx.fillText(txt,x,y,w);
  };
  function path(points,value,width=1.5){
    if(!points.length)return;
    ctx.beginPath(); ctx.strokeStyle=shade(value); ctx.lineWidth=width;
    for(const [i,[x,y]] of points.entries())i?ctx.lineTo(x,y):ctx.moveTo(x,y);
    ctx.stroke();
  }
  function circle(x,y,r,value,solid=false){
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);
    ctx.lineWidth=1.5;
    if(solid){ctx.fillStyle=shade(value);ctx.fill();}
    else{ctx.strokeStyle=shade(value);ctx.stroke();}
  }
  function face(i,title,draw){
    ctx.save();ctx.translate(i%2*512,1024+Math.floor(i/2)*256);
    fill(0,0,512,256,6);
    ctx.beginPath();ctx.rect(10,10,492,236);ctx.clip();
    fill(15,17,5,22,235);label(title,31,28,18,255,273);
    label(h.district.toUpperCase(),490,28,13,154,183,true);
    fill(15,47,480,1,65);
    draw();
    ctx.restore();
  }
  // Project the actual neighbourhood in plan, north up, with a grid in metres.
  face(0,'DISTRICT SURVEY',()=>{
    const radius=Math.max(80,(nearby.at(-1)?.metres||250)*1.15), s=83/radius;
    const X=x=>158+s*(x-h.x),Z=z=>145+s*(z-h.z);
    ctx.save(); ctx.beginPath();ctx.rect(14,53,285,182);ctx.clip();
    for(let k=-6;k<=6;k++){
      fill(158+24*k,53,1,184,22);fill(14,145+24*k,285,1,22);
    }
    const map=world.map||world.plan?.map;
    for(const line of map?.lines||[]){
      if(!line?.p?.length)continue;
      const points=line.p.filter(p=>Number.isFinite(p[0]+p[1])).map(([x,z])=>[X(x),Z(z)]);
      path(points,46,Math.max(1,Math.min(5,(line.w||1)*s)));
    }
    for(const r of [29,56,83])circle(158,145,r,66);
    for(const p of services)fill(X(p.x)-2,Z(p.z)-2,4,4,146);
    for(let i=nearby.length-1;i>=0;i--){
      const a=nearby[i], x=X(a.site.x),z=Z(a.site.z);
      circle(x,z,6,236);circle(x,z,2.7,228,true);
      label(String(i+1),x+9,z-8,13,230);
    }
    fill(153,140,10,10,255);circle(158,145,10,184);
    label('N',22,68,14);label(Math.round(radius)+' m',22,220,13);
    ctx.restore();
    label('FROM HOME',310,69,13,140);
    nearby.forEach((a,i)=>{
      label((i+1)+'  '+a.title,310,97+29*i,14,226,129);
      label(a.metres+' m',492,97+29*i,13,174,51,true);
    });
  });
  face(1,'SERVICE DIRECTORY',()=>{
    label('NEAREST FACILITIES',17,68,13,149);
    label('DIRECT',492,68,13,149,75,true);
    for(const [i,p] of services.slice(0,5).entries()){
      const y=96+i*30;
      fill(17,y-6,11,11,p.role==='relay'?235:121);
      label(p.label||p.role||'Service point',40,y,16,230,339);
      label(Math.round(dist(p))+' m',492,y,16,198,102,true);
      fill(17,y+14,475,1,34);
    }
  });
  face(2,'RESIDENCE',()=>{
    label(h.housing?.[0]||home.title,18,77,23,243,289);
    label(h.housing?.[1]?.toUpperCase()||'',490,77,15,167,142,true);
    const fixtures=h.fixtures.filter(p=>!['threshold','annex'].includes(p.role));
    const ground=fixtures.filter(p=>p.y<h.y+5);
    const d=7.2+(home.extra||0), startY=106;
    const X=u=>101+u*16,Z=v=>startY+(3.93-v)*121/(d+.5);
    const box=[[-4.2,3.6],[-4.2,-3.6],[-3,-3.6],[-3,3.6-d],[3,3.6-d],[3,-3.6],[4.2,-3.6],[4.2,3.6],[-4.2,3.6]];
    path(box.map(([u,v])=>[X(u),Z(v)]),121,2);
    path(home.route.map(([u,v])=>[X(u),Z(v)]),64,2);
    for(const p of ground){
      const [u,v]=home.local(p.x,p.z);circle(X(u),Z(v),3.2,234,true);
    }
    ground.slice(0,4).forEach((p,i)=>label(p.role.toUpperCase(),211,119+28*i,15,193,273));
  });
  face(3,'DELIVERY ACCESS',()=>{
    const tray=h.fixtures.find(p=>p.role===(h.upper?'sky delivery tray':'delivery hatch'));
    label(h.upper?'UPPER RESIDENCE':'GROUND ACCESS',18,74,14,154);
    label(h.housing?.[0]||home.title,18,109,23,233,291);
    label(h.upper?Math.round(h.upper.floorHeight)+' m above entry':'Service window',18,145,17,222);
    if(tray)label('X '+Math.round(tray.x)+'     Z '+Math.round(tray.z),18,191,16,168);
    label('PARCEL PORT',318,219,14,198);
    for(const r of [34,52,66])circle(400,132,r,114);
    for(const q of [-1,1]){fill(399,132+q*62-11,2,22,215);fill(400+q*62-11,131,22,2,215);}
    path([[371,114],[400,99],[429,114],[429,149],[400,165],[371,149],[371,114],[400,131],[429,114]],234,3);
    path([[400,131],[400,165]],234,3);
  });
  if(!office)return;
  const {w,d,H}=office.volume;
  // The two architectural drawings use the host's measured envelope.
  // Records and room status are static scenery on the access terminals.
  face(4,'STUDIO    /    LEVEL 01',()=>{
    const scale=Math.min(163/w,331/d),span=w*scale,length=d*scale;
    const x=21,z=146-span/2,p=x+length;
    const line=(x0,z0,x1,z1,v=213)=>path([[x0,z0],[x1,z1]],v,2);
    path([[p,z+.37*span],[p,z],[x,z],[x,z+span],[p,z+span],[p,z+.63*span]],245,3);
    line(x+.378*length,z,x+.378*length,z+.4*span);
    line(x+.378*length,z+span,x+.378*length,z+.6*span);
    for(let i=0;i<10;i++)fill(x+.38*length+i*.041*length,z+.073*span,2,.142*span,166);
    for(let i=0;i<2;i++){
      fill(x+length*.128,z+(.156+i*.491)*span,scale*1.33,scale*2.01,129);
      for(let k=0;k<3;k++)fill(x+length*(.51+i*.21),z+(.626+k*.102)*span,.093*length,.09*span,141);
    }
    line(x,z+span+6,p,z+span+6,84);
    label(d.toFixed(2)+' m',365,83,19,247,125);
    label(w.toFixed(2)+' m',365,116,19,247,125);
    label('SURVEY',365,169,14,152);
    label('MERIDIAN',365,206,18,210);
  });
  face(5,'LONG SECTION    /    AA',()=>{
    const s=Math.min(166/H,401/d),x=32,t=218-H*s,o=x+d*s;
    path([[x,218],[x,t],[o,t],[o,218],[x,218]],239,3);
    const mezz=218-s*(w>=11?3.854:4.127),turn=x+d*.378*s;
    fill(x,mezz,turn-x,4,229);
    for(let k=0;k<6;k++)fill(x+(k+.5)*(o-x)/6,t,4,9,198);
    for(let k=0;k<18;k++)fill(turn+(o-turn)*k*.041,mezz+(218-mezz)*k/18,(o-turn)*.042,3,233);
    for(let k=0;k<4;k++)fill(o-8-k*5,217-(k+1)*13,4,13,110);
    label(H.toFixed(2)+' m',486,89,16,213,77,true);
    label('02',44,mezz-23,15,141); label('01',44,187,15,141);
  });
  // The City project studio has no finance terminal. Reuse its area
  // for the actual service plan downstairs from the Thread Lane flat.
  const lane=rooms.find(f=>f.property.id===world.threadLane?.shop);
  if(lane)face(6,'THREAD LANE    /    2F',()=>{
    const plan=lane.property, rear=3.6-lane.base.B;
    const plot=([x,z])=>[118+12*x,180-12*z];
    const poly=(points,shade,width)=>path(points.map(plot),shade,width);
    poly([[-5.86,3.6],[-5.86,rear],[7,rear],[7,3.6],[-5.86,3.6]],117,2);
    poly([[3.46,rear],[3.46,3.6]],117,2);
    poly([[-7,6.43],[7,6.43]],78,3);
    poly(lane.route,244,2);
    poly(lane.upperRoute.slice(0,8),155,2);
    label('1F',24,70,15,224);
    label('SERVICE APPROACH',233,69,14,172,235);
    const roles=[['alterations handoff','Measuring shelf'],['collection hatch','Collection locker'],['separate apartment entry','Private stair']];
    roles.forEach(([role,text],i)=>{
      const p=plan.fixtures.find(t=>t.role===role);
      if(!p)return;
      const [x,y]=plot(lane.local(p.x,p.z));
      circle(x,y,5,242,true);
      label('0'+(i+1)+'   '+text,233,104+30*i,17,224,246);
    });
    label(lane.shopClosed?'COLLECTION ONLY':'STREET COUNTER OPEN',233,207,16,245,254);
  });
  else face(6,'MERIDIAN    /    PRIVATE',()=>{
    circle(130,144,55,73);circle(130,144,42,147);
    circle(130,135,14,221);fill(106,135,48,34,231);fill(127,148,6,13,21);
    label('Session locked',215,121,26,239,252);
    label('CLEAR DESK POLICY',215,160,14,152);
    fill(215,188,129,3,187);
  });
  // The studio monitor is drawn from its actual fixed footprints. The
  // service directory remains on the smaller second screen.
  const studio=rooms.find(f=>f.cabinetPlan&&f.unitStops);
  if(studio)face(7,'CAMELLIA    /    01',()=>{
    const {unitStops:s,volume:v,cabinetPlan:plan}=studio;
    const scale=41,ox=25,oy=65;
    const left=s.sill[0]-2.43;
    const plot=([u,z])=>[ox+(u-left)*scale,oy+(z-v.back)*scale];
    fill(ox-2,oy-2,v.w*scale+4,v.d*scale+4,191);
    fill(ox,oy,v.w*scale,v.d*scale,12);
    for(const obj of plan)fill(ox+(obj.x-obj.width/2)*scale,oy+(obj.z-obj.depth/2)*scale,
      obj.width*scale,obj.depth*scale,obj.kind==='daybed'?128:71);
    path([s.sill,s.centre,s.workstation].map(plot),246,2);
    const targets=['workstation','charging','kitchen','washroom'];
    for(const [i,k] of targets.entries()){
      const [x,y]=plot(s[k]);
      circle(x,y,5,244,true);
      label(i+1,x+5,y-9,11,252,14);
      label('0'+(i+1)+'    '+k.toUpperCase(),244,106+i*29,15,217,224);
    }
    label('SERVICE POINTS',242,69,14,138);
    label(studio.property.clearArea.toFixed(1)+' m²    /    LANE WINDOW',244,222,14,169,237);
  });
  else face(7,'REVIEW    /    QUARTERLY',()=>{
    for(let i=0;i<5;i++)fill(23,77+i*32,463,1,55);
    for(let i=0;i<12;i++){
      const value=61+48*Math.sin(i*.833)+i*4;
      fill(36+i*37,206-value,15,value,199);
      fill(52+i*37,206-value*.721,8,value*.721,111);
    }
    label('CLIENT PRESENTATION',26,225,13,134);
  });
}
