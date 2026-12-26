import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { cave, rim } from '../cliff.mjs';

const status = document.querySelector('#status');
const N = 2100, FLOOR = -316;
const rock = 0x6d6863, stone = 0x97958d, waterColor = 0x286574;
const color = new T.Color();
const lit = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, flatShading: true });
const luminous = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });

// Keep each tile in packed buffers while generating it. Adjacent triangles
// on a quad share vertices. Flat shading supplies the face normals on the GPU.
class Surface {
  positions = new Float32Array(384);
  colors = new Uint8Array(384);
  indices = new Uint32Array(192);
  vertexCount = 0;
  indexCount = 0;
  vertex(point) {
    const offset = this.vertexCount++ * 3;
    this.positions.set(point, offset);
    this.colors[offset] = Math.round(color.r * 255);
    this.colors[offset + 1] = Math.round(color.g * 255);
    this.colors[offset + 2] = Math.round(color.b * 255);
  }
  triangle(a, b, c, tint) {
    this.quad(a, b, c, null, tint);
  }
  quad(a, b, c, d, tint) {
    const first = this.vertexCount;
    if ((first + 4) * 3 > this.positions.length) {
      for (const name of ['positions', 'colors', 'indices']) {
        const previous = this[name];
        this[name] = new previous.constructor(previous.length * 2);
        this[name].set(previous);
      }
    }
    color.set(tint);
    this.vertex(a);
    this.vertex(b);
    this.vertex(c);
    this.indices[this.indexCount++] = first;
    this.indices[this.indexCount++] = first + 1;
    this.indices[this.indexCount++] = first + 2;
    if (d) {
      this.vertex(d);
      this.indices[this.indexCount++] = first;
      this.indices[this.indexCount++] = first + 2;
      this.indices[this.indexCount++] = first + 3;
    }
  }
  mesh(material = lit) {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(this.positions.slice(0, this.vertexCount * 3), 3));
    geo.setAttribute('color', new T.BufferAttribute(this.colors.slice(0, this.vertexCount * 3), 3, true));
    const indices = this.indices.subarray(0, this.indexCount);
    geo.setIndex(new T.BufferAttribute(this.vertexCount < 65536 ? new Uint16Array(indices) : indices.slice(), 1));
    geo.computeBoundingSphere();
    return new T.Mesh(geo, material);
  }
}

