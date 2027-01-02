// The three screens. What is true lives in career.js, what is seen in the middle in stage.js; this file only draws and listens.
import { DRONES, ORDER, PARTS, JOBS, CLIENTS, TRADES, TREE, BRANCHES } from './data.js'; import { createGlass } from './glass.js'; import { createCrop } from './crop.js'; import { glyph } from './art.js'; import ICONS from './icons.js'; import { sign } from './signs.js'; import { createCareer, PLACES, suits, place } from './career.js'; import { createStage } from './stage.js'; import { createInput } from './input.js'; import { createSound } from './sound.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], still = matchMedia('(prefers-reduced-motion:reduce)'), C = createCareer(localStorage), stage = createStage($('#hero'), () => still.matches), sound = createSound(() => C.s.sound);
const ui = { page: 'home', at: null, part: null, hover: null, away: false, whole: false, near: false, trade: 'all', job: null, node: null, applied: new Set() }, snaps = {}, PAGES = ['home', 'jobs', 'garage', 'career'], drone = () => C.s.drone;
const weight = v => v < 1 ? Math.round(v * 1000) + ' g' : v >= 1000 ? (v / 1000).toFixed(1) + ' t' : (v < 10 ? +v.toFixed(1) : Math.round(v)) + ' kg', metres = v => v < 1 ? Math.round(v * 100) + ' cm' : v.toFixed(1) + ' m', pc = h => Math.round(h * 100) + '%';
let quiet; const say = t => { const e = $('#say'); e.textContent = t; e.classList.add('on'); clearTimeout(quiet); quiet = setTimeout(() => e.classList.remove('on'), 3600); };
// redraw a screen without losing the highlight or how far a panel was scrolled
let putting = false; function put(el, html) { const f = document.activeElement, key = el.contains(f) ? f.dataset.key : null, was = [...el.querySelectorAll('aside,[data-scroll]')].map(e => [e.scrollTop, e.scrollLeft]); el.innerHTML = html; el.querySelectorAll('aside,[data-scroll]').forEach((e, i) => [e.scrollTop, e.scrollLeft] = was[i] ?? [0, 0]); putting = true; if (key) (el.querySelector(`[data-key="${key}"]`) ?? el.querySelector('[data-start]'))?.focus({ preventScroll: true }); putting = false; }
const act = (name, arg = '') => `data-do="${name}" data-arg="${arg}" data-key="${name}:${arg}"`;

// words for how things are
const state = (cls, text) => `<span class="state ${cls}">${text}</span>`;
const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`, PLUS = icon('M12 5v14M5 12h14'), MINUS = icon('M5 12h14'), TURN = icon('M4 12a8 8 0 1 0 2.5-5.8M4 4v5h5'), ZOOM = icon('M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5'), TICK = icon('M5 12.5l4.5 4.5L19 7.5'), WRENCH = icon('M14.5 6.5a4 4 0 0 0-5.3 5L4 16.700l3.300 3.300 5.200-5.200a4 4 0 0 0 5-5.300l-2.600 2.600-2.500-.6-.6-2.500z'), TOOL = icon('M4 15h16v4H4zM7 15v-3h10v3M12 12V6M9 6h6'), CUBE = icon('M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5');
const view = (more = '') => `<div class="view"><div class="tools glass">${more}<button class="btn" ${act('closer')} title="Zoom in (+)" aria-label="Zoom in">${PLUS}Zoom in</button><button class="btn" ${act('further')} title="Zoom out (-)" aria-label="Zoom out">${MINUS}Zoom out</button><button class="btn" ${act('face')} title="Reset view">${TURN}Reset view</button></div></div>`;

// Jobs: the work on offer, and the chosen job on the right
const logo = c => `<span class="logo-mark">${c.kind === 'Person' ? c.mark : glyph(c.mark)}</span>`, ready = (k, j) => C.open(j.opens) && C.can(k, j) && C.licensed(k) && !C.fitness(k).dead;
// the same round icons as the career map: black when one of your drones can do it now, ringed when it only needs something fitted, mended or changed, pale when the career has not opened it
const badge = j => { const n = TREE[j.opens], s = ORDER.some(k => ready(k, j)) ? 'on' : C.open(j.opens) ? 'can' : ''; return `<span class="node work ${s}"><span class="shape">${sign(j.opens)}</span><i>${n.level}</i></span>`; };
const card = j => { const c = CLIENTS[j.by], now = ui.job === j.id, done = ui.applied.has(j.id), shut = !C.open(j.opens); return `<button class="card ${shut ? 'shut' : ''}" ${act('job', j.id)} ${now ? 'aria-current="true" data-start' : ''}><span class="head">${badge(j)}<span>${done ? 'Applied' : `<b>${j.pay}</b> credits`}</span></span><span class="pic" data-pic="${j.art[0]}"></span><strong>${j.name}</strong><span class="soft">${c.name}</span><span class="facts"><span>${j.mins} min</span><span>${j.km} km</span>${shut ? '<span>Locked</span>' : ''}</span></button>`; };
function jobs() { const k = drone(), d = DRONES[k], L = JOBS.filter(j => ui.trade === 'all' || j.trade === ui.trade); if (!L.some(j => j.id === ui.job)) ui.job = L[0].id; const j = L.find(q => q.id === ui.job), c = CLIENTS[j.by], can = C.can(k, j), ok = ready(k, j), done = ui.applied.has(j.id), slot = !can && j.does && PLACES[k].find(g => g.takes === 'tool'), tool = slot && Object.values(PARTS).find(p => p.does === j.does), other = [j.art[0], ...ORDER].find(n => n !== k && ready(n, j)), shut = !C.open(j.opens);
  put($('#jobs'), `<div class="dotted"></div><div class="board"><div class="glass filter"><div class="seg" role="group" aria-label="Kind of work">${Object.entries(TRADES).map(([t, n]) => `<button ${act('trade', t)} aria-pressed="${ui.trade === t}">${n}</button>`).join('')}</div></div><div class="cards" data-scroll>${L.map(card).join('')}</div></div>
