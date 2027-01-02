// Three sites approved for massing. Calendar and shop activity are out of scope.
import assert from 'node:assert/strict';
import {mix,add,sub,mul,area,segment,bar,edges,distance,intersect,minus} from './campus-west-mesh.mjs';

export function quad(p,l,r,a,b){
  const at=(u,v)=>mix(mix(p[0],p[1],u),mix(p[3],p[2],u),v);
  return [at(l,a),at(r,a),at(r,b),at(l,b)];
}
const skins={7:['apricot','copper','plaster','clay','wine'],10:['sage','jade','teal','plaster','ink'],
  24:['apricot','copper','clay','copper','wine','plaster']};
export function placeBlock(model,b,routes){
  const prefix='block'+b.id+' ',put=(name,p,y,h,t)=>model.solid(prefix+name,p,y,h,t);
  for(const [i,item] of b.buildings.entries()){
    const {label,p,h}=item;
    if(label==='Stage'){
      put('stage floor',p,0,.14,'copper');
      put('stage wing',quad(p,0,.085,0,.87),.14,h-.56,'brick');
      put('stage wing',quad(p,.915,1,0,.87),.14,h-.56,'brick');
      put('stage back',quad(p,0,1,.87,1),.14,h-.56,'wine');
      put('stage roof',p,h-.56,h,'ochre');
      const start=mix(p[0],p[1],.5);
      routes.stage07=[b.routes[0].p[0],mix(...b.routes[0].p,.5),add(start,[0,-4.4]),mix(start,mix(p[2],p[3],.5),.57)];
    }else put(label,p,0,h,skins[b.id][i]??(label.includes('landing')?'ochre':'clay'));
  }
  for(const [i,o] of b.over.entries()){
    const {p,base,top,label}=o;
    if(label==='Skylight'){
      // Two side girders and six cross ribs sit into the parallel walls.
      // The slots bring daylight down the length of the 6 m public arcade.
      for(const [l,r] of [[0,.214],[.786,1]])put('aisle beam',quad(p,l,r,0,1),base,top,'teal');
      for(let k=0;k<6;k++){
        const t=k/6;
        put('cross beam',quad(p,.214,.786,t,t+.036),base,top,'citrus');
        put('roof',quad(p,.214,.786,t+.036,t+.104),top-.35,top,'dry');
      }
      put('end beam',quad(p,.214,.786,.977,1),base,top,'citrus');
    }else put(label,p,base,top,b.id===24?'ochre':i?'copper':'ink');
  }
  routes['pass'+b.id]=b.routes[0].p;
  if(b.id!==24)return;
  for(const {p,base,kind,a,b:end,steps} of b.access){
    const f=segment(a,end),rise=end[2]-a[2],level=q=>a[2]+rise*f.along(q)/f.d;
    const ramp=kind==='ramp';
    if(ramp){
      assert(Math.abs(rise/f.d-.25)<.00001);
      put('cart ramp',p,base,level,'step');
    }else{
      assert(Math.abs(rise/steps-.15)<.00001&&f.d/steps>.319);
      for(let i=0;i<steps;i++)
        put('tread',quad(p,i/steps,(i+1)/steps,0,1),base,a[2]+(i+1)*rise/steps,'ochre');
    }
    // Cast parapet on the outer edge. The other edge opens onto a shared
    // terrace or the neighbouring rising flight. Keep the transfer clear.
    if(ramp)put('parapet',quad(p,0,1,0,.052),level,q=>level(q)+1.03,'teal');
  }
  for(const [track,pts] of Object.entries(b.accessRoutes))
    routes[track+'24']=pts.map(([x,z])=>[x,z]);
  for(const [i,stop] of b.stops.entries())for(const [track,pts] of Object.entries(b.accessRoutes)){
    const k=pts.findIndex(q=>distance(stop,q)<.01);assert(k>0);
    if(i<b.stops.length-1)routes[track+'To'+(i+1)]=pts.slice(0,k+1).map(([x,z])=>[x,z]);
  }
  // Short stone parapets against the outer drop, with a line of deep,
  // continuous shadow under the coping. Eaves remain distinct from stairs.
  for(const q of b.buildings.slice(0,6)){
    const p=q.p,h=q.h;
    put('terrace wall',quad(p,.004,.996,.982,1),h,h+.96,'porcelain');
    put('coping',quad(p,.004,.996,.976,1),h+.96,h+1.065,'teal');
  }
  const bridge=b.over[0];
  for(const [l,r] of [[0,.035],[.965,1]])put('bridge curb',quad(bridge.p,0,1,l,r),9.6,10.66,'teal');
}
