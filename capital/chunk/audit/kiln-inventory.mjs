// One non-timing world inventory. During the B35 picture-only review
// check the source addresses without opening a second browser.
import './passage-dom.mjs';
import {json,save,digest,hold,read,src} from './idle-city-base.mjs';
import {readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const active=readdirSync(src+'/../Plan/collab').filter(x=>/\.(ready|reviewing)$/.test(x));
if(active.length!==1||active[0]!=='B35.reviewing'||!read(src+'/BIOME-LOG.md').split('# B34')[0].includes('No timing in this batch'))hold();
const dir='/tmp/astra-b36/kiln',ref=json('/tmp/astra-b31/kiln/built.json');
const q=process.argv.includes('--new')?json(dir+'/built.json'):ref;
assert.equal(digest(q.pages+'/city.html'),q.hash);
process.env.ROOT=q.root;
const {load}=await import('./load.mjs'),{world:w}=await load('city',8);
const c=Math.cos(-3.0591533752787794),s=Math.sin(-3.0591533752787794);
const signs=Array.from({length:32},()=>[]),near=[],core={},street=[];
for(let i=0;i<w.data.length;i+=12){
 const x=w.data[i],y=w.data[i+1],z=w.data[i+2],m=w.data[i+7],idx=i/12,n=w.data[i+11];
 const u=(x-196.959)*c-(z-6805.432)*s,v=(x-196.959)*s+(z-6805.432)*c;
 if((m&79)===71&&n>=32&&n<64&&w.data[i+4]>=w.data[i+6])signs[Math.floor(n)-32].push(idx);
 if(u>92&&u<119&&Math.abs(v)<13&&y>=12&&y<25&&[7,10].includes(m&15))street.push([idx,u,v,y,m]);
 if(!((u>=20&&u<=50&&v>1&&v<13&&y<16)||[14868,14869,26804,103514].includes(idx)))continue;
 const d=Array.from(w.data.subarray(i,i+12));
 const entry={idx,u,v,y,d};
 if(y<15&&((m&15)===7||d[5]>.35))near.push(entry);
 if([14862,14868,14869,26804,103514,26800,103546].includes(idx)||idx>=105564&&idx<=105579||idx>=106512&&idx<106533){
  entry.contacts=w.solids.filter(z=>z[0]==='box'&&z.slice(1,8).every((n,j)=>Math.abs(n-d[j])<.002)).length;
  core[idx]=entry;
 }
}
save(dir+(q===ref?'/old.json':'/new.json'),{hash:q.hash,core,signs,near,street});
console.log(signs.map((r,i)=>r.length?null:i).filter(x=>x!==null));
for(const {idx,u,v,y,d,contacts} of Object.values(core))if(idx<106512)console.log(idx,[u,v,y,...d.slice(3,8),d[11]].map(x=>+x.toFixed(3)).join(' '),contacts);
