import { beginRide, finishRide } from './suspension.js';
// SI units. Local forward is -Z, positive steering turns right (negative yaw).
import { nose, beam, flat } from './dash.js';
import { dot, add, mul } from './crawl.js';
import { under, bar, close } from './solid.js';

import { GRAVITY, pull } from './world.js';
export const RIDE = .48;
export const CRUISE = 158, OVERDRIVE = 200; // motor governor speeds, m/s
export const AXLES = [[-.87, -1.43], [.87, -1.43], [-.90, 1.42], [.90, 1.42]];
const ratios = [36, 61, 88, 118, 146, 171, 207]; // m/s at redline
const clamp = (x, lo, hi) => Math.max(lo, Math.min(x, hi));
const ease = (rate, dt) => 1 - Math.exp(-rate * dt);
const approach = (x, y, step) => x + clamp(y - x, -step, step);

export function createCar(p = [0, RIDE, 0], v = [0, 0, 0], yaw = 0) {
  const c = {
    p: [...p], v: [...v], yaw, w: 0, flex: 0, pitch: 0, roll: 0, pv: 0, rv: 0,
    u: 0, steer: 0, input: 0, slip: 0, angle: 0, loose: 0, grip: false,
    gear: 0, rpm: 1050, load: 0, cut: 0, pop: 0, brake: 0, boost: 0, fuel: 1,
    hit: 0, bump: 0, floor: 0, flap: 0, dry: false
  };
  c.legs = AXLES.map(([x,z], i) => {
    const [X,Z] = flat(c,x,z);
    return {foot: [X,p[1]-RIDE,Z], r: i < 2 ? .365 : .39, spin: 0, slip: 0};
  });
  return c;
}

function gearbox(c, speed, gas, deploy, dt) {
  c.cut = Math.max(0, c.cut - dt);
  c.pop = 0;
  if (!c.cut && c.grip) {
    if (c.gear < 6 && speed > ratios[c.gear] * .955) c.pop = 1;
    if (c.gear > 0 && speed < ratios[c.gear - 1] * .77) c.pop = -1;
    c.gear += c.pop;
    if (c.pop) c.cut = c.pop > 0 ? .047 : .038;
  }
  const revs = speed / ratios[c.gear] * 8800 + gas * Math.max(0, 3850 - speed * 220) + c.slip * 1200;
  c.rpm += (clamp(revs, 1050, 8800) - c.rpm) * ease(24, dt);
  c.load += (gas - c.load) * ease(15, dt);
  if (c.fuel <= 0) c.dry = true;
  if (c.fuel > .18) c.dry = false;
  const active = deploy && !c.dry && gas > .1 && c.grip;
  c.boost += ((active ? 1 : 0) - c.boost) * ease(10, dt);
  c.fuel = clamp(c.fuel + (active ? -.115 : .028 + c.brake * .19) * dt, 0, 1);
}

// Use a row of overlapping circles to resolve oblique contact and let the
// car slide along a wall. The suspension handles low steps separately.
function contacts(c, boxes, props) {
  const n = nose(c), b = beam(c);
  for (const q of [-1.54, -.58, .58, 1.54]) {
    const [x,z] = flat(c,0,q);
    for (const o of close(boxes,x,z)) {
      if(o.ramp && c.onGrade) continue;
      const h = bar(o,x,z,1.06,c.p[1] - RIDE + .23,c.p[1] + .61);
      if (!h) continue;
      c.p = add(c.p,h.n,h.deep);
      const into = -dot(c.v,h.n);
      if (into <= 0) continue;
      c.v = add(c.v,h.n,1.13 * into);
      c.w = clamp(c.w + q * dot(b,h.n) * into * .048,-2,2);
      c.bump = Math.max(c.bump,into);
      c.loose = 0;
    }
  }
  for (const o of props) {
    if (o.held || Math.abs(o.p[1] - c.p[1]) > .54 + o.r) continue;
    const offset = add(o.p,c.p,-1);
    const delta = add(offset,n,-clamp(dot(offset,n),-1.5,1.5));
    delta[1] = 0;
    const d = Math.hypot(...delta);
    if (d > 1 + o.r || !d) continue;
    const dir = mul(delta,1/d), hit = Math.max(0,dot(add(c.v,o.v,-1),dir));
    o.p = add(o.p,dir,1 + o.r - d);
    o.v = add(o.v,dir,hit * 1.12);
    o.v[1] += Math.min(8,hit * .22);
    o.rest = 0;
    c.v = add(c.v,dir,-hit * o.m / 1420);
  }
}

