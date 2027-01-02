// Additional rows on the same mipmapped monochrome sheet as the street signs.
// Both the facade and the small interior marque use the same lettering.
export const SIGNS = [
  'NIGHT MARKET', 'WILLOW BAKERY', 'CLOUD NINE', 'CIVIC ARCHIVE', 'CANTINA',
  'FERN HOUSE', 'FLIGHT OPS', 'EXCHANGE', 'TIDEWORKS', '夜市食堂',
  'PAPER & INK', 'WORKBENCH', 'RADIO ROOM', 'COFFEE', 'STILL LIFE',
  'CERAMICS', 'MARINE SUPPLY', 'RECORDS', 'DISPATCH', 'READING ROOM',
  'ORDER HERE', 'FRESH BREAD', 'DEPARTURES', 'MERIDIAN', 'EXPRESS',
  'FRESHWAY', 'POLICE', 'PRIVATE OFFICE', 'SITE WORKS', '湯麵',
  'ARCADE', 'REPAIRS'
];
export function lettering(ctx,world) {
  // The civic, harbour and airfield rooms never coexist with the City
  // shop. Use their free cells here without allocating a second atlas.
  const lane={};
  if(world?.interiors?.some(f=>f.paperCourt))lane[31]='RETURNS';
  if(world?.cityParks?.length)lane[27]='公園步道';
  // The marine supply shop is specific to the harbour. Its cell can
  // serve a second bookshop in City, preserving Laundry's pickup sign.
  if(world?.interiors?.some(f=>f.tenants?.length))lane[16]='文集書房';
  if(world?.interiors?.some(f=>f.type==='inn'))Object.assign(lane,{3:'OLARIA',7:'2   CASA',10:'3   BARRO',19:'4   VINHO'});
  if(world?.interiors?.some(f=>f.type==='tea'))lane[7]='源和茶行';
  if(world?.breakfastShop)lane[31]='永昌早點';
  if(world?.squareKiosk)lane[10]='CIVIC PRESS';
  if(world?.pondOptics)lane[10]='연못안경';
  if(world?.lindenCafe)lane[14]='LINDEN';
  if(world?.doce)lane[14]='DOCE';
  if(world?.kitchenware)lane[10]='萬興餐具';
  if(world?.tideMarket)Object.assign(lane,{14:'ΘΑΛΑΣΣΑ',21:'ICE'});
  if(world?.crewCanteen)Object.assign(lane,{21:'RETURN',22:'CREW MESS'});
  if(world?.interiors?.some(f=>f.type==='grain'))lane[22]='稻香米行';
  if(world?.threadLane)Object.assign(lane,{3:'巷口西服',6:'衣服修改',8:'二樓住宅'});
  if(world?.linenCourt)Object.assign(lane,{17:'錦巷洗衣',19:'取件櫃檯'});
  ctx.save();
  ctx.fillStyle='#000'; ctx.fillRect(0,512,1024,512);
  SIGNS.forEach((text,i)=>{
    const x=i%4*256, y=512+Math.floor(i/4)*64;
    const classic=[1,3,4,7,10,14,15,19,24,27].includes(i);
    ctx.fillStyle='#fff'; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.font=classic?'bold 36px Georgia,serif':'bold 38px Helvetica,Arial,"PingFang TC",sans-serif';
    ctx.fillText(lane?.[i]??text,x+128,y+34,234);
    if(classic){ctx.fillRect(x+11,y+7,234,1);ctx.fillRect(x+11,y+57,234,1);}
  });
  ctx.restore();
}

// Two 512 × 256 panels at the end of the sign sheet. Read the leases that
// produced the actual fascias, including a joined two-bay store. Never draw
// pads for empty units or refer to a hypothetical floor in a shorter mall.
export function directoryFaces(ctx,world,height){
  const hall=world?.interiors?.find(site=>site.tenants?.length);
  if(!hall)return;
  ctx.save();
  const fill=(x,y,w,h,g)=>{ctx.fillStyle='rgb('+g+','+g+','+g+')';ctx.fillRect(x,y,w,h);};
  const text=(s,x,y,size,w,g=246)=>{
    ctx.fillStyle='rgb('+g+','+g+','+g+')';
    ctx.font='600 '+size+'px Helvetica,Arial,"PingFang TC",sans-serif';
    ctx.fillText(s,x,y,w);
  };
  ctx.textBaseline='middle';ctx.textAlign='left';
  const top=height-256;
  for(const side of [-1,1]){
    const x=side<0?0:512, levels=hall.volume.levels;
    const shops=hall.tenants.filter(t=>t.side===side);
    const n=shops.filter(t=>t.level===0).length;
    const dw=477/levels,dy=166/n;
    fill(x,top,512,256,9);
    text(side<0?'WEST   西館':'EAST   東館',x+19,top+28,23,166);
    text('FLOOR GUIDE',x+336,top+28,17,144,164);
    fill(x+18,top+47,476,2,154);
    for(let k=0;k<levels;k++){
      const u=x+19+k*dw;
      text((k+1)+'F',u,top+66,20,49);
      fill(u+46,top+65,dw-64,2,88);
      for(const t of shops.filter(t=>t.level===k)){
        const v=top+83+(t.index+.5)*dy;
        text(String(t.index+1).padStart(2,'0'),u,v,14,21,134);
        text(t.name,u+26,v,Math.min(19,dy*.71),dw-41,t.anchor?255:209);
        if(t.anchor)fill(u-8,v-dy*.5,3,dy,224);
      }
    }
  }
  ctx.restore();
}
