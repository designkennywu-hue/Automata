// T-054. Two paired submissions from the same frame in each private
// trial, plus the unmodified control run. No timing claims.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
const results=[];
for(const biome of ['City','Wall']){
 const city=biome==='City';
 const path=mode=>city?'chunk/shots/city/idleCity21-'+mode+'/idle-city.json':
   '/tmp/astra-b20/idle/'+mode+'/live/idle-fleet.json';
 const read=mode=>JSON.parse(readFileSync(path(mode)));
 const control=read('control'),t=read('trial');
 assert(!control.trial&&control.pass&&t.trial&&t.pass);
 assert.equal(t.stop.allRetired,12);
 assert.deepEqual(t.stop.errors,[]);
 assert.equal(t.stop.groups.filter(g=>!g.eligible&&g.reason==='upload'&&g.writes>0).length,12);
 assert.equal(t.start.kinds.length,12);
 assert.deepEqual(t.start.kinds,control.start.kinds);
 assert.deepEqual(t.impact.damage.gone,[1,3]);
 assert.equal(t.impact.damage.scraps.length,2);
 for(const kind of t.start.kinds){
   const vehicle=t.vehicles[kind];
   assert(vehicle.accepted.eye&&vehicle.accepted.near&&control.vehicles[kind]);
   assert(vehicle.cached.body.eye.triangles&&vehicle.cached.body.near.triangles&&vehicle.cached.body.motion.triangles);
 }
 for(const [phase,table] of Object.entries(city?t.shots:{scout:t.shots})){
   const rows=phase==='parked'?680:phase==='scout'?641:0;
   const tris=phase==='parked'?871299:phase==='scout'?859631:0;
   for(const [name,s] of Object.entries(table)){
     const {without:a,with:b,saved}=s.cached;
     for(const pass of ['motion','eye','near','far','bounce','hud']){
       const factor=pass==='hud'?2:(['far','bounce'].includes(pass)||pass==='motion'&&phase==='parked')?0:1;
       assert.deepEqual(saved[pass],{calls:rows*factor,triangles:tris*factor});
       for(const key of ['calls','triangles'])assert.equal(a[pass][key]-b[pass][key],saved[pass][key]);
     }
     assert.deepEqual(s.fresh.saved.hud,{calls:rows*4,triangles:tris*4});
     results.push([biome,name,phase,a.hud.calls,b.hud.calls,a.hud.triangles,b.hud.triangles,saved.hud.calls,saved.hud.triangles]);
   }
 }
}
assert.equal(results.length,8);
const text=[
 '# City and Garrison Wall · first use of each vehicle · T-054','',
 'The prototype skips a vehicle until its first upload. It never hides a vehicle again after that. In the two City views the measured saving falls to zero once the player has used all twelve. With Scout in use, both City views fall below the initial 1,500 call and 3 million triangle targets. Both Wall views remain over budget.','',
 'Each line compares two submissions at the same pose and game time with the distant shadow and bounce passes cached. The HUD counts the eye and near shadow passes. Motion draws are checked separately.','',
 '| Biome | View | Phase | Calls off | Calls on | Triangles off | Triangles on | Fewer calls | Fewer triangles |',
 '|---|---|---|---:|---:|---:|---:|---:|---:|',
 ...results.map(row=>'| '+row.map(x=>x.toLocaleString('en-US')).join(' | ')+' |'),'',
 'The active Scout leaves 641 unused rows. That saves 641 calls and 859,631 triangles per eye, near shadow or motion pass. A full shadow and bounce refresh adds a further two passes to the HUD saving. The trial also checks active body submissions, two detached Scout parts, repair, twelve launches per world and permanent retirement from the filter.','',
 'These are live counter differences. Timing, full route checks and permission for a shared change are separate decisions. The frozen City page is the accepted passage block control. Its lighting predates the recent counter and school work.','',
 'Recompute from the four captures with `node chunk/audit/idle-both-proof.mjs` from capital. The [City](idle-city.md) and [Wall](idle-fleet.md) studies give the acquisition commands.',''
].join('\n');
if(process.argv.includes('--save'))writeFileSync('research/idle-both.md',text);
console.log(text);
