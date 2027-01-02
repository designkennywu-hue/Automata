// A clear roof is drawn after the lighting pass and casts no opaque
// shadow. Test the position of each drop, so rain beyond the glass
// still shows through it. Mirror the right half of the convex vault.
// Its lower envelope of supporting lines follows the actual flat panes.
export function vaultPlanes(pieces,curve){
  const planes=[];
  for(let j=pieces/2;j<pieces;j++){
    const [x,y]=curve(j),[X,Y]=curve(j+1);
    const m=(Y-y)/(X-x);
    planes.push([m,y-m*x]);
  }
  return planes;
}

export function vaultWeather(f,curve){
  const {half,front,rear,spring,crown,pieces}=f.vault;
  const planes=vaultPlanes(pieces,curve);
  const n=x=>x.toFixed(8);
  const c=Math.cos(f.a),s=Math.sin(f.a);
  // Most probes are nowhere near the opening. Once inside, eight
  // multiply-adds give the underside without an extra depth target.
  const lines=planes.map(([m,b])=>'    topV=min(topV,'+n(b)+' + uV*('+n(m)+'));').join('\n');
  const cover=`
    let localV=p.xz-vec2f(${n(f.x)},${n(f.z)});
    let zV=dot(localV,vec2f(${n(s)},${n(c)}));
    let uV=abs(dot(localV,vec2f(${n(c)},${n(-s)})));
    let yV=p.y-(${n(f.y)});
    if(uV<=${n(half)} && zV>=${n(rear)} && zV<=${n(front)} && yV<${n(spring+crown)}){
      var topV=${n(spring+crown)}f;
${lines}
      if(yV<topV){return 0.;}
    }`;
  return source=>{
    const point='fn rainExposure(p:vec3f)->f32{';
    if(source.split(point).length!==2)throw Error('Expected one roof exposure test for the arcade');
    return source.replace(point,point+cover);
  };
}
