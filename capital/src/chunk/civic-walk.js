// Local metre survey of the three recesses in square.js. The arcade is
// carried on the existing podium, whose edge is offset from the tower by
// 2 m. No central posts on the keeper's route between the dock and door.
import {kit,wood,stone,metal,brass,bronze,ink,lamp,steel,walnut,honey,shade} from './room-kit.js';
const pale=[.481,.445,.384], limestone=[.369,.329,.276], granite=[.183,.173,.16];
const deep=[.037,.072,.078], aged=[.09,.149,.136], dark=[.049,.047,.044];
const half=Math.PI/2;
export function civicWalk(f,S,parent){
  const library=S.type==='reading', registry=S.type==='records';
  const K=kit(f,13,{...S,frontEdge:-30}),{b,emit,lit,cyl,roll}=K;
  const floor=-f.y;
  // Recessed windows and a service gate on the blind podium returns.
  for(const q of [-1,1]){
    const pad=library?(q<0?8.5:7.5):q<0?5.5:10.5;
    const full=pad>=7.5;
    const col=pad-(full?2.27:.493);
    const face=(d,y,z,w,h,t,c,m=stone,r)=>b(q*(pad-d),y,z,t,h,w,c,m,0,roll(),r);
    const post=(d,y,z,w,h,c)=>face(d,y,z,w,h,.248,c);
    for(const [y,t,h,c] of [[floor,.297,.372,granite],[.296,.391,.078,pale],[3.883,.389,.231,limestone],
      [4.106,.671,.09,pale],[4.19,.573,.356,limestone],[4.539,.834,.18,pale]]){
      face(t*.5-.023,y,8,17.012,h,t,c,stone,495);
    }
    for(let j=0;j<5;j++){
      const z=1.2+3.4*j, gate=j===(registry?2:3)&&q>0;
      face(.036,.372,z,2.694,3.37,.104,granite);
      face(.103,gate?.384:.766,z,2.437,gate?2.834:2.448,.065,gate?walnut:deep,gate?wood:metal);
      for(const sign of [-1,1]){
        post(.148,.341,z+sign*1.298,.143,2.681,pale);
        face(.154,.753,z+sign*.648,.067,2.398,.055,aged,metal);
        if(gate)face(.204,1.01,z+.134*sign,.043,.515,.102,bronze,brass);
      }
      face(.176,gate?.333:.696,z,2.736,.084,.346,pale);
      face(.161,gate?.347:.71,z,.103,gate?2.861:2.499,.076,aged,metal);
      face(.152,2.398,z,2.471,.092,.053,aged,metal);
      face(.153,3.069,z,2.534,.17,.176,pale);
      face(.153,3.21,z,.239,.352,.176,bronze,brass);
      if(!gate){
        face(.182,1.269,z,2.474,.036,.089,bronze,brass,110);
        for(let i=-6;i<=6;i++)face(.187,.779,z+i*.183,.016,.481,.023,ink,metal,84);
      }
      if(j%2===0){
        face(.327,3.58,z,1.093,.068,.305,ink,metal);
        lit(q*(pad-.393),3.551,z,.136,.031,.799,lamp,2.16);
      }
    }
    for(let j=0;j<=5;j++){
      const z=-.5+3.4*j;
      post(.141,floor,z,.467,4.15,limestone);
      if(full){
        emit('inColumn',q*col,floor,z,.566,3.102,.566,limestone,stone);
        b(q*col,2.972,z,.632,.142,.638,pale,stone);
        if(j<5)emit('inArch',q*col,3.061,z+1.7,3.493,1.294,.429,pale,stone,half);
      }
    }
    if(full){
      face(1.208,4.327,8,17.607,.309,2.668,limestone);
      face(2.289,4.6,8,17.73,.186,.792,pale);
      for(let i=0;i<5;i++)face(1.175,4.179,1.2+3.4*i,.171,.169,2.254,granite);
    }
    // The upper levels retain vertical piers and a deep sill at flight scale.
    for(let i=0;i<5;i++){
      const z=2.8+i*2.6;
      face(-1.836,4.943,z-1.285,.309,51.825,.371,limestone,stone,1340);
      for(let j=0;j<10;j++){
        const y=5.412+j*5.136;
        face(-1.935,y,z,1.814,3.798,.166,roll()<.23?aged:deep,metal,893);
        face(-1.812,y-.152,z,2.133,.164,.432,pale,stone,682);
        face(-1.839,y,z,.099,3.794,.081,steel,metal,256);
        face(-1.838,y+2.885,z,1.87,.122,.103,steel,metal,256);
      }
    }
    for(let j=0;j<3;j++){
      const v=10.368+j*4.561,x=q*3.769;
      // A planted stone box with its integrated seat facing the centre line.
      b(x,floor,v,1.561,.413,2.918,limestone,stone);
      b(x,.336,v,1.627,.106,2.977,pale,stone);
      b(x,.438,v,1.454,.025,2.815,dark,stone);
      for(const a of [-1,1]){
        b(x-.988*q,floor,v+a*.894,.465,.451,.222,granite,stone);
        b(x-.988*q,.348,v+a*.894,.477,.055,.244,bronze,brass);
      }
      for(let k=0;k<5;k++)b(x-q*(.8+.107*k),.396,v,.098,.058,2.283,k===2?honey:walnut,wood);
      const lampZ=v+1.766,u=q*3.282;
      cyl(u,floor,lampZ,.317,.337,granite,stone);
      cyl(u,.256,lampZ,.116,3.335,aged);
      for(const [h,w] of [[.32,.226],[2.96,.319],[3.481,.449]])b(u,h,lampZ,w,.083,w,bronze,brass);
      lit(u,3.03,lampZ,.224,.453,.224,lamp,3.216);
      for(let k=0;k<4;k++)b(u+(k%2?.131:-.131),3.024,lampZ+(k<2?.131:-.131),.028,.493,.029,ink,metal);
    }
    // Finish the inner wall of the pavilion and mark its break with the
    // colonnade. Applied on the OUTSIDE, clear of the cabinets and artwork.
    for(let k=0;k<3;k++){
      const z=-2.311+2.314*k;
      b(q*4.226,.234,z,.087,3.627,2.061,limestone,stone);
      b(q*4.29,.481,z,.047,2.997,1.761,granite,stone);
      for(let j=-3;j<=3;j++)b(q*4.321,.541,z+j*.204,.059,2.82,.048,pale,stone);
      b(q*4.323,.349,z,.184,.146,1.934,pale,stone);
    }
  }
  if(registry){
    // A weatherproof public counter and numbered call lights help distinguish
    // the records entrance even with the sign texture disabled.
    for(let j=0;j<3;j++)b(0,4.169+j*.118,3.844,7.743+j*.212,.096,.534+j*.188,j===1?bronze:pale,j===1?brass:stone);
    b(2.391,floor,4.422,1.669,1.055,.38,aged,metal);
    b(2.391,.964,4.529,1.815,.075,.654,pale,stone);
    for(const u of [1.582,3.196])b(u,1.034,4.304,.074,1.14,.093,bronze,brass);
    b(2.391,2.137,4.328,1.815,.094,.301,aged,metal);
    b(2.391,1.227,4.309,1.526,.847,.061,deep,metal);
    for(let i=0;i<4;i++){
      const h=1.34+i*.17;
      lit(1.857,h,4.346,.086,.054,.01,i===2?[.289,.783,.497]:lamp,1.694);
      for(let j=0;j<3;j++)lit(2.143+.324*j,h,4.346,.128+.118*roll(),.014,.01,[.642,.714,.643],1.319);
    }
    f.mark('street writing shelf',2.391,4.647,1.04);
  }else if(library){
    // Reading stands on the sheltered side. A return slot faces the path.
    const x=-5.104;
    b(x,floor,2.431,1.388,.126,.754,granite,stone);
    b(x,.051,2.431,1.284,1.372,.646,aged,metal);
    b(x,1.416,2.431,1.399,.119,.713,bronze,brass);
    b(x,.945,2.754,.999,.179,.073,ink,metal);
    b(x,.91,2.787,1.117,.048,.195,bronze,brass);
    for(let j=-5;j<=5;j++)b(x+j*.098,.156,2.759,.041,.61,.043,bronze,brass);
    f.mark('street return slot',x,2.868,1.011);
    for(const z of [11.591,15.556]){
      const u=-7.391;
      b(u,floor,z,1.151,.998,2.172,granite,stone);
      b(u,.913,z,1.239,.074,2.216,pale,stone);
      for(const d of [-.62,.604])K.books(u-.458,.988,z+d,7);
    }
  }else{
    for(const q of [-1,1]){
      const x=3.598*q;
      b(x,floor,5.136,.697,.489,.71,pale,stone);
      emit('inPot',x,.412,5.136,.791,.678,.791,aged,metal);
      K.plant(x,.818,5.136,.901,aged);
    }
  }
  // Rear masonry runs right across the recess, behind the portico roof.
  for(let j=-4;j<=4;j++){
    const x=j*3.17;
    b(x,4.814,-5.823,.38,51.933,.421,limestone,stone,0,roll(),1050);
    if(j===4)continue;
    for(let k=0;k<8;k++){
      const h=6.153+6.142*k;
      b(x+1.585,h,-5.896,2.296,4.466,.227,deep,metal,0,roll(),889);
      b(x+1.585,h-.113,-5.766,2.517,.181,.522,pale,stone,0,roll(),585);
      b(x+1.585,h,-5.74,.108,4.521,.106,bronze,brass,0,roll(),228);
    }
  }
  const [x,z]=f.at(0,8.43);
  for(const [id,g] of K.groups){
    g.bounds={x,y:f.y+18.08,z,r:44.3};
    parent.groups.set('portico-'+id,g);
  }
  f.special={...f.special,promenade:[-.714,18.1,1.65,-3,-6,69]};
}
