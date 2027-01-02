// Run on a pair of geometry.mjs output folders. Count changes in static
// triangle coverage and diagnostic colour only, never in live lighting.
import {readFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {inflateSync} from 'node:zlib';
import assert from 'node:assert/strict';
function read(path){
 const b=readFileSync(path);
 assert.equal(b.toString('ascii',12,16),'IHDR');
 const w=b.readUInt32BE(16),h=b.readUInt32BE(20);
 assert.equal(b[24],8);assert.equal(b[25],2);
 assert.equal(b.toString('ascii',37,41),'IDAT');
 const pixels=inflateSync(b.subarray(41,41+b.readUInt32BE(33)));
 assert.equal(pixels.length,(w*3+1)*h);
 for(let i=0;i<h;i++)assert.equal(pixels[i*(w*3+1)],0,'geometry.mjs unfiltered rows only');
 return {w,h,pixels};
}
export function compare(a,b){
 const {w,h,pixels:x}=read(a),{w:W,h:H,pixels:y}=read(b);
 assert.equal(w,W);assert.equal(h,H);
 let n=0,peak=0,left=w,right=-1,top=h,bottom=-1;
 for(let v=0;v<h;v++)for(let u=0,j=v*(w*3+1)+1;u<w;u++,j+=3){
   const delta=Math.max(Math.abs(x[j]-y[j]),Math.abs(x[j+1]-y[j+1]),Math.abs(x[j+2]-y[j+2]));
   if(!delta)continue;
   n++;peak=Math.max(peak,delta);
   left=Math.min(left,u);right=Math.max(right,u);top=Math.min(top,v);bottom=Math.max(bottom,v);
 }
 return {w,h,n,peak,bounds:n?[left,top,right,bottom]:null};
}
const [a,b,...files]=process.argv.slice(2);
if(a&&b)for(const file of files.length?files:readdirSync(a).filter(f=>f.endsWith('.png'))){
 console.log(file,JSON.stringify(compare(join(a,file),join(b,file))));
}
