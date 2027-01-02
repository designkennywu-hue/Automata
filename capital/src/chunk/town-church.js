// Open nave on the original market church footprint. Rotations are relative
// to the church frame, whose x axis runs from the choir to the bell tower.
import { lay, MESH } from '../meshes.js';
import { frontage } from './frontage.js';
import { stonework } from './town-stonework.js';
import { marketPorch } from './town-porch.js';

const stone = [.395, .36, .30], limestone = [.53, .49, .41], oak = [.125, .064, .032];
const iron = [.047, .04, .036], brass = [.37, .22, .055], wine = [.145, .021, .023];
const slate = [.098, .106, .124], window = [[.085, .195, .35], [.40, .144, .047], [.19, .327, .39]];
const pi = Math.PI;

// Reusable pointed rib with real inner and outer surfaces. A thin layer
// of masonry surrounds a hollow opening. No collision proxy across the arch.
function arches() {
  if (MESH.townRib) return;
  const faces = [];
  function quad(a, b, c, d) {
    const [u, v, w] = b.map((t, i) => t - a[i]), [x, y, z] = d.map((t, i) => t - a[i]);
    const n = [v * z - w * y, w * x - u * z, u * y - v * x];
    const l = Math.hypot(...n);
    faces.push({ P: [a, b, c, d], N: Array(4).fill(n.map(r => r / l)) });
  }
  function section(t) {
    const angle = pi / 3 * (1 - Math.abs(t));
    const x = t === 0 ? 0 : Math.sign(t) * (Math.cos(angle) - .5);
    const y = Math.sin(angle) / Math.sin(pi / 3);
    return [[x, y, -.5], [x * .885, y * .89, -.5], [x * .885, y * .89, .5], [x, y, .5]];
  }
  for (let i = -12; i < 12; i++) {
    const a = section(i / 12), b = section((i + 1) / 12);
    for (let k = 0; k < 4; k++) {
      const j = (k + 1) % 4;
      quad(a[k], b[k], b[j], a[j]);
    }
  }
  lay('townRib', faces);
}

