// Monument, from Sori's print room to the far curb of the river avenue.
// This kilometre of pavement is a physical connection, not a guided tour.
export function riverWalk(world,links){
  const print=links.find(t=>t.target==='soriprint')?.track;
  if(!print)return;
  // Share the interior approach, stairs and park junction with Pond Optics.
  // Locate the junction by position so edits inside either shop are safe.
  const junction=print.findIndex(([x,z])=>Math.hypot(x+86.25,z-6767.22)<.01);
  if(junction<0)return;
  world.riverWalk=[
    ...print.slice(junction).reverse().map(p=>p.slice()),
    // Circle the kiosk terrace to the west gate, skirting its parasols.
    [-88,6750,10.174],[-94,6725,10.174],[-106,6713,10.225],
    [-110.5,6709.5,10.225],[-118,6708,10.174],[-124,6707.36,10.174],
    [-131,6710.48,10.174],[-139,6712,10.174],[-148.5,6712,10.02],
    // At the viaduct the pavement pinches out. Regain it square to the
    // kerb before the first tree and round the river avenue corner on foot.
    [-148.5,6455,10.17],[-152,6452,10.02],[-152,6418,10.02],
    [-148.5,6418,10.17],[-148.5,5885,10.17],[-145,5882,10.17],
    [-41.46,5882,10.17],[-41.46,5851,10.17]
  ];
  for(const [key,x,z,y,yaw,pitch,fov] of [
    ['rwpark',-94,6725,11.824,26,2,62],
    ['rwturn',-148.5,6465,11.82,8,-5,69],
    ['rwtrees',-148.5,6136,11.82,26,-13,74],
    ['rwcross',-41.46,5882,11.82,0,2,61]
  ])world.shotsExtra[key]={x,y,z,yaw,pitch,fov,dist:0,mood:'day'};
}
