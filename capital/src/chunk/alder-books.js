// The low island, face-out jackets and end display in the Cedar Hills
// store are the references. Here the glazed return stays open to read in.
// https://www.powells.com/bookstore/powells-books-at-cedar-hills-crossing
import {lay,MESH} from '../meshes.js';
import {box,tube} from './under-base.js';
import {metal,wood,brass,linen,china,ink,steel,paper,bronze,honey,walnut,shade} from './room-kit.js';
import {letters} from './channel-letters.js';
const {sin,cos,PI}=Math;
const leather=[.506,.101,.048],fir=[.061,.211,.128],blue=[.046,.136,.229],
  ochre=[.745,.347,.047],cloth=[.68,.51,.282],shell=[.914,.804,.574],rose=[.613,.256,.201];

// Single batches for a small rotating range of coloured cloth bindings,
// page blocks, contrasting jackets and foil titles. The shelf can be
// viewed on either long side and above the balcony through the street glass.
const finishes=[[ink,linen],[leather,linen],[fir,linen],[blue,linen],[ochre,linen],
  [rose,linen],[paper,linen],[bronze,brass],[walnut,wood],[honey,wood]];
function editions(){
  if(MESH.alderBooks0)return;
  const sets=finishes.map(()=>[]),oak=sets[9],foil=sets[7];
  function block(i,x,y,z,w,h,d){
    box(sets[i],x-w*.5,y,z-d*.5,x+w*.5,y+h,z+d*.5);
  }
  function jacket(i,x,y,z,s,w,h){
    block(i,x,y,z,.038,h,w);
    block(6,x+s*.015,y+.006,z,.013,h-.012,w-.011);
    block(i,x+s*.023,y,z,.006,h,w);
    const c=i===4||i===5?0:6;
    if(i===3||i===5){
      // A small sun with a two-tone fir tree and two ridgelines.
      block(4,x+s*.028,y+h*.758,z+w*.192,.005,.04,.04);
      for(let k=0;k<9;k++){
        const v=z+(k-4)*w*.1;
        block(0,x+s*.028,y+.021,v,.005,h*(.214+.094*cos(k*.81)),w*.101);
        block(2,x+s*.031,y+.02,v,.005,h*(.17+.075*sin(k*.68)),w*.101);
      }
      for(let k=0;k<6;k++)block(c,x+s*.033,y+h*(.231+.065*k),z-w*.139,.006,h*.069,w*(.617-.092*k));
      block(6,x+s*.029,y+h*.91,z,.005,.011,w*.69);
      return;
    }
    block(c,x+s*.028,y+.811*h,z,.005,.034*h,.826*w);
    block(7,x+s*.028,y+.729*h,z,.006,.014,.563*w);
    if(i%2){
      for(let j=0;j<3;j++)block(c,x+s*.028,y+h*(.139+.086*j),z+(j-1)*w*.21,.005,h*(.456-.103*j),w*.128);
    }else{
      const R=w*.287;
      tube(foil,Array.from({length:17},(_,j)=>[x+s*.03,y+h*.414+sin(j*PI/8)*R,z+cos(j*PI/8)*R]),.006,4,true);
      block(c,x+s*.028,y+h*.363,z,.004,.059,.2*w);
    }
  }
  // Broad plinth, low backboard and three stepped browsing surfaces.
  block(8,0,0,0,.979,.139,1.804);
  block(9,0,.139,0,1.102,.051,1.926);
  // House the centre partition inside the oak end boards. A flush
  // end grain on both timbers caused depth shimmer from the gallery.
  block(8,0,.19,0,.049,1.055,1.902);
  block(9,0,1.245,0,.11,.058,1.975);
  for(const s of [-1,1])block(9,0,.19,s*.928,1.071,.473,.065);
  for(const s of [-1,1])for(let k=0;k<3;k++){
    const x=s*(.394-k*.149),h=.195+k*.361;
    if(k)block(9,x,h-.043,0,k===1?.577:.231,.043,1.874);
    const n=k===2?6:7;
    for(let j=0;j<n;j++){
      const z=(j-(n-1)*.5)*1.747/n,t=(j*5+k*4+(s===1?3:1))%6;
      const width=(k===2?.232:.209)-.009*((j+k)%3),height=.283+((j+k*2)%4)*.015;
      if((k===1&&j===(s===1?4:1))||(k===2&&j===(s===1?1:3))){
        for(let n=0;n<5;n++){
          const v=z+.041*(n-2),H=.217+.031*((j+n+1)%4);
          block((n+j)%6,x-.024*s,h,v,.147,H,.039);
          block(6,x+.052*s,h+.71*H,v,.008,.019,.025);
          block(7,x+.052*s,h+.119*H,v,.007,.014,.033);
        }
      }else if(k===0&&j%3===1){
        const stack=2+(j+1)%4;
        for(let i=0;i<stack;i++){
          const off=.009*sin(i+z);
          block((t+i)%6,x+off,h+i*.052,z,.242,.05,width);
          block(6,x+off+s*.004,h+.007+i*.052,z,.243,.036,width-.011);
        }
      }else jacket(t,x,h,z,s,width,height);
    }
    block(7,x+s*.061,h+.016,.004,.015,.036,1.804);
    if(k===1){
      const v=.245*s;
      block(6,x+s*.072,h-.093,v,.009,.147,.205);
      for(let i=0;i<4;i++)block(3,x+s*.078,h-.059+i*.021,v+.009*sin(i),.005,.006,.137-.017*(i%3));
      block(1,x+s*.081,h+.017,v,.008,.037,.052);
    }
  }
  for(let i=0;i<sets.length;i++)lay('alderBooks'+i,sets[i]);
}