<aside class="glass brief"><div class="who">${logo(c)}<div><b>${c.name}</b><p class="soft">${c.kind}, ${c.jobs} ${c.jobs === 1 ? 'job' : 'jobs'} posted</p></div>${badge(j)}</div><div><h2>${j.name}</h2><p class="soft">Posted ${j.posted}</p></div><p>${j.says}</p>
<dl class="rows">${[['Pay', j.pay + ' credits'], ['From', j.from], ['To', j.to], ['Time', j.mins + ' min'], ['Distance', j.km + ' km'], ['Judged on', j.judged]].map(([n, v]) => `<div><dt>${n}</dt><dd>${v}</dd></div>`).join('')}</dl>
<div class="fits">${ok ? state('good', d.name + ' can do this') : state('warn', shut ? `Opens with ${node(C.missing(j.opens)).name} in your career` : !can ? `${d.name} can't do this yet. Needs ${j.needs}` : !C.licensed(k) ? `${d.name} needs ${d.lic === 'Air' ? 'an' : 'a'} ${d.lic} licence` : `${d.name} needs repair`)}${shut ? `<div><button class="btn" ${act('grow', j.opens)}>Show in career</button></div>` : !ok && (slot || other) ? `<div>${slot ? `<button class="btn" ${act('place', slot.id)}>Fit ${tool.name.toLowerCase()}</button>` : ''}${other ? `<button class="btn" ${act('drone', other)}>Use ${DRONES[other].name}</button>` : ''}</div>` : ''}</div>
<button class="btn wide ${done ? '' : 'main'}" ${act('apply', j.id)} ${ok || done ? '' : 'aria-disabled="true"'}>${done ? 'Withdraw application' : 'Apply with ' + d.name}</button></aside>`); pics('#jobs'); }

// Career: a map of every kind of work. The map is dragged and zoomed; a place's name shows beside it under the pointer
// a half circle of rings: everything sits where a ring meets a spoke
const WORLD = Object.keys(TREE).filter(id => id !== 'you'), band = n => 400 + n * 150, point = (r, a) => [Math.sin(a * Math.PI / 180) * r, -Math.cos(a * Math.PI / 180) * r], polar = id => [band(TREE[id].at[0]), turned(TREE[id].branch) + TREE[id].at[1]], aimed = (b, out, side = 0) => point(band(out), turned(b) + side), spot = id => point(...polar(id));
// the paper's dots belong to the map: one every GRID
const GRID = 50;
// each branch's name stands past its last ring, or under the branch for the two that lie flat
const SIGNS = Object.fromEntries(Object.entries(BRANCHES).map(([b, B]) => { const L = WORLD.filter(id => TREE[id].branch === b).map(id => TREE[id].at), [x, y] = point(band(4), B.turn + Math.sign(B.turn) * 17); return [b, Math.abs(B.turn) > 70 ? [x, y + 85] : point(band(Math.max(...L.filter(a => Math.abs(a[1]) < 8).map(a => a[0]))) + 100, B.turn)]; }));
const node = id => { const n = TREE[id], from = n.drone ? DRONES[n.drone] : n.part ? PARTS[n.part] : n; return { ...n, id, name: from.name, says: from.says, type: n.hub ? 'hub' : n.level ? 'work' : n.drone ? 'craft' : n.part ? 'part' : n.licence ? 'paper' : 'you', kind: n.hub ? 'Kind of work' : n.level ? `${n.branch}, level ${n.level}` : n.drone ? 'Drone' : n.part ? 'Part' : n.licence ? 'Licence' : 'You' }; };
const face = n => n.drone ? `<img src="${ICONS[n.drone]}" alt="" draggable="false">` : n.licence ? '<svg class="sign" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.500a5 5 0 0 1 3 9L17 20.500H7L9 12.500A5 5 0 0 1 12 3.500z"/></svg>' : sign(n.part ?? (n.hub ? n.branch : n.id));
const look = id => C.open(id) ? 'on' : TREE[id].cost && !C.missing(id) ? 'can' : 'off', tally = b => { const L = WORLD.filter(id => TREE[id].branch === b && TREE[id].level); return [L.filter(C.open).length, L.length]; };
// with a place chosen, the other branches step back, apart from anything it is tied to
const hue = b => ui.node && TREE[ui.node].branch === b ? BRANCHES[b].tint : 'var(--ink)', faint = id => { const a = ui.node && TREE[ui.node], n = TREE[id]; return !!a?.branch && !!n.branch && n.branch !== a.branch && a.and !== id && n.and !== ui.node; };
// with the locked hidden, only what is open and the next step after it show, apart from a place being looked at. A branch with nothing open on it goes altogether. The rest leaves no trace. What is left joins on to the nearest place still showing
const BARE = 'automata.career.bare'; let bare = false; try { bare = localStorage.getItem(BARE) === '1'; } catch { /* private window */ }
const begun = b => !bare || TREE[ui.node]?.branch === b || WORLD.some(id => TREE[id].branch === b && !TREE[id].hub && C.open(id)), seen = id => !bare || id === ui.node || begun(TREE[id].branch) && (C.open(id) || C.open(TREE[id].from)), root = id => { let q = TREE[id].from; while (!seen(q)) q = TREE[q].from; return q; }, nameAt = b => bare ? point(band(Math.max(...WORLD.filter(id => TREE[id].branch === b && seen(id)).map(id => TREE[id].at[0]))) + 110, turned(b)) : SIGNS[b];
// which way a branch points. With some hidden, the rest close up, in the same order and as far apart as before, into a smaller fan round the top
const STEP = 28, FAN = Object.keys(BRANCHES).sort((a, b) => BRANCHES[a].turn - BRANCHES[b].turn); function turned(b) { const L = bare ? FAN.filter(begun) : FAN, i = L.indexOf(b); return i < 0 ? BRANCHES[b].turn : (i - (L.length - 1) / 2) * STEP; }
const EYE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.500 12C5 7.500 8.300 5.300 12 5.300S19 7.500 21.500 12C19 16.500 15.700 18.700 12 18.700S5 16.500 2.500 12z"/><circle cx="12" cy="12" r="3"/>', EYES = [EYE + '</svg>', EYE + '<path d="M4 20L20 4"/></svg>'];
// lines keep to the rings and spokes: out to half way, round, then out again, with a small dot at each corner
const P2 = p => p.map(v => v.toFixed(1)).join(' '), arc = (r, a, b) => `A${r} ${r} 0 0 ${b > a ? 1 : 0} ${P2(point(r, b))}`;
// they stop short of a locked place, which is only an icon with nothing behind it
const gap0 = id => look(id) === 'off' && !TREE[id].licence ? 34 : 0;
const line = (from, id) => { const [r0, a0] = polar(from), [q0, b0] = polar(id), level = r0 === q0, way = Math.sign(q0 - r0), m = (r0 + q0) / 2, turn = Math.sign(b0 - a0) * 180 / Math.PI / r0, r = r0 + way * gap0(from), q = q0 - way * gap0(id), a = level ? a0 + turn * gap0(from) : a0, b = level ? b0 - turn * gap0(id) : b0, bent = a !== b && !level, kind = (C.open(from) && C.open(id) ? 'on' : '') + (faint(id) ? ' dim' : ''), c = `style="--c:${hue(TREE[id].branch)}"`;
  return `<path class="${kind}" ${c} d="M${P2(point(r, a))}${level ? arc(r, a, b) : bent ? `L${P2(point(m, a))}${arc(m, a, b)}L${P2(point(q, b))}` : `L${P2(point(q, b))}`}"/>${bent ? [a, b].map(v => { const [x, y] = point(m, v); return `<circle class="${kind}" ${c} cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6"/>`; }).join('') : ''}`; };
// the inner ring, a stretch at a time: dark only between two branches that both have something open, and it steps back with the rest
const started = b => WORLD.some(id => TREE[id].branch === b && !TREE[id].hub && C.open(id)), ring0 = () => FAN.filter(begun).slice(1).map((b, i) => { const a = FAN.filter(begun)[i], on = started(a) && started(b); return [on, `<path class="${on ? 'on' : ''}${ui.node ? ' dim' : ''}" d="M${P2(point(band(0), turned(a)))}${arc(band(0), turned(a), turned(b))}"/>`]; }).sort((a, b) => a[0] - b[0]).map(q => q[1]);
const tie = id => { const a = TREE[id].and, [x, y] = spot(a), [u, v] = spot(id), l = Math.hypot(u - x, v - y), i = gap0(a) / l, o = 1 - gap0(id) / l, on = f => [x + (u - x) * f, y + (v - y) * f]; return `<path class="cross" style="--c:${BRANCHES[TREE[id].branch].tint}" d="M${P2(on(i))}L${P2(on(o))}"/>`; };
// what each shape on the map stands for
const LEGEND = `<ul class="legend glass" aria-label="What the shapes mean">${[['Kind of work', '<circle cx="12" cy="12" r="7"/><circle class="o" cx="12" cy="12" r="10"/>'], ['Job', '<circle cx="12" cy="12" r="7"/>'], ['Drone', '<rect x="5" y="5" width="14" height="14" rx="3" transform="rotate(45 12 12)"/>'], ['Part', '<path d="M12 4l7 4v8l-7 4-7-4V8z"/>'], ['Licence', '<path d="M5 11h14v10H5z"/><path class="o" d="M8 11V8a4 4 0 0 1 8 0v3"/>']].map(([n, d]) => `<li><svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>${n}</li>`).join('')}</ul>`;
function career() { measure(); const now = ui.node && node(ui.node), grown = WORLD.filter(id => !TREE[id].hub && seen(id)), first = ui.node ?? (seen('flying-work') ? 'flying-work' : WORLD.find(seen));
  // what is needed from another branch is drawn only for the chosen place, or the map turns into a web
  const lines = [...grown.filter(id => !C.open(id)).map(id => line(root(id), id)), ...ring0(), ...grown.filter(C.open).map(id => line(root(id), id)), ...grown.filter(id => TREE[id].and && seen(TREE[id].and) && [id, TREE[id].and].includes(ui.node)).map(tie)];
  const names = Object.entries(BRANCHES).filter(([b]) => begun(b)).map(([b]) => [b, nameAt(b)]).map(([b, [x, y]]) => `<h3 class="${now?.branch && now.branch !== b ? 'dim' : ''}" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;color:${hue(b)}">${b}</h3>`).join('');
  const dot = id => { const n = node(id), [x, y] = spot(id), s = look(id), t = n.hub && tally(n.branch); return `<button class="node ${n.type} ${s}${faint(id) ? ' dim' : ''}" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;--c:${hue(n.branch)}" ${act('node', id)} aria-label="${n.name}, ${n.kind}, ${t ? `${t[0]} of ${t[1]} open` : s === 'on' ? n.level ? 'open' : 'yours' : s === 'can' ? n.cost + ' credits' : 'locked'}" ${id === first ? `data-start ${ui.node ? 'aria-current="true"' : ''}` : ''}>${t ? `<svg class="tally" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46"/><circle class="lit" cx="50" cy="50" r="46" pathLength="1" stroke-dasharray="${t[0] / t[1]} 2"/></svg>` : ''}<span class="shape">${face(n)}</span><b>${n.name}</b></button>`; };
  put($('#career'), `<section class="growth" aria-label="Career map"><div class="sky dotted"><div class="map"><svg viewBox="-10 -10 20 20" aria-hidden="true">${lines.join('')}</svg>${names}<p class="purse"><b>${C.s.credits.toLocaleString('en')}</b>credits</p>${WORLD.filter(seen).map(dot).join('')}</div></div>
<div class="tools glass"><button class="btn" ${act('nearer')} title="Zoom in (+)" aria-label="Zoom in">${PLUS}</button><button class="btn" ${act('farther')} title="Zoom out (-)" aria-label="Zoom out">${MINUS}</button><button class="btn" ${act('all')} title="Show everything" aria-label="Show everything">${ZOOM}</button><button class="btn" ${act('bare')} title="${bare ? 'Show all locked' : 'Hide locked, except what is next'}" aria-label="Hide locked, except what is next" aria-pressed="${bare}">${EYES[+bare]}</button></div>${LEGEND}${now ? detail(now) : ''}</section>`); lay(); }
function detail(n) { const open = C.open(n.id), next = WORLD.filter(id => TREE[id].from === n.id || TREE[id].and === n.id).map(node), miss = C.missing(n.id), jobs = n.level ? JOBS.filter(j => j.opens === n.id) : [], t = n.hub && tally(n.branch), no = n.cost && !open && C.bar(n.id), list = L => L.map(q => q.name).join(', ');
  const hint = t ? `${t[0]} of ${t[1]} kinds of job open` : n.id === 'you' ? '' : n.level ? open ? jobs.length ? '' : 'No offers right now' : `Needs ${list([n.from, n.and].filter(id => id && !C.open(id)).map(node))}` : next.length ? `${open ? 'Opened' : 'Opens'} ${list(next)}` : '', also = n.and && !n.level && !C.open(n.and) ? `Also needs ${node(n.and).name}` : '';
  const button = open ? jobs.length ? `<button class="btn" ${act('board', n.branch)}>See ${jobs.length === 1 ? 'the job' : jobs.length + ' jobs'}</button>` : n.cost ? '<span>Yours</span>' : '' : miss ? `<button class="btn" ${act('grow', miss)}>Show ${node(miss).name}</button>` : n.cost ? `<button class="btn" ${act('buy', n.id)} ${no ? 'aria-disabled="true"' : ''}>Buy for ${n.cost.toLocaleString('en')} credits</button>${no ? `<small>${no}</small>` : ''}` : '';
  return `<div class="detail glass" aria-live="polite" style="--c:${n.branch ? BRANCHES[n.branch].tint : 'var(--ink)'}"><span class="node ${n.type} ${look(n.id)}"><span class="shape">${face(n)}</span></span><div><p>${n.kind}</p><h2>${n.name}</h2><p>${n.says}</p>${hint ? `<p class="hint">${hint}</p>` : ''}${also ? `<p class="hint">${also}</p>` : ''}</div>${button ? `<div class="do">${button}</div>` : ''}</div>`; }
