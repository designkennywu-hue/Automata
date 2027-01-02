// Paired fascia and projecting signs. Both use the same shop name and ink.
// One shared texture for the city, with no per-shop textures or draw calls.
export const shops={
  kitchen:['灣口麵館','老街飯堂','東橋水餃'],
  grocer:['新鮮蔬果','港邊雜貨'], tea:['小巷茶室','河畔冰室'],
  repair:['順風車行','長興電器'], bakery:['日光餅舖','南門麵包'],
  retail:['河岸超商','白塔書店','光明眼鏡','四季藥局','新城百貨']
};
const names=Object.values(shops).flat();
export const shopId=name=>names.indexOf(name);

export function signTexture(dev) {
  const X=GPUTextureUsage, canvas=document.createElement('canvas');
  canvas.width=1024; canvas.height=512;
  const ctx=canvas.getContext('2d');
  names.forEach((name,i)=>{
    for(const vertical of [false,true]) {
      const x=vertical?i*64:i%4*256, y=vertical?256:Math.floor(i/4)*64;
      const w=vertical?64:256, h=vertical?256:64;
      ctx.save();ctx.translate(x,y);
      ctx.fillStyle='#000';ctx.fillRect(0,0,w,h);
      ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.strokeRect(5,5,w-10,h-10);
      ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font='bold 43px "PingFang TC","Noto Sans CJK TC","Microsoft JhengHei",sans-serif';
      [...name].forEach((ch,j)=>{
        const u=128+(j-1.5)*54;
        ctx.fillText(ch,vertical?32:u,vertical?u:33,49);
      });
      ctx.restore();
    }
  });
  const tex=dev.createTexture({size:[1024,512],format:'r8unorm',mipLevelCount:5,usage:X.TEXTURE_BINDING|X.COPY_DST});
  for(let mip=0;mip<5;mip++) {
    const w=1024>>mip,h=512>>mip;
    if(mip) ctx.drawImage(canvas,0,0,w*2,h*2,0,0,w,h);
    const pixels=ctx.getImageData(0,0,w,h).data, ink=new Uint8Array(w*h);
    for(let i=0;i<ink.length;i++) ink[i]=pixels[i*4];
    dev.queue.writeTexture({texture:tex,mipLevel:mip},ink,{bytesPerRow:w},[w,h]);
  }
  return tex.createView();
}
