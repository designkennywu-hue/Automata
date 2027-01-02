// Both sides of this private review use the same vehicle integration as
// the working B27 City page. Never modify B16, B27 or the live library.
import {copyFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {current,prepare,inventory} from './quarter-fleet.mjs';
import {archive} from './keeper-control.mjs';
import {hold,json,digest,src} from './idle-city-base.mjs';
export function stationBuild(folder){
 hold();
 const live=inventory(join(src,'..')),control=json(current+'/paths.json');
 assert.deepEqual(live,control.vehicles);
 assert.equal(digest(control.pages+'/city.html'),control.pageHash);
 const root=prepare(folder,join(archive,'capital'),live);
 for(const f of ['src/meshes.js','src/square.js','src/chunk/dress.js','src/engine.js']){
  const path=join(control.root,f);
  if(f!=='src/engine.js')assert.equal(digest(path),digest(join(src,f)),f);
  copyFileSync(path,join(root,f));
 }
 return root;
}
