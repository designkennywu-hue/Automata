import {station} from './station.js'
import {eye} from './geometry.js'
import {move} from './fly.js'
import assert from 'node:assert/strict'
let {mesh,solids,uses}=station()
assert(mesh.every(Number.isFinite))
assert.deepEqual(mesh,station().mesh)
let c={...eye}
move(c,solids,0,-40,0)
assert(c.y>=.32&&c.y<.45)
c={...eye};move(c,solids,30,0,0)
const arcade=uses.find(o=>o.tag==="Food arcade"&&o.x>0)
assert(Math.abs(c.x-(arcade.x-arcade.w/2-.26))<.121)
c={...eye};move(c,solids,0,0,34)
assert(c.z>33)
move(c,solids,9,0,0);move(c,solids,0,0,62)
assert(c.z>95)
c={...eye,x:8,y:13,z:35};move(c,solids,0,0,28)
assert(c.z>62)
c={...eye,x:8,y:28,z:56};move(c,solids,0,-20,0)
assert(c.y>22&&c.y<22.4)
console.log('Passed repeatability, ground, arcade, market aisle, exit, underpass and deck',mesh.length/10,solids.length)
// Full-body walking and landing from the station prototype.
c={...eye}
move(c,solids,0,0,34,false,true)
assert(c.z>33&&c.y===eye.y)
c={x:8,y:28,z:56}
assert.equal(move(c,solids,0,eye.y-c.y,0,true),false)
assert.equal(c.y,28)
c={x:0,y:10,z:2}
assert(move(c,solids,0,eye.y-c.y,0,true))
assert(Math.abs(c.y-eye.y)<1e-6)
