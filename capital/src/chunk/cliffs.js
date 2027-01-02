import {ferrySteps,rainCourt,columnRole,outfitColumn} from '../cave-life.js';
import {openings,caveGround} from '../cave-roads.js';
// The two sides of the canyon. South: weathered natural rock. North-east: the Garrison's dressed wall with its docks and airfield.
// North-west: a curtain of living rock with the mouths of the great cave, and behind them the cave itself, its pillars, wells and harbour.
import { edgeN, edgeS, CAVE, caveAt, inWell } from '../land.js';
const PI = Math.PI, hyp = Math.hypot, F = -320, CF = CAVE.floor;
export const MOUTHS = [[-4230, -4010], [-3940, -3700], [-3620, -3180], [-3110, -2890], [-2770, -2500], [-2420, -1930], [-1850, -1580], [-1420, -1210], [-1130, -760]], LIFTS = [-3790, -3160, -2470, -1890, -1150, -720], ENDS = 4360, FIELD = 545;
export function cliffs(kit) {
  const { put, box, glow, light, rnd, pick, frame, flip, face, ribbon, height, onMain, under, S, S2, B, Q, M, MAP, HC, reachN, reachS } = kit, sh = (c, k) => c.map(v => v * k), jit = B.jit, ink = [.045, .05, .055], bone = [.40, .385, .355], pale = [.43, .418, .395], mil = [.25, .265, .275], milD = [.165, .18, .19], NEON = S.NEON, PINK = [1, .22, .58], CYAN = [.16, .8, .95], AMBER = [1, .66, .34];
  const slope = (e, x) => Math.atan2(-(e(x + 24) - e(x - 24)), 48), G = (x, z) => height(x, z), bridgeAt = (x, w) => MAP.heads.some(h => Math.abs(h[0] - x) < w);
  // where a road leaves the rim on a bridge, nothing may stand up in its way
  const free = (x, z, r, top) => !onMain(x, z, r) && !under(x, z, r + 2, 40) && !(top > 0 && bridgeAt(x, 34 + r));

  // ==== the raw rock used on both natural sides: a lip level with the land, then buttresses that stop where they like
  function rock(e, s, a, b, reach, keep) { for (let x = a; x < b;) { const w = rnd(24, 62), m = x + w / 2, z = e(m), t = slope(e, m), top = G(m, z - s * 24), L = Math.min(reach(x, w, s), 150), k = rnd(.82, 1.08), c = bone.map(v => v * k), wild = .5 + .5 * Math.sin(m * .0041 + 2) * Math.sin(m * .0113); if (keep && !keep(m, w)) { x += w; continue; }
      // A rotated spur can extend beyond the reach sampled at the rim.
      // Slide the actual footprint back into the bank, keeping the lip sealed.
      function spur(mesh,X,Y,Z,W,H,D,mat,color,opts) {
        const limit=Math.abs(Z-z)+D+W;
        let offset=0;
        while(offset<limit && kit.canalGround?.overlaps(X,Z-s*offset,opts.rot,W,D,1)) offset+=3;
        put(mesh,X,Y,Z-s*offset,W,H,D,mat,color,opts);
      }
      spur('box',m, F, z + s * (-9), w * 1.12, top - F + .06, 34, 'stone', c, { rot: t }); const d = Math.max(8, Math.min(L, rnd(20, 96) * (.5 + wild))); spur('box',m, F, z + s * (d / 2 + 4), w * 1.05, (top - F) * rnd(.88, 1) - rnd(1, 5), d, 'stone', sh(c, .96), { rot: t + rnd(-.08, .08) });
      for (let q = 0; q < 2; q++) if (rnd() < .6) spur('box',m + rnd(-.4, .4) * w, F, z + s * (d * .5 + 8), w * rnd(.25, .6), (top - F) * rnd(.4, .92), d * rnd(.7, 1.15), 'stone', sh(c, rnd(.8, 1.1)), { rot: t + rnd(-.25, .25) }); if (L > d + 40 && rnd() < .7) spur('taper', m, F, z + s * (d + rnd(4, 24)), w * rnd(.9, 1.7), rnd(40, 170), rnd(36, 80), 'stone', sh(c, .92), { rot: rnd(-.4, .4) });
      if (rnd() < .5) { const Y = top - rnd(18, 160), n = 3 + (rnd(4) | 0); for (let i = 0; i < n; i++) put('leaf', m + rnd(-.5, .5) * w, Y - 4 + rnd(-3, 3), z + s * (d + rnd(2, 7)), rnd(5, 11), rnd(5, 9), rnd(4, 8), 'leaf', jit([.070, .092, .042], .25)); } x += w; } }
  rock(edgeS, -1, -7500, 7500, reachS); rock(edgeN, 1, -7500, -ENDS, reachN); rock(edgeN, 1, ENDS, 7500, reachN); rock(edgeN, 1, -FIELD, FIELD, reachN);
  // the great roads step off the rim between two stone gateposts
  // Locate the abutment on the smoothed road at the actual cliff lip.
  // Map heads are well back on the plateau, sometimes 40 m off laterally.
  for(const [x,z] of MAP.heads) {
    const road=x>0?kit.canalH.E:kit.canalH.W, edge=z<4000?edgeN:edgeS;
    let j=0,best=Infinity;
    road.xz.forEach(([u,v],i)=>{
      const d=Math.abs(edge(u)-v);
      if(Math.abs(v-z)<420 && d<best) {best=d;j=i;}
    });
    const [u,v]=road.xz[j], [dx,dz]=road.t[j], y=road.y[j];
    const f=frame(u,v,Math.atan2(dx,dz)), top=Math.max(y,G(u,v+(z<4000?-30:30)))+13;
    // Project the whole slip lane onto this section. A column inside that
    // envelope clips merging traffic even when the through lanes are clear.
    const leftRight=[road.half,road.half], west=u<0, faceSide=z<4000?1:-1;
    let soffit=y-2.76;
    for(const l of kit.canalH.lines){
      if(l===road)continue;
      l.xz.forEach(([a,b],i)=>{
        const along=(a-u)*dx+(b-v)*dz, across=(a-u)*dz-(b-v)*dx;
        if(Math.abs(along)>34+l.half || Math.abs(across)>105 || l.y[i]>top+6)return;
        const k=across>0?1:0;
        if(l.merge||Math.abs(across)-l.half<leftRight[k]+24)
          leftRight[k]=Math.max(leftRight[k],Math.abs(across)+l.half);
        if(Math.abs(across)<road.half+l.half+3)soffit=Math.min(soffit,l.y[i]-2);
      });
    }
    const tone=west?bone:pale;
    for(const q of [-1,1]){
      const base=q*(leftRight[(q+1)/2]+12), depth=west?29:34;
      const crown=top+(west?(q<0?-5:2):0);
      f('box',base,F,0,14,crown-F,depth,'stone',sh(tone,west?.81:.98));
      // The west head rises out of fractured strata. The east head has a
      // continuous freight hoist, lit landings and a deep framed control room.
      const apron=faceSide*depth/2,accent=west?AMBER:CYAN;
      for(const side of [-1,1]){
        const edge=base+side*5;
        if(west){
          let y0=F;
          for(let j=0;j<6;j++){
            const y1=F+(crown-F-6)*(j+1)/6;
            const width=4.1-.22*j,projection=12-1.45*j;
            f('taper',edge,y0,apron,width,y1-y0+.2,projection,'rock',sh(bone,.53+.07*((j+side+2)%3)),{seed:j*.1});
            y0=y1;
          }
        }else{
          f('box',edge,F,apron,3.4,crown-F-3,5,'raw',sh(tone,.78),{seed:.8});
          f('box',edge-side*1.5,F,apron+faceSide*2.6,.48,crown-F-5,.5,'ribs',milD,{seed:.5});
        }
      }
      f('box',base,F,apron,6,crown-F-2,.32,'ribs',ink,{seed:.62});
      const watch=top-(west?13:8);
      f('box',base,watch-2,apron,13,1.3,10,'raw',milD,{seed:.32});
      f('box',base,watch-.7,apron,11.8,4.5,8,'ribbon',[.09,.16,.19],{seed:.22});
      f('box',base,watch+3.8,apron,13,.8,10,'stone',tone,{seed:.66});
      for(const k of [-2,-1,0,1,2]){
        f('box',base+2.4*k,watch-.7,apron+faceSide*4,.27,4.5,.56,'ribs',milD,{seed:.2});
        f('box',base+2.4*k,watch-.74,apron+faceSide*4.9,1.8,.14,.15,'glow',accent,{seed:1.5});
      }
      f('box',base,crown,0,16,1.6,depth+3,'stone',milD);
      f('box',base,crown+1.6,0,14,1.2,depth+1,'stone',tone);
      f('box',base,crown+2.8,0,1.3,2.2,1.3,'ribs',ink);
      f('box',base,crown+5,0,.8,1.2,.8,'glow',AMBER,{seed:5});
      for(let h=watch-12;h>F+18;h-=west?63:46){
        const front=faceSide*(depth/2+.2);
        f('box',base,h-2,front,7,2.2,.7,'ribs',milD);
        f('box',base,h-2.6,front,11,.68,7,'stone',tone);
        for(const a of [-1,1]) f('box',base+a*3,h-6,front,1,3.5,3,'ribs',milD,{seed:.12});
        for(const a of [-2,0,2]) f('box',base+a,h-1.5,front+faceSide*.38,1.35,.65,.12,'glow',west?AMBER:CYAN,{seed:1.6});
      }
    }
    f('box',0,F,0,road.half*1.8,soffit-F-2,22,'stone',sh(tone,.83));
    f('box',0,soffit-2,0,road.half*2,1.4,24,'raw',tone);
    for(const q of [-1,1]) f('box',q*road.half*.62,soffit-.6,0,4,.64,12,'ribs',milD);
  }

  // ==== the Garrison's wall: three battered courses, buttresses, slits, a lit wall walk
  const clear = x => [820, 2540, 4180, 3412].every(q => Math.abs(q - x) > 34) && !bridgeAt(x, 40);
  for (let x = FIELD; x < ENDS; x += 29) { const m = x + 14.5, z = edgeN(m), t = slope(edgeN, m), top = G(m, z - 24), L = Math.min(reachN(x, 29, 1), 46), w = 29.6 / Math.max(.6, Math.cos(t)), open = bridgeAt(m, 40), H = top - F, c = jit(mil, .06), f = frame(m, z, t); f('box', 0, F, -9, w, H + .06, 34, 'raw', c); const tiers = [[.42, L, .84], [.74, L * .7, .94], [1, L * .42, 1]]; for (const [k, d, g] of tiers) { f('box', 0, F, d / 2 + 6, w, H * k + (k === 1 && !open ? 5 : -.2), d, k === 1 ? 'raw' : 'stone', sh(c, g)); f('box', 0, F + H * k - 4, d + 6.4, w, 3, 2.2, 'stone', sh(milD, 1.1)); }
    if (!open) { f('box', 0, top + 5, L * .42 + 5, w, 1.6, 1.8, 'stone', sh(c, 1.1)); if ((x / 29 | 0) % 2) f('box', 0, top + 6.6, L * .42 + 5, 8, 1.8, 1.8, 'stone', c); } for (let k = 0; k < 5; k++) { const Y = F + 90 + k * 44, d = Y < F + H * .42 ? L : Y < F + H * .74 ? L * .7 : L * .42; if (rnd() < .62) f('box', rnd(-6, 6), Y, d + 6.3, rnd(5, 15), 1.7, .5, rnd() < .5 ? 'glow' : 'plain', rnd() < .5 ? S2.cold : AMBER, { seed: rnd(.8, 2.2) }); } if (rnd() < .16) { f('box', 0, F + H * .74 + 2, L * .7 + 2, 12, 9, 6, 'raw', milD); f('box', 0, F + H * .74 + 5, L * .7 + 5.2, 9, 1.4, .3, 'glow', S2.cold, { seed: 1.6 }); }
    if ((x - FIELD) / 29 % 2 === 0) { const d = Math.min(reachN(x, 14, 1), L + 24); f('taper', 14.5, F, d * .4, 13, H * .94, d * 1.25, 'raw', sh(c, .78)); f('box', 14.5, F, L * .42 + 5, 7, H + (open ? -2 : 9), 7, 'raw', sh(c, .86)); if (!open && rnd() < .3) f('box', 14.5, top + 9, L * .42 + 5, .8, .8, .8, 'glow', [1, .12, .06], { seed: 9 }); } }
  // docks reaching out over the canyon, a ship at every second one
  for (const [x, L0, T] of [[1120, 118, 1], [1480, 84, 0], [1960, 128, 1], [2290, 84, 0], [2830, 108, 1], [3210, 80, 0], [3900, 112, 1]]) { const z = edgeN(x), y = G(x, z - 30) - 26, f = frame(x, z, 0), W = T ? 34 : 18; f('box', 0, y, L0 / 2 + 10, W, 5, L0 + 20, 'raw', mil); f('box', 0, y + 5, L0 / 2 + 10, W * .7, .2, L0 + 16, 'ribs', [.30, .32, .33]); f('rake', 0, y - 74, 24, 64, 74, W * .5, 'raw', milD, { turn: -PI / 2 }); f('box', 0, y - 12, L0 * .4, W * .5, 12, L0 * .7, 'raw', sh(mil, .8)); for (const e of [-1, 1]) { f('box', e * W / 2, y + 5, L0 / 2 + 10, .5, 1.3, L0 + 18, 'plain', ink); for (let k = 0; k < L0 / 14; k++) f('box', e * (W / 2 + .3), y + 3, 10 + k * 14, .4, .7, 2, 'glow', k % 3 ? S2.cold : [1, .3, .14], { seed: 4 }); }
    f('box', 0, y + 5, 2, W * .8, 21, 16, 'raw', mil); f('box', 0, y + 5, 10.2, W * .6, 14, .5, 'plain', ink); f('box', 0, y + 20, 10.4, W * .6, 1, .4, 'glow', S2.cold, { seed: 3 }); if (T) { f('octa', 0, y - 4, L0 + 12, 88, 9, 60, 'raw', mil); f('octa', 0, y + 5, L0 + 12, 78, .4, 50, 'ribs', [.31, .33, .34]); f('ring', 0, y + 5.4, L0 + 12, 30, .2, 30, 'plain', [.42, .31, .05]); f('cyl', 0, y + 5.4, L0 + 12, 13, .2, 13, 'glow', AMBER, { seed: .8 }); const g = [.10, .115, .12]; f('blade', 30, y + 9, L0 + 34, 26, 15, 104, 'hull', g, { turn: PI / 2 }); f('taper', 40, y + 21, L0 + 34, 9, 9, 22, 'hull', sh(g, 1.4), { turn: PI / 2 }); f('box', 62, y + 14, L0 + 26, 4, 1, .5, 'glow', S2.cold, { seed: 5 }); f('box', -36, y + 5, L0 + 12, 3, 40, 3, 'plain', [.42, .30, .04]); f('box', -22, y + 43, L0 + 12, 34, 2, 2.4, 'plain', [.42, .30, .04]); } else { f('cyl', 0, y - 6, L0 + 10, 42, 11, 42, 'raw', mil); f('cyl', 0, y + 5, L0 + 10, 28, 6, 28, 'ribbon', milD); f('dome', 0, y + 11, L0 + 10, 28, 9, 28, 'plain', [.34, .37, .38]); f('box', 6, y + 15, L0 + 22, 2, 2, 18, 'plain', ink); } light(x, y + 20, z + L0 * .7, 120, [.7, .88, 1], 2600, { soft: 60 }); }
  // the airfield behind the wall
  const mid = (a, b) => { let m = 0, n = 0; for (let x = a; x <= b; x += 40) { m += edgeN(x); n++; } return m / n; }, flat = (x, z, w, d, h, mat, col) => { const y = G(x, z); box(x, y - 3, z, w, 3 + h, d, mat, col); return y + h; };
  const jet = (x, z, a, s) => { const y = G(x, z) + .3, f = frame(x, z, a), g = jit([.13, .145, .15], .2); f('blade', 0, y + 1.3 * s, 0, 3.4 * s, 1.9 * s, 17 * s, 'hull', g); f('box', 0, y + 2 * s, 3.2 * s, 14 * s, .35 * s, 5 * s, 'plain', sh(g, 1.1)); for (const e of [-1, 1]) { f('rake', e * 1.4 * s, y + 2.2 * s, 6.6 * s, 3.4 * s, 2.8 * s, .3 * s, 'plain', g, { turn: PI / 2 }); f('box', e * 1.2 * s, y, 2 * s, .3, 1.4 * s, .3, 'plain', ink); f('box', e * .8 * s, y + 1.8 * s, 8.2 * s, .7 * s, .7 * s, .5, 'glow', [1, .5, .2], { seed: .6 }); } f('box', 0, y + 3 * s, -2.6 * s, 1.1 * s, .6 * s, 3 * s, 'plain', [.05, .08, .09]); };
  { const a = 960, b = 2330, z = mid(a, b) - 100; for (let x = a; x < b; x += 60) { const w = 60.2, m = x + 30; flat(m, z, w, 56, .24, 'raw', [.20, .21, .215]); if ((x - a) % 120 === 0 && x > a + 60 && x < b - 60) flat(m, z, 26, 1.2, .3, 'plain', [.62, .61, .57]); for (const e of [-1, 1]) { const y = G(m, z + e * 29); glow(m, y + .2, z + e * 29, .6, .5, .6, S2.cold, 8); } flat(m, z - 62, w, 18, .22, 'raw', [.23, .24, .245]); flat(m, z - 62, w, .4, .27, 'plain', [.42, .31, .05]); } for (const e of [a + 24, b - 24]) for (let k = -2; k <= 2; k++) flat(e, z + k * 9, 26, 4, .3, 'plain', [.62, .61, .57]); for (const x of [1100, 1500, 1900, 2240]) flat(x, z - 40, 22, 28, .22, 'raw', [.23, .24, .245]);
    for (let x = a + 70; x < b - 60; x += 44) if (rnd() < .72) jet(x, z - 92, PI, 1.2);
    for (let x = a + 40; x < b; x += 96) { const Z = edgeN(x) - 244; if (!free(x, Z, 40, 0)) continue; const y = G(x, Z), f = frame(x, Z, PI); f('box', 0, y - 1, 0, 66, 11, 40, 'raw', mil); f('cyl', 0, y - 1, 0, 60, 1.4, 42, 'raw', milD); for (let i = 0; i < 7; i++) { const u = (i - 3) / 3.5, h = 10 * Math.sqrt(1 - u * u); f('box', u * 30, y + 10, 0, 9.2, h, 40.4, 'ribs', sh(mil, 1.1 - Math.abs(u) * .3)); } f('box', 0, y, -20.2, 52, 9.6, .4, 'plain', ink); f('box', 0, y + 9.8, -20.5, 50, .4, .4, 'glow', AMBER, { seed: 1.6 }); } }
  for (const x of [2640, 2760, 2880, 3000, 3120, 3240, 3340]) for (const k of [0, 1]) { const z = mid(2620, 3360) - 74 - k * 96; if (!free(x, z, 38, 0)) continue; const y = G(x, z); put('octa', x, y - 2, z, 72, 3.2, 72, 'raw', milD); put('octa', x, y + 1.2, z, 62, .3, 62, 'raw', [.28, .295, .30]); put('cyl', x, y + 1.5, z, 44, .06, 44, 'plain', [.42, .31, .05]); put('cyl', x, y + 1.52, z, 42, .08, 42, 'raw', [.28, .295, .30]); for (let i = 0; i < 8; i++) glow(x + Math.cos(i * .785) * 33, y + 1.2, z + Math.sin(i * .785) * 33, .8, .5, .8, i % 2 ? S2.cold : [1, .3, .14], 6); if (rnd() < .75) jet(x, z, rnd(6.28), 1.8); }
  for (const x of [3500, 3570, 3800, 3870, 3940, 4010, 4080, 4250, 4310]) { const z = edgeN(x) - 130 - 30 * (x / 70 % 2 | 0); if (free(x, z, 28, 0)) S2.GARRISON.drum(frame(x, z, 0), G(x, z), 46, 46, 1); } for (let x = 640; x < 940; x += 74) { const z = edgeN(x) - 150; if (clear(x) && free(x, z, 30, 0)) S2.GARRISON.depot(frame(x, z, 0), G(x, z), 46, 90, 2); }
  for (const x of [700, 1210, 1790, 2380, 2700, 3150, 3560, 3990, 4270]) { const z = edgeN(x) - 296; if (!free(x, z, 14, 0)) continue; const y = G(x, z), h = rnd(120, 210), f = frame(x, z, rnd(-.1, .1)); f('taper', 0, y, 0, 40, 26, 22, 'raw', milD); f('rake', 0, y, 0, 34, h, 7, 'raw', mil); f('box', -8, y, 0, 12, h * .82, 12, 'stone', milD); f('box', 0, y + 18, -3.7, .7, h * .76, .3, 'glow', [.3, .9, 1], { seed: 3 }); f('box', -8, y + h * .82, 0, 1, 26, 1, 'plain', ink); f('box', -8, y + h * .82 + 26, 0, 1.4, 1.4, 1.4, 'glow', [1, .1, .05], { seed: 12 }); }

  // ==== the cave's front: living rock, arched open, with houses, neon and stone parapets along it
  const crown = x => { const z = edgeN(x) - 60, c = caveAt(x, z); return (c ? c.roof : CF + 70) - 5; }, holes = openings(MOUTHS.concat(HC.lines.flatMap(l=>l.xz.flatMap(([x,z])=>{
    // Include the back of each rotated 66 m thick arch and its two jambs.
    if(Math.abs(z-edgeN(x))>96)return [];
    const d=l.half+35;
    return [[x-d,x+d]];
  })))).map(([a, b]) => ({ a, b, h: Math.min(crown((a + b) / 2), G((a + b) / 2, edgeN((a + b) / 2) - 40) - 46) - CF })), arch = x => { for (const q of holes) if (x > q.a && x < q.b) { const u = Math.abs((x - q.a) / (q.b - q.a) * 2 - 1); return [CF + q.h * Math.pow(1 - Math.pow(u, 2.8), .55), q]; } return null; };
  for (let x = -ENDS; x < -FIELD; x += 11) { const m = x + 5.5, z = edgeN(m), t = slope(edgeN, m), top = G(m, z - 24), o = arch(m), k = rnd(.9, 1.06), c = [.37, .345, .305].map(v => v * k), y0 = o ? o[0] + rnd(-3, 3) : F, w = 11.6 / Math.max(.55, Math.cos(t)), f = frame(m, z, t), d = Math.min(reachN(x, 11, 1), rnd(6, 26)), open = bridgeAt(m, 30); f('box', 0, y0, -26, w, top - y0 + .06, 66, 'stone', c); if (!o || y0 < top - 40) f('box', rnd(-1, 1), y0 + rnd(0, 12), 7 + d / 2, w * 1.2, (top - y0) * rnd(.45, .94) - 6, d, 'stone', sh(c, rnd(.82, 1.05)), { turn: rnd(-.12, .12) });
    if (!open) { f('box', 0, top, 5, w, 1.3, 1.1, 'stone', [.46, .435, .385]); if ((x / 11 | 0) % 3 === 0) { f('box', 0, top, 5, 1.9, 2.5, 1.9, 'stone', [.50, .475, .42]); f('box', 0, top + 2.5, 5, .7, .8, .7, 'glow', AMBER, { seed: 4 }); } } f('box', 0, top + .05, -5, w, .12, 16, 'paving', [.40, .38, .335]);
    if (rnd() < .28) { const n = 2 + (rnd(3) | 0); for (let i = 0; i < n; i++) f('leaf', rnd(-5, 5), top - rnd(2, 90) * (o ? .4 : 1) - 4, 8 + d * .6, rnd(4, 9), rnd(5, 10), rnd(4, 7), 'leaf', jit([.068, .094, .040], .25)); } }
  for (const q of holes) { const n = Math.ceil((q.b - q.a) / 7); for (let i = 1; i < n; i++) { const p = u => { const x = q.a + (q.b - q.a) * u; return [x, arch(x)?.[0] ?? CF, edgeN(x) + 7.6]; }, u = i / n, A = p(Math.max(.004, u - .5 / n)), C = p(Math.min(.996, u + .5 / n)), l = hyp(C[0] - A[0], C[1] - A[1]); if (l > 40) continue; for (const [o, col] of [[3.4, PINK], [7, CYAN]]) { const y = Math.min(A[1], C[1]); box((A[0] + C[0]) / 2, y + o, (A[2] + C[2]) / 2, Math.abs(C[0] - A[0]) + .3, Math.abs(C[1] - A[1]) + .7, .6, 'glow', col, { seed: 1.7 }); } } }
  // houses hung on the rock between the mouths and above them
  for (let i = 0; i < 560; i++) { const x = rnd(-4300, -600), z = edgeN(x), t = slope(edgeN, x), top = G(x, z - 24), o = arch(x), lo = o ? o[0] + 14 : F + 30; if (lo > top - 14) continue; const y = rnd(lo, top - 10), f = frame(x, z, t + PI), w = rnd(7, 15), d = rnd(6, 12), h = rnd(5, 11), c = jit(pick([[.46, .42, .34], [.42, .37, .29], [.38, .34, .28], [.50, .47, .40]]), .08), out = -9 - d / 2; f('box', 0, y, out + d * .2, w, h, d + 12, 'plaster', c); f('box', 0, y - 1, out + d * .1, w + 1.4, .9, d + 10, 'stone', sh(c, .72)); for (let k = 0; k < Math.floor(h / 3); k++) for (const e of [-.26, .26]) if (rnd() < .7) f('box', e * w, y + .9 + k * 3, out - d * .3 - 6.06, w * .22, 1.3, .1, 'glow', rnd() < .16 ? pick([PINK, CYAN]) : AMBER, { seed: rnd(.5, 1.7) }); rnd() < .5 ? f('gable', 0, y + h, out + d * .2, w + .8, 2.2, d + 13, 'tile', [.24, .11, .07]) : f('box', 0, y + h, out + d * .2, w + .5, .5, d + 12.5, 'stone', sh(c, .85)); if (rnd() < .3) f('leaf', rnd(-3, 3), y - 5, out - d * .3 - 4, 5, 7, 4, 'leaf', jit([.07, .095, .04], .2)); }
  // lift towers, and thin bridges across the two deep coves
  for (const x of LIFTS) { const z = edgeN(x) + 9, top = G(x, z - 40); box(x, F, z, 22, top - F + 26, 22, 'stone', [.42, .395, .345]); box(x, F, z, 26, 14, 28, 'stone', [.36, .34, .30]); box(x, top + 26, z, 26, 2, 26, 'stone', [.48, .455, .40]); put('frust', x, top + 28, z, 24, 10, 24, 'tile', [.10, .15, .14]); box(x, F + 8, z + 11.2, 6, top - F + 14, .5, 'glow', AMBER, { seed: 1.1 }); for (const e of [-1, 1]) box(x + e * 5, F, z + 11.6, 1.2, top - F + 24, 1.4, 'stone', [.48, .455, .40]); light(x, F + 22, z + 26, 80, AMBER, 1500, { soft: 40 }); }
  for (const [a, b] of [[-3700, -3090], [-2500, -1830]]) { const za = edgeN(a) - 4, zb = edgeN(b) - 4, zm = (za + zb) / 2 + 26, y = Math.min(G(a, za - 20), G(b, zb - 20)) + .2, N = 26, P = u => [a + (b - a) * u, za + (zb - za) * u + (zm - (za + zb) / 2) * 4 * u * (1 - u)]; for (let i = 0; i < N; i++) { const p = P(i / N), q = P((i + 1) / N), l = hyp(q[0] - p[0], q[1] - p[1]), f = frame((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, Math.atan2(-(q[1] - p[1]), q[0] - p[0])); f('box', 0, y - 2.4, 0, l + .4, 2.4, 10, 'stone', [.44, .42, .37]); for (const e of [-1, 1]) f('box', 0, y, e * 4.8, l + .3, 1.1, .5, 'stone', [.48, .455, .40]); if (i % 2) for (const e of [-1, 1]) f('box', 0, y + 1.1, e * 4.8, .4, .6, .4, 'glow', AMBER, { seed: 5 }); const u = (i + .5) / N, dip = 60 * (1 - 4 * (u - .5) ** 2); f('box', 0, y - 6 - (60 - dip) * .9, 0, l + 1.5, 4, 4, 'stone', [.37, .35, .31]); f('box', 0, y - 6 - (60 - dip) * .9, 0, 2, Math.max(1, (60 - dip) * .9 + 4), 3, 'stone', [.40, .38, .33]); } }

  // ==== the cave: floor, roof, walls
  const D = 20, dist = CAVE.dist, roof = (x, z) => CF + 66 + 196 * Math.sqrt(Math.min(1, Math.max(0, -dist(x, z)) / 420)) + 14 * Math.sin(x / 90) * Math.sin(z / 75), floor = caveGround, down = (n, a, b, c, d) => { const A = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]) + (c[0] - a[0]) * (d[2] - a[2]) - (c[2] - a[2]) * (d[0] - a[0]); A > 0 ? face(n, a, b, c, d) : face(n, a, d, c, b); };
  for (let x = -4700; x < -300; x += D) for (let z = 150; z < 3090; z += D) { const mx = x + D / 2, mz = z + D / 2, d = dist(mx, mz); if (d > 26) continue; const e = edgeN(mx); if (mz < e + 60 || mz>=3000) { flip('cavefloor', [x, floor(x, z), z], [x + D, floor(x + D, z), z], [x + D, floor(x + D, z + D), z + D], [x, floor(x, z + D), z + D]); } if (mz < e - 8 && !inWell(mx, mz, 12)) down('caveroof', [x, roof(x, z), z], [x + D, roof(x + D, z), z], [x + D, roof(x + D, z + D), z + D], [x, roof(x, z + D), z + D]); }
  // walls along the line where the rock begins
  { const h = 24, V = (x, z) => dist(x, z), cutAt = (a, b, va, vb) => { const t = va / (va - vb); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }; for (let x = -4760; x < -260; x += h) for (let z = 120; z < 2990; z += h) { const p = [[x, z], [x + h, z], [x + h, z + h], [x, z + h]], v = p.map(q => V(...q)), o = []; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; if (v[i] < 0 !== v[j] < 0) o.push(cutAt(p[i], p[j], v[i], v[j])); } if (o.length < 2) continue; const [a, b] = o, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (m[1] > edgeN(m[0]) - 14) continue; const g = [V(m[0] + 4, m[1]) - V(m[0] - 4, m[1]), V(m[0], m[1] + 4) - V(m[0], m[1] - 4)], l = hyp(...g) || 1, n = [-g[0] / l, -g[1] / l], y0 = CF - 3, y1 = roof(...m) + 16, side = (b[0] - a[0]) * n[1] - (b[1] - a[1]) * n[0], A = [a[0], y0, a[1]], C = [b[0], y0, b[1]], E = [b[0], y1, b[1]], H = [a[0], y1, a[1]]; const N = (P) => { const ux = P[2][0] - P[0][0], uy = P[2][1] - P[0][1], uz = P[2][2] - P[0][2], wx = P[3][0] - P[1][0], wy = P[3][1] - P[1][1], wz = P[3][2] - P[1][2]; return [uy * wz - uz * wy, ux * wy - uy * wx]; }, q = N([A, C, E, H]); q[0] * n[0] + q[1] * n[1] > 0 ? face('cavewall', A, C, E, H) : face('cavewall', A, H, E, C);
      if (rnd() < .5) { const c = jit([.27, .25, .23], .1); const w=rnd(18,40),h=rnd(20,78),d=rnd(16,34),rot=rnd(3),seed=rnd();
        // Recess the entire angled spur into the excavated wall until both
        // its toes and the service ledge are clear of the reserved street.
        for(let setback=4;setback<=30;setback+=3){
          const x=m[0]-n[0]*setback,z=m[1]-n[1]*setback;
          if(kit.caveRoads.overlaps(x,z,rot,w,d,1.2)) continue;
          put('taper',x,y0,z,w,h,d,'stone',c,{rot,seed});break;
        } } if (rnd() < .2) { const c = pick(NEON); box(m[0] + n[0] * 9, CF + rnd(20, 50), m[1] + n[1] * 9, rnd(4, 9), rnd(3, 8), rnd(4, 9), 'ribs', jit(pick(S.RUST), .2), { rot: Math.atan2(n[0], n[1]) }); glow(m[0] + n[0] * 14, CF + rnd(20, 50), m[1] + n[1] * 14, .5, rnd(3, 9), 1.6, c, rnd(1, 2)); } } }
  // ribs of rock along the roof, and lamps let down on wires
  for (let i = 0; i < 900; i++) { const x = rnd(-4400, -600), z = rnd(420, 2900); if (dist(x, z) > -40 || z > edgeN(x) - 30 || inWell(x, z, 26)) continue; const y = roof(x, z); if (rnd() < .5) { const h = rnd(8, 46); put('splay', x, y - h, z, rnd(12, 30), h + 6, rnd(12, 30), 'stone', jit([.25, .235, .215], .1), { rot: rnd(3) }); } else { const h = rnd(20, 90), c = rnd() < .7 ? AMBER : pick(NEON); box(x, y - h, z, .14, h + 2, .14, 'plain', ink); put('cyl', x, y - h - 2.4, z, 3.4, 2.4, 3.4, 'glow', c, { seed: rnd(1.4, 3) }); put('cone', x, y - h, z, 4.2, 1.6, 4.2, 'plain', ink); } }
  for (const [x, z, c, k] of [[-2400, 1690, CYAN, 9], [-2900, 1500, PINK, 8], [-3450, 1700, AMBER, 8], [-1900, 1750, AMBER, 8], [-1400, 1300, PINK, 7], [-3700, 1100, CYAN, 7], [-2500, 1100, AMBER, 8], [-1800, 900, CYAN, 6], [-3200, 700, PINK, 6], [-2300, 650, AMBER, 6], [-1150, 1900, AMBER, 7], [-1700, 2350, PINK, 8], [-2250, 2550, AMBER, 8], [-2750, 2200, CYAN, 8], [-3250, 2450, AMBER, 9], [-3800, 2350, PINK, 8], [-4150, 1800, AMBER, 6], [-1250, 2550, CYAN, 7], [-900, 2450, AMBER, 6], [-3950, 2700, CYAN, 6]]) if (dist(x, z) < -30) light(x, CF + 74, z, 430, c, k * 2600, { soft: 900 });

  // ---- wells: a shaft of stone from the garden down to the dark, with green ledges and light falling in
  for (const [X, Z, R] of CAVE.wells) { const r = R * .62, n = 40, P = (i, k) => { const a = i / n * 2 * PI; return [X + Math.cos(a) * k, Z + Math.sin(a) * k]; }, gy = i => { const p = P(i, r + 26); return G(...p); }; let hi = -1e9; for (let i = 0; i < n; i++) hi = Math.max(hi, gy(i)); const y1 = hi + .5; for (let i = 0; i < n; i++) { const a = P(i, r), b = P(i + 1, r), ya = roof(...P(i, r + 20)) - 6, yb = roof(...P(i + 1, r + 20)) - 6; face('cavewall', [a[0], ya, a[1]], [a[0], y1, a[1]], [b[0], y1, b[1]], [b[0], yb, b[1]]); const c = P(i, r + 34), d = P(i + 1, r + 34); flip('streetstone', [a[0], y1, a[1]], [b[0], y1, b[1]], [d[0], G(...d) + .3, d[1]], [c[0], G(...c) + .3, c[1]]); const e = P(i, r + 30), g = P(i + 1, r + 30); down('caveroof', [a[0], ya, a[1]], [b[0], yb, b[1]], [g[0], roof(...g) + 1, g[1]], [e[0], roof(...e) + 1, e[1]]); const m = P(i + .5, r + .7), t = -(i + .5) / n * 2 * PI + PI / 2, w = 2 * PI * r / n; box(m[0], y1 - 1, m[1], w + .4, 2, 1.2, 'stone', [.47, .445, .39], { rot: t }); if (i % 4 === 0) { box(m[0], y1 - 1, m[1], 1.9, 3.4, 1.9, 'stone', [.50, .475, .42], { rot: t }); box(m[0], y1 + 2.4, m[1], .8, .9, .8, 'glow', AMBER, { seed: 4 }); }
        for (const [q, o] of [[.12, 2.4], [.38, 4], [.66, 5.4]]) { const Y = y1 + (ya - y1) * q, k = P(i + .5, r - o / 2); box(k[0], Y - 1.6, k[1], w + .4, 1.6, o, 'stone', [.40, .375, .33], { rot: t }); if (rnd() < .8) put('leaf', k[0], Y - .4, k[1], rnd(3, 6), rnd(2.4, 5), rnd(3, 5), 'leaf', jit([.075, .11, .042], .2)); if (rnd() < .4) box(k[0], Y - rnd(8, 26), k[1], w * .7, rnd(8, 24), .7, 'leaf', jit([.07, .10, .04], .2), { rot: t }); if (rnd() < .14) box(k[0], Y + .4, k[1], .5, .7, .5, 'glow', pick([PINK, CYAN, AMBER]), { seed: 3 }); } }
    kit.sections.wells.push({x:X,z:Z,rim:y1,floor:CF,collectors:rainCourt(kit,X,Z,R,y1)});
    light(X, (y1 + CF) / 2, Z, 230, [.86, .94, 1], 4200, { soft: 1500 }); if (R > 80) for (let k = 0; k < 9; k++) { const a = -2 + k * .06, x = X + Math.cos(a) * (r - 6), z = Z + Math.sin(a) * (r - 6); box(x, CF, z, 2.6, y1 - CF - 2, .7, 'plaster', [.60, .66, .67], { rot: -a + PI / 2, fall: true }); } }

  // ---- pillars that hold the roof; a city has grown up half of them
  MAP.cave.pillars.forEach(([x, z, w], i) => { const top = (caveAt(x, z)?.roof ?? CF + 70) + 6, H = top - CF, c = jit([.29, .27, .245], .1); put('octa', x, CF - 1, z, w * .78, H + 2, w * .78, 'stone', c, { rot: rnd(3) }); put('taper', x, CF - 1, z, w * 1.12, H * .3, w * 1.12, 'stone', sh(c, .9), { rot: rnd(3) }); put('splay', x, top - H * .34, z, w * 1.7, H * .36, w * 1.7, 'stone', sh(c, .94), { rot: rnd(3) }); const role=columnRole(x,z,w,MAP.cave.lifts);
    kit.sections.columns.push({x,z,w,role,roof:top-6});
    outfitColumn(frame,x,z,w,role);
    if (role==='homes') M.hung(x,z,w*.84,9); const n = i % 2 ? 9 : 4; for (let k = 0; k < n; k++) { const s = k % 4, q = [[0, -1], [1, 0], [0, 1], [-1, 0]][s], y = CF + rnd(.18, .62) * H; box(x + q[0] * (w * .47) + rnd(-.2, .2) * w * Math.abs(q[1]), y, z + q[1] * (w * .47) + rnd(-.2, .2) * w * Math.abs(q[0]), s % 2 ? .5 : rnd(2, 9), rnd(5, 26), s % 2 ? rnd(2, 9) : .5, 'glow', pick(NEON), { seed: rnd(.9, 2) }); } });

  // ---- the harbour under the lake, and its canal to the open canyon
  // The reservation includes two 12 m quay strips. Keep their 6–7 m
  // paths dry on each bank. Only the centre channel is water.
  { const b = kit.basin, q = kit.canal, W = MAP.cave.half-12, y = CF + .55; kit.pad('cavewater', b, y - CF, () => CF); const edgeOf = (a, c, in0) => { const l = hyp(c[0] - a[0], c[1] - a[1]); if (l < .5) return; const x=(a[0]+c[0])/2,z=(a[1]+c[1])/2,t=Math.atan2(a[1]-c[1],c[0]-a[0]);
      const f=frame(x,z,t), blocked=kit.caveRoads.overlaps(x,z,t,l+.8,3.2,.45);
      if(blocked){
        // The quay becomes a flush crossing slab alongside the road.
        f('box',0,caveGround(x,z)-2.55,0,l+.8,2.7,3.2,'stone',[.33,.31,.28]);
        if(rnd()<.3){rnd();rnd();}
        return;
      }
      f('box',0,caveGround(x,z)-1,0,l+.8,2.7,3.2,'stone',[.33,.31,.28]); if (rnd() < .3) { f('box', 0, CF + 1.7, 0, .5, 1, .5, 'plain', ink); f('box', 0, CF + 2.7, 0, .6, .6, .6, 'glow', AMBER, { seed: 5 }); } }, wet = (x, z, m) => q.some(p => hyp(p[0] - x, p[1] - z) < W + m); for (let i = 0; i < b.length; i++) { const a = b[i], c = b[(i + 1) % b.length]; if (!wet((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, -2)) edgeOf(a, c); }
    const run=q;
    const tide=y-CF-.02;
    kit.sections.channel=run.map(([x,z])=>[x,caveGround(x,z)+tide,z]);
    ribbon('cavewater',run,W,tide,caveGround,null,false); const side = e => run.map((p, i) => { const a = run[Math.max(0, i - 1)], c = run[Math.min(run.length - 1, i + 1)], l = hyp(c[0] - a[0], c[1] - a[1]) || 1; return [p[0] - (c[1] - a[1]) / l * W * e, p[1] + (c[0] - a[0]) / l * W * e]; }); for (const e of [-1, 1]) { const l = side(e); for (let i = 0; i + 1 < l.length; i++) if (!inPoly(b, ...l[i])) edgeOf(l[i], l[i + 1]); }
    ferrySteps(kit,run,W);
    function inPoly(p, x, z) { let o = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) o = !o; return o; }
    // boats with lamps, moored in rows, and stage-lit cranes over them
    for (let i = 0; i < 90; i++) { const x = -2400 + rnd(-300, 300), z = 1690 + rnd(-230, 230); if (!inPoly(b, x, z)) continue; const mooring=frame(x,z,pick([.3,1.9])+rnd(-.1,.1)),s=rnd(.7,1.5);
      // Still consume the boat's seed stream if the mooring is in the fairway.
      const f=wet(x,z,10*s)?()=>{}:mooring; f('blade', 0, y - 1.4, 0, 4.6 * s, 3 * s, 15 * s, 'plain', jit(pick([[.20, .10, .07], [.08, .12, .14], [.17, .15, .12]]), .2)); f('box', 0, y + 1 * s, 2 * s, 3 * s, 2 * s, 5 * s, 'ribs', jit(pick(S.RUST), .2)); f('box', 0, y + 1.6 * s, -.6 * s, 2 * s, .8, .1, 'glow', pick([AMBER, AMBER, PINK, CYAN]), { seed: 2 }); f('box', 0, y + 3 * s, 2 * s, .12, 5 * s, .12, 'plain', ink); } for (const [x, z, a] of [[-2130, 1560, .3], [-2660, 1840, 3.3], [-2330, 1460, 1.4]]) { const f = frame(x, z, a), c = [.42, .22, .05]; for (const e of [-1, 1]) for (const u of [-1, 1]) f('box', u * 9, CF, e * 8, 1.6, 34, 1.6, 'plain', c); f('box', 0, CF + 34, 0, 24, 3, 20, 'plain', c); f('box', 30, CF + 38, 0, 84, 2.6, 3, 'plain', c); f('box', -4, CF + 37, 0, 9, 7, 8, 'ribs', S.RUST[0]); f('box', 62, CF + 20, 0, .3, 18, .3, 'plain', ink); f('box', 62, CF + 16, 0, 6, 4, 3, 'ribs', pick(S.RUST)); f('box', 30, CF + 41, 0, 80, .3, .3, 'glow', AMBER, { seed: 2 }); }
    for (const [u, w] of [[.3, 9], [.62, 12], [.86, 9]]) { const i = Math.floor(run.length * u), p = run[i], o = run[i + 1], f = frame(p[0], p[1], Math.atan2(-(o[1] - p[1]), o[0] - p[0])); for (let k = -6; k <= 6; k++) { const h = 9 * (1 - (k / 6.4) ** 2); f('box', 0, CF + h, k * 6.2, w, 1.4, 6.5, 'stone', [.36, .34, .30]); for (const e of [-1, 1]) { f('box', e * w / 2, CF + h + 1.4, k * 6.2, .3, 1.1, 6.4, 'plain', S.LACQ); if (k % 2) f('box', e * w / 2, CF + h + 2.5, k * 6.2, .5, .7, .5, 'glow', [1, .5, .3], { seed: 4 }); } } } }
  // ---- the hanging bazaar: a deck of shops let down from the roof
  { const p = []; for (let i = 0; i < MAP.cave.deck.length; i += 2) p.push([MAP.cave.deck[i], MAP.cave.deck[i + 1]]); const y = CF + 46; for (let i = 0; i + 1 < p.length; i++) { const a = p[i], c = p[i + 1], l = hyp(c[0] - a[0], c[1] - a[1]), x = (a[0] + c[0]) / 2, z = (a[1] + c[1]) / 2, f = frame(x, z, Math.atan2(-(c[1] - a[1]), c[0] - a[0])); f('box', 0, y - 3, 0, l + .3, 3, 50, 'raw', [.20, .185, .17]); f('box', 0, y, 0, l + .3, .15, 10, 'paving', [.34, .27, .19]); for (const e of [-1, 1]) f('box', 0, y - 2, e * 25.2, l + .3, 1, .4, 'glow', e > 0 ? PINK : CYAN, { seed: 1.5 }); if (i % 3 === 0) { const c = caveAt(x, z); if (c && !inWell(x, z, 30)) for (const e of [-1, 1]) f('box', 0, y, e * 24, .5, c.roof - y + 4, .5, 'plain', ink); f('box', 0, y + 8, 0, .06, .06, 14, 'plain', ink); for (let k = -3; k <= 3; k++) f('box', 0, y + 7.4, k * 2, .5, .6, .5, 'glow', pick([[1, .4, .3], AMBER, AMBER]), { seed: 3 }); } if (i % 14 === 7 && !kit.inBasin(x, z, 6)) f('box', 0, CF, 0, 5, y - 3 - CF, 8, 'raw', [.22, .205, .19]); }
    for (const h of MAP.cave.homes) { const [a, b, c, d] = [0, 2, 4, 6].map(i => [h[i], h[i + 1]]), x = (a[0] + b[0] + c[0] + d[0]) / 4, z = (a[1] + b[1] + c[1] + d[1]) / 4, w = hyp(b[0] - a[0], b[1] - a[1]), l = hyp(c[0] - b[0], c[1] - b[1]), out = [(c[0] + d[0] - a[0] - b[0]) / 2, (c[1] + d[1] - a[1] - b[1]) / 2], f = frame(x, z, Math.atan2(out[0], out[1])); S.under(f, y, w - .2, l, 1 + (rnd(4) | 0)); if (rnd() < .5) f('box', 0, y + 3, -l / 2 - .5, .3, rnd(1.6, 4), 1, 'glow', pick(NEON), { seed: rnd(1, 2) }); } }
  // ---- lifts from the garden to the dark
  for (const [x, z, name] of MAP.cave.lifts) { if (/Cliff/.test(name)) continue; const y = G(x, z), f = frame(x, z, 0); f('box', 0, CF, 0, 8, y - CF, 8, 'ribs', [.17, .18, .185]); f('box', 0, CF, -4.2, 2.6, y - CF - 4, .3, 'glow', pick([CYAN, AMBER]), { seed: 1.6 }); f('box', 0, y - .5, 0, 12, 1, 12, 'stone', [.44, .42, .37]); f('box', 0, y + .5, 0, 8, 5, 8, 'ribbon', [.17, .22, .22]); f('box', 0, y + 5.5, 0, 12, .7, 12, 'plaster', [.56, .55, .52]); f('box', 0, CF, 0, 13, 6, 13, 'raw', [.22, .21, .2]); kit.places.push([name, x, z]); }
  kit.places.push(['Cave mouth', -2170, Math.round(edgeN(-2170) + 40)], ['Hanging bazaar', -2600, 2466], ['Black harbour', -2400, 1690], ['Garrison wall', 1960, Math.round(edgeN(1960))], ['Airfield', 1640, Math.round(mid(960, 2330) - 90)]);
}
