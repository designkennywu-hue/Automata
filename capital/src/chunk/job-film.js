// Optional room study. Store one entry per puddle plus the strongest overhead lamp at its centre.
// No collision boxes or additional draw calls. The shader modifies the actual
// parquet, rug, serving table or tile after those surfaces have been shaded.
export function recordFilm(world,K,site){
  if(!K.films?.length)return;
  const films=world.jobFilms??=[];
  for(const mark of K.films){
    const {x,y,z,w,d,tint,carpet,angle,seed}=mark,[X,Z]=site.at(x,z),Y=site.y+y;
    const a=site.a+angle,L=K.lamps;
    let lamp=[X,Y+2,Z,0,1,1,1],score=-1;
    for(let i=0;i<L.length;i+=12){
      const range=Math.hypot(X-L[i],Y-L[i+1],Z-L[i+2]);
      const power=(L[i+4]+L[i+5]+L[i+6])/3;
      const s=power*Math.max(0,1-range/L[i+3])**2/(.35+range*range);
      if(L[i+1]>Y&&s>score){score=s;lamp=L.slice(i,i+7)}
    }
    const phase=((mark.phaseIndex??films.length)*2.399963+seed*.538+Math.abs(x*1.73+z*.23))%(2*Math.PI);
    const peak=Math.max(.01,...lamp.slice(4,7));
    const color=lamp.slice(4,7).map(c=>c/peak);
    films.push([X,Y,Z,a,w,carpet?1:0,d,phase,...tint,mark.coating||0,
      ...lamp.slice(0,3),Math.max(0,score),...color,0,0,0,0,0]);
  }
}

export function finishFilms(world){
  const films=world.jobFilms;
  if(!films?.length)return;
  if(films.length>32||films.some(row=>row.length!==24||row.some(v=>!Number.isFinite(v))))throw Error('Bad film metadata');
  const start=world.data.length,data=new Float32Array(start+24*films.length+12);
  data.set(world.data);
  for(const [i,row] of films.entries())data.set(row,start+i*24);
  data.set([films.length,717351,0,0],data.length-12);
  world.data=data;
  world.copies=data.length/12;
}

