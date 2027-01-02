// The drones' fine surface (drone/src/surface.js) as a texture for this engine.
import {surfaceMaps,smaller} from '../../drone/src/surface.js';
export async function droneMaps(dev){
 const M=await surfaceMaps(),L=smaller(M),t=dev.createTexture({size:[M.side,M.side,M.kinds],format:'rgba8unorm',mipLevelCount:L.length,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});
 L.forEach((d,i)=>{const n=M.side>>i;dev.queue.writeTexture({texture:t,mipLevel:i},d,{bytesPerRow:n*4,rowsPerImage:n},[n,n,M.kinds])});return t;
}
