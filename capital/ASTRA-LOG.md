# Astra milestone log

## 2026-12-26 · M0 · Review requested

Run A ends here. Next authorised step after approval is M1 in [ASTRA-PLAN](ASTRA-PLAN.md). No generators, game controls, bakes, scenes, vehicle sources or reference images changed. The local main checkout prevents Git metadata writes. Base a966291 → isolated checkpoint 1a73035 (34 paths verified byte-for-byte, existing Capital and ignore rules only) → astra/canal M0. Local incremental bundle in Plan. The existing public-repo ignore for Plan is respected. MASTER-TASKS is updated separately on disk. The bundle requires base a966291 and excludes local art and unrelated work. No upload. Milestone allowances are planning values, not enforced billing limits. Do not assume persistent execution.

**Evidence.** Index has 211 distinct files and 15 primary visual targets. No 098 WebP in the selected range. Camera estimates are framing hypotheses. Five district profiles contain 18 subareas and reference 15 shared sections including the interchange ring. Check-brief passed with local files. Width sums equal the existing 25.2 / 7.8 / 10.8 m fast decks. The ten pilot block IDs were sampled from the current bake. Race lines are design proposals. No render, identity or FPS scores yet.

**Code findings for M1.** skeleton/streets.mjs and canalmap.mjs provide uses and junctions. ramps.mjs and under.mjs own plan curves. cliff.mjs and export3d.mjs supply terrain. Compare the boundary filters in both bakes before smoothing in chunk/net.js and ways.js. Extend canal-plan, canal-roads, junctions, road-reserve and barriers. Check remaining portals with canal-structures and chunk/cliffs. Follow the active canalcity path rather than legacy deep. Respect reach, land and outerworld layer queries. Adapt existing frontage, signs, dense, towers, styles and highway code. No work on drone or atlas.

- Raw local streets 4,913 including 4,442 below 9 m. Canal bake 4,885 including 4,419 below 9 m. The earlier flag loss is partly superseded. Market 203 → 203, blind 614 → 613. Trace the 28 filtered streets and one blind difference. Local ribbons and shared strips already exist. Verify visual and physical continuity.
- 40,388 lotPlan records point back to source. Market, office and shop dispatch already differ in canal-frontage. Bake still fits rectangles. Verify use, ID and exact footprint before replacing any working code.
- Confirmed outer filter excludes 278 link records. Under source has 32 of these, 14 separately held mouth links, 43 road pieces, 55 pillars, 7 wells. The cave object includes roads and omits links. Confirm consumption, ownership and clearance in M1.
- Four historical breaks, 2/27 clean wind trials and vehicle-switch height jump are audit evidence, not fresh measurements. See M1 for controls and fixtures. caveAt adds a ±14 m sinusoidal modulation to nominal roof height.

**Unchanged-build baseline.** Routes and stairs passed (187/187 stair checks). Drone, fleet, rails, flight and environment passed. Routes ran with scratch output to avoid replacing layout files. Drone Canal City 14,400 steps, zero inside, 16 bumps and zero stuck. Fleet reported 4 Rover jumps and 1 Dash jump at Canal City despite an overall pass. Audit against route profile before classifying those events. Rails 12 impacts, 13,034 samples, zero blocked. Environment 106,152 samples at 10 spots, 3,681,490 instances, 4,053 ms assembly in one run. CPU generation time says nothing about sustained frame pacing. New drive/fly lines, transitions and layer persistence are untested, due after implementation. No M1–M6 boxes closed.

**Tool use.** proofs.swift reduced 211 individual review opens to six sheets. Estimated gross saving ~10 minutes at 3 s per open, excluding viewing and authoring. check-brief.mjs checks files, IDs, subarea ranges, section and fast-deck arithmetic in one process. Estimated gross saving ~4 minutes per repeat review at one second per manual check. Estimates are not measured time trials. No model calls in game code.

**Resume.** Approval pending. Start with the east north seam at (3721,2878) and collect a failing baseline against the unchanged build. Do not advance to district edits until the section test works.