// Radius in normalized local space. Vary flow direction, side bulge and
// terminal drop size with placement. Keep droplets separate from the pool.
export const filmWGSL=`
// The falling film uses fractional coverage in the existing temporal pass.
// The same unbroken surface has a fuller silhouette at grazing angles.
if((f&8192u)!=0u && seed==923.){
  let viewFall=normalize(g.eye.xyz-o.w);
  let sideFall=pow(1.-clamp(abs(dot(viewFall,gn)),0.,1.),2.);
  let bandFall=sin(o.l.x*47.+o.l.y*3.+sin(o.l.y*9.));
  let strandFall=pow(max(0.,bandFall),10.);
  let alphaFall=.14+.52*sideFall+.23*strandFall;
  let ditherFall=ign(floor(o.p.xy)+vec2f(9.,13.)*(g.res.z%8.));
  if(ditherFall>alphaFall){discard;}
  n=gn; rough=.124; metal=0.;
  col=vec3f(.29,.30,.304);
  em=vec3f(.95,.985,1.)*(.043+.38*sideFall+.13*strandFall);
}
if((f&8192u)!=0u && gn.y>.88 && distance(g.eye.xyz,o.w)<30.){
  let endFilm=arrayLength(&inst)-1u;
  let filmCount=select(0u,min(32u,u32(inst[endFilm].a.x)),inst[endFilm].a.y==717351.);
  for(var si=0u; si<filmCount; si++){
    let sf=inst[endFilm-2u*si-2u];
    let offsetFilm=o.w-sf.a.xyz;
    if(abs(offsetFilm.y)>.0024 || dot(offsetFilm.xz,offsetFilm.xz)>max(sf.b.x,sf.b.z)*max(sf.b.x,sf.b.z)){continue;}
    let pFilm=rot(offsetFilm,-sf.a.w).xz/sf.b.xz;
    if(any(abs(pFilm)>vec2f(.56))){continue;}
    let phaseFilm=sf.b.w;
    let wetCarpet=sf.b.y>.5;
    let arcFilm=sin(phaseFilm);
    let skewFilm=cos(phaseFilm);
    let sxFilm=.368+.044*skewFilm;
    let syFilm=.301+.054*arcFilm;
    let flowFilm=(pFilm.x+.065)/sxFilm;
    let bendFilm=.057*arcFilm*(flowFilm*flowFilm-.35);
    let ptFilm=vec2f(flowFilm,(pFilm.y-bendFilm)/(syFilm*clamp(1.-.18*flowFilm,.67,1.33)));
    let thetaFilm=atan2(ptFilm.y,ptFilm.x+.000001);
    let mainFilm=(length(ptFilm)-1.-.067*sin(3.*thetaFilm+phaseFilm)-.036*cos(4.*thetaFilm-2.*phaseFilm)-.012*sin(7.*thetaFilm+.23))*syFilm;
    let dropFilm=length(pFilm-vec2f(.438,.09*arcFilm))-.034-.008*skewFilm;
    let dropTwo=length(pFilm-vec2f(.355,.239+.084*skewFilm))-.018;
    let trailFilm=length(pFilm-vec2f(.494,-.14+.073*skewFilm))-.012;
    var edgeFilm=min(mainFilm,min(dropFilm,min(dropTwo,trailFilm)));
    if(sf.c.w>1.5){
      // Water running across the grain. A shallow neck between the
      // connected lobes and three separate beads beyond the wet edge.
      let xW=pFilm.x; let yW=pFilm.y;
      let driftW=.043*sin(12.*xW)-.049*cos(18.*xW);
      let poolW=vec2f(xW,yW-driftW);
      let bellyW=(length((poolW-vec2f(-.164,.011))/vec2f(.246,.269))-1.)*.246;
      let endW=(length((poolW-vec2f(.196,-.048))/vec2f(.187,.184))-1.)*.184;
      let neckW=(length(poolW/vec2f(.25,.096))-1.)*.096;
      let lineW=min(neckW,min(bellyW,endW))+.009*sin(45.*xW+6.*yW);
      let uvW=vec2f(xW*sf.b.x/sf.b.z,yW);
      let aW=length(uvW-vec2f(-.923,-.408))-.078;
      let bW=length(uvW-vec2f(1.709,-.134))-.136;
      let cW=length(uvW-vec2f(1.365,.294))-.082;
      edgeFilm=min(lineW,min(aW,min(bW,cW)));
    }
    if(edgeFilm>.048){continue;}
    let aaFilm=clamp(far/min(sf.b.x,sf.b.z),.0015,.032);
    if(wetCarpet){
      // Diffuse absorption, continuous to zero at the wet edge. Preserve
      // pattern, fibre normal and roughness of the original textile.
      let featherFilm=edgeFilm+.018*(fine-.5)+.014*(mid-.5);
      let wetFilm=1.-smoothstep(-.144,.036,featherFilm);
      let dyeFilm=clamp(sf.c.rgb/max(vec3f(.035),I.c.rgb),vec3f(.22),vec3f(.91));
      col*=mix(vec3f(1.),dyeFilm,wetFilm);
    }else if(sf.c.w>.5){
      // On tile transmit the actual grout contrast. Clear rain on wood
      // has a thin, level surface, with only a millimetre-scale lip.
      let onWood=sf.c.w>1.5;
      let widthFilm=clamp(aaFilm,.002,.021);
      let opacityFilm=1.-smoothstep(-widthFilm,widthFilm,edgeFilm);
      let innerLip=select(smoothstep(-.013-widthFilm,-.002,edgeFilm),0.,onWood);
      let filterFilm=select(vec3f(1.,.748,.53),vec3f(.82,.857,.89),onWood);
      let wetBase=col*filterFilm+select(sf.c.rgb*.047,vec3f(.002),onWood);
      col=mix(col,wetBase*(1.-.20*innerLip),opacityFilm);
      n=normalize(mix(n,gn,.93*opacityFilm));
      rough=mix(rough,select(.169,.203,onWood),opacityFilm);
      let lightRec=inst[endFilm-2u*si-1u];
      let incidence=rot(normalize(lightRec.a.xyz-o.w),-sf.a.w);
      let approach=rot(normalize(g.eye.xyz-o.w),-sf.a.w);
      let glossAxis=normalize(incidence.xz+approach.xz+vec2f(.0001,0.));
      // Linear ceiling fixture on walnut, a compact sconce on tile.
      // Slide the reflection with the view, independently of the perimeter.
      let tangentFilm=vec2f(-glossAxis.y,glossAxis.x);
      let centerFilm=vec2f(-.065,0.)+.12*glossAxis;
      let relFilm=pFilm-centerFilm;
      let coordFilm=select(vec2f(dot(relFilm,tangentFilm),dot(relFilm,glossAxis)),relFilm,onWood);
      let tiltFilm=select(0.,.09*approach.z,onWood);
      let lineFilm=abs(coordFilm.y+tiltFilm*coordFilm.x+.004*(mid-.5));
      let stripWidth=select(.012,.016,onWood);
      let lineMask=1.-smoothstep(stripWidth*.21,stripWidth+widthFilm,lineFilm);
      let endMask=1.-smoothstep(select(.035,.09,onWood),select(.112,.245,onWood),abs(coordFilm.x));
      let fresnelFilm=pow(1.-clamp(approach.y,0.,1.),4.);
      var glintFilm=(.105+.20*fresnelFilm)*lineMask*endMask;
      if(onWood){
        let bandW=abs(pFilm.y+.077-.062*glossAxis.y+.032*sin(pFilm.x*17.));
        let softW=1.-smoothstep(.007,.117,bandW);
        let scatterW=smoothstep(.15,.93,.5+.31*sin(36.*pFilm.x+.8)+.21*cos(77.*pFilm.x));
        glintFilm=(.072+.088*fresnelFilm)*softW*scatterW;
      }
      let edgeLight=max(0.,dot(vec2f(cos(thetaFilm),sin(thetaFilm)),glossAxis));
      let lampTint=mix(vec3f(1.),lightRec.b.rgb,.58);
      em+=lampTint*opacityFilm*(glintFilm+.054*innerLip*edgeLight)*min(lightRec.a.w*11.,1.);
    }else{
      let coverFilm=1.-smoothstep(-aaFilm,aaFilm,edgeFilm);
      let rimFilm=smoothstep(-.037,-.002,edgeFilm);
      let washFilm=.32+rimFilm*.16;
      let stainedFilm=col*mix(vec3f(1.),sf.c.rgb*1.18,.27);
      col=mix(col,mix(stainedFilm,sf.c.rgb,washFilm)*mix(1.,.58,rimFilm),coverFilm);
      let lipFilm=rot(vec3f(cos(thetaFilm),0.,sin(thetaFilm)),sf.a.w);
      let skinFilm=normalize(vec3f(0.,1.,0.)+lipFilm*(.012+.29*rimFilm)+vec3f(fine-.5,0.,mid-.5)*.034);
      n=normalize(mix(n,skinFilm,.87*coverFilm));
      rough=mix(rough,.082+.083*rimFilm,coverFilm);
      let lampFilm=inst[endFilm-2u*si-1u];
      let halfFilm=normalize(normalize(lampFilm.a.xyz-o.w)+normalize(g.eye.xyz-o.w));
      let spotFilm=pow(max(0.,dot(skinFilm,halfFilm)),94.);
      let stripFilm=pow(max(0.,dot(normalize(skinFilm+lipFilm*rimFilm*.25),halfFilm)),22.);
      em+=lampFilm.b.rgb*coverFilm*(.12*spotFilm+.17*stripFilm*rimFilm)*min(lampFilm.a.w*4.,1.);
    }
  }
}`;
