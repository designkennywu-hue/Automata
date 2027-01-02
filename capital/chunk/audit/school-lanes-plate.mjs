// Project the surveyed street centrelines onto the unaltered B22 live frame.
// Always run before staging the private page. clip to the visible portion.
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {ready,views} from './school-court-base.mjs';
import assert from 'node:assert/strict';
ready();
const {roads,lots}=JSON.parse(readFileSync('research/school-steps.json'));
const file=process.argv[2]||'chunk/shots/city/timeSteps22/schoolair.jpg';
const data=readFileSync(file).toString('base64');
const c=views.schoolair;
const a=c.yaw*Math.PI/180,p=c.pitch*Math.PI/180,s=Math.sin(a),t=Math.cos(a);
const k=540/Math.tan(c.fov*Math.PI/360);
const project=([x,z],y=10.2)=>{
 x-=c.x;z-=c.z;y-=c.y;
 const f=-s*x-t*z,d=c.dist+Math.cos(p)*f-Math.sin(p)*y;
 assert(d>0);
 return [(960+k*(t*x-s*z)/d).toFixed(1),(540-k*(Math.sin(p)*f+Math.cos(p)*y)/d).toFixed(1)];
};
const lines=['<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1920" height="1080" font-family="Helvetica Neue, Arial, sans-serif">',
 '<image width="1920" height="1080" xlink:href="data:image/jpeg;base64,'+data+'"/>'];
for(const [i,letter,colour,title] of [[0,'A','#72f9df','Collector'],[2,'B','#ffd262','Market lane']]){
 const {a,b}=roads[i],end=project(b);
 const line=project(a)+' '+end;
 console.log(title,line);
 for(const [color,width] of [['#12262a',10],[colour,5]]){
  lines.push('<polyline points="'+line+'" fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-linecap="round"/>');
 }
 for(const [x,y] of [project(a),end])lines.push('<circle cx="'+x+'" cy="'+y+'" r="8" fill="'+colour+'" stroke="#12262a" stroke-width="4"/>');
 const [x,y]=i===0?[483,446]:[456,777];
 lines.push('<rect x="'+x+'" y="'+y+'" width="'+(i===0?190:230)+'" height="47" fill="#10262d" rx="6"/>',
  '<text x="'+(x+15)+'" y="'+(y+32)+'" font-weight="bold" font-size="27" fill="'+colour+'">'+letter+'   '+title+'</text>');
}
for(const {extension:[x,z,,,,,top]} of lots){
 const [X,Y]=project([x,z],top);
 if(X>6)lines.push('<circle cx="'+X+'" cy="'+Y+'" r="4" fill="#fff" stroke="#193440" stroke-width="2"/>');
}
lines.push('<rect x="0" y="990" width="958" height="90" fill="#10262d"/>',
 '<text x="28" y="1027" font-size="27" font-weight="bold" fill="white">School streets     /     '+(process.argv[2]?'B23':'B22')+'     /     City 8</text>',
 '<text x="28" y="1060" font-size="23" fill="#c0d9da">Lines follow the road even behind roofs. White points mark raised plots.</text></svg>');
const png=execFileSync('rsvg-convert',[],{input:lines.join(''),maxBuffer:12<<20});
assert.equal(png.subarray(1,4).toString(),'PNG');
writeFileSync(process.argv[3]||'research/school-lanes.png',png);
