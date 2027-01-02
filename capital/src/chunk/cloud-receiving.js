// Service yards in the rail district. Recessed dock plates, painted
// reversing guides and sheltered aprons informed by Xilin Districentre.
// https://www.capitaland.com/en/find-a-property/global-property-listing/businesspark-industrial-logistics/xilin-districentreab.html
const {max,floor}=Math;
const black=[.026,.035,.039],teal=[.068,.184,.162],pale=[.56,.531,.423],
  metal=[.172,.206,.229],ash=[.282,.285,.258],amber=[.887,.497,.046],
  zinc=[.446,.456,.44],oak=[.427,.269,.137],white=[.69,.65,.537];
export function industry(P,w,d,variant,lane){
  // Paired skylights follow the structural bays of each production hall.
  // The lane and the depth of the hardstand determine the vehicle apron.
  const h=6.7+variant%5,side=variant%2?1:-1;
  const trim=[[.146,.329,.354],[.58,.247,.103],[.241,.295,.201],[.369,.397,.477]][variant%4];
  const shell=d*.69,offset=(shell-d)/2;
  P(0,0,offset,w-.82,h,shell,'ribs',ash);
  const bays=max(2,floor(d/7));
  for(let j=0;j<bays;j++){
    const v=offset+shell*((j+.5)/bays-.5);
    P(0,h-.037,v,w,1.6,shell/bays-.05,'plain',j%2?pale:metal,0,0,'gable');
    P(0,h+1.42,v,w*.784,.395,.7,'ribbon',black,900);
  }
  const block=side*w*.317,entry=block-side*w*.074,face=d*.495;
  const deck=d*.19,dock=deck+3.14,end=d*.5+lane;
  P(block,0,d*.339,w*.346,h*.916,d*.312,'office',trim);
  P(block,h*.916,d*.339,w*.362,.484,d*.32,'raw',pale);
  P(-side*w*.164,4.448,deck+2.73,w*.59,.265,5.66,'raw',trim);
  P(-side*w*.164,4.323,deck+5.537,w*.592,.317,.194,'plain',metal,900);
  // One continuous slab, including the gate-office threshold. Two
  // independently aligned aprons here left a coplanar seam at each bay.
  P(0,-.068,(deck+end-.04)/2,w,.137,end-deck+.04,'paving',ash);
  // A separate glazed door and canopy for the gate office, and a
  // protected walking line between the door and the arriving freight.
  P(entry,.058,face+.026,2.58,3.189,.157,'raw',black,900);
  P(entry,3.19,face+.918,4.86,.18,2.02,'plain',metal,900);
  for(const q of [-1,1]){
    P(entry+q*.56,.152,face+.127,1.052,2.455,.067,'plain',teal,440);
    P(entry+q*.117,.928,face+.162,.041,.534,.091,'plain',zinc,180);
    P(entry+q*1.915,.064,face+1.283,.118,3.126,.127,'plain',white,440);
    P(entry+q*1.621,.069,(end+face+1.89)/2,.114,.008,end-face-2,'plain',white,440);
  }
  P(entry,2.701,face+.132,2.18,.41,.073,'plain',zinc,440);
  P(entry,3.139,face+1.185,1.35,.059,.219,'glow',[1,.876,.56],180);
  P(block+side*w*.073,.446,face+.063,w*.135,2.649,.155,'plain',black,440);
  for(const q of [-1,1])P(block+side*w*.073+q*w*.033,.581,face+.152,w*.062,2.354,.046,'plain',metal,440);
  // The concrete platform runs all the way back to the wall. Model
  // the loading leveller, shutter tracks and rubber contact cushions.
  const count=w>50&&variant%3!==1?4:3;
  const pitch=w*.545/count,centre=-side*w*.163;
  P(centre,.06,(deck+dock)/2,w*.547,1.03,dock-deck+.037,'raw',ash);
  P(centre,.971,dock+.026,w*.55,.132,.194,'plain',zinc,900);
  for(let i=0;i<count;i++){
    const u=centre+side*pitch*(i-(count-1)*.5);
    const darkDoor=(i+variant)%5===0,bayWidth=3.956;
    P(u,1.081,deck+.077,bayWidth+.41,3.24,.257,'plain',black,900);
    P(u,darkDoor?2.851:1.194,deck+.234,bayWidth,darkDoor?1.27:2.924,.093,
      'ribs',darkDoor?ash:metal,900);
    P(u,4.239,dock+.334,1.117,.219,.251,'glow',[.934,.728,.449],440);
    P(u,.426,dock+.09,2.824,.682,.211,'plain',teal,440);
    P(u,1.105,dock+.113,2.81,.047,.226,'plain',amber,440);
    for(const q of [-1,1]){
      P(u+q*1.814,.397,dock+.153,.393,.796,.273,'plain',black,440);
      P(u+q*2.118,1.077,deck+.216,.171,3.133,.252,'plain',white,440);
      P(u+q*2.436,.065,dock+.67,.209,1.163,.201,'plain',amber,440);
      P(u+q*2.436,.881,dock+.67,.218,.228,.219,'plain',black,180);
      P(u+q*2.076,.069,(dock+end)/2,.102,.01,end-dock-.58,'plain',white,440);
    }
    // Pallets appear in occupied doors and leave adjacent bays clear.
    if(darkDoor||i===variant%count){
      const stack=darkDoor?1:2,at=u+(darkDoor?.3:-1.033);
      for(let j=0;j<stack;j++){
        const y=1.09+j*.933;
        for(const q of [-1,1])P(at+q*.406,y,deck+1.244,.153,.139,1.184,'plain',oak,180);
        P(at,y+.138,deck+1.244,1.242,.056,1.224,'plain',oak,180);
        P(at,y+.194,deck+1.244,1.146,.739,1.065,'plain',j?trim:pale,180);
        P(at+.291,y+.362,deck+1.779,.331,.207,.011,'plain',white,180);
      }
    }
  }
  return {entry:[entry,.069,face+.17],height:h+1.815};
}