// Folded silk pendant with a spun brass crown and recessed opal diffuser.
function lantern(K,x,y,z,ceiling){
  if(!MESH.alderSilk){
    const shell=[];
    tube(shell,[[0,.026,0],[0,.043,0],[0,.222,0],[0,.321,0],[0,.389,0]],
       t=>[.219,.247,.214,.154,.069][Math.round(t*4)],16);
    for(let j=0;j<12;j++){
      const a=j*PI/6;
      tube(shell,[[0,.046,.249],[0,.221,.216],[0,.32,.156],[0,.389,.071]]
        .map(([,h,r])=>[sin(a)*r,h,cos(a)*r]),.006,4);
    }
    lay('alderSilk',shell);
  }
  K.cyl(x,y+.385,z,.021,ceiling-y-.372,ink,metal);
  K.cyl(x,y+.365,z,.137,.081,bronze,brass);
  K.emit('alderSilk',x,y,z,1,1,1,shell,linen,0,.5,64);
  K.emit('cyl',x,y+.021,z,.431,.03,.431,[1,.822,.526],7,0,2.037,110);
}
export function readingRoom(f,K,V){
  const {b,cyl,emit,lit}=K,{floor:Y}=V.alder.upper;
  editions();
  const x=-7.511,v=.752;
  finishes.forEach(([c,m],i)=>emit('alderBooks'+i,x,Y,v,1,1,1,c,m,0,.331+.033*i,58));
  f.mark('books display',x+.354,v+.242,Y+.978);
  // A quiet wall of stock at the street end, with its reading shelf just
  // below the window latch. Fit by book width rather than by fixed bays.
  const a=-8.342,z=2.944;
  b(a,Y,z,2.739,1.202,.314,walnut,wood);
  b(a,Y+.051,z-.161,2.665,1.099,.017,blue,wood);
  for(let j=0;j<3;j++){
    const h=Y+.089+j*.348;
    b(a,h,z-.229,2.727,.043,.336,honey,wood);
    for(let k=0;k<3;k++){
      let start=a-1.303+k*.883;
      for(let i=0;i<14;i++){
        const w=.033+.056*K.roll(),t=.18+K.roll()*.109;
        if(start+w>a-1.303+.823+k*.883)break;
        const u=start+w*.5,c=[fir,blue,leather,cloth,paper,rose,ink,ochre][(i+2*j+3*k)%8];
        b(u,h+.044,z-.249,w,t,.137,c,linen);
        if(i%2)b(u,h+.044+t*.749,z-.32,w*.696,.011,.009,bronze,brass);
        start+=w+.004;
      }
    }
  }
  for(let i=0;i<=3;i++)b(a+(i-1.5)*.883,Y+.046,z-.226,.042,1.15,.329,honey,wood);
  b(a,Y+1.174,z-.108,2.788,.057,.594,honey,wood);
  K.plant(-9.413,Y+1.231,2.779,.568,fir);
  for(let i=0;i<4;i++)b(-8.856,Y+1.231+i*.044,2.834,.296,.043,.213,[paper,fir,blue,leather][i],linen,.147*i);
  // A pair of side rails and a centred brass reading
  // light under the bookshelf sign. Keep both approach turns in the clear.
  b(-7.735,Y+1.226,2.792,.713,.478,.082,blue,wood);
  letters('PICKS');
  emit('valePICKS',-7.735,Y+1.379,2.741,.567,.137,.014,shell,metal,PI,.42,42);
  for(const q of [-1,1])b(-7.735+q*.278,Y+1.231,2.796,.033,.49,.138,bronze,brass);
  b(-7.735,Y+1.7,2.763,.731,.036,.17,honey,wood);
  lit(-7.735,Y+1.673,2.699,.58,.029,.044,[1,.804,.569],1.866);
  // Two table places, woven upholstery, lumbar rolls and an open volume
  // at the end of the bench looking out over the entrance garden.
  const left=-10.946;
  b(left,Y+.025,1.138,.621,.271,3.548,walnut,wood);
  for(let k=0;k<4;k++){
    const t=1.138+(k-1.5)*.88;
    emit('inSeat',left,Y+.291,t,.732,.168,.862,k%2?leather:shade(leather,1.112),linen);
    emit('inSeat',left-.285,Y+.436,t,.153,.484,.867,leather,linen);
    if(k===0||k===3)emit('inPillow',left-.115,Y+.458,t,.196,.317,.402,k?ochre:rose,linen,k?.4:-.368);
  }
  for(const q of [-1,1]){
    const t=1.12+q*.843,X=-10.264;
    cyl(X,Y,t,.414,.039,ink,metal);
    cyl(X,Y+.032,t,.073,.667,bronze,brass);
    cyl(X,Y+.681,t,.655,.048,honey,wood);
    cyl(X,Y+.724,t,.651,.018,[.731,.682,.552],china);
    if(q===1){
      b(X,Y+.742,t,.295,.021,.208,blue,linen);
      for(const s of [-1,1]){
        b(X+.07*s,Y+.763,t,.134,.008,.186,paper,linen);
        for(let j=-3;j<4;j++)b(X+.069*s,Y+.771,t+.019*j,.09,.0017,.004,walnut,wood);
      }
    }else K.mug(X,Y+.742,t,blue);
    lantern(K,X,Y+1.945,t,Y+3.56);
  }
  f.mark('reading seat',left,1.954,Y+.459);
  f.special.alderfolio=[-9.185,-1.665,Y+1.513,172,2,73];
  f.special.alderpages=[-9.217,.183,Y+1.382,-104,14,64];
  f.special.aldernook=[-8.893,-.211,Y+1.383,128,6,75];
}
