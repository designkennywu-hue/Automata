// T-048 City 8. A camera-only private copy of the original, unfitted City.
import {readFileSync,writeFileSync,cpSync,mkdirSync,existsSync,symlinkSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
export const capital=fileURLToPath(new URL('../../',import.meta.url)),dir='/tmp/astra-b17/linen',site=dir+'/capital',source='/tmp/astra-b14/home';
export const read=p=>readFileSync(p,'utf8'),json=p=>JSON.parse(read(p)),write=(file,x)=>writeFileSync(file,JSON.stringify(x,null,2)+'\n');
export const keys=['lnSeat','tlSeat','lnStand','tlStand','lnOut','tlOut'];
export function cameras(w){
  const f=w.interiors.find(q=>q.property.id===w.linenCourt),t=w.interiors.find(o=>o.property.id===w.threadLane?.shop);
  const flat=f?.property.units.find(q=>q.level===5&&q.side==='A');
  if(!flat||!t||!w.shotsExtra?.['deskB-seat-day'])return;
  function eye(home,h,x,z,y,yaw,pitch=5,fov=53){
    const [X,Z]=home.at(x,z);
    return {x:X,z:Z,y:home.y+h+y,dist:0,yaw:yaw+home.a*180/Math.PI,pitch,fov,indoor:true};
  }
  const shots=w.shotsExtra;
  for(const mood of ['day','night']){
    const k=mood==='day'?'Day':'Night';
    for(const [key,shot] of Object.entries({
      lnSeat:eye(f,flat.rise,-4.155,-2.34,1.34,-161),
      lnStand:eye(f,flat.rise,-3.532,.16,1.65,-157),
      lnOut:eye(f,flat.rise,-3.334,1.335,1.65,-155,10,64),
      tlSeat:shots['deskB-seat-'+mood],
      tlStand:shots['deskB-stand-'+mood],
      tlOut:eye(t,t.upperFloor,-5.368,1.584,1.65,-180,10,64)
    }))shots[key+k]={...shot,mood};
  }
}
const src='/capital/src/chunk/interiors.js',anchor="  if(name==='city')threadWorkroom(world);";
function prepare(){
  mkdirSync(dir,{recursive:true});
  for(const k of ['capital/src','capital/chunk','capital/package.json','drone/src','drone/package.json'])
    cpSync(source+'/'+k,dir+'/'+k,{recursive:true});
  for(const f of ['ui.js','ui.css'])cpSync(capital+'chunk/'+f,site+'/chunk/'+f);
  for(const sub of [dir,site,dir+'/drone'])if(!existsSync(sub+'/node_modules'))symlinkSync(capital+'node_modules',sub+'/node_modules','dir');
  const before=read(source+src);
  assert.equal(before.split(anchor).length,2);
  writeFileSync(dir+src,before.replace(anchor,anchor+"\n  if(name==='city')("+String(cameras)+")(world);"));
}
export function verify(){
  assert.equal(read(dir+src).replace("\n  if(name==='city')("+String(cameras)+")(world);",""),read(source+src));
  for(const key of ['walkup','walkup-flats','walkup-front','thread-workroom','bencao-flat','laundry'])
    assert.equal(read(site+'/src/chunk/'+key+'.js'),read(source+'/capital/src/chunk/'+key+'.js'));
  for(const key of ['prowl','solid','skin'])assert.equal(read(dir+'/drone/src/'+key+'.js'),read(source+'/drone/src/'+key+'.js'));
}
if(pathToFileURL(process.argv[1]??'').href===import.meta.url){
  const arg=process.argv[2];
  if(arg==='prepare'||!arg)prepare();
  verify();
  const run=(cwd,cmd)=>execFileSync(process.execPath,cmd,{cwd,stdio:'inherit',env:{...process.env,ROOT:site,TMPDIR:dir}});
  if(arg==='build'||!arg)run(site,['chunk/build.mjs','city',dir]);
  if(arg==='cpu'||!arg)run(capital,['chunk/audit/geometry.mjs','city',dir+'/cpu','size=880x495','range=160','seed=8',...keys.map(k=>k+'Day')]);
}
