// A preset uses a target and orbit radius. In free flight the same x/y/z
// are the eye itself. A zero radius keeps look, movement and map in sync.
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const radians = Math.PI / 180;
export function freeFlight(cam, goal, keys, view, floor, deselect, collide = (_,end)=>end, pace = () => null) {
  let rate = 1;
  const has = (a,b) => keys.has(a) || keys.has(b);
  const running = () => has('ControlLeft','ControlRight') || keys.has('KeyF');
  const precise = () => has('AltLeft','AltRight');
  function enter() {
    if (cam.dist === 0 && goal.dist === 0) return;
    const [x,y,z] = view().eye;
    Object.assign(cam,{x,y,z,dist:0});
    Object.assign(goal,cam);
    deselect();
    move(0,0,0);
  }
  function turnBy(dx,dy) {
    enter();
    goal.yaw = cam.yaw -= dx;
    goal.pitch = cam.pitch = clamp(cam.pitch + dy,-89.9,89.9);
  }
  function look(dx,dy) { turnBy(dx*.075,dy*.075); }
  function speed() {
    // Keep district traversal fast even inside the canyon. Precision is
    // momentary and independent of altitude or the wheel setting.
    const walk = pace();
    if (walk) return walk * (precise() ? .3 : running() ? 3.5 : 1);
    if (precise()) return 8;
    const above = Math.max(0,cam.y-floor(cam.x,cam.y,cam.z));
    const cruise = Math.min(300 + 2*above,2000);
    return Math.min(cruise*rate*(running()?5:1),10000);
  }
  function move(x,y,z) {
    const next = collide([cam.x,cam.y,cam.z],[
      clamp(cam.x+x,-21000,21000), clamp(cam.y+y,-1500,16000), clamp(cam.z+z,-18000,23000)
    ]);
    [cam.x,cam.y,cam.z]=next;
    [goal.x,goal.y,goal.z]=next;
  }
  function step(dt) {
    const x = +keys.has('KeyD') - keys.has('KeyA');
    const z = +keys.has('KeyS') - keys.has('KeyW');
    const y = +keys.has('Space') - has('ShiftLeft','ShiftRight');
    const turn = +has('ArrowRight','KeyE') - has('ArrowLeft','KeyQ');
    const tilt = +keys.has('ArrowDown') - keys.has('ArrowUp');
    if (!(x || y || z || turn || tilt)) return;
    enter();
    if (turn || tilt) {
      const degrees = dt*(precise()?15:75);
      turnBy(turn*degrees,tilt*degrees);
    }
    if (!(x || y || z)) return;
    const a = cam.yaw*radians, c = Math.cos(a), s = Math.sin(a);
    const distance = speed()*dt, v = distance/Math.max(1,Math.hypot(x,z));
    move((c*x+s*z)*v,y*distance,(c*z-s*x)*v);
  }
  function wheel(delta, locked) {
    if (locked) {
      rate = clamp(rate*Math.exp(-delta*.003),.025,8);
    } else {
      const [x,y,z] = view().fwd, v = -delta*.003*speed();
      move(v*x,v*y,v*z);
    }
  }
  function drag(dx,dy) {
    const [x,,z] = view().right, v = speed()*.002;
    move(-x*dx*v,dy*v,-z*dx*v);
  }
  return { enter, look, step, wheel, drag, speed };
}
