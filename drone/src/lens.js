// Focus blur for the prototype: the same lens as the city's. The picture is taken into a texture with its depth, then what lies beyond
// the sharp zone melts into soft discs. With no blur asked for, the scene is drawn straight to the screen and costs nothing extra.
import * as T from 'three';
export function createLens(gl) {
  let shot = null; const size = new T.Vector2(), M = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, d: { value: null }, res: { value: size }, near: { value: .05 }, far: { value: 1000 }, lens: { value: 0 }, sharp: { value: 1 } },
    vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: `varying vec2 u; uniform sampler2D t,d; uniform vec2 res; uniform float near,far,lens,sharp;
float inv(vec2 p){ float z=texture2D(d,p).x; return (far-z*(far-near))/(far*near); }
float widest(){ return min(.03,lens/sharp)*res.y; }
float coc(vec2 p){ return min(max(0.,1./sharp-inv(p))*lens*res.y,widest()); }
bool good(vec3 c){ float l=c.r+c.g+c.b; return l>=0.&&l<3e4; } // a broken pixel must not be smeared into a black disc
void main(){ vec3 me=texture2D(t,u).rgb; bool fine=good(me); float mc=coc(u),R=widest(); if(fine&&mc<.6){ gl_FragColor=vec4(me,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  return; }
  vec3 sum=vec3(0.); float ws=0.,cov=0.,spin=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  for(int i=0;i<12;i++){ float k=sqrt((float(i)+.5)/12.),a=float(i)*2.39996+spin*6.283; vec2 q=clamp(u+vec2(cos(a),sin(a))*k*R/res,vec2(0.),vec2(1.)); vec3 c=texture2D(t,q).rgb; if(!good(c)) continue; float sc=coc(q),w=smoothstep(k*R-1.5,k*R+1.5,sc),W=w/max(sc*sc,1.); sum+=c*W; ws+=W; cov+=w*R*R/max(sc*sc,R*R*.04)/12.; }
  float b=max(clamp(cov*1.3,0.,1.)*smoothstep(0.,.35,cov+mc),smoothstep(.6,2.2,mc)); vec3 col=ws>0.?(fine?mix(me,sum/ws,b):sum/ws):fine?me:vec3(.9); gl_FragColor=vec4(col,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` }), quad = new T.Mesh(new T.PlaneGeometry(2, 2), M), stage = new T.Scene(), cam = new T.Camera(); quad.frustumCulled = false; stage.add(quad);
  return { on: true, render(scene, eye, lens, sharp) { if (!lens || !this.on) return gl.render(scene, eye); gl.getDrawingBufferSize(size);
    if (!shot || shot.width !== size.x || shot.height !== size.y) { shot?.depthTexture.dispose(); shot?.dispose(); shot = new T.WebGLRenderTarget(size.x, size.y, { colorSpace: T.SRGBColorSpace, samples: 2, depthTexture: new T.DepthTexture(size.x, size.y, T.UnsignedIntType) }); }
    gl.setRenderTarget(shot); gl.render(scene, eye); gl.setRenderTarget(null); const U = M.uniforms; U.t.value = shot.texture; U.d.value = shot.depthTexture; U.near.value = eye.near; U.far.value = eye.far; U.lens.value = Math.abs(lens); U.sharp.value = sharp; gl.render(stage, cam); } }; }
