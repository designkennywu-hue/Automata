// Shared pieces first, then one pair per kind of thing.
export const COMMON = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DShadow;
uniform mat4 VP, SP; uniform vec3 eye, sun, sunC, skyC, horC; uniform float night, time, camCave; uniform vec4 wells[7];
uniform sampler2D HT, EX, coarse, clipT, coarseU; uniform sampler2DShadow SH; uniform vec4 clipR; uniform float clipU, shOn;
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
vec2 wuv(vec2 p){return (p+vec2(21000.,18000.))/42000.;}
float hAt(vec2 p){return texture(HT,wuv(p)).r;}
float cv(vec2 p){return (texture(EX,wuv(p)).g*255.-128.)*2.;}
bool well(vec2 p){for(int i=0;i<7;i++)if(distance(p,wells[i].xy)<wells[i].z)return true;return false;}
`;
export const LIGHT = `
float shadow(vec3 p,vec3 n){if(shOn<.5)return 1.;vec4 q=SP*vec4(p+n*.9,1.);vec3 s=q.xyz*.5+.5;if(any(lessThan(s.xy,vec2(.002)))||any(greaterThan(s.xy,vec2(.998)))||s.z>1.)return 1.;float o=0.;for(int i=0;i<4;i++)o+=texture(SH,vec3(s.xy+(vec2(i&1,i>>1)-.5)/2048.,s.z-.0007));float e=max(abs(s.x-.5),abs(s.y-.5))*2.;return mix(o*.25,1.,smoothstep(.85,1.,e));}
float inCave(vec3 p){if(p.y>-45.||p.z>3050.||p.x>200.||p.x< -5000.)return 0.;return smoothstep(12.,-6.,cv(p.xz));}
vec3 sky(vec3 d){float e=clamp(d.y,0.,1.);vec3 c=mix(horC,skyC,pow(smoothstep(0.,.6,e),.6));float s=max(dot(d,sun),0.);c+=sunC*(.10*pow(s,8.)+.5*pow(s,300.))*(1.-night*.7);float cl=vn(d.xz/(d.y+.12)*2.1+time*.004)*.6+vn(d.xz/(d.y+.12)*5.3)*.3+vn(d.xz/(d.y+.12)*13.)*.1;c=mix(c,mix(horC,vec3(dot(sunC,vec3(.3))),.45),smoothstep(.52,.85,cl)*smoothstep(.0,.2,d.y)*.7);return c;}
vec3 lit(vec3 alb,vec3 n,vec3 p,float ao,float cave){float day=smoothstep(2250.,2850.,p.z),k=cave*(1.-day*.8);float d=max(dot(n,sun),0.);if(d>0.&&k<.99)d*=shadow(p,n);vec3 a=mix(horC*.55+vec3(.02),skyC*.9+horC*.25,n.y*.5+.5);vec3 up=alb*(sunC*d*(1.-cave)+a*ao*(1.-k));
 vec3 nn=mix(vec3(.9,.16,.55),vec3(.10,.55,.8),smoothstep(.35,.65,vn(p.xz/170.)));nn=mix(nn,vec3(1.,.5,.16),smoothstep(.55,.75,vn(p.xz/120.+40.)));float low=exp(-max(p.y+316.,0.)/42.);return up+alb*k*(nn*(.12+.75*low)*(.7+.3*n.y)+vec3(.035,.03,.06))*ao;}
