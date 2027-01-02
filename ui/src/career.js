// What the player owns, and the rules for changing it. No screens in here. Saved after every change; a broken or old save falls back to the start.
import { DRONES, PARTS, STOCK, START, BARS, LICENCES, ORDER, TREE } from './data.js'; import { PAINTS, SKINS, PRICES } from './specs.js';
import { PARTS as RIG, createDamage, fitness, VITAL } from '../../drone/src/damage.js';
const KEY = 'automata.career.1', copy = v => JSON.parse(JSON.stringify(v)), num = (v, a, b) => Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : a;
const PLURAL = { leg: 'Legs', rotor: 'Rotors', wing: 'Wings', wheel: 'Wheels', fin: 'Fins', plate: 'Armour' }, HAUL = new Set(['prowl', 'crawl', 'scout']);
// the places on a drone, made from its real parts: legs together, wheels with casters, and a mount on those with a back to carry things
export const PLACES = Object.fromEntries(ORDER.map(k => { const L = new Map(); RIG[k].parts.forEach(([name, type], i) => { const t = type === 'caster' ? 'wheel' : type; if (!L.has(t)) L.set(t, { id: t, takes: ['arm', 'suck', 'lid', 'mount'].includes(t) ? 'tool' : t === 'engine' && RIG[k].parts.some(q => q[1] === 'battery') ? 'drive' : t === 'core' && RIG[k].parts.some(q => q[1] === 'plate') ? '' : t, /* a bare frame takes nothing */ parts: [], first: name }); L.get(t).parts.push(i); });
  const out = [...L.values()].map(g => ({ ...g, name: g.parts.length > 1 ? (g.id === 'engine' ? 'Engines' : PLURAL[g.id]) : g.first })); if (HAUL.has(k) && !L.has('mount')) out.push({ id: 'mount', takes: 'tool', parts: L.get('core').parts, name: 'Mount', bare: true }); return [k, out]; }));
// does this upgrade go in that place
export const suits = (id, g) => !!g?.takes && (PARTS[id]?.on === g.takes || PARTS[id]?.also === g.takes);
// what places and parts were called before the drones were made of modules, so an old save keeps them
const WAS = { battery: ['engine', 'cell'], drive: ['engine', 'motor'], plate: ['core'] }, HURT = { prowl: { 'Drive unit': 'Motor', 'Back armour': 'Body' }, scout: { Frame: 'Body' }, palm: { Frame: 'Body' }, crawl: { Battery: 'Power pack', Frame: 'Body' }, taxi: { Motor: 'Tail' } };
export const place = (k, id) => PLACES[k].find(g => g.id === id);
// these parts and every other of the same kind on that drone
const kin = (k, names) => { const on = new Set(RIG[k].parts.filter(([n]) => names.includes(n)).map(p => p[1])); return RIG[k].parts.filter(p => on.has(p[1])).map(p => p[0]); };
const fresh = () => ({ v: 1, credits: START.credits, drone: START.drone, job: 0, sound: true, got: [...START.got], own: Object.fromEntries(ORDER.map(k => [k, { hurt: {}, fit: {}, paint: {}, ...copy(START.own[k] ?? {}) }])) });
function clean(s) { const b = fresh(); if (!s || s.v !== 1) return b; const used = {}; b.credits = Math.round(num(s.credits, 0, 1e9)); if (DRONES[s.drone]) b.drone = s.drone; b.job = num(s.job, 0, 2) | 0; b.sound = s.sound !== false; if (Array.isArray(s.got)) b.got = [...new Set([...START.got, ...s.got.filter(id => TREE[id]?.cost)])];
  for (const k of ORDER) { const o = s.own?.[k]; b.own[k] = { hurt: {}, fit: {}, paint: {} }; for (const [n] of RIG[k].parts) { const c = o?.paint?.[n]; if (Array.isArray(c) && Object.hasOwn(PAINTS, c[0]) && SKINS[c[1]] && (c[0] !== 'factory' || c[1])) b.own[k].paint[n] = [c[0], c[1]]; const h = num(o?.hurt?.[n] ?? o?.hurt?.[HURT[k]?.[n]] ?? 0, 0, 1); if (h > 0) b.own[k].hurt[n] = h; } const P = b.own[k].paint; for (const n of Object.keys(P)) for (const q of kin(k, [n])) P[q] = [...P[n]]; /* an old save may have them different */ } // then the parts, never more than there are
  for (const k of ORDER) for (const g of PLACES[k]) { const F = s.own?.[k]?.fit, [at, only] = WAS[g.id] || [], old = F?.[at], id = F?.[g.id] ?? (!only || old === only ? old : undefined); if (s.own?.[k] && suits(id, g) && (used[id] ?? 0) < STOCK[id]) { used[id] = (used[id] ?? 0) + 1; b.own[k].fit[g.id] = id; } } return b; }
