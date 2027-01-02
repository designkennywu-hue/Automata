// Eight 200 m climbs, level turns, and the two pairs of flat approach slabs.
// In plan each lead narrows independently of its 21 m wide flight.
import assert from 'node:assert/strict';
const {abs,hypot,min,max}=Math;
export function ramps(plan,site,face){
  const {halfPath:p,tangents,turns,deckWidth,kerbs,leadWidth,gradePct}=plan.ramp;
  const mid=deckWidth/2,rail=mid-kerbs;
  const index=(x,z)=>p.findIndex(([a,b])=>a===x&&b===z);
  const s=index(96,-625.6),e=index(96,-550.6),stop=index(59,-538.1);
  assert(s>0&&e>s&&stop>e);
  // Make a swept section, using exact radial normals at circular turns and
  // exact tangents at joints. Faces have outward unit normals on both banks.
  function sweep(g,name,path,L,R,top,base,tone,side){
    const rows=path.map(([x,z,h],i)=>{
      const [a,b]=path[max(i-1,0)],[c,d]=path[min(i+1,path.length-1)];
      let dx=c-a,dz=d-b;
      const t=turns.find(({centre:[u,v],side:k})=>(x-u)*k>=0&&abs(z-v)<=12.5);
      if(t)[dx,dz]=[-t.side*(z-t.centre[1]),t.side*(x-t.centre[0])];
      if(x<=71.5&&z<=-625.6&&z>=-638.1)[dx,dz]=[z+638.1,71.5-x];
      if(x<=71.5&&z>=-550.6&&z<=-538.1)[dx,dz]=[z+538.1,71.5-x];
      const l=hypot(dx,dz),pt=(q,y)=>[side*(x-q*dz/l),y,z+q*dx/l];
      return [pt(L,base(h)),pt(L,top(h)),pt(R,top(h)),pt(R,base(h))];
    });
    const faces=[],push=pts=>faces.push(face(side>0?pts:pts.slice().reverse()));
    for(let i=1;i<rows.length;i++){
      const a=rows[i-1],b=rows[i];
      for(let j=0;j<4;j++){
        // Cut two low street bays below flight 1 and six deep slots
        // below flight 2. Integral metre endpoints line up with the sweep.
        // The existing road surface and kerbs retain every original point.
        const x=side*a[2][0],slot=(x-105)%21;
        if(side===1&&name==='Run'&&j===2&&abs(a[2][2]+611.1)<.001&&
            x>105&&x<=224&&slot>=1&&slot<=14){
          const at=(pt,y,d=0)=>[pt[0],y,pt[2]+d],q=6.2,d=7;
          // From left to right along this flight, x decreases.
          push([a[2],at(a[2],q),at(b[2],q),b[2]]);
          push([at(a[2],q,d),at(a[2],.02,d),at(b[2],.02,d),at(b[2],q,d)]);
          push([at(a[2],q),at(a[2],q,d),at(b[2],q,d),at(b[2],q)]);
          if(slot===14)push([at(a[2],q),a[3],at(a[2],.02,d),at(a[2],q,d)]);
          if(slot===1)push([at(b[2],q,d),at(b[2],.02,d),b[3],at(b[2],q)]);
        }else if(side===1&&name==='Run'&&j===0&&abs(a[0][2]+636.1)<.001&&
                 ((x>=161&&x<173)||(x>=181&&x<193))){
          const at=(pt,y,d=0)=>[pt[0],y,pt[2]+d],q=4.5,d=6;
          push([at(a[0],q),a[1],b[1],at(b[0],q)]);
          push([at(a[0],.02,d),at(a[0],q,d),at(b[0],q,d),at(b[0],.02,d)]);
          push([at(a[0],q,d),at(a[0],q),at(b[0],q),at(b[0],q,d)]);
          if(x===161||x===181)push([a[0],at(a[0],q),at(a[0],q,d),at(a[0],.02,d)]);
          if(x===172||x===192)push([at(b[0],.02,d),at(b[0],q,d),at(b[0],q),b[0]]);
        }else push([a[j],a[(j+1)%4],b[(j+1)%4],b[j]]);
      }
    }
    push(rows[0].slice().reverse());push(rows.at(-1));
    assert(faces.every(f=>f.N.flat().every(Number.isFinite)));
    g.meshes.push({name:'sx'+name+(side<0?'W':'E'),mat:tone,faces,origin:[side*178,0,-572]});
  }
  site('rampWorks',box=>{
    // Seven bearing buttresses stand at actual jambs. The 2.7 m clear
    // passage between ramp decks reaches all six servicing slots.
    for(let i=0;i<7;i++){
      const a=105+21*i;
      const h=30-2*i;
      box(a-4,a-1,-612.4,-611.1,.10,h,i%2?'plinth':'stone');
      box(a-4,a-1,-613,-612.4,7.2,h-2,i%3?'blue':'rust');
      if(i===6)break;
      box(a-1,a+17,-612.95,-611.1,6.2,7.2,i%2?'arch':'mark');
      box(a+1,a+13,-606.8,-604.1,.10,1.32,'blue');
      box(a+2,a+6,-606.5,-604.4,1.32,3.6,'rust');
      if(i%2===0)box(a+8,a+12,-606.5,-604.4,1.32,2.6,'arch');
      box(a+2,a+12,-612.8,-611.1,11.2,14.7,i%2?'blue':'rust');
      box(a+2,a+12,-612.8,-611.1,14.7,15.7,'arch');
    }
    // The first anchored boom reaches over the low end of flight 1.
    // Keep its short hook out of the supply truck lane.
    box(101,104,-634,-613,11.4,13.3,'rust');
    box(101,104,-620,-613,9.45,11.4,'shade');
    box(101,104,-634,-630,8.25,11.4,'mark');
    box(101.6,103.4,-633,-631,6.6,8.25,'shade');
    for(const a of [161,181]){
      box(a,a+12,-638.5,-636.1,4.5,5.35,'mark');
      box(a+.7,a+11.3,-632.1,-630.1,.10,1.1,'blue');
      box(a+1,a+5,-632,-630.3,1.1,2.7,'rust');
    }
    // A narrow buttress line along the first rise leaves the existing
    // toe road free. The buttress caps step up with the retained grade.
    for(let i=0;i<8;i++){
      const x=134+20*i,h=2.4+i*1.9;
      box(x,x+3,-639,-636.1,.1,h-1,'shade');
      box(x,x+3,-639,-636.1,h-1,h,'rust');
    }
  });
  for(const side of [-1,1])site('climbs'+(side<0?'West':'East'),(box,beam,g)=>{
    // Straight flight stretches, a level half circle on each return and
    // solid concrete supporting walls below. The upper toe meets the
    // existing landing slab at v -538 and stays clear of the stair.
    for(const [i,t] of tangents.entries()){
      const q=p.slice(index(t.x0,t.v),index(t.x1,t.v)+1);
      assert.equal(q.length,201);
      assert(Math.abs(Math.max(...q.slice(1).map((p,j)=>p[2]-q[j][2]))*100-gradePct)<.0002);
    }
    const bank=p.slice(s,e+1),low=p.slice(0,s+1),high=[...p.slice(e,stop+1),[59,-538,70.12]];
    for(const [id,path,w] of [['Run',bank,mid],['Low',low,leadWidth/2],['High',high,leadWidth/2]]){
      sweep(g,id,path,-w,w,y=>y,()=>.02,'bank',side);
      if(id!=='Run')continue;
      for(const k of [-1,1])sweep(g,id+(k<0?'Inner':'Outer'),path,k<0?-w:rail,k<0?-rail:w,y=>y+1.28,y=>y,k<0?'rust':'plinth',side);
    }
    // Short shoulders close the 5.5 m returns where the leads narrow.
    // Separate the terminal lane from the old irregular plates. Do
    // not place a former paver beneath a second road surface.
    box(...(side>0?[54,64]:[-64,-54]),-538,-513,70,70.12,'bank');
    const A=side>0?[96,97.2]:[-97.2,-96];
    for(const [z,h] of [[-625.6,.14],[-550.6,70.12]]){
      for(const [a,b] of [[-rail,-leadWidth/2],[leadWidth/2,rail]])box(...A,z+a,z+b,h,h+1.28,'plinth');
    }
  });
}
