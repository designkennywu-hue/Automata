// Project-root independent. Only --build writes the named fieldbook, never world data.
import {readFileSync as read, writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const path=f=>fileURLToPath(new URL('../'+f,import.meta.url));
const text=f=>read(path(f),'utf8'),json=f=>JSON.parse(text(f));
const prompt=text('Plan/Capital-POV-Production.md');
const atlas=text('Plan/CAPITAL-POV-Atlas.html');
const kits=text('Plan/Capital-kits.txt').trim().split(/\r?\n/);
const txt=s=>s.replaceAll('&amp;','&').replaceAll('&#39;',"'").replaceAll('&quot;','"');
const cards=[];
let group;
for(const [,label,raw] of atlas.split('<h2 id=plates>')[0].matchAll(/<h2 id="g\d+">(.*?)<\/h2>|<article>(.*?)<\/article>/gs)){
 if(label){group=label;continue}
 const get=r=>txt(raw.match(r)[1]);
 const title=get(/<h3>(.*?)<\/h3>/);
 const [prefix,finish,detail]=kits[cards.length].split('|');
 assert(title===prefix&&detail&&finish,'Kit mismatch at '+title);
 const id='B'+String(cards.length+1).padStart(2,'0');
 const anchor=get(/<small>(.*?)<\/small>/).replace(/\d+ blocks · \d+ baked lots · /,'');
 const refs=Array.from(raw.matchAll(/data-ref="(\d+)"/g),m=>m[1]);
 const shot=get(/<b>Player view<\/b> (.*?)<\/p>/), plan=get(/<p>(.*?)<\/p>/);
 const ticket=[id+' / '+group+' / '+title,'Scout only · '+anchor,'Reference plates '+refs.join(', ')+' in capital/skeleton/refs','POV — '+shot,'Block — '+plan,'Material — '+finish,'Placement — '+detail,'Survey an actual approach and reverse before editing. Preserve the existing source if it contradicts a guessed location.'].join('\n');
 cards.push({id,title,group,anchor,shot,plan,finish,detail,refs,ticket});
}
assert.equal(cards.length,91);assert.equal(kits.length,cards.length);
const arg=process.argv[2];
if(arg==='--brief'){
 const c=cards.find(x=>x.id===process.argv[3]);assert(c,'Choose B01–B91');
 console.log(prompt+'\n## Assigned ticket\n'+c.ticket);process.exit(0);
}
const south=json('capital/skeleton/versions/south-streets.json'),world=json('capital/src/world-map.json');
const counts=a=>a.reduce((m,k)=>(m[k]=(m[k]||0)+1,m),{});
const source=counts(south.lots.map(l=>50+l[2])),baked=counts(world.south.lots.filter((_,i)=>i%9===7));
const mismatches=Object.keys({...source,...baked}).reduce((n,k)=>n+Math.abs((source[k]||0)-(baked[k]||0)),0)/2;
if(arg==='--south'){
 console.log({source,baked,mismatches,scope:'Half L1 distance of district counts. Check parcel identity and fitting separately.'});process.exitCode=mismatches?1:0;process.exit(process.exitCode);
}else if(arg!=='--build'){
 console.log('Use --build to refresh Plan/Capital-Fieldbook.html, --brief B61 for a single assignment, --south for district count drift (nonzero on mismatch).');process.exit(0);
}
const audit=name=>JSON.parse(execFileSync(process.execPath,[path('tools/capital-'+name+'-audit.mjs'),'--json'],{maxBuffer:20e6}));
const buildings=audit('building'),streets=audit('street');
const refs=JSON.parse(atlas.split('const refs=')[1].split('\n')[0]);
for(const c of cards)assert(c.refs.length&&c.refs.every(k=>refs[k]));
const image=f=>'data:image/jpeg;base64,'+read(path(f)).toString('base64');
for(const [k,f] of Object.entries({R051:'21c7705f2020bb310fe4854e87bbcd06',R057:'8dac4161512edf1a60a106aacd6ee11f',R060:'d523a7dd167b4b15df0b32b444c5b468'}))refs[k]=image('Scenes/'+f+'.jpg');
for(const n of [1,13,25])refs['proof'+n]=image('Plan/Astra-review/verified-matches/proof-'+n+'.jpg');
const data={cards,buildings,streets,source,baked,mismatches,prompt,poses:json('capital/cameras.json').sets.match1,trace:json('Plan/Astra-review/rangetest-signoff/flight-districts.json').series,refs};
const output=text('tools/capital-fieldbook.template.html').replace('/*DATA*/',()=>JSON.stringify(data).replaceAll('<','\\u003c'));
new Function(output.split('<script>')[1].split('</script>')[0]);
writeFileSync(path('Plan/Capital-Fieldbook.html'),output);
console.log(cards.length,'briefs',buildings.districts.length,'groups',streets.cases.length,'cases',output.length,'characters');
