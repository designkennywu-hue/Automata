// T-076. Plan and section in the actual B23 lane frames.  All pieces
// bear on City asphalt at y=10.160. Units metres, not terrain offsets.
export function schoolGround(w,put){
 const {abs,cos,sin,min,max,ceil,floor,hypot}=Math, D=w.data,spans=[];
 const fittings=[];
 for(const d of w.draws){
   if(!['box','cyl','pine','leaf','car'].includes(d.mesh)||d.live!==undefined||d.mover)continue;
   for(let i=d.first;i<d.first+d.count;i++){
     const k=12*i,x=D[k],y=D[k+1],z=D[k+2];
     if(x<86||x>320||z<7540||z>7795||y>10.232||y+D[k+5]<10.160)continue;
     const trunk=d.mesh==='leaf'||d.mesh==='pine';
     fittings.push([x,z,D[k+3],D[k+4]*(trunk?.045:.5),D[k+6]*(trunk?.045:.5)]);
   }
 }
 // Actual block limits. Distances across are from the existing survey
 // axes, not the centre of the stripe. The record lane is asymmetric.
 // Cross streets use level tables. The two existing zebra markings are
 // left on their original asphalt at 7588.386 and 7664.379.
 const schemes=[
   ['gallery',226,7588.46,-.00325,-51.9,79.35,-2.090,2.287,.895,
     [[-6.85,1.65],[9.48,1.314],[13.28,1.21],[38.4,1.15],[59.2,1.22]],[],['ad9e87','998577','927563','b99f81']],
   ['green',108.5,7656,1.47727,-3.09,93.45,-1.423,3.143,.975,
     [[3.48,1.24],[19.13,1.1],[39.4,1.05],[60.44,2.27],[77.97,1.29]],[],['aaa995','84867a','9d7964','c2aa81']],
   ['market',173.2,7692.38,.04567,.94,132.15,-2.86,3.636,1.62,
     [[30.83,2.22],[58.47,2.98],[63.72,1.32],[93.38,2.23],[129.1,1.32]],[],['b89d86','8d7970','98705d','dba16d']],
   ['collector',169.4425,7566,-Math.PI/2,-4.19,215.37,-2.795,2.795,2.16,
     [[26.52,1.44],[73.88,1.33],[120.98,1.88],[126.3,3.42],[147.7,1.49],[172.04,1.34]],
     [[20.76,24.01],[96.75,100.01]],['b6b29a','98978a','768680','93a59c']]
 ];
 for(const [name,x,z,a,start,end,left,right,half,doors,zebras,col] of schemes){
   const c=cos(a),s=sin(a),axis=(left+right)/2;
   const blocked=[];
   for(const [X,Z,t,b,d] of fittings){
     const C=abs(cos(t-a)),S=abs(sin(t-a)),U=C*b+S*d+.018,V=S*b+C*d+.018;
     const u=(X-x)*c-(Z-z)*s,v=(X-x)*s+(Z-z)*c;
     if(v+V>left&&v-V<right&&u+U>start&&u-U<end)blocked.push([u-U,u+U,v-V,v+V]);
   }
   const putSlab=(l,r,n,f,y,top,color,mat,label)=>{
     const b=r-l,d=f-n,h=top-y,u=(l+r)/2,v=(n+f)/2;
     if(b<.009||d<.008||h<=0)return;
     // Force the random box expansion below 0.2 mm. Drain slots and
     // joint gaps must survive even on the longest coping stones.
     const e=.617*b+.291*h+.473*d;
     const seed=(ceil(e)-e+.004+(floor((u+100)*9)%6))/7.313;
     put('ground '+name+' '+label,x+c*u+s*v,y,z-s*u+c*v,a,b,h,d,color,mat,seed);
   };
   function clip(l,r,n,f,cb,j=0){
     if(r-l<.035||f-n<.029)return;
     for(;j<blocked.length;j++){
       const [L,R,N,F]=blocked[j];if(r<=L||l>=R||f<=N||n>=F)continue;
       clip(l,min(r,L),n,f,cb,j+1);clip(max(l,R),r,n,f,cb,j+1);
       const a=max(l,L),b=min(r,R);
       clip(a,b,n,min(f,N),cb,j+1);clip(a,b,max(n,F),f,cb,j+1);return;
     }
     cb(l,r,n,f);
   }
   const slab=(l,r,n,f,t,color,mat,label)=>clip(l,r,n,f,(a,b,c,d)=>putSlab(a,b,c,d,10.16,t,color,mat,label));
   const joint=.005;
   const table=doors.map(([m,r])=>[m-r,m+r]);
   // Every bank returns into a transverse header. Keep the native level
   // collector markings between the two sets of headers at both junctions.
   const gates=[...table,...zebras].sort((a,b)=>a[0]-b[0]);
   const points=[start,...gates.flat(),end];
   for(let j=0;j<points.length-1;j++){
     const lo=points[j],hi=points[j+1],len=hi-lo;
     if(len<=.01)throw Error('Street interval '+name);
     if(j%2&&zebras.some(z=>z[0]===lo))continue;
     if(j%2){
       const parts=ceil((len-.35)/.75);
       for(let i=-1;i<=parts;i++){
         const cap=i<0||i===parts;
         const l=i<0?lo:lo+.175+i*(len-.35)/parts;
         const r=i===parts?hi:lo+.175+(i+1)*(len-.35)/parts;
         slab(l+joint,r-joint,left,right,10.191,cap?col[2]:col[3],cap?8261:8325,'level crossing');
       }
       continue;
     }
     const pitch=len/ceil(len/2.44),steps=Math.round(len/pitch);
     for(let i=0;i<steps;i++){
       const l=lo+i*pitch,r=l+pitch;
       // Stone at centre, soldier-course thresholds at each terminal.
       // Joints expose the lower asphalt.
       const lip=i===0?.16:0,tail=i===steps-1?.16:0;
       if(lip)slab(l+joint,l+lip-joint,left,right,10.188,col[1],8261,'head');
       if(tail)slab(r-tail+joint,r-joint,left,right,10.188,col[1],8261,'end');
       const A=l+lip+joint,B=r-tail-joint;
       if(B<=A+.08)continue;
       slab(A,B,axis-half,axis+half,10.183,col[0],8325,'field');
       for(const sign of [-1,1]){
         const V=t=>axis+t*sign;
         const p=(a,b)=>sign<0?[V(b),V(a)]:[V(a),V(b)];
         const edge=sign<0?axis-left:right-axis;
         const channel=half+.165,kerb=channel+.188;
         const [n,f]=p(half+.005,channel-.004);
         const outfall=((i+(sign>0?2:0))%4===1||i===steps-1)&&B-A>.7;
         if(outfall){
           const L=(A+B)/2-.286,R=L+.572;
           slab(A,L-.004,n,f,10.173,'736957',8197,'channel');
           slab(R+.004,B,n,f,10.173,'736957',8197,'channel');
           clip(L,R,n,f,(u,v,t,q)=>{
             putSlab(u,v,t,q,10.16,10.167,'313337',8265,'sump');
             if(q-t<.075||v-u<.08)return;
             for(const d of [t,q-.024])putSlab(u,v,d,d+.024,10.167,10.178,'716451',8201,'grate edge');
             for(let a=u+.003;a<v-.027;a+=.052)putSlab(a,a+.023,t+.024,q-.024,10.167,10.178,'928478',8201,'grate');
           });
         }else slab(A,B,n,f,10.173,'736957',8197,'channel');
         // Three kerb blocks taper in height towards flush door heads.
         for(let a=0;a<3;a++){
           const l=A+(B-A)*a/3,r=A+(B-A)*(a+1)/3,
             edgeStep=min(l-lo,hi-r);
           const level=edgeStep<.8?10.193:edgeStep<1.55?10.206:10.219;
           slab(l+.003,r-.003,...p(channel,kerb),level,a===1?'ada597':'bfb5a5',8197,'kerb');
         }
         slab(A,B,...p(kerb+.008,edge),10.190,col[1],8261,'pavers');
       }
     }
   }
   spans.push({name,x,z,a,start,end,left,right,axis,half,doors,zebras,blocked:blocked.length});
 }
 w.schoolGrade=spans;
}
