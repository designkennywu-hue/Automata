// City 8 is the authored district. Preserve its original parcel seeds by
// street node IDs. Editing a parapet or adding an entire slip road must not
// change the identity of a business or move a home in another block.
// These are generation starts, not stored geometry. New roads, clearance
// tests, adaptive lot fitting and any cells with new boundaries stay live.
export const cityPlan=Object.freeze({
  // Keep the plots downstream of public parks on their original streams.
  "1-4-51-53":65926784, "37-40-59-61":1705461454, "59-63-64-60":897584581,
  zoning:1854632639, bridges:1340777542, planting:144019206,
  "4-1-3":785364703,
  "1-5-6-7":1780159937,
  "5-8-10-6":1386102444,
  "3-12-13-4":1788477246,
  "17-15-3-1-7":1733391999,
  "20-17-7-6-10":1829614048,
  "8-18-20-10":1281471035,
  "23-22-12-3-15":1857850857,
  "25-23-15-17":1176665421,
  "27-25-17-20":1841386520,
  "18-28-27-20":751425283,
  "31-39-22-23":1936835179,
  "33-31-23-25":1173093343,
  "34-33-25-27-35":679058144,
  "28-36-35-27":296532339,
  "37-39-31":5613877,
  "40-37-31-33":13314291,
  "43-40-33-34":771254955,
  "36-43-34-35":1085290753,
});

// Surveyed centres of the 12 original City 8 tenants, in bookmark order.
// A new eligible shop nearby must not displace an existing lease. Each
// address is matched against the current lot, door and floor clearances.
export const cityLeases=[
  ['market',-9.34,6794.16],['book',97.73,6755.59],['radio',99.33,6912.23],
  ['home',181.83,6879.73],['repair',-156.24,6964.84],
  ['office',269.67,6928.61],['quick',166.02,6503.56],['party',195.23,6935.03],
  ['police',240.78,6915.78],['grocery',211.88,6877.25],
  ['building',127.65,6524.45],['mall',-256.85,6902.22]
];


// Public thresholds on City 8, in the Linen Court street frame. The
// kerbside pass happens before the building refits. Reserve clear frontage
// while it is still deciding which parking spaces to occupy. Leave a
// scooter bay at the breakfast counter between the two stretches.
const alleyCos=Math.cos(3.207375946),alleySin=Math.sin(3.207375946);
// The print shop has no through door. Its deliveries turn twice around
// the outside corner before reaching the hatch. Reserve the whole bend,
// with enough room for the body of a cargo machine on each leg.
const shopCos=Math.cos(.082439281),shopSin=Math.sin(.082439281);
function printArcade(x,z,r){
  const dx=x-181.83411,dz=z-6879.72985;
  if(Math.abs(dx)>38||Math.abs(dz)>21)return false;
  const u=dx*shopCos-dz*shopSin,v=dx*shopSin+dz*shopCos;
  const half=.79+r;
  return Math.abs(v+13.12)<half && u> -26.47-half && u< -4.49+half ||
    Math.abs(u+26.47)<half && v> -13.12-half && v<6.43+half ||
    Math.abs(v-6.43)<half && u> -26.47-half && u<30.4+half;
}
export function merchantKerb(x,z,r){
  if(printArcade(x,z,r))return true;
  const dx=x-242.16715,dz=z-6991.47465;
  if(Math.abs(dx)>37||Math.abs(dz)>23)return false;
  const u=dx*alleyCos-dz*alleySin, v=dx*alleySin+dz*alleyCos;
  if(v>3.43-r&&v<8.86+r)
    return (u>-11.34-r&&u<4.5+r)||(u>-32.11-r&&u< -17.216+r);
  // Side entrance, rear collection point and the shared loading lane.
  return v> -16.8-r&&v< -11.36+r&&u> -31.54-r&&u<1.27+r;
}
