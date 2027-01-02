// Raised enamel in the trade's own shape. Each row is a single nine-bit mask.
// Four of the same devices turn up in two-colour playbills at the gallery.
import assert from 'node:assert/strict';
import {facade} from './campus-arcade-forms.mjs';
export const marks={
  REED:['011100000','000110000','000110000','000110111','000110010','000110010','000110110','000111110','000011100'],
  KEY: ['011100000','110110000','100010000','110110000','011111111','000010111','000000101','000000000','000000000'],
  BOW: ['000010000','000111000','000010000','000010000','001111100','000101000','001111100','001101100','000111000'],
  MISO:['001001000','010010000','001001000','000000000','111111111','011111110','001111100','000111000','001111100'],
  RICE:['000000000','000111000','001111100','011111110','011111110','111000111','111000111','011000110','000000000'],
  SPIN:['000111000','011111110','011111110','111000111','111010111','111000111','011111110','011111110','000111000'],
  CUE: ['011111110','010000010','010000010','010000110','011111100','000110000','000100000','000000000','001111100'],
  ECHO:['000111000','011111110','110000011','100000001','111000111','111000111','111000111','011000110','000000000'],
  MIX: ['010010010','111010010','111010010','010010111','010010111','010010010','010111010','010111010','010010010'],
  CORD:['000011100','010110110','010100010','110100010','110100010','010100011','011100011','000000010','000000010'],
  TYPE:['000000000','011111110','011111110','000110000','000110000','000110000','000110000','001111000','000000000'],
  SCORE:['000000010','000111110','000111110','000100010','000100010','000101110','011101110','111100000','011000000'],
  INK: ['000010000','000111000','001111100','001111100','011111110','111101111','111001111','011111110','001111100']
};
function motif(word,size,emit){
  for(const [i,r] of marks[word].entries()){
    assert(r.length===9);
    for(const m of r.matchAll(/1+/g)){
      const y=(8-i)*size;
      emit(m.index*size,(m.index+m[0].length)*size,y,y+size);
    }
  }
}
export function signs(K,ten,seven,bays){
  let num=0;
  for(const [i,q] of ten.buildings.entries()){
    const p=q.p,e=facade(i<3?[p[1],p[0],p[3],p[2]]:p);
    const n=[3,2,2,3,3][i],span=e.length/n;
    for(let k=0;k<n;k++,num++){
      const {word,height:H}=bays[num],b=K.station('10 '+word,e);
      const x=span*(k+.11)-.33,low=H+.185,high=low+1.13;
      const tone=['jade','red','blue','brick','blue','red','jade','red','jade','blue','jade','blue','red'][num];
      for(const t of [low+.12,high-.15])b(x-.055,x+.055,-.28,0,t,t+.069,'ink','blade arms');
      b(x-.101,x+.101,-1.35,-.28,low,high,tone,'blade');
      b(x-.105,x+.105,-1.40,-1.35,low,high,'lamp','edge');
      motif(word,.096,(l,r,y,h)=>{
        b(x-.139,x-.101,-1.247+l,-1.247+r,low+.133+y,low+.133+h,'rice','emblem');
        b(x+.101,x+.139,-.383-r,-.383-l,low+.133+y,low+.133+h,'rice','emblem');
      });
    }
  }
  assert(num===13&&new Set(Object.values(marks).map(k=>k.join(''))).size===num);
  const p=seven.buildings[0].p,b=K.station('07 posters',facade([p[1],p[0],p[3],p[2]]));
  for(const [i,word] of ['SCORE','BOW','SPIN','MISO'].entries()){
    const base=3.477+2.38*i;
    motif(word,.152,(l,r,y,h)=>b(base+l,base+r,-.305,-.275,1.104+y,1.104+h,i%2?'rice':'jade',word));
  }
}
