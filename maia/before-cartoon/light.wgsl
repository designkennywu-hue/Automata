@fragment fn fs(v:V)->@location(0) vec4f{
 let c=vec2i(v.p.xy); let d=textureLoad(dt,c,0); let ray=rayAt(v.uv); let dir=normalize(ray); let j=ign(v.p.xy); let o=g.eye.xyz;
 if(d<=0.){ return vec4f(skyV(dir),1.); }
 let p=o+ray*(g.res.w/d); let T=length(p-o); let A=textureLoad(ga,c,0); let N=textureLoad(gn,c,0); let E=textureLoad(ge,c,0); let base=A.rgb*A.rgb; let n=normalize(N.xyz); let rough=clamp(N.w,.045,1.); let metal=E.w; let occ=textureLoad(ao,c,0).x; let V=-dir; let m=u32(A.w*16.+.5);
 let alb=base*(1.-metal); let f0=mix(vec3f(.04),base,metal); let nv=max(dot(n,V),0.); let fr=f0+(max(vec3f(1.-rough),f0)-f0)*pow(1.-nv,5.); let sunc=g.sunc.rgb*g.sun.w; var col=vec3f(0.);
 let nl=dot(n,g.sun.xyz); let leaf=m==6u;
 var s=0.; if(nl>0.||leaf){ s=shadow(p,select(n,g.sun.xyz,leaf),j); if(s>.01&&T<160.&&!leaf){ s*=1.-touch(p,n,g.res.w/d,j)*smoothstep(160.,80.,T); } }
 if(leaf){ s=mix(.16,1.,s); let th=pow(max(dot(dir,g.sun.xyz),0.),3.); col+=alb*sunc*s*(.62*max(nl,0.)+.16)/3.1416*1.25+base*vec3f(.92,1.12,.45)*sunc*s*(.30*max(-nl,0.)+.38*th)/3.1416*1.1; }
 else{ col+=(alb/3.1416+fr*ggx(n,V,g.sun.xyz,max(rough,.12)))*max(nl,0.)*sunc*s; }
 // soft light of the sky, then sunlight thrown back by walls and ground
 let hemi=mix(vec3f(.112,.106,.098),vec3f(.150,.182,.226),n.y*.5+.5)*g.sunc.w; col+=alb*hemi*select(1.,1.7,leaf)*mix(vec3f(select(occ,mix(occ,1.,.5),leaf)),vec3f(1.),.25*alb*(1.-occ));
 let b=bounce(p,n); col+=alb/3.1416*b*sunc*g.tex.w*2.3*mix(occ,1.,.3);
 if(rough<.3){ let rr=normalize(reflect(dir,normalize(n+(vec3f(hash(j+.1),hash(j+.4),hash(j+.7))-.5)*rough*rough*.9))); let R=vec3f(rr.x,abs(rr.y),rr.z); let up=smoothstep(-.02,.28,rr.y); var e=mix(vec3f(.11,.115,.12)*g.sunc.w+bounce(p,n)*.25,skyV(R),up); let h=mirror(p,rr,j); e=mix(e,h.rgb,h.a); let gl=select(fr,vec3f(.045)+.85*pow(1.-nv,5.)+.04,m==3u); col+=e*gl*mix(1.,occ,.5); }
 else if(rough<.6){ col+=mix(vec3f(.08),skyV(vec3f(n.x,abs(n.y)+.2,n.z))*.6,.5)*fr*occ*(.6-rough)*2.; }
 col+=E.rgb;
 let fog=1.-exp(-T*g.fog.x); let w=pow(max(dot(dir,g.sun.xyz),0.),4.); return vec4f(mix(col,mix(vec3f(.28,.39,.49),vec3f(.60,.50,.38),w*.5),fog),1.);
}
