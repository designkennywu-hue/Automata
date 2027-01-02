// Railway shops are built after the plot register. Test the whole kerbside
// parking bay in both local frames, as a turn can put a bumper in the shop.
export function railParking(){
  const shops=[],cars=[];
  return {
    // Adjacent blocks propose their kerbside bays independently. Only a
    // successful placement reserves space, so a rejection cannot block the
    // next row. Use the full oriented body, including the two bumpers.
    tryPark(x,y,z,yaw,w,h,d){
      const a=Math.cos(yaw),b=-Math.sin(yaw),r=Math.hypot(w,d)/2;
      for(const car of cars){
        const dx=x-car.x,dz=z-car.z;
        if(dx*dx+dz*dz>(r+car.r)**2||y>=car.top||y+h<=car.y)continue;
        const {u,v,width,depth}=car;
        const c=Math.abs(a*u+b*v),s=Math.abs(a*v-b*u);
        if(2*Math.abs(dx*a+dz*b)>w+width*c+depth*s||2*Math.abs(dz*a-dx*b)>d+depth*c+width*s)continue;
        if(2*Math.abs(dx*u+dz*v)>width+w*c+d*s||2*Math.abs(dz*u-dx*v)>depth+d*c+w*s)continue;
        return false;
      }
      cars.push({x,y,z,top:y+h,u:a,v:b,r,width:w,depth:d});
      return true;
    },
    reserve(x,z,yaw){
      shops.push({x,z,u:Math.cos(yaw),v:-Math.sin(yaw)});
    },
    fits(x,z,[a,b]){
      for(const {x:X,z:Z,u,v} of shops){
        const dx=x-X,dz=z-Z;
        if(dx*dx+dz*dz>81)continue;
        const c=Math.abs(a*u+b*v),s=Math.abs(a*v-b*u);
        // The car is 4 m along the kerb and 1.70 m across it. Shop side 8.60 m.
        const span=4.3*(c+s);
        if(Math.abs(dx*a+dz*b)>=2+span||Math.abs(dz*a-dx*b)>=.85+span)continue;
        if(Math.abs(dx*u+dz*v)>=4.3+2*c+.85*s||Math.abs(dz*u-dx*v)>=4.3+2*s+.85*c)continue;
        return false;
      }
      return true;
    }
  };
}