## M1a · 26 December, 03:12 PST · infrastructure checkpoint, gate open

The four main crossings improved from 0/72 to 72/72 road hits and 0/32 to 32/32 Rover and Dash traversals in the new harness. Entry speeds range from 5 to 27.78 m/s. Rails passed 12 impacts and 13,034 samples with zero blocked. This covers the through roads. Side ramps are being checked separately. Compare Plan/Astra-review/pairs/proof-1.jpg, before left, current right. The independent critic's first provisional score was 2/5, with a request for load-bearing connections, occupied ribbed towers and material variation. Reworked the lip sections, twins and bearing pads for this capture. Reference-matched angles and blind identification are pending.

Shared sections now cover four main joins and four feeders. The route manifest inventories 278 links and 14 additional mouth links. Routed all 43 mains and 46 cave links. Cave Scout improved from 2/27 with default wind and 25/27 with horizontal wind off to 27/27 both ways. Only three historical starts were published, so the remainder are deterministic regional samples. Fixed a rock at −2695,396, a quay conflict at −2649,2310 and a towing drop of 25.3 m near the well. The extended headless check passed 72 vehicle operations and 18 terrain, map and support cases before the latest approach change. Browser storage and the full set of modes are unverified. The original Mouth slip had only 137 m to drop about 29 m. Its new 510 m approach has a 6.67% peak source grade. Validate the generated profile and floor before signing off.

Gross time estimates per repeated check against manual work, excluding setup: seams 15 min, cave 25 min, clearance 30 min, point query 3 min, review captures 4 min per set, cached builds avoid unrelated export/bakes (unmeasured). Headless views saved zero here. Remaining work includes the full slip and mouth sweep, lot semantics, transfers, race lines and route-wide audits. This is not M1 sign-off.

## M1b · 26 December, 03:32 PST · tested subset, infrastructure gate open

Continued at the owner's request. Moving to the independent ten-block M2 trial under the 80% budget rule. Combined context and delegated checks have exceeded the M1 planning allowance by estimate. No billing meter is exposed. Full regression suite launched, record results in the next checkpoint.

- 72/72 through probes and 32/32 through drives. The added short windows passed 56/56 after correcting the lane path and using steering. Formerly 49/56 when driving straight on a fixed offset across the taper. Both car traffic and the map now use the taper path. These are initial speeds, with 50 m windows on the additional seven paths. No claim of whole-route validation.
- 75 profiles, 58 original flags, then 5, 1 and 0. The generator holds shared endpoints and projects the remaining heights onto grade and grade-change limits. Peak elevated grade 7.97%, rim 6%, cave approach 5.76%. The Mouth descent now spans 590 m. Radius checks are broad screens. Banking, sightlines and detailed lane widths remain open.
- The initial girder section left 5.30 m at 3704.7,3050.5. Haunches at crossings restored the 5.5 m test margin. All five clearance categories passed. Prior 10,758 samples include 7,266 on 43 main cave pieces. Rails passed 12 impacts, 13,034 samples, zero blocked. Recovery now tests actual state replacement and support ID on all 12 cases.
- All 4,913 street IDs retained, including 28 perimeter inventory records. 40,388 baked parcels, 38,913 with draws after pier reservations. 4,539 fit losses still need treatment. Source use geometry differs across three fixture seeds. Lookup now follows the packed draw offset and the cave minimap uses its own road layer.
- Compare Plan/Astra-review/span-pairs/proof-1.jpg, left earlier, right later. Critic's provisional west-lip scores in massing, section, materials, lighting, clutter order are 3/3/2/2/2. R004, R018, R019 remain unmatched. Understructure, sparse surface detail and lighting remain weak. The gallery camera is occluded.
- Still outstanding for M1 are complete route IDs and ownership outcomes at the rim, physical lifts, well, water gate and dry bypass, all six race routes and replays, ramps beyond sampled windows, full structure and pedestrian surveys, unsolved freight and local terminations, camera matches, identity and performance. Keep these open at M5/M6. Gross savings per rerun estimated at 25 minutes for profiles, 15 for parcels, 25 for the extra drive windows.

