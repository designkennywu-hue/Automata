// Rescue 4, local metres. Narrow streaks inside a track, rubbed ends and
// broken paint where loads cross a guide. Not a layer of uniform grunge.
// Polished concrete and aisle photographs
// https://crt-shitaji.com/service/construction/superfloor/
// https://www.ecotileflooring.com/news/warehouse-flooring-types/
// Engine bay and transverse drain
// https://industrial.sherwin-williams.com/na/us/en/resin-flooring/industry/fire-public-safety/engine-bay.html
import {lay,MESH} from '../meshes.js';
import {quad} from './under-base.js';
import {stone,tile,shade} from './room-kit.js';

const {sin,cos,PI,abs}=Math,ash=[.337,.409,.401],sealed=[.151,.21,.22],
  oxide=[.553,.14,.068],resin=tile|128,half=PI/2;

function brushes(){
  if(MESH.inRescueRub)return;
  // One feathered stroke. The taper and broken sides are in the silhouette,
  // so this also works on the opaque near shader. One mesh per grade.
  const profile=[[-.5,-.22,.065],[-.318,-.443,.412],
    [.097,-.49,.298],[.334,-.232,.481],[.5,.122,.155]];
  for(const slope of [0,1]){
    const F=[],at=([z,a,b],side)=>[side?b:a,-slope*z,z];
    for(let i=1;i<profile.length;i++){
      const p=profile[i-1],q=profile[i];
      quad(F,[at(p,0),at(q,0),at(q,1),at(p,1)],[0,1,slope]);
    }
    lay(slope?'inRescueRubGrade':'inRescueRub',F);
  }
}