export function driveCar(c, input, boxes, props, dt) {
  const n = nose(c), b = beam(c);
  const u = dot(c.v,n), side = dot(c.v,b), speed = Math.abs(u);
  const f = clamp(input.f,-1,1), turn = clamp(input.r,-1,1);
  const braking = f * u < -.15;
  const gas = braking ? 0 : Math.abs(f);
  c.hit = c.bump = 0;
  c.brake = braking ? Math.abs(f) : input.slide ? .65 : 0;
  const height = (x,z) => under(boxes,...flat(c,x,z),c.p[1] - RIDE + .25);
  const road = beginRide(c,boxes,AXLES,RIDE,.25);
  const ground = road?.ground ?? AXLES.map(([x,z]) => height(x,z));
  c.floor = road?.center ?? Math.max(height(0,0), (ground[0]+ground[1]+ground[2]+ground[3]) / 4);
  const gap = c.p[1] - RIDE - c.floor;
  if (gap > .12) c.grip = false;
  else if (gap <= .045 && !c.grip) {
    c.hit = Math.max(0,-c.v[1]);
    c.grip = true;
  }
  c.v[1] += (c.grip ? clamp(-360 * (gap + .032 * Math.min(1,speed/75)) - 29 * c.v[1],-GRAVITY,140) : -GRAVITY) * dt;
  gearbox(c,speed,gas,input.sport && f > 0,dt);

  // Steering rack, with extra lock at low speed and fast return to centre.
  const unwind = turn * c.input <= 0 || Math.abs(turn) < Math.abs(c.input);
  c.input = approach(c.input,turn,dt * (unwind ? 8 : 3.6 + 2 * Math.exp(-speed/20)));
  const lock = .029 + .568 / (1 + (speed / 17) ** 1.67);
  const beta = Math.atan2(side,Math.max(speed,4));
  const hand = input.slide && c.grip;
  if (hand && u > 7 && Math.abs(turn) > .15) c.loose = 1;
  else c.loose = Math.max(0,c.loose - dt * (gas && turn * beta < -.06 ? .34 : 1.9));
  const drifting = c.loose * clamp((u-4)/6,0,1);
  const assist = u > 4 ? beta * (.83 + .2 * drifting) : 0;
  c.steer = approach(c.steer,clamp(c.input * (lock + .13 * drifting) + assist,-.64,.64),dt * 4.6);

  let ax = 0, ay = 0, frontSlip = 0, rearSlip = 0;
  if (c.grip) {
    // Power-limited acceleration, aero drag and high-speed downforce.
    const grip = 32 + .00068 * speed * speed;
    // A fictional linear drive supplies thrust separately from the tyres.
    const governor = CRUISE + (OVERDRIVE-CRUISE)*c.boost;
    const power = (6400 + c.boost * 4500) * (.94 + .06 * Math.sin(Math.PI * c.rpm/9800));
    const drive = f > 0 ? Math.min(40 + c.boost * 18,power/Math.max(1,speed)) : 6.5 * Math.max(0,1-(speed/13)**2);
    ax = braking ? -Math.sign(u) * Math.min(speed/dt,(63 + .0018 * speed * speed) * Math.abs(f)) :
      f * drive * (c.cut ? .44 : 1) * (hand ? .025 : 1);
    const drag = .32 + .00033 * speed * speed + (!gas ? 3.6 : 0) + (hand ? 14 : 0);
    if (!braking && !hand) ax *= 1 - .42 * c.input**2 * clamp(speed/35,0,1);
    // The hill pulls along the road. Nearly still with no pedal, the brakes hold.
    if (road && (gas || braking || speed > .6)) ax -= pull(road.pitch,1);
    // Ease out of overdrive without a step change in speed.
    const forward = Math.min(approach(u + ax*dt,0,drag*dt),Math.max(governor,u-28*dt));
    ax = (forward-u)/dt;

    // Front and rear contact patches each have a finite force budget.
    // Braking loads the front. A handbrake pull releases the rear axle.
    const denom = Math.max(5,speed);
    frontSlip = Math.atan2(side - 1.43*c.w,denom) - c.steer * clamp(u/3,-1,1);
    rearSlip = Math.atan2(side + 1.42*c.w,denom);
    const transfer = clamp(ax * .0011,-.07,.05);
    const lateral = Math.sqrt(Math.max(.22,1 - .18*(ax/grip)**2)) * grip;
    const front = lateral * (.49 - transfer), rear = lateral * (.51 + transfer) * (hand ? .25 : 1 - .47*drifting);
    const fy = -front * Math.tanh(163 * frontSlip / front);
    const ry = -rear * Math.tanh(195 * rearSlip / rear);
    ay = fy + ry;
    c.w += (ry * 1.42 - fy * 1.43) / 1.64 * dt;
    if (hand && u > 7) c.w -= c.input * 2.8 * dt;
    // Yaw damper and catch assist near the limit of recoverable sideslip.
    c.w *= Math.exp(-dt * (speed < 3 ? 9 : .75 + 1.6 * (1-Math.abs(c.input))));
    if (c.w * beta > 0 && Math.abs(beta) > .42) c.w *= Math.exp(-dt * 52 * (Math.abs(beta)-.42));
    const cross = (side + ay*dt) * Math.exp(-dt * (speed < 3 ? 9 : .05));
    // Active lateral thrusters bend the velocity and chassis together.
    // Fade them during a drift so rear breakaway and countersteering remain.
    const vector = -c.input * clamp((u-12)/42,0,1) * (1-.68*drifting);
    const delta = vector * Math.min(1.04,122/Math.max(speed,1)) * dt;
    c.yaw += delta;
    const vx=n[0]*forward + b[0]*cross, vz=n[2]*forward + b[2]*cross;
    c.v[0] = vx*Math.cos(delta) + vz*Math.sin(delta);
    c.v[2] = vz*Math.cos(delta) - vx*Math.sin(delta);
    // Limit total road speed, including the sideways component of a slide.
    const scale = OVERDRIVE / Math.hypot(c.v[0],c.v[2]);
    if (scale < 1) { c.v[0] *= scale; c.v[2] *= scale; }
    ay -= delta * u / dt;
  } else c.w *= Math.exp(-dt);
  c.yaw += c.w * dt;
  c.u = dot(c.v,nose(c));
  c.angle = c.grip && speed > 4 ? beta : 0;
  c.slip += (clamp((Math.abs(c.angle)-.09)*3.5,0,1)-c.slip)*ease(14,dt);
  const slope = c.grip ? Math.atan2(ground[0]+ground[1]-ground[2]-ground[3],5.7) : clamp(Math.atan2(c.v[1],Math.max(8,speed)),-.38,.30);
  const bank = c.grip ? Math.atan2(ground[1]+ground[3]-ground[0]-ground[2],3.54) : 0;
  c.pv += ((slope + clamp(ax*.00072,-.045,.03) - c.pitch)*205 - c.pv*20)*dt;
  c.rv += ((bank + clamp(ay*.00084,-.052,.052) - c.roll)*200 - c.rv*21)*dt;
  c.pitch += c.pv*dt;
  c.roll += c.rv*dt;
  c.flap += ((braking && speed>10 ? 1 : clamp((speed-25)/30,0,.42))-c.flap)*ease(10,dt);
  c.p = add(c.p,c.v,dt);
  if (c.p[1] < c.floor + RIDE - .08) {
    c.p[1] = c.floor + RIDE - .08;
    c.v[1] = Math.max(0,c.v[1]);
  }
  // A midair vehicle swap can carry upward velocity right to the ceiling.
  // Keep the roof below it before testing side contacts.
  if (boxes.top !== undefined && c.p[1] > boxes.top - .8) {
    c.p[1] = boxes.top - .8;
    c.v[1] = Math.min(c.v[1],0);
  }
  const surface=finishRide(c,boxes,road,AXLES,RIDE,.25,dt);
  contacts(c,boxes,props);
  c.legs.forEach((wheel,i)=>{
    const [x,z] = flat(c,...AXLES[i]), locked = i>=2 && hand;
    const here = under(boxes,x,z,c.p[1]-RIDE+.25);
    const reach = c.p[1]-RIDE-.09-AXLES[i][1]*Math.sin(c.pitch)+AXLES[i][0]*Math.sin(c.roll);
    wheel.foot = [x,surface ? surface.ground[i] : Math.max(here,reach),z];
    if (!locked) wheel.spin += (c.u - AXLES[i][0]*c.w)*dt/wheel.r;
    wheel.slip = !c.grip ? 0 : locked ? speed : Math.max(0,Math.abs(i<2?frontSlip:rearSlip)-.075)*speed;
  });
  return c;
}
