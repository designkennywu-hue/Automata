# B74 · Maia · Round 2 · Passed with notes · [Claude’s review](../Plan/collab/reviews/2026-12-31-2151-maia.md)

[Matched sheet](chunk/shots/maia/B74/round2.jpg) · [Full pairs](chunk/shots/maia/B74/round2.html) · [Farm fields](chunk/shots/maia/B74/round2/cropRoad.jpg) · [Metrics](chunk/shots/maia/B74/metrics.md) · [Two runs](chunk/shots/maia/B74/timing2/results.md) · [First verdict](../Plan/collab/reviews/2026-12-31-2016-maia.md)

**T-170.** Three edge trials, then 86,373 crowns and 32,530 scrub clumps across the region. The new farm view is cropRoad. Keep farm for the woodland road. Zero street and walk hits, 52 clear sweeps and 20/20 targets visible. The canopy is still broad in the distance.

**T-178.** Side-street paint crossed the wider road at 3,206 of 3,400 mixed-width junctions. Zero remain beyond 1 mm. The planted face on street 1 was caught. No open seams. The [surface check](chunk/shots/maia/B74/paint-surface.json) records both sub-millimetre corner differences. All non-asphalt triangles match.

**Cost.** 6,259,848 → 9,172,684 triangles. One visible Chrome timing sitting this round, no extra window on resume. Gate, Square, High heath and cropRoad twice on AC. Worst P95 14.3 ms frame, 4.1 ms CPU draw, 9.31 ms measured GPU. High heath missed CPU by 0.1 ms and stalled up to 78.3 ms. GPU samples covered 848/1,440 frames. Keep these issues for T-171 after Kenny’s ground decision. Deploy unchanged and untested this round.

**Checks on resume.** A fresh session checked the prior build against all 12 picture pairs and both timing hashes. The new independent surface comparison found two corners rounded by one float32 step, both at unchanged heights. The hidden helper passed car and Scout with the Maia-only mesh pool. No new helper agents.

**Claude’s checks.** Roadside woods, scrub and junctions scored 4/5. The [canopy in low flight](chunk/shots/maia/B74/reviewer2/lineFar.jpg) scored 3/5. All 12 vehicles passed, Palm after a solo audio retry. For T-171, measure the cost of distant crowns and the cause of the stalls separately. Keep the current crown density until then.

**Next · B78.** Start T-180 in a fresh chat. Read the [ground trial](../Plan/collab/M-03-MAIA-GROUND.md) and use plan-79 on its own page. Preserve the B74 page, map and Deploy. Stop for Kenny after review. T-171 to T-174 remain on hold.

## First round · B74 · T-177 passed and T-169 passed with notes

[Aerial](chunk/shots/maia/B74/aerial.jpg) · [Station](chunk/shots/maia/B74/station.jpg) · [Exchange](chunk/shots/maia/B74/exchangeLane.jpg) · [Gate](chunk/shots/maia/B74/east.jpg) · [Pairs](chunk/shots/maia/B74/comparison.html) · [Results](chunk/shots/maia/B74/metrics-first.md)

[56 motorway joins](chunk/shots/maia/B74/joins.md) · [52 sweeps](chunk/shots/maia/B74/sweep.json) · [Ramp 42](chunk/shots/maia/B74/folds-after/fold42.jpg) · [Fork](chunk/shots/maia/B74/folds-after/patchTop.jpg)

**T-177** · Ramp 42's join radius rose from 3.24 to 23.63 m. No folded triangles or failed sweeps remain. The planted 30 cm step on ramp 27 was caught. The narrowest gap at the four paired joins is 0.3216 m after rebuilding their dividers. At ramp 48 the unchanged 5.931 m corner leaves 5.311 m to the underside. The narrowest join radius is 16.60 m. The [161 faces above 8%](chunk/shots/maia/B74/steep.json) include cut tips, crossfalls and inside bends. The sampled running grade stays below 6.5%.

**Helpers** · Explorer74, qa74, qa74final and perf74 inherited the lead model and effort. Explorer traced the 396 groups, rendering and collision. QA caught the original folds and then three divider strikes. Perf identified the single pending GPU readback. Fork74 on GPT-6.2 Sol counted 40 drive pairs at 36 junctions. Luna74 on GPT-6 Luna high checked the seven drives, crossings and flagged the steep tips.

**T-169 and T-170** · All 41,961 blocks solid in 396 groups. The only walk cut openings lead to Lantern and the bank lobby. The station stays put. Fort stair, gallery and both rover landings tested. The lift waits for T-173. All four gates clear their walks. No woodland hits on paths or streets after reserving 150 extra walk faces. All 20 aimed views reach their target. Keep 67 deep backs blind. Check 372 tall footings and the exposed 14.55 m stair support at the space pass.

**[Timing](chunk/shots/maia/B74/timing/results.md)** · Perf74 completed the only visible Chrome sitting on AC. All photos and drives through the hidden helper. Deploy unchanged. Worst full-build P95 at 1080p was 10.3 ms frame, 1.4 ms CPU draw and 5.83 ms GPU. Nine isolated long frames. Main view exceeds 3 million triangles at Gate, Square and Heath. High heath roads cost 5.11 ms GPU, with 1.38 ms saved by removing ground and rim. The old 10.55 ms did not recur. No switch retained.