// where the map is: the point in the middle and how close. Everything fits at the furthest, and it stops before the icons get silly
const at = { x: 0, y: 0, z: 0 }, CLOSE = .64, rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize) / 16; let flying = 0;
let EDGE, MID; function measure() { EDGE = [...WORLD.filter(seen).map(spot), ...FAN.filter(begun).map(nameAt)].reduce((b, [x, y]) => [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)], [0, 0, 0, 0]); if (bare) { const w = Math.max(-EDGE[0], EDGE[2]); EDGE[0] = -w; EDGE[2] = w; } /* the fan's own middle stays in the middle */ MID = [(EDGE[0] + EDGE[2]) / 2, (EDGE[1] + EDGE[3]) / 2]; }
function span() { const b = $('#career .growth').getBoundingClientRect(), w = b.width - (innerWidth > 700 ? 62 * rem() : 0), /* room for the zoom buttons */ r = { left: b.left, top: b.top, bottom: b.bottom, height: b.height, width: w, right: b.left + w }, far = Math.min((CLOSE - .02) * rem(), /* names stay off until it is zoomed */ w / (EDGE[2] - EDGE[0] + 110), b.height / (EDGE[3] - EDGE[1] + 60)); return { r, far, near: 1.7 * rem() }; }
function lay() { const m = $('#career .map'); if (!m || ui.page !== 'career') return; const { r, far, near } = span(); if (!r.width) return; if (!at.z) Object.assign(at, { x: MID[0], y: MID[1], z: far }); at.z = Math.min(near, Math.max(far, at.z)); const loose = far / at.z; for (const [a, i] of [['x', 0], ['y', 1]]) { const half = (EDGE[i + 2] - EDGE[i]) / 2 * Math.max(0, 1 - loose) + 60 * (loose < .999); at[a] = Math.min(MID[i] + half, Math.max(MID[i] - half, at[a])); }
  m.style.transform = `translate(${r.left + r.width / 2 - at.x * at.z}px,${r.top + r.height / 2 - at.y * at.z}px) scale(${at.z})`; const s = .82 * (far / at.z) ** .25; for (const [n, v] of [['--k', 1 / at.z], ['--s', s], ['--n', 1 / at.z / s]]) m.style.setProperty(n, v); /* the paper is the same layer as the map: it moves and grows exactly with it */ const sky = m.parentElement, cell = GRID * at.z; for (const [n, v] of [['--cell', cell], ['--px', r.left + r.width / 2 - at.x * at.z - cell / 2], ['--py', r.top + r.height / 2 - at.y * at.z - cell / 2], ['--dot', Math.min(1.6, .35 + cell / 45) * rem()]]) sky.style.setProperty(n, v.toFixed(2) + 'px'); m.classList.toggle('close', at.z >= CLOSE * rem()); for (const [n, end] of [['nearer', at.z >= near * .999], ['farther', at.z <= far * 1.001]]) $(`#career [data-do=${n}]`).toggleAttribute('aria-disabled', end); }