## M2 · 26 December 03:45 PST · ten-block pilot, rollout held

- M1b regressions completed. Routes, stairs, drone (85 flights), fleet (35/35), rails and flight exited clean. Fleet still reports 22 jumps and 30 inside counts. The environment suite expected map version 2. Updated its assertions to require version 3 including rings and perimeter records. Rerun passed at 106,152 road samples over ten spots. Cave 27/27 each wind state and 90 additional checks passed.
- The 95 lots produce 89 polygon buildings and six yards. A reused bench layout 24 m away triggered the yard test. Courtyard fittings now depend on capacity. All 1,088 tier vertices passed containment, zero local duplicate compositions or yard fixtures. These figures cover tiers, not every projecting fitting. New transfer slots, two high links at (1619,3539) and (1644,3552), varied roof plant, recessed loggias and front bays. Five clearance categories passed. Private circulation and linked doors remain unproven.
- Plan/Astra-review/m2-trial-plan-sections.html provides source IDs, frontages and sections. Estimated gross saving 45–60 minutes per sheet. First pilot forms-trial/proof-1.jpg reviewed at 2/2/2/2/1. See galleries-refs/proof-1.jpg for the second pass against R086, R003, R010. Cameras approximate, especially the station view. Narrow lanes lack tenancy detail and warm light. No broad rollout while this is open. No identity or performance pass claimed.
- Combined context, checks and delegated review have reached the planning threshold. Proceed to M3 on the same pilot. Repeated work is camera comparison, frontage fitting, obstructed route checks and measuring frame time. Reuse review, proofs, parcels and clearance. Full regression rerun in progress.
- Second critique in massing / section / material / light / clutter order. R086 2/2/2/2/1. R003 and R010 3/3/2/2/2. Need a real concourse approach, distinct day and rental sections, and occupied rooms. No broad acceptance.

## M3 · Core street pilot · 03:59 PST · open
- 89 frontages in the ten-block trial. Restricted new detail to 21 nearby tiles, 98 batches, 12,217 fittings. Recessed windows, roll shutters, trade counters, AC cabinets, service boxes, balconies, rental doors and tactile strips. Four splayed frontage violations reduced to zero. Two rental links at levels 4 and 3 give 2 m clear width and 12.44 / 9.19 m headroom across 186 floor hits and 8/8 walk/run traversals.
- Reserved the clear road surface against yard clutter. Eight solid probe hits on streets 138 and 3284 reduced to zero. All 8,065 samples across 21 dam streets clean. At 2398,4499 the wall hides a lit through route. See Plan/Astra-review/stalls-dam/proof-1.jpg. Still needs portal legibility and driving tests.
- See stalls-trade/proof-1.jpg. Third critique remains R086 2/2/2/2/1, R003 3/3/2/2/3, R010 3/3/2/3/3, provisional only. Flat emissive bands, similar bays and sparse occupation still read as render. No station void match, district rollout or acceptance. Pending deliveries, protected crossing network, wear and drainage.
- stalls/flight-core.json, WebGPU at 960×540, 180 frames per run. Lane and office p95 16.7/16.8 ms and p99 17.6/17.8 vs 17.3/16.9 and 17.8/17.8 on control. Miss on office. No 1080p claim. Estimated gross time saved per run, road checks ~5 min, fixed flight ~5 min, gallery and apron checks ~15 min, regress snapshot ~4 min of supervision. M2 checks reported green across a changing tree. M3 isolated suite running.
- At the M3 context threshold. Next repeated work is hall plan and clearance checks, paired views and review. Reuse cameras, review, proofs, road and parcel checks.

