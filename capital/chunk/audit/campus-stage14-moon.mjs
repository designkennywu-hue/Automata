// The full proscenium faces the square. The axial view from SOUND ends
// at the small listening shell. They share a slatted moon and warm lamps.
import {facade} from './campus-arcade-forms.mjs';
import {title} from './campus-arcade-fronts.mjs';
import {old} from './campus-join-model.mjs';
import {segment} from './campus-west-mesh.mjs';

export function venue(K,seven){
  const p=seven.buildings[4].p,f=facade([p[0],p[3],p[2],p[1]]);
  const b=K.station('07 marquee',f),m=f.length/2;
  for(const t of K.blocks){
    if(t.tag==='07 house crest')t.h=8.805;
    if(t.tag==='07 house cap'){t.y=8.805;t.h=9.005;}
    if(t.tag==='07 house crest wing')t.h+=.304;
  }
  title(b,'LUNA',m,.316,7.348,.228,true,'lamp');
  b(m-3.16,m+3.16,.24,.316,7.11,7.17,'bronze','sill');
  // Pair the stage disc with a smaller cut-metal moon and a warm lintel
  // over the near shell, leaving the rostrum and step accessible.
  const t=segment(...old.paths.pass10),end=t.d+5.56;
  const box=K.station('10 reprise',{at:(x,z)=>t.at(end+z,x)});
  for(let i=-7;i<=7;i++){
    const x=Math.sqrt(.956**2-(.13*i)**2),y=1.276+.13*i;
    box(-x,x,-.373,-.28,y-.058,y+.058,'lamp','disc');
  }
  for(let i=0;i<3;i++){
    const z=-.68-i*.40,w=2.22+1.32*i,h=2.37+.84*i;
    box(-w+.081,w-.081,z-.063,z,h+.276,h+.491,i===1?'bronze':'lamp','lintel trim');
    for(const a of [-w+.45,w-.67])box(a,a+.22,z-.087,z,.55,h-.066,i?'lamp':'bronze','reveal');
  }
  for(const [x,z,h,s] of [[0,-.48,2.37,1.35],[-2.76,-1.28,4.05,1.03],[2.76,-1.28,4.05,1.03]]){
    box(x-s/2,x+s/2,z-.132,z+.132,h-.091,h,'lamp','downlight');
    box.lamp(x,z,h-.13,7.3,x===0?7.76:16.6,x>0);
  }
  // The last open cross gate is the nearer end of the shell's light.
  const gate=t.d-5.78-end;
  box(-3.16,3.16,gate-.067,gate,4.166,4.329,'lamp','crown');
  for(const x of [-2.67,2.67]){
    box(x-.411,x+.411,gate+.148,gate+.536,4.025,4.1,'lamp','gate bar');
    box.lamp(x,gate+.361,3.981,8.1,16.96,x<0);
  }
}
