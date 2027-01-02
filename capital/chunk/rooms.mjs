// These substitutions are confined to the library builds. The Capital keeps
// its original camera, shaders and 1024 x 512 sign texture.
function edit(t, pairs) {
  for(const [from,to] of pairs) {
    if(t.split(from).length!==2)throw new Error('Interior integration: '+from);
    t=t.replace(from,()=>to);
  }
  return t;
}
export function roomSigns(t) {
  return "import {lettering,directoryFaces} from './chunk/room-signs.js';import {instrumentFaces} from './chunk/desk-atlas.js';"+edit(t,[
    ['function signTexture(dev)', 'function signTexture(dev,world)'],
    ['canvas.height=512',"canvas.height=(world?.interiors?.some(f=>f.type==='office'&&f.volume)?2048:world?.interiors?.some(f=>f.type==='home')?1536:1024)+(world?.interiors?.some(f=>f.tenants?.length)?256:0)"],
    ['const tex=dev.createTexture({size:[1024,512]', 'lettering(ctx,world); if(canvas.height>1024)instrumentFaces(ctx,world); directoryFaces(ctx,world,canvas.height); const tex=dev.createTexture({size:[1024,canvas.height]'],
    ['h=512>>mip','h=canvas.height>>mip']
  ]);
}
import {windWGSL} from '../src/chunk/foliage-pass.js';
export function roomShaders(t) {
  t=edit(t,[
    ['fn place(v:vec3f,I:Inst)->vec3f{',windWGSL+'fn place(v:vec3f,I:Inst)->vec3f{'],
    ['return rot(p,treeYaw(I))+I.a.xyz+vec3f(delta.x,0.,delta.y);',
     'return rot(p,treeYaw(I))+I.a.xyz+vec3f(delta.x,0.,delta.y)+breeze(v,I);'],
    ['p=rot(p,I.a.w)+I.a.xyz; if((f&32u)!=0u)',
     'p=rot(p,I.a.w)+I.a.xyz; if((f&8388608u)!=0u){ p+=breeze(v,I); } if((f&32u)!=0u)']
  ]);
  return edit(t,[
    // The facade generator records each dressed masonry bay's real pitch.
    ['if(old){ let pv=hash(seed*41.3); cw=2.5+1.5*pv; }','if(old){ let pv=hash(seed*41.3); cw=select(2.5+1.5*pv,2.625+f32((f>>16u)&7u)*.1875,(f&32768u)!=0u); }'],
    ['let glyph=textureSampleLevel(signs,tq,(tile+st)*texel/vec2f(1024.,512.),lod).r;',`let panel9=seed>=64.&&seed<74.;
    let py9=select(4.+floor((seed-64.)*.5),f32(textureDimensions(signs).y)/256.-1.,seed>=72.);
    let addr9=vec2f(seed%2.,py9);
    let panelSize9=vec2f(512.,256.);
    let panelLod9=clamp(log2(max(.01,max(fw.x*panelSize9.x/wide,fw.y*panelSize9.y/I.b.y))),0.,4.);
    let edge9=vec2f(.5*exp2(ceil(panelLod9)))/panelSize9;
    let panelUV9=clamp(st,edge9,vec2f(1.)-edge9);
    let pixel9=select((tile+st)*texel,(addr9+panelUV9)*panelSize9,panel9);
    let glyph=textureSampleLevel(signs,tq,pixel9/vec2f(textureDimensions(signs,0)),select(lod,panelLod9,panel9)).r;`],
    ['em=col*select(0.,mix(1.55,.21,g.fwd.w),face); rough=.36;',`em=col*select(0.,mix(1.55,.21,g.fwd.w),face); rough=.36;
    if(panel9&&face){
      let phosphor9=mix(I.c.rgb,vec3f(.83,.943,1.),smoothstep(.6,.95,glyph));
      col=vec3f(.012,.017,.021);
      em=phosphor9*(.045+glyph*1.95); rough=.29;
    }`],
    ['if(m!=6u&&m!=8u&&m!=10u&&m!=14u&&!', 'if((f&8192u)==0u&&(f&3072u)!=2048u&&!(m==7u&&(f&64u)!=0u&&I.c.w>=64.&&I.c.w<72.)&&m!=6u&&m!=8u&&m!=10u&&m!=14u&&!'],
    ['let m=u32(I.b.w)&15u; let n=normalize(o.n);', 'let m=select(u32(I.b.w)&15u,0u,(u32(I.b.w)&8192u)!=0u); let n=normalize(o.n);']
  ]);
}
export function roomViews(t) {
  return "import { inhabit, walkingPace } from './chunk/interiors.js';"+edit(t,[
    // In Town the engineered grades can sit several metres below the old
    // hillside. Only the surveyed street height is meaningful in that cut.
    ['const land = (x, z) => Math.max(height(x, z),', 'const land = (x, z) => window.__BIOME__==="town"&&world?.ground ? world.ground(x,z) : world?.foundationGround ? world.foundationGround(x,z) : Math.max(height(x, z),'],
    ['W = reach(world,footing(world),land);',`inhabit(world, window.__BIOME__, land);
     Object.assign(SHOTS, world.shotsExtra);
     W = reach(world,footing(world),land);`],
    // Keep automatic resolution on for regular play. The local timing
    // panel can hold the native render scale between two moving samples.
    ['Math.round(b.height * k)), ease);', 'Math.round(b.height * k)), E.profileFixed ? 1 : ease);'],
    // Shadow distance is relative to the deck below the eye. The terrain
    // may be hundreds of metres below a roof or a suspended street.
    ['const dist = clamp(ey-flightFloor(ex,ey,ez),32,1200);',`
      const groundY=flightFloor(ex,ey,ez);
      const baseY=W&&ey-groundY>32?Math.max(groundY,W.floor(ex,ez,ey,0)):groundY;
      const dist=clamp(ey-baseY,32,1200);`],
    ['freeFlight(cam,goal,keys,view,flightFloor,free,collide)', 'freeFlight(cam,goal,keys,view,flightFloor,free,collide,()=>walkingPace(world,cam))'],
    ['if (me.on) walk(false); releaseMouse(); manualOrbit=false;', 'if (me.on) walk(false); releaseMouse(); manualOrbit=false; if(s.indoor || (!s.dist&&world.shotsExtra?.[name]) || walkingPace(world,cam)) now=true;'],
    ['me.on ? airborne(dt) : flight.step(dt);', 'if(me.on){ world.cancelVisit?.(); airborne(dt); } else { world.advanceVisit?.(cam,goal,dt,collide); flight.step(dt); }'],
    ['Object.assign(goal, s); hour(s.mood', 'world.cancelVisit?.(); world.onInteriorView?.(name); Object.assign(goal, s); hour(s.mood'],
    ['finder({ cam, goal, world, land,', 'finder({ cam, goal, world, land, visit: key=>go(key,true),'],
    ['b.dataset.s = k;', 'b.dataset.s = k; if(SHOTS[k].indoor) continue;'],
  ]);
}