function fly(x, y, z, ms = 520) { cancelAnimationFrame(flying); const s = { ...at }, { far, near } = span(), t0 = performance.now(); z = Math.min(near, Math.max(far, z)); if (still.matches || document.hidden) { Object.assign(at, { x, y, z }); return lay(); } const step = t => { const f = Math.min(1, Math.max(0, (t - t0) / ms)), e = 1 - (1 - f) ** 3; at.z = s.z * (z / s.z) ** e; at.x = s.x + (x - s.x) * e; at.y = s.y + (y - s.y) * e; lay(); if (f < 1) flying = requestAnimationFrame(step); }; flying = requestAnimationFrame(step); }
// zoom about a place on the screen, so what is under the pointer stays there
function near(by, px, py) { cancelAnimationFrame(flying); const { r, far, near } = span(), dx = (px ?? r.left + r.width / 2) - r.left - r.width / 2, dy = (py ?? r.top + r.height / 2) - r.top - r.height / 2, z = Math.min(near, Math.max(far, at.z * by)); at.x += dx / at.z - dx / z; at.y += dy / at.z - dy / z; at.z = z; lay(); }
const visit = (id, z) => { const [x, y] = spot(id), { r } = span(), to = Math.max(at.z, z * rem()); fly(x, y + r.height * .1 / to, to); }, whole = () => fly(...MID, 0);

