// T-059. Delivery vestibule on the ribbed, closed plant wall. The existing
// sill is 30 mm high. Divide it into two shallow risers with a brass edge.
export function parcel(group){
 group(1736,'parcel office',({box})=>{
   box('sill',-.815,3.02,.29,.81,0,.030,'tile');
   box('noser',-.815,3.02,.81,.872,0,.030,'brass');
   box('step',-.815,3.02,.872,1.205,0,.015,'wet');
   box('rib',-.815,3.02,1.205,1.249,0,.015,'steel');
   for(const x of [.008,.832,1.656,2.48])box('grip',x,x+.026,.419,.779,.03,.033,'ink');
   for(const x of [-.72,1.13]){
     box('transom rail',x+.11,x+1.67,.372,.379,2.106,2.157,'ink');
     box('lower bead',x+.11,x+1.67,.372,.379,.78,.851,'brass');
     for(const z of [x+.39,x+1.32])box('glass warning',z,z+.062,.372,.377,1.541,1.82,'red');
   }
   for(const x of [-.793,1.064,2.919])box('metal stop',x,x+.057,.29,.374,.035,2.66,'steel');
   for(const y of [.595,1.55,2.713])box('protective clip',3.1,3.53,2.62,2.65,y,y+.086,'ink');
   box('sill base',-3.51,-.87,1.55,1.589,.035,.223,'wet');
   box('inbox',-2.741,-1.631,1.62,1.641,.416,.507,'ink');
   box('brass lip',-2.805,-1.566,1.62,1.717,.507,.579,'brass');
   box('rail',-3.47,-.903,2.15,2.217,.86,.97,'brass');
   box('queue shelf',-2.96,-1.31,1.59,1.742,1.452,1.51,'steel');
   for(const x of [-2.83,-2.477,-2.173,-1.829]){
     box('collection carton',x,x+.264,1.599,1.881,.99,1.247,'rice');
     box('label',x+.083,x+.158,1.881,1.886,1.154,1.237,'paper');
   }
   for(let j=0;j<3;j++)box('desk grille',-3.22,-1.16,1.61,1.644,2.053+.092*j,2.09+.092*j,'ink');
   box('counter hood',-3.41,-.98,1.55,1.89,2.45,2.532,'vermilion');
   // Folded rain edge and continuous drop attached to the plant wall.
   box('collector',-3.82,3.82,3.04,3.148,3.492,3.538,'ink');
   box('drip',-3.82,3.82,3.148,3.177,3.492,3.61,'steel');
   for(let i=0;i<6;i++){
     const x=-3.66+i*1.439;
     box('strap',x,x+.045,3.177,3.198,3.451,3.621,'brass');
     box('understrap',x,x+.045,2.896,3.177,3.434,3.451,'steel');
     box('hanger',x,x+.045,2.896,2.956,3.451,3.47,'steel');
   }
   box('shoe',3.666,3.82,.062,.299,0,.381,'wet');
   box('lower leader',3.666,3.82,.112,.269,.381,3.47,'ink');
   box('upper leader',3.666,3.82,.112,.269,4.05,10.39,'steel');
   box('head return',3.666,3.82,0,.112,10.116,10.39,'steel');
   for(const h of [.675,2.798,4.693,6.416,8.149,9.823]){
     box('pipe stay',3.677,3.809,0,.112,h,h+.064,'brass');
     box('band',3.643,3.843,.269,.297,h-.019,h+.083,'brass');
   }
   for(const x of [-2.954,-1.98])box('marker support',x,x+.082,2.647,2.882,4.05,4.34,'ink');
   box('address frame',-3.187,-1.667,2.604,2.932,4.34,5.771,'ink');
   box('address panel',-3.125,-1.729,2.932,2.976,4.404,5.707,'vermilion');
   box('parcel icon',-2.882,-1.972,2.976,3.008,4.655,5.269,'rice');
   box('carton lid',-2.943,-1.911,2.976,3.008,5.31,5.473,'lemon');
   box('carton tape',-2.517,-2.337,3.008,3.028,5.044,5.465,'red');
   box('postage',-2.202,-2.069,3.008,3.021,4.744,4.834,'ink');
 });
}
