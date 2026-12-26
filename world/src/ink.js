// The ink-and-wash renderer. 1) sun shadow map  2) flat colour + pen marks, plus normal/depth/object buffers  3) outlines, paper and grain.
import * as THREE from 'three';
import { S, SINP, COSP } from './kit.js';
export const STYLE = { line: 1.35, wobble: 1.5, marks: 1, shade: 1, wash: 1, paper: 1, sunTurn: 0, sunHeight: 53 };
const NOISE = /* glsl */`
float h21(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec2 h22(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.xx+q.yz)*q.zy); }
vec3 h33(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.xxy+p.yxx)*p.zyx); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y); }
float fbm(vec2 p){ return vn(p)*.55+vn(p*2.03+7.)*.28+vn(p*4.1+3.)*.17; }
float vn3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); float a=0.; for(int k=0;k<8;k++){ vec3 o=vec3(k&1,(k>>1)&1,(k>>2)&1); vec3 w=mix(1.-f,f,o); a+=w.x*w.y*w.z*h33(i+o).x; } return a; }`;
const VERT = /* glsl */`
in vec3 aCol; in vec4 aMeta, aCard; uniform vec3 uRight,uUp; out vec3 vP,vN,vCol; out vec4 vM; out vec2 vUv; out float vD;
void main(){ vec4 w=modelMatrix*vec4(position,1.); w.xyz+=uRight*aCard.x+uUp*aCard.y; vP=w.xyz; vN=mat3(modelMatrix)*normal; vCol=aCol; vM=aMeta; vUv=aCard.zw; vec4 v=viewMatrix*w; vD=-v.z; gl_Position=projectionMatrix*v; }`;
const LEAFCUT = /* glsl */`
float leafEdge(vec2 u,float r,float ex){ if(ex<.5){ float q=r*40.; mat2 m=mat2(cos(q),-sin(q),sin(q),cos(q)); u=m*u; return .46*(1.-u.x*u.x*1.05)*(1.-.25*u.x)-abs(u.y); } float a=atan(u.y,u.x)+r*40.; return .74+.22*abs(sin(a*2.5+sin(a*3.+r*9.)*.4))-length(u); }`;

