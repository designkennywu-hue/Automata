// Survey coordinates in metres. u = world X, v = world Z minus 6360,
// h = height from the Wall datum (world Y minus 10). All new geometry
// here is plan data only. No instance, lamp or route is installed.
export const basis={
 home:{building:'Tsuen Wan Studio, New Territories',architect:'Artwill / Regina Kwok',url:'https://artwill.com.hk/en-hk/projects/tsuen-wan-studio',ft2:489,clearFt:14},
 work:{building:'Goodman Interlink, 39 Tsing Yi Road',source:'Goodman, brochure p. 2',url:'https://hk.goodman.com/-/media/project/goodman/hong-kong/files/property/properties-for-lease/goodman-interlink/goodman-interlink-brochure.pdf#page=2',clear:[5.48,6.50],lifts:10,liftKg:5000}
};
// Each rectangle is [x0,z0,x1,z1]. Local floor-plan origin at north-west.
export const home={
 site:'Station crew room',use:'Relief signal keeper · proposed Tier 1 single',
 origin:[154,-1049.6,.85],area:[5,7.5],soffit:5.4,opening:[0,0,0,7.5],
 newGate:[1.5,.23,1.60,2.37],window:[0,3.15,.12,6.11],sill:.75,head:3.49,flightPort:[5.15,6.08,1.40,2.28],
 lower:{
  dock:[2.50,.50,4.9,2.10],shoes:[.20,2.68,1.13,3.04],desk:[.14,3.31,.82,4.96],
  seat:[.94,3.58,1.46,4.12],chair:[.19,5.36,.94,6.14],
  galley:[.16,6.72,1.86,7.36],wet:[1.95,5.03,3.52,7.36],stairs:[3.56,3.20,4.90,6.32],
  stairFoot:[3.56,2.10,4.90,3.20],dayZone:[1.48,2.82,3.42,4.91]
 },
 bath:{shower:[2.05,6.42,2.90,7.26],wc:[2.95,6.58,3.39,7.26],basin:[3.036,5.18,3.427,5.75],door:[2.05,5.03,2.99,5.13]},
 loft:{
  deck:[[1.35,4.42,3.56,7.37],[3.56,6.32,4.90,7.37]],
  bed:[1.56,4.58,2.58,6.69],locker:[1.52,6.90,2.56,7.31],edge:2.38,thick:.16,steps:14,run:.24
 },
 // A recessed finish inside the current loading lip takes the last
 // 1.5 m of slope. Leave both landings free of extra fittings.
 ramp:{toe:148.00,end:155.50,axis:-1048.30,y0:.14,y1:.85,outer:2.4,clear:2.14,
  low:[145.60,-1049.50,148.00,-1047.10],high:[155.60,-1049.50,158.92,-1047.10],headroom:2.47},
 dockCentre:[157.70,-1048.30],charge:'Drive east, reverse west',
 // Project through the existing open mouth before adding the proposed window.
 eye:[154.95,-1045.1,2.045],targets:[[141,-1045.1,2.045],[130,-1080,2.09]]
};
export const work={
 site:'intake',use:'Two inbound checkers · courier returns',
 origin:[76,-1063.8,.14],area:[17,13.8],soffit:6,
 existing:{scale:[0,.8,2,8.8],crate1:[5,8.3,7.5,10.8],crate2:[8,8.3,10.5,10.8]},
 preserve:{lane:[2,1.4,17,7.4],stairAccess:[2.5,7.4,4.62,13.8]},
 booth:[11.1,8.5,16.66,13.5],canopy:3.12,
 lower:{
  dock:[11.85,9.04,13.45,11.44],latch:[11.5,12.64,12.89,13.37],
  sink:[13.08,12.64,14.37,13.37],reject:[14.64,12.64,15.82,13.37],
  desk:[15.78,9.05,16.53,12.35],chair:[14.96,9.99,15.52,10.54],
  check:[2,.23,2.42,1.12]
 },
 newGate:[11.25,8.5,15.28,8.62],window:[16.53,9.05,16.66,12.35],sill:1.01,head:2.55,
 eye:[91.243,-1053.541,1.37],targets:[[166.2,-1060,6.5],[142,-1060,1.64]],
 dockCentre:[88.65,-1053.56],charge:'Drive south, reverse north'
};
export const paths={
 // Under the west platform. The lift is a solid shaft. Distinguish the
 // accessible station-grade start from the existing platform stair trip.
 station:[[172.3,-1106],[162.8,-1106],[162.8,-1060]],
 job:[[162.8,-1060],[160,-1060],[110,-1060],[88.65,-1060],work.dockCentre],
 crew:[[162.8,-1060],[162.8,-1054.38],[170.91,-1054.38],[170.91,-1030.28],[143.58,-1030.28],[143.58,-1048.30],[148,-1048.30]],
 climb:[[148.00,-1048.30],[155.50,-1048.30],home.dockCentre],
 scale:[[88.65,-1060],[81,-1060],[79.55,-1060],[79.55,-1062.38]],
 counter:[[88.65,-1060],[89.70,-1060],[89.70,-1052.51],[89.296,-1052.51]]
};
export const drop=[2.15,1.35], radius=1.07;
export const len=r=>r.slice(1).reduce((s,[x,z],i)=>s+Math.hypot(x-r[i][0],z-r[i][1]),0);
export const measure=([x,z,X,Z])=>(X-x)*(Z-z);
export const num=(v,d=3)=>+v.toFixed(d);