## M4 · Sunken Pool · 04:10 PST · open
- Immutable M3 suite fc981ba06f1b, nine checks green. Tolerated exceptions remain. Quarter Edge drone stuck once, Prowl inside 7 Quarter and 5 Station samples, Rover 18 Quarter. No below-ground fleet readings.
- Replaced the named mass at (406,3858) with a split exchange and public passages, curved trade approach and planted roof court. The two banks rise around the water level to preserve the underlying floor. Independent seeds retain the old landmark's draw allocation. Lowered nearby buildings at three civic sites and extended frontage generation to the pool perimeter. Across both pilots, 181 forms and 1,801 tier vertices passed containment and local repetition tests.
- check-hall (estimated 10 min saved per pass) found 18 stair seam errors. Continuous landing and overlapping unequal risers resolve all 3,381 centre and lateral probes on three paths. Corrected a test's second-coordinate interpolation. Both old and new pass 127 entrance samples across four streets. Discarded the previous 151-sample result. No human traversal claim.
- Three visual iterations. Compare Plan/Astra-review/cistern-pairs/proof-1.jpg and proof-7.jpg, plus cistern-water/proof-1.jpg. First two critiques 3/3/2/2/2. R086/R003/R010 unmatched. Protecting the principal street works, but plaza occupation, warm light and larger urban ensemble still weak. No controlled behavioural evidence, no general visual pass. Other landmark approaches, including the unconfirmed sealed mall, remain open.
- Nine-check run started on second hall version. Final stair canopy rechecked with check-hall. Moving on at the M4 context threshold. M5 repeats roof measurements, street checks, well and pillar sections and proof sheets. Extend check-cave and reuse review and proofs.

## M5 · 2026-12-26 · Underworld checkpoint, acceptance pending

- M4 follow-up. All nine regression commands returned zero on the second hall build. Final canopy review 3/3/2/3/2, still below threshold.
- Initial roof sweep found 2,176 errors on 150 lots. Footprint and court screening retained 21,774 lots of 22,179. On the checked sample 7,242,611 roof probes gave 51.57 m minimum measured gap under rock. This excludes the open lip, wells and separate non-lot structures. 55 column roles (28 housing, 19 utility, eight lift) and 21 collectors at seven wells. Added main road traffic, galleries and signs. Anchor loads and operable lift transfers remain unproven.
- Fifth ferry initially obstructed at −2806.81,2853.81. Reserve the channel in the arch cut, keep moorings off the fairway, separate Basin Street and Mouth Road on eased decks (sampled peaks 5.19% and 5.23%), fit three stepped pedestrian bridges. Five piers plus three bridges, both ways, 3,324 path stations passed. Water from (−2470,1900,−315.47) to (−2826,3120,−319.37) in x,z,y, 8,466 headroom probes passed. 10,758 road clearance samples pass. Channel continuity beyond the export and boat simulation untested. Estimated savings per comparison 15 min roof survey, 10 min gate and ferry, 6 min approach replays.
- Additional dam and ramp replays 23/24. West Gallery near (−3964.7,2470.9) Rover stalls with throttle, bump 0.09 at 5 m/s entry, across three diagnostics. No steering adjustment justified. Retain as failed. Nearby context in Plan/Astra-review/spans/section/gallery.jpg. Full nine-command snapshot running on a16ff03548.
- Critic comparison on quay-refs/proof-1.jpg. Mouth 2/1/2/1/2, harbour 2/2/2/2/2, alternate channel 3/3/2/2/2, Mile 2/2/2/3/2. Render obvious. Mouth too open, sign and block repetition, water too reflective. See quay-pairs/proof-1.jpg, proof-7.jpg and quay-wharf/proof-1.jpg. No visual pass.
- Estimated context threshold reached. M6 will reuse the camera runner and proofs for grouped identity, comparison and timing. Repeat sweep after scoped atmosphere corrections. No inference of acceptance from saved versions.

## M6 · 26 December 2026 · 04:48 PST · measured checkpoint, benchmark open

