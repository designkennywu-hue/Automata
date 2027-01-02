import assert from 'node:assert/strict';// For the offline audit process only. No rendering or gameplay simulation.
 // Request the full model inventory registered by models.js in a DOM
 // environment. No control, geometry, fleet or model file is rewritten.
 // This is a packing test only. The CPU does not have a drawing surface.
 // Supply a uniform alpha mask to material sampling. This deliberately
 // exercises full stencil allocation. Actual browser row counts may differ,
 // so the patch derives the offset from the contiguous parked pool.
 const noop=()=>{};
 const mask={measureText:()=>({width:300}),createRadialGradient:()=>({addColorStop:noop}),
   getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4).fill(255)})};
 const paint=new Proxy(mask,{get:(o,k)=>o[k]??noop});
 globalThis.document={createElement(name){assert.equal(name,'canvas');return {getContext:()=>paint}}};
