// node capital/tools/check-profile.mjs — profile fitted rim, slip, cave-approach, and elevated Canal City routes.
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(process.env.CAPITAL_ROOT || resolve(dirname(fileURLToPath(import.meta.url)), '..'));
const mod = p => import(pathToFileURL(resolve(ROOT, p)).href);
const [canal, city, cave, waysMod, mapMod, fastMod] = await Promise.all([
  mod('src/canalcity.js'), mod('src/city.js'), mod('src/cave-roads.js'), mod('src/chunk/ways.js'),
  import(pathToFileURL(resolve(ROOT, 'src/world-map.json')).href, { with: { type: 'json' } }), mod('src/chunk/highway.js')
]);
const { planDeep } = canal, { PLAN } = city, { caveGround, approach } = cave;
const { ways } = waysMod, WORLD = mapMod.default, { FAST } = fastMod;
const H = planDeep(PLAN.canal, PLAN.floor).H;
const HC = ways(approach(WORLD.cave.fly, WORLD.cave.ramp), caveGround);
const limits = { way: Math.max(FAST.way.grade, .06), ramp: .08, road: .08, ring: .03, rail: FAST.rail.grade };
const radiusLimit = { way: 75, ramp: 25, road: 40, ring: 50, rail: 60 };
const gradeJumpLimit = .03, minLaneWidth = 6;
const lines = [];
const addLine = (kind, id, line, api = H) => lines.push({ kind, id, line, api });
addLine('rimHighway', 'rim.east', H.E);
addLine('rimHighway', 'rim.west', H.W);
for (const line of H.lines.filter(l => l.merge)) addLine('rimSlip', line.name, line);
for (let i = 0; i < H.lines.length; i++) {
  const line = H.lines[i];
  if (line === H.E || line === H.W || line.merge) continue;
  addLine('canalElevated', `${line.name}#${i}`, line);
}
for (const line of HC.lines) addLine('caveApproach', line.name, line, HC);

const failures = [], profiles = [], headroom = H.tight || [];
function profile(entry) {
  const { kind, id, line: L, api } = entry, ds = L.s || [];
  const grades = [], radii = [];
  for (let i = 1; i < L.xz.length; i++) {
    const d = ds.length === L.xz.length ? ds[i] - ds[i - 1] : Math.hypot(L.xz[i][0] - L.xz[i - 1][0], L.xz[i][1] - L.xz[i - 1][1]);
    if (d > 1e-5) grades.push({ i, value: (L.y[i] - L.y[i - 1]) / d });
  }
  for (let i = 1; i < L.xz.length - 1; i++) {
    const a = L.xz[i - 1], b = L.xz[i], c = L.xz[i + 1];
    const ab = Math.hypot(b[0] - a[0], b[1] - a[1]), bc = Math.hypot(c[0] - b[0], c[1] - b[1]), ac = Math.hypot(c[0] - a[0], c[1] - a[1]);
    const cross = Math.abs((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]));
    if (cross > 1e-4) radii.push({ i, value: ab * bc * ac / (2 * cross) });
  }
  const maxGrade = grades.reduce((m, q) => Math.max(m, Math.abs(q.value)), 0);
  const gradeJump = grades.slice(1).reduce((m, q, i) => Math.max(m, Math.abs(q.value - grades[i].value)), 0);
  const minRadius = radii.reduce((m, q) => Math.min(m, q.value), Infinity);
  const taper = L.taper instanceof Map ? L.taper : null;
  const widths = L.xz.map((_, i) => 2 * L.half * (taper?.get(i) ?? 1));
  const minWidth = Math.min(...widths), maxWidth = Math.max(...widths);
  const headroomFlags = headroom.filter(q => q[0] === L.name || q[1] === L.name).length;
  const groundGradeLimit = limits[L.kind] ?? .085;
  const rLimit = radiusLimit[L.kind] ?? 25;
  const addFailure = (type, severity, observed, limit, station) => failures.push({ id, class: kind, severity, type, observed, limit, station });
  if (maxGrade > groundGradeLimit) addFailure('grade', maxGrade > groundGradeLimit * 1.25 ? 'critical' : 'high', +(maxGrade * 100).toFixed(2), +(groundGradeLimit * 100).toFixed(2), grades.find(q => Math.abs(q.value) === maxGrade)?.i ?? null);
  if (gradeJump > gradeJumpLimit) addFailure('grade-jump', gradeJump > gradeJumpLimit * 1.5 ? 'critical' : 'high', +(gradeJump * 100).toFixed(2), +(gradeJumpLimit * 100).toFixed(2), grades.slice(1).find((q, i) => Math.abs(q.value - grades[i].value) === gradeJump)?.i ?? null);
  if (Number.isFinite(minRadius) && minRadius < rLimit) addFailure('radius', minRadius < rLimit * .6 ? 'critical' : 'high', +minRadius.toFixed(1), rLimit, radii.find(q => q.value === minRadius)?.i ?? null);
  if (!taper && minWidth < minLaneWidth) addFailure('lane-width', minWidth < 4 ? 'critical' : 'high', +minWidth.toFixed(2), minLaneWidth, null);
  if (headroomFlags) addFailure('headroom-flag', 'high', headroomFlags, 0, null);
  return { id, class: kind, kind: L.kind, samples: L.xz.length, lengthM: +L.len.toFixed(1), gradeMaxPct: +(maxGrade * 100).toFixed(2), gradeRangePct: [+(Math.min(...grades.map(q => q.value)) * 100).toFixed(2), +(Math.max(...grades.map(q => q.value)) * 100).toFixed(2)], gradeJumpPctPts: +(gradeJump * 100).toFixed(2), radiusMinM: Number.isFinite(minRadius) ? +minRadius.toFixed(1) : null, radiusLimitM: rLimit, laneWidthM: [+minWidth.toFixed(2), +maxWidth.toFixed(2)], headroomFlags };
}
for (const entry of lines) profiles.push(profile(entry));