const FRAG = /* glsl */`precision highp float; precision highp int;
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; layout(location=2) out vec4 o2;
in vec3 vP,vN,vCol; in vec4 vM; in vec2 vUv; in float vD;
uniform sampler2D uSdf,uShadow; uniform vec4 uSdfBox; uniform mat4 uSunM; uniform vec3 uSun; uniform float uMarks,uShade,uWash,uTime,uPx;
${NOISE}${LEAFCUT}
uniform float uPersp,uDpr,uDet,uSnow,uBiome,uRS,uBias; uniform vec3 uShadeC,uRock; float gPx,gI,gF;
#define IPX gI
float aa(float d,float w){ float f=gPx*1.3; return 1.-smoothstep(w-f*.6,w+f*.6,d); }
// round pen dots
float dots(vec2 p,float f,float r,float keep){ p*=f; vec2 i=floor(p); vec2 h=h22(i); if(h21(i+91.)>keep) return 0.; float d=length((fract(p)-.2-.6*h)/f); return aa(d,r); }
float dots3(vec3 p,float f,float r,float keep){ p*=f; vec3 i=floor(p),h=h33(i); if(h33(i+17.).y>keep) return 0.; return aa(length((fract(p)-.2-.6*h)/f),r); }
float vor2(vec2 p,out float id){ vec2 n=floor(p),f=fract(p),mr; float a=9.; vec2 mg; for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ vec2 g=vec2(i,j),r=g+.1+.8*h22(n+g)-f; float d=dot(r,r); if(d<a){a=d;mr=r;mg=g;} } id=h21(n+mg+5.); float b=9.; for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){ vec2 g=mg+vec2(i,j),r=g+.1+.8*h22(n+g)-f; if(dot(mr-r,mr-r)>1e-5) b=min(b,dot(.5*(mr+r),normalize(r-mr))); } return b; }
float vor3(vec3 p){ vec3 n=floor(p),f=fract(p); float a=9.,b=9.; for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ vec3 g=vec3(i,j,k),r=g+h33(n+g)-f; float d=dot(r,r); if(d<a){b=a;a=d;}else b=min(b,d); } return sqrt(b)-sqrt(a); }
float sunlit(vec3 p,vec3 n,float push){ vec4 q=uSunM*vec4(p+n*.05+uSun*push,1.); vec3 c=q.xyz*.5+.5; if(c.x<0.||c.x>1.||c.y<0.||c.y>1.) return 1.; float s=0.; for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++) s+=step(c.z-uBias,texture(uShadow,c.xy+vec2(i,j)*.00022).r); return smoothstep(.3,.7,s/9.); }
#define SHADE uShadeC
void main(){
  vec3 N=normalize(vN),P=vP,c=vCol; int m=int(vM.x+.5); float id=vM.y,r=vM.z,ex=vM.w,ink=0.,str=1.,flag=0.,lit; vec2 w=P.xz;
  float ndl=dot(N,uSun); gPx=uPersp>.5?uPx*vD:uPx; gI=uPersp>.5?gPx*uDpr:.0213; gF=uPersp>.5?1.-smoothstep(uDet,uDet*2.6,vD):1.;
  if(m==0&&uBiome>.5){ // ---------------- open ground in the other places: vertex colour plus grain
    float f=fbm(w*.35),n=vn(w*3.)-.5; id=1.; str=0.; lit=sunlit(P,N,0.)*smoothstep(-.02,.06,ndl+n*.05);
    if(N.y+n*.12*gF<.74){ id=6.; str=.8; vec3 q=P*uRS; c=mix(uRock,c*vec3(.86,.80,.88),smoothstep(uDet,uDet*1.8,vD))*mix(1.,.9,smoothstep(.5,.55,vn3(q*1.3))); float v=vor3(q*vec3(.9,.55,.9)); float vw=v/max(length(vec2(dFdx(v),dFdy(v)))/gPx,.2); ink=aa(vw,gI*.8*smoothstep(.35,.5,vn3(q*.9+3.)))*gF; lit=smoothstep(.0,.05,ndl+n*.16*gF-.12)*sunlit(P,N,.03); }
    else { c=mix(c,c*vec3(.93,.93,.95),smoothstep(.5,.54,f)*uWash*.8); c=mix(c,c*vec3(.94,.95,.98),smoothstep(.58,.7,fbm(w*.9+12.))*uWash*.8); ink=dots(w,uBiome>2.5?1.2:1.9,gI*.75,.2)*gF;
      if(uBiome>2.5&&uBiome<3.5){ float pid; float v=vor2(w*.16+(vn(w*.9)-.5)*.16,pid); c*=mix(.95,1.03,pid); ink=max(ink,aa(v/.16,gI*.6)*step(.4,vn(w*.5+4.))*gF); }
      float t=vn(vec2(w.x*.55,w.y*2.1)); ink=max(ink,aa(abs(t-.5)/max(length(vec2(dFdx(t),dFdy(t)))/gPx,.15),gI*.5)*smoothstep(.70,.76,vn(w*.32+9.))*gF); }
  } else if(m==0){ // ---------------- ground: grass, path, water, soil, sand, bank
    vec4 d=texture(uSdf,(w-uSdfBox.xy)/uSdfBox.zw); float n1=fbm(w*2.1)-.5,n2=vn(w*8.)-.5,e=n1*.2+n2*.09; float gaps=smoothstep(.36,.5,vn(w*3.3+40.));
    lit=sunlit(P+vec3(n2*.05,0.,n1*.06),N,0.)*smoothstep(-.02,.06,ndl); id=1.; str=0.; float stream=smoothstep(-1.,-6.,P.x);
    bool bar=d.a+e*.8<0., water=d.g+e*.45<0.&&!bar;
    if(water){ id=2.; str=1.;
      vec3 a=mix(vec3(.31,.61,.50),vec3(.27,.56,.49),stream); float f=fbm(vec2(w.x*.5,w.y*1.6)+uTime*.05);
      a=mix(a,a*vec3(.72,.86,.92),smoothstep(.5,.56,f)*.75*uWash); a=mix(a,vec3(.44,.68,.53),smoothstep(.6,.66,fbm(w*.7+20.))*.55*(1.-stream));
      a=mix(a,vec3(.84,.71,.47),smoothstep(.95,-.05,d.a+n1*.5)*.8); a=mix(a,vec3(.60,.70,.47),smoothstep(-.55,.1,d.g+n1*.3)*.45*step(1.,P.x)); c=a;
      if(N.y<.86){ float q=d.g*7.+vn(w*vec2(3.,1.))*1.; float l=abs(fract(q)-.5); ink=aa(l/7.,IPX*.55)*step(.3,vn(vec2(floor(q)*3.,P.y*2.2+uTime*3.))); c=mix(c,vec3(.52,.74,.66),step(.62,vn(vec2(q*1.3,P.y*1.5+uTime*3.)))*.6); }
      else { float t=fbm(vec2(w.x*2.1,w.y*5.6)+vec2(uTime*.12,0.)); float wv=aa(abs(t-.5)/max(length(vec2(dFdx(t),dFdy(t)))/gPx,.4),IPX*.55)*smoothstep(.62,.7,vn(w*vec2(.9,2.1)+9.));
        float pid; float v=vor2(w*vec2(2.7,3.9)+n1,pid); float peb=smoothstep(.5,.6,vn(w*.8+3.))*smoothstep(-.12,-.3,d.g); peb*=mix(step(.72,vn(w*.45+31.)),1.,stream); c=mix(c,c*mix(.72,1.12,pid),peb*.8);
        ink=max(wv*.85,max(aa(v/3.3,IPX*.6)*peb*step(.42,vn(w*4.)),dots(w*vec2(1.,1.5),4.2,IPX*.7,.55*smoothstep(.35,.6,vn(w*.9+60.))))); }
    } else if(bar||(d.g+e*.4<.42+n1*.5&&N.z>.1&&P.x>-3.4&&d.r>.1)){ id=3.; str=.95; c=mix(vec3(.87,.71,.48),vec3(.80,.61,.41),smoothstep(.45,.6,fbm(w*1.3))*.6); ink=dots(w,5.5,IPX*.65,.4); if(!bar) str=mix(.35,1.,gaps); }
    else if(d.r+e*.75<0.){ id=4.; str=mix(.15,1.,gaps); c=mix(vec3(.88,.70,.53),vec3(.82,.61,.45),smoothstep(.46,.58,fbm(w*1.6))*.7*uWash); float near=smoothstep(-.3,-.05,d.r); ink=max(dots(w,8.5,IPX*.62,.12+near*.3),aa(abs(fbm(w*3.2)-.5)*.32,IPX*.4)*step(.66,vn(w*2.7+8.))); }
    else if(d.b+e*.5<0.){ id=5.; str=mix(.4,1.,gaps); vec2 g=vec2(w.x*.61+w.y*.79,w.x*.79-w.y*.61); float row=g.y*2.6+n1*.35; float t=abs(fract(row)-.5);
      c=mix(vec3(.68,.51,.34),vec3(.60,.43,.29),smoothstep(.22,.3,t)*.8); c=mix(c,c*.9,step(.55,fbm(w*1.1))); ink=max(aa(abs(t-.27)/2.6,IPX*.5)*step(.55,vn(vec2(g.x*5.,floor(row)*7.))),dots(w,6.5,IPX*.7,.38)); }
    else if(N.y<.48){ id=6.; str=.7; c=vec3(.70,.64,.50); ink=0.; }
    else { float f=fbm(w*.33),g=fbm(w*.8+30.); c=vec3(.872,.805,.305); c=mix(c,vec3(.815,.75,.24),(smoothstep(.50,.53,f)*.45+smoothstep(.50,.66,f)*.4)*uWash); c=mix(c,vec3(.91,.85,.40),smoothstep(.55,.6,g)*.4*uWash); c=mix(c,vec3(.74,.72,.23),smoothstep(.68,.71,g)*.35*uWash); ink=dots(w,3.2,IPX*.75,.16); }
  } else if(m==1){ // ---------------- rock
    float n=vn3(P*2.2+r*9.)-.5; float t=ndl+n*.2-.33; lit=smoothstep(.0,.045,t)*sunlit(P,N,.03);
    vec3 q=P*uRS+r*31.; float f=vn3(q*1.1)*.6+vn3(q*2.7)*.4; c*=mix(1.,.93,smoothstep(.5,.55,f)*uWash); c=mix(c,c*vec3(.90,.95,1.02),smoothstep(.56,.66,f)*.4*uWash); c=mix(c,c*vec3(.84,.87,.90),smoothstep(.2,.1,t)*.5*uWash);
    vec3 z=q*vec3(.62,.95,.62)+(vec3(vn3(q*2.3),vn3(q*2.3+7.),vn3(q*2.3+13.))-.5)*.35; float v=vor3(z); float mask=smoothstep(1.-ex,1.1-ex,vn3(q*.85+3.)*1.25-.12);
    float vw=v/max(length(vec2(dFdx(v),dFdy(v)))/gPx,.5*uRS); ink=aa(vw,IPX*.95*mask*(.5+vn3(q*3.)*.7))*step(.05,mask); ink=max(ink,dots3(P,5.2*max(uRS,.45),IPX*.85,.5+.35*(1.-lit))*gF); if(ndl<-.42) c*=vec3(.80,.84,.88);
  } else if(m==2){ // ---------------- leaves
    float edge=leafEdge(vUv,r,ex); bool card=abs(vUv.x)+abs(vUv.y)>0.; if(card&&edge<0.) discard; if(!card) edge=1.;
    bool sm=ex>.5; float t=ndl*.95+(r-.5)*(sm?.6:.95)-(sm?.27:.16); lit=step(.12,t)*mix(.0,1.,sunlit(P,N,1.7)); vec3 hi=c, md=c*vec3(.70,.80,.60), lo=c*vec3(.34,.48,.55);
    vec2 u=vUv*2.6+r*50.; vec2 ui=floor(u); float sp=step(length(fract(u)-.25-.5*h22(ui)),.27)*step(.45,h21(ui+3.)); c=t>.42?hi:t>.1?mix(hi,md,step(.42,fract(r*17.))):lo; if(ex>.5) c=mix(c,c*1.22+vec3(.05,.05,.02),sp*(t>.12?.85:.25)*step(t,2.));
    if(!card&&(sm||ex<.1)) c=lo; lit=mix(.35,1.,sunlit(P,N,1.7)); vec2 dir=normalize(vec2(.6+fract(r*7.)-.5,-.8)); ink=step(edge,sm?.15:.10)*step(sm?.3:-.2,dot(normalize(vUv+1e-4),dir))*step(sm?mix(.8,.55,1.-smoothstep(-.1,.4,ndl)):.22,fract(r*23.)); ink*=float(card);
  } else if(m==3){ lit=1.; ink=1.; str=0.; }
  else if(m==5){ lit=smoothstep(.0,.05,ndl)*sunlit(P,N,.04); flag=1.; c*=mix(.86,1.08,r); vec2 u=vUv; ink=aa(abs(u.y*.5-(vn(vec2(u.x*2.+r*20.,3.))-.5)*.3-(r-.5)*.4)*.16,IPX*.35)*step(.6,vn(vec2(u.x*3.,r*50.))); }
  else if(m==6){ flag=1.; lit=smoothstep(.0,.05,ndl)*sunlit(P,N,.04); if(N.y>.5){ vec2 g=vec2(w.x*.61+w.y*.79,w.x*.79-w.y*.61); float row=g.y*3.; float zz=abs(fract(g.x*2.6+h21(vec2(floor(row),2.)))-.5)*.55; float t=fract(row)-zz-.25; ink=aa(abs(t)/3.,IPX*.6)*step(.22,vn(g*3.)); c=mix(c,c*vec3(.74,.84,.62),step(0.,t)*.55); } else { c*=vec3(.80,.86,.62); float q=(w.x*1.2-w.y*.7)*7.; ink=aa(abs(fract(q+vn(P.xy*3.)*.8)-.5)/7.,IPX*.6)*step(.3,vn(vec2(floor(q),P.y*2.))); } }
  else if(m==7){ // ---------------- built surfaces: seams, bolts, run-off stains, patched plates
    flag=1.; int k=int(ex+.5); vec2 u=vUv; vec2 sz=k==1?vec2(3.1,2.3):k==2?vec2(1.7,1.25):k==3?vec2(.95,.46):k==4?vec2(3.,.24):k==6?vec2(.85,7.):vec2(6.5,4.2); float row=floor(u.y/sz.y); float off=k==6?0.:h21(vec2(row,r*77.))*sz.x; vec2 g=vec2((u.x+off)/sz.x,u.y/sz.y),ce=floor(g),fr=fract(g); float h=h21(ce+r*31.);
    vec2 ed=min(fr,1.-fr)*sz; float keep=k==3?.25:k==5?.6:k==1?.42:.3; float s1=aa(ed.x,gI*.45)*step(keep,vn(vec2(ce.x*5.+r*9.,u.y*.6))),s2=aa(ed.y,gI*.45)*step(keep,vn(vec2(u.x*.45,ce.y*7.+r*9.))); ink=max(s1,s2)*.85*gF;
    if(k==2) ink=max(ink,aa(length(ed-.13),gI*.7)*step(.55,h)*gF); lit=smoothstep(.0,.03,ndl)*sunlit(P,N,.04);
    c*=k==3||k==4?mix(.88,1.07,h):1.; c=mix(c,c*(h>.95?.84:1.10),step(k==3?2.:.9,h)*uWash); float st=smoothstep(.56,.82,vn(vec2(u.x*1.5+r*40.,u.y*.13)))*smoothstep(.3,.6,vn(vec2(u.x*5.,u.y*.4))); if(abs(N.y)<.7) c*=1.-.17*st*uWash; c=mix(c,c*vec3(.92,.93,.95),smoothstep(.5,.56,fbm(P.xz*.2+P.y*.23+r*9.))*uWash);
    float cr=vn(u*.33+r*20.); if(k==1||k==5||k==3) ink=max(ink,aa(abs(cr-.5)/max(length(vec2(dFdx(cr),dFdy(cr)))/gPx,.08),gI*.6)*smoothstep(.70,.76,vn(u*.21+r*50.))*gF); c*=mix(.86,1.,smoothstep(.08,.45,ndl)); }
  else if(m==8){ lit=ex>.5?1.:mix(.55,1.,sunlit(P,N,.1)); if(ex<.5) c=mix(c,vec3(.55,.70,.78),step(.62,fract((vUv.x+vUv.y)*.55+r))*.55); else c=mix(c,c*vec3(1.,.8,.55),step(.5,fract(vUv.y*1.2+r))*.5); }
  else { flag=ex; if(ex>1.5) str=.3; float n=vn3(P*4.+r*9.)-.5; lit=smoothstep(.0,.06,ndl+n*.14)*sunlit(P,N,.03); c*=mix(.93,1.05,r); }
  if(uSnow>.5&&(m==1||m==7||m==5||(m==4&&ex>.5&&ex<1.5))&&N.y>.5){ float sn=fbm(w*(m==1?.5:.8)+3.)+(N.y-.75)*.5-(m==1?.22:m==7?.47:.5); if(sn>0.){ c=vec3(.95,.965,.98); ink=0.; id=3.; str=.75; flag=0.; lit=smoothstep(.0,.05,ndl)*sunlit(P,N,.03); } }
  vec3 sh=m==0&&id==2.?vec3(.45,.60,.60):SHADE; c*=mix(vec3(1.),mix(sh,vec3(1.),lit),uShade);
  o0=vec4(c,ink*uMarks); o1=vec4(N,vD); o2=vec4(id,str,flag,1.);
}`;

