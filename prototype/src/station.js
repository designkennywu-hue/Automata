import {station} from '../../capital/chunk/r086/station.js'
import {eye} from '../../capital/chunk/r086/geometry.js'
import {move} from '../../capital/chunk/r086/fly.js'
import {createView} from '../../capital/chunk/r086/gpu.js'
import {lightMesh,shadows,proof} from '../../capital/chunk/r086/render.js'

const $=id=>document.getElementById(id)
let cv=$('world'),gl=cv.getContext('webgl2',{antialias:true})
const {mesh,solids}=station(),colors=lightMesh(mesh),depth=shadows(mesh)
let gpu
if(gl)try{gpu=createView(gl,mesh,colors,depth)}catch(e){
 console.warn(e);let copy=cv.cloneNode();cv.replaceWith(copy);cv=copy
}
let camera,fly,dirty=true,drag,clock=0,still=false
const down=new Set()
function mode(state){
 fly=state
 $('mode').textContent=fly?'Fly · Q / E up & down':'Walk'
 $('fly').innerHTML='<kbd>F</kbd> '+(fly?'Walk':'Fly')
}
function start(shot=false){
 camera={...eye,pitch:shot?eye.pitch:11.5}
 mode(false);dirty=true;down.clear();cv.focus()
}
function toggle(){
 const walk=fly&&move(camera,solids,0,eye.y-camera.y,0,true)
 if(fly&&!walk){$('mode').textContent='Fly · clear the ground below to land';return}
 mode(!fly);dirty=true;cv.focus()
}
const actions={KeyF:toggle,KeyR:()=>start(),Digit1:()=>start(true),KeyH:()=>{document.body.classList.toggle('clean');cv.focus()}}
for(let [id,key] of [['fly','KeyF'],['reset','KeyR'],['shot','Digit1'],['hide','KeyH']])$(id).onclick=actions[key]
window.onkeydown=e=>{
 if(actions[e.code]){if(!e.repeat)actions[e.code]();return}
 if(e.code.startsWith('Arrow'))e.preventDefault()
 down.add(e.code)
}
window.onkeyup=e=>down.delete(e.code)
window.onblur=()=>{down.clear();drag=null}
window.onresize=()=>dirty=true
cv.onpointerdown=e=>{cv.focus();cv.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]}
cv.onlostpointercapture=()=>drag=null
function look(x,y){
 camera.yaw+=x;camera.pitch=Math.max(-88,Math.min(88,camera.pitch-y));dirty=true
}
cv.onpointermove=e=>{
 if(!drag)return
 look((e.clientX-drag[0])*.18,(e.clientY-drag[1])*.18)
 drag=[e.clientX,e.clientY]
}
function paint(moving){
 const ratio=cv.clientWidth/cv.clientHeight
 const w=Math.round(Math.min(gpu?(moving?1550:2304):(moving?480:1024),cv.clientWidth*devicePixelRatio*(moving?1:1.5)))
 const h=Math.max(1,Math.round(w/ratio))
 if(w!==cv.width||h!==cv.height){cv.width=w;cv.height=h}
 if(gpu)gpu(camera,w,h)
 else cv.getContext('2d').putImageData(new ImageData(proof(mesh,camera,w,h,colors,depth),w,h),0,0)
 $('pos').textContent=['x','y','z'].map(k=>k+' '+camera[k].toFixed(2)).join('  ')
 dirty=false;still=!moving
}
const axis=(a,b)=>Number(down.has(a))-Number(down.has(b))
function update(t){
 let dt=Math.min(.08,Math.max(.001,(t-clock)/1000));clock=t
 let rx=axis('ArrowRight','ArrowLeft'),ry=axis('ArrowDown','ArrowUp')
 if(rx||ry)look(rx*dt*69,ry*dt*69)
 let x=axis('KeyD','KeyA'),z=axis('KeyW','KeyS'),y=fly?axis('KeyE','KeyQ'):0
 if(x||y||z){
  let a=camera.yaw*Math.PI/180,u=Math.sin(a),v=Math.cos(a)
  let step=dt*(fly?5:2.6)*(down.has('ShiftLeft')||down.has('ShiftRight')?2.9:1)/Math.hypot(x,y,z)
  move(camera,solids,step*(x*v+z*u),step*y,step*(z*v-x*u),false,!fly);dirty=true
 }
 if(dirty||!still)paint(!!(x||y||z||rx||ry||drag))
 requestAnimationFrame(update)
}
start();requestAnimationFrame(update)