// Garage: the drone, and a pane of glass beside it about the part under the mouse, the chosen part or the whole drone (glass.js)
// the picker is put away since 1 Jan 2027 (#pager is hidden in page.html), to be used somewhere else. It is a ring of marks that is built once and slides, so the one in the middle is always the chosen drone and the ends meet
const ring = $('#pager'), tip = (d, way) => `<button class="arrow" ${act('step', d)} aria-label="${d < 0 ? 'Previous' : 'Next'} drone"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${way}"/><path class="in" d="${d < 0 ? 'M16 8.6v6.800L10 12z' : 'M8 8.600v6.800L14 12z'}"/></svg></button>`;
ring.innerHTML = `${tip(-1, 'M20 2.500v19L3.500 12z')}${ORDER.map(n => `<button class="spot" ${act('pick', n)}><span class="plate"></span><span class="ticks"></span><span class="dot"></span><img src="${ICONS[n]}" alt="" draggable="false"><b>${DRONES[n].name}</b></button>`).join('')}${tip(1, 'M4 2.500v19L20.500 12z')}<p class="title" aria-hidden="true"></p>`;
function picker() { if (ring.hidden) return; const k = drone(), all = ORDER.length, at = ORDER.indexOf(k), title = ring.querySelector('.title'), rough = n => C.fitness(n).dead ? 'bad' : C.health(n) < 90 ? 'warn' : '';
  ring.querySelectorAll('.spot').forEach((e, i) => { const n = ORDER[i], d = (i - at + all * 1.5) % all - all / 2, far = Math.abs(d), h = rough(n); e.className = `spot ${h} ${far > 2 ? 'off' : d ? '' : 'mid'}`; e.style.setProperty('--x', Math.sign(d) * [0, 5.1, 7.3, 9][Math.min(3, far)] + 'rem'); e.setAttribute('aria-label', DRONES[n].name + (h ? ', damaged' : '')); n === k ? e.setAttribute('aria-current', 'true') : e.removeAttribute('aria-current'); d ? delete e.dataset.start : e.dataset.start = ''; });
  const n = ORDER[at]; if (title.textContent !== DRONES[n].name) { title.textContent = DRONES[n].name; if (!still.matches) title.animate([{ opacity: 0, transform: 'translateY(.35rem)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.8,.3,1)' }); } title.className = 'title ' + rough(n); title.title = rough(n) ? 'Damaged' : ''; }
// the part that is chosen, by its number, or null
const chosen = () => ui.part ?? (ui.at ? place(drone(), ui.at)?.parts[0] ?? null : null), glass = createGlass({ el: $('#spec'), C, ui, stage, put, act, icon, state, weight, metres, chosen });
function garage() { const k = drone(); if (ui.at && !place(k, ui.at)) ui.at = ui.part = null; picker();
  put($('#bay'), view(!ui.at ? '' : `<button class="btn" ${act('focus')} title="${ui.near ? 'Zoom out' : 'Focus'} (Enter)" aria-label="Focus">${ZOOM}</button><button class="btn" ${act('whole')} title="${ui.whole ? 'Outline other parts' : 'Show whole drone'}" aria-label="Show whole drone" aria-pressed="${ui.whole}">${CUBE}</button><i></i>`)); glass.draw(); zoomBy(1); }

// Home is only the loft, with nothing over it
const DRAW = { home() {}, jobs, garage, career };
function draw() { const k = drone(); document.body.dataset.page = ui.page; for (const p of PAGES) $('#' + p).hidden = p !== ui.page; DRAW[ui.page]();
  $$('#tabs [data-page-to]').forEach(b => b.dataset.pageTo === ui.page ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')); const dead = C.fitness(k).dead, go = $('#deploy'); go.setAttribute('aria-label', dead ? `Repair ${DRONES[k].name}, ${C.price(k)} credits` : `Deploy ${DRONES[k].name}`); go.querySelector('img').src = ICONS[k]; go.querySelector('path').setAttribute('d', dead ? 'M14.500 6.500a4 4 0 0 0-5.300 5L4 16.700l3.300 3.300 5.200-5.200a4 4 0 0 0 5-5.300l-2.600 2.600-2.500-.6-.6-2.500z' : 'M5 5.500L19.500 12 5 18.500 7.300 12z'); rows(); if (hung !== ui.page) { hung = ui.page; hangar(false); } $('#sound em').textContent = C.s.sound ? 'On' : 'Off'; $('#sound').classList.toggle('off', !C.s.sound); }
// the drone fills the space between the panels, whatever the window's shape. In the Garage small drones are seen from further back, so they look small
function sit() { const v = $(`#${ui.page} .view`)?.getBoundingClientRect(); if (!v) return; const f = stage.fit, high = f.high / f.size, top = v.top + 6, tall = v.bottom - 60 - top, full = Math.min(v.width * .56, tall * .54 / Math.min(1, Math.max(.62, high * .62))) * .94, size = full * (ui.page === 'garage' ? .62 * Math.min(1, f.size / 2.3) ** .3 : 1); stage.frame((v.left + v.width / 2) / innerWidth, (top + tall / 2) / innerHeight, size * 2.24 / innerHeight, full * 2.24 / innerHeight); zoomBy(1); }
// wheel, pinch, + and -, the two buttons and a controller's triggers all zoom the Garage; a button goes grey at its end
function zoomBy(by) { if (ui.page === 'career' && !ui.away) { near(by); return 0; } if (ui.page !== 'garage' || ui.away || !stage.shown) return 0; const end = stage.zoom(by); for (const [n, e] of [['closer', 1], ['further', -1]]) { const b = $(`#garage [data-do=${n}]`); if (b) end === e ? b.setAttribute('aria-disabled', 'true') : b.removeAttribute('aria-disabled'); } return end; }
// Enter moves the camera to the selected part, and back out again; selecting a part never moves it
const zoomed = v => { ui.near = v; const b = $('#garage [data-do=focus]'); if (b) b.title = (v ? 'Zoom out' : 'Focus') + ' (Enter)'; };
let asked = 0; async function hero(still = false) { const k = drone(), n = ++asked, fresh = !stage.get(k); if (!stage.get(k)) stage.hide(); await stage.load(k); if (n !== asked) return; stage.wear(stage.get(k), C.damage(k), C.s.own[k].fit); stage.paint(k, C.looks(k)); stage.show(k); stage.only(ui.page === 'garage' && ui.at ? (ui.part != null ? [ui.part] : place(k, ui.at).parts) : null, ui.whole); if (!still) { zoomed(false); stage.look(null); } sit(); if (!hero.done) { hero.done = true; stage.settle(); } if (ui.page === 'garage') fresh ? garage() : glass.picture(); }
async function snap(k) { stage.wear(stage.get(k), C.damage(k), C.s.own[k].fit); stage.paint(k, C.looks(k)); snaps[k] = await stage.snap(k, 240, 179); if (ui.page === 'jobs') pics('#' + ui.page, k); }
// draws the picker's icons again from the real models, undamaged, and hands them to icons.mjs
// a picture can be on screen more than once, so each place gets its own copy
function pics(at, only) { $$(`${at} .pic`).forEach(e => { const c = snaps[e.dataset.pic]; if (!c || only && e.dataset.pic !== only) return; const n = document.createElement('canvas'); n.width = c.width; n.height = c.height; n.getContext('2d').drawImage(c, 0, 0); e.replaceChildren(n); }); }

function page(p) { if (p === ui.page) return; ui.page = p; ui.hover = null; if (p === 'garage') stage.arrive(); draw(); hero().then(prime); sound('page'); if (document.documentElement.dataset.device !== 'mouse') $(p === 'garage' ? '#hangar [data-start]' : '#' + p + ' [data-start]')?.focus(); }
function use(k) { if (k === drone()) return; C.set({ drone: k }); ui.at = ui.part = ui.hover = null; draw(); hero().then(prime); sound('press'); }
const DO = { page, test: () => { if (!ui.at) return drive(); DO.none(); setTimeout(drive, 450); }, drone: use, step: n => use(ORDER[(ORDER.indexOf(drone()) + +n + ORDER.length) % ORDER.length]), face: () => hero(), closer: () => { zoomBy(1.25); sound('press'); }, further: () => { zoomBy(.8); sound('press'); }, whole: () => { ui.whole = !ui.whole; sound('press'); draw(); hero(true); }, trade: t => { ui.trade = t; sound('press'); jobs(); $('#jobs .cards').scrollTop = 0; }, job: id => { ui.job = id; sound('press'); jobs(); $('#jobs .brief').scrollTop = 0; },
  node: id => { ui.node = id; sound('press'); career(); if (TREE[id].hub) { const [x, y] = aimed(TREE[id].branch, 2.4), { r } = span(), z = Math.min(r.width / 1050, r.height / 1120); fly(x, y + r.height * .11 / z, z); } else { const d = $('#career .detail').getBoundingClientRect(), q = $(`#career .map [data-arg="${id}"]`).getBoundingClientRect(); if (!$('#career .map').classList.contains('close') || q.bottom > d.top - 10 && q.right > d.left && q.left < d.right) visit(id, 1); } },
  unpick: () => { ui.node = null; career(); }, grow: id => { ui.node = id; if (ui.page === 'career') { sound('press'); career(); } else page('career'); visit(id, 1); }, board: t => { ui.trade = t; page('jobs'); },
  nearer: () => { const { z } = at; fly(at.x, at.y, z * 1.45, 260); sound('press'); }, farther: () => { const { z } = at; fly(at.x, at.y, z / 1.45, 260); sound('press'); }, all: () => { ui.node = null; sound('press'); career(); whole(); },
  bare: () => { bare = !bare; try { localStorage.setItem(BARE, bare ? '1' : '0'); } catch { /* private window */ } const was = ui.node; ui.node = null; if (was && seen(was)) ui.node = was; sound('press'); career(); whole(); },
  buy: id => { const no = C.buy(id); if (no) { sound('no'); return say(no); } const had = new Set($$('#career .map .node.on').map(e => e.dataset.arg)); sound('mend'); draw(); say(`${node(id).name} is yours.`); if (!still.matches) for (const e of $$('#career .map .node.on')) if (!had.has(e.dataset.arg)) e.animate([{ scale: .6 }, { scale: 1.25, offset: .5 }, { scale: 1 }], { duration: 520, delay: e.dataset.arg === id ? 0 : 180, easing: 'cubic-bezier(.2,.8,.3,1)' }); },
  apply: id => { const k = drone(), j = JOBS.find(q => q.id === id); if (ui.applied.delete(id)) say('Application withdrawn.'); else if (!ready(k, j)) { sound('no'); return say(`${DRONES[k].name} can't do this job yet.`); } else { ui.applied.add(id); say(`Applied to ${CLIENTS[j.by].name}.`); } sound('press'); jobs(); },
  place: id => { const g = place(drone(), id); if (!g) return; ui.at = id; ui.part = ui.hover = null; if (ui.page !== 'garage') return page('garage'); draw(); zoomed(false); hero(true); sound('press'); },
  part: n => { const i = +n, same = ui.part === i; if (same) return document.documentElement.dataset.device === 'pad' ? DO.focus() : DO.none(); ui.at = PLACES[drone()].find(g => !g.bare && g.parts.includes(i)).id; ui.part = i; ui.hover = null; const far = !ui.near; zoomed(false); draw(); hero(far); sound('press'); },
  next: d => { const n = stage.get(drone())?.pts.length; if (n) DO.part(((chosen() ?? (+d > 0 ? -1 : n)) + +d + n) % n); },
  none: () => { const far = !ui.near; ui.at = ui.part = ui.hover = null; zoomed(false); draw(); hero(far); sound('press'); },
  focus: () => { if (ui.page !== 'garage' || chosen() == null) return; zoomed(!ui.near); stage.look(ui.near ? chosen() : null); sound('press'); },
  pick: k => k === drone() ? DO.face() : use(k),
  // an upgrade the player owns: on, or off again. arg: the place and the upgrade
  item: v => { const k = drone(), [at, id] = v.split('.'), name = PARTS[id].name; if (C.s.own[k].fit[at] === id) { C.remove(k, at); sound('off'); say(name + ' removed.'); } else { const no = C.fit(k, at, id); if (no) { sound('no'); return say(no); } sound('fit'); say(name + ' fitted.'); } draw(); hero(true).then(() => snap(k)); },
  mend: how => { const k = drone(), names = how === 'all' ? null : [C.damage(k).parts[how].name], no = C.mend(k, names); if (no) { sound('no'); return say(no); } sound('mend'); draw(); hero(true).then(() => snap(k)); say(`${names?.[0] ?? DRONES[k].name} repaired.`); },
  // paint: on the part the glass is about and all of its kind, or on the whole drone
  paint: c => coat({ colour: c }), skin: p => coat({ pattern: +p }),
  // The shop is not built yet. Everything that should open it comes through here, with what the player was looking at: the drone, the part's number or null, and the upgrade or nothing
  shop: id => openShop({ drone: drone(), part: glass.subject(), item: id || null }) };
function coat(look) { const k = drone(); C.coat(k, glass.names(), look); stage.paint(k, C.looks(k)); sound('press'); glass.draw(); clearTimeout(coat.t); coat.t = setTimeout(() => quietly(900).then(() => snap(k)), 400); }
function openShop(from) { openShop.last = from; sound('press'); say('The marketplace is not open yet.'); }
document.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b) DO[b.dataset.do]?.(b.dataset.arg); });
// resting on a colour tries it on the drone; leaving puts the old one back
{ let trying = false; const back = () => { if (trying) { trying = false; stage.paint(drone(), C.looks(drone())); } }; $('#spec').addEventListener('pointerover', e => { const b = e.pointerType === 'mouse' && e.target.closest('[data-do=paint],[data-do=skin]'); if (!b) return back(); trying = true; stage.paint(drone(), glass.tried(b.dataset.do, b.dataset.arg)); }); $('#spec').addEventListener('pointerleave', back); }
addEventListener('keydown', e => { if (e.key !== 'Enter' || e.repeat || ui.away || ui.page !== 'garage' || !$('#panel').hidden) return; const f = document.activeElement; if (!ui.at || f && f.tagName === 'BUTTON' && !f.matches('[data-do=focus],[data-do=next]')) return; e.preventDefault(); DO.focus(); }, true);
// a drag turns the drone. In the Garage a click on the drone selects that part, and one beside it lets go of a selection
let down; $('#hero').addEventListener('pointerdown', e => down = [e.clientX, e.clientY]); $('#hero').addEventListener('pointerup', async e => { const from = down; down = null; if (e.button || !from || Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 5 || ui.page !== 'garage' || ui.away) return; const k = drone(), i = await stage.pick(e.clientX, e.clientY); if (ui.page !== 'garage' || ui.away || k !== drone()) return; if (i >= 0 && ui.part !== i) DO.part(i); else if (i < 0 && ui.at) DO.none(); });
$('#hero').addEventListener('pointercancel', () => down = null);
// the part under the mouse gets the frame and a little light. With nothing chosen, the glass tells about it too, after a short rest, and stays while the mouse is over the glass
let mouse = null, over = -1, asking = false, lastAsk = '', settling = 0; const tellOf = i => { clearTimeout(settling); if (chosen() != null || i === ui.hover) return; settling = setTimeout(() => { if (chosen() != null || ui.page !== 'garage' || ui.away) return; ui.hover = i; glass.draw(); }, i == null ? 320 : 90); };
const hover = i => { if (i === over) return; over = i; stage.hot(i); $('#hero').classList.toggle('on-part', i >= 0); tellOf(i < 0 ? null : i); };
$('#hero').addEventListener('pointermove', e => { mouse = e.pointerType === 'mouse' ? [e.clientX, e.clientY] : null; }); $('#hero').addEventListener('pointerleave', () => { mouse = null; hover(-1); });
$('#spec').addEventListener('pointerenter', () => clearTimeout(settling)); $('#spec').addEventListener('pointerleave', () => { if (over < 0) tellOf(null); });
function feel() { if (ui.page !== 'garage' || !stage.shown || stage.changing || stage.arriving || document.documentElement.dataset.device !== 'mouse') { lastAsk = ''; if (over >= 0) hover(-1); return; } if (!mouse || down || asking) return; const key = [...mouse, stage.shown, ui.at, ui.part, ...Object.values(stage.now).map(v => v.toFixed(3))].join(); if (key === lastAsk) return; lastAsk = key; asking = true; stage.pick(...mouse).then(i => { asking = false; if (mouse && !down) hover(i); }, () => { asking = false; }); }
$('#hero').addEventListener('wheel', e => { if (ui.page !== 'garage') return; e.preventDefault(); zoomBy(Math.exp(-Math.max(-120, Math.min(120, e.deltaY * (e.deltaMode ? 30 : 1))) * (e.ctrlKey ? .01 : .0018))); }, { passive: false });
addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey || !$('#panel').hidden) return; const by = '+='.includes(e.key) ? 1.12 : '-_'.includes(e.key) ? 1 / 1.12 : 0; if (by) zoomBy(by); });
addEventListener('resize', () => { if (!ui.away && stage.shown) sit(); lay(); });
// the career map under the hand: drag to move it, wheel or two fingers to zoom. A press that turned into a drag does not also press what it began on
{ const box = $('#career'), held = new Map(); let moved = false, gap = 0; const lift = e => { held.delete(e.pointerId); gap = 0; if (!held.size) { $('#career .sky')?.classList.remove('held'); setTimeout(() => { if (!held.size) moved = false; }); } };
  box.addEventListener('pointerdown', e => { if (e.button || !e.target.closest('.sky')) return; if (!held.size) moved = false; cancelAnimationFrame(flying); held.set(e.pointerId, [e.clientX, e.clientY]); gap = 0; });
  addEventListener('pointermove', e => { const p = held.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; if (!moved && Math.hypot(dx, dy) < 5) return; if (!moved) { moved = true; $('#career .sky').classList.add('held'); } held.set(e.pointerId, [e.clientX, e.clientY]);
    at.x -= dx / at.z / held.size; at.y -= dy / at.z / held.size; if (held.size === 2) { const [a, b] = [...held.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) return near(g / gap, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2), gap = g; gap = g; } lay(); });
  addEventListener('pointerup', lift); addEventListener('pointercancel', lift);
  box.addEventListener('click', e => { if (!e.target.closest('.sky')) return; if (moved) { moved = false; e.stopPropagation(); } else if (!e.target.closest('button') && ui.node) DO.unpick(); }, true);
  box.addEventListener('wheel', e => { if (!e.target.closest('.sky')) return; e.preventDefault(); near(Math.exp(-Math.max(-120, Math.min(120, e.deltaY * (e.deltaMode ? 30 : 1))) * (e.ctrlKey ? .01 : .0022)), e.clientX, e.clientY); }, { passive: false });
  // a name goes to the right of its place, or to the left when the window ends there
  for (const on of ['pointerover', 'focusin']) box.addEventListener(on, e => { const n = e.target.closest?.('.map .node'); if (!n) return; n.classList.remove('flip'); n.classList.toggle('flip', n.querySelector('b').getBoundingClientRect().right > innerWidth - 10); });
  // keys and a controller: bring the highlighted place into view
  box.addEventListener('focusin', e => { const b = e.target.closest('.map .node'); if (!b || putting || document.documentElement.dataset.device === 'mouse') return; const q = b.getBoundingClientRect(), { r } = span(), pad = 90; if (q.left < r.left + pad || q.right > r.right - pad || q.top < r.top + pad || q.bottom > r.bottom - pad * 2) fly(...spot(b.dataset.arg), at.z, 300); }); }