# MAIA · B73 · Passed with notes · [Claude’s review](../Plan/collab/reviews/2026-12-31-1924-maia.md)

[Aerial](chunk/shots/maia/B73/aerial.jpg) · [Avenue](chunk/shots/maia/B73/avenue.jpg) · [Bridge](chunk/shots/maia/B73/bridge.jpg) · [Court](chunk/shots/maia/B73/court.jpg)


[Seven before and after pairs, two outer lanes, results](chunk/shots/maia/B73/round3.md) · [Ground](chunk/shots/maia/B73/edges-final.json) · [All street strips](chunk/shots/maia/B73/lanes-after.json) · [Clearances](chunk/shots/maia/B73/overhead-after.json) · [Plan fits](../maia/plan-faults.md)

**Only the two fixes from round 2 and their consequences.** Ground stays under free spans. Deck sides meet the cut without duplicate faces. 96 ramp ends and 6 rail ends checked. Zero unclosed edges over 5 mm with no deck or bridge exemptions. The packed scan caught the 30 cm fault under ramp 27. All 100,000 height samples, 260 crossing controls and 52 sweeps passed.

The streets keep their own heights. Ramp 5 bends away. Ramp 42 thins between stations 75 and 200. Full-width lane minima 5.39007 m and 5.06918 m, walk 4.19044 m and 3.30866 m. Peak measured ramp grade 6.4954%. The whole-map checks detected a planted 30 cm outer-lane bump and a low ramp 42. Five car runs finished without lost contact or impacts.

Costs and limits · Less green, parking and walk width beside 5. Only 8.66 mm extra under 42 over the walk. Its last independent pier is 198 m from the motorway end including the shared section. Resolve the structure at detail. Round 3 has 59,232 fewer triangles than round 2. Its speed is unverified. No visible Chrome in rounds 2 or 3. All drives and pictures went through the hidden helper. No shared engine or vehicle changes this round.

Helper · qa73, inherited lead model and effort, read-only. Confirmed the four ground views, avenue and final clearance and grade evidence. Flagged the long support interval for the detail stage.

Earlier round records follow. Their timing and counts belong to those builds.

[Five picture pairs and measurements](chunk/shots/maia/B73/round2.md) · [Packed edge scan](chunk/shots/maia/B73/edges-final.json) · [Heights](chunk/shots/maia/B73/heights-final.json) · [Zoom A](chunk/shots/maia/B73/slits-after/zoomA.jpg) · [Zoom B](chunk/shots/maia/B73/slits-after/zoomB.jpg) · [Court](chunk/shots/maia/B73/slits-after/courtA.jpg)

**Round 2 covers only the ground slits in T-167 and T-168.** T-176 already passed. Both sides now use the same edge vertices. Fourteen short sections at cuts needed the retaining face extended. Out of 6,958,824 half edges, zero openings above 5 mm, worst paired difference 2.993 mm. Lifting one point in soil_5247 by 30 cm tripped the same scan twice. No holes in 100,000 final height samples, all 260 crossing records clear and all 52 running sweeps clear. No other shared changes or visible Chrome in round 2.

What got worse — 92,413 more triangles, 1,727,592 more compressed bytes. Timing remains the first round’s only. The High heath cost check belongs to T-169.

Helpers · qa73, inherited lead model and effort, independent read-only check. Confirmed all five pairs. Caught the 9 m shoreline exemption, now limited to actual bridge soffits.

[Measurements](chunk/shots/maia/B73/metrics.md) · [All 56 joins, ten street sections and drives](chunk/shots/maia/B73/roads.md) · [Car under ramp 45](chunk/shots/maia/B73/stack/under45.jpg) · [Crossing](chunk/shots/maia/B73/stack/join.jpg) · [Two full lanes](chunk/shots/maia/B73/stack/arm1.jpg)

**T-167, T-168 and T-176.** The whole ground and roads open in Deploy. All 260 crossing measurements meet the minima with zero tolerance for a shortfall. The least gap on the four motorway arms is 337 mm. The worst difference at a join is 0.47 mm. Ramp 36 now clears the field. [Walk survey](chunk/shots/maia/B73/walks.json) lists all 743 places below 2 m in 32,312 frontage checks. The local peak grade of 54.15% is a foot stair approach, 5.96% on the driving parts.

Two full-size 1080p runs on each of three views. Worst P95 frame 9.5 ms, CPU draw 1.2 ms, GPU 10.55 ms. Just 1.45 ms GPU room. Timestamps cover 65.4% of frames. One 34.3 ms gap. The aerial used 458 shadow draws, avoiding 1,263 separate material draws in those passes. No timing comparison with B77. One visible Chrome tab, once for timing and the final Home → Deploy → Esc → Home check, then closed. The normal page finished loading without a backup. Pictures and drives used the hidden helper.