- Reused the flight and proof runners. Extended review.mjs with six district traces and counted indexed calls in the renderer. Estimated operator savings per run from batch capture 20 min, camera screening 5 min, matching and shuffling 15 min, profiling 10 min. No account spend meter. Estimated M6 context including review and testing crossed the plan's 80% threshold. Finishing the current comparison and handoff. This is a budget checkpoint, not acceptance or the 24-hour limit.
- West Gallery at −3964.7,2470.9. The obstructing rail was visible in the fixed view. Changed the generator to leave an opening on a same-height connecting road. Approaches 23/24 → 24/24 including Mouth Road and dam road 58. Basin Street and Mouth Road bridge checks 16/16, four main seams 72/72 road samples and 32/32 drives. Seven extended paths 56/56. Each drive group is a separate set of local test windows. The long route remains unproven. Rail impacts 12, 13,034 samples, 0 blocked. Trial parcel check returned 0 failures, but rejected gallery options include narrow or unsupported paths.
- East floor haze thinned at 4095,3695. Warmer cave entrance, broken reflections on the water and varied repair bays. See Plan/Astra-review/final-pairs/proof-1.jpg and proof-7.jpg. The east camera now uses zero focus distance, so verified/atmos/fog.jpg is a standalone view. First four revised target positions include R008 and R020 which were obscured before. The final eye probe covers 20 unique positions for 21 shots, 0 hits. An unobstructed eye alone does not establish composition.
- Independent critique of verified-matches/proof-{1,7,13,19,25}.jpg. Reference left, render right. First attempts in soft-matches. Scores in order of massing, section, material, lighting and clutter. Averages are diagnostic. No view reached 4 across every axis. The camera framing and subjects differ too much for formal matched acceptance.

| District | Scores by reference | Mean | Blind |
|---|---|---:|---:|
| Core | R086 22221 · R003 33223 · R010 33233 | 2.40 | 9/12 |
| Residential | R060 23322 · R011 22221 · R013 21121 | 1.87 | 9/12 |
| Industrial | R078 22221 · R008 22221 · R084 22221 | 1.80 | 9/12 |
| Edges | R019 22221 · R004 21121 · R018 22221 | 1.67 | 6/12 |
| Underworld | R020 22222 · R021 33222 · R024 22232 | 2.20 | 12/12 |

- Render immediately identifiable from flat repetitive glazing, quiet ground floors and uniform light. Missing station void, garden stair, articulated lift bay, unequal gorge spans and dark cave entry. R011 still dominated by bridge underside. Blind test by a second agent on pre-culling build a030532cfd. Run node tools/compare.mjs identity blind CEUEUIIUIUUCCERUCUCRURCRCIICCRECURCUEEUCUIRRREUUEIEERRIERUEI. Expected exit 1. 45/60, 9 short of 54. Dusk is a review-only warm low sun. Sheets in identity-blind.
- Native 1080p WebGPU, 180 measured frames per path. Plan/Astra-review/{benchmark-signoff,rangetest-signoff}/flight-districts.json. Changed frustum tests, cached distance and shortened secondary detail ranges in the canyon. Original indexed call counter unavailable. New traces show 4,116–5,143 peak calls. No claim of sustained performance, HLOD completeness, full stall or pop-in coverage.

| Path | First fps | Revised fps | p95 ms | p99 ms | GPU p95 ms |
|---|---:|---:|---:|---:|---:|
| station | 47.2 | 48.3 | 25.1 | 25.3 | 13.9 |
| apartments | 50.7 | 51 | 25.1 | 25.4 | 12.49 |
| depot | 46.9 | 49.1 | 25.1 | 25.3 | 13.69 |
| rim | 53.1 | 53.7 | 25.1 | 25.2 | 13.5 |
| neon | 43.7 | 45.4 | 25.2 | 25.6 | 15.52 |
| gate | 51.7 | 54.3 | 25.1 | 26.2 | 12.95 |

