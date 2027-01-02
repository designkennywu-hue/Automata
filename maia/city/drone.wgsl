
// The drones' surface, as in the Garage (drone/src/surface.js): paint, metal, plastic, rubber or carbon cloth, laid on from three sides, with worn edges, dirt, scratches and torn sheet.
struct DroneCoat{ c:vec3f, r:f32, m:f32, n:vec3f };
const COATS=array<vec4f,5>(FEEL);
fn coatLay(k:i32,p:vec3f,x:vec3f,y:vec3f,s:vec3f,deep:f32,G:ptr<function,vec3f>)->vec2f{ var r=vec2f(0.);
 if(s.y>.02){ let c=textureSampleGrad(signs,tq,p.xz,k,x.xz,y.xz); r+=c.zw*s.y; *G-=vec3f(c.x-.502,0.,c.y-.502)*deep*s.y; }
 if(s.x>.02){ let c=textureSampleGrad(signs,tq,p.yz+.37,k,x.yz,y.yz); r+=c.zw*s.x; *G-=vec3f(0.,c.x-.502,c.y-.502)*deep*s.x; }
 if(s.z>.02){ let c=textureSampleGrad(signs,tq,p.xy+.71,k,x.xy,y.xy); r+=c.zw*s.z; *G-=vec3f(c.x-.502,c.y-.502,0.)*deep*s.z; } return r; }
