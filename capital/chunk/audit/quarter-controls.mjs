// Hold vehicle physics constant even on the original source trees.
// No edits to a previously reviewed source or a shared game file.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {existsSync} from 'node:fs';
import {prepare,current,inventory} from './quarter-fleet.mjs';
import {hold,json,save,src} from './idle-city-base.mjs';
import {testFile} from './city-join-theatre.mjs';
hold();
const p=current+'/paths.json',spec=json(p),arc=json(testFile);
const entries={hall:spec.ref+'/capital',union:'/tmp/astra-b25/union/capital',native:arc.base.root,luna:arc.luna};
for(const [name,root] of Object.entries(entries)){
 const folder=join(current,name);
 if(!existsSync(folder))prepare(folder,root,spec.vehicles);
 assert.deepEqual(inventory(folder),inventory(join(src,'..')));
}
// The listening arcade was approved against B25 before the school and
// apartment changes. Compare inherited cameras and lamps with that parent.
save(current+'/hall.json',{...spec,root:current+'/hall/capital',folder:current+'/hall',
 sourceFolder:current+'/union',source:current+'/union/capital'});
save(current+'/theatre.json',{...spec,luna:current+'/luna/capital',base:{...arc.base,root:current+'/native/capital'}});
save(current+'/school.json',{root:spec.source,folder:spec.sourceFolder});
