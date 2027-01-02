// Only two materials here, the plan colours and the fleet's vertex colours.
// Keep the shared vertex transforms, sun maps, sky, occlusion and antialiasing.
function before(src,token){
 const i=src.indexOf(token);
 if(i<0)throw Error('Missing shader entry '+token);
 return src.slice(0,i);
}
// The indexed terrain shares plan colours by number. Its two extra
// coordinates are distance across and along a road, both in metres.
const colours=[
 '68805d','36738b','b5825e','68805d','c0bbaa','818888','59744f','806451','c2b392','998973',
 '858381','674f46','545d64','5c666e','b38f66','999186','476748','898880','c3b799','8d9d65',
 '525e66','525e66','57626a','5b6369','636c70','687172','8d8980','817e78','6d7166','535f67','c2b392',
 // Home, retail, office, workshop, lodging, agricultural, public.
 'ceb9a2','bc7956','859baa','968b81','ac8d87','bbab79','d7ccac',
 // Gardens, fruit, cereals, grass, ditch, verge and transport reserve.
 '82994f','647c41','c5aa61','dfc77e','acb466','718f67','97a16f','a9a281',
 // Parks, play yards, squares, courts, vegetable beds, pasture and works.
 '77975c','b97f58','d9c8ab','ada293','849d61','94a469','9a8d7e',
 // Open rides, heath, woods, scrub, wall, gate and dry slopes.
 'a5a567','627553','355f47','638049','af9575','c3a783','a8a373',
 // Simple crown masses and separate low scrub.
 '416849','4e7346','768542','607c47'
];
const palette=colours.map(s=>'vec3f('+s.match(/../g).map(h=>((parseInt(h,16)/255)**2.2).toFixed(5)).join(',')+')').join(',');
export const blocks={
 solid(src){return before(src,'@fragment fn fs')+`
const colourTable=array<vec3f,${colours.length}>(${palette});
@fragment fn fs(o:O)->F {
 let part=inst[o.i];
 let region=(u32(part.b.w)&1048576u)!=0u;
 let id=u32(clamp(round(o.ln.x),0.,${colours.length-1}.));
 let flatN=cross(dpdy(o.w),dpdx(o.w));
 let n=normalize(select(o.n,flatN,region));
 var colour=select(part.c.rgb,colourTable[id],region);
 // Thin, coplanar strips. Fade below pixel width without floating paint.
 let u=abs(o.ln.y);
 let pixel=max(fwidth(o.ln.y),.012);
 let fade=1.-smoothstep(.12,.46,pixel);
 let six=id==20u||id==29u;
 let four=id==22u||id==23u;
 let tram=id==21u;
 let two=id==24u||id==25u||id==28u;
 let motorway=id==12u;
 let width=select(3.3,3.35,six||tram);
 let sep=select(0.,3.35,tram);
 let d=abs(u-width-sep);
 let lane=select(d,min(d,abs(u-width*2.)),six);
 let division=select(lane,u,motorway);
 let centre=u;
 let dash=select(.0,1.,fract(o.ln.z/8.)<.51);
 let stripe=(1.-smoothstep(.066-pixel*.5,.066+pixel*.5,division))*dash;
 let median=1.-smoothstep(.091-pixel*.5,.091+pixel*.5,centre);
 if(region&&(six||four||tram||two||motorway)){
  if(!two){ colour=mix(colour,vec3f(.77,.77,.72),stripe*fade); }
  if(!(motorway||tram)){ colour=mix(colour,vec3f(.84,.59,.17),median*fade); }
 }
 return F(vec4f(colour,0.),vec4f(n,1.),vec4f(0.));
}`},
 light(src){
 // The wide overhead view sees receivers beyond the sun map's depth
 // range. Clip z as well as xy before comparing the shadow texture.
 const shared=before(src,'@fragment fn fs')
  .replace('if(all(abs(a.xy)<vec2f(.97)))','if(a.z>=0. && a.z<=1. && all(abs(a.xy)<vec2f(.97)))')
  .replace('if(all(abs(b.xy)<vec2f(.98)))','if(b.z>=0. && b.z<=1. && all(abs(b.xy)<vec2f(.98)))');
 return shared+`
@fragment fn fs(v:V)->@location(0) vec4f {
 let c=vec2i(v.p.xy);
 let depth=textureLoad(dt,c,0);
 let ray=rayAt(v.uv);
 if(depth<=0.){return vec4f(skyV(normalize(ray)),1.);}
 let p=g.eye.xyz+ray*(g.res.w/depth);
 let n=normalize(textureLoad(gn,c,0).xyz);
 let occlusion=textureLoad(ao,c,0).x;
 let fill=mix(vec3f(.078,.075,.076),vec3f(.15,.21,.27),n.y*.5+.5)*occlusion*g.sunc.w;
 let light=max(dot(n,g.sun.xyz),0.);
 var sun=0.;
 if(light>0.){sun=light*shadow(p,n,ign(v.p.xy));}
 let rgb=textureLoad(ga,c,0).rgb*(fill+g.sunc.rgb*sun*g.sun.w/3.14159);
 let distance=length(p-g.eye.xyz);
 let fog=1.-exp(-distance*g.fog.x);
 return vec4f(mix(rgb,vec3f(.28,.39,.49),fog),1.);
}`},
};
