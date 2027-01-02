// The two signs share the same lintel. Inside, a relief of alder branches
// sweeps out from a rising sun. The three finishes batch the complete frieze.
import {lay,MESH} from '../meshes.js';
import {quad,tube} from './under-base.js';
import {wood,brass,metal,china} from './room-kit.js';

const {cos,sin,PI}=Math;
const bronze=[.716,.388,.106],ivory=[.92,.791,.535],enamel=[.042,.185,.141],
  cedar=[.268,.102,.038],bark=[.196,.066,.023],felt=[.029,.052,.046];

function relief(){
  if(MESH.alderSun)return;
  const gold=[],cream=[],jade=[];
  const dial=(r,z,i)=>[r*cos(i*PI/20),r*sin(i*PI/20),z];
  const centre=[0,0,-.079];
  for(let i=0;i<40;i++){
    const a=dial(.573,-.066,i),b=dial(.573,-.066,i+1);
    quad(cream,[a,b,centre,centre],[0,0,-1]);
    quad(gold,[a,b,dial(.637,-.051,i+1),dial(.637,-.051,i)],[0,0,-1]);
    const normal=dial(1,0,i+.5);
    quad(gold,[dial(.637,-.051,i),dial(.637,-.051,i+1),dial(.637,.081,i+1),
      dial(.637,.081,i)],normal);
  }

  // The centre rib stands forward of its two hammered facets. Each edge
  // narrows to the same point, without a second coplanar backing sheet.
  function leaf(F,s,x,y,dx,dy,width,z){
    const d=Math.hypot(dx,dy),tip=[s*(x+dx),y+dy,z],root=[s*x,y,z];
    const p=(t,v,h)=>[s*(x+dx*t-dy*v*width/d),y+dy*t+dx*v*width/d,z-h];
    const rib=[root,p(.39,0,.058),p(.71,0,.041),tip];
    for(const k of [-1,1]){
      const a=p(.39,k,.002),b=p(.71,k*.71,.002);
      quad(F,[root,a,rib[1],rib[1]],[0,0,-1]);
      quad(F,[a,b,rib[2],rib[1]],[0,0,-1]);
      quad(F,[b,tip,rib[2],rib[2]],[0,0,-1]);
    }
    tube(gold,rib,.012,5);
  }
  for(const s of [-1,1]){
    // A broad forged stem follows each tier of foliage. The two inner
    // sprays on the sun are picked out in green vitreous enamel.
    tube(gold,[[s*.444,-.399,.012],[s*.941,-.291,0],[s*1.76,-.128,0],
      [s*2.494,-.057,0],[s*3.446,.073,0]],t=>.041-.027*t,7);
    leaf(cream,s,.701,-.32,.525,1.039,.191,0);
    leaf(cream,s,1.226,-.228,1.029,.948,.243,0);
    leaf(gold,s,2.072,-.101,1.236,.737,.207,.004);
    leaf(gold,s,.953,-.29,.995,-.408,.146,-.006);
    leaf(cream,s,1.836,-.118,1.201,-.527,.188,-.012);
    leaf(cream,s,2.766,-.004,.853,.142,.127,-.025);
    leaf(jade,s,.005,-.344,.402,.431,.112,-.089);
  }
  leaf(jade,1,0,-.093,0,.547,.139,-.092);
  for(const [id,F] of [['Sun',cream],['Twigs',gold],['Bud',jade]])lay('alder'+id,F);
}

export function atriumArt(f,K,V){
  if(!V.alder)return;
  const {b,emit,lit}=K;
  relief();
  // Clear the interior glazing bars at z=3.353. End the frame 70 mm
  // below the steel fanlight transom, leaving the clerestory unobstructed.
  b(0,7.523,3.329,7.834,2.094,.051,felt,metal,0,.621,190);
  for(let i=-25;i<=25;i++){
    b(i*.151,7.572,3.263,.104,1.979,.084,i%3?cedar:bark,wood,0,.527+.013*i,148);
  }
  for(const k of [-1,1]){
    b(k*3.878,7.52,3.243,.079,2.086,.191,bronze,brass,0,.631,190);
    b(0,8.526+k*1.004,3.236,7.697,.077,.224,cedar,wood,0,.781,190);
    lit(0,8.552+k*.957,3.137,7.591,.022,.033,[1,.72,.417],1.54);
  }
  for(const [id,c,m] of [['Sun',ivory,china],['Twigs',bronze,brass],['Bud',enamel,metal]])
    emit('alder'+id,0,8.562,3.151,1,1,1,c,m,0,.607,190);
}