$$('#tabs [data-page-to]').forEach(b => b.onclick = () => page(b.dataset.pageTo));
// the menu opens beside its button. A press anywhere else closes it and still does what it was for, so then the highlight is left alone
const hang = () => { const p = $('#panel'), b = $('#menu').getBoundingClientRect(), y = Math.max(8, Math.min(b.top, innerHeight - p.offsetHeight - 8)); p.style.left = b.right + b.width * .3 + 'px'; p.style.top = y + 'px'; p.style.setProperty('--from', b.top + b.height / 2 - y + 'px'); };
const menu = (v, back = true) => { if (v === !$('#panel').hidden) return; $('#panel').hidden = !v; $('#menu').setAttribute('aria-expanded', v); hangar(false); sound('press'); if (v) { hang(); $('#panel [data-start]').focus(); } else if (back) $('#menu').focus(); };
$('#menu').onclick = () => menu($('#panel').hidden); addEventListener('resize', () => { if (!$('#panel').hidden) hang(); });
const aside = e => e && !e.closest?.('#panel,#menu'); addEventListener('pointerdown', e => { if (aside(e.target)) menu(false, false); }, true); $('#panel').addEventListener('focusout', e => { if (aside(e.relatedTarget)) menu(false, false); }); $('#sound').onclick = () => { C.set({ sound: !C.s.sound }); draw(); sound('press'); };
let sure = 0; $('#reset').onclick = () => { const b = $('#reset b'), say = 'Start over'; if (Date.now() - sure > 4000) { sure = Date.now(); b.textContent = 'Press again to erase'; setTimeout(() => b.textContent = say, 4000); return; } sure = 0; b.textContent = say; C.reset(); ui.at = ui.part = ui.hover = null; menu(false); draw(); hero(); stage.ready.forEach(snap); };

