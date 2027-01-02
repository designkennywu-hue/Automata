// Lay out the diagnostic geometry outputs for side-by-side review.
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
const root='/tmp/astra-b16/passages';
const pairs=['dinerCourt','dinerLane','drumLane','drumCourt','dinerCounter','drumGarden'];
const w=740,h=w*9/16,p=20,r=h+56;
let s='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+(2*w+3*p)+'" height="'+Math.ceil(139+r*6)+'"><rect width="100%" height="100%" fill="#f8f7f2"/><g font-family="Helvetica,Arial,sans-serif" fill="#233240">';
const text=(x,y,string,size=20)=>s+='<text x="'+x+'" y="'+y+'" font-size="'+size+'">'+string+'</text>';
text(p,39,'City 8   /   Passage destinations',32);
text(p,74,'Matched static triangles   ·   Same camera and field of view   ·   Diagnostic colours only, no lighting or moving traffic');
for(const [j,dir] of ['before','after'].entries()){
  const x=p+(w+p)*j;
  text(x,115,j?'B16   /   Destinations':'B15   /   Through passages',24);
  for(const [i,key] of pairs.entries()){
    const y=154+i*r,b=readFileSync(root+'/'+dir+'/cpu/city-'+key+'.png');
    text(x,y,key);
    s+='<image x="'+x+'" y="'+(y+10)+'" width="'+w+'" height="'+h+'" xlink:href="data:image/png;base64,'+b.toString('base64')+'"/>';
  }
}
writeFileSync(root+'/sheet.svg',s+'</g></svg>');
execFileSync('rsvg-convert',['-o',root+'/sheet.png',root+'/sheet.svg']);
execFileSync('sips',['-s','format','jpeg','-s','formatOptions','89',root+'/sheet.png','--out',root+'/sheet.jpg']);