const counts = {};
for (const p of profiles) {
  const g = counts[p.class] ||= { lines: 0, maxGradePct: 0, maxGradeJumpPctPts: 0, minRadiusM: Infinity, minLaneWidthM: Infinity, headroomFlags: 0 };
  g.lines++; g.maxGradePct = Math.max(g.maxGradePct, p.gradeMaxPct); g.maxGradeJumpPctPts = Math.max(g.maxGradeJumpPctPts, p.gradeJumpPctPts);
  if (p.radiusMinM !== null) g.minRadiusM = Math.min(g.minRadiusM, p.radiusMinM);
  g.minLaneWidthM = Math.min(g.minLaneWidthM, p.laneWidthM[0]); g.headroomFlags += p.headroomFlags;
}
for (const g of Object.values(counts)) {
  if (!Number.isFinite(g.minRadiusM)) g.minRadiusM = null;
  g.maxGradePct = +g.maxGradePct.toFixed(2); g.maxGradeJumpPctPts = +g.maxGradeJumpPctPts.toFixed(2);
  if (Number.isFinite(g.minRadiusM)) g.minRadiusM = +g.minRadiusM.toFixed(1);
  g.minLaneWidthM = +g.minLaneWidthM.toFixed(2);
}
const severityRank = { critical: 0, high: 1, medium: 2 };
const severityScore = f => (f.type === 'radius' || f.type === 'lane-width') ? f.limit / Math.max(f.observed, .001) : f.observed / Math.max(f.limit, .001);
failures.sort((a, b) => severityRank[a.severity] - severityRank[b.severity] || severityScore(b) - severityScore(a));
const failureCounts = { bySeverity: {}, byClass: {}, byId: {} };
for (const f of failures) {
  failureCounts.bySeverity[f.severity] = (failureCounts.bySeverity[f.severity] || 0) + 1;
  failureCounts.byClass[f.class] = (failureCounts.byClass[f.class] || 0) + 1;
  const g = failureCounts.byId[f.id] ||= { class: f.class, critical: 0, high: 0, issues: [] };
  g[f.severity]++; g.issues.push(f.type);
}
for (const [kind, entry] of Object.entries(counts)) entry.failures = failureCounts.byClass[kind] || 0;
const topCriticalities = failures.filter(f => f.severity === 'critical').slice(0, 3);
console.log('profile summary ' + JSON.stringify({ root: ROOT, routes: profiles.length, caveApproach: HC.lines.map(l => l.name), headroomScope: { source: 'Canal City H.tight', flags: headroom.length }, failureCount: failures.length, failureCounts, topCriticalities, byClass: counts }));
for (const f of failures.slice(0, 20)) console.log('profile failure ' + JSON.stringify(f));
if (failures.length) process.exitCode = 1;
