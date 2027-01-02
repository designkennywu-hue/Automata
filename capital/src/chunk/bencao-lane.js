// Existing scooter bays opposite the Camellia walk-up. Wheels sit on the
// lane 32 mm above the tea counter's service apron. Keep the street clear
// of stands, rails and markings where the two shop entrances face it.
import {scooter} from './tea-neighbour.js';
import {metal,stone,steel,ink} from './room-kit.js';
export function laneMopeds(w,lane,K,bikes){
  const {b}=K,paint=[.657,.643,.531];
  const bay=(u,v)=>v-(u < -16 ? .45 : .206);
  for(const [j,{i,u,v}] of bikes.sort((a,b)=>a.u-b.u).entries()){
    // Park clear of the raised sill. Customers can sit behind the
    // bakery pair while the trolleys take the centre of the lane.
    const depth=bay(u,v);
    scooter(w.data,i,lane,K,u,depth,j+1);
    w.data[i+1]+=.032;
  }
  for(const {rows} of K.groups.values())for(let i=1;i<rows.length;i+=12)rows[i]+=.032;
  for(const {u,v} of bikes){
    const depth=bay(u,v);
    for(const s of [-1,1]){
      b(u+s*.369,-.019,depth-.09,.043,.006,1.551,paint,stone);
      b(u+s*.276,-.019,depth-.889,.232,.006,.048,paint,stone);
    }
  }
  // Cast drain at each low point, with small lifting eyes in the rim.
  for(const u of [-17.31,-12.61,-7.334,-.513,3.11]){
    b(u,-.021,10.605,.848,.009,.309,ink,metal);
    for(const s of [-1,1]){
      b(u,-.013,10.605+s*.137,.848,.009,.031,steel,metal);
      b(u+s*.409,-.013,10.605,.028,.009,.24,steel,metal);
    }
    for(let j=-7;j<=7;j++)b(u+j*.052,-.012,10.605,.024,.005,.239,steel,metal);
  }
}
