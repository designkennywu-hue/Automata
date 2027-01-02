// Limit the substitution to Maia's game and verification bundles.
import {fileURLToPath} from 'node:url';
const file=fileURLToPath(new URL('mesh-pool.js',import.meta.url));
export const regionPool={name:'region-pool',setup(build){
 build.onResolve({filter:/\/meshes\.js$/},args=>
  args.importer!==file && /\/capital\/src\//.test(args.importer)?{path:file}:undefined);
}};
