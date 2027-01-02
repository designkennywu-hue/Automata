// Simple blocks. Existing street axes, station, winch alignment and stairs stay put.
// Keep heights independent of the narrow passages at ground level.
export function yards(groups,site,trip){
  // The cart receiving street turns along u -139 between pairs of sheds.
  // The bridge remains visible between the north and south rows.
  function shed(name,x,X,v,V,h,door,tone,roof,cap){
    site(name,box=>{
      // Open loading bay 5 m deep with a recessed floor and a low dock.
      // Slide the loading slot from one end of the frontage to the other.
      const fromLeft=door<0,l=fromLeft?x:X-5,r=l+5;
      const b=Math.min(6.7,h*.6),a=v+2.4,z=V-3.1;
      box(fromLeft?r:x,fromLeft?X:l,v,V,.14,b,'stone');
      box(l,r,v,a,.14,b,tone);
      box(l,r,z,V,.14,b,'shade');
      box(l,r,a,z,.14,.85,'deck');
      box(x,X,v,V,b,b+1.3,'arch');
      const R=h-1.5;
      box(x,X,v,V,b+1.3,R,tone);
      if(roof==='stepped'){
        box(x,X,v,V,R,h,'blue');
        box(x+1.1,X-1.1,v+1.5,V-4.5,h,h+cap,tone);
      }else if(roof==='monitor'){
        const m=(x+X)/2;
        box(x,X,v,V,R,h,'roof');
        box(m-2.1,m+2.1,v+1,V-1,h,h+cap,'rust');
      }else if(roof==='corner'){
        box(x,X,v,V,R,h,'plinth');
        box(l,r,v,V-6,h,h+cap,'blue');
        box(l,r,v,V-6,h+cap,h+cap+1.2,'mark');
      }
    });
  }
  shed('Coil receiving',-160,-123,-1178,-1154,16,1,'blue','monitor',5.6);
  shed('Cable payout',-160,-143,-1148,-1114,21,1,'rust','stepped',9);
  shed('Chain brake',-135,-123,-1146,-1127,11,-1,'stone','corner',5);
  shed('Yard clerk',-135,-123,-1122,-1113,8,-1,'blue','monitor',2.5);
  shed('Bogies',-160,-144,-1098,-1079,15,1,'blue','corner',6.5);
  shed('Press room',-160,-144,-1074,-1043,20,1,'shade','monitor',5);
  shed('Wheel lathe',-136,-123,-1099,-1070,14,-1,'plinth','stepped',3);
  shed('Forgings',-136,-123,-1060,-1042,17,-1,'rust','corner',12.5);
  shed('Parts return',-227,-207,-1056,-1042,12,1,'shade','corner',6);
  // Two narrow working spaces behind the crossing. Leave each old pier clear.
  shed('Machine spares',-231,-218,-948,-929,8,1,'blue','monitor',1.7);
  shed('Gauge repair',-132,-122,-955,-931,13,-1,'stone','corner',7.5);
  // Make the ends of the square read from the intake roof without
  // occupying the open 39 x 80 m transfer space or either cross street.
  shed('Outbound',123,144,-1179,-1158,22,-1,'stone','stepped',5.5);
  shed('Night collection',149,161,-1179,-1158,12,1,'blue','corner',4.5);
  shed('Intake partner',123,141,-1052,-1038,12,-1,'blue','corner',5);
  shed('Station crew room',154,169,-1052,-1039,9,-1,'plinth','monitor',2.7);
  // The warehouse steps out of the path of the bent road. Each offset
  // becomes a dock instead of leaving another triangular apron.
  shed('Cage return',123,144,-1008,-997,16,-1,'rust','corner',9.8);
  shed('Forklift stores',133,153,-991,-978,11,-1,'blue','monitor',3.5);
  shed('Rail transfer',145.5,174,-973,-959,16,-1,'shade','stepped',4.2);
  shed('Weigh slips',155,171,-955,-942,10,-1,'rust','monitor',3.2);
  shed('Parcel lift',153,174,-1009,-996,19,1,'plinth','corner',6.5);
  shed('Packing press',158,175,-991,-978,20,-1,'stone','stepped',10.1);
  // Ground uses in the rail shadows are small and low. The busy doors
  // face the service lanes, clear of through vehicles.
  site('Switch house',box=>{
    box(95,100,-915,-906,.14,4.1,'shade');
    box(95,100,-915,-911,4.1,5.3,'mark');
  });
  // The chain of slip sheds keeps the low maintenance path narrow.
  // Stop at the two workshop bends, underpass and high road.
  for(const [i,[v,V,h]] of [[-1178,-1154,9],[-1147,-1120,12],[-1093,-1074,8],
    [-1069,-1045,5.8],[-1010,-978,11],[-972,-951,6.7],[-945,-908,9.2]].entries()){
    const l=i%2?-22:-21,r=-13;
    if(i>0)site('Tow gear '+i,box=>{
      box(l,r,v,V,.14,h-1,i%3===1?'rust':'shade');
      box(l,r,v,V,h-1,h,'deck');
      if(i%2)box(l+2,r,v+1,V-9,h,h+4,'blue');
    });
    site('Pump '+i,box=>{
      const b=i%2?19:20;
      box(13,b,v,V-3,.14,h*.65,'blue');
      box(13,b,v,V-3,h*.65,h*.65+1,'stone');
      box(13,b-2,v+2,v+6,h*.65+1,h*.65+4.5,i%2?'rust':'plinth');
    });
  }
  // The changed roof levels pick out a few industrial users. The handling
  // equipment sits wholly on one lower roof. Keep low edges near the bridge.
  const lifts=[
    ['Station 49.5 -1162.5',11,'blue'],['Station 81.5 -1162.5',17,'shade'],
    ['Station 44.5 -1130.5',5,'stone'],['Station 84.5 -1130.5',10,'blue'],
    ['Station 46.5 -1082.5',8,'plinth'],['Station 78.5 -1082.5',6,'rust'],
    ['Station 40.5 -1055',7,'blue'],['Station 211 -1168',11,'stone'],
    ['Station 213 -1120',17,'rust'],['Station 211 -1072',8,'blue'],
    ['Parcel hall 49.5 -993.5',11,'blue'],['Parcel hall 79.5 -993.5',8,'stone'],
    ['Parcel hall 46.5 -939.5',17,'shade'],['Parcel hall 76.5 -939.5',6,'plinth'],
    ['Parcel hall 214.5 -985',9,'blue'],['Parcel hall 179 -932.5',11,'rust'],
    ['Dispatch -220 -1167.5',9,'blue'],['Dispatch -221 -1119.5',14,'rust'],
    ['Dispatch -220 -1071.5',7,'plinth'],['Machining -82.5 -990.5',9,'stone'],
    ['Machining -50.5 -938.5',12,'blue'],['Machining -82.5 -938.5',5,'plinth'],
    ['Cable stores -51 -1128',6,'rust'],['Crew kitchen -78 -1049',3,'shade']
  ];
  for(const [i,[id,rise,tone]] of lifts.entries()){
    const g=groups[id];if(!g)continue;
    const {x,X,v,V,h}=g.boxes.reduce((p,q)=>p.h>q.h?p:q);
    site('Over '+id,box=>{
      const l=x+(i%2?0:1.1),r=X-(i%2?.8:0);
      if(i%4===0){
        box(l,r,v,V-2,h,h+rise*.6,tone);
        box(l,r,v,v+(V-v)*.58,h+rise*.6,h+rise,'stone');
      }else if(i%4===1){
        box(l,r,v+1,V-1,h,h+rise-1,tone);
        box(l,r,v+1,V-1,h+rise-1,h+rise,'arch');
      }else if(i%4===2){
        box(l,r,v+1,V-1,h,h+rise*.62,tone);
        box(l+.4,l+(r-l)*.42,v+1,V-1,h+rise*.62,h+rise,'blue');
      }else{
        const m=(v+V)/2;
        box(l,r,v,m-1.3,h,h+rise,tone);
        box(l,r,m+1.3,V,h,h+rise-1.4,'plinth');
      }
    });
  }
  site('streetEdges',box=>{
    // Recessed loading yards bound the 22 m freight link. The curb
    // breaks for the bridge and the two cross-street routes.
    for(const [x,l,r] of [[97,-1181,-1114],[121,-1181,-1158],
      [121,-1052,-1038],[97,-1010,-983],[97,-955,-952],[122,-1009,-996]]){
      box(x-1,x,l,r,.14,.33,'arch');
    }
    // Keep the six-metre lane at the station completely open.
    for(const [x,X,v] of [[123,159,-1158],[123,159,-1053],[123,147,-1147]]){
      box(x,X,v,v+.8,v===-1147||v===-1067.8?.175:.14,.45,'shade');
    }
    // A staging wall distinguishes the station loading apron from
    // both streets. Leave an eight-metre gap for the handcart link.
    for(const [x,X] of [[122,134],[142,158]]){
      box(x,X,-1067.55,-1067,.175,1.1,'blue');
      box(x,X,-1067.55,-1067,1.1,1.36,'arch');
    }
    box(122,143,-1052.15,-1052.01,.14,.46,'stone');
    // The lower street turns at a stepped dock instead of merging
    // directly into the freight apron under the high road.
    for(const [x,X,v,V] of [[96,97,-1053,-1040],[96,97,-1099,-1068],[95,96,-1008,-983],
        [96,97,-982,-967],[95,96,-946,-926],[32,33,-1011,-979]]){
      box(x,X,v,V,.14,1.1,'stone');
    }
    for(const [x,v,w] of [[96,-1098,12],[96,-1077,7],[95,-1006,15],[96,-980,9],[95,-945,14]]){
      box(x,x+1,v,v+w,1.1,1.34,'mark');
    }
  });
  trip('dispatch', [[-109,-1106],[-139,-1106],[-139,-1120],[-139,-1135],[-139,-1151],[-155,-1151]]);
  trip('dock',[[110,-1060],[128,-1060],[145,-1060],[145,-1043],[147,-1043]]);
  trip('crates',[[112,-992],[128,-992.4],[130,-983],[130,-974],[132,-968]]);
}