export function treeDetail(src) {
  const first=src.indexOf('const ad = await navigator.gpu'),end=src.indexOf('errs = []; dev.addEventListener',first);
  if(first<0||end<=first)throw Error('Library WebGPU initialization changed');
  // Only the library renderer routes startup pipeline requests through
  // the shared deadline. Leave all draw and frame-timing paths unchanged.
  src=src.replaceAll('dev.createRenderPipelineAsync(', 'startup.render(')
    .replaceAll('dev.createComputePipelineAsync(', 'startup.compute(');
  return "import {startPipelines} from './chunk/pipeline-start.js'; import {openGraphics} from './chunk/graphics-start.js'; import {SPARE} from './models.js'; import {submitLawn} from './chunk/foliage-lawn.js'; import {crownRanges,submitCrown} from './chunk/foliage-lod.js'; import {canopyMesh} from './chunk/trees.js'; import {covers} from './chunk/foliage-models.js'; import {foliagePass} from './chunk/foliage-pass.js';"+edit(src,[
    // Load status and bounded device acquisition only affect library pages.
    [src.slice(first,end),`const waiting=document.querySelector('#wait');
      const show=text=>{if(waiting)waiting.textContent=text};
      const requiredBytes=Math.max(4*(VERT.length+6*SPARE.points),4*(meshIndices.length+SPARE.corners));
      const {dev,timing}=await openGraphics(navigator.gpu,show,{requiredBytes,storage:world.data.byteLength});
      return startPipelines(dev,show,async startup=>{
      const {phase}=startup;
      const `],
    ['return out;','return out; });'],
    ['await m.getCompilationInfo()', "await startup.wait(n+' shader',m.getCompilationInfo())"],
    ['const levels = Math.log2(SIZE)', "phase('Loading surface textures');const levels = Math.log2(SIZE)"],
    ['await createImageBitmap(', "await startup.wait('texture '+layer,createImageBitmap("],
    ["{ type: 'image/jpeg' })), x = new OffscreenCanvas","{ type: 'image/jpeg' }))), x = new OffscreenCanvas"],
    ['const ctx = canvas.getContext', "phase('Preparing scene geometry');const ctx = canvas.getContext"],
    ['const [geoM, shM,', "phase('Compiling surface shaders');const [geoM, shM,"],
    ['const [geo, shp,', "phase('Preparing light and shadow');const [geo, shp,"],
    ['const [movP, rushP,', "phase('Preparing motion and weather');const [movP, rushP,"],
    ['const glassPass=await shopGlass(world,dev,mod,buf,bg,ub,SH.HEAD,HDR,DEPTH);',
     "phase('Preparing glass and reflections');const glassPass=await startup.wait('glass pipeline',shopGlass(world,dev,mod,buf,bg,ub,SH.HEAD,HDR,DEPTH));"],
    ['import { drawRanges, markRanges,', 'import { drawRanges, inShadowMap, markRanges,'],
    ['signTexture(dev)', 'signTexture(dev,world)'],
    ['const geoB = bg(geo,','phase("Preparing foliage");const botany=await startup.wait("foliage pipelines",foliagePass(dev,SH,mod,bg,vbl,ub,inst,nt,rep,HDR,DEPTH)); const geoB = bg(geo,'],
    ['p.drawIndexed(pending.count, count, pending.first, 0, start);',
     'if(pending.botanical)botany.push(pending,count,start);else p.drawIndexed(pending.count, count, pending.first, 0, start);'],
    ['      flush();\n    };\n    for (const k of redo',
     '      flush(); botany.draw(p,keep===localShadow);\n    };\n    for (const k of redo'],
    ['drawRanges(world, MESH, VERT, meshIndices)', 'drawRanges(world, MESH, VERT, meshIndices, true); crownRanges(draws,world.data,MESH)'],
    ["const low = MESH[d.mesh + '~'];",`const low = MESH[d.mesh + '~'];
        const nearModel = d.nearest2 === undefined || d.nearest2 <= (d.mesh==='car'?2916:11236);
        const nearbyPass=lod===110 || keep===localShadow;
        if(nearbyPass && d.crown){
          submitCrown(d,ex,ey,ez,H/(2*th),keep===localShadow,crownQueue);
          continue;
        }
        if(d.mesh==='turfBlades'){
          if(lod===110)submitLawn(d,world.data,MESH,ex,ey,ez,reach,keep,crownQueue);
          continue;
        }
        const groundCover=d.near<=64 && covers.includes(d.mesh);
        if(groundCover && !nearbyPass)continue;
        const detailMesh = (nearModel || groundCover) && nearbyPass ? canopyMesh(d,ex,ey,ez,keep===localShadow,reach) : d.mesh;
        if(detailMesh===null)continue;`],
    ['const solids = (p, crowd, lod, keep)', 'const localShadow=inSun(r0); const crownQueue={push(m,n,i){botany.push(m,n,i);batches++;drawn+=m.count/3*n;}}; const solids = (p, crowd, lod, keep)'],
    // Trim only the near cascade. The wide and indirect maps have distinct
    // snapped projections. Preserve the eye pass and the original draw IDs.
    ['const localShadow=inSun(r0);', 'const localShadow=inSun(r0), onMap=d=>inShadowMap(sh[0],d);'],
    ['if (room && keep === inView) {', 'if (room && (keep === inView || keep === localShadow)) {'],
    ['if (!visibleRoomSpan(room, keep))', 'if (!visibleRoomSpan(room, keep === localShadow ? onMap : keep))'],
    ['d.count, d.first, d.room);', 'd.count, d.first, keep === localShadow ? d.casters : d.room);'],
    // Preserve the original crowd list for shadows. A ministry wall
    // between viewer and crowd says nothing about their sun projection.
    ['for (const c of crowd) {','for (const c of crowd) { if (keep===inView && world.crowdOccluded?.(c,ex,ey,ez)) continue;'],
    ['c.far < 340 && c.shown', 'c.far < 340 && c.shown && (!c.shadowBox || onMap(c.shadowBox))'],
    ['inSun(k ? r1 : r0)', 'k ? inSun(r1) : localShadow'],
    [') ? low : MESH[d.mesh], d.count',') ? low : (MESH[detailMesh] || MESH[d.mesh]), d.count']
  ]);
}
