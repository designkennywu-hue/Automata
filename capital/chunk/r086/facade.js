// Clockwise perimeter in the XZ plane. All offsets share the corner arc centres,
// so curtain walls, floor fascias and railings stay joined through a setback.
import {glow} from './geometry.js'
export function facades(g){
 const {quad,tri,block,bar,pick,R,rand,solids,uses}=g
 const ink=0x141f2c,steel=0x344659,lead=0x4d5b66,bronze=0x966033,edge=0xd59b59,
   ivory=0xc8bfa9,amber=glow(0xffb455),glass=[0x234758,0x4a6b7c,0x3a5769,0x5a7882,0x243442,0x193448]
 function frame(cx,cz,angle){
  const C=Math.cos(angle),S=Math.sin(angle)
  function at(x,y,z){return [cx+C*x-S*z,y,cz+S*x+C*z]}
  function solid(x,y,z,w,h,d,tag){
   let [X,,Z]=at(x,y,z)
   block(X,y,Z,w,h,d,tag)
   if(angle){
    solids.at(-1).push(X,Z,C,S)
    if(tag)uses.at(-1).angle=angle
   }
  }
  function prism(x,y,z,w,h,d,t,blocking=false){
   let l=x-w/2,r=x+w/2,f=z-d/2,b=z+d/2,u=y+h
   let A=at(l,y,f),B=at(r,y,f),D=at(l,u,f),E=at(r,u,f),a=at(l,y,b),b1=at(r,y,b),c=at(r,u,b),v=at(l,u,b)
   quad(A,D,E,B,t);quad(a,b1,c,v,t);quad(A,a,v,D,t);quad(B,E,c,b1,t);quad(D,v,c,E,t);quad(A,B,b1,a,t)
   if(blocking)solid(x,y,z,w,h,d)
  }
  return {at,solid,prism}
 }
 function volume(name,cx,cz,angle,w,d,y,h,r,mode='city'){
  let {at,solid}=frame(cx,cz,angle)
  solid(0,y,0,w,h,d,name)
  const far=mode==='far',crown=mode==='crown',pod=mode==='pod',hotel=mode==='hotel',scale=crown?2.2:far?2:1
  let stone=crown?0xb9b3a5:hotel?0x80664b:0x526171
  let path=[],N=far?3:5
  const corners=[[1,-1],[1,1],[-1,1],[-1,-1]]
  for(let i=0;i<4;i++){
   let [sx,sz]=corners[i]
   for(let j=0;j<=N;j++){
    let a=(i-1+j/N)*Math.PI/2
    path.push([sx*(w/2-r),sz*(d/2-r),Math.cos(a),Math.sin(a)])
   }
  }
  function ring(Y,offset){return path.map(([x,z,n,m])=>at(x+n*(r+offset),Y,z+m*(r+offset)))}
  function strip(Y,offset,T,outer,col){
   let a=ring(Y,offset),b=ring(T,outer)
   for(let i=0;i<a.length;i++){
    let k=(i+1)%a.length
    quad(a[i],b[i],b[k],a[k],col)
   }
  }
  function cap(Y,top){
   let p=ring(Y,0)
   for(let i=0;i<p.length;i++){
    let a=p[i],b=p[(i+1)%p.length]
    tri(at(0,Y,0),top?b:a,top?a:b,top?lead:ink)
   }
  }
  function lip(Y,depth,height,mat){
   strip(Y,-.012,Y+.14*height,depth,ink)
   strip(Y+.14*height,depth,Y+.86*height,depth,mat)
   strip(Y+.86*height,depth,Y+height,0,ivory)
  }
  cap(y,false);cap(y+h,true)
  strip(y,0,y+h,0,ink)
  let stories=Math.max(1,Math.round(h/(crown?4.65:far?6:pod?3:3.46))),fh=h/stories
  for(let row=0;row<stories;row++){
   let Y=y+fh*row
   if(!far||row%3===0)lip(Y,scale*(row%4===0?.44:.17),scale*(row%4===0?.39:.19),row%4===0?stone:steel)
   if(!far&&row%4===0)lip(Y+scale*.44,scale*.31,.073*scale,bronze)
  }
  lip(y+h-.46*scale,.48*scale,.46*scale,stone)
  const base=ring(0,0)
  for(let k=0;k<base.length;k++){
   let a=base[k],b=base[(k+1)%base.length],dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz)
   if(len<.001)continue
   let nx=dz/len,nz=-dx/len,front=nz<-.02||nx*cx<0&&Math.abs(nx)>.8
   let show=!far&&front,facets=(k+1)%(N+1)!==0
   function p(t,Y,o){return [a[0]+dx*t/len+nx*o,Y,a[2]+dz*t/len+nz*o]}
   function pane(l,Y,f,width,H,col){
    quad(p(l,Y,f),p(l,Y+H,f),p(l+width,Y+H,f),p(l+width,Y,f),col)
   }
   function fin(x,Y,width,H,dep,col){
    let l=x-width/2,u=x+width/2
    pane(l,Y,dep,width,H,col)
    quad(p(l,Y,0),p(l,Y+H,0),p(l,Y+H,dep),p(l,Y,dep),lead)
    quad(p(u,Y,dep),p(u,Y+H,dep),p(u,Y+H,0),p(u,Y,0),ink)
    quad(p(l,Y+H,dep),p(l,Y+H,0),p(u,Y+H,0),p(u,Y+H,dep),ivory)
    quad(p(l,Y,0),p(l,Y,dep),p(u,Y,dep),p(u,Y,0),ink)
   }
   let n=facets?1:Math.max(1,Math.round(len/((show?1.08:2.4)*scale))),step=len/n
   for(let j=0;j<n;j++){
    let u=j*step,big=show&&(!facets?j%4===0:k%(N+1)===2)
    let palette=crown&&nx>.28?[0xeae2ca,0xffe9c1,0x90a8af,0xbecacc]:glass
    for(let row=0;row<stories;row++){
     let Y=y+fh*row,sh=fh*.74,lit=rand()<.06
     pane(u+.025,Y+fh*.16,.023,step-.052,sh,pick(palette))
     if(!show)continue
     pane(u+.026,Y+fh*.78,.036,step-.054,fh*.11,lit?amber:pick([lead,steel,0x638394]))
     pane(u+.026,Y+fh*.31,.045,step-.055,.065*scale,lit?amber:ink)
     if(rand()<.34)pane(u+.03,Y+fh*.61,.05,step*.8,.028*scale,lit?ivory:0x9fa9a5)
     if(rand()<.17&&!facets){
      for(let n=0;n<5;n++)pane(u+.06,Y+fh*.45+n*.125,.08,step-.12,.068,lead)
     }
    }
    if(!show)continue
    fin(u,y,big?.26*scale:.057*scale,h,(big?.67:.14)*scale,big?stone:steel)
    if(big){
     fin(u-.135*scale,y+.16,.046*scale,h-.32,.74*scale,edge)
     fin(u+.11*scale,y+.16,.046*scale,h-.32,.71*scale,ink)
     for(let Y=y+1;Y<y+h-1;Y+=fh){
      pane(u-.17*scale,Y,.758*scale,.32*scale,.086*scale,bronze)
      if(rand()<.28)pane(u-.02*scale,Y+.2,.764*scale,.044*scale,.55*scale,amber)
     }
    }
   }
   if(show&&!facets){
    for(let row=1;row<stories;row+=3){
     let Y=y+row*fh
     for(let X=.32;X<len-.1;X+=.67*scale){
      bar(p(X,Y,.37),p(X,Y+.98,.37),.035*scale,lead)
      bar(p(X,Y-.65,.02),p(X,Y,.42),.06*scale,steel)
     }
     bar(p(0,Y+.97,.37),p(len,Y+.97,.37),.056*scale,edge)
    }
   }
  }
  return {ring,lip}
 }
 function crown(){
  volume('Crown / lift shaft',1.2,140,0,18.5,26,0,68,3.8,'crown')
  volume('Crown / offices',6.3,138,0,30,35,68,89,4,'crown')
  volume('Crown / sky garden',6,138,0,29,34,157,33,3,'crown')
  volume('Crown / summit',6,138,0,27.6,31.5,190,33,3,'crown')
  volume('Crown / lantern',6,138,0,23,26,223,9,4,'crown')
  for(let j=0;j<12;j++){
   let x=-3+j*1.61
   g.box(x,230,128+R(1,5),1.41,R(4,14),2.45,pick([ivory,steel,lead]))
  }
  for(let x=-6;x<21;x+=2){
   bar([Math.min(10,x),54,127],[x,69,121.5],1.26,lead)
   g.box(x,68,120,.48,R(32,80),1.25,pick([lead,steel,ivory]))
  }
  for(let j=0;j<4;j++){
   let X=-8+j*.42
   g.box(X,62,121-j*.32,.35,135+j*3,1,pick([steel,ivory,bronze]))
  }
  for(let [Y,w] of [[87,6],[153,4],[187,4],[220,4]]){
   g.box(21,Y,135,w+2,.95,26,stoneWhite,true)
   for(let j=-10;j<=10;j+=4){
    bar([18,Y-5,135+j],[21+w/2,Y,135+j],.59,steel)
    g.bush(21+w/2,Y+1,135+j,R(1.6,2.95))
   }
  }
 }
 const stoneWhite=0xe3dace
 function station(){
  volume('Station / ticket hall',-3.55,62,.12,12,18,0,13,2.7,'pod')
  volume('Station / media gallery',-4,62,.27,11.7,17.8,13,13,1.52)
  volume('Station / elevated lobby',-3.95,62,.21,10.7,16.9,26,4.5,2.2,'pod')
  volume('Station / hotel',-4.1,62,.31,10.85,16.6,30.5,18.8,1.8,'hotel')
  volume('Station / roof pavilion',-4.6,62,.31,8.6,14,49.3,2.3,2,'pod')
  volume('East / transit court',23,65,-.15,14.4,18,0,11,3.9,'pod')
  volume('East / tram hall',23,65,-.1,13.7,17.8,11,16,3)
  volume('East / dispatch',23.1,65,-.19,11.2,16.3,27,15.8,2.25)
  volume('East / crown',22,65,-.19,9.7,14,42.8,1.9,2.6)
  volume('West / workshops',-17.2,60,.37,9.1,14.8,0,20,2.6)
  volume('West / lift',-17.5,60,.37,8.7,13.7,20,19.7,2.35,'hotel')
  for(let [x,z,w,y,h] of [[-6.5,53,4.3,1,11],[-1.25,51.8,4.8,0,7],[16.8,55.85,5,0,12],[21.4,55.5,7,12,9],[-15.4,52,4.2,4,14]]){
   volume('Gallery bay',x,z,.13,w,4.7,y,h,1.9,'pod')
  }
  // Stepped service cores on the flanks keep the planted roofs off the sky line.
  for(let [x,z,y,h] of [[-9,55,12,31],[2,55,6,17],[15.8,56,8,21],[26,57,23,16],[-19,53,10,15]]){
   volume('Elevator bank',x,z,.16,2.32,3.5,y,h,.72,'hotel')
   for(let j=0;j<3;j++)g.box(x-.48+j*.49,y+1,z-1.91,.094,h-1,.13,j===1?bronze:lead)
  }
 }
 return {frame,volume,crown,station}
}
