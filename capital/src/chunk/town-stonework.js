// Carved profiles in a local mason's frame. x and z occupy [-.5,.5], the
// spring line is y=0. Reuse each cut across the entire church.
import { lay, MESH } from '../meshes.js';

const { sin, cos, PI, hypot } = Math;
function carve(name, build) {
  const faces = [];
  function face(a, b, c, d = c, underside = false) {
    const u = b[0]-a[0], v = b[1]-a[1], w = b[2]-a[2];
    const x = d[0]-a[0], y = d[1]-a[1], z = d[2]-a[2];
    const n = [v*z-w*y, w*x-u*z, u*y-v*x], scale = hypot(...n);
    if (scale < 1e-8) return;
    if (underside && n[1] > 0) return c === d ? face(a,c,b) : face(a,d,c,b);
    faces.push({P:[a,b,c,d], N:Array(4).fill(n.map(t=>t/scale))});
  }
  // Closed extruded ribbons. The two rails are given from right to left
  // around the outside of each opening, counterclockwise as seen from +z.
  function strip(outer,inner,d=.5) {
    outer.reverse(); inner.reverse();
    const profile = i => [[...outer[i],-d],[...inner[i],-d],[...inner[i],d],[...outer[i],d]];
    let a = profile(0);
    face(...a);
    for (let i=1; i<outer.length; i++) {
      const b = profile(i);
      for (let j=0; j<4; j++) {
        const k=(j+1)%4;
        face(a[j],b[j],b[k],a[k]);
      }
      a=b;
    }
    face(...a.reverse());
  }
  function bar(x,y,X,Y,w,d) {
    const k = w*.5/hypot(X-x,Y-y), u = (Y-y)*k, v=(x-X)*k;
    strip([[x+u,y+v],[X+u,Y+v]], [[x-u,y-v],[X-u,Y-v]],d);
  }
  function ring(x,y,r,w,steps=32,d) {
    const loop = s=> Array.from({length:steps+1},(_,k)=>[x+s*cos(k*2*PI/steps),y+s*sin(k*2*PI/steps)]);
    strip(loop(r),loop(r-w),d);
  }
  build(face,strip,bar,ring);
  lay(name,faces);
}

function arc(i) {
  const a=PI/3*(1-i/12);
  return [cos(a)-.5,sin(a)/sin(PI/3)];
}

export function stonework() {
  if (MESH.townVault) return;
  // A quadripartite bay. The webs meet on the two diagonal ribs. For a
  // narrow bay the north and south curves still spring at the same column
  // heads as the long ones, and the ridge height never changes.
  carve('townVault',face=>{
    for (const sx of [-1,1]) for (const sz of [-1,1]) {
      for (let i=0;i<12;i++) {
        const [p,h]=arc(i),[q,k]=arc(i+1);
        for (const cross of [false,true]) {
          const at=(d,b,y)=>[sx*(cross?d:b),y,sz*(cross?b:d)];
          const a=at(p,p,h), b=at(p,.5,h);
          const c=at(q,.5,k), d=i===11?c:at(q,q,k);
          face(a,b,c,d,true);
        }
      }
    }
  });
  carve('townOgive',(_,strip)=>{
    const path = Array.from({length:25},(_,j)=>{
      const [u,h]=arc(Math.abs(j-12));
      return [u*Math.sign(12-j),h];
    });
    strip(path,path.map(([u,h])=>[u*.953,h*.963]),.42);
    strip(path.map(([u,h])=>[u*.98,h*.986]),path.map(([u,h])=>[u*.965,h*.973]));
  });
  carve('townPane',face=>{
    // Leaded glass in the pointed head above each rectangular light.
    for(const side of [-.5,.5])for(let i=0;i<12;i++){
      const [u,h]=arc(i),[v,k]=arc(i+1);
      const a=[-u,h,side],b=[u,h,side],c=[v,k,side],d=[-v,k,side];
      if (i===0) side>0 ? face(a,d,c) : face(a,c,d);
      else side>0 ? face(a,d,c,b) : face(a,b,c,d);
    }
  });
  carve('townPediment',face=>{
    const left=[-.5,0,.5], right=[.5,0,.5], top=[0,1,.5];
    const l=[-.5,0,-.5], r=[.5,0,-.5], t=[0,1,-.5];
    face(left,right,top); face(l,t,r);
    face(l,left,top,t); face(top,right,r,t); face(l,r,right,left);
  });
  carve('townBelfry',face=>{
    for(let i=0;i<10;i++) {
      const y=i*.1;
      const side = x=>[[x,y,-.5],[x,y+.067,.5],[x,y+.092,.5],[x,y+.025,-.5]];
      const a=side(-.5),b=side(.5);
      for(let j=0;j<4;j++) {
        const k=(j+1)%4;
        face(a[j],b[j],b[k],a[k]);
      }
      face(...a.reverse()); face(...b);
    }
  });
  carve('townVerge',(_,strip)=>{
    strip([[.5,0],[0,1],[-.5,0]],[[.472,0],[0,.953],[-.472,0]]);
  });
  carve('townRose',(_,strip,bar,ring)=>{
    ring(0,.5,.5,.031,48);
    ring(0,.5,.445,.017,48,.33);
    ring(0,.5,.142,.023,32);
    for(let i=0;i<10;i++){
      const a=i*PI*.2, x=cos(a), y=sin(a), b=a+PI*.1;
      bar(.124*x,.5+.124*y,.496*x,.5+.496*y,.018,.39);
      ring(.336*cos(b),.5+.336*sin(b),.093,.014,16,.38);
      bar(.224*cos(b),.5+.224*sin(b),.255*cos(b),.5+.255*sin(b),.017,.33);
    }
  });
  carve('townDial',(_,strip,bar,ring)=>{
    ring(0,.5,.5,.026,48);
    ring(0,.5,.347,.007,40,.18);
    for(let i=0;i<48;i++){
      const a=i*PI/24, x=cos(a), y=sin(a), r=i%4?.436:.365;
      bar(x*r,.5+y*r,x*.464,.5+y*.464,i%4?.007:i%12?.019:.03,.21);
    }
  });
  carve('townLeads',(_,strip,bar,ring)=>{
    for(const s of [-1,1]) {
      bar(.328*s,.516,0,.966,.038,.4);
      bar(.328*s,.486,0,.034,.038,.4);
    }
    ring(0,.5,.209,.041,20);
  });
}
