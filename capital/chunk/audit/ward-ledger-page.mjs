// T-082. Render only reconciled counts. Increase print density via
// small tables and leave the full family/status split in the JSON.
const ids=['schoolair','lnKitchen-day'],n=v=>v.toLocaleString('en-US');
const amount=a=>n(a.calls)+' / '+n(a.triangles);
const signed=v=>(v<0?'−':v>0?'+':'')+n(Math.abs(v));
const delta=a=>signed(a.calls)+' / '+signed(a.triangles);
const ms=t=>t==null?'n/a':t.toFixed(3)+' ms';
const range=a=>a?a[0].toFixed(3)+'–'+ms(a[1]):'not timed';
export function sheet(q){
 const {index,context:c}=q,u=c.views.schoolair;
 const x=q.views.schoolair.last,z=q.views['lnKitchen-day'].last;
 const row=(label,get)=>'| '+label+' | '+ids.map(id=>get(q.views[id],c.views[id])).join(' | ')+' |';
 const per=q.shares.map(t=>n(100*t)).join('–')+'%';
 const budgetGap=v=>({calls:v.passes.eye.calls-1500,triangles:v.passes.eye.triangles-3000000});
 const cols='| Calls / triangles | School flight | 8A kitchen |\n|---|---:|---:|';
 return [
   '# City 8 · School flight and Linen Court kitchen',
   '',
   '**T-082 · Investigate planting at school and hidden geometry in the kitchen.** The [B26 recordings](../chunk/shots/city/reviewLedger26/) show B25 at 1080p before the first vehicle launch. Both sampled main views fall below the Section 9B thresholds. Shadow work pushes the combined counter higher. Only the main view belongs in the threshold comparison.',
   '',
   cols,
   row('120-frame HUD median',v=>amount(v.timing.median)),
   row('HUD median minus legacy targets',(_,p)=>delta(p.overLimit)),
   row('Last eye',v=>amount(v.last.passes.eye)),
   row('Main view minus 1,500 calls and 3M triangles',v=>delta(budgetGap(v.last))),
   row('Last near shadow',v=>amount(v.last.passes.nearShadow)),
   row('Last HUD',v=>amount(v.last.hud)),
   row('Peak HUD including far shadow',v=>amount(v.peak.hud)),
   row('GPU p95 / smoothed eye pass',v=>ms(v.timing.gpuP95Ms)+' / '+ms(v.timing.solidsMs)),
   row('All 12 vehicles used · estimate',(_,p)=>amount(p.allOwnerEquivalent)),
   row('[B25 full-fleet control](../chunk/shots/city/timeUnion25/)',(_,p)=>amount(p.b25Control)),
   row('[T-080 full-fleet control](../chunk/shots/city/timeWard26/)',(_,p)=>p.t080?amount(p.t080):'No kitchen capture'),
   '',
   '**Reconciliation.** All '+n(index.matched)+' indexed draws in the last and peak frames close with zero difference. [Pass and family totals](ward-ledger.json) exclude separate screen calls from the HUD. The headless [120-frame timing run](../chunk/shots/city/reviewLedger26/time/) is independent of those snapshots.',
   '',
   '**Fleet.** The saving declines as vehicles launch. Restoring all '+n(index.alreadyExcludedPerPass.calls)+' owner rows in eye and near shadow adds '+amount(c.restore)+' to the median. This models a normal frame with all 12 used. The measured B25 controls agree in calls and differ by '+n(Math.abs(u.controlMinusEquivalent.triangles))+' and '+n(Math.abs(c.views['lnKitchen-day'].controlMinusEquivalent.triangles))+' triangles. A far refresh adds another owner pass.',
   '',
   '**Since then.** [T-080](ward-join.md) finished the school street and 8A, adding '+n(c.rowsAfter-c.rowsBefore)+' net placement rows. School changed by '+delta(u.change)+' against B25 at full fleet. Use B25 for the kitchen. The heavier [T-080 lobby](../chunk/shots/city/timeWard26/lnLobby-day.timing.json) drew '+amount(c.lobby)+' and has a different camera.',
   '',
   '## Two options for review',
   '',
   cols,
   row('A · Same foliage, fewer eye draws',v=>amount(v.last.candidate.planting)),
   row('B · Shorter static eye ranges',v=>amount(v.last.candidate.staticEye)),
   row('B · Illustrative GPU saving',v=>range(v.last.budget.potential.staticEye.scenarioMs)),
   row('Combined HUD minus legacy targets after both',v=>delta(v.last.budget.bothMinusLimit)),
   '',
   '**A.** Planting accounts for '+n(x.groups.eye.Planting.total.calls)+' and '+n(z.groups.eye.Planting.total.calls)+' eye draws. Packing the same visible instances once per exact mesh would leave '+Object.keys(x.leaves).length+' and '+Object.keys(z.leaves).length+'. This needs shared submission and shader support to preserve original IDs, wind and detail levels. Indirection or copying could cost more than it saves. Triangle counts stay fixed. The effect on CPU and GPU time needs measurement.',
   '',
   '**B.** Exclude whole off-camera or covered ranges ('+amount(x.candidate.wholeEye)+' and '+amount(z.candidate.wholeEye)+') plus contiguous ends of mixed ranges ('+n(x.candidate.endTrim.triangles)+' and '+n(z.candidate.endTrim.triangles)+' triangles). This excludes A and keeps shadows. A shared range change risks revealing gaps during motion. Check depth and camera sweeps first.',
   '',
   '**Timing assumption.** B multiplies saved eye triangle share by '+per+' of the smoothed solids time. Hardware depth rejection and CPU costs could erase all benefit. No speedup has been measured. These fixed views only bound the potential geometry savings. The previous combined targets are shown for comparison. GPU span, CPU draw and frame P95 for visible play remain unverified.',
   '',
   'From capital, run `node chunk/audit/ward-ledger-count.mjs chunk/shots/city/reviewLedger26` and repeat with `--verify`. Change the two sensitivity fractions with `--shares=0.25,0.5`. No game change.',
   ''
 ].join('\n');
}
