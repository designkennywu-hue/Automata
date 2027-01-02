// Approved route coordinates, local metres, in both blockout and kit trials.
export function courtPaths(kit=true,street=true){
  const routes={
    through:[[0,-3],[0,22],[-1.41,28],[-1.41,41.3],[4.7,41.3],[4.7,54.1],[0,54.1],[0,69],[0,75.58],[8.2,75.58],[8.2,90],[8.2,104.6],[0,104.6],[0,116],[0,136.2]],
    roof:[[0,67],[0,75.55],[5.86,75.55],[5.86,81.13],[-4.26,81.13],[-4.26,85.52],[2.6,85.52],[2.6,91.6],[1.66,94.3]],
    bridge:[[1.66,94.3],[2.6,98],[2.6,111.12],[5.54,111.12],[5.54,123.54],[2.6,123.54],[2.6,127.47],[14.66,127.47],[14.66,131.5],[2.3,131.5],[2.3,136.2]],
    receiving:[[0,2],[-1.41,28],[-1.41,40.77],[4.8,40.77],[4.8,33.9]]
  };
  routes.fullWalk=routes.roof.concat(routes.bridge.slice(1));
  if(kit)routes.loading=[[-.75,105.2],[-.75,102],[-.75,96.7]];
  if(kit)routes.hoist=[[-1.61,75.58],[-1.61,78.4],[-1.61,84.3],[-1.61,88.2]];
  if(street){
    routes.arcade=[[0,40.9],[-1.25,40.9],[-1.25,46.6],[-1.25,48.32]];
    routes.dispatch=[[4.7,41.3],[4.7,53.1],[5.5,53.1],[5.5,55.77]];
    routes.dye=routes.bridge.slice(0,5).concat([[14.3,123.54]]);
    routes.drying=routes.bridge.slice(0,5).concat([[-.65,123.54],[-.65,126.3]]);
  }
  return routes;
}