- Full immutable source suite bd7ac6d5a83c on Node 26.10.0. Routes, stairs, drone, fleet, flight, rails, environment, cave and extended seams all returned 0. Environment 106,152 road samples. Tolerated anomalies remain. Drone quarter edge 20 bumps and 1 stuck. Prowl quarter 7 inside, station 5 inside and 1 jump. Rover quarter 18 inside and 2 jumps. Logs preserved in Plan/Astra-review/m6-suite. No mission quarter edits.
- Handoff in Plan/Astra-review/review.html includes 15 revised and 15 earlier reference pairs, blind sheets, fixed before and after views, frame measurements and snapshot diff. Scope limits include unverified local links, radius and banking, support and material conflicts, parcel loss, pedestrian and freight routes, all six complete race lines, four seamless layer transfers, save/reload and retrieval, full imagery coverage and asset rollout. Prioritize the station snag and four transfers before expansion. Keep pilot rollout held. Source history on astra/canal in the local bundle based on a966291. The main checkout retains its original branch.
- Review follow-up. The dashboard identifies 9da35a3 as the M6 source checkpoint. The suite ran against the corresponding game code in snapshot bd7ac6d5a83c before log updates. Headless save and load 12/12 and towing 12/12 are samples only. Full interactive state and all-mode, all-weather traversal, every district spot check, identical-neighbour and support sweeps, sustained CPU/GPU and memory residency remain unverified. Editorial follow-up changes this log, the local report and a whitespace-only offline tool line. No further engine changes.

## M6 recovery · 26 December 2026 · 04:54 PST · fleet evidence correction

The station run at 372,6484 is outside Canal City. Correcting the earlier prioritisation. The existing summary ignored jumps when all other counters were zero. Rechecked the original logs, including the local run at 1500,3800. The nine exit codes remain zero. The new strict replay of saved logs exits 1. All five warnings below are present on a second seeded run. The test measures total movement against speed at the end of a frame. This alone cannot diagnose a broken road.

| Mode | Run/frame | Start x,z | Travel / vertical m | Interpretation |
|---|---|---|---|---|
| Prowl | 5/815 | 1541.43,3716.69 | 0.799 / +0.798 | Jump held, floor −319.53 unchanged, near lot 19262. Verify landing correction. |
| Strike | 0/426 | 1897.25,3555.88 | 1.402 / −0.183 | Speed 85.23 → 50.34 m/s. Verify impact. |
| Rover | 1/89 | 1548.81,3730.31 | 1.010 / −0.024 | Support −284.21 → −319.53. Verify upper edge. |
| Rover | 3/147 | 1586.43,3800.01 | 1.032 / +0.009 | Support −275.95 → −319.53. Verify upper edge. |
| Dash | 3/16 | 1509.18,3845.46 | 0.636 / −0.010 | Jump and slide held. Support −306.70 → −311.67. |

Reused regress.mjs and check-fleet.mjs. Saved roughly five minutes per repeated log audit. Three parser checks passed on untouched, clean and incomplete fixtures. Evidence in Plan/Astra-review/m6-diagnostics.json and m6-movement.log. No runtime changes, no additional visual claims. Current milestone allowances reached their estimated threshold. Additional implementation budget requested. No new allowance assumed.

## M6 recovery · 26 December 2026 · 04:56 PST · surface verification

No change to runtime. Matched the offline query seed to buildSquare() in main.js and extended the existing trace to probe support. Compared the same five events after the instrumentation change. All prior fields matched exactly. 45/45 support samples finite. All original fleet checks returned success. The stricter motion warnings remain open. Raw data in Plan/Astra-review/m6-support.log. Nine samples per event are spatial probes, not recorded poses. No new image was taken while the strict gate was open.

- Rover 1/89 crosses the roof boundary of lot 19262, block 1722. The cap ends at −284.21, with no nearby road at this level. Reported support falls 35.32 m. Vehicle moves down 0.024 m.
- Rover 3/147 leaves a 0.23 m wide parapet at −275.95 on lot 19296, block 1726. The roof is −276.43. Road 1864 is 17.58 m from the start and at −319.67. Vehicle moves up 0.009 m.
- Dash 3/16 leaves an 8.3 × 5.6 m canopy at −306.70 above the Canal line, generated by the station rule in canalcity.js. The next support is the rail deck at −311.67.
- Prowl and Strike have level support across all nine probes at −319.53 and −319.55 respectively. These five events do not demonstrate a road or highway gap. The response to contact and the two sideways corrections still warrant validation. No warnings suppressed or terrain patched. No expanded implementation budget confirmed.
