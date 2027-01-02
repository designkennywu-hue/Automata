// Streets, kerbs, pavements and crossings for any network that town() has grown. All of it is draped over the cells' own heights.
import { cut } from '../fabric.js';
export function streets(T, { rule, height, turn = (a, b) => a === 'main' || b === 'main' ? 8 : 5.5, floor = 'junction', cityRim = false, cross = k => k === 'main' }) {
  const { V, P, E } = T;
  // ---- surfaces, all draped over the same heights
  const S = {}, face = (n, a, b, c, d, N) => { const u = c.map((v, i) => v - a[i]), w = d.map((v, i) => v - b[i]), m = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...m) || 1; if (l < 1e-5) return; (S[n] ??= []).push({ P: [a, b, c, d], N: N || Array(4).fill(m.map(v => v / l)) }); };
  const flip = (n, a, b, c, d, N) => { const A = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]) + (c[0] - a[0]) * (d[2] - a[2]) - (c[2] - a[2]) * (d[0] - a[0]); A > 0 ? face(n, a, d, c, b, N && [N[0], N[3], N[2], N[1]]) : face(n, a, b, c, d, N); };
  const drape = (n, poly, h, dy, step = 9, clip = cut) => { const xs = poly.map(p => p[0]), zs = poly.map(p => p[1]); for (let x = Math.floor(Math.min(...xs) / step) * step; x < Math.max(...xs); x += step) for (let z = Math.floor(Math.min(...zs) / step) * step; z < Math.max(...zs); z += step) { let q = clip(poly, x, z, 1, 0); if (q.length > 2) q = clip(q, x + step, z, -1, 0); if (q.length > 2) q = clip(q, x, z, 0, 1); if (q.length > 2) q = clip(q, x, z + step, 0, -1); for (let i = 1; i + 1 < q.length; i++) { const v = [q[0], q[i], q[i + 1]].map(p => [p[0], h(...p) + dy, p[1]]); flip(n, v[0], v[1], v[2], v[2]); } } };
  const arc = (c, i, r) => { const n = c.length, v = c[i], a = c[(i + n - 1) % n], b = c[(i + 1) % n], la = Math.hypot(a[0] - v[0], a[1] - v[1]), lb = Math.hypot(b[0] - v[0], b[1] - v[1]), k = Math.min(r, la * .42, lb * .42), A = [v[0] + (a[0] - v[0]) / la * k, v[1] + (a[1] - v[1]) / la * k], B = [v[0] + (b[0] - v[0]) / lb * k, v[1] + (b[1] - v[1]) / lb * k]; // A rational quadratic gives a tangent circular fillet. Keep the
    // original tangent points so adjacent streets and lots still fit.
    const smooth=cityRim;
    const weight=smooth ? Math.max(.05,Math.hypot(A[0]-B[0],A[1]-B[1])/(2*k||1)) : 1;
    const steps=smooth ? Math.max(5,Math.ceil(Math.acos(Math.min(1,weight))*20)) : 4;
    return Array.from({length:steps+1},(_,j)=>{
      const t=j/steps, u=(1-t)**2, w=2*t*(1-t)*weight, z=t*t;
      return [0,1].map(d=>(u*A[d]+w*v[d]+z*B[d])/(u+w+z));
    });
  };
  // Adjacent corners can have different radii. Both halves of a local
  // street start their markings beyond the farther tangent point.
  const setbacks=new Map();
  for(const c of P){
    c.arcs=c.kerb.map((_,i)=>arc(c.kerb,i,turn(c.kinds[i],c.kinds[(i+c.n-1)%c.n])));
    c.walk=c.arcs.flat();
    if(cityRim)continue;
    for(let i=0;i<c.n;i++)for(const side of [-1,1]){
      const j=(i+side+c.n)%c.n,a=c.p[i],b=c.p[j],k=c.ids[i]+'_'+c.ids[j];
      const p=c.arcs[i].at(side===1?-1:0),dx=b[0]-a[0],dz=b[1]-a[1];
      const t=((p[0]-a[0])*dx+(p[1]-a[1])*dz)/Math.hypot(dx,dz);
      setbacks.set(k,Math.max(t,setbacks.get(k)??0));
    }
  }
  for(const c of P){
    const Y=(p,d=0)=>[p[0],c.h(...p)+d,p[1]],n=c.n,arcs=c.arcs;
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = c.p[i], b = c.p[j], half = rule[c.kinds[i]].half, l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], ka = arcs[i].at(-1), kb = arcs[j][0], name = 'way' + c.kinds[i], al = p => (t[0] + t[1] * .013 > 0 ? 1 : -1) * (p[0] * t[0] + p[1] * t[1]), foot = p => { const u = (p[0] - a[0]) * t[0] + (p[1] - a[1]) * t[1]; return [a[0] + t[0] * u, a[1] + t[1] * u]; }, fa = foot(ka), fb = foot(kb), mix = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u], m = Math.max(1, Math.ceil(l / 9));
      const distance=Math.hypot(fb[0]-fa[0],fb[1]-fa[1]);
      const trim=(u,v,p,q)=>cityRim?0:Math.max(0,setbacks.get(c.ids[u]+'_'+c.ids[v])-Math.hypot(p[0]-q[0],p[1]-q[1]));
      const da=trim(i,j,fa,a),db=trim(j,i,fb,b),run=distance-da-db;
      const startCut=run>1?da/distance:0,endCut=run>1?db/distance:0;
      for(const [u,v] of [[0,startCut],[1-endCut,1]])if(v>u){
        flip(floor,Y(mix(fa,fb,u),.02),Y(mix(fa,fb,v),.02),Y(mix(ka,kb,v),.02),Y(mix(ka,kb,u),.02));
      }
      const inset=cross(c.kinds[i])&&run>26?5.6/distance:0;
      if(inset) for(const side of [1,-1]){
        const u=side>0?startCut:1-endCut, v=u+side*inset;
        flip('approach',Y(mix(fa,fb,u),.02),Y(mix(fa,fb,v),.02),
          Y(mix(ka,kb,v),.02),Y(mix(ka,kb,u),.02),
          [[0,half,0],[0,half,5.6],[side*half,half,5.6],[side*half,half,0]]);
      }
      for (let q = 0; q < m; q++) { const span=1-startCut-endCut-2*inset, u=startCut+inset+span*q/m, v=startCut+inset+span*(q+1)/m, A = mix(fa, fb, u), B = mix(fa, fb, v), C = mix(ka, kb, v), D = mix(ka, kb, u); flip(name, Y(A, .02), Y(B, .02), Y(C, .02), Y(D, .02), [[0, 1, al(A)], [0, 1, al(B)], [half, 1, al(C)], [half, 1, al(D)]]); }
      // junction floor: plain tar from the crossing's middle out to the rounded kerb
      const v0 = c.p[i], prev = c.p[(i + n - 1) % n], lp = Math.hypot(v0[0] - prev[0], v0[1] - prev[1]), tp = [(v0[0] - prev[0]) / lp, (v0[1] - prev[1]) / lp], up = (arcs[i][0][0] - prev[0]) * tp[0] + (arcs[i][0][1] - prev[1]) * tp[1], pf = [prev[0] + tp[0] * up, prev[1] + tp[1] * up], fan = [pf, ...arcs[i], fa]; for (let q = 0; q + 1 < fan.length; q++) { flip(floor, Y(v0, .02), Y(fan[q], .02), Y(fan[q + 1], .02), Y(fan[q + 1], .02)); }
      const wa = c.lot[i], wb = c.lot[j]; for (let q = 0; q < m; q++) { const u = q / m, v = (q + 1) / m, A = mix(ka, kb, u), B = mix(ka, kb, v), D = mix(wa, wb, u), G = mix(wa, wb, v); flip('walk', Y(A, .17), Y(B, .17), Y(G, .17), Y(D, .17)); face('curb', Y(B, -.05), Y(A, -.05), Y(A, .17), Y(B, .17)); } for (let q = 0; q+1 < arcs[i].length; q++) { flip('walk', Y(arcs[i][q], .17), Y(arcs[i][q + 1], .17), Y(wa, .17), Y(wa, .17)); face('curb', Y(arcs[i][q + 1], -.05), Y(arcs[i][q], -.05), Y(arcs[i][q], .17), Y(arcs[i][q + 1], .17)); }
      if(cityRim && E.get(Math.min(c.ids[i],c.ids[j])+'_'+Math.max(c.ids[i],c.ids[j])).cells.length===1){
        c.rim=true;
        // Each road owns half the outside turn, ending on the shared bisector.
        // Keep inside bends mitred so adjacent strips don't overlap.
        const normal=[t[1],-t[0]], points=[];
        const station=(p,out,s)=> {
          const at=(w,h)=>[p[0]+out[0]*w,c.h(...p)+h,p[1]+out[1]*w];
          const verge=at(half+26,0);
          verge[1]=height(verge[0],verge[2])-.25;
          return {p,s,mid:at(0,.02),edge:at(half,.02),low:at(half,-.05),
            kerb:at(half,.17),back:at(half+2,.17),verge};
        };
        const ends=[a,b].map((p,d)=>{
          const v=T.miter.get(c.ids[d?j:i]);
          const angle=Math.atan2(normal[0]*v[1]-normal[1]*v[0],normal[0]*v[0]+normal[1]*v[1]);
          if((d?angle:-angle)<.002)return [station(p,v,d*l)];
          const n=Math.ceil(Math.abs(angle)*14);
          return Array.from({length:n+1},(_,k)=>{
            const r=angle*(d?k/n:1-k/n);
            return {...station(p,[normal[0]*Math.cos(r)-normal[1]*Math.sin(r),
              normal[1]*Math.cos(r)+normal[0]*Math.sin(r)],d*l),angle:r};
          });
        });
        const start=(fa[0]-a[0])*t[0]+(fa[1]-a[1])*t[1], end=start+distance;
        const zebra=inset && start>0 && end<l;
        const splits=zebra?[0,start,start+5.6,end-5.6,end,l]:[0,l];
        const mouths=E.get(Math.min(c.ids[i],c.ids[j])+'_'+Math.max(c.ids[i],c.ids[j])).mouths||[];
        for(const {s,width} of mouths)splits.push(s-width,s+width);
        splits.sort((a,b)=>a-b);
        points.push(...ends[0]);
        for(let k=1;k<splits.length;k++){
          const from=splits[k-1],to=splits[k], n=Math.ceil((to-from)/9);
          for(let v=1;v<=n;v++){
            const s=from+(to-from)*v/n;
            if(s<l-.00001) points.push(station(mix(a,b,s/l),normal,s));
          }
        }
        points.push(...ends[1]);
        for(let k=1;k<points.length;k++){
          const A=points[k-1], B=points[k], mid=(A.s+B.s)/2;
          const side=zebra && mid>start && mid<start+5.6 ? -1 :
            zebra && mid>end-5.6 && mid<end ? 1 : 0;
          const coord=(v,w)=>side?[side*w,half,side<0?v.s-start:end-v.s]:[w,1,al(v.p)];
          const bend=A.s===B.s;
          if(bend){
            // Keep the bus lane continuous through the curve. Only the outer
            // annulus needs lane coordinates. The hub uses world-space tar.
            const inner=half*.48, point=v=>[0,1,2].map(i=>v.mid[i]+(v.edge[i]-v.mid[i])*.48);
            const u=point(A),v=point(B);
            flip('junction',A.mid,u,v,v);
            const lane=(p,w)=>[w,1,al(p.p)+p.angle*half];
            flip(name,u,v,B.edge,A.edge,[lane(A,inner),lane(B,inner),lane(B,half),lane(A,half)]);
          } else flip(side?'approach':name,A.mid,B.mid,B.edge,A.edge,
            [coord(A,0),coord(B,0),coord(B,half),coord(A,half)]);
          if(mouths.some(m=>Math.abs(mid-m.s)<m.width)){
            // Flush shoulders fill the two flares beside the ramp throat.
            const flat=v=>[v[0],A.mid[1],v[2]];
            flip('junction',flat(A.edge),flat(B.edge),flat(B.back),flat(A.back));
            continue;
          }
          flip('walk',A.kerb,B.kerb,B.back,A.back);
          face('curb',A.low,B.low,B.kerb,A.kerb);
          flip('verge',A.back,B.back,B.verge,A.verge);
        }
        continue;
      }
      // the town's last street has a far side: kerb, verge, and the field
      if (E.get(Math.min(c.ids[i], c.ids[j]) + '_' + Math.max(c.ids[i], c.ids[j])).cells.length === 1) { const o = p => p, out = [t[1], -t[0]], ma = T.miter.get(c.ids[i]), mb = T.miter.get(c.ids[j]), L = (p, k) => { const u = Math.hypot(p[0] - a[0], p[1] - a[1]) / l; return [p[0] + (ma[0] * (1 - u) + mb[0] * u) * k, p[1] + (ma[1] * (1 - u) + mb[1] * u) * k]; }, hy = (p, k, d) => { const q = L(p, k); return [q[0], c.h(...p) + d, q[1]]; }, fy = (p, k) => { const q = L(p, k); return [q[0], height(...q) - .25, q[1]]; }; const M = Math.max(1, Math.ceil(l / 9)); for (let q = 0; q < M; q++) { const A = mix(a, b, q / M), B = mix(a, b, (q + 1) / M); flip(name, hy(A, 0, .02), hy(B, 0, .02), hy(B, half, .02), hy(A, half, .02), [[0, 1, al(A)], [0, 1, al(B)], [half, 1, al(B)], [half, 1, al(A)]]); flip('walk', hy(A, half, .17), hy(B, half, .17), hy(B, half + 2, .17), hy(A, half + 2, .17)); flip('verge', hy(A, half + 2, .15), hy(B, half + 2, .15), fy(B, half + 26), fy(A, half + 26)); } c.rim = true; } } }
  return { S, face, flip, drape };
}