export function church(f, y, L, Q, ground, light) {
  arches();
  stonework();
  const { box, roll } = frontage(f);
  const x = -4, west = x - L / 2, east = x + L / 2, bell = L / 2;
  const spacing = L * .16, half = Math.min(1.65, spacing * .33);
  const make = (mesh, x, h, z, w, H, d, mat, col, turn = 0, seed = roll(), near) =>
    f(mesh, x, y + h, z, w, H, d, mat, col, { seed, turn, near });
  // Keep the tower, clock and original buttress spacing. The old solid
  // block becomes the raised floor, with a stone plinth under both ends.
  f('box', x, y - 2.8, 0, L, 2.82, 15, 'paving', stone);
  f('gable', x, y + 15, 0, L + .6, 11, 16.2, 'tile', slate);
  f('box', bell, y - 2.5, 0, 10, 38.5, 10, 'ashlar', stone);
  f('box', bell, y + 36, 0, 11, 1, 11, 'ashlar', Q.trim);
  f('spire', bell, y + 37, 0, 10.5, 25, 10.5, 'tile', [.10, .145, .125]);
  f('disc', bell, y + 27, -5.1, 4, 4, .3, 'plain', limestone);
  for (const q of [-1, 1]) for (let k = 0; k < 6; k++)
    f('box', x + (k - 2.5) * spacing, y - 2.1, q * 8.1, 1, 14.85, 1.5, 'ashlar', Q.trim);
  f('box', bell, y, -5.1, 3, 5, .5, 'wood', oak);
  for (const u of [west + .25, east - .26]) box(u, y, 0, .5, 15, 15, 'ashlar', stone, 2000);
  // Stepped footings, water tables and a continuous ridge. The low courses
  // stop short of both passages rather than bridging the side doors.
  box(x, y + 25.76, 0, L + 1.02, .37, .39, 'metal', slate, 1800);
  for (const end of [west - .32, east + .32]) {
    make('townVerge', end, 14.76, 0, 16.42, 11.57, .44, 'ashlar', limestone, pi / 2);
    box(end, y + 26.04, 0, .53, .56, .58, 'ashlar', limestone, 900);
    make('spire', end, 26.58, 0, .57, 1.43, .57, 'ashlar', limestone);
  }
  // The masonry gable masks the slate end. Its cap follows both roof
  // slopes. A screened vent keeps the roof void clear of the bell chamber.
  make('townPediment',west-.326,14.89,0,16.17,11.14,.188,'ashlar',stone,pi/2);
  make('townVerge',west-.454,14.87,0,16.34,11.36,.244,'ashlar',limestone,pi/2);
  box(west-.469,y+15.08,0,.369,.407,15.69,'ashlar',limestone,950);
  for(const e of [-1,1]) {
    const v=e*.721;
    box(west-.459,y+17.29,v,.136,2.47,1.165,'metal',iron,520);
    make('townBelfry',west-.57,17.34,v,1.15,2.37,.227,'metal',Q.trim,pi/2,roll(),420);
    make('townRib',west-.573,19.73,v,1.37,1.66,.29,'ashlar',limestone,pi/2);
  }
  box(west-.532,y+17.07,0,.438,.26,3.08,'ashlar',limestone,700);
  // A wheel window is visible from the square. A smaller round light fits
  // above the organ case under the first vault inside.
  const wheel = (u, high, size, side) => {
    make('disc',u,high,0,size,size,.22,'glow',window[0],pi/2,.67);
    make('townRose',u + side*.18,high,0,size,size,.24,'ashlar',limestone,pi/2);
    make('disc',u + side*.16,high+size*.405,0,size*.19,size*.19,.105,'glow',window[1],pi/2,.88);
    for(let i=0;i<10;i++) {
      const a=(i+.5)*pi/5;
      make('disc',u+side*.128,high+size*(.424+.336*Math.sin(a)),size*.336*Math.cos(a),size*.152,size*.152,.06,'glow',window[i%3],pi/2,.68,320);
    }
  };
  wheel(west-.084, 8.5, 6.72, -1);
  wheel(west+.556, 11.61, 2.73, 1);
  // The west front braces the organ wall. Deep niches sit below the wheel.
  for (const side of [-1,1]) {
    const z = side*6.08;
    box(west-.27,y-.69,z,1.22,15.71,1.35,'ashlar',stone,950);
    box(west-.34,y+14.96,z,1.49,.33,1.69,'ashlar',limestone,950);
    make('spire',west-.35,15.29,z,1.37,4.38,1.37,'tile',slate);
    for(const h of [.31,4.57,8.41,12.02])
      box(west-.36,y+h,z,1.39,.216,1.55,'ashlar',limestone,750);
  }
  for (let i=-1;i<=1;i++) {
    const z = 3.08*i;
    box(west-.08,y+1.56,z,.21,3.72,2.14,'ashlar',Q.trim,520);
    make('townRib',west-.205,5.27,z,2.59,2.37,.364,'ashlar',limestone,pi/2);
    for(const side of [-1,1])
      box(west-.19,y+1.34,z+side*1.22,.36,3.95,.24,'ashlar',limestone,520);
    box(west-.18,y+1.23,z,.53,.19,2.69,'ashlar',limestone,520);
  }
  // Eaves, tie beams, centre passage and pairs of lancet windows.
  for (const q of [-1, 1]) {
    const span = L / 2 - half, z = q * 7.22;
    for (const e of [-1, 1]) box(x + e * (half + span / 2), y, z, span, 15, .56, 'ashlar', stone, 2000);
    for (const side of [-1, 1]) {
      const center = x + side * (half + span / 2);
      box(center,y-.27,q*7.54,span,.91,.33,'ashlar',Q.trim,950);
      box(center,y+.64,q*7.55,span,.21,.47,'ashlar',limestone,950);
      box(center,y+4.51,q*7.55,span,.19,.31,'ashlar',limestone,950);
      box(center,y+.12,q*6.84,span,.36,.27,'ashlar',stone,420);
    }
    box(x, y + 4.7, z, half * 2, 10.3, .56, 'ashlar', stone, 2000);
    box(x, y + 14.6, q * 7.51, L + .38, .43, .95, 'ashlar', limestone, 2000);
    // Paired ventilators sit in the roof pitch. Their backs disappear
    // into the slate slope, so there is no exposed floating underside.
    for(const e of [-1,1]) {
      const a=x+e*spacing*1.47;
      box(a,y+17.69,q*4.72,2.31,2.35,2.36,'ashlar',Q.trim,950);
      make('gable',a,20.04,q*4.73,2.89,1.612,2.71,'tile',slate,pi/2);
      make('townVerge',a,19.97,q*6.16,2.88,1.768,.21,'ashlar',limestone);
      box(a,y+18.25,q*5.926,1.73,1.51,.119,'metal',iron,620);
      make('townBelfry',a,18.32,q*6.023,1.61,1.354,.208,'metal',Q.trim,0,roll(),320);
      box(a,y+18.13,q*5.957,2.04,.139,.397,'ashlar',limestone,620);
      box(a,y+18.21,q*6.122,.109,1.68,.152,'ashlar',limestone,620);
    }
    box(x,y+14.927,q*8.013,L+.63,.174,.19,'metal',slate,950);
    const H = y + .02, out = q * 7.48;
    // On a falling site the last riser is farther downhill than the
    // landing used to estimate the flight. Recompute at the actual toe.
    const initial = Math.min(16, Math.max(1, Math.ceil((H - ground(x, out + q)) / .167)));
    let steps = initial, end = 1 + .3 * (steps - 1);
    let low = Math.min(ground(x, out + q * end), H - .02);
    if ((H - low) / steps > .167) {
      while (steps < 19 && (H - low) / steps > .158) {
        end = 1 + .3 * steps++;
        low = Math.min(ground(x, out + q * end), H - .02);
      }
    }
    for (let i = 0; i < steps; i++) {
      const v = out + q * (i ? 1 + (i - .5) * .30 : .5);
      box(x, low - .36, v, half * 2 + .47, .36 + (H - low) * (1 - i / steps), i ? .30 : 1, 'ashlar', stone, 520, i < initial ? undefined : .436);
    }
    for (const e of [-1, 1]) {
      // A stepped return supports the walking surface on a falling site.
      // The whole opening and a central landing remain clear of the lamps.
      const edge=x+e*(half+.54), run=out+q*(end*.5+.04);
      box(edge,low-.43,run,.427,H-low+.81,end+.18,'ashlar',stone,720);
      box(edge,H+.37,run,.569,.149,end+.304,'ashlar',limestone,720);
      const post=out+q*(end+.08);
      box(edge,low-.31,post,.72,H-low+1.219,.714,'ashlar',stone,720);
      box(edge,H+.91,post,.834,.161,.822,'ashlar',limestone,720);
      const lamp=q<0?post-.527:post;
      make('cyl',edge,1.09,lamp,.215,1.384,.215,'metal',iron,0,roll(),420);
      box(edge,y+2.46,lamp,.494,.096,.494,'brass',brass,420);
      box(edge,y+2.55,lamp,.352,.562,.352,'glow',[1,.612,.299],420,1.61);
      for(const s of [-1,1])for(const t of [-1,1])
        box(edge+s*.189,y+2.55,lamp+t*.187,.042,.57,.042,'metal',iron,170);
      box(edge,y+3.104,lamp,.49,.074,.49,'metal',iron,420);
      make('spire',edge,3.178,lamp,.544,.335,.544,'metal',slate);
      box(x + e * (half + .14), y, q * 7.54, .31, 4.7, .46, 'ashlar', limestone, 520);
      box(x + e * (half - .12), y + .05, q * 6.32, .14, 4.45, 1.63, 'wood', oak, 520);
      for (const h of [.6, 3.46]) box(x + e * (half - .12), y + h, q * 6.31, .18, .12, 1.53, 'metal', iron);
    }
    if(q<0)marketPorch(f,y,x,half,spacing,end,steps,low,ground);
    make('townRib', x, 4.7, q * 7.57, 2 * half + .6, 2.8, .44, 'ashlar', limestone);
    // Recessed arch order around the open porch and carved tympanum.
    make('townOgive',x,4.7,q*7.72,2*half+1.33,3.03,.64,'ashlar',stone);
    make('townRose',x,5.08,q*7.63,1.43,1.43,.19,'ashlar',limestone);
    make('disc',x,5.08,q*7.54,1.42,1.42,.16,'metal',slate);
    for(const side of [-1,1]){
      const U=x+side*(half+.57);
      make('cyl',U,0,q*7.7,.38,4.72,.38,'ashlar',limestone);
      for(const h of [.08,4.49])
        box(U,y+h,q*7.71,.62,.224,.61,'ashlar',limestone,530);
      for(let j=0;j<4;j++)
        box(x+side*(half-.12),y+.24,q*(5.69+.397*j),.169,3.96,.347,'wood',oak,175);
      box(x+side*(half-.12),y+.99,q*5.65,.258,.42,.09,'brass',brass,175);
    }
    for (let j = -2; j <= 2; j++) {
      const u = x + spacing * j, h = j ? 5 : 7.6;
      const w = Math.min(spacing * .24, 1.53);
      for (const s of [-1, 1]) {
        const v = u + s * (w / 2 + .09);
        for (const face of [q * 7.53, q * 6.90]) {
          // Glass and deep leadwork on both sides of the wall.
          box(v, y + h, face, w, 12.5 - h, .13, 'glow', window[(j + s + 3) % 3], 520, .58);
          box(v, y + h, face, .08, 12.5 - h, .235, 'metal', iron);
          for (let t = h + 1; t < 12.42; t += 1.44) box(v, y + t, face, w, .09, .24, 'metal', iron);
          make('townPane', v, 12.47, face, w, 1.33, .13, 'glow', window[(j+s+3)%3], 0, .58, 520);
          make('townRib', v, 12.5, face, w + .17, 1.45, .31, 'ashlar', limestone);
          const lead = face + q*(Math.abs(face)>7?.14:-.14);
          make('townLeads',v,h+1.03,lead,w*.953,1.372,.073,'metal',iron,0,roll(),205);
          make('disc',v,h+1.553,lead,w*.31,.312,.048,'glow',window[(j+s+4)%3],0,.68,205);
          for(const e of [-1,1]) box(v+e*w*.48,y+h,face,.092,12.52-h,.275,'ashlar',limestone,520);
        }
      }
      box(u, y + h - .17, q * 7.26, w * 2 + .6, .17, 1, 'ashlar', limestone, 520);
    }
    // Engaged columns under the ribs.
    for (let i = 0; i < 6; i++) {
      const u = x + (i - 2.5) * spacing;
      // Tiered buttress, weathering courses, finial and channelled pier.
      const outside=q*8.39;
      box(u,y-.57,outside,1.56,3.96,1.58,'ashlar',stone,950);
      box(u,y+3.39,outside,1.73,.294,1.82,'ashlar',limestone,950);
      box(u,y+3.684,q*8.27,1.29,4.56,1.51,'ashlar',stone,950);
      box(u,y+8.244,q*8.27,1.46,.22,1.74,'ashlar',limestone,950);
      box(u,y+12.75,q*8.08,1.21,.27,1.61,'ashlar',limestone,950);
      box(u,y+13.02,q*8.19,.805,1.893,.96,'ashlar',stone,950);
      box(u,y+14.909,q*8.19,1.09,.263,1.23,'ashlar',limestone,950);
      make('spire',u,15.17,q*8.19,1.02,i===0||i===5?3.4:2.51,1.08,'tile',slate);
      make('cyl', u, 0, q * 6.7, .84, 8.15, .84, 'ashlar', limestone);
      for (const e of [-1,1])
        make('cyl',u+.376*e,.51,q*6.396,.256,7.31,.256,'ashlar',stone,0,roll(),420);
      for (const h of [.487,7.484,7.723])
        make('cyl',u,h,q*6.63,1.076,.147,1.076,'ashlar',limestone,0,roll(),420);
      for (const h of [.04, 7.8]) box(u, y + h, q * 6.62, 1.11, .46, 1.16, 'ashlar', limestone, 520);
    }
    for (const t of [-1, 1]) {
      const X = bell + t * 4.55;
      box(X, y + .1, q * 4.55, 1.28, 36, 1.28, 'ashlar', Q.trim, 2000);
      make('spire', X, 36.8, q * 4.55, 1.52, 5.5, 1.52, 'tile', slate);
    }
  }
  // Vault shadow, aisle carpet, benches, choir and a brass organ case.
  box(x, y + 14.95, 0, L, .13, 14.3, 'plain', stone, 2000);
  // Five quadripartite vaults with crossed diagonal mouldings. The ribs
  // spring at the original column heads. The entire central aisle is clear.
  for(let k=-2;k<=2;k++) {
    const u=x+k*spacing, diagonal=Math.hypot(14,spacing);
    make('townVault',u,8.17,0,spacing+.014,6.65,14,'ashlar',stone,0,roll(),720);
    for(const s of [-1,1]){
      make('townOgive',u,8.17,0,diagonal,6.63,.272,'ashlar',limestone,s*Math.atan2(14,spacing),roll(),600);
      make('townOgive',u,8.17,s*6.792,spacing,6.62,.342,'ashlar',limestone,0,roll(),600);
    }
    make('cyl',u,14.26,0,.692,.44,.692,'ashlar',limestone,0,roll(),420);
    make('cyl',u,14.153,0,.427,.13,.427,'brass',brass,0,roll(),320);
  }
  box(x,y+14.493,0,L-.8,.32,.27,'ashlar',limestone,520);
  for (let i = 0; i < 6; i++) {
    const u = x + (i - 2.5) * spacing;
    make('townRib', u, 8.17, 0, 14, 6.62, .45, 'ashlar', limestone, pi / 2);
    if (i % 2 === 0) {
      const [X, Z] = f.at(u, 0);
      light(X, y + 6.20, Z, 14, [1, .64, .37], 80, { soft: 2 });
      box(u, y + 6.55, 0, .08, 7.6, .08, 'metal', iron, 520);
      make('cyl', u, 6.4, 0, 1.68, .18, 1.68, 'brass', brass);
      for (let j = 0; j < 8; j++) {
        const a = j * pi / 4;
        make('cyl', u + .73 * Math.cos(a), 6.57, .73 * Math.sin(a), .09, .27, .09, 'glow', [1, .61, .21], 0, 4);
      }
    }
  }
  // Keep the runner on the floor, short of the choir steps. The former
  // strip went under the whole dais, leaving an abrupt end at the stair.
  const carpetStart=west+5.46, carpetEnd=east-1.28, runner=carpetEnd-carpetStart;
  const mid=(carpetStart+carpetEnd)*.5;
  box(mid,y+.024,0,runner,.026,2.2,'linen',wine,520);
  for(const e of [-1,1]) {
    box(mid,y+.049,e*.954,runner,.013,.074,'linen',brass,240);
    box(mid,y+.048,e*1.064,runner,.016,.025,'linen',limestone,190);
    box(mid,y+.025,e*1.274,runner,.014,.27,'ashlar',slate,315);
    box(x,y+.023,e*6.02,L-2,.016,.381,'ashlar',Q.trim,420);
  }
  for (let k=0;k<4;k++) {
    const u=carpetStart+.36+.179*k;
    box(u,y+.051,0,.076,.015,1.945,'linen',k%2?brass:limestone,215);
  }
  for (let i = 0; i <= (L - 11) / 1.54; i++) {
    const u = west + 7 + i * 1.54;
    if (Math.abs(u - x) < half + .9) continue;
    for (const q of [-1, 1]) {
      box(u, y + .43, q * 3.72, .59, .1, 4.24, 'wood', oak);
      box(u + .27, y + .49, q * 3.72, .09, .58, 4.24, 'wood', oak);
      for (const v of [1.76, 5.66]) box(u, y, q * v, .58, .8, .14, 'wood', oak);
      const end=q*1.79, dark=[.068,.029,.015];
      box(u,y+.105,end,.637,.16,.211,'wood',dark,170);
      box(u+.217,y+.734,end,.239,.374,.196,'wood',oak,175);
      box(u+.24,y+1.057,q*3.69,.149,.07,4.197,'wood',dark,215);
      box(u-.121,y+.789,end,.452,.074,.226,'wood',oak,175);
      make('townOgive',u-.037,.327,q*1.674,.458,.404,.071,'wood',dark,0,roll(),124);
      if(i%3===0) {
        make('disc',u-.037,.428,q*1.659,.162,.162,.056,'brass',brass,0,roll(),124);
        make('cyl',u+.224,1.108,end,.127,.135,.127,'wood',oak,0,roll(),135);
      }
      if((i+(q>0?1:0))%4===0) {
        const v=q*(2.15+roll()*2.2), turn=(roll()-.5)*.66;
        const cover=i%3?wine:[.035,.072,.054];
        for(const h of [.531,.588]) make('box',u-.03,h,v,.206,.013,.304,'linen',cover,turn,roll(),112);
        make('box',u-.03,.544,v,.187,.044,.284,'plain',limestone,turn,roll(),112);
        make('box',u-.03,.601,v,.092,.007,.046,'brass',brass,turn,roll(),112);
      }
    }
  }
  for (let j = 0; j < 3; j++) box(west + 2.8 - .18 * j, y + .02 + j * .14, 0, 5.5 - .36 * j, .14, 11 - j, 'ashlar', limestone, 520);
  box(west + 1.22, y + .42, 0, 1.21, 6.3, 8.3, 'wood', oak, 520);
  for (let j = -11; j <= 11; j++) {
    const h = 5.7 + 3.6 * Math.cos(j * pi / 10) ** 2;
    make('cyl', west + 1.89, 2.24, j * .33, .30, h, .30, 'brass', brass);
  }
  box(west + 3.53, y + .45, 0, .91, 1.13, 4.07, 'ashlar', limestone, 520);
  box(west + 3.53, y + 1.58, 0, 1.17, .16, 4.42, 'ashlar', stone, 520);
  // Frame the pipe ranks with an oak case. A different sounding length
  // and a narrow dark mouth distinguish each pipe in the foreground.
  for(let j=-11;j<=11;j++) {
    const h=5.7+3.6*Math.cos(j*pi/10)**2;
    box(west+2.037,y+2.59+.22*(j%2),j*.33,.028,.165,.173,'metal',iron,175);
    make('cyl',west+1.89,2.24+h-.173,j*.33,.331,.112,.331,'metal',Q.trim,0,roll(),175);
  }
  for(const e of [-1,1]) {
    const z=e*3.993;
    box(west+1.843,y+.439,z,.682,9.547,.428,'wood',oak,520);
    box(west+1.844,y+9.976,z,.921,.238,.684,'wood',oak,520);
    make('spire',west+1.851,10.214,z,.57,1.406,.57,'brass',brass);
    for(const h of [1.82,5.34,9.57])box(west+1.91,y+h,z,.719,.148,.523,'brass',brass,270);
    for(let i=0;i<3;i++) {
      const v=e*(1.393+.223*i), h=.329+.153*(2-i);
      make('cyl',west+3.58,1.74,v,.178,.096,.178,'brass',brass,0,roll(),175);
      make('cyl',west+3.58,1.836,v,.099,h,.099,'plain',[.783,.714,.518],0,roll(),175);
      make('spire',west+3.58,1.836+h,v,.079,.174,.079,'glow',[1,.52,.12],0,3.61,175);
    }
  }
  box(west+2.025,y+2.084,0,.277,.261,8.213,'wood',oak,420);
  box(west+3.55,y+1.742,0,1.15,.041,2.05,'linen',limestone,240);
  box(west+4.114,y+1.216,0,.068,.562,2.06,'linen',limestone,240);
  box(west+4.153,y+1.263,0,.028,.056,2.053,'linen',brass,175);
  box(west+3.536,y+1.786,0,.41,.061,.719,'linen',wine,175);
  // Clock hands and the louvred belfry.
  box(bell, y + 28.92, -5.31, .19, 1.86, .12, 'metal', iron, 520);
  box(bell + .59, y + 28.91, -5.31, 1.18, .18, .1, 'metal', iron, 520);
  for(const h of [4.84,14.58,25.96,35.58]){
    for(const q of [-1,1]){
      box(bell,y+h,q*5.04,10.47,.228,.526,'ashlar',limestone,1250);
      if(h>15||q===1)box(bell+q*5.04,y+h,0,.526,.228,10.47,'ashlar',limestone,1250);
    }
  }
  for(const q of [-1,1]){
    if(q>0) {
      make('disc',bell,27,5.1,4,4,.30,'plain',limestone);
      box(bell,y+28.92,5.31,.19,1.86,.12,'metal',iron,520);
      box(bell-.59,y+28.91,5.31,1.18,.18,.1,'metal',iron,520);
    }
    make('townDial',bell,26.83,q*5.262,4.34,4.34,.223,'metal',iron,0,roll(),1020);
    make('disc',bell,28.845,q*5.391,.307,.307,.156,'brass',brass,0,roll(),520);
    box(bell,y+26.363,q*5.206,5.019,.217,.674,'ashlar',limestone,950);
    for(const t of [-1,1]){
      const u=bell+t*4.55;
      for(const h of [7.72,19.73,28.98,35.54])
        box(u,y+h,q*4.55,1.553,.302,1.553,'ashlar',limestone,970);
      box(u,y+37,q*4.55,1.395,.837,1.395,'ashlar',stone,970);
    }
  }
  make('cyl',bell,61.91,0,.183,1.99,.183,'brass',brass,0,roll(),1530);
  box(bell,y+63.04,0,1.56,.165,.166,'brass',brass,1530);
  for (const q of [-1, 1]) for (let i = -1; i <= 1; i++) {
    const u=bell+i*2.25;
    make('townBelfry',u,31.72,q*5.176,1.42,2.512,.233,'metal',Q.trim,0,roll(),716);
    make('townBelfry',bell+q*5.176,30.118,i*2.28,1.42,3.975,.233,'metal',Q.trim,pi/2,roll(),716);
    make('townRib',u,34.219,q*5.1,1.82,1.532,.345,'ashlar',limestone);
    for(const e of [-1,1]) {
      box(u+e*.854,y+31.58,q*5.126,.172,2.71,.304,'ashlar',limestone,860);
      box(bell+q*5.126,y+29.98,i*2.28+e*.854,.304,4.24,.168,'ashlar',limestone,860);
    }
    box(bell + i * 2.25, y + 31.6, 5.03 * q, 1.57, 2.62, .16, 'ribs', iron, 950);
    make('townRib', bell + q * 5.05, 34.16, i * 2.28, 1.81, 1.48, .31, 'ashlar', limestone, pi / 2);
    box(bell + q * 5.03, y + 30, i * 2.28, .16, 4.15, 1.59, 'ribs', iron, 950);
  }
}
