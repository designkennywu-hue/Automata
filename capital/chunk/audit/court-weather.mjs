// T-017, B9. Keep the metric tile grid and close-up paving. Walls have no
// joint grid. Blend three samples from different areas of the same plaster,
// using barycentric weights which agree along each shared triangle edge.
import assert from 'node:assert/strict';
const vary=`
        if(surfaceC==2){
          let plasterGrid=vec2f(texC.x-.57735*texC.y,1.1547*texC.y)*1.73;
          let localGrid=fract(plasterGrid);
          let flipGrid=localGrid.x+localGrid.y>1.;
          let shiftGrid=select(1.,-1.,flipGrid);
          let rootGrid=floor(plasterGrid)+select(0.,1.,flipGrid);
          let pointGrid=select(localGrid,1.-localGrid,flipGrid);
          let weightsGrid=vec3f(1.-pointGrid.x-pointGrid.y,pointGrid.x,pointGrid.y);
          let offsetGrid=mat2x2f(.75487766,.56984029,-.41421356,.7320508);
          let aGrid=texC+fract(offsetGrid*rootGrid);
          let bGrid=texC+fract(offsetGrid*(rootGrid+vec2f(shiftGrid,0.)));
          let cGrid=texC+fract(offsetGrid*(rootGrid+vec2f(0.,shiftGrid)));
          smpC=textureSampleGrad(ta,tq,aGrid,surfaceC,uxC,uyC)*weightsGrid.x+
               textureSampleGrad(ta,tq,bGrid,surfaceC,uxC,uyC)*weightsGrid.y+
               textureSampleGrad(ta,tq,cGrid,surfaceC,uxC,uyC)*weightsGrid.z;
          norC=(textureSampleGrad(tb,tq,aGrid,surfaceC,uxC,uyC).xy*weightsGrid.x+
                textureSampleGrad(tb,tq,bGrid,surfaceC,uxC,uyC).xy*weightsGrid.y+
                textureSampleGrad(tb,tq,cGrid,surfaceC,uxC,uyC).xy*weightsGrid.z)*2.-1.;
          let distanceGrid=smoothstep(8.,31.,distance(g.eye.xyz,o.w));
          norC*=1.-.68*distanceGrid;
          tintC=mix(smpC.rgb/avgC,vec3f(1.),.15+.51*distanceGrid);
        }else if(!jointC&&surfaceC!=1){
`;
const metal=`
        if(surfaceC==1){
          // The paint's flat field is clean. Oxide is exposed by handling
          // and abrasion on the returns, and by runoff at the foot.
          let bodyC=max(max(I.b.x,I.b.y),I.b.z);
          let structuralC=smoothstep(.49,.81,bodyC);
          let footC=(1.-smoothstep(.026,.128,posC.y))*(1.-smoothstep(.012,.037,spanC));
          let scuffC=max(footC*.84,wearC)*structuralC;
          let lossC=smoothstep(.51,.73,smpC.a+.13*(mid-.5))*scuffC;
          let coatC=I.c.rgb*(.976+.038*big+.014*mid);
          col=mix(coatC,vec3f(.32,.143,.061),lossC*.84);
          norC*=.045+.78*lossC;
          smpC.a=.374+.038*mid+.38*lossC;
        }
`;
export function weather(src){
  const replace=(a,b)=>{assert.equal(src.split(a).length,2,String(a).slice(0,56));src=src.replace(a,()=>b)};
  replace('let smpC=','var smpC=');
  replace('let norC=','var norC=');
  replace('if(!jointC){',vary);
  replace('vec3f(pC.x/1.16,posC.y/13.5,posC.z/25.)',
    'vec3f(pC.x/7.41+posC.y*.002,posC.y/38.33,posC.z/43.+posC.x/29.)');
  const old=src.slice(src.indexOf('if(surfaceC==1){\n          col=mix'),src.indexOf('        col=mix(col,vec3f(.67'));
  assert(old.includes('smoothstep(.53,.72,smpC.a)'));
  replace(old,metal);
  replace('wearC*(.06+.19*fine)','wearC*(.06+.19*fine)*select(1.,smoothstep(.49,.81,max(I.b.x,max(I.b.y,I.b.z))),surfaceC==1)');
  return src;
}
export function nightRoute(survey,point){
  const {boxes}=survey;
  const accents=[];
  function lamp(id,u,y,v,r,p,c){
    const block=boxes.find(b=>b.u0<=u&&b.u1>=u&&b.v0<=v&&b.v1>=v&&y>b.y&&y<b.h);
    assert(!block,id+' embedded in '+JSON.stringify(block));
    const light=[...point(u,y,v),r,...c.map(n=>p*n),.55,0,-1,0,-.28];
    accents.push({id,u,y,v,light});
  }
  const counter=boxes.filter(b=>b.id===1686&&b.finish==='kOchre'&&b.y===.9&&b.h===.98);
  assert.equal(counter.length,2);
  for(const [i,b] of counter.entries()){
    // Just behind the deep red valance, below the actual soffit.
    lamp('parcel '+i,(b.u0+b.u1)/2,2.84,b.v0+.72,4.75,i?5.6:9.2,[1,.712,.437]);
  }
  const top=boxes.find(b=>b.id==='hoist'&&b.finish==='kIron'&&b.y===9.18&&b.h===9.52);
  assert(top);
  lamp('hoist',(top.u0+top.u1)/2,top.y-.05,top.v0-.58,5.94,8.0,[1,.64,.325]);
  lamp('upper return',top.u1+.51,7.12,top.v0-.66,4.47,4.2,[.652,.823,1.]);
  return accents;
}
