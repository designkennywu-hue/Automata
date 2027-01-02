import {basis,S} from './render.js'
export function createView(gl,m,colors,map){
 const pg=gl.createProgram()
 function shader(type,src){
  const sh=gl.createShader(type);gl.shaderSource(sh,'#version 300 es\nprecision highp float; precision highp int;\n'+src)
  gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
  gl.attachShader(pg,sh)
 }
 shader(gl.VERTEX_SHADER,`
 layout(location=0) in vec3 pos;
 layout(location=1) in vec4 col;
 uniform vec3 eye,r,u,v;
 uniform vec2 scale;
 out vec4 paint;
 out vec3 point;
 void main(){
   vec3 a=pos-eye;
   float z=dot(a,v);
   gl_Position=vec4(vec2(dot(a,r),dot(a,u))*scale,1.00018*z-.16,z);
   paint=col;point=pos;
 }`)
 shader(gl.FRAGMENT_SHADER,`
 in vec4 paint;
 in vec3 point;
 uniform highp sampler2D depthMap;
 uniform vec3 eye,v;
 out vec4 pixel;
 float grainHash(uint x){
  x=(x^(x>>16u))*0x7feb352du;
  return float(((x^(x>>15u))*0x846ca68bu)>>24u);
 }
 void main(){
  vec3 rel=point-eye;
  float d=dot(rel,v);
  vec3 sky=vec3(227,236,246)-vec3(91,44,9)*clamp((rel.y*.67-rel.x*.5)/d,0.,1.);
  ivec2 p=ivec2(floor((point.xz-point.y*vec2(.405,-.12)/.94+vec2(60,25))*2048./120.+.5));
  float shade=texelFetch(depthMap,clamp(p,ivec2(0),ivec2(2047)),0).r;
  float sun=paint.a*((all(equal(p,clamp(p,ivec2(0),ivec2(2047))))&&shade>point.y+.16)?.045:1.);
  float amb=.47+min(.32,point.y*.008);
  if((shade<=point.y+.16||any(notEqual(p,clamp(p,ivec2(0),ivec2(2047)))))&&point.y>3.)amb+=.083;
  if(point.z>95.&&point.y>48.&&point.x>9.)sun*=2.05;
  float air=clamp((point.x-6.)/23.,0.,1.);
  float x=point.x,y=point.y,z=point.z;
  uint a=uint(int(floor(x*16.)+floor(y*13.)*701.+floor(z*17.)*7319.));
  uint b=uint(int(floor(x*3.)+floor(y*.82)*131.+floor(z*3.)*6571.));
  uint c=uint(int(floor(x*105.)+floor(y*95.)*727.+floor(z*92.)*7813.));
  amb+=.132*((grainHash(a)+.63*grainHash(b)+.83*grainHash(c))/255.-1.23);
  if(z>92.&&y>40.&&x>8.)sky+=vec3(26,16,9);
  float fog=min(.96,1.-exp(-.0039*d-.000021*d*d*(1.+air*.9)));
  if(paint.a<0.){amb=1.38;sun=0.;fog*=.58;}
  vec3 rgb=paint.rgb*(amb*vec3(1.03,1.01,1.17)+sun*vec3(1.59,1.29,.89));
  pixel=vec4(mix(rgb,sky,fog)/255.,1.);
 }`)
 gl.linkProgram(pg);if(!gl.getProgramParameter(pg,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pg))
 gl.useProgram(pg)
 const vertices=new Float32Array(m.length/10*21)
 for(let t=0,i=0,k=0;t<m.length;t+=10,k+=4)for(let j=0;j<9;j+=3){
  for(let q=0;q<3;q++)vertices[i++]=m[t+j+q]
  for(let q=0;q<4;q++)vertices[i++]=colors[k+q]
 }
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW)
 for(let i of [0,1]){gl.vertexAttribPointer(i,3+i,gl.FLOAT,false,28,12*i);gl.enableVertexAttribArray(i)}
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 for(let f of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,f,gl.NEAREST)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.R32F,S,S,0,gl.RED,gl.FLOAT,map)
 gl.enable(gl.DEPTH_TEST)
 let loc=k=>gl.getUniformLocation(pg,k)
 return (c,w,h)=>{
  let {right,up,fwd,f}=basis(c)
  gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.uniform3f(loc('eye'),c.x,c.y,c.z)
  gl.uniform3fv(loc('r'),right);gl.uniform3fv(loc('u'),up);gl.uniform3fv(loc('v'),fwd)
  gl.uniform2f(loc('scale'),2*f*h/w,2*f)
  gl.drawArrays(gl.TRIANGLES,0,vertices.length/7)
 }
}