const coords = flat => Array.from({length: flat.length / 2}, (_, i) => flat.slice(i * 2, i * 2 + 2));
function prism(surface, points, base, top, tint, courtyard = null) {
  const upper = [];
  function walls(outline) {
    const contour = outline.map(([x, z]) => new T.Vector2(x, z));
    if (contour[0].equals(contour.at(-1))) contour.pop();
    const start = upper.length;
    for (const point of contour) upper.push([point.x, top, point.y]);
    contour.forEach((point, i) => {
      const j = (i + 1) % contour.length;
      const next = contour[j];
      surface.quad([point.x, base, point.y], [next.x, base, next.y], upper[start+j], upper[start+i], tint);
    });
    return contour;
  }
  const outer = walls(points);
  const holes = courtyard ? [walls(courtyard)] : [];
  const triangles = T.ShapeUtils.triangulateShape(outer, holes);
  for (const [a, b, c] of triangles) surface.triangle(upper[c], upper[b], upper[a], tint);
}
function road(surface, points, width, tint, thickness = 0, spacing = Infinity) {
  for (let i = 1; i < points.length; i++) {
    const [x, y, z] = points[i - 1], [u, v, w] = points[i];
    const length = Math.hypot(u - x, w - z);
    if (length < .01) continue;
    const dx = (w - z) / length * width / 2, dz = (x - u) / length * width / 2;
    const sections = Math.max(1, Math.ceil(length / spacing));
    for (let j = 0; j < sections; j++) {
      const point = (n, side) => {
        const t = n / sections;
        const px = x + (u - x) * t + dx * side, pz = z + (w - z) * t + dz * side;
        return [px, points.height ? points.height(px, pz) : y + (v - y) * t, pz];
      };
      const a = point(j, 1), b = point(j + 1, 1), c = point(j + 1, -1), d = point(j, -1);
      surface.quad(a, b, c, d, tint);
      if (thickness) {
        const low = ([px, py, pz]) => [px, py - thickness, pz];
        surface.quad(a, low(a), low(b), b, tint);
        surface.quad(d, c, low(c), low(d), tint);
      }
    }
  }
}
const ring = (x, z, r, points = 9) => Array.from({length: points}, (_, i) => {
  const a = i / points * Math.PI * 2;
  return [x + Math.cos(a) * r, z + Math.sin(a) * r];
});
function decodeBase64(encoded) {
  if (Uint8Array.fromBase64) return Uint8Array.fromBase64(encoded);
  const binary = atob(encoded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}
const load = async (file, format) => {
  const embedded = document.getElementById(file);
  if (embedded) {
    const bytes = decodeBase64(embedded.textContent);
    embedded.remove();
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Response(stream)[format]();
  }
  const response = await fetch('data/' + file);
  if (!response.ok) throw new Error(file + ' returned HTTP ' + response.status);
  return response[format]();
};

async function progress(message) {
  status.textContent = message;
  await new Promise(resolve => setTimeout(resolve, 16));
}

async function open() {
  await progress('Reading terrain and streets…');
  const [city, landBuffer, lotsBuffer, solidsBuffer] = await Promise.all([
    load('city.json', 'json'), load('land.bin', 'arrayBuffer'),
    load('lots.bin', 'arrayBuffer'), load('solids.bin', 'arrayBuffer')
  ]);
  const land = new Int16Array(landBuffer, 0, N * N * 2);
  const vegetation = new Uint8Array(landBuffer, N * N * 4, N * N * 2);
  const index = (x, z) => [T.MathUtils.clamp((x + 21000) / 20 - .5, 0, N - 1.001),
    T.MathUtils.clamp((z + 18000) / 20 - .5, 0, N - 1.001)];
  const sample = (x, z, channel = 0) => {
    const [u, v] = index(x, z), i = Math.floor(u), j = Math.floor(v), k = (j * N + i) * 2 + channel;
    return T.MathUtils.lerp(T.MathUtils.lerp(land[k], land[k + 2], u - i),
      T.MathUtils.lerp(land[k + 2 * N], land[k + 2 * N + 2], u - i), v - j) / 10;
  };
  const inside = (x, z) => x > -4500 && x < -545 && z < rim(x) && cave(x, z) < 0;
  const ceiling = (x, z) => sample(x, z) - 32 - 12 * Math.sin(x / 130) * Math.cos(z / 110);
  const scene = new T.Scene();
  scene.background = new T.Color(0x9eafb7);
  scene.fog = new T.FogExp2(0x9eafb7, .000033);
  scene.add(new T.HemisphereLight(0xc5d9ed, 0x837060, 2.15));
  const sun = new T.DirectionalLight(0xffe2bc, 2.3);
  sun.position.set(-5000, 6000, 3500);
  scene.add(sun);
  const render = setupViewer(scene, city, sample);

  const patches = new Map();
  function showTiles() {
    for (const [key, surface] of patches) {
      scene.add(surface.mesh(key.endsWith(',neon') ? luminous : lit));
    }
    patches.clear();
    render();
  }
  const patch = (x, z, group = 'ground') => {
    const key = [Math.floor(x / 750), Math.floor(z / 750), group].join(',');
    if (!patches.has(key)) patches.set(key, new Surface());
    return patches.get(key);
  };
  function terrain(x0, z0, x1, z1, step) {
    for (let z = z0; z < z1; z += step) for (let x = x0; x < x1; x += step) {
      const u = Math.min(x + step, x1), v = Math.min(z + step, z1);
      const cx = (x + u) / 2, cz = (z + v) / 2;
      const y = sample(cx, cz), [i, j] = index(cx, cz);
      const forest = vegetation[(Math.round(j) * N + Math.round(i)) * 2];
      const steep = Math.abs(sample(x, z) - sample(u, v)) / step;
      const tint = steep > .54 ? rock : y > 1150 ? 0xa5a8a0 : forest > 95 ? 0x506c49 :
        cx < -9000 && cz < -4500 ? 0xb1a074 : y < -200 ? 0x75786b : 0x788b60;
      const p = patch(x, z);
      const lakeWell = step === 20 && city.wells.some(([wx, wz, r]) => Math.hypot(cx - wx, cz - wz) < r);
      const surfaceY = (px, pz) => inside(px, pz) && rim(px) - pz < 44
        ? Math.max(sample(px, pz), ceiling(px, Math.min(pz, rim(px) - 30))) : sample(px, pz);
      const corners = [[x,z],[x,v],[u,v],[u,z]];
      if (!lakeWell) {
        const opening = cx < -545 && cx > -4500 && cz >= rim(cx) && cz < rim(cx) + 105 && cave(cx, cz) < 0;
        const h = opening ? () => FLOOR : surfaceY;
        p.quad(...corners.map(([a,b]) => [a,h(a,b),b]), tint);
        if (inside(cx, cz)) {
          p.quad(...corners.map(([a,b]) => [a,FLOOR,b]), 0x4b424e);
          p.quad(...corners.slice().reverse().map(([a,b]) => [a,ceiling(a,b),b]), rock);
          const offsets = [[-step,0],[0,step],[step,0],[0,-step]];
          corners.forEach(([a,b],i) => {
            const [dx,dz] = offsets[i], [c,d] = corners[(i+1)%4];
            if (inside(cx+dx,cz+dz)) return;
            const low = cz+dz >= rim(cx+dx) ? ceiling : () => FLOOR;
            p.quad([a,low(a,b),b],[c,low(c,d),d],[c,surfaceY(c,d),d],[a,surfaceY(a,b),b],rock);
          });
        }
        const wet = sample(cx, cz, 1);
        if (wet > -3000 && wet > y + .2 && !opening) {
          p.quad([x,wet,z],[x,wet,v],[u,wet,v],[u,wet,z], waterColor);
        }
      } else {
        p.quad(...corners.map(([a,b]) => [a,FLOOR,b]), 0x484457);
      }
    }
  }
  await progress('Building terrain…');
  terrain(-21000, -18000, 21000, -4000, 200);
  terrain(-21000, 9600, 21000, 24000, 200);
  terrain(-21000, -4000, -8000, 9600, 200);
  terrain(8000, -4000, 21000, 9600, 200);
  for (let z = -4000; z < 9600; z += 1600) {
    terrain(-8000, z, 8000, Math.min(z + 1600, 9600), 20);
    await progress('Building terrain… ' + Math.round(Math.min(1, (z + 5600) / 13600) * 100) + '%');
  }
  showTiles();
  await progress('Building districts…');

  const lots = new Int32Array(lotsBuffer);
  let buildings = 0;
  for (let i = 0; i < lots.length;) {
    const header = lots[i++], tint = lots[i++], base = lots[i++] / 10, top = lots[i++] / 10;
    const n = header >> 8 & 255, style = header & 255;
    // Bit 16 adds a full second ring of x,z pairs around the courtyard.
    const readRing = () => Array.from({length: n}, () => [lots[i++] / 10, lots[i++] / 10]);
    const pts = readRing();
    const courtyard = header & (1 << 16) ? readRing() : null;
    if (n < 3 || i > lots.length) throw new Error('Invalid footprint at building ' + (buildings + 1));
    const [x,z] = pts[0], p = patch(x,z);
    prism(p, pts, base, top, tint, courtyard);
    if (style === 8 && base < FLOOR + 5) {
      const [u,w] = pts[1];
      road(patch(x,z,'neon'), [[x,top - 1,z],[u,top - 1,w]], .42,
        buildings % 3 === 0 ? 0x50e4ff : buildings % 3 === 1 ? 0xff4c91 : 0xb76cff, .65);
    }
    buildings++;
    if (buildings % 25000 === 0) {
      showTiles();
      await progress('Building districts… ' + buildings.toLocaleString() + ' buildings');
    }
  }

  await progress('Adding streets, bridges and landmarks…');
  const ribbons = (lines, tint, height) => {
    for (const [width, flat] of lines) {
      if (flat.length < 4) continue;
      const points = coords(flat);
      const vertices = points.map(([x,z]) => [x,0,z]);
      vertices.height = height;
      road(patch(...points[0]), vertices, width, tint, 0, 15);
    }
  };
  const plazaHeight = (x,z) => sample(x,z) + .55;
  ribbons(city.st.filter(s => !s[1]).map(([w,,p]) => [w,p]), 0x595a54, plazaHeight);
  ribbons(city.st.filter(s => s[1]).map(([w,,p]) => [w,p]), 0xb7ab90, plazaHeight);
  ribbons(city.flat, 0x6f6b62, plazaHeight);
  ribbons(city.ust.map(([w,,p]) => [w,p]), 0x65546a, () => FLOOR + .55);
  for (const [kind, width, flat] of city.decks) {
    const path = Array.from({length: flat.length / 3}, (_, i) => flat.slice(i * 3, i * 3 + 3));
    if (path.length > 1) road(patch(path[0][0],path[0][2]), path, width, kind === 1 ? 0x545052 : 0x777571, 1.8);
  }
  for (const [flat,h,width] of [[city.fly, 36, 35],[city.deckU, 19, 25]]) {
    const path = coords(flat).map(([x,z]) => [x,FLOOR+h,z]);
    road(patch(path[0][0],path[0][2]),path,width,0x776d81,3);
  }
  for (const flat of city.homes) {
    const p = coords(flat);
    prism(patch(...p[0]), p, FLOOR+19, FLOOR+25, 0x88808d);
  }
  const basin = coords(city.basin);
  prism(patch(...basin[0]), basin, FLOOR+.6, FLOOR+.7, 0x31596f);
  road(patch(-2470,1000),coords(city.ucanal).map(([x,z]) => [x,FLOOR+.68,z]),city.half*2,0x31596f);
  for (const [x,z,r] of city.pillars) {
    const foot = ring(x,z,r*.72), p = patch(x,z);
    const top = ceiling(x,z) + 9;
    const waist = ring(x + r*.15,z,r*.47);
    const crown = ring(x,z,r*.92);
    foot.forEach(([a,b],i) => {
      const j = (i+1)%foot.length;
      const pt = (q,k,y) => [q[k][0],y,q[k][1]];
      p.quad([a,FLOOR,b],pt(foot,j,FLOOR),pt(waist,j,FLOOR+120),pt(waist,i,FLOOR+120),rock);
      p.quad(pt(waist,i,FLOOR+120),pt(waist,j,FLOOR+120),pt(crown,j,top),pt(crown,i,top),rock);
    });
  }
  for (let x = -4330; x < 4350; x += 28) {
    if (Math.abs(x + 2832) < 34 || Math.abs(x) < 545 || Math.abs(x - 3412) < 24) continue;
    const z = rim(x)-14, v = rim(x+28)-14;
    const y = Math.min(sample(x,z-22),sample(x+28,v-22));
    const p = patch(x,z), crown = y + (x > 0 ? 35 : 17);
    const edge = [[x,z],[x+28,v],[x+28,v-12],[x,z-12]];
    prism(p,edge,y-9,crown,stone);
    for(let j = 0; j < (x > 0 ? 4 : 2); j++) {
      const course = crown-6-j*9;
      road(p,[[x,course,z+.4],[x+28,course,v+.4]],1.5,0x777872,1);
    }
    if(x > 0 && Math.round(x/28)%3 === 0) {
      prism(p,[[x-4,z+7],[x+7,z+7],[x+7,z-5],[x-4,z-5]],y-44,crown+5,0x878881);
    }
  }

  const runwayZ = Array.from({length: 35}, (_, i) => rim(960+i*40))
    .reduce((sum,z) => sum+z,0)/35 - 86;
  ribbons([[56,[960,runwayZ,2330,runwayZ]],[12,[1000,runwayZ-62,2290,runwayZ-62]]],
    0x535c60,(x,z) => sample(x,z)+.85);
  const markings = [];
  for (let x = 1020; x < 2270; x += 42) markings.push([2.5,[x,runwayZ,x+23,runwayZ]]);
  for (const end of [976,2296]) for (let lane = -2; lane <= 2; lane++) {
    markings.push([4,[end,runwayZ+lane*9,end+26,runwayZ+lane*9]]);
  }
  ribbons(markings,0xf0ece0,(x,z) => sample(x,z)+1.03);

  const solids = new Float32Array(solidsBuffer);
  const dummy = new T.Object3D();
  const buckets = new Map();
  for (let i = 0; i < solids.length; i += 11) {
    const [type,x,,z] = solids.subarray(i,i+11);
    const key = [type,solids[i+8],Math.floor(x/1500),Math.floor(z/1500)].join(',');
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(i);
  }
  const geometries = [new T.BoxGeometry(),new T.CylinderGeometry(.38,.5,1,8),
    new T.ConeGeometry(.5,1,5),new T.SphereGeometry(.5,8,5),new T.BoxGeometry(),
    new T.SphereGeometry(.5,7,5),new T.ConeGeometry(.5,1,7)];
  const diffuse = new T.MeshLambertMaterial(), glow = new T.MeshBasicMaterial();
  for (const indices of buckets.values()) {
    const type = solids[indices[0]], emissive = solids[indices[0]+8];
    const mesh = new T.InstancedMesh(geometries[type] || geometries[0],emissive ? glow : diffuse,indices.length);
    indices.forEach((i,j) => {
      const [,x,y,z,a,h,d,angle,,tint] = solids.subarray(i,i+11);
      dummy.position.set(x,y+h/2,z);
      dummy.rotation.set(0,-angle,0);
      const diameter = type === 1 ? 2 : 1;
      dummy.scale.set(a*diameter,h,d*diameter);
      dummy.updateMatrix();
      mesh.setMatrixAt(j,dummy.matrix);
      mesh.setColorAt(j,color.set(tint));
    });
    mesh.computeBoundingSphere();
    scene.add(mesh);
  }
  showTiles();
  status.textContent = 'First pass · ' + buildings.toLocaleString() + ' buildings';
}

function setupViewer(scene, city, sample) {
  const renderer = new T.WebGLRenderer({antialias:true, logarithmicDepthBuffer:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  renderer.setSize(innerWidth,innerHeight);
  document.body.prepend(renderer.domElement);
  const camera = new T.PerspectiveCamera(54, innerWidth/innerHeight,1,100000);
  const controls = new OrbitControls(camera,renderer.domElement);
  const render = () => renderer.render(scene, camera);
  controls.enableDamping = true;
  controls.maxDistance = 62000;
  controls.target.set(0,0,0);
  const views = {
    country:[[2200,45000,25500],[0,0,3000]],
    city:[[7700,7000,10300],[0,0,2900]],
    garrison:[[2760,325,3490],[2120,35,2735]],
    mouth:[[-2040,-105,3550],[-2400,-155,2550]],
    underground:[[-2340,-278,2380],[-2440,-295,1760]]
  };
  function go([position,target]) {
    camera.position.set(...position);
    controls.target.set(...target);
    controls.update();
    render();
  }
  for (const button of document.querySelectorAll('[data-view]')) button.onclick = () => go(views[button.dataset.view]);
  const select = document.querySelector('#places');
  city.places.forEach(([name],i) => select.add(new Option(name,String(i))));
  select.onchange = () => {
    if (select.value === '') return;
    const [,x,z] = city.places[Number(select.value)], y = sample(x,z);
    go([[x+850, Math.max(y,sample(x+850,z+990))+560,z+990],[x,y,z]]);
  };
  addEventListener('resize',() => {
    camera.aspect = innerWidth/innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth,innerHeight);
    render();
  });
  go(views.city);
  document.querySelector('nav').hidden = false;
  let changed = false;
  controls.addEventListener('change', () => { changed = true; });
  renderer.setAnimationLoop(() => {
    controls.update();
    if (changed) render();
    changed = false;
  });
  return render;
}
open().catch(error => {
  status.textContent = 'Could not open the 3D city: ' + error.message;
  console.error(error);
});