// Each departure owns a new frame. Detaching it releases its document and
// ensures a late response from an earlier trip cannot pick or save a vehicle.
let trip;
const opening = $('#opening'), bar = $('#opening progress');
const pause = ms => new Promise(r => setTimeout(r, ms));
function progress(v, label) {
  if (v == null) bar.removeAttribute('value'); else bar.value = v;
  $('#percent').textContent = v == null ? '' : Math.floor(v) + '%';
  $('#phase').textContent = label;
}
async function deploy(test = false) {
  if (ui.away) return;
  const k = drone(), dead = C.fitness(k).dead;
  if (dead) { sound('no'); say(`${dead}. Repair it in the garage first.`); return; }
  const frame = document.createElement('iframe'), title = test ? 'Test range' : 'Maia';
  const t = trip = { frame, test, k, power: null };
  sound('go'); ui.away = true; ui.sent = false;
  stage.pause(true); $('#ui').inert = true; $('#range').hidden = opening.hidden = false;
  $('#journey').textContent = title;
  $('#destination').textContent = DRONES[k].name;
  progress(null, 'Opening ' + title);
  frame.title = title;
  frame.onload = () => { t.loaded = true; };
  frame.onerror = () => { t.failed = true; };
  frame.src = test ? '/drone/?course=1' : '/maia/';
  $('#range').prepend(frame);
  $('#home-again').focus();
  let last = -1, changed = performance.now();
  try {
    while (trip === t) {
      const w = frame.contentWindow, api = test ? w.__drone : w.maia;
      if (api?.failed || t.failed || (t.loaded && !api && (!test || !w.document.scripts.length))) throw Error('Load failed');
      if (api?.progress !== undefined && last !== api.progress) {
        last = api.progress; changed = performance.now(); progress(last, api.message || 'Preparing the map');
      }
      // Drop a stalled load, never a long one that is making progress.
      if (document.hidden) changed = performance.now();
      if (performance.now() - changed > 90000) throw Error('Load stalled');
      if (test ? !!api : api?.ready) {
        t.power = api;
        api.pick(k);
        if (test) {
          w.addEventListener('keydown', e => { if (trip === t && e.key === 'Escape') home2(); });
          await pause(120);
          if (trip !== t) return;
          if (api.hurts.kind !== k) api.mend(true);
          const parts = C.damage(k).parts;
          api.hurts.parts.forEach((p,i) => { p.hurt = parts[i].hurt; p.gone = parts[i].gone; });
          api.hurts.version++; api.refit();
        } else api.setDamage(C.damage(k).parts);
        ui.sent = true; opening.hidden = true; frame.focus();
        return;
      }
      await pause(45);
    }
  } catch {
    if (trip === t) { home2(); say(title + ' could not open. Please try again.'); }
  }
}
function home2() {
  const t = trip;
  if (!t) return;
  trip = null;
  const api = t.power;
  try {
    if (api && ui.sent) {
      const k = t.test ? api.hurts.kind : t.k;
      const was = C.damage(k).parts;
      const parts = t.test ? api.hurts.parts : api.readDamage();
      C.came(k, parts.map((p,i) => was[i]?.hurt > .5 && p.hurt < was[i].hurt ? was[i] : p));
      C.set({ drone:k });
    }
  } finally {
    try { if (!t.test) (api || t.frame.contentWindow?.maia)?.dispose?.(); }
    finally {
      t.power = null; t.frame.remove(); ui.away = ui.sent = false;
      $('#range').hidden = opening.hidden = true;
      $('#ui').inert = false; stage.pause(false); ui.at = ui.part = ui.hover = null;
      ui.page = t.test ? 'garage' : 'home'; if (t.test) stage.arrive();
      draw(); hero().then(() => snap(drone())); $('#menu').focus();
    }
  }
}
addEventListener('message', e => {
  if (!trip || trip.test || e.origin !== location.origin || e.source !== trip.frame.contentWindow) return;
  if (e.data?.type === 'maia-home') home2();
  else if (e.data?.type === 'maia-error') { home2(); say('Maia could not open. Please try again.'); }
});

// Press Test drive and the screens step aside: the drone on show is yours to drive, right there. Esc brings them back.
// The driving itself is the game's own (drone/), waiting unseen in a clear frame over the backdrop. The drone comes back with whatever happened to it.
const seat = $('#drive iframe'), pilot = () => seat.contentWindow?.__drone;
let waiting = null, out = null;
const warm = () => waiting ??= new Promise(done => {
  seat.src = '/drone/?space=garage&drone=' + drone();
  const t0 = Date.now(), look = setInterval(() => {
    const R = pilot();
    if (!R?.enter && Date.now() - t0 < 30000) return;
    clearInterval(look);
    if (!R?.enter) { waiting = null; return done(null); }
    const w = seat.contentWindow; let held = false;
    w.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); land(); } });
    // while the mouse is held by the game the browser keeps Esc to itself, so letting go of the mouse is the way back
    w.document.addEventListener('pointerlockchange', () => { const now = !!w.document.pointerLockElement; if (held && !now) land(); held = now; });
    done(R);
  }, 60);
});
// keep the drone on show ready to go, so a click never waits
// Heavy work nobody is waiting for happens only while the player's hands are still, so it is never felt.
let touched = performance.now(); for (const e of ['pointermove', 'pointerdown', 'wheel', 'keydown']) addEventListener(e, () => { touched = performance.now(); }, { capture: true, passive: true });
async function quietly(ms, now = () => false) { while (!now() && (ui.away || document.hidden || performance.now() - touched < ms)) await new Promise(r => setTimeout(r, 120)); }
async function prime() { const n = prime.n = (prime.n || 0) + 1; await quietly(1500); if (n !== prime.n || ui.page !== 'garage') return; const R = await warm(); await quietly(700); if (n === prime.n && R && !ui.away) R.prepare(drone()); }
async function drive() {
  if (ui.away) return;
  const k = drone(), dead = C.fitness(k).dead, turn = out = { k };
  if (dead) { out = null; sound('no'); return say(`${dead}. Repair it in the garage first.`); }
  sound('go'); ui.away = true; $('#ui').inert = true; document.body.classList.add('driving');
  const ready = warm(); seat.contentWindow.__hurry = true; seat.addEventListener('load', () => { seat.contentWindow.__hurry = true; }, { once: true });
  const R = await ready;
  if (out !== turn) return;
  if (!R) { land(); return say('The controls did not load. Click to try again.'); }
  if (stage.shown !== k) await hero(true);
  if (out !== turn) return;
  // the game draws the very picture on the screen, takes its place unseen, and only then starts to move
  stage.pause(true); R.quiet = !C.s.sound; $('#drive').classList.add('on'); seat.focus(); seat.contentWindow.focus();
  R.enter(k, C.damage(k).parts, stage.view(), stage.marks(k), C.s.own[k].fit, C.looks(k)); turn.R = R;
  requestAnimationFrame(() => requestAnimationFrame(() => { if (out !== turn) return; document.body.classList.add('inside'); R.go(); }));
}
function land() {
  const t = out; if (!t) return; out = null;
  if (t.R) { const was = C.damage(t.k).parts; C.came(t.k, t.R.hurts.parts.map((p, i) => was[i].hurt > .5 && p.hurt < was[i].hurt ? was[i] : p)); t.R.leave(); }
  $('#drive').classList.remove('on'); document.body.classList.remove('driving', 'inside'); $('#ui').inert = false; ui.away = false; seat.blur(); window.focus(); stage.pause(false);
  ui.at = ui.part = ui.hover = null; ui.near = false; draw(); hero().then(() => snap(drone()));
}
// Deploy opens the list of drones beside it, and in the Garage the list is always open. Resting on a drone switches to it. Pressing it turns that row into the Deploy button, and pressing again sends it out.
// A drone too broken to go out gets Repair there first
$('#hangar').innerHTML = ORDER.map(n => `<button data-drone="${n}"><u></u><img src="${ICONS[n]}" alt="" draggable="false"><span><b>${DRONES[n].name}</b><em aria-hidden="true"></em></span><i></i><svg viewBox="0 0 24 24" aria-hidden="true"><path class="solid" d="M5 5.500L19.500 12 5 18.500 7.300 12z"/></svg></button>`).join('');
let shutting = 0, resting = 0, hung = null, armed = null, since = 0, going = false; const shown = () => $('#hangar').classList.contains('open'), pinned = () => ui.page === 'garage' && $('#panel').hidden;
function rows() { const k = drone(); if (armed !== k) armed = null; $('#hangar').classList.toggle('choosing', !!armed); $('#deploy').classList.toggle('armed', !!armed);
  $$('#hangar button').forEach((b, i) => { const n = ORDER[i], bad = !!C.fitness(n).dead, warn = !bad && C.health(n) < 90, label = bad ? `Repair, ${C.price(n)} credits` : 'Deploy', on = n === armed; if (n === k) { b.setAttribute('aria-current', 'true'); b.dataset.start = ''; } else { b.removeAttribute('aria-current'); delete b.dataset.start; } b.classList.toggle('bad', bad); b.classList.toggle('warn', warn); b.classList.toggle('armed', on); b.title = on ? '' : bad ? 'Needs repair' : warn ? 'Damaged' : ''; if (on || !b.querySelector('em').textContent) b.querySelector('em').textContent = label; on ? b.setAttribute('aria-label', label + (bad ? '' : ' ' + DRONES[n].name)) : b.removeAttribute('aria-label'); }); }
