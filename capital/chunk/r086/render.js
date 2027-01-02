// One geometry stream for the GPU and the portable proof rasterizer.
export const sun=[.405,.94,-.12]
export function basis(c){
 const rad=Math.PI/180,A=c.yaw*rad,B=c.pitch*rad,a=Math.cos(A),b=Math.sin(A),d=Math.cos(B),e=Math.sin(B)
 return {right:[a,0,-b],up:[-b*e,d,-a*e],fwd:[b*d,e,a*d],f:.5/Math.tan(c.fov*rad/2)}
}
export function lightMesh(m){
 let color=new Float32Array(m.length/10*4)
 for(let t=0,i=0;t<m.length;t+=10,i+=4){
  const a=m[t+3]-m[t],b=m[t+4]-m[t+1],c=m[t+5]-m[t+2],d=m[t+6]-m[t],e=m[t+7]-m[t+1],f=m[t+8]-m[t+2],nx=b*f-c*e,ny=c*d-a*f,nz=a*e-b*d
  let col=m[t+9],emit=col<0
  if(emit)col=-1-col
  color[i]=(col>>16)&255;color[i+1]=(col>>8)&255;color[i+2]=col&255
  const inv=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1)
  const x=m[t]+(a+d)/3,y=m[t+1]+(b+e)/3,z=m[t+2]+(c+f)/3
  const E=nx*inv,U=ny*inv,N=nz*inv
  // Shaded soffits, brass edging and directional reflections on high panes.
  const tint=emit?1:.94+.25*U+.13*E
  let glass=color[i+2]>color[i]+18&&color[i+1]>50
  let hot=(glass||color[i]>115)&&y>48&&z>92&&E>.29&&N<-.22
  let reflection=emit?0:hot?67:glass&&U<.2?14*Math.max(0,E+.26)*Math.min(1,y/15):0
  color[i]=color[i]*tint+reflection*1.12
  color[i+1]=color[i+1]*tint+reflection
  color[i+2]=color[i+2]*(.95*tint+.05)+reflection*.95
  color[i+3]=emit?-1:Math.max(0,E*sun[0]+U*sun[1]+N*sun[2])
 }
 return color
}
function raster(W,H,D,x,y,z,u,v,w,X,Y,Z,tri=null,ind=0){
 let l=Math.max(0,Math.ceil(Math.min(x,u,X))),r=Math.min(W-1,Math.floor(Math.max(x,u,X))),a=Math.max(0,Math.ceil(Math.min(y,v,Y))),b=Math.min(H-1,Math.floor(Math.max(y,v,Y)))
 if(l>r||a>b)return
 let f=u-x,h=v-y,j=X-x,k=Y-y,det=f*k-h*j
 if(Math.abs(det)<1e-10)return
 let ax=k/det,ay=-j/det,bx=-h/det,by=f/det
 for(let yy=a;yy<=b;yy++){
  let p=(l-x)*ax+(yy-y)*ay,q=(l-x)*bx+(yy-y)*by,ofs=yy*W+l
  for(let xx=l;xx<=r;xx++,ofs++,p+=ax,q+=bx){
   if(p<-.000001||q<-.000001||p+q>1.000001)continue
   let depth=z+p*(w-z)+q*(Z-z)
   if(depth>D[ofs]){D[ofs]=depth;if(tri)tri[ofs]=ind}
  }
 }
}
export const S=2048
export function shadows(m){
 let map=new Float32Array(S*S).fill(-1000),p=new Float32Array(9)
 for(let t=0;t<m.length;t+=10){
  for(let j=0;j<9;j+=3){
   let x=m[t+j],y=m[t+j+1],z=m[t+j+2]
   p[j]=(x-y*.405/.94+60)*S/120;p[j+1]=(z-y*(-.12)/.94+25)*S/120;p[j+2]=y
  }
  raster(S,S,map,p[0],p[1],p[2],p[3],p[4],p[5],p[6],p[7],p[8])
 }
 return map
}
function hash(v){
 v=Math.imul(v^(v>>>16),0x7feb352d)
 return Math.imul(v^(v>>>15),0x846ca68b)>>>24
}
export function noise(x,y,z){
 let a=Math.floor(x*16)+Math.floor(y*13)*701+Math.floor(z*17)*7319
 let b=Math.floor(x*3)+Math.floor(y*.82)*131+Math.floor(z*3)*6571
 let c=Math.floor(x*105)+Math.floor(y*95)*727+Math.floor(z*92)*7813
 return (hash(a)+.63*hash(b)+.83*hash(c))/255-1.23
}
export function proof(m,c,W,H,colors=lightMesh(m),map=shadows(m)){
 let D=new Float32Array(W*H),I=new Int32Array(W*H),out=new Uint8ClampedArray(W*H*4)
 let {right:r,up:u,fwd:v,f}=basis(c),F=H*f,p=new Float64Array(9)
 function draw(a,b,d,id){
  const k=1/a[2],l=1/b[2],n=1/d[2]
  raster(W,H,D,W/2+a[0]*k*F,H/2-a[1]*k*F,k,W/2+b[0]*l*F,H/2-b[1]*l*F,l,W/2+d[0]*n*F,H/2-d[1]*n*F,n,I,id)
 }
 function clip(id){
  let q=[]
  for(let j=0;j<9;j+=3){
   let k=(j+3)%9
   if(p[j+2]>.08)q.push(p.slice(j,j+3))
   if((p[j+2]>.08)!=(p[k+2]>.08)){
    let t=(.08-p[j+2])/(p[k+2]-p[j+2])
    q.push([p[j]+t*(p[k]-p[j]),p[j+1]+t*(p[k+1]-p[j+1]),.08])
   }
  }
  for(let j=2;j<q.length;j++)draw(q[0],q[j-1],q[j],id)
 }
 for(let t=0,i=0;t<m.length;t+=10,i+=4){
  for(let j=0;j<9;j+=3){
   let x=m[t+j]-c.x,y=m[t+j+1]-c.y,z=m[t+j+2]-c.z
   p[j]=r[0]*x+r[2]*z;p[j+1]=u[0]*x+u[1]*y+u[2]*z;p[j+2]=v[0]*x+v[1]*y+v[2]*z
  }
  if(Math.min(p[2],p[5],p[8])<=.08){if(Math.max(p[2],p[5],p[8])>.08)clip(i);continue}
  let k=1/p[2],l=1/p[5],n=1/p[8]
  raster(W,H,D,W/2+p[0]*k*F,H/2-p[1]*k*F,k,W/2+p[3]*l*F,H/2-p[4]*l*F,l,W/2+p[6]*n*F,H/2-p[7]*n*F,n,I,i)
 }
 for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){
  let a=(x-W/2)/F,b=(H/2-y)/F,dx=r[0]*a+u[0]*b+v[0],dy=u[1]*b+v[1],dz=r[2]*a+u[2]*b+v[2]
  let sky=Math.max(0,Math.min(1,dy*.67-dx*.5)),R=254-91*sky,G=251-44*sky,B=246-9*sky
  if(D[i]){
   let d=1/D[i],X=c.x+d*dx,Y=c.y+d*dy,Z=c.z+d*dz,j=I[i],L=colors[j+3]
   let sx=Math.round((X-Y*.405/.94+60)*S/120),sy=Math.round((Z-Y*(-.12)/.94+25)*S/120)
   let shade=(sx>=0&&sy>=0&&sx<S&&sy<S&&map[sy*S+sx]>Y+.16)
   let sun=L*(shade?.045:1),amb=.47+Math.min(.32,Y*.008)
   if(!shade&&Y>3)amb+=.083
   if(Z>95&&Y>48&&X>9)sun*=2.05
   // Deposit salt and soot at two scales, anchored in world metres.
   let grain=noise(X,Y,Z)
   amb+=grain*.132
   let air=Math.min(1,Math.max(0,(X-6)/23))
   let fog=Math.min(.96,1-Math.exp(-.0039*d-.000021*d*d*(1+air*.9)))
   if(L<0){amb=1.38;sun=0;fog*=.58}
   if(Z>92&&Y>40&&X>8){R+=26;G+=16;B+=9}
   R=(1-fog)*(colors[j]*(amb*1.03+sun*1.59))+fog*(R-27)
   G=(1-fog)*(colors[j+1]*(amb*1.01+sun*1.29))+fog*(G-15)
   B=(1-fog)*(colors[j+2]*(amb*1.17+sun*.89))+fog*B
  }
  out[4*i]=R;out[4*i+1]=G;out[4*i+2]=B;out[4*i+3]=255
 }
 return out
}
