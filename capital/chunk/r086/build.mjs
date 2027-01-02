import {build} from 'esbuild'
import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
let result=await build({entryPoints:['main.js'],bundle:true,format:'iife',write:false,minify:true})
let ref='data:image/webp;base64,'+readFileSync('../../../Ref/References/046-port.webp').toString('base64')
writeFileSync(process.argv[2]||'index.html',readFileSync('viewer.html','utf8').replaceAll('SOURCE_IMAGE',ref).replace('BUNDLE_CODE',()=>result.outputFiles[0].text.replaceAll('</script','<\\/script')))