fn coatWear(p:vec3f,x:vec3f,y:vec3f,s:vec3f)->vec4f{ var r=vec4f(0.); if(s.y>.02){ r+=textureSampleGrad(signs,tq,p.xz,5,x.xz,y.xz)*s.y; } if(s.x>.02){ r+=textureSampleGrad(signs,tq,p.zy+.37,5,x.zy,y.zy)*s.x; } if(s.z>.02){ r+=textureSampleGrad(signs,tq,p.xy+.71,5,x.xy,y.xy)*s.z; } return r; }
@diagnostic(off,derivative_uniformity) fn coatOver(a:f32,soft:f32)->f32{ let w=max(soft,fwidth(a)*.75); return smoothstep(-w*.5,w,a)*clamp(.16/w,0.,1.); }
@diagnostic(off,derivative_uniformity) fn droneSkin(o:O,paint:vec3f,finish:f32)->DroneCoat{
 var c=paint; var rough=fract(finish); var metal=floor(finish)*.1; let lum=dot(c,vec3f(.3,.6,.1)); var k=0; if(rough>.96){ k=4; rough=.46; } else if(metal>.5){ k=1; } else if(rough>=.72&&lum<.15){ k=3; } else if(rough>=.6){ k=2; }
 let F0=COATS[k]; let wn=length(o.ln); let hurt=clamp(wn-1.,0.,1.); let torn=clamp(wn-2.,0.,1.); let T=.34; let n0=normalize(o.n); let nl=o.ln/max(wn,1e-5);
 let X=dpdx(o.l); let Y=dpdy(o.l); let wX=dpdx(o.w); let wY=dpdy(o.w); let pix=max(length(wX),length(wY)); var s=pow(abs(nl),vec3f(6.)); s/=s.x+s.y+s.z; let p=o.l/T; let x=X/T; let y=Y/T; var G=vec3f(0.); var g0=vec3f(0.);
 let turn=1.6*(dot(dpdx(n0),wX)/max(dot(wX,wX),1e-12)+dot(dpdy(n0),wY)/max(dot(wY,wY),1e-12)); let edge=smoothstep(30.,150.,turn)*(1.-smoothstep(.005,.019,pix)); let fold=smoothstep(6.,40.,turn)*smoothstep(.08,.35,hurt);
 let wr=coatWear(p*.83,x*.83,y*.83,s); let w2=coatWear(p.zxy*.31+.13,x.zxy*.31,y.zxy*.31,s.zxy); let area=w2.x*.5+w2.z*.5; let f=coatLay(k,p,x,y,s,F0.x,&G); let f2=coatLay(k,p.zxy*.29+.4,x.zxy*.29,y.zxy*.29,s.zxy,0.,&g0);
 G*=mix(.16,1.,smoothstep(.14,.46,rough)); c*=1.+F0.y*((f.y-.5)+.7*(f2.y-.5)); var dull=0.; var bare=0.; var mark=0.; let dr=F0.z*((f.x-.45)+.8*(f2.x-.45));
 var sc=1.; if(hurt>.02){ sc=min(textureSampleGrad(signs,tq,select(select(p.xy,p.yz,s.x>s.z),p.xz,s.y>max(s.x,s.z)),5,select(select(x.xy,x.yz,s.x>s.z),x.xz,s.y>max(s.x,s.z)),select(select(y.xy,y.yz,s.x>s.z),y.xz,s.y>max(s.x,s.z))).y,.12+w2.y); }
 let chips=min(wr.x,.25+w2.x*.9)+.03; let worst=smoothstep(.42,.70,w2.x*.6+w2.w*.4);
 if(k==0||k==4){ let scuff=coatOver(hurt*(.08+.50*area+.25*worst)-sc,.05); let cut=coatOver(hurt*hurt*(.01+.30*area*worst+.10*worst)-sc,.03); let amount=edge*(.07+.20*area+.45*hurt)+fold*(.16+.45*hurt)*(.4+area)+hurt*hurt*.14*area+torn*1.3; let prim=max(coatOver(amount-chips,.025),cut); bare=max(coatOver(amount-chips-.055,.03),coatOver(hurt*hurt*(.005+.26*area*worst)-.02-sc,.03)); if(k==4){ bare=0.; }
  c=mix(c,mix(c*1.02+.018,vec3f(.42),.16),scuff); c=mix(c,mix(select(vec3f(.23,.235,.235),vec3f(.045),k==4),c,.12)*(1.+.4*(f.y-.5)),prim); c=mix(c,vec3f(.34+.22*wr.w)*(.75+.5*f.x),bare); dull=max(scuff*.5,prim*.9*(1.-bare)); mark=prim*.0016+bare*.0009; }
 else if(k==1){ let cut=coatOver(hurt*(.06+.62*area)-sc,.06); let amount=edge*(.35+.3*area)+fold*.5; c=mix(c,c*1.35+.06,coatOver(amount-chips,.25)*.8); c=mix(c,vec3f(.62,.61,.60),cut*.75); dull=.3*smoothstep(.2,.8,hurt)*w2.z; mark=cut*.0010; }
 else { let cut=coatOver(hurt*(.06+.60*area)-sc,.08); let amount=edge*(.10+.3*area+.4*hurt); let white=select(fold*(.35+.6*hurt),0.,k==3); c=mix(c,c*.8+.09,max(cut*.6,coatOver(amount-chips,.18)*.45)); c=mix(c,c*.45+.26,white*.5); dull=max(cut*.7,white*.6); mark=cut*.0013; }
 if(torn>.01){ let inn=smoothstep(.25,.75,torn+.25*(wr.w-.5)); let lip=smoothstep(.02,.16,torn)*(1.-inn); c=mix(c,vec3f(.46,.455,.445)*(.6+.8*f.x),lip*.85); c=mix(c,vec3f(.022,.022,.024)*(.6+wr.w),inn*.92); bare=max(bare*(1.-inn),lip); dull=max(dull,inn); }
 let hollow=smoothstep(8.,60.,-turn); let up=max(n0.y,0.); let dirt=clamp(smoothstep(.42,1.05,hollow*.55+wr.z*.42+.24*max(-n0.y,0.))+.10*smoothstep(.55,1.,wr.z)*(.4+.6*up),0.,1.)*F0.w; c=mix(c,mix(mix(vec3f(.060,.054,.046),vec3f(.165,.148,.122),.25+.45*up),c,.25),dirt*.54); dull=max(dull,dirt*.8); bare*=1.-.5*dirt;
 let H=vec2f(dot(G,X)-dpdx(mark),dot(G,Y)-dpdy(mark)); let r1=cross(wY,n0); let r2=cross(n0,wX); let det=dot(wX,r1); var gr=sign(det)*(H.x*r1+H.y*r2); let m=length(gr); let lim=abs(det)*1.2; if(m>lim){ gr*=lim/m; }
 var R:DroneCoat; R.c=max(c,vec3f(0.)); R.r=clamp(mix(mix(rough*(1.+dr*.6)+dr*.16,.82,dull),.34+.25*dr,bare),.05,1.); R.m=mix(metal*(1.-dull*.7),.92,bare); R.n=normalize(abs(det)*n0-gr+n0*1e-12); return R; }