export function createCareer(store) { let s; try { s = clean(JSON.parse(store.getItem(KEY))); } catch { s = fresh(); } const save = () => { try { store.setItem(KEY, JSON.stringify(s)); } catch { /* private window: play on without saving */ } };
  const kg = (k, fit = s.own[k].fit) => DRONES[k].kg * (1 + Object.values(fit).reduce((a, id) => a + PARTS[id].kg, 0)), swap = (k, at, id) => { const f = { ...s.own[k].fit }; if (id) f[at] = id; else delete f[at]; return f; };
  const A = { get s() { return s; }, save, kg, swap,
    // the six bars. Over its limit it is slower and clumsier, as the rulebook says
    bars(k, fit = s.own[k].fit) { const v = [...DRONES[k].bars], over = Math.min(1, DRONES[k].limit / kg(k, fit)); for (const id of Object.values(fit)) for (const [n, e] of Object.entries(PARTS[id].fx)) v[BARS.indexOf(n)] += e; v[0] *= over ** 2; v[1] *= over ** 2; return v.map(e => Math.round(num(e, 2, 100))); },
    damage(k) { const D = createDamage(k); for (const p of D.parts) { p.hurt = s.own[k].hurt[p.name] ?? 0; p.gone = p.hurt >= 1 && !VITAL.has(p.type); } return D; },
    fitness: k => fitness(A.damage(k)),
    health(k) { const D = A.damage(k), w = p => p.type === 'core' ? 2 : 1; return Math.round(100 * (1 - D.parts.reduce((a, p) => a + p.hurt * w(p), 0) / D.parts.reduce((a, p) => a + w(p), 0))); },
    worst(k) { return A.damage(k).parts.reduce((a, p) => p.hurt > (a?.hurt ?? .02) ? p : a, null); },
    licensed: k => A.licences().includes(DRONES[k].lic), licences: () => [...LICENCES, ...s.got.map(id => TREE[id].licence).filter(Boolean)],
    // the career map: bought things are open once they are yours, and work opens by itself once everything it needs is
    open(id) { const n = TREE[id]; return id === 'you' || !!n.hub || s.got.includes(id) || !!n.level && !A.missing(id); },
    // the first thing it still needs, or nothing
    missing(id) { const n = TREE[id]; return [n.from, n.and].find(q => q && !A.open(q)) ?? ''; },
    // why it cannot be bought yet, or nothing
    bar(id) { const q = A.missing(id), m = TREE[q]; return q ? `Needs ${m.name ?? (DRONES[m.drone] ?? PARTS[m.part]).name} first.` : TREE[id].cost > s.credits ? `You have ${s.credits} credits.` : ''; },
    buy(id) { if (!TREE[id]?.cost || A.open(id)) return ''; const no = A.bar(id); if (no) return no; s.credits -= TREE[id].cost; s.got.push(id); save(); return ''; },
    where: id => ORDER.filter(k => Object.values(s.own[k].fit).includes(id)), left: id => STOCK[id] - A.where(id).length,
    // why a part cannot go there, or nothing
    refuse(k, at, id) { const g = place(k, at); if (!suits(id, g)) return 'It does not fit here.'; if (s.own[k].fit[at] === id) return ''; if (A.left(id) < 1) return `In use on ${A.where(id).map(q => DRONES[q].name).join(' and ')}. Remove it there first.`; if (kg(k, swap(k, at, id)) > DRONES[k].limit * 1.1 && PARTS[id].kg > (PARTS[s.own[k].fit[at]]?.kg ?? 0)) return 'Too heavy. Remove something first.'; return ''; },
    fit(k, at, id) { const no = A.refuse(k, at, id); if (no) return no; s.own[k].fit = swap(k, at, id); save(); return ''; }, remove(k, at) { s.own[k].fit = swap(k, at); save(); },
    // matching parts, like four wheels, are painted as one set. paint: each part has a colour and a pattern by its name; nothing there means as the maker painted it. looks: the same for the model, one for each part
    look: (k, n) => s.own[k].paint[n] ?? ['factory', 0], looks: k => RIG[k].parts.map(([n]) => { const [c, p] = A.look(k, n); return [PAINTS[c][1], p]; }),
    coat(k, names, { colour, pattern }) { for (const n of kin(k, names)) { const [c, p] = A.look(k, n), now = [colour ?? c, pattern ?? p]; if (now[0] === 'factory' && !now[1]) delete s.own[k].paint[n]; else s.own[k].paint[n] = now; } save(); },
    // an upgrade is the player's if it was bought, or came with a drone at the start
    mine: id => Object.values(START.own).some(o => Object.values(o.fit).includes(id)) || s.got.some(q => TREE[q].part === id), cost: id => Object.values(TREE).find(n => n.part === id)?.cost ?? PRICES[id],
    // names: which parts to mend, all of them if left out. A part costs up to 40 credits, more on a big machine
    price(k, names) { const big = Math.max(.5, Math.min(3, (DRONES[k].kg / 60) ** .25)); return Object.entries(s.own[k].hurt).filter(([n]) => !names || names.includes(n)).reduce((a, [, h]) => a + Math.max(1, Math.round(h * 40 * big)), 0); },
    mend(k, names) { const cost = A.price(k, names); if (!cost) return ''; if (cost > s.credits) return `That costs ${cost} credits. You have ${s.credits}.`; s.credits -= cost; for (const n of names ?? Object.keys(s.own[k].hurt)) delete s.own[k].hurt[n]; save(); return ''; },
    came(k, parts) { s.own[k].hurt = {}; for (const p of parts) if (p.hurt > .02) s.own[k].hurt[p.name] = Math.min(1, p.gone ? 1 : Math.round(p.hurt * 100) / 100); save(); },
    can: (k, job) => job.born.includes(k) || !!job.does && Object.values(s.own[k].fit).some(id => PARTS[id].does === job.does),
    set(o) { Object.assign(s, o); save(); }, reset() { const { sound } = s; s = fresh(); s.sound = sound; save(); } }; return A; }
