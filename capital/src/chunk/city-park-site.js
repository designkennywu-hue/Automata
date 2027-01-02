import {area,cut,edges} from '../fabric.js';
import {parkKit} from './city-park-kit.js';

// One set of centre lines for the paving mesh, the map and the access checks.
export function publicPark(build,context){
  const {c,drape,y,put}=context, rim=edges(c.lot);
  const plan=c.publicPark={name:'',gates:[],paths:[],views:[]};
  c.use=c.mood='park';
  drape('grass',c.lot,()=>y,0,30);
  function gate(index,t=.5){
    const e=rim[index],p=e.a.map((x,i)=>x+t*e.l*e.t[i]);
    plan.gates.push(p);
    return p;
  }
  function pave(poly,material='parkStone',dy=.028){
    for(const e of rim){
      poly=cut(poly,...e.a,...e.in);
      if(poly.length<3)return;
    }
    if(area(poly)<0)poly.reverse();
    if(area(poly)>.001)drape(material,poly,()=>y,dy,28);
  }
  function panel(x,z,w,d,a=0,material,dy){
    const C=Math.cos(a),S=Math.sin(a);
    pave([[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>
      [x+(C*u*w+S*v*d)/2,z+(C*v*d-S*u*w)/2]),material,dy);
  }
  function route(points,width){
    plan.paths.push({points,width});
    return points;
  }
  function strip(points,width,material,dy,shift=0){
    const last=points.length-1, first=points[0],end=points[last];
    const closed=Math.hypot(first[0]-end[0],first[1]-end[1])<.001;
    const normals=points.slice(1).map(([x,z],i)=>{
      const dx=x-points[i][0],dz=z-points[i][1],l=Math.hypot(dx,dz)||1;
      return [-dz/l,dx/l];
    });
    const pairs=points.map(([x,z],i)=>{
      const a=normals[i-1]??normals[closed?last-1:0];
      const b=normals[i]??normals[closed?0:last-1];
      const m=Math.max(.58,1+a[0]*b[0]+a[1]*b[1]);
      // Run the cap through the lot boundary at oblique sidewalk entrances.
      if(!closed&&(i===0||i===last)&&rim.some(e=>Math.abs((x-e.a[0])*e.in[0]+(z-e.a[1])*e.in[1])<.01)){
        const extra=(i===0?-1:1)*width;
        x+=a[1]*extra; z-=a[0]*extra;
      }
      return [shift-width/2,shift+width/2].map(k=>
        [x+(a[0]+b[0])*k/m,z+(a[1]+b[1])*k/m]);
    });
    for(let i=1;i<=last;i++)pave([...pairs[i-1],pairs[i][1],pairs[i][0]],material,dy);
    return points;
  }
  function path(points,width,material,dy){
    strip(points,width,material,dy);
    return route(points,width);
  }
  function view(key,label,x,eyeY,z,yaw,pitch,fov=60,dist=0){
    plan.views.push([c.k,key,label,x,eyeY,z,dist,yaw,pitch,fov]);
  }
  build({...context,kit:parkKit(put,c),site:{gate,pave,panel,strip,path,route,curve,view}});
}

// Interpolate through every control point so spur paths can share a junction.
function curve(points,steps=6,closed=false){
  const n=points.length, out=[];
  const at=i=>points[closed?(i+n)%n:Math.min(n-1,Math.max(0,i))];
  for(let i=0;i<(closed?n:n-1);i++){
    const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2);
    for(let j=0;j<steps;j++){
      const t=j/steps;
      out.push(b.map((v,k)=>v+.5*t*(c[k]-a[k]+t*(2*a[k]-5*v+4*c[k]-d[k]+t*(3*(v-c[k])+d[k]-a[k])))));
    }
  }
  out.push(closed?points[0]:points[n-1]);
  return out;
}
