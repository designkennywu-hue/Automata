#include <stdlib.h>
#include <math.h>
/* implicit stream power with D8 on n*n grid; fix=outlet held at 0 */
static float*H;static int cmp(const void*a,const void*b){float x=H[*(int*)a],y=H[*(int*)b];return x<y?-1:x>y;}
void step(float*h,const unsigned char*fix,const float*up,int n,float dx,float K,float m,float dt,float*area){int N=n*n;int*o=malloc(4*N),*r=malloc(4*N);float*l=malloc(4*N);
for(int i=0;i<N;i++){if(!fix[i])h[i]+=up[i]*dt;else h[i]=0;o[i]=i;area[i]=dx*dx;}
for(int y=0;y<n;y++)for(int x=0;x<n;x++){int i=y*n+x;r[i]=i;l[i]=dx;float b=0;if(fix[i])continue;for(int v=-1;v<2;v++)for(int u=-1;u<2;u++){if((!u&&!v)||x+u<0||y+v<0||x+u>=n||y+v>=n)continue;int j=(y+v)*n+x+u;float d=dx*(u&&v?1.41421356f:1),s=(h[i]-h[j])/d;if(s>b){b=s;r[i]=j;l[i]=d;}}}
H=h;qsort(o,N,4,cmp);for(int k=N-1;k>=0;k--){int i=o[k];if(r[i]!=i)area[r[i]]+=area[i];}
for(int k=0;k<N;k++){int i=o[k];if(r[i]!=i){float f=K*powf(area[i],m)*dt/l[i];h[i]=(h[i]+f*h[r[i]])/(1+f);}}
free(o);free(r);free(l);}
