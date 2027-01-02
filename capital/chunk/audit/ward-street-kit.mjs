// T-080 City 8. Inject immediately after lived() in the street layer.
// Keep the approved part array and original rows. put() alone adds work.
export function wardStreet(w,put,parts,light){
 const {abs,sin,cos,ceil}=Math,D=w.data;
 const initial=parts.length,ledger=[],beds=[],prior=parts.slice();
 const stats=w.wardStreet={initial,ledger,beds,posters:[],pendants:[]};
 const row=id=>D.subarray(id*12,id*12+12);
 if(!w.lived||initial!==7860)throw Error('T-080 requires the B25 street kit');
 const ink='243b44',red='ae382a',green='217264',blue='28668b',gold='dd843c';
 function add(tag,host,x,y,z,a,b,h,d,tone,mat=8265,j=1,mesh='box'){
   // Stop the default size jitter at the host plane. For non-raw 7,
   // the integer selects emitted intensity in steps of 1/7.313.
   const f=.617*b+.291*h+.473*d,seed=(ceil(f)-f+.004+j)/7.313;
   ledger.push([tag,host,mesh]);put('ward '+tag,x,y,z,a,b,h,d,tone,mat,seed,mesh);
 }
 // Four meal tickets on the east wall. Each print follows the paper,
 // with the whole drawing on the lower card and type on the upper one.
 const alpha={
   R:'110101110101101',I:'111010010010111',C:'111100100100111',E:'111100110100111',
   S:'111100111001111',O:'111101101101111',U:'101101101101111',P:'111101111100100',
   T:'111010010010010',A:'010101111101101'
 };
 const images=[
  ['RICE',red,[
    '.....##....','...######..','..#oo#o###.','.#########.',
    '===========','###########','.#########.','..#=====#..','...#####...','....###....','...=====...']],
  ['TEA',green,[
    '.......##..','......##...','......#....','###########','===========',
    '.#########.','.##ooooo##.','.##ooooo##.','..#######..','..#o###o#..','..=======..']],
  ['SOUP',red,[
    '...#...#...','..#...#....','...#...#...','===========',
    '##ooooooo##','###########','.========#.', '.#########.','..#######..','....###....','...=====...']],
  ['ICE',blue,[
    '.....oo....','....oooo...','...######..','..##....##.','.####..####',
    '.#########.','===========','..#######..','...#####...','....###....','.....#.....']]
 ];
 function paper(id,tag,unitX,unitY,pixels,color){
   const [X,Y,Z,a,b,h,d,m]=row(id),c=cos(a),s=sin(a),W=pixels[0].length;
   if(m!==8195||abs(b-.024)>.0001||abs(X-236.97)>.02||abs(Z-7595.2)>1.8||
      pixels.some(line=>line.length!==W)||W*unitX>d||pixels.length*unitY>h)throw Error('Menu backing '+id);
   const t=(b+.012)*.5;
   for(let j=0;j<pixels.length;j++){
     const line=pixels[j],y=Y+(h+pixels.length*unitY)*.5-(j+1)*unitY;
     for(let k=0;k<W;){
       let i=k++;while(k<W&&line[k]===line[i])k++;
       const key=line[i];if(key==='.')continue;
       const u=(k+i-W)*.5*unitX;
       add(tag,id,X-c*t+s*u,y,Z+s*t+c*u,a,.012,unitY,(k-i)*unitX,
         key==='o'?gold:key==='='?ink:color);
     }
   }
 }
 for(const [i,[word,color,image]] of images.entries()){
   const id=265359+2*i;stats.posters.push([id,word]);
   paper(id,'meal',.039,.039,image,color);
   const header=Array.from({length:5},(_,j)=>Array.from(word,l=>alpha[l].slice(3*j,3*j+3)).join('.').replaceAll('0','.'));
   paper(id+1,'type',.034,.015,header,ink);
 }
 // Opal inserts held behind the retained dark rim. A separate lower
 // lens projects below the shade. It lights the fitting, not the street.
 for(const [i,t] of prior.entries()){
   if(t.label!=='rooms shade'||t.r[0]>133)continue;
   const [x,y,z,a,b,h,d,m]=t.r,bulb=prior[i+2],s=sin(a),c=cos(a);
   if(prior[i+1].label!=='rooms rim'||bulb.label!=='rooms bulb'||m!==8265||bulb.r[7]!==7)throw Error('Pendant layout');
   stats.pendants.push(i);
   const honey=t.r[8]>t.r[10];
   function lens(index,u,y,b,h,tone,j){
     const [X,,Z,,,,depth]=prior[index].r,v=-(depth+.026)/2;
     add('opal',index,X+u*c+s*v,y,Z-u*s+c*v,a,b,h,.026,tone,7,j);
   }
   lens(i,0,y+.009,b-.036,h-.018,honey?'ffa34d':'ffcb72',9);
   lens(i+2,0,bulb.r[1]+.003,.153,.086,'fff3c4',15);
 }
 if(stats.pendants.length!==21)throw Error('Record lane lamp count');
 // A low woody crown over the core, a finer line of live leaves and
 // a few brighter shoots. All shrubs start on the original planter cap.
 // mtshrub is the existing nine-spray mesh. parkBush uses City crown LOD.
 let seed=35783;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(const [id,pot] of [[266844,265944],[266845,265945],[266881,265982]]){
   const [X,Y,Z,a,B,H,T]=row(id),c=cos(a),s=sin(a),base=row(pot);
   if(abs(T-.49)>.001||abs(H-.3)>.001||abs(base[1]+base[5]-Y)>.0001||abs(base[6]-.6)>.001)throw Error('Planter '+id);
   const first=ledger.length;
   function plant(u,v,b,h,d,wash,tone,bush=false){
     add(bush?'leaf':'spray',pot,X+c*u+s*v,Y,Z-s*u+c*v,a+wash,b,h,d,tone,bush?8388639:31,
       1+Math.floor(4*rand()),bush?'parkBush':'mtshrub');
   }
   const n=ceil(B/.96),pitch=B/n;
   for(let k=0;k<n;k++){
     const u=pitch*(k+.5)-B/2;
     plant(u,-.195,pitch+.012,.486+.10*rand(),.205,(k%2)*Math.PI,'476833');
     plant(u,.04,pitch+.012,.572+.13*rand(),.431,((k+1)%2)*Math.PI,'52754a');
   }
   const count=ceil(B/.176),step=B/count;
   for(let i=0;i<count;i++){
     const u=step*(i+.5)-B/2,clump=.5+.5*sin(i*.771+id);
     const green=['3c6430','50803a','6b8b37','486d42','456444','557740'][Math.floor(rand()*6)];
     plant(u,-.245-rand()*.018,.318+rand()*.105,.423+clump*.168+rand()*.092,.20+rand()*.057,.154*(rand()-.5),green,true);
     if((i+id)%3===0)
       plant(u,.09,.384,.639+.183*rand(),.303,rand()*1.061,'719242',true);
   }
   beds.push({id,pot,first,count:ledger.length-first});
 }
}