function disarm() { if (!armed || going) return; armed = null; rows(); }
// in the Garage the list sits in the middle of the edge; elsewhere the current drone is level with the button, as far as the window allows. It unfolds out of the button
function level() { const H = $('#hangar'), d = $('#deploy').getBoundingClientRect(), mid = d.top + d.height / 2, now = H.querySelector('[aria-current]'), high = H.offsetHeight, y = pinned() ? (innerHeight - high) / 2 : mid - now.offsetTop - now.offsetHeight / 2, top = Math.max(8, Math.min(innerHeight - high - 16, y)), from = Math.max(0, Math.min(high - d.height, d.top - top)); H.style.top = top - $('.bar').getBoundingClientRect().top + 'px'; H.style.setProperty('--t', from + 'px'); H.style.setProperty('--b', high - d.height - from + 'px'); $$('#hangar button').forEach(b => b.style.setProperty('--far', Math.abs(b.offsetTop + b.offsetHeight / 2 - from - d.height / 2) / b.offsetHeight)); }
function hangar(v) { const H = $('#hangar'); clearTimeout(shutting); clearTimeout(resting); v = (v || pinned()) && $('#panel').hidden; if (!v) disarm(); if (v && !shown()) { H.style.transition = 'none'; level(); H.offsetWidth; H.style.transition = ''; } else if (v && pinned()) level(); H.classList.toggle('open', v); $('#deploy').classList.toggle('open', v); }
function launch() { if (C.fitness(drone()).dead) { since = performance.now(); return DO.mend('all'); } going = true; menu(false); const b = $('#hangar .armed'); b?.classList.add('gone'); setTimeout(() => { going = false; b?.classList.remove('gone'); disarm(); hangar(false); deploy(); }, still.matches ? 0 : 260); }
// the second press must be a press of its own, so a double click only gets the button ready
function press(k, e) { if (going || ui.away) return; clearTimeout(resting); if (armed === k) { if (performance.now() - since > 350) launch(); return; } use(k); const b = $(`#hangar [data-drone="${k}"]`), r = b.getBoundingClientRect(), inside = e?.detail && b.contains(e.target); b.style.setProperty('--x', (inside ? e.clientX - r.left : 0) + 'px'); b.style.setProperty('--y', (inside ? e.clientY - r.top : r.height / 2) + 'px'); b.querySelector('u').getBoundingClientRect(); armed = k; since = performance.now(); rows(); sound('fit'); }
$('#deploy').onclick = e => { menu(false); hangar(true); press(drone(), e); };
for (const e of [$('#deploy'), $('#hangar')]) { e.addEventListener('pointerenter', q => { if (q.pointerType === 'mouse') hangar(true); }); e.addEventListener('pointerleave', q => { if (q.pointerType !== 'mouse') return; clearTimeout(shutting); shutting = setTimeout(hangar, 220, false); }); e.addEventListener('focusin', () => { if (document.documentElement.dataset.device !== 'mouse') hangar(true); }); e.addEventListener('focusout', q => { if (q.relatedTarget && !q.relatedTarget.closest('#deploy,#hangar')) { disarm(); hangar(false); } }); }
$$('#hangar button').forEach(b => { const k = b.dataset.drone, pick = () => { if (!going) use(k); }; b.addEventListener('pointerenter', q => { if (q.pointerType !== 'mouse') return; clearTimeout(resting); resting = setTimeout(pick, 110); }); b.addEventListener('pointerleave', () => clearTimeout(resting)); b.addEventListener('focus', () => { if (document.documentElement.dataset.device !== 'mouse') pick(); }); b.onclick = e => press(k, e); });
addEventListener('pointerdown', e => { if (!e.target.closest?.('#deploy,#hangar')) { disarm(); hangar(false); } }); addEventListener('resize', () => { if (shown()) level(); });
$('#home-again').onclick = home2;

const back = () => { if (out) return land(); if (ui.away) return home2(); if (!$('#panel').hidden) return menu(false); if (armed) return disarm(); if (shown() && !pinned()) { $('#deploy').focus(); return hangar(false); } if (ui.near) return DO.focus(); if (ui.page === 'garage' && ui.at) return DO.none(); if (ui.page === 'career' && ui.node) return DO.unpick(); if (ui.page !== 'home') page('home'); else menu(true); };
const input = createInput({ page: n => { if (!ui.away && $('#panel').hidden) page(PAGES[(PAGES.indexOf(ui.page) + n + PAGES.length) % PAGES.length]); }, back, turn: (x, y) => { if (ui.page !== 'career' || ui.away) return stage.turn(x, y); cancelAnimationFrame(flying); at.x += x * 420 / at.z; at.y += y * 680 / at.z; lay(); }, zoom: zoomBy, moved: () => sound('move'), device() {} });

// Home's room is live: the biome library's own page (src/room.html), in a frame under another name for this same computer, which gives it a process of its own.
// It is taken away while Maia has the graphics card, and its clock stands still behind the other screens.
const ROOM = location.protocol === 'game:' ? 'game://room' : location.origin.replace(/\/\/(localhost|127\.0\.0\.1)(?=:|$)/, (_, h) => '//' + (h === 'localhost' ? '127.0.0.1' : 'localhost'));
// The live room gets ready under the photograph, which then fades.
let room = null, running = null, glance = 0; const tell = m => $('#room').classList.contains('live') && room?.contentWindow?.postMessage(m, ROOM);
function keepRoom() { const want = ui.page === 'home' && !ui.away; if (trip) { room?.remove(); room = running = null; $('#room').classList.remove('live'); return; } if (!room) { if (!want) return; room = document.createElement('iframe'); room.title = 'Your loft'; room.tabIndex = -1; room.src = ROOM + '/room/'; $('#room').prepend(room); running = true; return; } if (running !== want) tell({ run: running = want }); }
addEventListener('message', e => { if (!room || e.source !== room.contentWindow || e.origin !== ROOM || e.data !== 'room-ready') return; $('#room').classList.add('live'); tell({ run: running }); });
addEventListener('pointermove', e => { if (ui.page !== 'home' || still.matches || glance) return; glance = requestAnimationFrame(() => { glance = 0; tell({ look: [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1] }); }); });
// the frame is round the part under the mouse, or else the chosen one
const crop = createCrop($('#crop'), () => still.matches), frame = dt => { const k = drone(), i = over >= 0 ? over : chosen(), on = ui.page === 'garage' && hero.done && stage.shown === k && !stage.changing && !stage.arriving && i != null; crop(on ? { i, rect: stage.rect(i), ...glass.label(i) } : null, dt); };
let was = 0, start = true; const loop = t => { requestAnimationFrame(loop); keepRoom(); if (out) { const b = !![...navigator.getGamepads()].find(g => g?.connected)?.buttons[9]?.pressed; if (b && !start) land(); start = b; } if (ui.away) return; const dt = Math.min(.05, (t - was) / 1000); input.poll(t, dt); was = t; if (ui.page === 'garage') stage.tick(t); feel(); frame(dt); }; requestAnimationFrame(loop);
draw(); hero().then(async () => { snap(drone()); prime(); for (const k of ORDER) { if (!snaps[k]) { await quietly(1500, () => ui.page === 'jobs' && !ui.away); await stage.load(k); await snap(k); } await stage.get(k).blue.draw(); } window.__ui.loaded = true; });
window.__ui = { C, ui, stage, page, use, DO, hero, draw, loaded: false, drive, land, warm, deploy, home: home2 };
