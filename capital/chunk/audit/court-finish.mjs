// Isolated T-017. These may only be applied to the private court, with
// per-surface indices supplied by court-surfaces. It has no full City terrain.
const kinds=['concrete','paint','plaster','glaze','asphalt','paving'];
export function facing(b){
  const {finish:f,y,h}=b,size=Math.max(b.u1-b.u0,b.v1-b.v0),low=y<3.35;
  if(f==='kOak')return -1;
  if(f==='kPaper')return 6;
  if(f==='kTile'||(low&&size>.5&&['kTea','kWarm','kRice'].includes(f)&&h-y>.38))return 3;
  if(['stair','concrete','slate'].includes(f))return 0;
  if(['kTin','kIron','kInk','kTea','kRed','kJade','kOchre','kRust'].includes(f))return 1;
  if(h-y<.3&&size>.8)return 0;
  return 2;
}
export function assign(spec,survey){
  const {boxes,existing,origin:[X,Z],angle:a}=survey,c=Math.cos(a),s=Math.sin(a);
  const nums=Object.fromEntries([...kinds,'lamp','timber'].map(n=>[n,0]));
  const start=1+existing.length,apron=start+boxes.length;
  function set(index,mat){
    const k=index*12;
    if(mat!==-1)spec.data[k+11]=-1-mat;
    nums[mat===6?'lamp':mat<0?'timber':kinds[mat]]++;
  }
  set(0,4);
  for(let i=1;i<start;i++)set(i,2);
  for(const [i,b] of boxes.entries()){
    const k=(start+i)*12,x=spec.data[k]-X,z=spec.data[k+2]-Z;
    if(Math.abs(x*c-z*s-(b.u0+b.u1)/2)>.001||Math.abs(s*x+c*z-(b.v0+b.v1)/2)>.001)throw Error('Survey changed at '+i);
    set(start+i,facing(b));
  }
  for(let i=apron;i<spec.draws.length;i++)set(i,spec.draws[i].mesh==='box'?5:1);
  return nums;
}

// The point and both pixel differentials use the same court frame. Corners
// share the whole horizontal run u+v and the same height above the pavement.
// The secondary sample only breaks low-frequency repetition on uniform media.
// Keep grout and paving joints on their original metric grid.
export function shader([x,z],angle){
  return `
    if(seed<-.5 && (f&8192u)!=0u){
      let surfaceC=i32(round(-seed))-1;
      if(surfaceC==6){
        col=vec3f(.71,.56,.34); rough=.34;
        em=vec3f(1.,.69,.38)*mix(2.45,.47,clamp(g.fwd.w,0.,1.));
      }else{
        let axisC=${angle};
        let originC=vec3f(${x},10.,${z});
        let posC=rot(o.w-originC,-axisC);
        let dxC=rot(p1,-axisC); let dyC=rot(p2,-axisC);
        let roofC=abs(gn.y)>.62;
        let pC=select(vec2f(posC.x+posC.z,-posC.y),posC.xz,roofC);
        let xC=select(vec2f(dxC.x+dxC.z,-dxC.y),dxC.xz,roofC);
        let yC=select(vec2f(dyC.x+dyC.z,-dyC.y),dyC.xz,roofC);
        var metresC=3.;
        if(surfaceC==0){metresC=2.7;}
        if(surfaceC==1){metresC=1.;}
        if(surfaceC==2){metresC=3.2;}
        if(surfaceC==3){metresC=1.2;}
        let texC=pC/metresC; let uxC=xC/metresC; let uyC=yC/metresC;
        let smpC=textureSampleGrad(ta,tq,texC,surfaceC,uxC,uyC);
        let avgC=max(textureSampleLevel(ta,tq,vec2f(.5),surfaceC,10.).rgb,vec3f(.014));
        let norC=textureSampleGrad(tb,tq,texC,surfaceC,uxC,uyC).xy*2.-1.;
        var tintC=smpC.rgb/avgC;
        let jointC=surfaceC==3||surfaceC==5;
        if(!jointC){
          let offC=vec2f(.357,.723);
          let bandC=textureSampleGrad(ta,tq,texC+offC,surfaceC,uxC,uyC);
          tintC=mix(tintC,bandC.rgb/avgC,.65*smoothstep(.25,.75,mid));
        }
        let deltaC=vec2f(abs(pC.x),abs(pC.y));
        let fieldC=hash2(floor(deltaC*select(vec2f(1.),vec2f(10.,5.),surfaceC==3)));
        let spanC=max(length(xC),length(yC));
        let panelC=select(1.,1.+(fieldC-.5)*.115*(1.-smoothstep(.02,.12,spanC)),jointC);
        let hsC=I.b.xyz*.5;
        let edC=max(vec3f(0.),hsC-abs(o.l-vec3f(0.,hsC.y,0.)));
        let trimC=select(select(min(edC.x,edC.y),min(edC.z,edC.y),abs(o.ln.x)>.6),min(edC.x,edC.z),roofC);
        let wearC=(1.-smoothstep(0.,.006+spanC,trimC))*(1.-smoothstep(.008,.036,spanC));
        let baseC=select(1.-smoothstep(.03,.74,posC.y),0.,roofC);
        let runC=textureSampleLevel(nt,ns,vec3f(pC.x/1.16,posC.y/13.5,posC.z/25.),0.).x;
        let dampC=baseC*(.12+.45*runC)+.085*smoothstep(.61,.82,runC);
        let hueC=select(select(mix(I.c.rgb,vec3f(.172,.163,.152),.28),vec3f(.087,.097,.103),surfaceC==4),I.c.rgb*vec3f(.86,.93,.91),surfaceC==3);
        col=hueC*clamp(tintC,vec3f(.16),vec3f(2.2))*panelC*(.89+.21*mid+.15*(big-.5))*(1.-dampC);
        if(surfaceC==1){
          col=mix(col,vec3f(.428,.193,.074),smoothstep(.53,.72,smpC.a)*.76);
        }
        col=mix(col,vec3f(.67,.627,.54),wearC*(.06+.19*fine));
        rough=clamp(smpC.a+.035*(fine-.5)-.09*dampC,.08,.965);
        metal=select(0.,.06+.26*wearC,surfaceC==1);
        let wetC=g.ship.w*select(.17,1.,roofC&&gn.y>.0);
        col*=1.-.26*wetC;
        rough=mix(rough,.105,wetC*(.67+.32*smoothstep(.33,.64,mid)));
        let aC=cross(p2,gn); let bC=cross(gn,p1); let handedC=sign(dot(p1,aC));
        let uC=(aC*xC.x+bC*yC.x)*handedC;
        let vC=(aC*xC.y+bC*yC.y)*handedC;
        let ampC=inverseSqrt(max(1e-19,max(dot(uC,uC),dot(vC,vC))));
        n=normalize(gn+(uC*norC.x-vC*norC.y)*ampC*(.96-.57*wetC));
        em=vec3f(0.);
      }
    }
  `;
}
