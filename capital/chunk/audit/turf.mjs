import assert from 'node:assert/strict';
import {turfWeight} from '../../src/chunk/planting-weight.js';
// 100 m square surrounding the lawn from the drone screenshot. Check the
// original diagonal periods and their multiples, including negative cells.
const old=(x,z)=>.5+.24*Math.sin(.61*x+.37*z)+.17*Math.sin(.82*z-.41*x)+.09*Math.cos(2.4*x+.87*z);
function correlation(fn,dx,dz){
  let n=0,s=0,t=0,a=0,b=0,c=0;
  for(let z=6791;z<6891;z+=.5)for(let x=-562;x< -462;x+=.5){
    const u=fn(x,z),v=fn(x+dx,z+dz);
    n++;s+=u;t+=v;a+=u*u;b+=v*v;c+=u*v;
  }
  return (n*c-s*t)/Math.sqrt((n*a-s*s)*(n*b-t*t));
}
const shifts=[[4.33722,9.83103],[7.90338,3.95169],[-3.56616,5.87934]];

for(const [x,z] of shifts)for(const k of [1,2,3]){
  const before=correlation(old,k*x,k*z),now=correlation(turfWeight,k*x,k*z);
  console.log(k*x,k*z,before.toFixed(4),now.toFixed(4));
  assert(Math.abs(now)<.3);
}