[Whole region](chunk/shots/maia/B73/views/region.jpg) · [Road and rail lengths](chunk/shots/maia/B73/lengths.json) · [Crossings](chunk/shots/maia/B73/clearances.json) · [Walks](chunk/shots/maia/B73/walks.json) · [Vehicle tests](chunk/shots/maia/B73/drive/)

All 3,094 streets, the tram, the three rail lines, four carriageways and 48 ramps are in. No buildings in this batch. The 11 foot crossings have their lower galleries back. A ramp stopped at the outside of a pavement and a rail bank hung below its bridge. I carried the ramp through to the junction and ended the retaining wall before the opening. The car went from the station to Old Town and over the pass, then around the motorways, 56.15 km. Its lowest speed after the first 10 m was 4.93 m/s. No hits or loss of grip on that run. The tyres now sample the running deck on a grade, with optional hooks in capital/src/ground.js and drone/src/suspension.js.

[Initial stack conflict](../maia/plan-faults.md) · [Measured arms](chunk/shots/maia/B73/arms.json) · [Swept lanes](chunk/shots/maia/B73/sweep.json) · [Planted faults](chunk/shots/maia/B73/faults.json). The motorway axes stay fixed. Where the two ramps share the median, the running lanes ease 29.7 cm onto the outer shoulder. No strikes in any of the 52 swept routes. The full-width edge samples all had support. Restoring motor 0's shoulder struck 45, putting 48 back on its old line struck two motorways, and removing the lane shift on 1 left 449 edge probes off the deck. None of these test edits reached the page.

[Ground check](chunk/shots/maia/B73/land-check.json) · [High heath](chunk/shots/maia/B73/edges/heath.jpg) · [15 lookouts](chunk/shots/maia/B73/edges/) · [Terrain](chunk/shots/maia/B73/terrain.json)

Bare ground matched within 12.2 cm at 96,414 samples, water within 6.2 cm at 1,859. The 1,727 samples within 33 m of the banks include up to 1.56 m of grading where land meets water. No holes in 100,000 samples. The scan caught a 7 m lift inside tile 5247 and I restored the vertex. Twenty-four vertex heights changed up to 4.1 cm to keep all 11 channels falling at their junctions. No downstream rises in the metre samples. Central and Old Town ridge peaks reach 2.77° and 6.46°, within 0.13° of the stretched B63 peaks. Outside the survey a plain apron continues the slopes. Moving High heath’s eye 1 cm over an 11.55 km sightline changed the paired JPEGs by 0.54 of 255 per channel on average, at most 17. This tests two positions only.

[Request before](chunk/shots/maia/B73/network/before.txt) · [Five served](chunk/shots/maia/B73/network/after.txt). Chrome cancelled a fetch before it reached the server. Network reported net::ERR_ABORTED, canceled true, no blockedReason. No evidence of a permission denial. Starting fetch after document load cleared it. The deeper browser cause remains unknown. The helper now serves the same HTML as Deploy with no embedded copy. [Checked ground](chunk/shots/maia/B73/checked/) loaded directly. From capital/ use `node chunk/look.mjs maia chunk/shots/maia/B73/reviewer size=640x360 bridge`.

Helpers · explorer73, inherited lead model and effort, read-only engine and vehicle search. Found the need to index every 400 m bin touched by a terrain tile.
Helpers · qa73, inherited lead model and effort, independent read-only QA. Flagged 11 missing gallery records and 13 outlooks with exposed edges. Found double scaling of section cameras and the 298.9 mm gap on arm 1.
Helpers · luna73, gpt-6-luna high, independent request checks. Confirmed five served responses and absence of a permission error.
Helpers · perf73, inherited lead model and effort, isolated measurement setup. Counted near and far shadow draws. Found the 34.3 ms gap and incomplete GPU timestamps.

# Garrison Wall · parked by Kenny after the 19:39 checkpoint · B49 unsubmitted

B48 and T-123 approved for the front only. Seed 8, T-124 incomplete. [Verified archive](old/stage-sources/B49-parked-92f7fc61.zip) · [stages and hashes](chunk/shots/wall/B49/parked.json) · [counts](chunk/shots/wall/B49/cost.json). 10,637 files verified, including later scripts, interrupted picture requests, private pages, inputs and checks. Archive paths starting tmp/astra-b49 belong under /tmp. Remaining paths mirror the project. Preserve the separate 19:39 archive too. No B49 review or live edits.

On return, use the recorded page hashes. Rerun only the two missing final captures from Plan/collab/pictures/wall49-lantern392475000.problem and wall49-ground154021000.problem from capital/ (kept-lantern and ground timed out). Earlier captures may be stale. Verify counters, overlaps, traffic, ramps, roof repetition and retained B41 views before review. Current full-front upper estimates are 3,872 day and 4,033 night, above 1,500. Recheck after captures. Wait for a new instruction to resume.

---
Older handoffs, B49 and earlier: [BIOME-LOG-ARCHIVE.md](BIOME-LOG-ARCHIVE.md). Search by batch, never read it whole. Keep only the current and previous batch here, plus the parked note.