vec3 fog(vec3 c,vec3 p,float cave){vec3 v=p-eye;float t=length(v);vec3 d=v/t;float a=1.-exp(-t*(.000045+.00006*exp(-max(min(p.y,eye.y),0.)/500.)));vec3 f=mix(horC,sky(vec3(d.x,max(d.y,.03),d.z)),.35);c=mix(c,f,a*(1.-cave*camCave));if(camCave>0.||cave>0.){float b=1.-exp(-t*.00075);vec3 q=mix(vec3(.10,.05,.17),vec3(.03,.12,.17),vn(p.xz/300.));c=mix(c,q,b*max(camCave*max(cave,step(p.y,0.)*.6),cave*.45));}return c;}
`;
export const TERV = COMMON + `layout(location=0) in vec3 g; uniform vec3 patch_; uniform float water; out vec3 P; out float ok;
void main(){vec2 p=patch_.xy+g.xy*patch_.z;float y;ok=1.;if(water>.5){y=-9000.;ivec2 q=ivec2((p+vec2(21000.,18000.))/20.);for(int j=-1;j<2;j++)for(int i=-1;i<2;i++)y=max(y,texelFetch(HT,clamp(q+ivec2(i,j),ivec2(0),ivec2(2099)),0).g);if(y< -3000.){ok=0.;y=-900.;}}else y=hAt(p)-g.z*patch_.z*.12;P=vec3(p.x,y,p.y);gl_Position=VP*vec4(P,1.);}`;
export const TERF = COMMON + LIGHT + `in vec3 P; in float ok; uniform float water; uniform sampler2D world; out vec4 O;
vec4 paint(vec2 p,float under){vec2 k=(p-clipR.xy)/clipR.zw;if(clipU==under&&all(greaterThan(k,vec2(.004)))&&all(lessThan(k,vec2(.996))))return texture(clipT,k);if(under>.5)return texture(coarseU,(p-vec2(-4600.,-100.))/4300.);return texture(coarse,(p-vec2(-7600.,-3750.))/15200.);}
void main(){vec3 V=normalize(eye-P);float t=distance(eye,P);
 if(water>.5){if(ok<.999)discard;vec2 q=P.xz/22.+time*.05;float f=exp(-t/900.);vec3 n=normalize(vec3((vn(q)-vn(q+vec2(.4,0)))*.5*f,1.,(vn(q+7.)-vn(q+vec2(7.,7.4)))*.5*f));float fr=.04+.96*pow(1.-max(dot(n,V),0.),5.);vec3 r=reflect(-V,n);r.y=abs(r.y);float dp=clamp((P.y-hAt(P.xz))/22.,0.,1.);vec3 b=mix(vec3(.10,.30,.32),vec3(.012,.07,.12),dp)*(skyC*1.6+sunC*.25);vec3 c=mix(b,sky(r),fr*.85);O=vec4(fog(c,P,0.),1.);return;}
 vec2 p=P.xz;float c0=cv(p);bool nearCave=p.x> -5000.&&p.x<200.&&p.y>0.&&p.y<3100.;if(nearCave&&c0<0.&&P.y< -52.&&P.y> -309.&&sin(p.x*.021)+sin(p.x*.0083)<1.35)discard;if(nearCave&&P.y> -20.&&well(p))discard;
 float e=t>4000.?40.:12.;vec3 n=normalize(vec3(hAt(p-vec2(e,0))-hAt(p+vec2(e,0)),2.*e,hAt(p-vec2(0,e))-hAt(p+vec2(0,e))));
 vec3 a=pow(texture(world,wuv(p)).rgb,vec3(2.2));float g=dot(a,vec3(.3,.6,.1));a=mix(vec3(g),a,.8)*.62;float dt=exp(-t/700.);
 bool city=abs(p.x)<7600.&&p.y> -3750.&&p.y<11350.;float wet=0.;if(city){vec4 q=paint(p,0.);if(q.a>.02){vec3 u=pow(q.rgb/max(q.a,.01),vec3(2.2));wet=smoothstep(.10,.2,q.b/max(q.a,.01)-q.r/max(q.a,.01)-.12);a=mix(a,u,q.a);}}
 float s=smoothstep(.80,.62,n.y);vec3 rock=mix(vec3(.23,.21,.19),vec3(.36,.33,.29),vn(vec2(P.y/9.+vn(p/40.)*2.,(p.x+p.y)/160.)))*(.72+.5*vn(vec2(p.x+p.y,P.y*2.)/7.));a=mix(a,rock,s);a*=1.+dt*.35*(vn(p/3.)-.5)+.18*(vn(p/45.)-.5);n=normalize(n+s*vec3(vn(P.xy/11.)-.5,0.,vn(P.zy/11.)-.5)*.9);
 vec3 c;if(wet>.4&&s<.3){vec2 q=p/14.+time*.05;vec3 m=normalize(vec3((vn(q)-.5)*.10*dt,1.,(vn(q+9.)-.5)*.10*dt));vec3 r=reflect(-V,m);r.y=abs(r.y);c=mix(vec3(.02,.09,.12)*(skyC*2.+sunC*.3),sky(r),.05+.95*pow(1.-max(dot(m,V),0.),5.)*.85);}else{c=lit(a,n,P,1.,0.);if(city&&s<.2)c+=a*night*vec3(1.,.62,.3)*(.25+.5*vn(p/26.));}
 O=vec4(fog(c,P,0.),1.);}`;
export const MESHV = COMMON + `layout(location=0) in vec3 pos; layout(location=1) in vec4 nor; layout(location=2) in vec4 col; layout(location=3) in vec2 uv; uniform mat4 M; out vec3 P,N; out vec2 U; flat out vec4 C; flat out float S;
void main(){P=pos;N=nor.xyz/127.;S=nor.w;C=col;U=uv/10.;gl_Position=VP*vec4(P,1.);}`;
export const INSV = COMMON + `layout(location=0) in vec3 pos; layout(location=1) in vec3 nor; layout(location=2) in vec3 ax; layout(location=3) in vec3 ay; layout(location=4) in vec3 az; layout(location=5) in vec4 at; layout(location=6) in vec4 col; out vec3 P,N; out vec2 U; flat out vec4 C; flat out float S;
void main(){vec3 q=pos;q.xz*=mix(1.,at.w,pos.y);P=at.xyz+ax*q.x+ay*q.y+az*q.z;N=normalize(ax*nor.x/max(dot(ax,ax),1e-4)+ay*nor.y/max(dot(ay,ay),1e-4)+az*nor.z/max(dot(az,az),1e-4));S=col.a>.75?40.:col.a>.45?41.:42.;C=vec4(col.rgb,0.);U=vec2(dot(P,normalize(vec3(-N.z,0.,N.x)+vec3(1e-4,0,0))),q.y*length(ay));gl_Position=VP*vec4(P,1.);}`;
export const MESHF = COMMON + LIGHT + `in vec3 P,N; in vec2 U; flat in vec4 C; flat in float S; out vec4 O;
vec3 neon(float k){return k<.2?vec3(1.,.12,.42):k<.4?vec3(.1,.8,1.):k<.58?vec3(1.,.42,.08):k<.72?vec3(1.,.78,.2):k<.86?vec3(.62,.25,1.):vec3(.25,1.,.6);}
void main(){vec3 n=normalize(N);vec3 V=normalize(eye-P);float t=distance(eye,P);if(dot(n,V)<0.&&S>49.)n=-n;float cave=C.a>.5?1.:inCave(P);if(S>49.5&&S<50.5&&(cv(P.xz)>2.||well(P.xz)))discard;
 vec3 a=pow(C.rgb,vec3(2.2)),em=vec3(0.);float ao=1.,nt=max(night,cave),wallD=smoothstep(900.,250.,t);float bid=h2(floor(C.rg*255.)+floor(P.xz/60.));
 if(S<20.&&abs(n.y)<.4){ // walls with windows
  float ww=3.,fh=3.3;vec2 lo=vec2(.24,.26),hi=vec2(.76,.78);float lp=.34;
  if(S==0.){ww=3.8;fh=3.1;lo=vec2(.32,.3);hi=vec2(.68,.74);lp=.3;}else if(S==3.){ww=1.7;fh=3.6;lo=vec2(.06,.14);hi=vec2(.94,.9);lp=.42;}else if(S==4.){ww=6.;fh=6.;lo=vec2(.15,.6);hi=vec2(.85,.85);lp=.15;}else if(S==5.){lp=0.;}else if(S==6.){ww=4.2;fh=4.2;lo=vec2(.3,.42);hi=vec2(.7,.56);lp=.16;}else if(S==7.){ww=3.6;lo=vec2(.34,.3);hi=vec2(.66,.72);lp=.4;}else if(S==8.){ww=2.4;lp=.55;}else if(S==9.){ww=7.;fh=3.4;lo=vec2(.03,.34);hi=vec2(.97,.8);lp=.3;}else if(S==11.){ww=2.;fh=3.;lo=vec2(.1,.2);hi=vec2(.9,.8);lp=.5;}
  vec2 q=vec2(U.x/ww,U.y/fh),i=floor(q),f=q-i;vec2 w=fwidth(q);vec2 m=smoothstep(lo-w,lo+w,f)*(1.-smoothstep(hi-w,hi+w,f));float win=m.x*m.y,area=(hi.x-lo.x)*(hi.y-lo.y);float far=smoothstep(.35,.9,max(w.x,w.y));
  float r=h2(i+bid*97.),on=step(r,lp);vec3 lc=mix(vec3(1.,.62,.28),vec3(.75,.86,1.),step(.78,h2(i.yx+3.)));if(S==8.||cave>.5)lc=mix(lc,neon(h2(i+9.)),.45);
  a*=.82+.3*vn(vec2(U.x/5.,P.y/14.)+bid*20.);a*=1.-.13*step(f.y,.07)*(1.-far)*wallD;a*=mix(.72,1.,smoothstep(0.,7.,U.y));
  float k=mix(win,area,far);vec3 gl=mix(vec3(.035,.045,.055),sky(reflect(-V,n))*.45,(.12+.6*pow(1.-max(dot(n,V),0.),3.))*(1.-cave));
  if(S==5.){a=mix(a,vec3(.08,.12,.05),smoothstep(.45,.75,vn(vec2(U.x/6.,U.y/11.)+bid*9.)));}
  float L=mix(on,lp,far)*k*nt;em+=lc*L*(.75+.8*h2(i*1.7));a=mix(a,vec3(0.),k*.96);em+=gl*k*(1.-on*nt);
  if((S==2.||S==8.)&&U.y<3.9&&U.y>.3){float g=step(.12,fract(U.x/5.+bid));vec3 sc=mix(vec3(1.,.72,.4),neon(h2(vec2(floor(U.x/5.+bid),bid*31.))),.5);em=mix(em,sc*g*(.1+1.5*nt),.9);}
  if(S==8.&&nt>.1){float ed=step(.93,fract(U.y/ (fh*6.)));em+=neon(bid)*ed*1.4*nt;}
 }else if(S==20.){ // signs
  float s=C.a>.5?1.:1.;vec2 q=U;float cw=1.9;vec2 i=floor(q/cw),f=fract(q/cw);vec2 g=floor(f*9.);float on=0.;if(g.x>0.&&g.x<8.&&g.y>0.&&g.y<8.){if(mod(g.y,3.)==1.)on=step(h2(i*7.+vec2(g.y,3.)+C.rg*99.),.72);if(mod(g.x,3.)==1.)on=max(on,step(h2(i*5.+vec2(9.,g.x)+C.gb*77.),.6));}float w=smoothstep(.12,.5,fwidth(q.x/cw)*2.);on=mix(on,.45,w);em=a*(on*2.6+.12)*(.35+nt);a*=.08;
 }else if(S==30.){ // road decks: U.x across, U.y along
  float w=C.a*0.;float x=abs(U.x);a=vec3(.055,.056,.06)*(1.+.3*vn(P.xz/4.));float hw=C.b*255.;float px=fwidth(U.x);float l=1.-smoothstep(.1,.1+px,abs(x-hw+1.4));l=max(l,(1.-smoothstep(.1,.1+px,abs(fract(U.x/3.6)-.5)*3.6-.0))*step(.6,fract(U.y/12.))*step(x,hw-2.5));a=mix(a,vec3(.6),l*.8*smoothstep(2500.,300.,t));em+=nt*vec3(1.,.55,.2)*.10*(.4+smoothstep(14.,0.,abs(fract(U.y/36.)-.5)*36.));if(hw<7.)a=vec3(.13,.12,.11);
 }else if(S==31.){a*=.8+.3*vn(P.xz/6.+P.y/5.);em+=nt*vec3(1.,.5,.18)*.05;
 }else if(S==21.){a*=.7+.45*vn(P.xz/3.);if(nt>.0)a*=.8;
 }else if(S==22.){a*=.75+.35*vn(vec2(P.x+P.z,P.y*3.)*1.3);
 }else if(S==32.){ // dressed stone in long courses
  float row=floor(P.y/3.2);vec2 b=vec2((P.x+P.z*.3)/7.+row*.5,P.y/3.2);vec2 f=fract(b),w=fwidth(b);float j=max(1.-smoothstep(.02,.02+w.x*1.5,f.x),1.-smoothstep(.06,.06+w.y*1.5,f.y));float far=smoothstep(.2,.6,w.y);a*=(.76+.4*h2(floor(b)))*(1.-.5*mix(j,.1,far));a*=.7+.5*vn(vec2(P.x/16.,P.y/46.));if(night>.2){float lamp=smoothstep(.985,1.,sin(P.x/9.))*smoothstep(.8,1.,sin(P.y/14.));em+=vec3(1.,.6,.25)*lamp*night;}
 }else if(S==40.){em=a*(.3+2.2*nt);a*=.2;}
 else if(S==41.||S==42.){a*=.8+.35*vn(P.xz/5.+P.y/4.);if(S==41.&&abs(n.y)<.3){vec2 q=vec2(U.x/3.4,U.y/3.4),i=floor(q),f=fract(q);float far=smoothstep(.35,.9,fwidth(q.y));float k=mix(step(.28,f.x)*step(f.x,.72)*step(.3,f.y)*step(f.y,.74),.19,far);float on=mix(step(h2(i+bid*7.),.3),.3,far);a*=1.-.8*k;em+=vec3(1.,.62,.3)*k*on*nt;}}
 else if(S>=50.){vec3 r=mix(vec3(.17,.15,.16),vec3(.33,.29,.27),vn(vec2(P.x+P.z,P.y*2.5)/19.))*(.7+.5*vn(P.xz/8.+P.y/6.));a=r;n=normalize(n+.7*(vec3(vn(P.xy/9.),vn(P.yz/9.),vn(P.zx/9.))-.5));ao=.8;}
 else if(S>20.)a*=.9;
 vec3 c=lit(a,n,P,ao,cave)+em;O=vec4(fog(c,P,cave),1.);}`;
export const DEPF = `#version 300 es
precision highp float;void main(){}`;
export const FLOORV = COMMON + `layout(location=0) in vec3 g; uniform vec3 patch_; out vec3 P; void main(){P=vec3(patch_.x+g.x*patch_.z,-316.,patch_.y+g.y*patch_.z);gl_Position=VP*vec4(P,1.);}`;
export const FLOORF = COMMON + LIGHT + `in vec3 P; out vec4 O;
void main(){vec2 p=P.xz;if(cv(p)>4.)discard;vec2 k=(p-clipR.xy)/clipR.zw;vec4 q;if(clipU>.5&&all(greaterThan(k,vec2(.004)))&&all(lessThan(k,vec2(.996))))q=texture(clipT,k);else q=texture(coarseU,(p-vec2(-4600.,-100.))/4300.);vec3 a=pow(q.rgb,vec3(2.2));vec3 V=normalize(eye-P);float t=distance(eye,P);float wet=smoothstep(.12,.2,q.b-q.r);
 vec3 c;vec3 nn=mix(vec3(1.,.15,.5),vec3(.1,.6,.9),smoothstep(.4,.6,vn(p/60.)));nn=mix(nn,vec3(1.,.55,.15),smoothstep(.55,.7,vn(p/45.+9.)));if(wet>.4){vec2 s=p/9.+time*.1;float f=vn(s)*vn(s*2.3+4.);c=vec3(.01,.03,.05)+nn*f*.5*pow(1.-max(V.y,0.),2.);}else{a*=.8+.4*vn(p/2.5);c=lit(a,vec3(0,1,0),P,1.,1.)+a*nn*.9*smoothstep(.4,.8,vn(p/18.))+nn*.05*pow(1.-max(V.y,0.),3.);}O=vec4(fog(c,P,1.),1.);}`;
export const FULLV = `#version 300 es
out vec2 U;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;U=p*.5+.5;gl_Position=vec4(p,.99999,1.);}`;
export const SKYF = COMMON + LIGHT + `in vec2 U; uniform mat4 IV; out vec4 O; void main(){vec4 q=IV*vec4(U*2.-1.,1.,1.);vec3 d=normalize(q.xyz/q.w-eye);vec3 c=sky(d);if(d.y>0.&&night>.3){vec2 s=d.xz/(d.y+.4)*220.;c+=step(.9965,h2(floor(s)))*smoothstep(.5,.1,length(fract(s)-.5))*night*.8;}O=vec4(mix(c,vec3(.05,.03,.08),camCave),1.);}`;
export const BLURF = `#version 300 es
precision highp float;in vec2 U;uniform sampler2D T;uniform vec2 d;uniform float cut;out vec4 O;void main(){vec3 c=vec3(0);float w=0.;for(int i=-6;i<7;i++){float k=exp(-float(i*i)/14.);vec3 s=min(texture(T,U+d*float(i)).rgb,vec3(12.));c+=max(s-cut,0.)*k;w+=k;}O=vec4(c/w,1.);}`;
export const POSTF = `#version 300 es
precision highp float;in vec2 U;uniform sampler2D T,B,B2;uniform float ex;out vec4 O;void main(){vec3 c=texture(T,U).rgb+texture(B,U).rgb*.35+texture(B2,U).rgb*.3;c*=ex;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);float g=dot(c,vec3(.3,.6,.1));c=mix(vec3(g),c,1.08);vec2 q=U-.5;c*=1.-.35*dot(q,q);O=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}`;
