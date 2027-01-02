// Shing Mun valley study. Keep the ground's grass and rock photo layers,
// normal maps and snow pass. The existing noise fields drive both the broad
// forest pattern and the much smaller iron stains in the exposed cuts.
export const slopeCoat=/* wgsl */`
  else if(f==92u&&unit){
    let standCloud=.42*far0.y+.22*far0.w+.20*st.x+.16*n0.y;
    let lightCloud=smoothstep(.26,.72,far0.z*.60+n0.z*.4+.08*gn.x);
    let hollowCloud=1.-smoothstep(.26,.62,standCloud+(o.w.y-180.)*.00058-.09*gn.z);
    let crownCloud=smoothstep(.31,.74,n0.w*.39+n1.z*.35+n1.w*.26);
    let greenCloud=mix(vec3f(.041,.090,.043),vec3f(.119,.165,.063),lightCloud);
    let shadeCloud=mix(vec3f(.022,.060,.042),vec3f(.060,.121,.059),crownCloud);
    let forestCloud=mix(greenCloud,shadeCloud,hollowCloud);
    let heathCloud=smoothstep(310.,670.,o.w.y+222.*(far0.w-.5)+128.*(big-.5));
    let grassCloud=mix(vec3f(.090,.122,.046),vec3f(.186,.173,.083),lightCloud);
    let growthCloud=mix(forestCloud,grassCloud,heathCloud*(1.-.58*hollowCloud));
    let slopeCloud=1.-gn.y+.18*(big-.5)+.105*(mid-.5);
    let ledgeCloud=smoothstep(.265,.575,slopeCloud+.109*(heathCloud-hollowCloud));
    let seamCloud=textureSampleLevel(nt,ns,vec3f(q.x*.71+q.z*.52,q.y*.27,q.z*.71-q.x*.52)/79.+n0.xyz*.09,0.);
    let runoffCloud=smoothstep(.53,.74,.53*seamCloud.z+.27*seamCloud.w+.20*n1.x);
    let patinaCloud=seamCloud.y*.5+big*.3+mid*.2;
    let stoneCloud=mix(vec3f(.124,.123,.107),vec3f(.261,.228,.187),patinaCloud);
    let mossCloud=runoffCloud*(1.-smoothstep(.57,.86,slopeCloud));
    let rockCloud=mix(stoneCloud,shadeCloud,mossCloud*.76)*(1.-.54*runoffCloud);
    let meadowCloud=mix(vec3f(.073,.116,.046),vec3f(.141,.152,.065),crownCloud);
    let uplandCloud=smoothstep(10.5,48.,o.w.y+7.*(big-.5));
    let dampCloud=1.-smoothstep(8.91,9.25,o.w.y+.16*(mid-.5));
    let floorCloud=mix(meadowCloud,growthCloud,uplandCloud);
    col=mix(mix(floorCloud,rockCloud,ledgeCloud),vec3f(.054,.052,.026),dampCloud);
    col*=.80+.20*big+.16*mid+.15*(crownCloud-.5)+.12*(fine-.5);
    rough=.91-.18*runoffCloud*ledgeCloud-.23*dampCloud;
    h=mix(big*.4+mid*.20+fine*.04,seamCloud.y*1.68+mid*.53+fine*.157,ledgeCloud);
  }
`;