export function rescueWear(K,E,f){
  brushes();
  // A separate local sequence leaves all furniture and lighting seeds intact.
  let key=0x4a31b;
  const rand=()=>((key=(Math.imul(1664525,key)+1013904223)>>>0)/4294967296);
  const sample=(a,b)=>a+(b-a)*rand();

  // Conservative plan extents prevent two opaque strokes occupying one
  // patch. The existing floor and paint are at 0 and 5–6 mm respectively.
  const stamps=[];
  function touch(x,z,w,d,a,c,high=0,slope=0){
    const hw=.5*(w*abs(cos(a))+d*abs(sin(a))),hd=.5*(d*abs(cos(a))+w*abs(sin(a)));
    if(stamps.some(o=>abs(x-o.x)<o.hw+hw+.001&&abs(z-o.z)<o.hd+hd+.001))return;
    stamps.push({x,z,hw,hd});
    const seed=rand();
    if(slope){
      // Landing strips follow rescue-hall's two different ramp grades.
      const y=high+.0038-(z-3.662)*slope;
      E.emit('inRescueRubGrade',x,y,z,w,d*slope,d,c,stone,0,seed,62);
    }else{
      K.emit('inRescueRub',x,.0034+high,z,w,1,d,c,x<1.582?stone:resin,a,seed,62);
    }
  }
  // A rubber scrub and its much lighter displaced outer edge. Never put a
  // mark under the wheel contact. Start each curve a tyre radius away.
  function arc(x,z,r,a,span,n,width,base=ash){
    let angle=a;
    for(let i=0;i<n;i++){
      const dt=span/n,k=angle+dt*.5;
      const d=r*abs(dt)*sample(.782,.97),w=width*sample(.5,1);
      touch(x+r*cos(k),z+r*sin(k),w,d,-k,shade(base,sample(.59,.86)));
      angle+=dt;
    }
  }
  function scrub(x,z,a,d,w,base=ash){
    const k=sample(.72,.913);
    touch(x,z,w,d,a,shade(base,k));
    if(d>.2)touch(x+cos(a)*w*.817,z-sin(a)*w*.817,w*.196,d*.736,a,shade(base,k*.92));
  }
  // Caster pockets in rescue-hall and the toe angles in rescue-cradle
  // share the same 1.71 m track. Front wheels straighten into the apron.
  for(const s of [-1,1]){
    const x=-6.63+s*.855;
    const X=x-.087*sin(.3*s),Z=-.57+.946-.087*cos(.3);
    scrub(X+.038*s,Z+.197,s*.236,.121,.046);
    arc(X-.31*s,Z+.483,.335,s>0?.16:PI-.16,s*.837,3,.028);
    for(const [v,bias,theta] of [[1.189,.039,.028],[1.804,.062,.051],[2.209,.082,.086],[2.983,.175,.118],[3.377,.222,.114]]){
      const u=X+bias;
      const d=sample(.187,.366);
      touch(u,v,.045,d,theta,shade(ash,sample(.753,.938)));
      if(v>2)touch(u+.043,v-.02,.011,d*.881,theta,shade(ash,.68));
    }
    arc(x+.272*s,-1.186,.274,s>0?2.193:.948,s*.888,3,.026);
    // Crisp paint remains at the corners, with small chips along the edges.
    for(const q of [-1,1]){
      const u=-6.63+s*1.176,v=-.57+q*1.306;
      touch(u-.026*s,v-.469*q,.018,.092,0,ash,.006);
      touch(u+.024*s,v-.12*q,.021,.037,.04,oxide,.006);
      touch(u-s*.286,v+q*.017,.022,.088,half,shade(ash,.86),.006);
    }
  }
  // Tight little turns by the motor cart, then the broader pivot into the
  // open receiving lane. The path across the paint is discontinuous.
  for(const s of [-1,1]){
    const x=-8.502+s*.397;
    scrub(x+.054*s,.855,.312*s,.182,.036);
    arc(x+.395*s,.862,.365,s>0?PI-.27:.27,-s*1.077,4,.022);
  }
  arc(-3.939,-.406,1.108,-1.84,1.315,8,.031);
  arc(-2.717,-2.632,1.412,.17,.969,8,.04);
  arc(-3.037,-5.174,.772,.091,1.205,9,.036);
  scrub(-3.561,1.297,.063,.595,.046);
  scrub(-1.936,2.96,-.03,.439,.038);
  for(const x of [-4.325,-1.006]){
    for(const middle of [-3.749,-3.117,-2.481,-1.464,-1.039,1.437,2.944,3.507]){
      const z=middle+sample(-.056,.056),h=z< -2.9?.005:.006;
      touch(x-.019,z,.021,.123,.029,shade(ash,.957),h);
      if(z<1)touch(x+.021,z+.019,.016,.079,0,oxide,h);
      if(z>0)touch(x-.008,z-.107,.028,.034,.051,shade(ash,.83),h);
    }
    touch(x,-3.687,.057,.042,0,ash,.005);
    touch(x,-1.341,.059,.085,0,shade(ash,1.021),.006);
  }

  // Residue follows the inlet at the lower edge of each drain. The two
  // faces of the grilles and the actual caster floor are left untouched.
  function edge(x,z,len,a,base,n){
    let cursor=0;
    for(let i=0;i<n&&cursor<len-.022;i++){
      const span=Math.min(len-cursor,len/n*sample(.312,2.27));
      const t=cursor+(span-len)*.5,h=sample(-.007,.009);
      const u=x+t*sin(a)+h*cos(a),v=z+t*cos(a)-h*sin(a);
      touch(u,v,sample(.012,.052),span*sample(.598,.977),a,shade(base,sample(.637,.891)));
      const k=sample(.047,.101);
      if(i%3===0)touch(u+k*cos(a),v-k*sin(a),sample(.011,.027),span*sample(.078,.387),a+sample(-.37,.37),shade(base,sample(.719,.961)));
      cursor+=span+sample(.001,.018);
    }
  }
  for(const x of [-8.512,-2.042]){
    edge(x,-6.316,1.324,-half,ash,7);
    edge(x-.704,-6.862,.957,PI,ash,4);
    edge(x+.704,-6.862,.957,0,ash,4);
  }
  edge(-9.543,-2.917,4.486,0,ash,8);
  edge(-5.674,-7.232,1.815,-half,ash,6);
  edge(1.418,-6.533,1.683,PI,ash,5);
  edge(1.429,-1.773,.864,PI,ash,4);

  // Kit room. Dark edge bloom at the drip shelf, drier heel scuffs at
  // the seat, then a second shorter group along the leading mat edge.
  edge(7.833,-.483,2.812,PI,sealed,8);
  edge(8.362,-7.409,1.791,-half,sealed,6);
  edge(2.51,.469,3.798,0,sealed,9);
  edge(9.54,-3.621,3.348,PI,sealed,7);
  edge(5.326,2.017,2.116,half,sealed,8);
  edge(1.729,-5.866,1.216,0,sealed,4);
  for(const [x,z,a] of [[5.074,1.727,.08],[5.492,1.341,-.087],[5.329,.821,.214],
    [2.749,-3.496,1.368],[2.341,-4.066,1.503],[2.949,1.487,.618],[3.081,-.969,1.025],
    [4.172,-.504,.122],[6.956,-1.529,1.062],[7.361,.591,2.749],[8.593,2.63,half]]){
    scrub(x,z,a,sample(.09,.188),sample(.027,.049),sealed);
  }
  // Short threshold smears terminate on either side of the wall reveal.
  for(const s of [-1,1]){
    const x=s<0?1.239:1.912;
    scrub(x,-3.831,1.31,.228,.026,s<0?ash:sealed);
    scrub(x-.054,-3.246,1.62,.176,.041,s<0?ash:sealed);
  }

  // The cut apron end already meets another deck. Stay on its known
  // concrete faces and keep all traces outside the transverse drain.
  const main=.72*.244/3.6,short=.72*.098/1.446;
  for(const x of [-7.147,-5.502,-3.512,-1.878]){
    for(const z of [4.201,4.783,5.529,6.741]){
      const w=sample(.034,.063),d=sample(.236,.538);
      touch(x,z,w,d,0,shade(ash,sample(.752,.901)),0,main);
      if(z<5)touch(x+.071,z-.013,.014,d*.813,0,shade(ash,.707),0,main);
    }
  }
  for(const x of [-4.325,-1.006,3.816,6.798]){
    for(const z of [4.142,6.867]){
      touch(x-.023,z,.021,.138,0,ash,.007,main);
      if(z>5)touch(x+.02,z+.022,.024,.059,0,shade(ash,.925),.007,main);
    }
  }
  for(const x of [-9.253,-8.941,-8.068]){
    touch(x,4.834,.043,.201,0,shade(ash,.676),0,short);
    touch(x+.027,4.267,.026,.167,0,shade(ash,.823),0,short);
  }
}