const INK = /* glsl */`precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D t0,t1,t2; uniform vec2 uRes,uPan; uniform float uK,uLine,uWobble,uPaper,uPersp,uHor,uAsp,uYaw,uFov,uCloud,uTime; uniform vec3 uSky0,uSky1,uHazeC,uCloudC; uniform vec2 uHaze; ${NOISE}
void main(){
  vec2 px=vUv*uRes/uK+uPan; // position on the drawing, in drawing pixels
  vec2 wob=(vec2(fbm(px*.035),fbm(px*.035+50.))-.5)*2.6+(vec2(vn(px*.16),vn(px*.16+20.))-.5)*.9; vec2 uv=vUv+wob*uWobble*uK/uRes;
  vec4 a=texture(t0,uv),n=texture(t1,uv),g=texture(t2,uv); float rad=uLine*(.55+.95*vn(px*.022+9.))*pow(uK,.86); if(uPersp>.5) rad*=clamp(uHaze.x/max(n.w,1.),.42,1.05); float e=0., dz=uPersp>.5?n.w*.05+.6:1.1; vec3 blur=a.rgb;
  for(int i=0;i<12;i++){ float an=float(i)*.5236; vec2 q=uv+vec2(cos(an),sin(an))*rad*(i%2==0?1.:.62)/uRes; vec4 G=texture(t2,q),M=texture(t1,q); float s=0.;
    if(abs(G.x-g.x)>.5) s=g.z>1.5?.12:G.z>1.5?.22:max(G.y,g.y); else if(g.z<1.5) { if(g.z>.5&&dot(M.xyz,n.xyz)<.75) s=.8; if(g.x>9.&&abs(M.w-n.w)>dz) s=1.; } e+=s; }
  e=smoothstep(.06,.36,e/12.); float ink=max(e,a.a*.92);
  vec3 c=a.rgb;
  if(g.a<.5){ float y=(uv.y-uHor); vec2 q=vec2((uv.x-.5)*uAsp,y)*uFov+vec2(-uYaw*1.1,0.); c=mix(uSky1,uSky0,smoothstep(0.,.62,y+(vn(px*.012)-.5)*.05)); c*=1.+(fbm(px*vec2(.006,.03))-.5)*.06;
    if(uCloud>0.){ vec2 k=q*vec2(3.1,4.2)+4.; float b=0.,w=.5; vec2 z=k; for(int i=0;i<5;i++){ b+=w*abs(vn(z)*2.-1.); z=z*2.05+3.; w*=.5; } float d=(.03+.34*smoothstep(-.05,.55,q.x+uYaw*1.1)*uCloud+.10*vn(k*.45+11.)+b*.42-.06-y*.95)*.8; vec2 z2=k+vec2(-.22,.26); float b2=0.; w=.5; for(int i=0;i<4;i++){ b2+=w*abs(vn(z2)*2.-1.); z2=z2*2.05+3.; w*=.5; } float m=smoothstep(.0,.012,d); vec3 cc=mix(uCloudC*vec3(.76,.83,.88),uCloudC,smoothstep(-.02,.03,b-b2+.035)); cc=mix(cc,uSky1,smoothstep(.12,0.,y)*.6); c=mix(c,cc,m); } }
  else if(uHaze.y>0.){ float f=1.-exp(-max(0.,n.w-uHaze.x*1.25)*uHaze.y); c=mix(c,uHazeC,f); ink*=1.-f*.85; }
  float paper=fbm(px*vec2(.018,.022)); c*=1.+(paper-.5)*.09*uPaper; float fib=vn(px*vec2(.09,.75))*.6+vn(px*vec2(.5,.9)+30.)*.4; c*=1.+(fib-.5)*.085*uPaper; c=mix(c,c*vec3(1.01,.985,.93),.5*uPaper);
  c=mix(c,vec3(.075,.09,.095),ink*(.93+.07*fib)); o=vec4(c,1.);
}`;

