// The frame round a part: four corners that hold on to it as the camera turns, like a marker in a headset. Going from one part to the next it glides; while the camera moves it never lags behind.
export function createCrop(el, calm) { const [name, fact] = [el.querySelector('b'), el.querySelector('em')], EDGE = 14, TOP = 40, LOW = 40; let now = null, at = -1, off = [0, 0, 0, 0];
  // box: left, top, width, height in pixels, kept on the screen and never too small to see
  const fit = r => { let x0 = Math.max(EDGE, r.x), y0 = Math.max(TOP, r.y), x1 = Math.min(innerWidth - EDGE, r.x + r.w), y1 = Math.min(innerHeight - LOW, r.y + r.h); const grow = (a, b, least) => b - a < least ? [(a + b - least) / 2, (a + b + least) / 2] : [a, b]; [x0, x1] = grow(x0, x1, 52); [y0, y1] = grow(y0, y1, 52); return [x0, y0, x1 - x0, y1 - y0]; };
  return (q, dt) => { const on = !!q?.rect; el.classList.toggle('on', on); if (!on) { at = -1; return; } const to = fit(q.rect);
    if (q.i !== at) { off = calm() ? [0, 0, 0, 0] : at >= 0 && now ? now.map((v, j) => v - to[j]) : [-16, -16, 32, 32]; at = q.i; if (name.textContent !== q.name) name.textContent = q.name; }
    if (fact.textContent !== q.fact) fact.textContent = q.fact; el.classList.toggle('hurt', !!q.hurt); const k = Math.exp(-15 * dt); off = off.map(v => Math.abs(v) < .2 ? 0 : v * k); now = to.map((v, j) => v + off[j]);
    el.style.transform = `translate(${now[0].toFixed(1)}px,${now[1].toFixed(1)}px)`; el.style.width = now[2].toFixed(1) + 'px'; el.style.height = now[3].toFixed(1) + 'px'; }; }
