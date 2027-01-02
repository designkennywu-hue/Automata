// Read-only. Run from anywhere with Node 20+. No bake or renderer imports.
import { readFileSync, readdirSync, openSync, readSync, closeSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

const root = fileURLToPath(new URL('../', import.meta.url));
const flags = {};
const args = process.argv.slice(2);
while (args.length) {
  const f = args.shift();
  if (f === '--help') {
    console.log(`node tools/capital-street-audit.mjs [--json] [--case ID_SUFFIX] [--proof DIRECTORY] [--trace FILE]
Default scans exported route geometry and original spot-check records. --json includes full
camera, lens, mood and render state plus nearest plan segments per set (XZ candidates only).
--case filters the shot queue, e.g. --case c14f5f. --proof checks for each selected report
DIRECTORY/<full report id>/{before.png,after.png,reverse.png,travel.mp4}. First two must
match the original dimensions. Only headers and file presence are checked. Review images,
pose and motion manually. --trace checks a saved 1080p flight-districts.json from the
review runner against provisional frame targets. Exits 1 for errors or missed targets.`);
    process.exit(0);
  }
  if (f === '--json') flags.json = true;
  else if (['--case','--trace','--proof'].includes(f) && args.length && !args[0].startsWith('--')) flags[f.slice(2)] = args.shift();
  else throw Error('Invalid argument ' + f + '. See --help.');
}
const json = path => JSON.parse(readFileSync(path, 'utf8'));
const canal = json(join(root, 'capital/src/canal-map.json'));
const world = json(join(root, 'capital/src/world-map.json'));
const errors = [];
const output = { errors, layers: {}, cases: [] };
const lines = new Map();
function scan(layer, records, unpack, stride=2) {
  const info = output.layers[layer] = {records: records.length, zeroSegments:0, collapsed:0};
  const segments = [];
  lines.set(layer,segments);
  if (!records.length) errors.push(layer+' empty');
  for (const [i,row] of records.entries()) {
    const [id,p,kind] = unpack(row,i);
    if (!Array.isArray(p) || p.length % stride || p.length < 2*stride || !p.every(Number.isFinite) || kind == null) {
      errors.push(layer+' invalid record '+i);
      continue;
    }
    const start = segments.length;
    for (let j=stride; j<p.length; j+=stride) {
      const x=p[j-stride], z=p[j-1], dx=p[j]-x, dz=p[j+stride-1]-z;
      const len2=dx*dx+dz*dz;
      if (!len2) { info.zeroSegments++; continue; }
      segments.push({id,kind,x,z,dx,dz,len2,index:j/stride-1});
    }
    if (segments.length === start) { info.collapsed++; errors.push(layer+' collapsed '+id); }
  }
}
for (const k of ['north','suburb','port','south','under']) {
  scan(k,world[k].streets,([w,kind,p],i)=>[i,p,world[k].kinds[kind]]);
}
scan('canal',canal.streets,([w,p,m,b,k,f,o,id])=>[id,p,k]);
scan('canalMain',canal.roads,([w,p],i)=>[i,p,'main']);
scan('canalFast',canal.fast,([n,k,p],i)=>[i,p,k]);
scan('canalRamps',canal.ramps,([k,p],i)=>[i,p,k]);
scan('worldMain',world.mains,([w,p],i)=>[i,p,'main']);
scan('worldDeck',world.decks,([k,w,p],i)=>[i,p,k],3);
scan('caveMain',world.cave.roads,([w,p],i)=>[i,p,'main']);
output.layers.canal.market = canal.streets.filter(r=>r[2]).length;
output.layers.canal.blind = canal.streets.filter(r=>r[3]).length;
function nearest([x,y,z]) {
  const hits=[];
  for (const [layer,segments] of lines) {
    let best=Infinity, candidate;
    for(const s of segments) {
      const t=Math.max(0,Math.min(1,((x-s.x)*s.dx+(z-s.z)*s.dz)/s.len2));
      const X=s.x+t*s.dx,Z=s.z+t*s.dz,d2=(x-X)**2+(z-Z)**2;
      if(d2<best) {
        best=d2;
        candidate={layer,record:s.id,kind:s.kind,segment:s.index,x:+X.toFixed(1),z:+Z.toFixed(1),distanceXZ:+Math.sqrt(best).toFixed(1)};
      }
    }
    if(candidate) hits.push(candidate);
  }
  return hits.sort((a,b)=>a.distanceXZ-b.distanceXZ);
}
function checkPng(path,width,height) {
  let fd;
  try {
    fd=openSync(path,'r');
    const header=Buffer.alloc(24);
    if(readSync(fd,header,0,24,0)!==24 || header.toString('hex',0,8)!=='89504e470d0a1a0a' || header.toString('ascii',12,16)!=='IHDR')
      errors.push('Invalid PNG header '+path);
    else if(width && (header.readUInt32BE(16)!==width || header.readUInt32BE(20)!==height))
      errors.push('Expected '+width+'x'+height+' at '+path);
  } catch(e) { errors.push(e.message); }
  finally { if(fd!==undefined) closeSync(fd); }
}
const source = join(root,'Environmental Bug Fix');
const reports = new Map();
const inventory=output.inventory={files:0, identicalCopies:0, saveTests:0, actionable:0};
for (const name of readdirSync(source).filter(n=>/^ENV-.*\.json$/.test(n)).sort()) {
  inventory.files++;
  const data=json(join(source,name));
  const {id,screenshot,camera,lens,width,height,description}=data;
  if (!/^ENV-[\w.-]+$/.test(id) || screenshot!==id+'.png') { errors.push('Check report identity '+name); continue; }
  if (reports.has(id)) {
    if (isDeepStrictEqual(reports.get(id),data)) inventory.identicalCopies++;
    else errors.push('Conflicting copies '+id);
    continue;
  }
  reports.set(id,data);
  checkPng(join(source,screenshot),width,height);
  const vec=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite);
  if (!vec(lens?.focus)||!vec(lens?.eye)||!vec(lens?.fwd)||!['x','y','z','dist','yaw','pitch','fov'].every(k=>Number.isFinite(camera?.[k]))||
    ![width,height].every(n=>Number.isInteger(n)&&n>0)) { errors.push('Incomplete shot '+id); continue; }
  if (/^saving test$/i.test(description.trim())) {inventory.saveTests++; continue;}
  inventory.actionable++;
  if(flags.case && !id.endsWith(flags.case)) continue;
  const dir=flags.proof && join(resolve(flags.proof),id);
  if(dir) {
    for(const f of ['before','after']) checkPng(join(dir,f+'.png'),width,height);
    checkPng(join(dir,'reverse.png'));
    const movie=join(dir,'travel.mp4');
    if(!statSync(movie,{throwIfNoEntry:false})?.size) errors.push('Missing motion evidence '+movie);
  }
  output.cases.push({ ...data, candidatesXZ: nearest(lens.focus) });
}
if (!output.cases.length) errors.push('No matching reports');
if (flags.trace) {
  const trace=json(resolve(flags.trace));
  if (trace.w!==1920||trace.h!==1080||trace.visibility!=='visible') errors.push('Expected a visible 1920x1080 capture');
  output.trace = [];
  for (const name of ['station','apartments','depot','rim','neon','gate']) {
    const rows=trace.series.filter(r=>r.name===name);
    const row=rows[0];
    if(rows.length!==1||row.n!==180||![row.fps,row.p95,row.p99].every(v=>Number.isFinite(v)&&v>0)) {
      errors.push(name+' invalid or missing trace');
      continue;
    }
    output.trace.push(row);
    if(row.fps<60||row.p95>16.7||row.p99>33.3) errors.push(name+' misses 60 fps / 16.7 ms p95 / 33.3 ms p99');
  }
}
if(flags.json) console.log(JSON.stringify(output,null,2));
else {
  console.table(output.layers);
  console.log('Spot checks',inventory);
  console.log('Nearest route to lens focus in XZ only. Confirm deck and actual subject manually.');
  for(const r of output.cases) {
    const h=r.candidatesXZ[0];
    console.log(r.id.slice(-8),h?.layer,h?.record,h?.distanceXZ,'m',r.description);
  }
  if(output.trace) console.table(output.trace.map(({name,fps,p95,p99,gpuP95})=>({name,fps,p95,p99,gpuP95})));
  console.log(errors.length+' errors. Visual and motion review still required.');
  for(const e of errors.slice(0,20)) console.error(e);
}
if(errors.length) process.exitCode=1;