export class InkRenderer {
  constructor(canvas) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true }); this.r.autoClear = true; this.r.setClearColor(0, 0);
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 160); this.sunCam = new THREE.OrthographicCamera(-34, 34, 34, -34, 1, 120); this.scene = new THREE.Scene();
    this.shadow = new THREE.WebGLRenderTarget(4096, 4096, { depthTexture: new THREE.DepthTexture(4096, 4096, THREE.FloatType) }); this.shadow.texture.minFilter = THREE.NearestFilter;
    this.g = new THREE.WebGLRenderTarget(4, 4, { count: 3, type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); this.g.textures[0].minFilter = this.g.textures[0].magFilter = THREE.LinearFilter;
    this.u = { uRight: { value: new THREE.Vector3(1, 0, 0) }, uUp: { value: new THREE.Vector3(0, 1, 0) }, uSdf: { value: null }, uSdfBox: { value: new THREE.Vector4() }, uShadow: { value: this.shadow.depthTexture }, uSunM: { value: new THREE.Matrix4() }, uSun: { value: new THREE.Vector3() }, uMarks: { value: 1 }, uShade: { value: 1 }, uWash: { value: 1 }, uTime: { value: 0 }, uPx: { value: .02 }, uPersp: { value: 0 }, uDpr: { value: 1 }, uDet: { value: 60 }, uSnow: { value: 0 }, uBiome: { value: 0 }, uRS: { value: 1 }, uBias: { value: .0007 }, uShadeC: { value: new THREE.Color() }, uRock: { value: new THREE.Color() } };
    const sh = { glslVersion: THREE.GLSL3, uniforms: this.u, vertexShader: VERT, side: THREE.DoubleSide };
    this.mat = new THREE.ShaderMaterial({ ...sh, fragmentShader: FRAG }); this.depthMat = new THREE.ShaderMaterial({ ...sh, fragmentShader: `precision highp float; out vec4 o; in vec4 vM; in vec2 vUv; ${LEAFCUT} void main(){ if(vM.x>1.5&&vM.x<2.5&&abs(vUv.x)+abs(vUv.y)>0.&&leafEdge(vUv,vM.z,vM.w)<0.) discard; o=vec4(1.); }` });
    this.iu = { t0: { value: this.g.textures[0] }, t1: { value: this.g.textures[1] }, t2: { value: this.g.textures[2] }, uRes: { value: new THREE.Vector2() }, uPan: { value: new THREE.Vector2() }, uK: { value: 1 }, uLine: { value: 1 }, uWobble: { value: 1 }, uPaper: { value: 1 }, uPersp: this.u.uPersp, uHor: { value: 0 }, uAsp: { value: 1 }, uYaw: { value: 0 }, uFov: { value: 1 }, uCloud: { value: 0 }, uTime: this.u.uTime, uSky0: { value: new THREE.Color() }, uSky1: { value: new THREE.Color() }, uHazeC: { value: new THREE.Color() }, uCloudC: { value: new THREE.Color() }, uHaze: { value: new THREE.Vector2(60, 0) } };
    this.pcam = new THREE.PerspectiveCamera(30, 1, .5, 1500); this.look({});
    this.post = new THREE.Scene(); const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: this.iu, vertexShader: 'out vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: INK, depthTest: false })); q.frustumCulled = false; this.post.add(q); this.flat = new THREE.Camera(); this.strokes = null; this.sunKey = '';
  }
  size(w, h) { this.w = w; this.h = h; const d = Math.max(1.5, Math.min(2, devicePixelRatio)); this.r.setPixelRatio(d); this.r.setSize(w, h); this.g.setSize(Math.round(w * d), Math.round(h * d)); this.iu.uRes.value.set(Math.round(w * d), Math.round(h * d)); this.d = d; }
  // Everything that makes a place feel like itself: sky, haze, shadow tint, sun, ground type
  look(o) {
    const l = this.lk = { sky: ['#d8ca4b', '#d8ca4b'], cloud: 0, cloudCol: '#fbf6e6', haze: 0, hazeCol: '#d8ca4b', ref: 60, shade: [.385, .505, .615], snow: 0, biome: 0, rock: '#b9ab90', rockScale: 1, detail: 60, sun: null, ext: 34, center: [0, 0, 0], ...o }, { u, iu } = this, C = (t, h) => t.value.setRGB(...[1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255));
    C(iu.uSky0, l.sky[0]); C(iu.uSky1, l.sky[1]); C(iu.uHazeC, l.hazeCol); C(iu.uCloudC, l.cloudCol); C(u.uRock, l.rock); u.uShadeC.value.setRGB(...l.shade); iu.uCloud.value = l.cloud; iu.uHaze.value.set(l.ref, l.haze); u.uSnow.value = l.snow; u.uBiome.value = l.biome; u.uRS.value = l.rockScale; u.uDet.value = l.detail;
    const s = this.sunCam, R = l.ext * 4; s.left = s.bottom = -l.ext; s.right = s.top = l.ext; s.far = R; s.updateProjectionMatrix(); u.uBias.value = Math.max(.08, l.ext * .0028) / R; this.sunKey = '';
  }
  // view: {x,z} world point at screen centre, zoom = screen px per drawing px, yaw
  render(view, style, time, shadowDirty) {
    const { u, iu, lk } = this, P = view.dist > 0, cam = this.lastCam = P ? this.pcam : this.cam, sinp = P ? Math.sin(view.pitch) : SINP, cosp = P ? Math.cos(view.pitch) : COSP, cy = Math.cos(view.yaw), sy = Math.sin(view.yaw), right = new THREE.Vector3(cy, 0, -sy), back = new THREE.Vector3(sy * cosp, sinp, cy * cosp), up = new THREE.Vector3(-sy * sinp, cosp, -cy * sinp), k = S * view.zoom;
    if (P) { cam.fov = view.fov; cam.aspect = this.w / this.h; const D = view.dist * Math.max(1, view.frame / cam.aspect); cam.position.set(view.x, view.y, view.z).addScaledVector(back, D); if (view.floorY !== undefined) cam.position.y = Math.max(cam.position.y, view.floorY); cam.up.set(0, 1, 0); cam.lookAt(view.x, view.y, view.z); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); const f = new THREE.Vector3(); cam.getWorldDirection(f); const th = Math.tan(cam.fov * Math.PI / 360); iu.uHor.value = .5 - Math.tan(Math.asin(f.y)) / (2 * th); iu.uAsp.value = cam.aspect; iu.uYaw.value = view.yaw; iu.uFov.value = 2 * th; right.setFromMatrixColumn(cam.matrixWorld, 0); up.setFromMatrixColumn(cam.matrixWorld, 1); }
    else { cam.left = -this.w / 2 / k; cam.right = -cam.left; cam.top = this.h / 2 / k; cam.bottom = -cam.top; cam.position.set(view.x, 0, view.z).addScaledVector(back, 70); cam.up.copy(up); cam.lookAt(view.x, 0, view.z); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
    u.uPersp.value = P ? 1 : 0; u.uDpr.value = this.d;
    const t = (166 + style.sunTurn) * Math.PI / 180, e = style.sunHeight * Math.PI / 180; // sun sits left of the page, slightly toward the viewer
    u.uSun.value.set(Math.cos(t) * Math.cos(e), Math.sin(e), .40 + Math.sin(t) * .3 * Math.cos(e)).normalize(); if (lk.sun) { const A = (lk.sun[0] + style.sunTurn) * Math.PI / 180, H = Math.max(8, Math.min(80, lk.sun[1] + style.sunHeight - STYLE.sunHeight)) * Math.PI / 180; u.uSun.value.set(Math.cos(A) * Math.cos(H), Math.sin(H), Math.sin(A) * Math.cos(H)); }
    const key = style.sunTurn + '/' + style.sunHeight;
    if (shadowDirty || key !== this.sunKey) {
      this.sunKey = key; const s = this.sunCam; s.position.set(...lk.center).addScaledVector(u.uSun.value, lk.ext * 2); s.up.set(0, 1, 0); s.lookAt(...lk.center); s.updateMatrixWorld(); u.uSunM.value.multiplyMatrices(s.projectionMatrix, s.matrixWorldInverse);
      u.uRight.value.setFromMatrixColumn(s.matrixWorld, 0); u.uUp.value.setFromMatrixColumn(s.matrixWorld, 1); u.uShadow.value = null; if (this.strokes) this.strokes.visible = false; this.scene.overrideMaterial = this.depthMat; this.r.setRenderTarget(this.shadow); this.r.render(this.scene, s); this.scene.overrideMaterial = null; if (this.strokes) this.strokes.visible = true; u.uShadow.value = this.shadow.depthTexture;
    }
    u.uRight.value.copy(right); u.uUp.value.copy(up); u.uMarks.value = style.marks; u.uShade.value = style.shade; u.uWash.value = style.wash; u.uTime.value = time; u.uPx.value = P ? 2 * Math.tan(view.fov * Math.PI / 360) / (this.h * this.d) : 1 / (k * this.d);
    this.r.setRenderTarget(this.g); this.r.render(this.scene, cam);
    iu.uK.value = P ? this.d * Math.max(.8, Math.min(1.3, this.h / 950)) : view.zoom * this.d; iu.uLine.value = style.line; iu.uWobble.value = style.wobble; iu.uPaper.value = style.paper; const c = new THREE.Vector3(view.x, 0, view.z); iu.uPan.value.set(c.dot(right) * S - this.w / 2 / view.zoom + 5000, c.dot(up) * S - this.h / 2 / view.zoom + 5000);
    if (P) iu.uPan.value.set(5000, 5000);
    this.r.setRenderTarget(null); this.r.render(this.post, this.flat);
  }
}
