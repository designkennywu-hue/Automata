// Writes maia/city/maia.html. Nothing outside maia/city is changed.
import {regionPool} from '../mesh-pool.mjs';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {readFileSync,writeFileSync} from 'node:fs';
import {drones} from '../../capital/chunk/drones.mjs';
import {look,engine} from './look.mjs';
const path=s=>fileURLToPath(new URL(s,import.meta.url)),{build}=createRequire(path('../../capital/package.json'))('esbuild');
const K=JSON.parse(readFileSync(path('kit/kit.json')));
const world={name:'maia',setup(b){
 b.onLoad({filter:/capital\/src\/textures\.js$/},()=>({contents:'export const STRIPS=[],SIZE=1',loader:'js'}));
 b.onLoad({filter:/capital\/src\/engine\.js$/},a=>({contents:engine(readFileSync(a.path,'utf8')),loader:'js',resolveDir:path('../../capital/src')}));
 b.onResolve({filter:/^\.\/look\.js$/},()=>({path:'look',namespace:'look'}));b.onLoad({filter:/.*/,namespace:'look'},()=>({contents:look(K),loader:'js'}));
 b.onResolve({filter:/^\.\/land\.js$/},a=>/\/(meshes|layers|reach|main)\.js$/.test(a.importer)?{path:path('../land.js')}:undefined);
 b.onResolve({filter:/^\.\/square\.js$/},a=>a.importer.endsWith('/engine.js')?{path:'no-wall',namespace:'plain'}:undefined);
 b.onLoad({filter:/.*/,namespace:'plain'},()=>({contents:'export const WALL={w:0,z:0,d:0,h:0}'}));
}};
const r=await build({entryPoints:[path('main.js')],write:false,bundle:true,format:'iife',minify:true,nodePaths:[path('../../drone/node_modules'),path('../../capital/node_modules')],plugins:[regionPool,world,drones('../../maia/land.js')]});
writeFileSync(path('maia.html'),readFileSync(path('../page.html'),'utf8').replace('/*BUNDLE*/',()=>r.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')));console.log('page ready');
