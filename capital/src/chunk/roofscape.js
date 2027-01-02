import {frontage} from './frontage.js';

const slate=[[.055,.075,.103],[.12,.15,.17],[.085,.115,.12],[.19,.14,.11],[.27,.105,.063]];
const sheet=[[.07,.24,.215],[.14,.29,.32],[.43,.135,.087],[.38,.39,.35],[.17,.23,.28]];
const concrete=[[.28,.27,.24],[.43,.39,.31],[.17,.19,.19],[.32,.34,.32]];
const glass=[.037,.075,.115];

// Each roof owns its random stream. Broad neighborhood bands break up the
// core too, without moving its shops or changing their floor plans.
export function roofscape(f,y,L,D,n){
  const {roll,pick,district}=frontage(f);
  const zone=f.district || (district<-.52?'market':district>.48?'garden':'avenue');
  const odds={garden:.85,campus:.69,market:.24,avenue:.34}[zone];
  const r=roll(),side=roll()<.5?-1:1;
  const put=(mesh,x,b,z,w,h,d,mat,col,turn=0)=>
    f(mesh,x,y+b,z,w,h,d,mat,col,{seed:roll(),turn,near:Math.max(w,d)>4?2100:650});
  const box=(x,b,z,w,h,d,col)=>put('box',x,b,z,w,h,d,'plain',col);
  const stone=pick(concrete);
  if(n<=5&&r<odds){
    const swap=D>L*1.35&&roll()<.75;
    const span=swap?L:D, run=swap?D:L;
    const bays=span>10&&roll()<.54?2:1;
    box(0,0,0,L,.24,D,stone);
    const color=pick(slate);
    for(let i=0;i<bays;i++){
      const width=span/bays,off=(i-(bays-1)/2)*width;
      put(roll()<.23?'frust':'gable',swap?off:0,.24,swap?0:off,run,
        Math.min(3.7,width*(.21+.16*roll())),width,'tile',color,swap?Math.PI/2:0);
    }
    return true;
  }
  if(n<=7&&r<(zone==='market'?.89:.64)){
    // Corrugated extensions occupy only the back of a working roof.
    box(0,0,0,L,.36,D,stone);
    const w=L*(.6+.33*roll()),d=D*(.42+.35*roll()),x=side*(L-w)*.43,z=(D-d)*.43;
    const h=1.9+roll()*1.3;
    put('box',x,.36,z,w-.24,h,d-.24,'ribs',stone);
    put('gable',x,.36+h,z,w,Math.min(1.28,d*.16),d,'tile',pick(sheet));
    const size=Math.min(1.25,(D-d)*.75);
    put('cyl',-side*L*.27,.36,-D/2+size*.6,size,1.58,size,'plain',[.45,.46,.44]);
    return true;
  }
  if(r>.81)return false;
  box(0,0,0,L,.52,D,stone);
  const w=L*(.28+.35*roll()),d=D*.44,x=side*(L-w)*.43,h=n>7?3.6:2.65;
  put('box',x,.52,D*.22,w,h,d,'ribbon',stone);
  box(x,.52+h,D*.22,w+.14,.18,d+.16,pick(concrete));
  if(n>7&&L>10){
    put('box',-side*L*.29,.52,-D*.19,L*.35,1.5,D*.41,'ribs',pick(concrete));
    for(let i=-1;i<=1;i++)put('cyl',-side*L*.29,2.02,D*(-.19+i*.13),1,.14,Math.min(1,D*.12),'plain',glass);
  }else{
    const m=Math.min(6,Math.floor(L/1.45));
    for(let i=0;i<m;i++)box(((i+.5)/m-.5)*L*.82,.52,-D*.255,L*.77/m,.17,Math.min(3,D*.34),glass);
  }
  return true;
}
