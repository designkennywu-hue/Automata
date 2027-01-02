// Where a drone is put down when you enter a biome: on open ground near what you are looking at, facing the longest clear run.
const TURN = Math.PI / 8, dir = a => [-Math.sin(a), -Math.cos(a)];
export function dropSpot({ W, land, cam, eye }) {
  const far = cam.dist > 30, x0 = far ? cam.x : eye[0], z0 = far ? cam.z : eye[2], yaw = cam.yaw * Math.PI / 180;
  // flying low by hand: start right here
  if (!far && eye[1] - W.floor(x0, z0, eye[1]) < 12) return { p: [...eye], yaw, tilt: -cam.pitch * Math.PI / 180 };
  // how far a small vehicle could go this way: no wall in front of it, no step, no drop
  const run = (x, z, y, a, most = 72) => { const [u, v] = dir(a); let d = 0, h = y; for (let k = 3; k <= most; k += 3) { const X = x + u * k, Z = z + v * k, t = W.floor(X, Z, h + .5); if (Math.abs(t - h) > .8 || [-1.5, 0, 1.5].some(o => W.solid(X - v * o, Z + u * o, t + .4, t + 3))) break; h = t; d = k; } return d; };
  // a view from inside or on top of something starts on that floor, not on the ground far below it
  const top = far ? cam.y : eye[1], deck = W.floor(x0, z0, top, 2), base = (top - deck < 40 || W.floor(x0, z0, 1e4) > top + 2) && (!far || deck - land(x0, z0) > 30) ? () => deck : land;
  let best = null, score = -1;
  for (let i = 0; i < 900; i++) {
    const r = Math.sqrt(i) * 5, x = x0 + Math.cos(i * 2.39996) * r, z = z0 + Math.sin(i * 2.39996) * r, y = W.floor(x, z, base(x, z) + 1.2);
    if (![[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3]].every(([a, b]) => Math.abs(W.floor(x + a, z + b, y + .5) - y) < .4 && !W.solid(x + a, z + b, y + .6, y + 9))) continue;
    for (let k = 0; k < 16; k++) { const a = yaw + k * TURN, f = run(x, z, y, a), s = f + Math.min(18, run(x, z, y, a + Math.PI, 18)) - r * .12 - Math.min(k, 16 - k) * .6; if (s > score) { score = s; best = { p: [x, y + .5, z], yaw: a, tilt: -.16 }; } }
    if (best && score > 80 - r * .12) break;
  }
  return best || { p: [x0, W.floor(x0, z0, 1e4) + .5, z0], yaw, tilt: -.16 };
}
