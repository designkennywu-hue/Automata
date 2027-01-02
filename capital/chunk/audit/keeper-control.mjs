// The original B16 drone directory is a link to the evolving game.
// Recreate both halves with the copies archived in the B27 frame build.
// Reject drift by rebuilding and checking the full saved page hash.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {cpSync,existsSync,mkdirSync,symlinkSync,copyFileSync,statSync} from 'node:fs';
import {hold,json,save,digest,src} from './idle-city-base.mjs';
import {base,dir,delta,keeperFrame} from './keeper-frame.mjs';
import {guarded} from './ward-ledger-stage.mjs';

export const archive=join(dir,'after-BCYNie'),paired=join(dir,'paired-control');
const record=join(dir,'paired.json'),hash='a1d71a419b33ca511d32f81dedf7a836b20866cfe313fbb56472ac1c737a353e';
export function reference(folder){
 if(folder!==archive)return base;
 const state=json(record);
 assert.equal(state.original,base);
 assert.equal(state.frameHash,hash);
 assert.equal(digest(join(paired,'pages/city.html')),state.pairedHash);
 assert.equal(digest(join(paired,delta)),digest(join(base,delta)));
 return paired;
}
if(process.argv[1]===import.meta.filename){
 hold();
 const original=json(join(archive,'frame.json'));
 assert.equal(digest(original.page),hash);
 const input=json(join(base,delta));keeperFrame(input);assert.deepEqual(input,json(join(archive,delta)));
 assert.equal(digest(join(base,delta)),json(join(src,'research/wall-rooms.json')).evidence.hash);
 if(!existsSync(paired)){
  mkdirSync(paired);
  for(const part of ['capital','drone/src'])cpSync(join(archive,part),join(paired,part),{recursive:true});
  for(const part of ['','drone'])symlinkSync(join(base,'node_modules'),join(paired,part,'node_modules'),'dir');
  copyFileSync(join(base,delta),join(paired,delta));
 }
 const build=async(folder,pages)=>{
   hold();mkdirSync(pages,{recursive:true});
   await guarded(['chunk/build.mjs','city',pages],{cwd:join(folder,'capital')});
   const path=join(pages,'city.html');assert(statSync(path).size>1e6);
   return digest(path);
 };
 const frameHash=await build(archive,join(dir,'rebuilt'));
 assert.equal(frameHash,hash);
 const pairedHash=await build(paired,join(paired,'pages'));
 const b16Hash=digest(join(base,'pages/city.html'));
 save(record,{original:base,frameHash,pairedHash,b16Hash,identical:pairedHash===b16Hash});
 // The verifier imports reference() from this module. Run it in its own
 // process so it can read the paired record without a top-level await cycle.
 assert.deepEqual(json(join(dir,'paths.json')),original);
 execFileSync(process.execPath,[fileURLToPath(new URL('./keeper-frame-stage.mjs',import.meta.url)),'--verify'],{stdio:'inherit'});
 console.log('Verified archived frame and matched control',pairedHash,'same as original B16 page',pairedHash===b16Hash);
}
