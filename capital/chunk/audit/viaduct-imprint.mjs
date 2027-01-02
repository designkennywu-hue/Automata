// Four small monochrome printing plates share one additional row in
// City's existing mipmapped instrument atlas. Layout units are millimetres / 7.5.
export function underpassPrint(ctx,world){
 if(!world?.printStall)return;
 const y=world.rook.start+192;
 for(let j=0;j<4;j++){
  ctx.save();ctx.translate(j*256,y);ctx.beginPath();ctx.rect(0,0,256,64);ctx.clip();
  ctx.scale(1,.5);
  const fill=(x,b,w,h,ink='#fff')=>{ctx.fillStyle=ink;ctx.fillRect(x,b,w,h)};
  const label=(s,x,b,size,width,serif=false)=>{
   ctx.fillStyle='#fff';ctx.textAlign='left';ctx.textBaseline='alphabetic';
   ctx.font='bold '+size+'px '+(serif?'Georgia,serif':'Helvetica,Arial,sans-serif');
   ctx.fillText(s,x,b,width);
  };
  fill(0,0,256,128,'#000');
  if(j===0){
   // Sun behind a paper-cut city. Alley and bridge line make the horizon.
   ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(159,54,44,0,Math.PI*2);ctx.fill();
   for(const [x,h,w] of [[11,33,21],[36,56,18],[59,34,28],[91,72,19],[113,48,16],[133,25,32],[168,36,23],[196,68,19],[218,44,30]]){
    fill(x-2,111-h-2,w+4,h+2,'#000');fill(x,111-h,w,h);
    for(let k=0;k<3;k++)fill(x+3,116-h+6*k,w-6,3,'#000');
   }
   fill(0,90,256,19,'#000');fill(0,95,256,6);fill(0,119,256,3);
   for(const x of [27,99,171,243])fill(x,99,5,16);
  }else if(j===1){
   fill(8,7,238,4);label('THE NIGHT RUN',9,64,51,239,true);
   label('ARCHWAY PRINT WORKS',11,95,21,231);fill(8,112,238,4);
  }else if(j===2){
   label('NO.  08',10,68,62,231,true);fill(11,79,228,4);
   label('CITY   /   TWO INKS',12,111,23,228);
  }else{
   label('PICK UP AT THE WINDOW',10,35,23,236);
   label('First print at six. Last run at ten.',10,66,21,233,true);
   label('Proofs ready while you wait.',10,91,18,233,true);
   fill(10,103,232,3);label('LOCAL EDITION     08    /    60',10,123,14,227);
  }
  ctx.restore();
 }
}
