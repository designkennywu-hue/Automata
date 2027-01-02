// T-070. Plan from the frozen City surveys, in metres. No game build.
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const read=k=>JSON.parse(readFileSync('research/campus-'+k+'.json'));
const f=read('footprints'),s=read('sequence'),r=read('register'),d=read('density');
const paper='#f7f5ef',ink='#183343',muted='#52676d',keep='#dddcd1',line='#a2aaa6',white='#ffffff',
 teal='#076f6a',sea='#c3e2d9',rust='#c45327',peach='#f6d4b2',blue='#31608d',purple='#763755',lime='#e6b957';
const svg=['<svg xmlns="http://www.w3.org/2000/svg" width="2660" height="1930" font-family="Helvetica Neue, Arial, sans-serif" stroke-linejoin="round">'];
const add=t=>svg.push(t);
const rect=(x,y,w,h,fill,c='none',l=1)=>add(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${c}" stroke-width="${l}"/>`);
const text=(x,y,t,size=25,c=ink,b=450,anchor='start')=>add(`<text x="${x}" y="${y}" font-size="${size}" font-weight="${b}" fill="${c}" text-anchor="${anchor}">${t}</text>`);
const points=P=>P.map(v=>v.map(q=>+q.toFixed(2)).join(',')).join(' ');
const poly=(P,c,b=ink,w=1,dash='none')=>add(`<polygon fill="${c}" points="${points(P)}" stroke="${b}" stroke-width="${w}" stroke-dasharray="${dash}"/>`);
const path=(P,c,w=3)=>add(`<polyline points="${points(P)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`);
const dot=([x,y],c,k=6,b=white)=>add(`<circle cx="${x}" cy="${y}" r="${k}" fill="${c}" stroke="${b}" stroke-width="1.8"/>`);
const panel=(x,y,w,h,t,c)=>{rect(x,y,w,h,white,'#dddcd4');rect(x,y,w,6,c);text(x+25,y+50,t,31,c,700)};
function scale(x,y,X,Z,k){
 const f=([a,b])=>[x+(a-X)*k,y+(b-Z)*k];
 f.p=a=>a.map(f);return f;
}
function bar(x,y,k,n){
 path([[x,y],[x+n*k,y]],ink,4);for(const i of [0,.5,1])rect(x+n*k*i-1.5,y-7,3,14,ink);
 text(x+n*k+14,y+7,n+' m',21,muted);
}
function flag(x,y,str,c){
 const b=str.length*13.15+24;
 rect(x-2,y-26,b,35,c);text(x+8,y,str,21,white,650);
}
function note(x,y,t,body,c=ink){
 text(x,y,t,26,c,700);body.forEach((v,j)=>text(x,y+36+31*j,v,22,muted));
}
rect(0,0,2660,1930,paper);
text(55,56,'CITY   /   08      +      CAMPUS   /   25      +      T-070      +      PLAN ONLY',23,teal,700);
text(55,129,'One arcade first. Keep the working streets.',58,ink,700);
text(2600,87,'B23     /     Decision drawing',27,ink,650,'end');
text(2600,125,'Survey metres     +x right      +z down',23,muted,450,'end');
panel(55,176,1590,980,'Joined City     /     protect the gallery and the two passages',ink);
const m=scale(105,305,-875,5824,1.94);
const site=id=>s.groups.find(g=>g.group==='Block '+id).lots;
const walls=new Set(f.walls.sites.map(t=>t.id));
const blocked=new Set([1732,1741]);
for(const t of [...f.cell25,...f.walls.sites.filter(w=>w.cell===24)]){
 const A=site(10).includes(t.id),B=r.roads.walk.includes(t.id),H=blocked.has(t.id);
 const c=A?teal:B?rust:H?purple:site(7).includes(t.id)?blue:keep;
 poly(m.p(t.p),c,walls.has(t.id)?'#64401a':white,walls.has(t.id)?2:1.3);
}

for(const l of [...s.answers,...s.adjacent])dot(m(l.at),ink,3.35);
for(const [x,z,t,c,xx,yy] of [[-730,5892,'07  In place',blue,113,275],[-637,5941,'01  Arcade',teal,394,275],[-522,5980,'02  Walk',rust,676,275],[-230,6010,'Hold  40',purple,1302,275]]){
 const [a,b]=m([x,z]);
 path([[a,b],[a,yy+17],[xx+16,yy+17]],white,7);path([[a,b],[a,yy+17],[xx+16,yy+17]],c,3);
 dot([a,b],c,7);flag(xx,yy,t,c);
}
for(const t of f.walls.sites.filter(t=>t.cell===24)){
 const [x,y]=m(t.p[1]);
 if(t.id===1626){path([[x,y],[x-46,y],[x-73,y-43]],muted,2);text(x-84,y-36,'1626',21,ink,650,'end')}
}
text(99,873,'Keep the other 44 wall hosts',27,ink,700);
text(99,913,'Five are across the avenue in cell 24.',23,muted);
text(99,947,'Protect the four additional businesses.',23,muted);
bar(101,1020,1.94,100);
text(1070,882,'Each dot is a lease handoff.',25,ink,650);
text(1070,921,'117 on campus and 4 across the avenue.',23,muted);
text(1070,958,'Keep all eight affected homes.',23,muted);
text(1070,995,'Wall finishes follow surviving faces.',23,muted);
for(const [x,c,v] of [[100,keep,'Retain'],[315,blue,'Theatre'],[480,teal,'First request'],[958,rust,'Later refit'],[1200,purple,'No span'],[1400,'#64401a','Walls']]){
 rect(x,1092,26,20,c);text(x+37,1111,v,22,ink,600);
}
// Detail on separate scales. Native outlines and actual recorded drives.
panel(1674,176,440,1441,'01    Listening arcade',teal);
panel(2141,176,464,1441,'02    Court Walk',rust);
const A=scale(1730,321,-654,5908,10.24),B=scale(2180,296,-536,5914,5.63);
for(const [transform,plots,colour] of [[A,f.arcade.original,sea],[B,f.court.footprints,peach]])
 for(const t of plots)poly(transform.p(t.p),colour,white,2);
for(const b of d.blocks.find(b=>b.id===10).buildings)poly(A.p(b.p),'none',teal,2.6);
for(const t of f.arcade.original)poly(A.p(t.p),'none',muted,1,'5 6');
for(const b of [f.diner,f.repair,f.linen])for(const p of b.envelope.p)poly(B.p(p),rust,'#7f351f',1.3);
for(const q of [f.court.schoolToAvenue,f.diner.customer,f.diner.supply,f.repair.controllerRound,f.linen.approach]){
 if(!q.p)continue;
 path(B.p(q.p),white,9);path(B.p(q.p),ink,4);
}
path(A.p(f.arcade.walk.p),white,11);path(A.p(f.arcade.walk.p),teal,5);
for(const e of s.site10.entry){
 const [x,y]=A(e.marker);
 dot([x,y],teal,8);dot(A(e.nearest.p),ink,5);
 const u=e.plot===2028?y-43:y+36;
 path([[x+7,y],[x+87,u],[1985,u]],teal,2.5);
 flag(1899,u+8,String(e.plot),teal);
}
for(const e of f.court.leases){
 const [x,y]=B(e.point);
 dot([x,y],ink,8);path([[x+9,y],[2418,y]],ink,2);
 text(2430,y+7,e.plot+'  '+e.use,20,ink,650);
}
for(const t of f.court.cameras.slice(0,2)){
 const [x,y]=B(t.world);
 dot([x,y],blue,7);path([[x+10,y],[2418,y]],blue,2);text(2430,y+7,t.id,20,blue,650);
}
bar(1716,1167,10.24,10);bar(2183,1230,5.63,10);
note(1704,1231,'Keep two job doors',['2025   Vinyl stock','2028   Counter and kitchen','Black dots show new thresholds.','The marks inside stay fixed.'],teal);
note(1704,1440,'75.19 m through route',['6 m wide, 5.30 m overhead.','16 plots. Keep the home on 2028.','Dashed lines show old lots.'],teal);
note(2171,1287,'Both views land in 1699',['Do not import the street as a layer.','The 182.90 m drive crosses eight lots.','Refit the street and three doors','together after separate approval.'],rust);
note(2171,1495,'Keep the turn at 1709',['Public entry to 1710 crosses it.','Keep the 1.70 m linen return.'],rust);
panel(55,1192,1590,647,'40    Radio link     /     leave the old yellow span out',purple);
const R=scale(115,1332,-246,6004,23.2);
const old=f.radio.bridge40;
for(const id of [1732,1741]){
 const p=r.footprints.find(t=>t.id===id).p;
 poly(R.p(p),keep,muted,2);
}
poly(R.p(r.leases.find(l=>l.plot===1732).bay),sea,teal,2);
poly(R.p(old.socket),'none',purple,4,'12 8');
for(const q of s.short.landings)poly(R.p(q),lime,ink,1.8);
poly(R.p(s.short.link),teal,ink,2);
text(161,1510,'1732',25,teal,700);text(161,1542,'Repair',22,teal);
text(664,1510,'1741',25,ink,700);text(664,1542,'Housing',22,ink);
bar(113,1735,23.2,5);
text(113,1792,'Dash   Old socket      Gold   Internal landings      Green   Short link',21,muted,550);
note(946,1315,'Keep the ground floors',['Old socket occupies 37.96 and 45.59 m².','The existing facing walls are only 2.73–3.05 m apart.','A five-metre through lane cannot fit.'],purple);
note(946,1496,'A shorter link for a later survey',['Use a 3.60 m deep upper link between wall faces.','Place 1.80 m returns inside both hosts.','Keep the repair marker west of the landing.'],teal);
note(946,1678,'Hold for an internal survey',['Underside +6.40 m. Top +10.00 m.','Verify stairs, headroom and structure first.','Leave it out if either landing fails.'],ink);
note(1679,1683,'Order of work',['01    Ask for the arcade alone. Keep all other plots.','02    Survey the Walk, then refit its doors and walls in one coordinated plan.','03    Add finish only on retained hosts. Recheck the two sides of the avenue.','Hold the bridge and all other replacement sites for separate review.'],ink);
add('</svg>');
const png=execFileSync('rsvg-convert',[],{input:svg.join(''),maxBuffer:8e6});
assert.equal(png.subarray(1,4).toString(),'PNG');
writeFileSync('research/campus-sequence.png',png);
