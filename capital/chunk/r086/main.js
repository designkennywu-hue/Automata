import {station} from './station.js'
import {grid,eye} from './geometry.js'
import {move} from './fly.js'
import {createView} from './gpu.js'
import {lightMesh,shadows,proof} from './render.js'
const $=id=>document.getElementById(id)
let cv=$('view'),gl=cv.getContext('webgl2',{antialias:true}),{mesh,solids,uses}=station()
let colors=lightMesh(mesh),map=shadows(mesh),draw
if(gl)try{draw=createView(gl,mesh,colors,map)}catch(e){console.warn(e);let copy=cv.cloneNode();cv.replaceWith(copy);cv=copy}
let c={...eye},dirty=true,keys=new Set(),drag=null,last=0
function paint(){
 let w=Math.round(Math.min(draw?1400:610,cv.clientWidth*devicePixelRatio)),h=Math.round(w*1544/1174)
 if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 if(draw)draw(c,w,h)
 else cv.getContext('2d').putImageData(new ImageData(proof(mesh,c,w,h,colors,map),w,h),0,0)
 $('info').textContent=[draw?'WebGL 2':'CPU',...['x','y','z'].map(k=>k+' '+c[k].toFixed(1))].join('   /   ')
 dirty=false
}
function preset(o){c={...eye,...o};dirty=true;keys.clear();$('plan').hidden=true;$('ref').style.clipPath='inset(0 100% 0 0)';$('mix').value=0}
$('home').onclick=()=>preset({})
$('street').onclick=()=>preset({x:1.3,z:14,pitch:6,yaw:-14})
$('arch').onclick=()=>preset({x:8,y:13,z:35,pitch:11})
$('planBtn').onclick=()=>{$('plan').hidden=!$('plan').hidden}
$('mix').oninput=e=>{let v=e.target.value;preset({});e.target.value=v;$('ref').style.clipPath='inset(0 '+(100-v)+'% 0 0)'}
$('pair').onclick=()=>{$('photo').hidden=!$('photo').hidden;dirty=true}
cv.onpointerdown=e=>{drag=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)}
cv.onlostpointercapture=()=>drag=null
cv.onpointermove=e=>{
 if(!drag)return
 c.yaw+=(e.clientX-drag[0])*.17;c.pitch=Math.max(-88,Math.min(88,c.pitch-(e.clientY-drag[1])*.17))
 drag=[e.clientX,e.clientY];dirty=true;$('mix').value=0;$('ref').style.clipPath='inset(0 100% 0 0)'
}
window.onkeydown=e=>{
 if(e.code==='KeyR')preset({})
 if(['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','ShiftLeft'].includes(e.code))keys.add(e.code)
}
window.onkeyup=e=>keys.delete(e.code)
window.onblur=()=>keys.clear()
window.onresize=()=>dirty=true
function frame(t){
 let speed=Math.min(.09,(t-last)*.001)*(keys.has('ShiftLeft')?17:4);last=t
 if(keys.size){
  let axis=(a,b)=>speed*(+keys.has('Key'+a)-keys.has('Key'+b)),x=axis('D','A'),z=axis('W','S'),a=c.yaw*Math.PI/180
  move(c,solids,x*Math.cos(a)+z*Math.sin(a),axis('E','Q'),z*Math.cos(a)-x*Math.sin(a))
  $('mix').value=0;$('ref').style.clipPath='inset(0 100% 0 0)';dirty=true
 }
 if(dirty)paint()
 requestAnimationFrame(frame)
}
const ctx=$('plan').getContext('2d')
ctx.translate(320,640);ctx.scale(4,-4)
ctx.fillStyle='#1a262b';ctx.fillRect(-80,-60,160,220)
ctx.strokeStyle='#607479';ctx.lineWidth=.24
for(let i=-64;i<64;i+=grid.size)for(let j=-32;j<160;j+=grid.size)ctx.strokeRect(i,j,32,32)
ctx.fillStyle='#39484b';ctx.fillRect(-64,27.5,128,9)
for(let o of uses){
 ctx.save();if(o.angle){ctx.translate(o.x,o.z);ctx.rotate(o.angle);ctx.translate(-o.x,-o.z)}if(o.crown){ctx.translate(6,138);ctx.rotate(Math.atan2(.6,.8));ctx.translate(-6,-138)}
 ctx.fillStyle=o.tag.includes('bridge')?'#ffe78a':o.tag.includes('Station')?'#ff8e57':o.tag==='Food arcade'?'#ce8950':'#829698'
 ctx.fillRect(o.x-o.w/2,o.z-o.d/2,o.w,o.d);ctx.restore()
}
ctx.fillStyle='#f6cc73'
for(let [l,y,z,r,h,k] of solids)if(y===0&&h===.9)ctx.fillRect(l,z,r-l,k-z)
ctx.fillStyle='#7de3f64d';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-26,55);ctx.lineTo(26,55);ctx.fill()
ctx.fillStyle='#b9ffff';ctx.beginPath();ctx.arc(0,0,1.5,0,7);ctx.fill()
ctx.setTransform(1,0,0,1,0,0);ctx.font='16px sans-serif'
for(let [label,x,y] of [['Crown',318,89],['Station',203,381],['Tram',390,381],['Market',302,576],['R086   /   32 m grid    •    camera at origin',65,736]])ctx.fillText(label,x,y)
requestAnimationFrame(frame)
