// Optional focused refresh. No arguments means regenerate every view.
//   node chunk/audit/interiors.mjs city
// Reuse only linked current shots of untouched environments. Never use a
// comparison baseline as a current image or change the baseline files.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';

export function previousViews(here,dir,file,names){
  const selected=new Set(process.argv.slice(2));
  for(const id of selected)if(!names.includes(id))throw Error('Unknown environment '+id);
  const path=join(here,file);
  if(!selected.size||!existsSync(path))return ()=>false;
  const src=readFileSync(path,'utf8');
  const found=new Set();
  const link=/<a(?: class="look")? href="\.\.\/(city|town|suburb)\.html(?:\?biome=([a-z]+))?#([\w-]+)"><img [^>]*?src="data:image\/png;base64,([a-zA-Z0-9+/=]+)"/g;
  for(const [,page,biome,key,image] of src.matchAll(link)){
    const id=biome||page;
    if(selected.has(id))continue;
    const name=id+'-'+key;
    const data=Buffer.from(image,'base64');
    if(data.length<64||data.readUInt32BE()!==0x89504e47)continue;
    writeFileSync(join(dir,name+'.png'),data);
    found.add(name);
  }
  return (id,keys)=>[...keys].every(k=>found.has(id+'-'+k));
}
