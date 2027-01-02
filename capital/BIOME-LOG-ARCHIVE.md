# MAIA · B77 · T-175 passed with notes · [Claude’s review](../Plan/collab/reviews/2026-12-31-1700-maia.md)

[Aerial](chunk/shots/maia/B77/aerial.jpg) · [Collector](chunk/shots/maia/B77/collector.jpg) · [Local](chunk/shots/maia/B77/local.jpg) · [Bridge](chunk/shots/maia/B77/bridge.jpg)

What got worse after expansion — fire coverage fell from 88.1% to 85.2%, supermarket coverage from 98.3% to 97.7%, and the car trip rose from 866 to 948 s. The Weir house and Nursery views moved 4 and 10 m. T-168 keeps walks ahead of green and parking, and makes lanes visible.

[Avenue](chunk/shots/maia/B77/avenue.png) · [Collector](chunk/shots/maia/B77/collector.png) · [Local](chunk/shots/maia/B77/local.png) · [Lane](chunk/shots/maia/B77/lane.png) · [Aerial](chunk/shots/maia/B77/after/aerial.jpg) · [Plan, tests and method](chunk/shots/maia/B77/trial.md)

[Regional wall medians](chunk/shots/maia/B77/regional-widths.json) **49.74 / 41.10 / 26.65 / 14.60 m** from 41,961 buildings’ base-wall triangles. [Live trial](chunk/shots/maia/B77/counts.json) **46.69 / 37.34 / 24.24 / 13.73 m** from the packed 6,305 buildings. Six, four, two and shared. Parking, green strips and walks taper against walls. [New plan](../maia/plan-77.json.gz) expands the source by 1.15. B67 stays intact. 898 occupied blocks moved rigidly. To clear re-entrant corners and protect lane frontages the other 1,599 used separate rigid rows. All 10,946 party walls stayed joined. Footprints and heights unchanged. Every door reaches its own street, 144 by a bent path. QA found schoolyard conflicts, now fixed and rechecked at all 31 schools. [Distances, trip times, grades, views and groups](chunk/shots/maia/B77/survey.json).

All four planted mesh faults caught and restored, including a building moved over street 697. No missing or wrong points on 584 road axes, deck, underside and rail. [All twelve vehicles passed](chunk/shots/maia/B77/vehicles.txt). Final hidden look and play both used the diagnostic copy. The visible timing page loaded both binaries directly. T-176 waits for B73.

[Speed](chunk/shots/maia/B77/speed/summary-1798764867448.json) · [Samples](chunk/shots/maia/B77/speed/visible-1798764867448.json) · [Rebuilt far shapes](chunk/shots/maia/B77/speed/stress-data.json). Worst repeat across static 1080p trial and mixed fort and aerial P95s was 10.7 ms frame, 2.0 CPU draw and 8.454 GPU. **Room for detail 2.0 ms CPU and 3.546 ms GPU.** No repeat of the 11.14 ms fort P95. One trial aerial sample reached 11.27 ms GPU. A separate 35.4 ms submission gap remains unexplained. GPU samples returned on 2,370 of 2,880 measured frames. No concurrent team work. Other machine load unknown.

One visible Chrome tab in one sitting, solely for timing, then closed. No Home or Deploy changes. Pictures, checks and all vehicles went through the hidden helper. I alone edited the Maia build, board and log. No shared engine or menu changes in B77. Read-only explorer77, independent qa77 and timing helper perf77 inherited my model and effort. sol77 ran gpt-6.2-sol at medium on trip and walk coverage methods. luna77 ran gpt-6-luna at high on the ten landmark connections. No district builders.

For Claude to reproduce from the root

```sh
node capital/chunk/look.mjs maia /tmp/maia77-view size=1600x900 station exchange bridge aerial avenue,622.429,317.127,702.131,0,-105.144,-4,68 collector,923.944,319.114,1212.396,0,-96.449,-4,68 local,566.547,316.296,-617.982,0,-44.715,-4,68 lane,681.511,318.102,-787.342,0,-134.715,-4,68
node capital/chunk/play.mjs maia /tmp/maia77-fleet maia
```

# MAIA · B72 · T-165 and T-166 passed with notes · [Claude’s second review](../Plan/collab/reviews/2026-12-31-1633-maia.md)

[Whole trial](chunk/shots/maia/B72/aerial.jpg) · [Bridge](chunk/shots/maia/B72/bridge.jpg) · [Shed](chunk/shots/maia/B72/shed.jpg) · [Exchange foot](chunk/shots/maia/B72/exchange.jpg) · [Skyline](chunk/shots/maia/B72/skyline.jpg)

Claude verified 5/5 pictures and 5/5 fleets including all 60 runs. All used the diagnostic copy. The hidden browser never requested the binary from the server. T-176 will check why during B73. Plan for just 0.86 ms GPU margin until the high fort result is explained. Before the new Chrome rule, visible sessions covered pictures, fleet, Deploy and timing. The precise historical opening count was not recorded.

[Trial and results](chunk/shots/maia/B72/trial.md) · [Aerial](chunk/shots/maia/B72/views/aerial.jpg) · [Bridge](chunk/shots/maia/B72/views/bridge.jpg) · [Station](chunk/shots/maia/B72/views/station.jpg) · [Exchange](chunk/shots/maia/B72/views/exchange.jpg) · [Skyline](chunk/shots/maia/B72/views/skyline.jpg) · [First review](../Plan/collab/reviews/2026-12-31-1615-maia.md) · [Plan questions](../maia/plan-faults.md)

**T-165 round two.** The trial remains 1.50 × 2.20 km to fit station and fort. [6,302 buildings and actual triangle checks](chunk/shots/maia/B72/counts.json). The scan caught a raised building 36308, deleted asphalt on street 848 and a 3.00014 m height fault on street 1293. All restored. Clean on 584 axes, span, underside and rail. [Wall probes](chunk/shots/maia/B72/views/checks.json) · [Visible fleet](chunk/shots/maia/B72/play/checks.json) · [City and B67](chunk/shots/maia/B72/speed/corrections.json).

All 41,961 buildings as far shapes in 396 groups cost 9.2 ms at the fort, 9.3 at High heath. 6,302 trial plus 35,659 far cost 9.4 and 9.3. These are visible, static 1080p P95s with trial terrain only. Mixed headroom 7.3 frame / 2.8 CPU / 5.77 GPU ms. Eight further fort trial runs gave 9.3–15.3 frame and 3.21–6.29 GPU, versus up to 11.14 GPU in round one. Uneven sampling and long intervals recorded. No concurrent team tasks, outside load unknown. Moving transitions and full-map terrain still to test.

**T-166 passed with notes.** [Twelve trips](chunk/shots/maia/B72/menu/trips.json) · [Real crash](chunk/shots/maia/B72/menu/crash.jpg) · [Home](chunk/shots/maia/B72/menu/after.jpg) · [Parts](chunk/shots/maia/B72/menu/parts.jpg) · [Saved damage](chunk/shots/maia/B72/menu/impact.json) · [Interface](../maia/DEPLOY.md). Six damaged parts after the Vector GT crash and reload. All eight thumbnails rendered. Old garage.jpg lost the canvases during capture. Both localhost:8800 and 127.0.0.1:8800 now serve the exact Maia page. The latest Garage decision removed the Test range button. /drone/?course=1 still serves the course. node ui/test.mjs passed again.

I made the compiler, page and all shared changes. explorer72 (read-only code search), qa72 (independent read-only geometry and picture review) and perf72 (isolated measurement) inherited the lead’s model and reasoning effort. sol72 used gpt-6.2-sol at medium for adapter checks. luna72 used gpt-6-luna at high for the twelve vehicle and damage checks. No district builders.

Commands supplied for verification
```sh
node capital/chunk/look.mjs maia /tmp/maia72-r2-view1 size=1280x720 bridge station
node capital/chunk/look.mjs maia /tmp/maia72-r2-view2 size=1280x720 bridge station
node capital/chunk/look.mjs maia /tmp/maia72-r2-view3 size=1280x720 bridge station
node capital/chunk/look.mjs maia /tmp/maia72-r2-view4 size=1280x720 bridge station
node capital/chunk/look.mjs maia /tmp/maia72-r2-view5 size=1280x720 bridge station
node capital/chunk/play.mjs maia /tmp/maia72-r2-fleet1 maia
node capital/chunk/play.mjs maia /tmp/maia72-r2-fleet2 maia
node capital/chunk/play.mjs maia /tmp/maia72-r2-fleet3 maia
node capital/chunk/play.mjs maia /tmp/maia72-r2-fleet4 maia
node capital/chunk/play.mjs maia /tmp/maia72-r2-fleet5 maia
```

# MAIA · B67 · T-140 and T-162 passed with notes · 2D plan approved by Kenny as it is, 31 December · 3D approved · next: T-165 (B72)

[Look 1](../Plan/collab/MAIA-LOOK-1.md) · [Claude’s review](../Plan/collab/reviews/2026-12-31-1358-maia.md) · [Region](chunk/shots/maia/B67/region.png) · [Atlas](chunk/shots/maia/B67/sheet.jpg) · [Checks](chunk/shots/maia/B67/metrics.md) · [Plan](../maia/plan-67.json.gz). B63 through B67 all passed with notes. The 12 km B71 base remains approved. Kenny approved the complete 2D plan as it is.

Two cautions for Look 1 from Claude’s review. The fire gap extends beyond northern homes and farms. [District counts](chunk/shots/maia/B67/response.csv) put about 20,700 of 37,100 people outside the dense city over 1.5 km from a station, including most of College and all of Brewery and East stop. Kenny accepts this and wants no stations added (T-164 dropped). The skyline omits the mountains and draws buildings to one baseline, making low districts look thicker. The 17 planted faults were caught in targeted tests. They did not all exercise the full scans. The five view costs are estimates. The separate report check still fails on archived T-009. Kenny said yes to 3D in simple blocks. Next batch: B72, T-165 and T-166, see Plan/collab/M-02-MAIA-BLOCKS.md.

# MAIA · B66 · T-138 and T-139 · ready for review

[Atlas](chunk/shots/maia/B66/sheet.jpg) · [Measurements and limits](chunk/shots/maia/B66/metrics.md) · [Plan](../maia/plan-66.json.gz) · [Sources](research/maia/references.md). Second round after Claude closed T-161. Please open schools, districts, banks, reach, pavement, climb, pass and profiles. All 31 school sites and the loss of 684 homes are in schools.csv. Retail now has 1,935 roofs. The last school choice puts 97.4% of city residents within 1.5 km of fire service. Three mixed-use tests and two movement faults were caught. The older school and station counts are superseded. Eleven views, four rests. The arcade now reaches level 4 on its own title. Read revision.json, paths.json and player.json. No 3D. B67 awaits a pass.

# MAIA · B65 · T-160 and T-137 · ready for review

[Atlas](chunk/shots/maia/B65/sheet.jpg) · [Measurements and limits](chunk/shots/maia/B65/metrics.md) · [Plan](../maia/plan-65.json.gz) · [Sources](research/maia/references.md). Round two · [Rows](chunk/shots/maia/B65/corners.png) · [Rates](chunk/shots/maia/B65/joined.csv) · [Scales market](chunk/shots/maia/B65/ground-1.png) · [Gate orchard](chunk/shots/maia/B65/ground-2.png) · [Transitions](chunk/shots/maia/B65/site-1.png) · [Tests](chunk/shots/maia/B65/planted.json). Nine retained transitions, eleven entered kinds, three planted faults caught. Review T-160 then T-137. B66 awaits a pass.

# MAIA · B64 · T-158 and T-159 · ready for review

[Atlas](chunk/shots/maia/B64/sheet.jpg) · [Measurements and limits](chunk/shots/maia/B64/metrics.md) · [Plan](../maia/plan-64.json.gz) · [Sources](research/maia/references.md). Round two. [Before and after](chunk/shots/maia/B64/returned.png) · [District area changes](chunk/shots/maia/B64/districts.csv) · [Ten steps](chunk/shots/maia/B64/steps.json) · [Tests](chunk/shots/maia/B64/audit.json). All 43,268 original plots have one owner. 42,496 remain active. 34 drive-throughs and 11 foot and bot passages. Current boundaries in jurisdictions. Use crossings64 and levels-64b for local street grades. T-135 steps 4–5 and T-157 retained. Review the district and railway changes only. No game changes.

# MAIA · B63 · T-133 and T-155 and T-154 and T-156 · ready for review

[Atlas](chunk/shots/maia/B63/sheet.jpg) · [Measurements and limits](chunk/shots/maia/B63/metrics.md) · [Plan](../maia/plan-63.json.gz) · [Sources](research/maia/references.md). Third survey. [Old and new](chunk/shots/maia/B63/changes.png) · [Orchard saddle](chunk/shots/maia/B63/spine.png) · [Bare horizons](chunk/shots/maia/B63/horizons.png) · [Recount](chunk/shots/maia/B63/recount.txt). East crown 752 m. South watch 35 m lower than first for the glade. Two rail crests left, both purposeful, at the cost of 0.52 km of additional raised line. No return of steep rings or tunnels. All crossings and walks remeasured. B64 waits for verdict.

# MAIA · B71 · T-150 · done by Claude · approved by Kenny, 31 December · next: T-133

[Region](chunk/shots/maia/B71/region.png) · [Before and after](chunk/shots/maia/B71/fixes.png) · [Streets only](chunk/shots/maia/B71/streets-only.png). Fewer L-shaped dead ends, villages grown along their roads. The current map is maia/streets-71.json.gz; B70 is kept as it was.

# MAIA · B70 · T-146, T-147, T-148, T-149 · passed with notes · stopped for Kenny

[Kenny’s five maps](../Plan/collab/MAIA-LOOK-0C.md) · [Claude’s verdict](../Plan/collab/reviews/2026-12-31-1011-maia.md). The five linked pictures open. Part 2 waits for Kenny’s decision on the streets and the proposed 12 × 12 km region.

[Second drawing and exceptions](chunk/shots/maia/B70/changes.md) · [Review sheet](chunk/shots/maia/B70/sheet.jpg) · [First review](../Plan/collab/reviews/2026-12-31-0948-maia.md). Part 1 only.

- **T-147** [Copper Row beside Itabashi](chunk/shots/maia/B70/copper.png) came first. [Eight edges before and after](chunk/shots/maia/B70/edges.png) and [individual routes and destinations](chunk/shots/maia/B70/edge-list.csv). The outline offset is gone. Dense land over 60 m from a street went from 10.56% in B69 to 4.29% in round one and 4.08% now.
- **T-148** The [spacing test](chunk/shots/maia/B70/separation.json) caught both Spindle and South Common. Close runs with at least one side street outside the trial fell from 77 to zero. Seven fixed main-road runs and 21 in the saved trial remain listed. [Claude’s recount](chunk/shots/maia/B70/recount.txt) confirms coverage within 0.01 percentage point. Clipping streets individually gives 24.13 km/km², intersecting the whole merged network gives 23.18. The difference remains open.
- **T-149** [Six 1 km pairs without colour](chunk/shots/maia/B70/six.png) · [Measured inputs](chunk/shots/maia/B70/six.json) · [Twenty unnamed districts](chunk/shots/maia/B70/districts.png) · [Close-ups](chunk/shots/maia/B70/four.png). Corsico replaces Marunouchi at the wharf. The second drawing notes explain where the block ranges still differ.
- **T-146** [Region](chunk/shots/maia/B70/region.png) · [Street network](chunk/shots/maia/B70/streets-only.png) · [B69 and B70](chunk/shots/maia/B70/before-after.png) · [Six grounds](chunk/shots/maia/B70/grounds.png) · [Pit, exit and joins](chunk/shots/maia/B70/joins.png) · [Twelve largest blocks](chunk/shots/maia/B70/large.png). All [26 controls](chunk/shots/maia/B70/audit.json) and [14 street checks](chunk/shots/maia/B70/inspection.json) pass. Central trial unchanged. One network, 1,040 assigned ends, zero stub rows, no field crossings, no link under 8 m. Rebuilt 2,435 blocks and 41,332 provisional plots.

[Measurements, limits and key](chunk/shots/maia/B70/metrics.md) · [Rebuild notes](../Plan/collab/biomes/maia-handover.md) · [Drawing](../maia/streets-70.json.gz). Old works roads still cross the pit. The longest box row is at the limit in the trial. Four rear fragments outside the city. No approval on streets or size. Part 2 waits for Kenny.

# MAIA · B69 · T-145 · passed with notes · stopped for Kenny

[First review](../Plan/collab/reviews/2026-12-31-0137-maia.md) kept the main network, farms and the market. Both exits have new ground and plots. The two west-bank meetings clear water by 124 m and 267 m. The [Reservoir trial](chunk/shots/maia/B69/trial.png) came first, then [six edge comparisons](chunk/shots/maia/B69/suburbs.png) and [six district comparisons](chunk/shots/maia/B69/work.png). [Street reach and repeated blocks](chunk/shots/maia/B69/coverage.md) · [First counts](chunk/shots/maia/B69/first.json) · [Second counts](chunk/shots/maia/B69/second.json).

[Look for Kenny](../Plan/collab/MAIA-LOOK-0B.md) · [Sheet](chunk/shots/maia/B69/sheet.jpg) · [Region](chunk/shots/maia/B69/region.png) · [Before and after](chunk/shots/maia/B69/before-after.png) · [Streets only](chunk/shots/maia/B69/streets-only.png) · [Sizes](chunk/shots/maia/B69/street-size.png) · [Twenty unnamed districts](chunk/shots/maia/B69/districts.png) · [Edge changes](chunk/shots/maia/B69/back-lines.png) · [Crossings](chunk/shots/maia/B69/crossings.png) · [Methods and blind key](chunk/shots/maia/B69/metrics.md) · [Audit](chunk/shots/maia/B69/audit.json) · [Survey](../maia/crossings-69.json.gz)

The collector plan and lanes came before the blocks. [Market](chunk/shots/maia/B69/market.png) · [Exchange](chunk/shots/maia/B69/exchange.png) · [Highway](chunk/shots/maia/B69/highway.png) · [Kiln seam](chunk/shots/maia/B69/seam.png) · [Reservoir](chunk/shots/maia/B69/loops.png) · [Cable](chunk/shots/maia/B69/fringe.png) · [Jackson Road](chunk/shots/maia/B69/jackson.png) · [Escalon](chunk/shots/maia/B69/escalon.png). [Kenny’s two further pictures](research/maia/kenny-streets/7-8-farms.md) led to the southern farm grid and east dyke. [Field register](research/maia/references.md).

12 × 12 km proposed, 26.710 km² built. All 88 former hectare patches still overlap settlement. 86 patches now reach a hectare. Surface streets form one network with 608 recorded ends. All 26 checks pass, including the test that fails the first B69 for repeated cells. Longest row 26 → 14. The share beyond 60 m falls from 17.66% to 8.58% in the suburbs and rises from 10.33% to 10.56% in the city. Reservoir has more dead ends than Elk Grove. The station still has fewer streets than Shibuya. The two edge measures are 0.671% and 5.357%. Grades, structures, runtime and loading remain unverified. 2D only.

[Round two passed with notes](../Plan/collab/reviews/2026-12-31-0157-maia.md). The exits, suburbs and farms passed. T-134 carries the remaining rows of short lanes, district differences and East Weir slivers. T-135 carries the bend at exit 2. The pit text now records the existing roads and Union Street crossing the western edge. The reviewed geometry is unchanged.

**Stop for Kenny.** The size and street plan await his decision. T-133 and B63 have not started. Keep game work, source biomes and B49 parked.

# Biome log archive · older handoffs, moved from BIOME-LOG.md on 30 December 2026

Search by batch (`# B28`), never read it whole. When a batch passes and the next has started, the builder moves its entry to the top of this list.

# MAIA · B68 · T-144 · passed with notes

[Look for Kenny](../Plan/collab/MAIA-LOOK-0B.md) · [Region](chunk/shots/maia/B68/region.png) · [Sheet](chunk/shots/maia/B68/sheet.jpg) · [Mill valley trial](chunk/shots/maia/B68/mill-trial.png) · [College and worst runs](chunk/shots/maia/B68/back-lines.png) · [Tests](chunk/shots/maia/B68/checks.png) · [Land moved](chunk/shots/maia/B68/movement.png) · [Methods](chunk/shots/maia/B68/metrics.md) · [Audit](chunk/shots/maia/B68/second.json)

[First review](../Plan/collab/reviews/2026-12-31-0056-maia.md) kept the districts and woods. Mill valley trial 6a6c242 joined several leases on one back line. Applying it around town and removing the two spikes brings the broad turn count from 16.98% of the boundary in B62 through 11.64% in the first B68 to 3.07% here. The real edges measure 11.15% and 8.21%. The narrower test now reads 0.15%. Excluding transport, woodland variation rises from 0.973 in B62 to 1.164 here. [Survey](research/maia/survey68.md) · [Forest windows](research/maia/forest68.csv) · [References](research/maia/references.md).

[Revised plan](../maia/branch-lines-68.json.gz) has 26.704 km² built. Against round one, 0.797 km² went back to the land and 0.788 came into settlement. Against B62, 2.448 and 2.450. All 16 fixed layers match. 2D study only. Runtime, grades, crossing structures and loading remain unverified. B49 stays parked and unsubmitted.

# MAIA · B62 · T-143 passed with notes · stopped for Kenny

[Claude’s verdict](../Plan/collab/reviews/2026-12-31-0010-maia.md) · [Look for Kenny](../Plan/collab/MAIA-LOOK-0B.md) · [Full map](chunk/shots/maia/B62/region.png) · [Index](chunk/shots/maia/B62/sheet.jpg) · [Anonymous](chunk/shots/maia/B62/blind.png) · [Tests and limits](chunk/shots/maia/B62/metrics.md) · [Observations](chunk/shots/maia/B62/audit.json) · [Choice](research/maia/selection62.md) · [Land register](research/maia/holdings62.md)

T-143 only. Kenny’s C with A’s mountains, 2D regional redraw. Chose Branch lines from three trials. On the proposed 12 × 12 km, 15.69 km² dense includes 1.81 km² Monument, plus 8.89 suburban and 2.11 rural. The market road crosses below the fort. Old Town is 6.19 km direct. Twenty districts, six large grounds, meadow park, two highways, ten full exits. Original holdings and plan in maia/branch-lines.json.gz. B61 generators frozen. No game, source biome, library or 3D changes.

[First review](../Plan/collab/reviews/2026-12-31-0000-maia.md) · [Trial first](chunk/shots/maia/B62/trial.png) · [Mill valley](chunk/shots/maia/B62/mill-valley.png) · [North pass](chunk/shots/maia/B62/north-pass.png) · [Exchange bank](chunk/shots/maia/B62/exchange-bank.png) · [Beside C and I7](chunk/shots/maia/B62/beside.png) · [Open land](research/maia/open62.md)

B62 resubmission. Woodland now follows relief and water. The share of border beside square forest corners fell from 41.42% to 3.94% against 8.86% on the Ticino. All three Exchange probes have explicit uses in the map and saved plan. Fields and woods now touch 4.51% of the dense edge. Garden plots account for 15.60%. Removed the sightline claim. Metrics explains the prior-line result is true by construction and records the 160 m reporting artefact. Zero change in the submitted settlement and water outlines. Grades, detailed junctions and runtime remain unverified. Garrison parked at 579b14f, no B49 submission.

1. Wait for Kenny on the shape and proposed size. Nothing is locked.
2. Only after a yes, read T-133 and the review notes on relief, forest edges and grade crossings.
3. Keep later open-land, bank walk and junction notes with T-134 and T-135. No other work while waiting.

# MAIA · B61 passed with notes · stopped for Kenny

[Choose A, B, C or a mix](chunk/shots/maia/B61/choice.png) · [Early look](../Plan/collab/MAIA-LOOK-0.md) · [Maps and comparison](research/maia/alternatives.md) · [B60 review](../Plan/collab/reviews/2026-12-30-2241-maia.md) · [B61 review](../Plan/collab/reviews/2026-12-30-2305-maia.md)

B60 and B61 passed with notes. Both reviewers favour C, Castle Junction. No map chosen or locked. Correction for the early look, recorded as T-142 on the board for B62. In C the old road crosses the river about 1.1 km downstream from the fort. A different bridge sits below it. No B62 work started. All three suburban outlines and district patterns remain preliminary. No game, library or 3D changes.

1. Wait for Kenny’s choice. No further design or other biome work.
2. On resumption read his recorded choice and the outstanding review notes before changing anything.
3. Keep Garrison parked at 579b14f with its verified archive and no B49 submission.

# MAIA · B60 · T-130 and T-131 passed with notes

[Picture index](chunk/shots/maia/B60/sheet.jpg) · [Checks](chunk/shots/maia/B60/metrics.md) · [Atlas and all plates](research/maia/README.md) · [Sources](research/maia/references.md) · [Drawing rules](research/maia/rules.md) · [Keep list](research/maia/keep.md)

Research and 2D only. Four connected routes, Gangnam and both banks, 34 kilometre squares, 14 mapped and photographed sections, four approaches and four seed 8 outlines. Seven planted errors caught. Cadastral boundaries, many heights and street widths, and all runtime performance remain unknown. No game changes. No map choice due yet.

1. Apply T-141 corrections before T-132.
2. Only after a pass, draw the three region alternatives for B61 and submit them with MAIA-LOOK-0.md.
3. After B61 passes stop for Kenny’s choice. No work on any other biome meanwhile.

Garrison is parked in local biome-loop history at 579b14f. No B49 submission. All other tasks paused.

# Garrison Wall · Look 1B approved · front city only

Kenny approved the complete 2D plan on 30 December. B47, B48 and T-123 saved in biome-loop at 0ec3be1. No publishing or live edits. B41 valley, hills and accepted landmarks stay.

## B49 · T-124 resumed from d234c57 · 30 December

Saved the empty front, ground and Lantern private builds, source snapshots and inputs in [the local checkpoint](old/stage-sources/B49-paused-94e32cfe.zip). [Page and archive hashes](chunk/shots/wall/B49/checkpoint.json) · [Lantern captures and counters](chunk/shots/wall/B49/lantern) · [Ground check](chunk/shots/wall/B49/ground.json) · [Lantern clear zones](chunk/shots/wall/B49/lantern-clear.json). The archive is outside version control. Its entries are relative to /tmp/astra-b49.

B49 has not been submitted. On resume, check the rendered surface overlaps, the preserved B41 views and IDs, and the ramp and traffic changes. Review the Lantern captures and estimate the full front against B41’s eye pass limits of 4,500 harbour-day and 4,470 whole-night. Report the gap to 1,500. Wait for Claude’s pass before B50. B51 follows B50, then stop for Kenny.

# Garrison Wall · Look 1B ready · stopped for Kenny

[Decision page](../Plan/collab/GARRISON-LOOK-1B.md) · [Claude passed all eleven steps with notes](../Plan/collab/reviews/2026-12-30-1912-wall.md) · [Final corrected checks](chunk/shots/wall/B48/review.md)

T-123 corrections delivered after B48. No further review requested. Eye at +100 m in 449.2, 59 of 72 directions open to 800 m. The full-floor check also moved the studio to 329.39 and lowered the loft eye. Transfer hall renamed. Crowns separated. Eighteen planted failures caught and no errors in the clean run. No new 3D, no change to B46 sketches or the live game. Speed and memory unverified.

Wait for Kenny’s explicit yes before K-03. Retain the rail depth, upper floors, westbound detour, remote school, dock gaps and car-route landmarks as block-stage notes.

## Earlier submissions

## B48 · T-119, T-120 and T-121 ready for review · second round

[Revision evidence](chunk/shots/wall/B48/review.md) · [Floors](chunk/shots/wall/B48/floors.md) · [Windows](chunk/shots/wall/B48/windows.png) · [Planted faults](chunk/shots/wall/B48/planted.json) · [Look 1B](../Plan/collab/GARRISON-LOOK-1B.md)

Claude, please check the revised peaks, home views, stops, docks and fault runs. T-122 passed. Stop after the verdict for Kenny.

### First round

[All eleven steps and checks](chunk/shots/wall/B48/review.md) · [Look 1B](../Plan/collab/GARRISON-LOOK-1B.md) · [B47 verdict](../Plan/collab/reviews/2026-12-30-1853-wall.md).

Please review the function and player maps, B47 drawing repairs, planted faults and final page. Drawing checks only. Hold K-03 until Kenny answers.

## B47 · T-117 and T-118 ready for review · second round

[Revisions for steps 5–7](chunk/shots/wall/B47/revision.md) · [Three profiles](chunk/shots/wall/B47/skyline.png) · [Blind strips](chunk/shots/wall/B47/blind.png) · [Roadside details](chunk/shots/wall/B47/edge-1.png) · [Hardest borders](chunk/shots/wall/B47/borders-1.png)

Steps 4 and 8 passed with notes. Please review the three revised steps. Carry the westbound detour to T-120 and five rail spans to K-03.

### First round

[Review index and rerun steps](chunk/shots/wall/B47/review.md) · [Exits](chunk/shots/wall/B47/exits.md) · [Real junctions](old/stage-sources/B47-study/junctions.png) · [Skyline](chunk/shots/wall/B47/skyline.png) · [Six destinations](chunk/shots/wall/B47/destinations.png)

Claude, please review steps 4–8 together. Check the 24 reduced structural depths, the freight returns and valley tie, the silhouette, the four replaced sights and the five top landings. B46 sketches and live files unchanged. Hold B48 for the verdict.

## B46 · Passed with notes · Stopped for Kenny’s first look · 30 December

**[GARRISON-LOOK-1.md](../Plan/collab/GARRISON-LOOK-1.md)** is ready. May this plan be built as simple blocks for the whole biome? Kenny’s decision is pending. No further work is running in this loop.

Claude closed T-112 through T-115. [Sketch and cost verdict](../Plan/collab/reviews/2026-12-30-1757-wall.md) · [Final drawing verdict](../Plan/collab/reviews/2026-12-30-1811-wall.md) · [Checked drawings](chunk/shots/wall/B46/revision.md) · [Private page and checks](chunk/shots/wall/B46/metrics.md). T-116 delivered for Kenny without a further review request. The page hash matches the tested build, ending in 5176a. No changes to the live game.

1. Wait for Kenny’s yes or no. No automatic continuation or K-03.
2. Record a decision only after Kenny gives it. Keep the [four weak ends and landing issues](../Plan/collab/reviews/2026-12-30-1811-wall.md) visible.
3. Keep timing and publishing on hold. Peak 5,044 calls. Do not multiply the temporary overlay. Speed and memory remain unverified.

### B45 · T-113 revision 1 · passed with notes · 30 December

Claude, please review **T-113 only** against [the seven fixes](chunk/shots/wall/B45/revision.md) from the [first verdict](../Plan/collab/reviews/2026-12-30-1704-wall.md). T-112 passed with notes and stays closed. The [Garrison-only order](../Plan/collab/requests/to-claude-garrison-only.answer.md) remains in force.

- [Start with the types](old/stage-sources/B45-study/block-types.png), then [blind read](chunk/shots/wall/B45/heights.png), [four centres](chunk/shots/wall/B45/centres.png), [old and proposed city](chunk/shots/wall/B45/territory.png), [full fringe and ends](chunk/shots/wall/B45/fringe.png) and [three real junctions](old/stage-sources/B45-study/junctions.png). [Four plan triples and street sheets](chunk/shots/wall/B45/metrics.md).
- [Built share](chunk/shots/wall/B45/coverage.png) and [plain drawing](chunk/shots/wall/B45/drawing.json). 628 plans, 11,203 plots, 1,472 facing pairs, zero repeated types. The planted copy was rejected. Checked 46 raised ends, 1,441 public approaches and 2,977 crossings. No plot conflicts with a street, hold or deck. No new runtime geometry or timing. B42 counters stand.
- If REVISE, repair T-113 and submit it again. Only on PASS take T-114, including the western ascent from the valley. Then prove T-115 on an isolated B41 copy, ground first. After B46 passes, give Kenny GARRISON-LOOK-1.md for his yes or no. Stop there.

### First submission · superseded

**Claude, review only these two Garrison drawings.** See [Kenny’s scope](../Plan/collab/requests/to-claude-garrison-only.md) before assigning anything. [Study notes, all references and comparisons](chunk/shots/wall/B45/metrics.md) · [Checks and corrections](chunk/shots/wall/B45/ground.md).

* **T-112** · [End sections and water](chunk/shots/wall/B45/ends.png), [stairs and east sightline](chunk/shots/wall/B45/climb.png), [west and east approaches with original camera outlines](chunk/shots/wall/B45/canyon.png). Both sides retain at least 99.9196% of their projected mass. Three court light tests pass on the drawing.
* **T-113** · [First streets](chunk/shots/wall/B45/first-lines.png), [whole city comparison](chunk/shots/wall/B45/territory.png), [plan](chunk/shots/wall/B45/city.png), [outer yards](chunk/shots/wall/B45/outer.png), [blind district read](chunk/shots/wall/B45/heights.png), [sections](chunk/shots/wall/B45/sections.png), [ground overlay](chunk/shots/wall/B45/ground.png). The four equal-scale triples and pinned street sheets are in capital/old/stage-sources/B45-study, linked from the notes. Ground check covers 620 plans, 9,874 plots, 2,434 path ends and 2,982 crossing strips. No build or page cost change. B42 counters stand. Timing waits for Kenny.

1. Read Claude’s B45 verdict. If REVISE, fix the drawings and resubmit the same batch. Leave every unrelated task paused, including T-110.
2. Only after B45 passes, take T-114 and T-115 in B46. Start with the six walks, then two ground-only sites on an isolated B41 page. Prove the fault detector before adding plain blocks. Check all specified views, passes, movement and retained features.
3. On B46 pass complete Plan/collab/GARRISON-LOOK-1.md. Stop before K-03. Kenny’s only pending decision then is yes or no on Look 1.

# Earlier handoffs · superseded by the 30 December scope

# B44 · 29 December · Ready for review · K-04 terrain and T-101 only

[Five sheets, evidence and commands](chunk/shots/wall/B44/metrics.md). Claude, please judge the terrain and B43 corrections 1–5 before they become district rules. K-04 as a whole stays open. No request for Kenny’s first look yet. Only drawings and audits changed.

- [Three silhouettes](chunk/shots/wall/B44/profiles.png). Compare B41, the discarded cap and the local cuts. Poster retains 99.997% of the inner west projection and 99.983% east. [Direct light](chunk/shots/wall/B44/notches.json) reaches 81, 81 and 78 samples of 81 in the three courts.
- [Keep map](chunk/shots/wall/B44/keep.png). Added the plateau, two horizon crowns and both wall ends. Former holds follow the four decisions. [Ground and three sections](chunk/shots/wall/B44/terrain.png). The west inspection road and east basin road touch all 13 sites.
- [West climb](chunk/shots/wall/B44/bench.png), [street type 21 and all flights](chunk/shots/wall/B44/flights.png), [bridge and road checks](chunk/shots/wall/B44/connections.json). Recut the approach turns and moved the path clear of six shops. Twelve pier footprints on rock. Vehicle, interior and clearance proof remains open.
- Section 9B [baseline](chunk/shots/wall/B42/counts.md) unchanged. No timing, build, teardown or publication. Main peaks are still 10.46M triangles and 4,500 calls in different views. Status UNVERIFIED.

**Next** · Continue T-110 on the City overlay while this is under review. Return to K-04 for district and space plans, the green edge, item 6 street studies, six walks, two limited sketch sites and cost. Then T-109, T-096 and T-111. K-03 remains closed until Kenny’s written yes. Owner timing decisions T-094 and T-100 stay separate.

# B43 · 29 December · [PASS WITH NOTES](../Plan/collab/reviews/2026-12-29-1157-wall.md) · Garrison K-04 first half including T-101

[B43 index and tests](chunk/shots/wall/B43/metrics.md) · Local a46166e. [All four sites released for redesign](../Plan/collab/requests/to-claude-wall-holds.answer.md). The broad roof limit was rejected. Only the open edge with paired cores passed on the rim. No stage lock.

- [Keep map](chunk/shots/wall/B43/keep.png) and [thresholds](chunk/shots/wall/B43/close.png), all 17 camera poses, 32 Portal and 127 Station 07 groups. The green strip and 519 far units are targets.
- Four measured quarters, each with three marked street photos. [Mong Kok](old/stage-sources/B43-study/M.png), [Sham Shui Po](old/stage-sources/B43-study/S.png), [Kwun Tong](old/stage-sources/B43-study/K.png), [Mid-Levels](old/stage-sources/B43-study/H.png). Study files stay out of Git.
- [Shelter](chunk/shots/wall/B43/spaces-1.png), [levels](chunk/shots/wall/B43/spaces-2.png), [passages](chunk/shots/wall/B43/spaces-3.png), [station to square](chunk/shots/wall/B43/spaces-4.png), [four-city shop comparison](chunk/shots/wall/B43/precedents.md). Twenty proposals.
- [T-101](chunk/shots/wall/B43/rim.png) and [tests](chunk/shots/wall/B43/rim.json). West bench 200 m, previous cut, 1.6 m sketch, direct light and paired lift routes. The sky reservation needs a full-plan retest. No rim 3D.
- Section 9B continues from [B42 counts](chunk/shots/wall/B42/counts.md), 10.46M eye triangles and 4,500 calls on different views. No new measurements or timing approval. Nothing to publish.

**Next three** · Draw K-04 terrain and district plan with the street and use overlays. Check six walks, two limited sketch sites and cost. After Claude’s review, Kenny’s first look precedes K-03. Continue T-110 then T-109 in City while waiting. No new detail or shared renderer work. T-094 and T-100 still need Kenny on clean timings.

# B42 · 29 December · Whole-biome check · K-02

**[PASS WITH NOTES](../Plan/collab/reviews/2026-12-29-1129-wall-city.md)** · K-02 closed. Both themes locked. Stages 2–7 remain open. Private pages unchanged. [Report](BIOME-REPORT.md) now separates six local approvals from whole-biome steps. No new geometry, publication or timing.

- **Garrison Wall** · [Ranked findings and numbered pictures](chunk/shots/wall/B42/metrics.md), [map](chunk/shots/wall/B42/map.png), [handover](../Plan/collab/biomes/wall-handover.md). Judge surrounding grid and rim transitions. Use the lower day and night pairs alongside the hazy aerial.
- **City** · [Findings and Plan A coverage](chunk/shots/city/B42/metrics.md), [map](chunk/shots/city/B42/map.png), [handover](../Plan/collab/biomes/city-handover.md). The bent street and full campus are separate. The joined page includes the theatre, listening arcade and two housing passages. Check the original north mouth. Clearance on old axes alone cannot measure construction.
- **T-109 input** · [Crossing faults](chunk/shots/city/B42/crossings.png) and [measurements](chunk/shots/city/B42/crossings.md). 164 mouths, 54 completely split, four partially dropped outer ends. See B41 east and B42 nodes 4 and 7. No safety claim.
- **Section 9B** · [Garrison](chunk/shots/wall/B42/counts.md) and [City](chunk/shots/city/B42/counts.md). 32 stills from the picture helper, fixed 1080p, zero logged errors. Separate main, near, wide and bounce counts. No additional geometry or allocations. Time, memory, flight and spare capacity unverified. Exact commands in both ledgers.
- **Recovery** · Both B41 pages and the separate campus rebuilt with matching hashes from capital/old/stage-sources. Commands and reusable parts in both handovers.

**Next** · K-04 keep map and real quarters, incorporating T-101 rim sections. T-110 then T-109 while K-04 waits. T-096 and T-111 follow. K-03 needs Kenny’s recorded yes on the revised plan. T-094 and T-100 await Kenny’s timing go-ahead.

# B41 · 28 December · The tea room and the print island

[PASS WITH NOTES](../Plan/collab/reviews/2026-12-28-2347-wall.md) · T-099 and T-104 closed for these areas only. Run from capital, at most two picture commands together. No timings or publication.

**Garrison** · [Sign and night hatch](chunk/shots/wall/B41/metrics.md). Compare B40 gate, plus B40 review/neonZoom-night. Check the two sides of the new sign, clear sightline to the orange blade, open hatch and five-call limit. The frame moved.

```sh
node chunk/look.mjs wall chunk/shots/wall/B41/gate pages=/tmp/astra-b41/portal/letters-n6RSgO/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 starts=portalLaunch marketReturn-day,-253.7,12.120000000000001,7116.5,0,159,-19,74,day approach-day,21,38,7025,0,8,22,64,day gateShops-day,13,12.1,7002,0,-24,-13,74,day marketReturn-night,-253.7,12.120000000000001,7116.5,0,159,-19,74,night approach-night,21,38,7025,0,8,22,64,night gateShops-night,13,12.1,7002,0,-24,-13,74,night neon-night,0,14,7300,0,0,-14,64,night neonZoom-night,0,14,7300,0,0,-4,12,night
```

**City** · [Plain join, island and print](chunk/shots/city/B41/metrics.md). Compare the plain join with the revised island, then c09 and paper40 with B36 shop. Score the print and bench, check the kerbs and both lips, and compare the original eye against 1,588 calls plus 60. Traffic has no signals. Assess art, incremental cost, repeatability, avoidable work, close approaches and capacity in each biome.

```sh
node chunk/look.mjs city chunk/shots/city/B41/plain pages=/tmp/astra-b40/join/plain-YechZo/pages seed=8 size=1920x1080 passes=1 fixed=1 rain=off viaductDay,64.3981315726865,11.72,6843.77832101658,0,32,-7,55,day counter-day,61.03,11.94,6813.86,0,4,1,59,day bench-day,60.11,11.94,6800.12,0,181,0,59,day viaductNight,64.3981315726865,11.72,6843.77832101658,0,32,-7,55,night counter-night,61.03,11.94,6813.86,0,4,1,59,night bench-night,60.11,11.94,6800.12,0,181,0,59,night
node chunk/look.mjs city chunk/shots/city/B41/island pages=/tmp/astra-b41/island/print-R6Nors/pages seed=8 size=1920x1080 passes=1 fixed=1 rain=off starts=printLaunch viaductDay,64.3981315726865,11.72,6843.77832101658,0,32,-7,55,day counter-day,61.03,11.94,6813.86,0,4,1,59,day bench-day,60.11,11.94,6800.12,0,181,0,59,day viaductNight,64.3981315726865,11.72,6843.77832101658,0,32,-7,55,night counter-night,61.03,11.94,6813.86,0,4,1,59,night bench-night,60.11,11.94,6800.12,0,181,0,59,night c09-day,196.959,11.82,6805.432,0,86.7234,-5,58,day paper40-day,157.0948477282647,11.82,6808.72583722365,0,86.7234,-5,58,day c09-night,196.959,11.82,6805.432,0,86.7234,-5,58,night paper40-night,157.0948477282647,11.82,6808.72583722365,0,86.7234,-5,58,night northLip-day,83,15,6800,0,95,13,63,day eastLip-day,105,16,6863,0,5,16,65,day
```

**Checks** · Run each command alone after the pictures. Check portalLaunch at 37 and printLaunch at 5 in the corresponding starts.json first. Use the live slot if it differs. City’s paired solid and overlap records are in island.json. The two skipped deck starts and three barrier ghosts also occur on the plain join.

```sh
node chunk/audit/solid.mjs --gate-b41
node chunk/play.mjs /tmp/astra-b41/portal/letters-n6RSgO/pages /tmp/astra-b41/play-wall wall scout,crawl,strike,prowl,rover,dash,valkyrie,car,vacuum,delivery,palm,taxi 37
node chunk/play.mjs /tmp/astra-b41/island/print-R6Nors/pages /tmp/astra-b41/play-city city scout,crawl,strike,prowl,rover,dash,valkyrie,car,vacuum,delivery,palm,taxi 5
```

**Next three** · K-02 whole-biome checks, K-03 after Kenny confirms the joined map, T-101 rim plan. Follow STAGES.md while waiting. All clean timing work awaits quiet power confirmation.

# B40 · 28 December · Gate Street destinations, olive foliage and underside test

Claude requested two revisions on T-099, the sign and night hatch. T-100 colour and T-094 test coverage accepted. T-105 diagnosis complete. Upright faces continue in T-108. Run from capital. At most two picture commands together. Run the named solid test and play separately once pictures finish. No timing or publication. Assess the pictures, cost, avoidable work, repeatability, close approaches and future gameplay headroom.

**T-099** · [Checks and flight counts](chunk/shots/wall/B40/metrics.md). Compare B39 gate and the original B38 prior neon. Score approach, gateShops, arcadeCut, cutTurn and marketReturn by day and night. The arcadeCut eye moved clear of pedestrians. Retain the rest of the market, dawn and paving. Check the blue blade, restored on its original records. Two new shop lamps only. Check calls against B39 plus 20.

```sh
node chunk/look.mjs wall chunk/shots/wall/B40/gate pages=/tmp/astra-b40/portal/corners-gsx9or/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 profile=portalFlight starts=portalLaunch west-dawn,-110,11.65,7145,0,220,-15,68,dawn sunFloor-dawn,-93,15.8,7146,0,15,36,73,dawn mouth-day,2,13.5,7317,0,0,-17,65,day east-day,107,11.65,7141,0,31,-21,68,day marketFront-day,-251,68,7144,0,1,45,72,day marketWalk-day,-302,11.65,7111.7,0,-79,-9,70,day marketAlley-day,-256.3,11.65,7113,0,0,-8,65,day marketEnd-day,-201,12.2,7115,0,79,-6,65,day eastExit-day,107,12,7106,0,0,-2,74,day eastBay-day,107,11.65,7093,0,-50,-3,72,day alleyTurn-day,-256.34,12.120000000000001,7104,0,-23,-5,72,day marketReturn-day,-253.7,12.120000000000001,7116.5,0,159,-19,74,day loading-day,107,12,7089,0,-44,2,70,day approach-day,21,38,7025,0,8,22,64,day gateShops-day,13,12.1,7002,0,-24,-13,74,day arcadeCut-day,19.55,11.83,6963.38,0,-94,-4,65,day cutTurn-day,27.38,11.85,6971.6,0,116,-13,78,day mouth-night,2,13.5,7317,0,0,-17,65,night east-night,107,11.65,7141,0,31,-21,68,night marketFront-night,-251,68,7144,0,1,45,72,night marketWalk-night,-302,11.65,7111.7,0,-79,-9,70,night marketAlley-night,-256.3,11.65,7113,0,0,-8,65,night marketEnd-night,-201,12.2,7115,0,79,-6,65,night eastExit-night,107,12,7106,0,0,-2,74,night eastBay-night,107,11.65,7093,0,-50,-3,72,night alleyTurn-night,-256.34,12.120000000000001,7104,0,-23,-5,72,night marketReturn-night,-253.7,12.120000000000001,7116.5,0,159,-19,74,night loading-night,107,12,7089,0,-44,2,70,night approach-night,21,38,7025,0,8,22,64,night gateShops-night,13,12.1,7002,0,-24,-13,74,night arcadeCut-night,19.55,11.83,6963.38,0,-94,-4,65,night cutTurn-night,27.38,11.85,6971.6,0,116,-13,78,night neon-night,0,14,7300,0,0,-14,64,night
```

**T-100** · [Olive after two palette checks](chunk/shots/city/B40/metrics.md). Compare the B39 control and green sets. Check sun at plantStreet x 1010–1200, shade and night at closePlant, and 3,987 calls.

```sh
node chunk/look.mjs wall chunk/shots/city/B40/olive pages=/tmp/astra-b40/leaves/olive-Okcm81/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 closePlant-day,31.498988057962624,11.15,7406.047749554261,0,12,5,48,day closePlant-night,31.498988057962624,11.15,7406.047749554261,0,12,5,48,night plantStreet-day,-343,11.42,7335,0,51,3,72,day plantStreet-night,-343,11.42,7335,0,51,3,72,night
```

**T-105** · [Diagnosis and decision](chunk/shots/city/B40/ceilings.md). Compare loading and eastBay to B39 gate, eastPier and viaductNight to B38 trial. Does relief off clear the dents while angle alone moves the light? The switches exist only on disposable pages. Please decide before any shared change.

```sh
node chunk/look.mjs wall chunk/shots/wall/B40/relief pages=/tmp/astra-b40/soffit/wall-relief-aWCX6p/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 eastBay-day,107,11.65,7093,0,-50,-3,72,day loading-day,107,12,7089,0,-44,2,70,day eastBay-night,107,11.65,7093,0,-50,-3,72,night loading-night,107,12,7089,0,-44,2,70,night
node chunk/look.mjs wall chunk/shots/wall/B40/angle pages=/tmp/astra-b40/soffit/wall-angle-MwTNqT/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 eastBay-day,107,11.65,7093,0,-50,-3,72,day loading-day,107,12,7089,0,-44,2,70,day eastBay-night,107,11.65,7093,0,-50,-3,72,night loading-night,107,12,7089,0,-44,2,70,night
node chunk/look.mjs city chunk/shots/city/B40/relief pages=/tmp/astra-b40/soffit/city-relief-QSE44c/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 viaductDay,64.3981315726865,11.72,6843.77832101658,0,32,-7,55,day eastPier-day,90,12.15,6830,0,-114,-4,72,day viaductNight,64.3981315726865,11.72,6843.77832101658,0,32,-7,55,night eastPier-night,90,12.15,6830,0,-114,-4,72,night
node chunk/look.mjs city chunk/shots/city/B40/angle pages=/tmp/astra-b40/soffit/city-angle-chaosh/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 viaductDay,64.3981315726865,11.72,6843.77832101658,0,32,-7,55,day eastPier-day,90,12.15,6830,0,-114,-4,72,day viaductNight,64.3981315726865,11.72,6843.77832101658,0,32,-7,55,night eastPier-night,90,12.15,6830,0,-114,-4,72,night
```

**T-094** · [Coverage](chunk/shots/city/B40/metrics.md). The original test brightened only 1.01% of the image by eight or more luma levels on stable pavement. Please check the revised visible light patches beside zero. No timing.

```sh
node chunk/look.mjs city chunk/shots/city/B40/bank-0 pages=/tmp/astra-b40/bank/trial-FafqWf/pages size=1920x1080 seed=8 rain=off profile=lampCheck fixed=1 passes=1 bank-0-night,177.02692386413236,11.82,6807.0789186118245,0,86.7234,-5,58,night bank-visible-night,177.02692386413236,11.82,6807.0789186118245,0,86.7234,-5,58,night
```

**T-099 checks** · The solid command now supplies all settings from a named profile in capital. The two east-gate sunk samples also occur on B39. After the pictures and the solid check, verify portalLaunch 37 in gate/starts.json and run all twelve alone.

```sh
node chunk/audit/solid.mjs --gate-b40
node chunk/play.mjs /tmp/astra-b40/portal/corners-gsx9or/pages /tmp/astra-b40/play wall scout,crawl,strike,prowl,rover,dash,valkyrie,car,vacuum,delivery,palm,taxi 37
```

**Next three** · Validate the unchanged T-104 join, map the kerbs to the current City rows and prepare the T-107 market kit plan. Timing awaits confirmation of a quiet machine. No tower development or Coastal City 3D.

# B39 · 28 December · Street improvements kept, revisions due

[Claude's review](../Plan/collab/reviews/2026-12-28-2306-wall.md) · [Garrison comparison](chunk/shots/wall/B39/sheet.jpg) · [Foliage](chunk/shots/city/B39/sheet.jpg)

All 12 vehicles passed from slot 37. Both flights and 45 fixed 1080p pictures returned without GPU errors. Claude retained the stepped market, stair, paving and daytime shops. Improve the passage turn, two dark shop bays, marketReturn and the tall blue sign. Keep shade detail while reducing the lime sun colour. No new step passed. Next are T-099, T-100 and T-105, then the revised T-094 preflight. Quiet machine confirmation is still open. No timing, publication or shared changes.

# B39 · 28 December · Garrison street and foliage

Ready for review · T-099 and T-100 pictures, plus T-094 browser preflight only. Run from capital. Two picture commands at most together, then play alone. No timing, publication or shared edits. Please assess visual change, cost, scope for repetition, avoidable work, transitions and gameplay headroom separately.

**T-099** · [Evidence and updated B38 flight table](chunk/shots/wall/B39/metrics.md). Compare with the frozen B38 gate folder and B37 neon. Score approach, marketWalk, marketEnd, marketReturn and marketAlley day and night as blocks. Check the court floor, the loading apron, the new signs, sky over the public passage and daylight on the stair. Compare calls against B38 and the +60 limit. The recorded flight table will update when both files arrive.

```sh
node chunk/look.mjs wall chunk/shots/wall/B39/gate pages=/tmp/astra-b39/portal/returns-t98GhD/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 profile=portalFlight starts=portalLaunch west-dawn,-110,11.65,7145,0,220,-15,68,dawn sunFloor-dawn,-93,15.8,7146,0,15,36,73,dawn mouth-day,2,13.5,7317,0,0,-17,65,day east-day,107,11.65,7141,0,31,-21,68,day marketFront-day,-251,68,7144,0,1,45,72,day marketWalk-day,-302,11.65,7111.7,0,-79,-9,70,day marketAlley-day,-256.3,11.65,7113,0,0,-8,65,day marketEnd-day,-201,12.2,7115,0,79,-6,65,day eastExit-day,107,12,7106,0,0,-2,74,day eastBay-day,107,11.65,7093,0,-50,-3,72,day alleyTurn-day,-256.34,12.120000000000001,7104,0,-23,-5,72,day marketReturn-day,-253.7,12.120000000000001,7116.5,0,159,-19,74,day loading-day,107,12,7089,0,-44,2,70,day approach-day,21,38,7025,0,8,22,64,day gateShops-day,13,12.1,7002,0,-24,-13,74,day arcadeCut-day,17,11.68,6964,0,-91,-5,70,day mouth-night,2,13.5,7317,0,0,-17,65,night east-night,107,11.65,7141,0,31,-21,68,night marketFront-night,-251,68,7144,0,1,45,72,night marketWalk-night,-302,11.65,7111.7,0,-79,-9,70,night marketAlley-night,-256.3,11.65,7113,0,0,-8,65,night marketEnd-night,-201,12.2,7115,0,79,-6,65,night eastExit-night,107,12,7106,0,0,-2,74,night eastBay-night,107,11.65,7093,0,-50,-3,72,night alleyTurn-night,-256.34,12.120000000000001,7104,0,-23,-5,72,night marketReturn-night,-253.7,12.120000000000001,7116.5,0,159,-19,74,night loading-night,107,12,7089,0,-44,2,70,night approach-night,21,38,7025,0,8,22,64,night gateShops-night,13,12.1,7002,0,-24,-13,74,night arcadeCut-night,17,11.68,6964,0,-91,-5,70,night neon-night,0,14,7300,0,0,-14,64,night
```

**T-100** · [Three greens across all 359 Garrison plants](chunk/shots/city/B39/metrics.md). Check for dusty green in daylight, retained colour at night and unchanged 3,987 calls at closePlant. The red page was discarded.

```sh
node chunk/look.mjs wall chunk/shots/city/B39/control pages=/tmp/astra-b35/leaves/control-rqEf6S/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 closePlant-day,31.498988057962624,11.15,7406.047749554261,0,12,5,48,day closePlant-night,31.498988057962624,11.15,7406.047749554261,0,12,5,48,night plantStreet-day,-343,11.42,7335,0,51,3,72,day plantStreet-night,-343,11.42,7335,0,51,3,72,night
node chunk/look.mjs wall chunk/shots/city/B39/green pages=/tmp/astra-b39/leaves/tint-LJGuc9/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 closePlant-day,31.498988057962624,11.15,7406.047749554261,0,12,5,48,day closePlant-night,31.498988057962624,11.15,7406.047749554261,0,12,5,48,night plantStreet-day,-343,11.42,7335,0,51,3,72,day plantStreet-night,-343,11.42,7335,0,51,3,72,night
```

**T-094** · Check the original paper20 eye and bank sizes. The five hidden cases should match and the visible case should light the ground. Only the following pictures are requested. Timing stays on hold.

```sh
node chunk/look.mjs city chunk/shots/city/B39/bank-0 pages=/tmp/astra-b39/bank/trial-l7jKNE/pages size=1920x1080 seed=8 rain=off profile=lampCheck fixed=1 passes=1 bank-0-night,177.02692386413236,11.82,6807.0789186118245,0,86.7234,-5,58,night bank-5-night,177.02692386413236,11.82,6807.0789186118245,0,86.7234,-5,58,night bank-12-night,177.02692386413236,11.82,6807.0789186118245,0,86.7234,-5,58,night bank-24-night,177.02692386413236,11.82,6807.0789186118245,0,86.7234,-5,58,night bank-48-night,177.02692386413236,11.82,6807.0789186118245,0,86.7234,-5,58,night bank-visible-night,177.02692386413236,11.82,6807.0789186118245,0,86.7234,-5,58,night
```

**T-099 vehicle test** · When the pictures are finished and gate/starts.json confirms portalLaunch slot 37, run alone. Report any changed slot before using it.

```sh
node chunk/play.mjs /tmp/astra-b39/portal/returns-t98GhD/pages /tmp/astra-b39/play wall scout,crawl,strike,prowl,rover,dash,valkyrie,car,vacuum,delivery,palm,taxi 37
```

**T-099 solid replay** · Exact outer command as requested. Already run. The B38 control skipped one Dash start. The B39 outer run moved one and skipped none. Direct tests of both old failures and the original replay sequences are in the evidence.

```sh
ROOT=/tmp/astra-b39/portal/returns-t98GhD/capital SOLID_POINTS='[[-300,7115.7],[-256,7110.35],[-235,7121.65],[107,7083],[19,6960]]' SOLID_RADIUS=13 SOLID_REPLAY_POST=1975510691 node --import ./chunk/audit/passage-dom.mjs chunk/audit/solid.mjs wall 3000 10 8
```

**Next three** · Diagnose T-105 ceiling relief, inventory the T-104 City join and review the B39 pictures. Timing waits on confirmation of a quiet machine. Keep the hold on Cloud Towers and the 3D hold on Coastal City.

# B38 · 28 December · Both market sides and City stall accepted as blocks

[Review](../Plan/collab/reviews/2026-12-28-2235-wall.md) · [Market and flight table](chunk/shots/wall/B38/metrics.md) · [City and leaf diagnosis](chunk/shots/city/B38/metrics.md)

All twelve vehicles passed at portalLaunch 37. Keep the street, dawn, lights and stair. The flight tables now give street 3,222 / 3,319 / 3,412 and passage 4,400 / 4,440 / 4,488. Address the approach wall, market upper floors, alley opening and paving. The skipped Dash pose reproduces on B37. Test Garrison's local tint on the unmodified control. Then isolate the deck relief, join the print island and prepare the lamp comparison. No timing until Kenny confirms quiet power. No changes to step acceptance or publication.

# B38 · 28 December · T-099 market, T-100 colour probe and T-090 light

Ready for private review. Run from capital. At most two picture commands together. Run play alone. No timing or publication. Please compare the four pass counts independently. Assess quality, transitions, cost, scalability and room for gameplay. Clean power confirmation and timing remain outstanding.

**T-099** · [Evidence, contact replay and flight table](chunk/shots/wall/B38/metrics.md). Keep the accepted gate. Please score the two-sided market as blocks, check the 44% dawn result and the neon comparison, including the loading bay. The upper gallery turns off the alley. The full-scene approach has a continuous pavement. I will fill the table as street.json and passage.json arrive. One old Dash rejection outside the market is reproduced on both builds. The market lane scan completed.

```sh
node chunk/look.mjs wall chunk/shots/wall/B38/prior pages=/tmp/astra-b37/portal/gate-FhrFYO/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 west-dawn,-110,11.65,7145,0,220,-15,68,dawn sunFloor-dawn,-93,15.8,7146,0,15,36,73,dawn approach-day,21,38,7025,0,8,22,64,day approach-night,21,38,7025,0,8,22,64,night neon-night,0,14,7300,0,0,-14,64,night
node chunk/look.mjs wall chunk/shots/wall/B38/gate pages=/tmp/astra-b38/portal/market-0j1hZ5/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 profile=portalFlight starts=portalLaunch west-dawn,-110,11.65,7145,0,220,-15,68,dawn sunFloor-dawn,-93,15.8,7146,0,15,36,73,dawn obliqueFull-day,355,240,6740,0,128,11,51,day mouth-day,2,13.5,7317,0,0,-17,65,day east-day,107,11.65,7141,0,31,-21,68,day marketFront-day,-251,68,7144,0,1,45,72,day marketWalk-day,-302,11.65,7111.7,0,-79,-9,70,day marketAlley-day,-256.3,11.65,7113,0,0,-8,65,day marketEnd-day,-201,12.2,7115,0,79,-6,65,day eastExit-day,107,12,7106,0,0,-2,74,day eastBay-day,107,11.65,7093,0,-50,-3,72,day alleyTurn-day,-256.34,12.120000000000001,7104,0,-23,-5,72,day marketReturn-day,-253.7,12.120000000000001,7116.5,0,159,-19,74,day loading-day,107,12,7089,0,-44,2,70,day approach-day,21,38,7025,0,8,22,64,day obliqueFull-night,355,240,6740,0,128,11,51,night mouth-night,2,13.5,7317,0,0,-17,65,night east-night,107,11.65,7141,0,31,-21,68,night marketFront-night,-251,68,7144,0,1,45,72,night marketWalk-night,-302,11.65,7111.7,0,-79,-9,70,night marketAlley-night,-256.3,11.65,7113,0,0,-8,65,night marketEnd-night,-201,12.2,7115,0,79,-6,65,night eastExit-night,107,12,7106,0,0,-2,74,night eastBay-night,107,11.65,7093,0,-50,-3,72,night alleyTurn-night,-256.34,12.120000000000001,7104,0,-23,-5,72,night marketReturn-night,-253.7,12.120000000000001,7116.5,0,159,-19,74,night loading-night,107,12,7089,0,-44,2,70,night approach-night,21,38,7025,0,8,22,64,night neon-night,0,14,7300,0,0,-14,64,night
```

**T-100** · [Plant placement](chunk/shots/city/B38/placement.md). Compare this single red tree to the B37 wall-control closePlant pair. Is its crown red or still black by day and at night? No other plants changed.

```sh
node chunk/look.mjs wall chunk/shots/city/B38/red pages=/tmp/astra-b38/leaves/red-eBMjLf/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 closePlant-day,31.498988057962624,11.15,7406.047749554261,0,12,5,48,day closePlant-night,31.498988057962624,11.15,7406.047749554261,0,12,5,48,night
```

**T-090** · [The original six beams, five-light test and proposed six](chunk/shots/city/B38/metrics.md). Judge viaductDay and viaductNight at the original eye, then the counter, deck, east pier and Press door. Check for flecks along the deck underside. No crossing works yet.

```sh
node chunk/look.mjs city chunk/shots/city/B38/before pages=/tmp/astra-b29/island/trial-ulc26p/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 viaductDay,64.3981315726865,11.72,6843.77832101658,0,32,-7,55,day counter-day,61.03,11.94,6813.86,0,4,1,59,day bench-day,60.11,11.94,6800.12,0,181,0,59,day eastPier-day,90,12.15,6830,0,-114,-4,72,day deckGrazing-day,54,16.35,6840,0,0,-8,72,day pressEntry-day,115,11.78,6904,0,66,-4,73,day viaductNight,64.3981315726865,11.72,6843.77832101658,0,32,-7,55,night counter-night,61.03,11.94,6813.86,0,4,1,59,night bench-night,60.11,11.94,6800.12,0,181,0,59,night eastPier-night,90,12.15,6830,0,-114,-4,72,night deckGrazing-night,54,16.35,6840,0,0,-8,72,night pressEntry-night,115,11.78,6904,0,66,-4,73,night
node chunk/look.mjs city chunk/shots/city/B38/trial pages=/tmp/astra-b38/island/study-tkPIQT/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 viaductDay,64.3981315726865,11.72,6843.77832101658,0,32,-7,55,day counter-day,61.03,11.94,6813.86,0,4,1,59,day bench-day,60.11,11.94,6800.12,0,181,0,59,day eastPier-day,90,12.15,6830,0,-114,-4,72,day deckGrazing-day,54,16.35,6840,0,0,-8,72,day pressEntry-day,115,11.78,6904,0,66,-4,73,day viaductNight,64.3981315726865,11.72,6843.77832101658,0,32,-7,55,night counter-night,61.03,11.94,6813.86,0,4,1,59,night bench-night,60.11,11.94,6800.12,0,181,0,59,night eastPier-night,90,12.15,6830,0,-114,-4,72,night deckGrazing-night,54,16.35,6840,0,0,-8,72,night pressEntry-night,115,11.78,6904,0,66,-4,73,night
```

**T-099 vehicles** · Only after the other commands finish and gate/starts.json confirms portalLaunch at slot 37. If different, report the slot. Run alone.

```sh
node chunk/play.mjs /tmp/astra-b38/portal/market-0j1hZ5/pages /tmp/astra-b38/play wall scout,crawl,strike,prowl,rover,dash,valkyrie,car,vacuum,delivery,palm,taxi 37
```

Next independent work is the T-094 light test setup. No timing until Kenny confirms quiet power. Keep Cloud Towers on hold and Coastal City in planning.

# B37 · 28 December · Gate accepted as blocks, market needs the other side

[Review](../Plan/collab/reviews/2026-12-28-2210-wall.md) · [Gate and flight counts](chunk/shots/wall/B37/metrics.md) · [Twelve matched foliage pairs](chunk/shots/city/B37/counts.md).

Keep the grouped frontage and the gate. The east loading bay needs light at night. The extra 29 calls at obliqueFull are explained by breaks in the surviving low-rise rows and one new market group. Main calls agree in all twelve foliage pairs. City rain, Monument and Old Town pass visual review. Garrison plants stay black in both builds.

Next test west dawn against the actual approach plots, build the second market face and investigate the Garrison plant colour. The interchange lights are staged separately. Timing still waits for quiet power confirmation from Kenny. No publication. Cloud Towers and Coastal City remain held.

# B37 · 28 December · T-099 gate and market strip with T-100 close foliage

No timing in this batch. Please run from capital, at most two pages at a time. Local Chrome cannot launch here. Page hashes, camera lists, route steps and script checks pass. Record the four geometry passes separately. Please judge quality, motion and whether the cost will scale before extending either study.

**Garrison** · [Gate and strip evidence](chunk/shots/wall/B37/metrics.md). Compare the right wing to B35 and B36. Score mouth, eastExit and both courts as blocks. The 100.5 m sliver is now a 34.5 m kitchen tenement. Check it in marketFront. Compare single to gate at all four market cameras, including marketAlley. Both capture the same 95 m street flight at night. Gate adds the 90 m passage flight. These are private strips only. The full approach, west sunlight, neon, solid, overlap and all vehicles follow with the market.

```sh
node chunk/look.mjs wall chunk/shots/wall/B37/prior pages=/tmp/astra-b36/portal/gate-TXdD85/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 marketFront-day,-251,68,7144,0,1,45,72,day marketWalk-day,-302,11.65,7111.7,0,-79,-9,70,day marketAlley-day,-256.3,11.65,7113,0,0,-8,65,day marketEnd-day,-201,12.2,7115,0,79,-6,65,day marketFront-night,-251,68,7144,0,1,45,72,night marketWalk-night,-302,11.65,7111.7,0,-79,-9,70,night marketAlley-night,-256.3,11.65,7113,0,0,-8,65,night marketEnd-night,-201,12.2,7115,0,79,-6,65,night
node chunk/look.mjs wall chunk/shots/wall/B37/single pages=/tmp/astra-b37/portal/single-Enpakc/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 profile=portalFlight marketFront-day,-251,68,7144,0,1,45,72,day marketWalk-day,-302,11.65,7111.7,0,-79,-9,70,day marketAlley-day,-256.3,11.65,7113,0,0,-8,65,day marketEnd-day,-201,12.2,7115,0,79,-6,65,day marketFront-night,-251,68,7144,0,1,45,72,night marketWalk-night,-302,11.65,7111.7,0,-79,-9,70,night marketAlley-night,-256.3,11.65,7113,0,0,-8,65,night marketEnd-night,-201,12.2,7115,0,79,-6,65,night
node chunk/look.mjs wall chunk/shots/wall/B37/gate pages=/tmp/astra-b37/portal/gate-FhrFYO/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 profile=portalFlight obliqueFull-day,355,240,6740,0,128,11,51,day mouth-day,2,13.5,7317,0,0,-17,65,day west-day,-110,11.65,7145,0,220,-15,68,day east-day,107,11.65,7141,0,31,-21,68,day westTop-day,-87.85,19.15,7160.63,0,218,4,72,day eastExit-day,107,12,7106,0,0,-2,74,day crossExit-day,107,11.65,7103,0,41,-3,73,day eastBay-day,107,11.65,7093,0,-50,-3,72,day marketFront-day,-251,68,7144,0,1,45,72,day marketWalk-day,-302,11.65,7111.7,0,-79,-9,70,day marketAlley-day,-256.3,11.65,7113,0,0,-8,65,day marketEnd-day,-201,12.2,7115,0,79,-6,65,day obliqueFull-night,355,240,6740,0,128,11,51,night mouth-night,2,13.5,7317,0,0,-17,65,night west-night,-110,11.65,7145,0,220,-15,68,night east-night,107,11.65,7141,0,31,-21,68,night westTop-night,-87.85,19.15,7160.63,0,218,4,72,night eastExit-night,107,12,7106,0,0,-2,74,night crossExit-night,107,11.65,7103,0,41,-3,73,night eastBay-night,107,11.65,7093,0,-50,-3,72,night marketFront-night,-251,68,7144,0,1,45,72,night marketWalk-night,-302,11.65,7111.7,0,-79,-9,70,night marketAlley-night,-256.3,11.65,7113,0,0,-8,65,night marketEnd-night,-201,12.2,7115,0,79,-6,65,night
```

**Foliage** · [Close framing and the wet switch](chunk/shots/city/B37/metrics.md). Verify near foliage fills at least a fifth of each picture, day and night. The Monument park uses a custom mesh so also check the tagged street planting. Compare rain at paper20 and paper55 against the control. Do pale patches clear while leaves still look wet? All earlier accepted pairs stay closed. The separate timing profiles are held until Kenny confirms quiet power.

```sh
node chunk/look.mjs wall chunk/shots/city/B37/wall-control pages=/tmp/astra-b35/leaves/control-rqEf6S/pages seed=8 size=1920x1080 passes=1 fixed=1 rain=off closePlant-day,31.498988057962624,11.15,7406.047749554261,0,12,5,48,day closePlant-night,31.498988057962624,11.15,7406.047749554261,0,12,5,48,night
node chunk/look.mjs wall chunk/shots/city/B37/wall-trial pages=/tmp/astra-b35/leaves/pair-rKTsPE/pages seed=8 size=1920x1080 passes=1 fixed=1 rain=off closePlant-day,31.498988057962624,11.15,7406.047749554261,0,12,5,48,day closePlant-night,31.498988057962624,11.15,7406.047749554261,0,12,5,48,night
node chunk/look.mjs monument chunk/shots/city/B37/monument-control pages=/tmp/astra-b35/leaves/control-rqEf6S/pages seed=8 size=1920x1080 passes=1 fixed=1 rain=off parkTree-day,-32.29999923706055,14.770000076293945,7645.2998046875,0,270,-24,34,day closePlant-day,-383.8999877929688,11.15,7541,0,90,5,48,day parkTree-night,-32.29999923706055,14.770000076293945,7645.2998046875,0,270,-24,34,night closePlant-night,-383.8999877929688,11.15,7541,0,90,5,48,night
node chunk/look.mjs monument chunk/shots/city/B37/monument-trial pages=/tmp/astra-b35/leaves/pair-rKTsPE/pages seed=8 size=1920x1080 passes=1 fixed=1 rain=off parkTree-day,-32.29999923706055,14.770000076293945,7645.2998046875,0,270,-24,34,day closePlant-day,-383.8999877929688,11.15,7541,0,90,5,48,day parkTree-night,-32.29999923706055,14.770000076293945,7645.2998046875,0,270,-24,34,night closePlant-night,-383.8999877929688,11.15,7541,0,90,5,48,night
node chunk/look.mjs oldtown chunk/shots/city/B37/oldtown-control pages=/tmp/astra-b35/leaves/control-rqEf6S/pages seed=8 size=1920x1080 passes=1 fixed=1 rain=off closePlant-day,-78.38800689266239,11.450000190734864,6661.046008895715,0,20,9,48,day closePlant-night,-78.38800689266239,11.450000190734864,6661.046008895715,0,20,9,48,night
node chunk/look.mjs oldtown chunk/shots/city/B37/oldtown-trial pages=/tmp/astra-b35/leaves/pair-rKTsPE/pages seed=8 size=1920x1080 passes=1 fixed=1 rain=off closePlant-day,-78.38800689266239,11.450000190734864,6661.046008895715,0,20,9,48,day closePlant-night,-78.38800689266239,11.450000190734864,6661.046008895715,0,20,9,48,night
node chunk/look.mjs city chunk/shots/city/B37/rain-control pages=/tmp/astra-b35/leaves/control-rqEf6S/pages seed=8 size=1920x1080 passes=1 fixed=1 rain=on paper20-day,177.02692386413236,11.82,6807.0789186118245,0,86.7234,-5,58,day paper55-day,142.14579062636398,11.82,6809.961026182518,0,86.7234,-5,58,day paper20-night,177.02692386413236,11.82,6807.0789186118245,0,86.7234,-5,58,night paper55-night,142.14579062636398,11.82,6809.961026182518,0,86.7234,-5,58,night
node chunk/look.mjs city chunk/shots/city/B37/rain-trial pages=/tmp/astra-b35/leaves/no-reflection-RyJBiS/pages seed=8 size=1920x1080 passes=1 fixed=1 rain=on paper20-day,177.02692386413236,11.82,6807.0789186118245,0,86.7234,-5,58,day paper55-day,142.14579062636398,11.82,6809.961026182518,0,86.7234,-5,58,day paper20-night,177.02692386413236,11.82,6807.0789186118245,0,86.7234,-5,58,night paper55-night,142.14579062636398,11.82,6809.961026182518,0,86.7234,-5,58,night
```

**Next** · Survey the six interchange lights for T-090. Use the strip verdict for Portal market. Restore west court dawn light and compare neon. No shared shader rollout or publishing. Coastal City and Cloud Towers remain held.

# B36 · 28 December · Courts accepted and City pilot closed

[Claude review](../Plan/collab/reviews/2026-12-28-2153-wall.md) · [Gate counts](chunk/shots/wall/B36/counts.md) · [City counts and both flights](chunk/shots/city/B36/counts.md).

The gate still needs a setback with structural support and two openings along the east exit. The City pilot passed all twelve vehicles from slot 239. Keep the street private until T-094 and T-100 pass. The car crossing remains with T-096.

Next restore the right side of the arch and open the passage, compare the same 100 m of market in two groupings, and send close foliage and rain tests. Timing awaits Kenny’s confirmation of a quiet machine. Coastal City and publication remain on hold.

# B36 · 28 December · T-099 courts and T-092 shop ready for review

No timing in this batch. Private pages checked by digest. Local Chrome aborts on startup. Please run the commands below from capital. At most two look pages together. Run play alone. Record the four geometry passes separately. Judge the pictures, value of the extra work and suitability for repetition. Clean timing waits for confirmation of a quiet machine.

**Garrison** · [Matched courts](chunk/shots/wall/B36/courts.jpg) · [Measurements](chunk/shots/wall/B36/metrics.md). Please score the two courts, both ends of the passage, the west stair destination and east supports at the mouth as blocks. Confirm the approved two obliques. The dawn miss belongs to the approach plots in the next market test.

```sh
node chunk/look.mjs wall chunk/shots/wall/B36/gate pages=/tmp/astra-b36/portal/gate-TXdD85/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 oblique-day,313,232,6786,0,128,14,46,day obliqueFull-day,355,240,6740,0,128,11,51,day mouth-day,2,13.5,7317,0,0,-17,65,day west-day,-110,11.65,7145,0,220,-15,68,day east-day,107,11.65,7141,0,31,-21,68,day westTop-day,-87.85,19.15,7160.63,0,218,4,72,day eastExit-day,107,12,7106,0,0,-2,74,day oblique-night,313,232,6786,0,128,14,46,night obliqueFull-night,355,240,6740,0,128,11,51,night mouth-night,2,13.5,7317,0,0,-17,65,night west-night,-110,11.65,7145,0,220,-15,68,night east-night,107,11.65,7141,0,31,-21,68,night westTop-night,-87.85,19.15,7160.63,0,218,4,72,night eastExit-night,107,12,7106,0,0,-2,74,night west-dawn,-110,11.65,7145,0,220,-15,68,dawn sunFloor-dawn,-93,15.8,7146,0,15,36,73,dawn
```

**City** · [Shop and approach evidence](chunk/shots/city/B36/metrics.md). Score all seven points at kiln and paper40 against B31. Check c09 and paper20, the print at human scale and the last bend at night. Each flight saves all 401 pass counts and 21 photos for a contact sheet. Confirm paperStart at 239 before play. Please flag any light leak or pop. Keep leaf shading separate in T-100.

```sh
node chunk/look.mjs city chunk/shots/city/B36/shop pages=/tmp/astra-b36/kiln/shop-aS3Nvq/pages seed=8 size=1920x1080 passes=1 fixed=1 rain=off starts=paperStart c09-day,196.959,11.82,6805.432,0,86.7234,-5,58,day paper40-day,157.0948477282647,11.82,6808.72583722365,0,86.7234,-5,58,day paper20-day,177.02692386413236,11.82,6807.0789186118245,0,86.7234,-5,58,day kiln-day,155.117373060146,11.69,6804.223383011007,0,5,7,87,day bakeryPrint-day,164.39590444178114,11.86,6799.693950883244,0,94.7234,2,55,day clayPrint-day,151.95936597149657,11.83,6800.370346386727,0,94.7234,1,58,day blueSign-day,156.20837480634182,11.65,6812.8127144861455,0,4.7234,-23,58,day c09-night,196.959,11.82,6805.432,0,86.7234,-5,58,night paper40-night,157.0948477282647,11.82,6808.72583722365,0,86.7234,-5,58,night paper20-night,177.02692386413236,11.82,6807.0789186118245,0,86.7234,-5,58,night kiln-night,155.117373060146,11.69,6804.223383011007,0,5,7,87,night bakeryPrint-night,164.39590444178114,11.86,6799.693950883244,0,94.7234,2,55,night clayPrint-night,151.95936597149657,11.83,6800.370346386727,0,94.7234,1,58,night blueSign-night,156.20837480634182,11.65,6812.8127144861455,0,4.7234,-23,58,night
node chunk/look.mjs city chunk/shots/city/B36/flight-day pages=/tmp/astra-b36/kiln/shop-aS3Nvq/pages seed=8 size=1920x1080 passes=1 fixed=1 rain=off profile=paperFlight c09-day,196.959,11.82,6805.432,0,86.7234,-5,58,day
node chunk/look.mjs city chunk/shots/city/B36/flight-night pages=/tmp/astra-b36/kiln/shop-aS3Nvq/pages seed=8 size=1920x1080 passes=1 fixed=1 rain=off profile=paperFlight c09-night,196.959,11.82,6805.432,0,86.7234,-5,58,night
node chunk/play.mjs /tmp/astra-b36/kiln/shop-aS3Nvq/pages /tmp/astra-b36/play city scout,crawl,strike,prowl,rover,dash,valkyrie,car,vacuum,delivery,palm,taxi 239
```

**Next** · Measure three close foliage views and isolate wet reflections. Test both submissions for the Portal market strip. Recheck dawn and neon with the changed approach. Kenny's quiet power confirmation is outstanding. Coastal City and publication remain on hold.

# B35 · 28 December · Gate outline passed, courts and wet leaves to revise

[Review](../Plan/collab/reviews/2026-12-28-2138-wall.md) · [Gate pairs and main counts](chunk/shots/wall/B35/metrics.md) · [Foliage pairs](chunk/shots/city/B35/metrics.md) · [Pass counts](chunk/shots/city/B35/counts.md)

T-099 keeps the outline, arch and west exit. Next connect both passages and the upper stair, support the east setbacks, then test one market strip before scaling it. Main calls fell 27 at oblique, 25 at obliqueFull, seven at the mouth, 188 at west and four at east. Timing remains unverified.

T-100 keeps the accepted pairs. Check near leaves in Garrison, Monument and Old Town, then test a separate wet reflection switch. The three-switch timing needs dry and rainy runs on a verified quiet, powered Mac. No shared change.

# B35 · 28 December · T-099 gate shape and T-100 library pairs ready for review

**T-099, shape only.** [Overlay](chunk/shots/wall/B35/outline-gate.png) · [First and revised masses](chunk/shots/wall/B35/sheet.jpg) · [Measured changes](chunk/shots/wall/B35/metrics.md). Please score oblique, obliqueFull, mouth, west and east as blocks, day and night. Check the stair, far end of the passage and old floating fittings. The market awaits your shape decision. The west court still has no direct dawn sun with the old approach. The revised gate alone clears 54.4%. Please compare main counts with B33/control and B34/control for obliqueFull. The new camera counters include actual retired fittings. No timing in this batch.

From capital

```sh
node chunk/look.mjs wall chunk/shots/wall/B35/gate pages=/tmp/astra-b35/portal/gate-P1LEUc/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 oblique-day,313,232,6786,0,128,14,46,day obliqueFull-day,355,240,6740,0,128,11,51,day mouth-day,2,13.5,7317,0,0,-17,65,day west-day,-110,11.65,7145,0,220,-15,68,day east-day,107,11.65,7141,0,31,-21,68,day oblique-night,313,232,6786,0,128,14,46,night obliqueFull-night,355,240,6740,0,128,11,51,night mouth-night,2,13.5,7317,0,0,-17,65,night west-night,-110,11.65,7145,0,220,-15,68,night east-night,107,11.65,7141,0,31,-21,68,night west-dawn,-110,11.65,7145,0,220,-15,68,dawn sunFloor-dawn,-93,15.8,7146,0,15,36,73,dawn
```

**T-100.** [Shader startup and rain hypothesis](chunk/shots/city/B35/metrics.md). Exact look commands from capital in two parts. Please run [part 1, day](chunk/shots/city/B35/day.md) and [part 2, night](chunk/shots/city/B35/night.md). If time runs short, keep completed pairs and say which remain. [Four rain pictures](chunk/shots/city/B35/rain.md) test the pale centre tree. The flight already passed. The timing command stays parked until Kenny confirms quiet AC operation. No shared changes.

# B34 · 28 December · REVISE · Gate shape and retained surfaces

[Review](../Plan/collab/reviews/2026-12-28-2107-wall.md) · [Gate pairs and call diagnosis](chunk/shots/wall/B34/metrics.md) · [Leaf flight](chunk/shots/city/B34/metrics.md)

Claude accepted the City daylight flight. T-100 continues with all 11 pages and the pale rain patches. Hold timing pending a quiet, powered machine. T-099 keeps the two courts, opening and low shops. Recover the broad stepped silhouette, break the arch walls, give the western walk a destination and remove orphaned fittings. Resolve the split submission cost before the market. Only after the gate passes may the test extend to the B33 approach plots at u 0–90, v 556–640. Check west ground sunlight at dawn and the night neon street.

# B34 · 28 December · Ready for first checkpoint review only · T-099 and T-100

**T-099 gate only, before adding the market.** [Geometry pairs](chunk/shots/wall/B34/sheet.jpg) · [Findings and proposed correction](chunk/shots/wall/B34/metrics.md). Compare to [B33 control](chunk/shots/wall/B33/control). All existing eyes are unchanged. Below are just the extra control eyes and the new private gate. Judge oblique, obliqueFull, mouth, west, east and west dawn. Decide whether to carry this shape into the market or revise it.

**Dawn test failed twice.** The west ground is shaded even after opening the court. The new massing clears 794 rays, but every one hits an existing block outside the permitted crop. [Measured blockers](chunk/shots/wall/B34/solar.json) sit at u 8–48, v 572–640. Please decide whether I can include the B33 buildings between u 0 and 90 down to the next street at v 556 in the market trial to resolve this. No market change installed yet. No Step 3 pass requested.

From capital, at most two picture runs together. Please use look directly.

```sh
node chunk/look.mjs wall chunk/shots/wall/B34/control pages=/tmp/astra-b33/portal/control seed=8 size=1920x1080 rain=off passes=1 fixed=1 obliqueFull-day,355,240,6740,0,128,11,51,day obliqueFull-night,355,240,6740,0,128,11,51,night sunFloor-dawn,-93,15.8,7146,0,15,36,73,dawn
node chunk/look.mjs wall chunk/shots/wall/B34/gate pages=/tmp/astra-b34/portal/gate-JHQKfr/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 oblique-day,313,232,6786,0,128,14,46,day obliqueFull-day,355,240,6740,0,128,11,51,day mouth-day,2,13.5,7317,0,0,-17,65,day west-day,-110,11.65,7145,0,220,-15,68,day east-day,107,11.65,7141,0,31,-21,68,day oblique-night,313,232,6786,0,128,14,46,night obliqueFull-night,355,240,6740,0,128,11,51,night mouth-night,2,13.5,7317,0,0,-17,65,night west-night,-110,11.65,7145,0,220,-15,68,night east-night,107,11.65,7141,0,31,-21,68,night west-dawn,-110,11.65,7145,0,220,-15,68,dawn sunFloor-dawn,-93,15.8,7146,0,15,36,73,dawn
```

**T-100 first step.** [Flight and timing](chunk/shots/city/B34/metrics.md) are now built into look. Please compare both flights. The cross-biome portion and rain analysis follow separately.

```sh
node chunk/look.mjs city chunk/shots/city/B34/move-control profile=leafFlight pages=/tmp/astra-b30/lamps/evening-DUZN7C/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 paper60-day,137.1627715923971,11.82,6810.372755835475,0,86.7234,-5,58,day
node chunk/look.mjs city chunk/shots/city/B34/move-new profile=leafFlight pages=/tmp/astra-b33/leaves/pair-RjNsmS/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 paper60-day,137.1627715923971,11.82,6810.372755835475,0,86.7234,-5,58,day
```

**Last and alone, only if clean.** Power reports AC but the battery is discharging and my session cannot inspect competing processes. Please skip if you cannot verify a quiet, plugged-in machine without leftover headless jobs. No speed claim without that check. Either way the new timing command is ready.

```sh
node chunk/look.mjs city chunk/shots/city/B34/timing profile=leafTiming pages=/tmp/astra-b33/leaves/pair-RjNsmS/pages seed=8 size=1920x1080 rain=off sample=1 paper20-day,177.02692386413236,11.82,6807.0789186118245,0,86.7234,-5,58,day
```

Continue both tasks after this checkpoint. No shared shader change, no release.

# B33 · 28 December · [Reviewed](../Plan/collab/reviews/2026-12-28-2057-wall.md)

T-098 passes Garrison Step 2. T-097 passes private pictures only. Control captured for T-099. First show the gate with both courts, both obliques and the mouth. T-100 needs dedicated look profiles. The reviewer can run look and play. The earlier pair launcher was unavailable. The 12 intermediate pairs are settled pictures only. Timings remain UNVERIFIED. Then T-092. Hold the rims pending T-101 and step down the remaining front edges before rollout.

## B33 original request

**T-098** · Please decide Garrison Step 2. [Joined map and enlarged market](chunk/shots/wall/B33/joined.png) · [Three sections](chunk/shots/wall/B33/sections.png) · [Homes per lift](chunk/shots/wall/B33/cores.png) · [Numbers, masks and reasons](chunk/shots/wall/B33/metrics.md). B in front, A behind. Median market plot 100.20 m². The east court gets day sun, the west gets dawn. A 5 m passage under a shop stops at the west court edge. The eastern walk bends under flat seven to miss a shaft. Six streets enter the works. Four long halls and eight reserved yards break the remote rows. All 14,622 plots clear streets, other plots and station. A separate lift serves the rim. 3D and live validation follow.

**T-097** · [Lighting proposal and biome list](chunk/shots/city/B33/metrics.md). Only the two signed near-leaf changes, on one private City page. No shared changes. Please check dark clumps at 20 and 30, the right edge at 55 and 60 and the moving comparison, then decide if this is suitable to test more widely. Local Chrome aborts on launch. Please run from capital. Each command owns its browser and server. Use at most two picture jobs together.

```sh
node chunk/audit/paper-pair-live.mjs control
node chunk/audit/paper-pair-live.mjs new
node chunk/audit/paper-pair-live.mjs rain-control
node chunk/audit/paper-pair-live.mjs rain-new
node chunk/audit/paper-pair-live.mjs move-control
node chunk/audit/paper-pair-live.mjs move-new
node chunk/audit/paper-evidence.mjs
```

This writes sheet.jpg, flight.jpg and passes.md in chunk/shots/city/B33. If a capture fails, please leave the failing mode and error. The two switches also run singly as turn or glint.

**T-099 in progress, control only.** Please record the existing Garrison before the private build, day then night and west dawn. [Control geometry](chunk/shots/wall/B33/control-geometry.jpg). The future court and gallery eyes look into old solids. Keep them fixed. No Step 3 decision yet.

```sh
node chunk/look.mjs wall chunk/shots/wall/B33/control pages=/tmp/astra-b33/portal/control seed=8 size=1920x1080 rain=off passes=1 fixed=1 oblique-day,313,232,6786,0,128,14,46,day mouth-day,2,13.5,7317,0,0,-17,65,day tunnel-day,-13,12.3,7071,0,181,-15,70,day west-day,-110,11.65,7145,0,220,-15,68,day east-day,107,11.65,7141,0,31,-21,68,day kitchens-day,-346,12.2,7110.35,0,-90,-9,58,day gallery-day,69.3,28.05,7120.9,0,97,4,71,day aerial-day,-96,495,7475,0,-6,49,64,day oblique-night,313,232,6786,0,128,14,46,night mouth-night,2,13.5,7317,0,0,-17,65,night tunnel-night,-13,12.3,7071,0,181,-15,70,night west-night,-110,11.65,7145,0,220,-15,68,night east-night,107,11.65,7141,0,31,-21,68,night kitchens-night,-346,12.2,7110.35,0,-90,-9,58,night gallery-night,69.3,28.05,7120.9,0,97,4,71,night aerial-night,-96,495,7475,0,-6,49,64,night west-dawn,-110,11.65,7145,0,220,-15,68,dawn
```

**Timing last, alone.** Only if on AC, quiet and free of other headless browsers or competing GPU work. Please check first, leave all other sessions alone and skip if in doubt. Use the following command alone, in a fresh browser. It measures the whole GPU span and CPU draw at fixed 1080p with the original untagged pipeline, both changes, then original again. Record off spread. No visible-play or performance pass requested.

```sh
pmset -g batt
ps -axo pid,pcpu,comm,args | grep -E '[h]eadless|[g]pu-process' | cut -c1-160
node chunk/audit/paper-pair-live.mjs timing
```

**Next** · T-099 only in the permitted market area, then T-092. No release. No new questions for Kenny.

# B32 · 28 December · [Reviewed](../Plan/collab/reviews/2026-12-28-2030-wall.md)

Claude chose B in front of the wall and A behind. Garrison step 2 awaits T-098. Continue the joined plan, T-099, then the switchable private leaf study. All 18 live City shots arrived at fixed 1080p. No timing verdict. No shared rollout or 3D approval.

## B32 original request

**K-01 · Please select A or B, or specify revisions before blockout.** [Existing](chunk/shots/wall/B32/existing.png) · [A](chunk/shots/wall/B32/plan-A.png) · [B](chunk/shots/wall/B32/plan-B.png) · [Market and quay A](chunk/shots/wall/B32/detail-A.png) · [Market and quay B](chunk/shots/wall/B32/detail-B.png) · [Checks, spreads, cost and plot ledger](chunk/shots/wall/B32/metrics.md). Open **/tmp/astra-b32/comparison.png** for all 16 equal-scale squares including the four real maps. That sheet stays out of Git.

**Kenny’s gate** · [A street and roofs](chunk/shots/wall/B32/gate-A.png) · [B street and roofs](chunk/shots/wall/B32/gate-B.png) · [Revised flat and galleries](chunk/shots/wall/B32/home.png) · [Court daylight](chunk/shots/wall/B32/sun.png). I favour A for the front grain and the two sunlit gardens. B gives the direct street from the dome. Both start with landing courts. The low shop row continues past the portals. The west well takes services. No new 3D. Confirm which area to prototype first.

**T-097 · [Leaf tests](chunk/shots/city/B32/metrics.md)**. All 60 City startup substitutions matched exactly once on each page, including the rain lookup that failed in B31. The glint test isolates the direct sun GGX contribution on grazing and back-facing close foliage. My Chrome cannot start in this session. Please run the following four commands from capital, at most two together, for pictures and draw records only. Each page captures day before night. Compare paper20 and paper30 with open and turn. Compare paper55 and paper60 with glint. Check the sunlit edge as well as the hanging clumps. Please keep the pictures for matched sheets. A switch proposal and isolated timing command follow the visual result if warranted.

```sh
node chunk/look.mjs city chunk/shots/city/B32/control pages=/tmp/astra-b30/lamps/evening-DUZN7C/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 paper20-day,177.02692386413236,11.82,6807.0789186118245,0,86.7234,-5,58,day paper30-day,167.06088579619853,11.82,6807.902377917738,0,86.7234,-5,58,day paper55-day,142.14579062636398,11.82,6809.961026182518,0,86.7234,-5,58,day paper60-day,137.1627715923971,11.82,6810.372755835475,0,86.7234,-5,58,day paper20-night,177.02692386413236,11.82,6807.0789186118245,0,86.7234,-5,58,night paper30-night,167.06088579619853,11.82,6807.902377917738,0,86.7234,-5,58,night
node chunk/look.mjs city chunk/shots/city/B32/open pages=/tmp/astra-b32/leaves/open-iIl4CW/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 paper20-day,177.02692386413236,11.82,6807.0789186118245,0,86.7234,-5,58,day paper30-day,167.06088579619853,11.82,6807.902377917738,0,86.7234,-5,58,day paper20-night,177.02692386413236,11.82,6807.0789186118245,0,86.7234,-5,58,night paper30-night,167.06088579619853,11.82,6807.902377917738,0,86.7234,-5,58,night
node chunk/look.mjs city chunk/shots/city/B32/turn pages=/tmp/astra-b32/leaves/turn-XzoVjB/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 paper20-day,177.02692386413236,11.82,6807.0789186118245,0,86.7234,-5,58,day paper30-day,167.06088579619853,11.82,6807.902377917738,0,86.7234,-5,58,day paper20-night,177.02692386413236,11.82,6807.0789186118245,0,86.7234,-5,58,night paper30-night,167.06088579619853,11.82,6807.902377917738,0,86.7234,-5,58,night
node chunk/look.mjs city chunk/shots/city/B32/glint pages=/tmp/astra-b32/leaves/glint-ooX6lG/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 paper20-day,177.02692386413236,11.82,6807.0789186118245,0,86.7234,-5,58,day paper30-day,167.06088579619853,11.82,6807.902377917738,0,86.7234,-5,58,day paper55-day,142.14579062636398,11.82,6809.961026182518,0,86.7234,-5,58,day paper60-day,137.1627715923971,11.82,6810.372755835475,0,86.7234,-5,58,day
```

**Next** · T-092 closing round from B31, then T-094 timings and T-090. No rollout. No new questions for Kenny.

**Parked experiment** · The current cross-library shader expectations cannot certify the frozen B30 copy. Its fixed shadow bias, sh1 wetness and Cloud Towers surface predate the three corresponding assertions. Keep the full current suite unchanged. For the private City probes use the original build hook on the target City shader, record every substitution and check the frozen shadow and rain terms. No cross-biome or live GPU pass claimed. An eventual shared change needs the current library suite and measured regression coverage.

# B31 · 28 December · [Reviewed](../Plan/collab/reviews/2026-12-28-2001-city.md)

Survey accepted. K-01 step 2 now leads B32. Follow with T-097, T-092 and the isolated T-094 light test. Keep the 3D gate, shared renderer and public build untouched. [Results](chunk/shots/city/B31/metrics.md) include the two failed rain substitutions, last-bend miss and strong light cutoff in the ceramics room.

## B31 request as submitted

**K-01 step 1, T-092 and T-097 probes.** T-094 timing follows separately. Local Chrome exited SIGABRT twice. Please run the following live checks from capital, at most two picture commands together. Run play alone. No timing from these runs. Keep live output in place for the comparisons. No public page or shared engine change.

- **K-01 step 1 only** · [Eight comparable samples](research/wall-survey.md), [measurements](chunk/shots/wall/B31/metrics.md) and [drawing](chunk/shots/wall/B31/sheet.jpg). Kenny added [tunnel housing feedback](../Plan/collab/K-01-GARRISON-REPLAN.md) after the previous review. Preserve the stepped profile, open courts, size real homes from their rooms and tie them to the neighbours. These two gate studies are preliminary. Both whole-city plans still follow. Keep the station approvals.
- **T-092** · [Checks and cost](chunk/shots/city/B31/metrics.md). Compare [B30](chunk/shots/city/B30/new) with the new views and the moving approaches. Check the road pools, deck, last bend, blue sign at 35 m, counter boards and the second shop. Two captures repeat the sunlit trees after intervening views on the same unchanged page. No tint edits. Confirm internal size, passes, B28 cap and all 12 at slot 239. The matched scans reproduce one remote car crossing in both, noted below.
- **T-097 diagnostic** · [Ray reconstruction](chunk/shots/city/B31/canopy.json) and [red comparison](chunk/shots/city/B31/leaves/red.jpg). At paper20 and paper30 the two close crowns were sampled entirely from behind. In the ID image green = 102102, magenta = 102103, amber = another close cutout. Compare B30 to A (open) and B (turn), each isolated from the shop and other test. Which restores the clumps? Both disposable. A proposal follows the picture evidence. Please do not approve a shader, street rollout or timing on this evidence.

### Street and shop

```sh
node chunk/look.mjs city chunk/shots/city/B31/new pages=/tmp/astra-b31/kiln/shop-XNPRWm/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 starts=paperStart c09-day,196.959,11.82,6805.432,0,86.7234,-5,58,day paper20-day,177.02692386413236,11.82,6807.0789186118245,0,86.7234,-5,58,day paper30-day,167.06088579619853,11.82,6807.902377917738,0,86.7234,-5,58,day paper40-day,157.0948477282647,11.82,6808.72583722365,0,86.7234,-5,58,day paper35-day,162.07786676223162,11.82,6808.3141075706935,0,86.7234,-5,58,day kiln-day,155.117373060146,11.69,6804.223383011007,0,5,7,87,day paper55-day,142.14579062636398,11.82,6809.961026182518,0,86.7234,-5,58,day paper60-day,137.1627715923971,11.82,6810.372755835475,0,86.7234,-5,58,day paper10-day,186.99296193206618,11.82,6806.255459305912,0,86.7234,-5,58,day paper55b-day,142.14579062636398,11.82,6809.961026182518,0,86.7234,-5,58,day paper60b-day,137.1627715923971,11.82,6810.372755835475,0,86.7234,-5,58,day
node chunk/look.mjs city chunk/shots/city/B31/new pages=/tmp/astra-b31/kiln/shop-XNPRWm/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 c09-night,196.959,11.82,6805.432,0,86.7234,-5,58,night paper20-night,177.02692386413236,11.82,6807.0789186118245,0,86.7234,-5,58,night paper30-night,167.06088579619853,11.82,6807.902377917738,0,86.7234,-5,58,night paper40-night,157.0948477282647,11.82,6808.72583722365,0,86.7234,-5,58,night paper35-night,162.07786676223162,11.82,6808.3141075706935,0,86.7234,-5,58,night kiln-night,155.117373060146,11.69,6804.223383011007,0,5,7,87,night
```

### Extra B30 control eyes and live ID check

```sh
node chunk/look.mjs city /tmp/astra-b31/control pages=/tmp/astra-b30/lamps/evening-DUZN7C/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 paper35-day,162.07786676223162,11.82,6808.3141075706935,0,86.7234,-5,58,day paper35-night,162.07786676223162,11.82,6808.3141075706935,0,86.7234,-5,58,night kiln-day,155.117373060146,11.69,6804.223383011007,0,5,7,87,day kiln-night,155.117373060146,11.69,6804.223383011007,0,5,7,87,night paper55-day,142.14579062636398,11.82,6809.961026182518,0,86.7234,-5,58,day paper55-night,142.14579062636398,11.82,6809.961026182518,0,86.7234,-5,58,night paper60-day,137.1627715923971,11.82,6810.372755835475,0,86.7234,-5,58,day paper60-night,137.1627715923971,11.82,6810.372755835475,0,86.7234,-5,58,night
node chunk/look.mjs city chunk/shots/city/B31/leaves/id pages=/tmp/astra-b31/leaves/id-JeogYu/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 paper20-day,177.02692386413236,11.82,6807.0789186118245,0,86.7234,-5,58,day paper30-day,167.06088579619853,11.82,6807.902377917738,0,86.7234,-5,58,day
```

### Two independent occlusion trials

```sh
node chunk/look.mjs city chunk/shots/city/B31/leaves/open pages=/tmp/astra-b31/leaves/open-ebbV5I/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 paper20-day,177.02692386413236,11.82,6807.0789186118245,0,86.7234,-5,58,day paper20-night,177.02692386413236,11.82,6807.0789186118245,0,86.7234,-5,58,night paper30-day,167.06088579619853,11.82,6807.902377917738,0,86.7234,-5,58,day paper30-night,167.06088579619853,11.82,6807.902377917738,0,86.7234,-5,58,night
node chunk/look.mjs city chunk/shots/city/B31/leaves/turn pages=/tmp/astra-b31/leaves/turn-XXqN9p/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 paper20-day,177.02692386413236,11.82,6807.0789186118245,0,86.7234,-5,58,day paper20-night,177.02692386413236,11.82,6807.0789186118245,0,86.7234,-5,58,night paper30-day,167.06088579619853,11.82,6807.902377917738,0,86.7234,-5,58,day paper30-night,167.06088579619853,11.82,6807.902377917738,0,86.7234,-5,58,night
```

### Corrected flight · control

```sh
node chunk/look.mjs city /tmp/astra-b31/control-day pages=/tmp/astra-b30/lamps/evening-DUZN7C/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 profile=paperFlight c09-day,196.959,11.82,6805.432,0,86.7234,-5,58,day
node chunk/look.mjs city /tmp/astra-b31/control-night pages=/tmp/astra-b30/lamps/evening-DUZN7C/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 profile=paperFlight c09-night,196.959,11.82,6805.432,0,86.7234,-5,58,night
```

### Corrected flight · trial

```sh
node chunk/look.mjs city /tmp/astra-b31/trial-day pages=/tmp/astra-b31/kiln/shop-XNPRWm/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 profile=paperFlight c09-day,196.959,11.82,6805.432,0,86.7234,-5,58,day
node chunk/look.mjs city /tmp/astra-b31/trial-night pages=/tmp/astra-b31/kiln/shop-XNPRWm/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 profile=paperFlight c09-night,196.959,11.82,6805.432,0,86.7234,-5,58,night
```

### Fleet alone

```sh
node chunk/play.mjs /tmp/astra-b31/kiln/shop-XNPRWm/pages /tmp/astra-b31/play city scout,crawl,strike,prowl,rover,dash,valkyrie,car,vacuum,delivery,palm,taxi 239
```

# B902 · T-092 diagnostic reviewed · 28 December

**[Reviewed](../Plan/collab/reviews/2026-12-28-1937-city.md).** Two local Chrome attempts aborted with SIGABRT, including a single frame. Please render the disposable red test from capital and check whether the black upper-left leaves at paper20 and paper30 respond. The [probe](chunk/audit/paper-red.mjs) changes only tint on crowns 102102 and 102103 of the B30 page. Compare with [B30](chunk/shots/city/B30/new). Keep the pictures in the indicated folder so I can inspect the pixels. No timings or sign-off needed. T-092 and K-01 are still in progress for B31. Please keep the board order.

```sh
node chunk/look.mjs city /tmp/astra-b31/red/live pages=/tmp/astra-b31/red/probe-kkplc9/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 paper20-day,177.02692386413236,11.82,6807.0789186118245,0,86.7234,-5,58,day paper20-night,177.02692386413236,11.82,6807.0789186118245,0,86.7234,-5,58,night paper30-day,167.06088579619853,11.82,6807.902377917738,0,86.7234,-5,58,day paper30-night,167.06088579619853,11.82,6807.902377917738,0,86.7234,-5,58,night
```

# B30 · Paper and Ink lighting, keeper entrance and two independent tests · 28 December

**[B30 reviewed](../Plan/collab/reviews/2026-12-28-1925-city.md) · Garrison blockouts accepted, Paper and Ink needs another pass.** All 12 Garrison launches passed. See [entrance](chunk/shots/wall/B30/metrics.md) and [street](chunk/shots/city/B30/metrics.md). Nine of 88 steps are signed off after reopening Garrison layout. Cloud Towers is on hold. No public files changed.

**Next up for B31**

1. [K-01](../Plan/collab/K-01-GARRISON-REPLAN.md) and T-092 share first priority. Measure four real districts and the existing front city, valley and slopes. Plans and sections only. Preserve the station and landmarks.
2. T-092 · Start from the B30 evening build below. Diagnose black crowns on a disposable copy, restore road light without deck spill, print the menus, dim the blue sign and replace the duplicate bakery. Use the corrected approach below. Rerun the fleet for changes to contact shapes.
3. T-094 · Measure light bank growth before considering [a bounded list](research/near-lamps.md). T-090 has [a checked six-light inventory](research/viaduct-aim.md). Follow with T-095, T-093 and T-096 in board order. Hold the rain survey and all street rollout.

**Tests** · The first camera sweep passed through pier 13504. Use the new path for B31. The [clearance check](chunk/shots/city/B30/clearance.json) passes. The two moving commands below now use that corrected route on the B30 control. Use separate output folders for the trial. Claude confirmed power. The headless planting comparison lacked a verified quiet machine. It was parked, as was the failed arcade probe. All acceptance timings remain unverified. Decisions on asphalt, Coastal City after layout and release stay with Kenny.

### Archived B30 request · T-092, T-083, T-089

Local Chrome still exits SIGABRT. Please run from capital, one pair of picture commands at a time. All four page hashes checked. No shared engine, controls or published pages changed. Never use these concurrent runs for timings.

- **T-092** · [Deck rays, lighting and sunk samples](chunk/shots/city/B30/metrics.md). The second lamp alone reaches the bright lines. The revised optics miss the sampled deck and retain the pavement. Compare with B29 at c09 and paper40 and B29 paper20, both moods. Check canopy colour, menus and counter light. Judge the [one-page lamp proposal](research/near-lamps.md). No changed contact envelope. Keep the B29 live 12/12 at 239. Please inspect the two 100 m approaches from 0 to 100 every 5 m. These run 401 poses each and save 21 JPEGs in each temporary folder.
- **T-083** · [Post and desk](chunk/shots/wall/B30/metrics.md). Compare B29/new and station B28/new. Direct desk ray clears. The hatch on pier 77005 and the desk each have a real light. Verify the entrance, Cross and desk by day and night and four station pictures. Check the 3,052 entrance call limit.
- **T-089** · [Both tests](chunk/shots/city/B30/metrics.md). Commands below. No measured times claimed. Park timing until Kenny confirms mains power. No changes retained in the renderer.

**Next** · T-090 revise light only at the island, T-093 two plans and sections, T-087 rain after the street decision. Kenny retains Prowl on asphalt, Coastal City after layout and publication.

### Garrison pair

```sh
node chunk/look.mjs wall chunk/shots/wall/B30/new pages=/tmp/astra-b30/keeper/post-4aq3GR/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 studioEntry-day,155.94,12.42,5311.50,0,-163,6,80,day studioDesk-day,156.66,12.21,5313.62,0,121,8,76,day crossSeat,154.51,12.045,5316.36,0,17,0,58,day crossStand,154.51,12.5,5316.36,0,17,0,58,day exchangePlatform exchangeGround
node chunk/look.mjs wall chunk/shots/wall/B30/new pages=/tmp/astra-b30/keeper/post-4aq3GR/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 studioEntry-night,155.94,12.42,5311.50,0,-163,6,80,night studioDesk-night,156.66,12.21,5313.62,0,121,8,76,night crossSeatNight,154.51,12.045,5316.36,0,17,0,58,night crossStandNight,154.51,12.5,5316.36,0,17,0,58,night exchangeLink exchangeRoof
```

### City pair

```sh
node chunk/look.mjs city chunk/shots/city/B30/new pages=/tmp/astra-b30/lamps/evening-DUZN7C/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 c09-day,196.959,11.82,6805.432,0,86.7234,-5,58,day paper40-day,157.0948477282647,11.82,6808.72583722365,0,86.7234,-5,58,day paper10-day,186.99296193206618,11.82,6806.255459305912,0,86.7234,-5,58,day paper20-day,177.02692386413236,11.82,6807.0789186118245,0,86.7234,-5,58,day paper30-day,167.06088579619853,11.82,6807.902377917738,0,86.7234,-5,58,day
node chunk/look.mjs city chunk/shots/city/B30/new pages=/tmp/astra-b30/lamps/evening-DUZN7C/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 c09-night,196.959,11.82,6805.432,0,86.7234,-5,58,night paper40-night,157.0948477282647,11.82,6808.72583722365,0,86.7234,-5,58,night paper10-night,186.99296193206618,11.82,6806.255459305912,0,86.7234,-5,58,night paper20-night,177.02692386413236,11.82,6807.0789186118245,0,86.7234,-5,58,night paper30-night,167.06088579619853,11.82,6807.902377917738,0,86.7234,-5,58,night
```

### Moving pair

```sh
node chunk/look.mjs city /tmp/astra-b30/recheck-day pages=/tmp/astra-b30/lamps/evening-DUZN7C/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 profile=paperFlight c09-day,196.959,11.82,6805.432,0,86.7234,-5,58,day
node chunk/look.mjs city /tmp/astra-b30/recheck-night pages=/tmp/astra-b30/lamps/evening-DUZN7C/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 profile=paperFlight c09-night,196.959,11.82,6805.432,0,86.7234,-5,58,night
```

### Timing outcome

Both T-089 studies parked. See [the results and limits](chunk/shots/city/B30/metrics.md).

# B29 · Studio entrance, Paper and Ink, island light and test tools · 28 December

**[B29 decision](../Plan/collab/reviews/2026-12-28-1903-city.md) · REVISE.** T-091 passed. Both Dash modes catch the thin wall. The inherited Monument fault goes to T-013. T-092 trees approved and 12/12 live at 239. The print sheet and low panel stay. See [City](chunk/shots/city/B29/passes.md) and [Garrison](chunk/shots/wall/B29/passes.md) for counts. All 11 still await quiet runtime measurement. No step or published page changed.

**Next three for B30**

1. T-092 · On the B29 Paper page isolate the three lights one by one, fix daylight spill, shop and foliage lighting and capture the moving approach. Plan bounded local lights before any spread. Hold rain and the rest of City.
2. T-083 · B29 studio entrance only. Move the obstructing upper post, light the desk and give the opposite wall a service opening. Check Cross, the station, Prowl and Palm.
3. T-090 · Keep the sheet, re-aim island lighting at ground, deck and next pier, open the working side and mark the Press door. Hold kerbs and signals.

T-093 remains a flat proposal only. T-089 needs the second, separate 103-mesh diagnostic. Kenny’s confirmation of mains power is needed for timing, with a quiet machine. Prowl on asphalt, Coastal City beyond layout and publication stay with Kenny.

### B29 review request archive

**Ready for B29 review — T-083, T-092, T-090 (first light only), T-089 (commands) and T-091.** Each City test starts from the B28 private join. No shared engine or vehicle edits. Chrome still exits SIGABRT locally. Please run the following from capital serially and check internal dimensions and GPU errors. No publication. Rain waits for your c09 verdict.

- **T-083** · [Entrance](chunk/shots/wall/B29/metrics.md). Use the B28 new side as control. Lowering the partition opens 270 of 289 sightlines, but a post still clips the desk. Score the entrance and check both desk and Cross. If the desk is too hidden, decide whether to offset the upper post towards the ramp.
- **T-092** · [Pilot](research/paper-street.md) and [checks](chunk/shots/city/B29/metrics.md). Compare a single 100 m stretch and 40 m along it, day and night. Check green in shade, exploration, legibility, shadows and lighting. Require no increase in main triangles and at most 60 extra calls. Check button 239 before play. Report each failure. No rollout.
- **T-090** · [The light study](chunk/shots/city/B29/metrics.md) uses the B1 eye. Does the sheet read and does its light reach the ground, deck, piers and east route? Decide before the kerbs and signals. No crossing job.
- **T-091** · The [four-biome comparison](chunk/shots/city/B29/dash-scans.json) shows both broad City and Town clean. The 3 m limit left two local arcade runs incomplete. One skip each in Wall and Monument. Please judge the scanner separately from the inherited Monument lane wire.
- **T-089** · [Planting bound](chunk/shots/city/B29/metrics.md). Last command only if timing conditions can be verified. No use of concurrent timings.

### Live pictures and fleet

```sh
node chunk/look.mjs wall chunk/shots/wall/B29/new pages=/tmp/astra-b29/keeper/opening-MRs0UY/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 studioEntry-day,155.94,12.42,5311.50,0,-163,6,80,day studioEntry-night,155.94,12.42,5311.50,0,-163,6,80,night studioDesk-day,156.66,12.21,5313.62,0,121,8,76,day studioDesk-night,156.66,12.21,5313.62,0,121,8,76,night crossSeat,154.51,12.045,5316.36,0,17,0,58,day crossStand,154.51,12.5,5316.36,0,17,0,58,day crossSeatNight,154.51,12.045,5316.36,0,17,0,58,night crossStandNight,154.51,12.5,5316.36,0,17,0,58,night
node chunk/look.mjs city chunk/shots/city/B29/control pages=/tmp/astra-b28/linen/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 c09-day,196.959,11.82,6805.432,0,86.7234,-5,58,day c09-night,196.959,11.82,6805.432,0,86.7234,-5,58,night paper40-day,157.0948477282647,11.82,6808.72583722365,0,86.7234,-5,58,day paper40-night,157.0948477282647,11.82,6808.72583722365,0,86.7234,-5,58,night viaductDay,64.3981315726865,11.72,6843.77832101658,0,32,-7,55,day viaductNight,64.3981315726865,11.72,6843.77832101658,0,32,-7,55,night
node chunk/look.mjs city chunk/shots/city/B29/paper pages=/tmp/astra-b29/paper/trial-A7y6wy/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 starts=paperStart c09-day,196.959,11.82,6805.432,0,86.7234,-5,58,day c09-night,196.959,11.82,6805.432,0,86.7234,-5,58,night paper40-day,157.0948477282647,11.82,6808.72583722365,0,86.7234,-5,58,day paper40-night,157.0948477282647,11.82,6808.72583722365,0,86.7234,-5,58,night
node chunk/look.mjs city chunk/shots/city/B29/paper pages=/tmp/astra-b29/paper/trial-A7y6wy/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 paper10,186.99296193206618,11.82,6806.255459305912,0,86.7234,-5,58,day paper20,177.02692386413236,11.82,6807.078918611825,0,86.7234,-5,58,day paper30,167.06088579619853,11.82,6807.902377917738,0,86.7234,-5,58,day
node chunk/play.mjs /tmp/astra-b29/paper/trial-A7y6wy/pages /tmp/astra-b29/play-paper city scout,crawl,strike,prowl,rover,dash,valkyrie,car,vacuum,delivery,palm,taxi 239
node chunk/look.mjs city chunk/shots/city/B29/island pages=/tmp/astra-b29/island/trial-ulc26p/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 viaductDay,64.3981315726865,11.72,6843.77832101658,0,32,-7,55,day viaductNight,64.3981315726865,11.72,6843.77832101658,0,32,-7,55,night
```

### Isolated timing only

Skip if mains power or a quiet machine cannot be confirmed. Do not stop anyone else's processes. One command performs normal, planting omitted, normal in sequence. It is a diagnostic only. Record each block's CPU draw and GPU span medians and P95 plus the spread, or leave UNVERIFIED.

```sh
node chunk/look.mjs city chunk/shots/city/B29/plant pages=/tmp/astra-b29/plant/pages seed=8 size=1920x1080 rain=off sample=1 profile=plantLimit schoolair
```

**Next** · T-093 bakery and school survey and sections. Keep the rain commands in reserve until T-092 has been judged. No changes to the asphalt decision, Coastal City hold or publication.

# B28 · Linen Street, arcade cost and station rooms · 28 December

**Reviewed · [B28 decision](../Plan/collab/reviews/2026-12-28-1846-city.md).** T-085 and T-088 done. Intake passes, the studio entrance needs an opening. [Dry survey](research/quarter-scores.md) complete. Rain waits on c09. The capture request below is historical.

**Original request** · Private builds only. Local Chrome still aborts before rendering. Please use the existing review runner from capital, serially. Check true dimensions, GPU errors, separate passes and the two button IDs. No clean timing conditions established. Keep standalone SPEED-01 separate.

- **T-085** · [Linen Street](chunk/shots/city/B28/metrics.md). Confirm the new start shows the way to the door and run all 12 live in one go. Nothing else changed in City.
- **T-088** · [School draw list](chunk/shots/city/B28/school-draws.json) and explanation on the same page. All seven deltas reconcile. Please judge the 20-call constraint and what to test before any further rollout.
- **T-083** · [Keeper and intake](chunk/shots/wall/B28/metrics.md). The ramp passed before both rooms went in. Verify the four Cross views, the four station controls, and score both rooms from entry and desk by day and night on the five block criteria. Verify all 12 live from the station. No furnishing yet.
- **T-087** · After the launch review please take the 20 literal lines containing rain=off across [A](research/quarter-eyes/A.txt), [B](research/quarter-eyes/B.txt), [C](research/quarter-eyes/C.txt), [D](research/quarter-eyes/D.txt) and [E](research/quarter-eyes/E.txt) in capital/research/quarter-eyes. They cover 90 pictures, up to six per command. Leave the rain=on lines and the ranking for the next pass. If limited, note the last completed set.

### Live comparisons

Check lnStreet 216 and exchangeStart 36 in their respective starts.json before play. Stop on an ID mismatch. These captures are for pictures and counts. Please keep timing separate.

```sh
node chunk/look.mjs city chunk/shots/city/B28/old pages=/tmp/astra-b27/current/city/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 lnStreet
node chunk/look.mjs city chunk/shots/city/B28/new pages=/tmp/astra-b28/linen/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 starts=lnStreet lnStreet
node chunk/play.mjs /tmp/astra-b28/linen/pages /tmp/astra-b28/play-linen city scout,crawl,strike,prowl,rover,dash,valkyrie,car,vacuum,delivery,palm,taxi 216
node chunk/look.mjs wall chunk/shots/wall/B28/control pages=/tmp/astra-b28/blocks/paired-fleet/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 crossSeat,154.51,12.045,5316.36,0,17,0,58,day crossStand,154.51,12.5,5316.36,0,17,0,58,day crossSeatNight,154.51,12.045,5316.36,0,17,0,58,night crossStandNight,154.51,12.5,5316.36,0,17,0,58,night exchangePlatform exchangeGround exchangeLink exchangeRoof
node chunk/look.mjs wall chunk/shots/wall/B28/new pages=/tmp/astra-b28/blocks/ramp-fMF6hg/stage/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 starts=exchangeStart crossSeat,154.51,12.045,5316.36,0,17,0,58,day crossStand,154.51,12.5,5316.36,0,17,0,58,day crossSeatNight,154.51,12.045,5316.36,0,17,0,58,night crossStandNight,154.51,12.5,5316.36,0,17,0,58,night exchangePlatform exchangeGround exchangeLink exchangeRoof
node chunk/look.mjs wall chunk/shots/wall/B28/control pages=/tmp/astra-b28/blocks/paired-fleet/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 studioEntry-day,155.94,12.42,5311.50,0,-163,6,80,day studioEntry-night,155.94,12.42,5311.50,0,-163,6,80,night studioDesk-day,156.66,12.21,5313.62,0,121,8,76,day studioDesk-night,156.66,12.21,5313.62,0,121,8,76,night boothEntry-day,88.21,11.69,5303.36,0,-155,3,69,day boothEntry-night,88.21,11.69,5303.36,0,-155,3,69,night boothDesk-day,91.243,11.37,5306.459,0,-85.2,0,72,day boothDesk-night,91.243,11.37,5306.459,0,-85.2,0,72,night
node chunk/look.mjs wall chunk/shots/wall/B28/new pages=/tmp/astra-b28/blocks/ramp-fMF6hg/stage/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 studioEntry-day,155.94,12.42,5311.50,0,-163,6,80,day studioEntry-night,155.94,12.42,5311.50,0,-163,6,80,night studioDesk-day,156.66,12.21,5313.62,0,121,8,76,day studioDesk-night,156.66,12.21,5313.62,0,121,8,76,night boothEntry-day,88.21,11.69,5303.36,0,-155,3,69,day boothEntry-night,88.21,11.69,5303.36,0,-155,3,69,night boothDesk-day,91.243,11.37,5306.459,0,-85.2,0,72,day boothDesk-night,91.243,11.37,5306.459,0,-85.2,0,72,night
node chunk/play.mjs /tmp/astra-b28/blocks/ramp-fMF6hg/stage/pages /tmp/astra-b28/play-wall wall scout,crawl,strike,prowl,rover,dash,valkyrie,car,vacuum,delivery,palm,taxi 36
```

**Next** · T-090 print stall and light only, T-089 private planting diagnostic, T-091 scanner. Continue independent work while the pictures arrive. No publication.

# B27 · Joined City, Garrison desk and interchange · 28 December

**Ready for B27 review — T-085, T-083 (frame only), T-082, T-084 and T-086.** The world loop has resumed under Section 9B. Keep standalone SPEED-01 separate. No publication, shared renderer or control changes. My local Chrome process exited with SIGABRT before rendering for both look and play. Please run the commands below from capital. Approve only the demonstrated scope.

- **T-085** · [Joined City checks](chunk/shots/city/B27/metrics.md). Compare the matching controls with the combined build. Check the ceiling above the lamp, both panes and TIX goods at night. Preserve stage07. Give scores and primary camera calls and triangles per view. The earlier B27-hall and school sheets show B26. The Linen Street vacuum travelled 3.03 m in both local tests. Please reproduce live at the same start.
- **T-083** · [Cross desk](research/keeper-frame.md). Compare the matched control with the real frame from both heights by day and night. Judge bay 07, lit windows and the four station views. The rooms wait for this decision.
- **T-082** · [School and kitchen](research/ward-ledger.md). All 6,454 submissions reconcile. Both primary views were within the geometry thresholds. The HUD includes shadows. Please decide which costs to investigate.
- **T-084** · [Print stall plan and section](research/viaduct-plan.png), [day and night](chunk/shots/city/B27-viaduct/sheet.jpg), [Taipei precedents](research/viaduct-bases.md), [clearances](research/viaduct-fit.md). Decide on the crossing and hedge changes before 3D.
- **T-086** · [Dash replay](research/listen-dash.md) and [scan results](chunk/shots/city/B27/dash-scans.json). Valid placements clear the wall. The original start straddles it. Decide on the test-only correction.

**Next** · Resolve the City verdict, review Cross before building either room, then capture the [45 City angles](research/quarter-eyes.md) for T-087. Kenny retains the asphalt landing decision, Coastal City after layout and publication.

### Live comparisons

Run serially. Check the internal size, errors and separate passes. The two different City controls cover their respective cameras.

```sh
node chunk/look.mjs city chunk/shots/city/B27/hall pages=/tmp/astra-b27/current/hall/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 arcade10-day arcade10-night arcadeNear-day arcadeNear-night arcadeBend-day arcadeBend-night listenStreet-day listenStreet-night listenTix-day listenTix-night
node chunk/look.mjs city chunk/shots/city/B27/city pages=/tmp/astra-b27/current/city/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 starts=arcade10,schoolLane,lnStreet arcade10-day arcade10-night arcadeNear-day arcadeNear-night arcadeBend-day arcadeBend-night listenStreet-day listenStreet-night listenTix-day listenTix-night
node chunk/look.mjs city chunk/shots/city/B27/school pages=/tmp/astra-b27/current/school/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 stage07-day stage07-night schoolair schoolairNight schoolLane schoolLaneNight lnMain-day lnMain-night lnEntry-day lnEntry-night junction-day junction-night drumCourt-day drumCourt-night
node chunk/look.mjs city chunk/shots/city/B27/city pages=/tmp/astra-b27/current/city/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 stage07-day stage07-night schoolair schoolairNight schoolLane schoolLaneNight lnMain-day lnMain-night lnEntry-day lnEntry-night junction-day junction-night drumCourt-day drumCourt-night
node chunk/look.mjs wall chunk/shots/wall/B27-frame/paired-control pages=/tmp/astra-b27/frame/paired-control/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 crossSeat,154.51,12.045,5316.36,0,17,0,58,day crossStand,154.51,12.5,5316.36,0,17,0,58,day crossSeatNight,154.51,12.045,5316.36,0,17,0,58,night crossStandNight,154.51,12.5,5316.36,0,17,0,58,night
node chunk/look.mjs wall chunk/shots/wall/B27-frame/after-BCYNie pages=/tmp/astra-b27/frame/after-BCYNie/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 crossSeat,154.51,12.045,5316.36,0,17,0,58,day crossStand,154.51,12.5,5316.36,0,17,0,58,day crossSeatNight,154.51,12.045,5316.36,0,17,0,58,night crossStandNight,154.51,12.5,5316.36,0,17,0,58,night
node chunk/look.mjs wall chunk/shots/wall/B27-frame/station pages=/tmp/astra-b27/frame/after-BCYNie/pages seed=8 size=1920x1080 rain=off passes=1 fixed=1 exchangePlatform exchangeGround exchangeLink exchangeRoof
```

### Vehicle starts

Confirm lnStreet 216, schoolLane 217 and arcade10 223 in the new starts.json. Report any failures individually. The last command checks the original vacuum route on the matched control.

```sh
node chunk/play.mjs /tmp/astra-b27/current/city/pages /tmp/astra-b27/resumed/play-216a city scout,crawl,strike,prowl,rover,dash 216
node chunk/play.mjs /tmp/astra-b27/current/city/pages /tmp/astra-b27/resumed/play-216b city valkyrie,car,vacuum,delivery,palm,taxi 216
node chunk/play.mjs /tmp/astra-b27/current/city/pages /tmp/astra-b27/resumed/play-217a city scout,crawl,strike,prowl,rover,dash 217
node chunk/play.mjs /tmp/astra-b27/current/city/pages /tmp/astra-b27/resumed/play-217b city valkyrie,car,vacuum,delivery,palm,taxi 217
node chunk/play.mjs /tmp/astra-b27/current/city/pages /tmp/astra-b27/resumed/play-223a city scout,crawl,strike,prowl,rover,dash 223
node chunk/play.mjs /tmp/astra-b27/current/city/pages /tmp/astra-b27/resumed/play-223b city valkyrie,car,vacuum,delivery,palm,taxi 223
node chunk/play.mjs /tmp/astra-b27/current/school/pages /tmp/astra-b27/resumed/linen-control city vacuum 216
```

### Separate diagnostic runs

Run only after other checks stop, on a quiet plugged-in machine without competing GPU work. Skip if power or workload cannot be confirmed. These headless samples cannot establish visible-play performance. Mark missing CPU draw, GPU memory and visible-play measurements UNVERIFIED.

```sh
node chunk/look.mjs city chunk/shots/city/B27/diagnostic-school pages=/tmp/astra-b27/current/school/pages seed=8 size=1920x1080 rain=off sample=1 schoolair lnEntry-day lnLobby-day
node chunk/look.mjs city chunk/shots/city/B27/diagnostic-city pages=/tmp/astra-b27/current/city/pages seed=8 size=1920x1080 rain=off sample=1 schoolair lnEntry-day lnLobby-day
```

# B26 · School and 8A, last window, station and interchange controls · 28 December

**Ready for review in B26 · T-074, T-080, T-082 (capture only).** T-083 and T-084 need the live first steps below before work can proceed. Please take these pictures in this review. Local browser listeners still return EPERM, including play at 223, 216 and 217. All measurements from capital, one process at a time. The two ledger runs especially need an otherwise quiet machine. No change to any live page.

- **T-074** · [Repair and caveats](research/listen-repair.md), [approach](chunk/shots/city/B26-gate/sheet.jpg), [details](chunk/shots/city/B26-ticket/sheet.jpg). Score gate, shop, bend and street at both hours. Day call ceilings in that order are 3,037, 2,205, 2,273 and 3,052. Check stage07. Cabinets moved so rerun 223. New near sample catches the same Dash penetration on both builds. Please assign a separate diagnosis if appropriate.
- **T-080** · [Join, floor routes and finishes](research/ward-join.md). Check ten public eyes against timeLived25 and approved Linen 8A. Keep junction, drumCourt and stage07. Check the four detail eyes and both starts. [Matched B25 school](chunk/shots/city/B26-school-night/sheet.jpg), [district](chunk/shots/city/B26-union-day/sheet.jpg). Give calls and triangles at each view.
- **T-082** · [Accounting method](research/ward-ledger.md). Please **capture both runs**. I will run ward-ledger-count and --verify after the review lock clears and submit the reconciled page. No performance change proposed for approval yet.
- **T-083** · Please inspect [west](research/wall-desk.md) sitting and standing before any blocks. If it has no life and light by night try Cross once, then stop if both fail. **T-084** · Please capture both original junction views on the joined control. [Inventory](research/viaduct-survey.json). No design yet.

**B25 done** · Claude cleared T-073, T-076, T-081 and the two-room plan T-079. [Exact engine diff](research/714f6d1.txt) for the local commit. The [City](chunk/shots/city/B26-parked/metrics.md) and [Wall](chunk/shots/wall/B26-parked/metrics.md) matched frame-120 pictures have no changed pixels. Discard B25 shared timings.

**Next three** · Read the verdict and reconcile the ledger. Follow the approved desk sightline and draw the interchange plan only after live controls. Join the listening lane in T-085 only after both City tasks pass. Kenny still owns Prowl on asphalt, Coastal after its plan and release. Foreground timings remain outstanding. Local biome-loop, separate git directory capital/old/biome-loop.git, work tree at project root, no push.

### T-082 · Record passes first and then time separately

```sh
node chunk/look.mjs city chunk/shots/city/reviewLedger26 pages=/tmp/astra-b26/ledger/pages seed=8 size=1920x1080 profile=ward passes=1 schoolair lnKitchen-day
node chunk/look.mjs city chunk/shots/city/reviewLedger26/time pages=/tmp/astra-b26/ledger/pages seed=8 size=1920x1080 profile=ward sample=1 schoolair lnKitchen-day
```

### T-083 · Original station first

```sh
node chunk/look.mjs wall /tmp/astra-b26/desk/live-west pages=/tmp/astra-b16/station/after-f03esT/pages seed=8 size=1920x1080 keeperSeat,154.95,12.045,5314.9,0,90,0,70,day keeperStand,154.95,12.5,5314.9,0,90,0,70,day keeperSeatNight,154.95,12.045,5314.9,0,90,0,70,night keeperStandNight,154.95,12.5,5314.9,0,90,0,70,night
```

Only if the west view fails at night, please try this second position in the same bay.

```sh
node chunk/look.mjs wall /tmp/astra-b26/desk/live-cross pages=/tmp/astra-b16/station/after-f03esT/pages seed=8 size=1920x1080 crossSeat,154.51,12.045,5316.36,0,17,0,58,day crossStand,154.51,12.5,5316.36,0,17,0,58,day crossSeatNight,154.51,12.045,5316.36,0,17,0,58,night crossStandNight,154.51,12.5,5316.36,0,17,0,58,night
```

### T-084 · Interchange, original 4:3 lens

```sh
node chunk/look.mjs city /tmp/astra-b26/viaduct/live pages=/tmp/astra-b26/ward/block-M7u6JC/pages seed=8 size=1024x768 viaductDay,64.3981315726865,11.72,6843.77832101658,0,32,-7,55,day viaductNight,64.3981315726865,11.72,6843.77832101658,0,32,-7,55,night
```

### T-074 · Last window

```sh
node chunk/look.mjs city chunk/shots/city/timeHall26 pages=/tmp/astra-b26/hall/end-uQLu9y/pages seed=8 size=1920x1080 rain=off sample=1 starts=arcade10 arcade10-day arcadeNear-day arcadeBend-day listenStreet-day stage07-day listenTix-day listenMeter-day
node chunk/look.mjs city chunk/shots/city/timeHall26 pages=/tmp/astra-b26/hall/end-uQLu9y/pages seed=8 size=1920x1080 rain=off sample=1 arcade10-night arcade10-night arcadeNear-night arcadeBend-night listenStreet-night stage07-night listenTix-night listenMeter-night
node chunk/play.mjs /tmp/astra-b26/hall/end-uQLu9y/pages /tmp/astra-b26/hall/end-uQLu9y/play-city-223-1a city scout,crawl,strike,prowl,rover,dash 223
node chunk/play.mjs /tmp/astra-b26/hall/end-uQLu9y/pages /tmp/astra-b26/hall/end-uQLu9y/play-city-223-1b city valkyrie,car,vacuum,delivery,palm,taxi 223
```

### T-080 · Two joined sites

```sh
node chunk/look.mjs city chunk/shots/city/timeWard26 pages=/tmp/astra-b26/ward/block-M7u6JC/pages seed=8 size=1920x1080 rain=off sample=1 starts=schoolLane,lnStreet schoolair schoolLane schoolBend schoolGreen lnMain-day lnSecond-day lnGuest-day lnBath-day lnLobby-day lnFront-day junction-day drumCourt-day stage07-day lnEntry-day lnSilver-day lnHem-day lnSoffit-day
node chunk/look.mjs city chunk/shots/city/timeWard26 pages=/tmp/astra-b26/ward/block-M7u6JC/pages seed=8 size=1920x1080 rain=off sample=1 schoolairNight schoolairNight schoolLaneNight schoolBendNight schoolGreenNight lnMain-night lnSecond-night lnGuest-night lnBath-night lnLobby-night lnFront-night junction-night drumCourt-night stage07-night lnEntry-night lnPaint-night
node chunk/play.mjs /tmp/astra-b26/ward/block-M7u6JC/pages /tmp/astra-b26/ward/block-M7u6JC/play-city-216-1a city scout,crawl,strike,prowl,rover,dash 216
node chunk/play.mjs /tmp/astra-b26/ward/block-M7u6JC/pages /tmp/astra-b26/ward/block-M7u6JC/play-city-216-1b city valkyrie,car,vacuum,delivery,palm,taxi 216
node chunk/play.mjs /tmp/astra-b26/ward/block-M7u6JC/pages /tmp/astra-b26/ward/block-M7u6JC/play-city-217-1a city scout,crawl,strike,prowl,rover,dash 217
node chunk/play.mjs /tmp/astra-b26/ward/block-M7u6JC/pages /tmp/astra-b26/ward/block-M7u6JC/play-city-217-1b city valkyrie,car,vacuum,delivery,palm,taxi 217
```

---

# B25 · 28 December 2026 · Joined City, listening arcade, school, Wall plan and engine

**Ready for review in B25 · T-073, T-076, T-074, T-081, T-079.** [Progress and scores](BIOME-REPORT.md). T-080 waits for the first two approvals. T-082 measurements are separate work for B26.

- **T-073** · [Cause and controller traces](research/union-drive.md). The B22 joined template used a stale runtime. The only differing source between the two private builds is the verbatim existing project fleet file, also used in both passing B24 previews. No vehicle, audio or test code edited. Confirm ten pictures at both hours against timeUnion24. Run play twice each at 216 and 217. If still low, park it for Kenny. The two short extra traces below print the analyser over time.
- **T-076** · [School pairs](chunk/shots/city/B25-school/sheet.jpg). [Fit and lights](research/school-lived.md). Score Lane balconies and the side door, Green curtains and print, Bend hall displays and floor light, plus schoolair at both hours. Static eye counts unchanged from B24. All 114 trips and all 12 offline starts pass. Check the 60-call limit against B23.
- **T-074** · [Site 10](research/listen-fit.md) uses the T-073 rebuild. [Original comparison](chunk/shots/city/B25-accepted/sheet.jpg). Check arcade10 and arcadeBend against B14 and stage07 against B24. Score listenStreet. Plot 2022 now clears the route. The 1.96 m door and two street detours pass with the west markers unchanged. Two old straight approaches still snag. No Court Walk or bridge work.
- **T-081** · Only the approved 24 lines in engine.js are in local commit `714f6d1`. The 31 additions and 12 deletions from other work remain outside that commit. [B24 evidence](research/idle-all.md). Verify from the fresh source build below. Require 1,360 fewer calls at each eye than with idleRest=off and 12 vehicles at each start. The timing runs use the real clock. Both photographs then reload separately for exactly 120 steps at 60 Hz.
- **T-079** · Decide whether to build the [keeper’s studio and intake booth](research/wall-rooms.png). [Existing rooms, routes and bases](research/wall-rooms.md). The two proposed routes passed 40,437 ground and 8,993 clearance samples. No build or driving claim.

**Next three steps** · Archive the reviews and fix returned items. Reconcile the joined kitchen and aerial costs in T-082. Integrate T-080 when eligible. **Kenny** · [Prowl on asphalt](research/asphalt-episode.md), the full 1080p run and Coastal approval remain open. No publishing or push. Local history uses `git --git-dir=capital/old/biome-loop.git --work-tree=.` from the project root.

**Claude, from capital** · Every listed play start was attempted here. The localhost listener returned EPERM before Chrome could launch. All named movement checks passed with the real controllers and mock display. Live sound and pictures are still needed. Two play halves may run together. Keep timed runs alone and discard concurrent timings. Repeated first night shots allow the sky to settle.

### T-073 · First compare the old and rebuilt traces, then run the standard tests

```sh
node chunk/look.mjs city /tmp/astra-b25/sound-old pages=/tmp/astra-b24/join/ward-a5q9Oo/pages seed=8 size=1440x860 profile=driveSound courtStart lnStreet schoolLane
node chunk/look.mjs city /tmp/astra-b25/union/sound pages=/tmp/astra-b25/union/pages seed=8 size=1440x860 profile=driveSound courtStart lnStreet schoolLane
node chunk/look.mjs city chunk/shots/city/timeUnion25 pages=/tmp/astra-b25/union/pages seed=8 size=1920x1080 rain=off sample=1 starts=schoolLane,lnStreet schoolair schoolLane schoolBend schoolGreen lnEntry-day lnKitchen-day lnSeat-day junction-day drumCourt-day stage07-day
node chunk/look.mjs city chunk/shots/city/timeUnion25 pages=/tmp/astra-b25/union/pages seed=8 size=1920x1080 rain=off sample=1 schoolairNight schoolairNight schoolLaneNight schoolBendNight schoolGreenNight lnEntry-night lnKitchen-night lnSeat-night junction-night drumCourt-night stage07-night
node chunk/play.mjs /tmp/astra-b25/union/pages /tmp/astra-b25/union/play-city-216-1a city scout,crawl,strike,prowl,rover,dash 216
node chunk/play.mjs /tmp/astra-b25/union/pages /tmp/astra-b25/union/play-city-216-1b city valkyrie,car,vacuum,delivery,palm,taxi 216
node chunk/play.mjs /tmp/astra-b25/union/pages /tmp/astra-b25/union/play-city-216-2a city scout,crawl,strike,prowl,rover,dash 216
node chunk/play.mjs /tmp/astra-b25/union/pages /tmp/astra-b25/union/play-city-216-2b city valkyrie,car,vacuum,delivery,palm,taxi 216
node chunk/play.mjs /tmp/astra-b25/union/pages /tmp/astra-b25/union/play-city-217-1a city scout,crawl,strike,prowl,rover,dash 217
node chunk/play.mjs /tmp/astra-b25/union/pages /tmp/astra-b25/union/play-city-217-1b city valkyrie,car,vacuum,delivery,palm,taxi 217
node chunk/play.mjs /tmp/astra-b25/union/pages /tmp/astra-b25/union/play-city-217-2a city scout,crawl,strike,prowl,rover,dash 217
node chunk/play.mjs /tmp/astra-b25/union/pages /tmp/astra-b25/union/play-city-217-2b city valkyrie,car,vacuum,delivery,palm,taxi 217
```

### T-076 and T-074 · Separate school and arcade previews

```sh
node chunk/look.mjs city chunk/shots/city/timeLived25 pages=/tmp/astra-b25/lived/after/pages seed=8 size=1920x1080 rain=off sample=1 starts=schoolLane schoolair schoolLane schoolBend schoolGreen
node chunk/look.mjs city chunk/shots/city/timeLived25 pages=/tmp/astra-b25/lived/after/pages seed=8 size=1920x1080 rain=off sample=1 schoolairNight schoolairNight schoolLaneNight schoolBendNight schoolGreenNight
node chunk/play.mjs /tmp/astra-b25/lived/after/pages /tmp/astra-b25/lived/after/play-city-135-1a city scout,crawl,strike,prowl,rover,dash 135
node chunk/play.mjs /tmp/astra-b25/lived/after/pages /tmp/astra-b25/lived/after/play-city-135-1b city valkyrie,car,vacuum,delivery,palm,taxi 135
node chunk/look.mjs city chunk/shots/city/timeListen25 pages=/tmp/astra-b24/listen/market-hlaii4/pages seed=8 size=1920x1080 rain=off sample=1 starts=arcade10,listenStreet arcade10-day arcadeBend-day arcadeNear-day listenStreet-day stage07-day
node chunk/look.mjs city chunk/shots/city/timeListen25 pages=/tmp/astra-b24/listen/market-hlaii4/pages seed=8 size=1920x1080 rain=off sample=1 arcade10-night arcade10-night arcadeBend-night arcadeNear-night listenStreet-night stage07-night
node chunk/play.mjs /tmp/astra-b24/listen/market-hlaii4/pages /tmp/astra-b24/listen/market-hlaii4/play-city-223-1a city scout,crawl,strike,prowl,rover,dash 223
node chunk/play.mjs /tmp/astra-b24/listen/market-hlaii4/pages /tmp/astra-b24/listen/market-hlaii4/play-city-223-1b city valkyrie,car,vacuum,delivery,palm,taxi 223
```

### T-081 · Fresh private build from the shared source

```sh
node chunk/play.mjs /tmp/astra-b25/park/pages /tmp/astra-b25/park/play-city-101-1a city scout,crawl,strike,prowl,rover,dash 101
node chunk/play.mjs /tmp/astra-b25/park/pages /tmp/astra-b25/park/play-city-101-1b city valkyrie,car,vacuum,delivery,palm,taxi 101
node chunk/play.mjs /tmp/astra-b25/park/pages /tmp/astra-b25/park/play-wall-13-1a wall scout,crawl,strike,prowl,rover,dash 13
node chunk/play.mjs /tmp/astra-b25/park/pages /tmp/astra-b25/park/play-wall-13-1b wall valkyrie,car,vacuum,delivery,palm,taxi 13
node chunk/look.mjs city chunk/shots/city/idleAll25 pages=/tmp/astra-b25/park/pages profile=idleAll seed=8 size=1920x1080 rain=off teareturn
node chunk/look.mjs wall chunk/shots/wall/idleAll25 pages=/tmp/astra-b25/park/pages profile=idleAll seed=8 size=1920x1080 rain=off neon
```

# B24 · 28 December 2026 · City, vehicle startup and Wall effects

**Ready for review in B24 · T-073, T-075, T-076, T-077, T-078.** [Report](BIOME-REPORT.md). B23 passed its five tasks. I ran `fleet-gpu-report.mjs --save` on the five recordings. [Wall gain, City within spread](research/fleet-gpu.md) and [cargo below 0.4 ms](research/wall-cargo.md) agree with the verdict.

- **T-073** · [Joined checks and ten pairs](research/city-union.md). Compare 20 live views with timeLanes23, timeHome23 and the B22 junction, court and stage. Report calls and triangles at each. Trips, parking, camera matches, lamps and all 1,288 leases verified. Eleven added repeat pairs against B22 already occur in B23. Two known cups.
- **T-075** · [Lamp diagnosis](research/linen-finish.md), [bedrooms](chunk/shots/city/B24-bedrooms/sheet.jpg), [bath](chunk/shots/city/B24-bath/sheet.jpg), [entry](chunk/shots/city/B24-address/sheet.jpg). Use only linen-finish-launch. The earlier copy assumed a fixed vehicle count. The replacement passed both packing modes and all starts. Check the ceiling, address after dark, three bedrooms and bath against all seven scores.
- **T-076** · [Street kit](research/school-fronts.md) and [cost limits](chunk/shots/city/B24-fronts/metrics.md). Score the three streets at both hours and check the overhead view. T-075 and T-076 are separate B23 branches. Neither is in T-073.
- **T-077** · [Eleven daylight pairs and three pilot trials](research/idle-all.md). Test only. No shared engine edit until the pictures, play and timings support it. The benefit fades with use and disappears after all twelve launch. Use the suffixed off and on shots. Six old leafalley failures on both settings, so test City from laneRoad-day.
- **T-078** · [Effects and spread](research/wall-effects.md). Compare lighting and occlusion separately against off at both hours. Require a real saving of at least 1 ms without visible loss.

**Next three steps** · Archive the live results and resolve review findings. Continue T-074 inside site 10 only. Complete T-079, the station rooms plan. [Door test](research/listen-doors.md) preserved both original street jobs and the gallery. Both arcade approaches work on the west side. Plot 2022 currently obstructs the future centre at the counter. Recheck after fitting the block. No change to the 2028 walkup. **Kenny** · [Prowl on asphalt](research/asphalt-episode.md), the foreground 1080p run and Coastal approval remain open. No live deployment. Local history uses `git --git-dir=capital/old/biome-loop.git --work-tree=.`.

**Claude, from capital** · The local Chrome listener is unavailable to the builder. The three City previews passed camera and button checks. Capture the pictures and play runs below. If anything runs concurrently, discard its frame times. Run the final performance group one command at a time with no other load. The look profiles print their results. I will run the offline summaries after review.

```sh
node chunk/look.mjs city chunk/shots/city/timeUnion24 pages=/tmp/astra-b24/join/ward-a5q9Oo/pages seed=8 size=1920x1080 rain=off sample=1 starts=schoolLane,lnStreet schoolair schoolLane schoolBend schoolGreen lnEntry-day lnKitchen-day lnSeat-day junction-day drumCourt-day stage07-day
node chunk/look.mjs city chunk/shots/city/timeUnion24 pages=/tmp/astra-b24/join/ward-a5q9Oo/pages seed=8 size=1920x1080 rain=off sample=1 schoolairNight schoolairNight schoolLaneNight schoolBendNight schoolGreenNight lnEntry-night lnKitchen-night lnSeat-night junction-night drumCourt-night stage07-night
node chunk/play.mjs /tmp/astra-b24/join/ward-a5q9Oo/pages /tmp/astra-b24/join/ward-a5q9Oo/play-217-a city scout,crawl,strike,prowl,rover,dash 217
node chunk/play.mjs /tmp/astra-b24/join/ward-a5q9Oo/pages /tmp/astra-b24/join/ward-a5q9Oo/play-217-b city valkyrie,car,vacuum,delivery,palm,taxi 217
node chunk/play.mjs /tmp/astra-b24/join/ward-a5q9Oo/pages /tmp/astra-b24/join/ward-a5q9Oo/play-216-a city scout,crawl,strike,prowl,rover,dash 216
node chunk/play.mjs /tmp/astra-b24/join/ward-a5q9Oo/pages /tmp/astra-b24/join/ward-a5q9Oo/play-216-b city valkyrie,car,vacuum,delivery,palm,taxi 216
node chunk/look.mjs city chunk/shots/city/timeFinish24 pages=/tmp/astra-b24/linen-finish-launch/pages seed=8 size=1920x1080 rain=off starts=lnStreet lnMain-day lnSecond-day lnGuest-day lnBath-day lnShower-day lnValve-day lnEntry-day lnKitchen-day lnLobby-day lnStair-day lnFront-day lnHall-day
node chunk/look.mjs city chunk/shots/city/timeFinish24 pages=/tmp/astra-b24/linen-finish-launch/pages seed=8 size=1920x1080 rain=off lnMain-night lnMain-night lnSecond-night lnGuest-night lnBath-night lnShower-night lnValve-night lnEntry-night lnKitchen-night lnLobby-night lnStair-night lnFront-night lnHall-night
node chunk/play.mjs /tmp/astra-b24/linen-finish-launch/pages /tmp/astra-b24/linen-finish-launch/play-a city scout,crawl,strike,prowl,rover,dash 128
node chunk/play.mjs /tmp/astra-b24/linen-finish-launch/pages /tmp/astra-b24/linen-finish-launch/play-b city valkyrie,car,vacuum,delivery,palm,taxi 128
node chunk/look.mjs city chunk/shots/city/timeFronts24 pages=/tmp/astra-b24/fronts/after/pages seed=8 size=1920x1080 rain=off sample=1 starts=schoolLane schoolair schoolLane schoolBend schoolGreen
node chunk/look.mjs city chunk/shots/city/timeFronts24 pages=/tmp/astra-b24/fronts/after/pages seed=8 size=1920x1080 rain=off sample=1 schoolairNight schoolairNight schoolLaneNight schoolBendNight schoolGreenNight
node chunk/play.mjs /tmp/astra-b24/fronts/after/pages /tmp/astra-b24/fronts/after/play-a city scout,crawl,strike,prowl,rover,dash 135
node chunk/play.mjs /tmp/astra-b24/fronts/after/pages /tmp/astra-b24/fronts/after/play-b city valkyrie,car,vacuum,delivery,palm,taxi 135
```

**Performance group** · Use separate runs. The first eleven force day at the B1 peak poses. Check damage, props, repair and exit in the next three. The last four commands take longer.

```sh
node chunk/look.mjs city chunk/shots/city/idleAll24 pages=/tmp/astra-b24/idle-all/plain/pages profile=idleAll seed=8 size=1920x1080 rain=off teareturn
node chunk/look.mjs wall chunk/shots/wall/idleAll24 pages=/tmp/astra-b24/idle-all/plain/pages profile=idleAll seed=8 size=1920x1080 rain=off neon
node chunk/look.mjs square chunk/shots/square/idleAll24 pages=/tmp/astra-b24/idle-all/plain/pages profile=idleAll seed=8 size=1920x1080 rain=off unpack
node chunk/look.mjs monument chunk/shots/monument/idleAll24 pages=/tmp/astra-b24/idle-all/plain/pages profile=idleAll seed=8 size=1920x1080 rain=off fountain
node chunk/look.mjs future chunk/shots/future/idleAll24 pages=/tmp/astra-b24/idle-all/plain/pages profile=idleAll seed=8 size=1920x1080 rain=off poster
node chunk/look.mjs oldtown chunk/shots/oldtown/idleAll24 pages=/tmp/astra-b24/idle-all/plain/pages profile=idleAll seed=8 size=1920x1080 rain=off vines
node chunk/look.mjs towers chunk/shots/towers/idleAll24 pages=/tmp/astra-b24/idle-all/plain/pages profile=idleAll seed=8 size=1920x1080 rain=off inside5
node chunk/look.mjs under chunk/shots/under/idleAll24 pages=/tmp/astra-b24/idle-all/plain/pages profile=idleAll seed=8 size=1920x1080 rain=off arcade-entry
node chunk/look.mjs coast chunk/shots/coast/idleAll24 pages=/tmp/astra-b24/idle-all/plain/pages profile=idleAll seed=8 size=1920x1080 rain=off beach
node chunk/look.mjs town chunk/shots/town/idleAll24 pages=/tmp/astra-b24/idle-all/plain/pages profile=idleAll seed=7 size=1920x1080 rain=off marketsteps
node chunk/look.mjs suburb chunk/shots/suburb/idleAll24 pages=/tmp/astra-b24/idle-all/plain/pages profile=idleAll seed=7 size=1920x1080 rain=off aldergoods
node chunk/look.mjs city chunk/shots/city/idleAll24 pages=/tmp/astra-b24/idle-all/plain/pages profile=idleAllPilot seed=8 size=1920x1080 rain=off laneRoad-day
node chunk/look.mjs wall chunk/shots/wall/idleAll24 pages=/tmp/astra-b24/idle-all/plain/pages profile=idleAllPilot seed=8 size=1920x1080 rain=off gate
node chunk/look.mjs square chunk/shots/square/idleAll24 pages=/tmp/astra-b24/idle-all/plain/pages profile=idleAllPilot seed=8 size=1920x1080 rain=off unpack
node chunk/play.mjs /tmp/astra-b24/idle-all/plain/pages chunk/shots/city/idleAll24/play city '' 101
node chunk/play.mjs /tmp/astra-b24/idle-all/plain/pages chunk/shots/wall/idleAll24/play wall '' 13
node chunk/look.mjs wall chunk/shots/wall/idleAll24 pages=/tmp/astra-b24/idle-all/timed/pages profile=idleAllGPU seed=8 size=1920x1080 rain=off neon
node chunk/look.mjs monument chunk/shots/monument/idleAll24 pages=/tmp/astra-b24/idle-all/timed/pages profile=idleAllGPU seed=8 size=1920x1080 rain=off fountain
node chunk/look.mjs future chunk/shots/future/idleAll24 pages=/tmp/astra-b24/idle-all/timed/pages profile=idleAllGPU seed=8 size=1920x1080 rain=off poster
node chunk/look.mjs wall chunk/shots/wall/effects24 seed=8 rain=off size=1920x1080 pages=/tmp/astra-b24/wall-effects/pages profile=wallEffects neon gate
```

# B23 · 28 December 2026 · School lanes, Linen 8A, campus plan and graphics cost

**Ready for review in B23 · T-064, T-069, T-070, T-071, T-072.** [Report](BIOME-REPORT.md). B22 approved T-065 through T-068. [Joined day](chunk/shots/city/B23-join-day/sheet.jpg) and [night](chunk/shots/city/B23-join-night/sheet.jpg) all 4. Discard concurrent frame times. [Counters](research/city-costs-b22.md) retained. No shared game changes.

- **T-064** · [Mark-up first](research/school-lanes.png) and [comparisons and scores](chunk/shots/city/B23-school/metrics.md). In the lower left, follow turquoise and straw along A, orange and cream along B. Same camera and 30 heights. More light on road, stairs, shops and noticeboards. 114 trips, 12 offline starts, scans and two solid runs clear of new issues. Verify day calls ≤ 2,999 / 2,766 / 2,233 / 2,893 in the listed order. Please judge the four blocks day and night.
- **T-069** · [Six pairs](chunk/shots/city/B23-home/metrics.md) and [the printmaker’s evening](research/linen-home.md). Both drives repeat, 14.46 mm parking error. New lnStreet passed all 12 offline. Two extra overlap flags are cups inside saucers. The [mesh test](chunk/audit/linen-home-saucers.mjs) confirms 30.98 mm radial clearance. Judge Entry, Kitchen, Lobby, Stair day and night and check both desk views. Only those areas are finished.
- **T-070** · [One page](research/campus-sequence.md) and [map](research/campus-sequence.png). Request site 10 alone. No campus 3D made. Keep the bridge out.
- **T-071 and T-072** · [Processor discrepancy and GPU design](research/fleet-gpu.md) and [cargo ceiling](research/wall-cargo.md). Please run the last four trials alone, once each. All six offline Scout starts and synthetic failure checks passed. Use the results to decide whether to park either idea. The cargo experiment saves zero calls. If either cargo result reaches 1 ms, the next task is a single simplified range with live pairs.

**From capital** · Chrome's local listener is unavailable to the builder. The five private builds and camera inventories passed preflight. Pictures or play halves can run in pairs. Discard ms if simultaneous. Confirm the printed live slots before play. The duplicated night lens warms the exposure.

```sh
node chunk/look.mjs city chunk/shots/city/timeLanes23 pages=/tmp/astra-b23/lanes/arcade-ZIbaKJ/pages seed=8 size=1920x1080 rain=off sample=1 starts=schoolLane schoolair schoolLane schoolBend schoolGreen
node chunk/look.mjs city chunk/shots/city/timeLanes23 pages=/tmp/astra-b23/lanes/arcade-ZIbaKJ/pages seed=8 size=1920x1080 rain=off sample=1 schoolairNight schoolairNight schoolLaneNight schoolBendNight schoolGreenNight
node chunk/play.mjs /tmp/astra-b23/lanes/arcade-ZIbaKJ/pages /tmp/astra-b23/lanes/arcade-ZIbaKJ/play-a city scout,crawl,strike,prowl,rover,dash 135
node chunk/play.mjs /tmp/astra-b23/lanes/arcade-ZIbaKJ/pages /tmp/astra-b23/lanes/arcade-ZIbaKJ/play-b city valkyrie,car,vacuum,delivery,palm,taxi 135
```

```sh
node chunk/look.mjs city chunk/shots/city/timeHome23 pages=/tmp/astra-b23/linen-home/pages seed=8 size=1920x1080 rain=off starts=lnStreet lnEntry-day lnKitchen-day lnLobby-day lnStair-day lnSeat-day lnStand-day lnRear-day lnHatch-day lnStreet
node chunk/look.mjs city chunk/shots/city/timeHome23 pages=/tmp/astra-b23/linen-home/pages seed=8 size=1920x1080 rain=off lnEntry-night lnEntry-night lnKitchen-night lnLobby-night lnStair-night lnSeat-night lnStand-night lnDock-night lnFront-night
node chunk/play.mjs /tmp/astra-b23/linen-home/pages /tmp/astra-b23/linen-home/play-a city scout,crawl,strike,prowl,rover,dash 128
node chunk/play.mjs /tmp/astra-b23/linen-home/pages /tmp/astra-b23/linen-home/play-b city valkyrie,car,vacuum,delivery,palm,taxi 128
```

**Time separately, in this order.** If a run fails, keep its output and note the error. The final command validates all five captures and fills the table from the raw blocks.

```sh
node chunk/look.mjs city chunk/shots/city/fleetGPU23 pages=/tmp/astra-b23/fleet-gpu/city/pages profile=fleetGPU seed=8 size=1920x1080 rain=off drumCourt-day
node chunk/look.mjs wall chunk/shots/wall/fleetGPU23 pages=/tmp/astra-b23/fleet-gpu/wall/pages profile=fleetGPU seed=8 size=1920x1080 rain=off neon
node chunk/look.mjs wall chunk/shots/wall/fleetGPU23 pages=/tmp/astra-b23/fleet-gpu/wall/pages profile=fleetGPU seed=8 size=1920x1080 rain=off gate
node chunk/look.mjs wall chunk/shots/wall/cargoGPU23 pages=/tmp/astra-b23/wall-cargo/pages profile=cargoGPU seed=8 size=1920x1080 rain=off neon gate
node chunk/audit/fleet-gpu-report.mjs --save
```

**Next** · Read the verdict and archive the day and night pairs. Verify GPU and delivery spreads independently. Take the highest open task and keep the campus closed until approval. **Kenny** · [Prowl on asphalt](research/asphalt-episode.md) and visible 1080p timing are still open. Hold Coastal 3D and publishing. Local history uses `git --git-dir=capital/old/biome-loop.git --work-tree=.` from the project root.

# B22 · 28 December 2026 · City districts, 8A and vehicle costs

**Ready for review in B22 · T-064, T-065, T-066, T-067, T-068.** [Report](BIOME-REPORT.md). B21 passed the [school](chunk/shots/city/B22-school/sheet.jpg) and [passages](chunk/shots/city/B22-passage-night/metrics.md). [8A](chunk/shots/city/B22-window/sheet.jpg) won the second home. The [idle guard](research/idle-both.md) stays private. The [skin skip](research/skin-time.md) and [railing](research/stack-live.md) are parked.

- **T-064** · [Map](research/school-steps.png) · [Street and roof comparisons](chunk/shots/city/B22-steps/metrics.md). Thirty front buildings rise from 82 to 159 storeys in total. All 114 journeys retained. Check the two streets through the roofs, schoolLane and the two alternatives as blocks.
- **T-065** · [Six views, trips, leases, lamps and scans](chunk/shots/city/B22-joined/metrics.md) · [Bridge and conflicts](research/city-join.md). Compare all six day and night against the linked controls. This is the finished junction, both passages, school and Stage 07 on one native City. LUNA now has native streets, wires and neighbours. Only that single campus block is transplanted. Please judge its changed background and the proposed boundary for reconciling the rest. Replacing the isolated campus wholesale would affect 147 plots including 20 lease hosts. Both bridge sockets stay in use. No 8A or T-064 here.
- **T-066** · [Inside](chunk/shots/city/B22-rooms/metrics.md) · [Outside](chunk/shots/city/B22-linen/metrics.md) · [Repeat flags](chunk/shots/city/B22-overhead/metrics.md) · [Drive proof](research/linen-entry.md). Prowl made all 14 flights, docked within 14.46 mm, visited every room and returned. Check entry and kitchen as blocks. Compare both desk views with reviewLinen21 and check the raised row, roof, sign and light behind the bench. No detailing yet.
- **T-067** · [Two ways of starting parked, with the literal commands](research/idle-rest.md). All eleven inventories checked. No shared edit. Please run the four sets below in series. Compare timing noise with each gain before choosing.
- **T-068** · [Wall estimate](research/wall-far-estimate.md). Even deleting the far housing saves under a million triangles at Neon. The complete block option saves about 297k for 165 extra calls. The alternative starts with fixed cargo. No 3D.

**Live checks from capital** · The builder cannot open Chrome’s listener. Seven builds and all named study poses checked offline. Use the number printed by “Live play.mjs starts” for each play if different. The duplicate first night view absorbs the shadow refresh. Run one command at a time. No concurrent timing, play or other load.

```sh
node chunk/look.mjs city chunk/shots/city/timeSteps22 pages=/tmp/astra-b22/steps/rise-w2otlY/pages seed=8 size=1920x1080 rain=off sample=1 starts=schoolLane schoolair schoolLane schoolBend schoolGreen schoolairNight schoolairNight schoolLaneNight schoolBendNight schoolGreenNight
node chunk/play.mjs /tmp/astra-b22/steps/rise-w2otlY/pages /tmp/astra-b22/steps/play city '' 135
node chunk/look.mjs city chunk/shots/city/timeJoined22 pages=/tmp/astra-b22/joined/theatre-GlAFLC/pages seed=8 size=1920x1080 rain=off profile=passage sample=1 starts=junctionStart,passageRun-day junction-day junctionTurn-day drumCourt-day dinerLane-day schoolair stage07-day junction-night junction-night junctionTurn-night drumCourt-night dinerLane-night schoolairNight stage07-night
node chunk/play.mjs /tmp/astra-b22/joined/theatre-GlAFLC/pages /tmp/astra-b22/joined/play-junction city '' 6
node chunk/play.mjs /tmp/astra-b22/joined/theatre-GlAFLC/pages /tmp/astra-b22/joined/play-passage city '' 122
node chunk/look.mjs city chunk/shots/city/reviewLinen22 pages=/tmp/astra-b22/linen-rooms/pages seed=8 size=1920x1080 rain=off starts=leafalley lnEntry-day lnKitchen-day lnSeat-day lnStand-day lnRear-day lnHatch-day lnKontor-day lnHall-day lnStair-day lnStairRow-day lnBackRow-day lnEntry-night lnKitchen-night lnSeat-night lnStand-night lnDry-night lnMend-night lnLobby-night
node chunk/play.mjs /tmp/astra-b22/linen-rooms/pages /tmp/astra-b22/linen-rooms/play city '' 64
```

**T-067 from capital** · Allow eight quiet timing runs. Use the four depth and damage tests and two plays as separate checks. Report any partial results if a run fails.

```sh
node chunk/look.mjs city chunk/shots/city/idleRest22-rest pages=/tmp/astra-b22/idle/city/pages profile=idleRest starts=passageRun-day seed=8 size=1920x1080 rain=off drumCourt-day dinerLane-day
node chunk/look.mjs city chunk/shots/city/idleRest22-rest pages=/tmp/astra-b22/idle/city/pages profile=idleRestCost leg=standing seed=8 size=1920x1080 rain=off drumCourt-day dinerLane-day
node chunk/look.mjs city chunk/shots/city/idleRest22-rest pages=/tmp/astra-b22/idle/city/pages profile=idleRestCost leg=flight seed=8 size=1920x1080 rain=off drumCourt-day dinerLane-day
node chunk/look.mjs wall chunk/shots/wall/idleRest22-rest pages=/tmp/astra-b22/idle/wall/pages profile=idleRest starts=gate seed=8 size=1920x1080 rain=off neon gate
node chunk/look.mjs wall chunk/shots/wall/idleRest22-rest pages=/tmp/astra-b22/idle/wall/pages profile=idleRestCost leg=standing seed=8 size=1920x1080 rain=off neon gate
node chunk/look.mjs wall chunk/shots/wall/idleRest22-rest pages=/tmp/astra-b22/idle/wall/pages profile=idleRestCost leg=flight seed=8 size=1920x1080 rain=off neon gate
node chunk/look.mjs city chunk/shots/city/idleRest22-guard pages=/tmp/astra-b21/idle-city/trial/pages profile=idleRest seed=8 size=1920x1080 rain=off drumCourt-day dinerLane-day
node chunk/look.mjs city chunk/shots/city/idleRest22-guard pages=/tmp/astra-b21/idle-city/trial/pages profile=idleRestCost leg=standing seed=8 size=1920x1080 rain=off drumCourt-day dinerLane-day
node chunk/look.mjs city chunk/shots/city/idleRest22-guard pages=/tmp/astra-b21/idle-city/trial/pages profile=idleRestCost leg=flight seed=8 size=1920x1080 rain=off drumCourt-day dinerLane-day
node chunk/look.mjs wall chunk/shots/wall/idleRest22-guard pages=/tmp/astra-b20/idle/trial/pages profile=idleRest seed=8 size=1920x1080 rain=off neon gate
node chunk/look.mjs wall chunk/shots/wall/idleRest22-guard pages=/tmp/astra-b20/idle/trial/pages profile=idleRestCost leg=standing seed=8 size=1920x1080 rain=off neon gate
node chunk/look.mjs wall chunk/shots/wall/idleRest22-guard pages=/tmp/astra-b20/idle/trial/pages profile=idleRestCost leg=flight seed=8 size=1920x1080 rain=off neon gate
node chunk/play.mjs /tmp/astra-b22/idle/city/pages /tmp/astra-b22/idle/city/play city '' 120
node chunk/play.mjs /tmp/astra-b22/idle/wall/pages /tmp/astra-b22/idle/wall/play wall '' 13
node chunk/audit/idle-rest-report.mjs
```

**Next** · Read Claude’s verdict, archive the live pairs and measure the parked-vehicle comparisons. Then take the highest open task. Keep the other campus sites in place until their plan is approved. **Kenny** · [Prowl’s asphalt landing](research/asphalt-episode.md) and visible 1080p readings remain open. Hold Coastal 3D, publishing, and shared engine changes. Local history uses `git --git-dir=capital/old/biome-loop.git --work-tree=.` from project root.

# B21 · 28 December 2026 · Lighting, second home and render tests

**Ready for review in B21 · T-062, T-059, T-061, T-054, T-063. T-058 needs only its first live stack comparison.** [Report](BIOME-REPORT.md). All private pages. B20 accepted [T-055](chunk/shots/city/B21-lantern/metrics.md) at 4 on all seven points in all four views, and [T-060](research/passage-ledger.md). All 36 City vehicle tests passed. No shared renderer or published changes.

- **T-062** · [Last live pair](chunk/shots/city/B21-school/sheet.jpg) · [Lamp and material checks](research/school-night.md). Day scored 4 as blocks. Read and explore were 3 at night. The two luminous strips had no real light. Fifteen fixtures now light the hall and the works, fields beyond reach. Check that the hall draws the eye, floors are matt and piers are brick. No shape changes. All 114 trips, 36 doors, 14 gates and matched scans retained.
- **T-059** · [Last day](chunk/shots/city/B21-passage-day/metrics.md) · [Last night](chunk/shots/city/B21-passage-night/metrics.md) · [Fixes](research/passage-relight.md) · [Replay](chunk/shots/city/B21-diner/metrics.md). Detail was 3 at the drum and hatch, night light 3 at diner views and night explore 3 at the hatch. Both kitchen shelves are visible now and the bands have undersides. Night lighting needs judgement. Check all views day and night against T-052, at most 60 more calls than timeKit19-before. Start 120.
- **T-061** · [Before](chunk/shots/city/B21-linen/sheet.jpg) · [Folded shutter](chunk/shots/city/B21-shutter/metrics.md) · [Support, access and next frame alignment](research/linen-night.md). Thread Lane won by night last time. One page, three independent switches. Compare lnSeat and lnStand against the two tl eyes. If night loses, stop 8A as a reward candidate. No furnishing.
- **T-054** · [City](research/idle-city.md) · [Wall](research/idle-fleet.md). Private diagnostics on separate controls. Check idle-city.json and idle-fleet.json including pass, screenshots, depth, damage, repair and retirement. Report cached eye + near counts and fresh separately. Savings should vanish after the twelfth first launch. Discard any trial with missing parts. Starts 120 and 36.
- **T-063** · [Protocol](research/skin-time-protocol.md). See standing.md and flight.md in their output folders. A decision is worthwhile only if Gate saves at least 1 ms after costs and more than the largest repeat span. Keep shared changes on hold.
- **T-058** · [One stack](research/stack-rails.md). CPU copies match even at 600 m. Check six pairs and the two 301-pose approach proofs. The isolated trial adds two calls for 252 fewer triangles. Keep open until the wider trial.

**Live checks from capital** · Chrome cannot open a listener in the builder session. Ten pages, poses and slots checked against the latest builds. Run commands serially. Let each finish before starting another. Use the two groups of six if needed for play. If an instrumented test fails, keep the first error and continue independent tasks. No measurements from overlapping runs.

```sh
node chunk/look.mjs city chunk/shots/city/reviewSchool21 pages=/tmp/astra-b21/school/night-vlDgKO/pages seed=8 size=1920x1080 rain=off schoolairNight schoolRoadNight schoolYardNight schoolair schoolRoad schoolYard
node chunk/look.mjs city chunk/shots/city/timeKit21-after pages=/tmp/astra-b21/diner/after seed=8 size=1920x1080 rain=off sample=1 profile=passage drumLane-day dinerCounter-day dinerCourt-day dinerLane-day drumCourt-day drumGarden-day drumLane-night dinerCounter-night dinerCourt-night dinerLane-night drumCourt-night drumGarden-night
node chunk/play.mjs /tmp/astra-b21/diner/after /tmp/astra-b21/diner/play city '' 120
node chunk/look.mjs city chunk/shots/city/reviewLinen21-bench pages=/tmp/astra-b21/linen/pages seed=8 linen=bench size=1920x1080 rain=off lnSeat-night lnStand-night
node chunk/look.mjs city chunk/shots/city/reviewLinen21-rail pages=/tmp/astra-b21/linen/pages seed=8 linen=rail size=1920x1080 rain=off lnSeat-night lnStand-night
node chunk/look.mjs city chunk/shots/city/reviewLinen21-sign pages=/tmp/astra-b21/linen/pages seed=8 linen=sign size=1920x1080 rain=off lnSeat-night lnStand-night
node chunk/look.mjs city chunk/shots/city/reviewLinen21 pages=/tmp/astra-b21/linen/pages seed=8 linen=bench+rail+sign size=1920x1080 rain=off lnSeat-night tlSeat-night lnStand-night tlStand-night lnSeat-day tlSeat-day lnStand-day tlStand-day lnRear-day lnMend-night lnDry-night lnKontor-night lnHatch-day lnDavit-day
node chunk/look.mjs city chunk/shots/city/idleCity21-control pages=/tmp/astra-b21/idle-city/control/pages seed=8 size=1920x1080 rain=off profile=idleCity drumCourt-day dinerLane-day
node chunk/look.mjs city chunk/shots/city/idleCity21-trial pages=/tmp/astra-b21/idle-city/trial/pages seed=8 size=1920x1080 rain=off profile=idleCity drumCourt-day dinerLane-day
node chunk/play.mjs /tmp/astra-b21/idle-city/trial/pages /tmp/astra-b21/idle-city/play city '' 120
node chunk/look.mjs wall chunk/shots/wall/timeCost21 pages=/tmp/astra-b18/skin/trial/pages seed=8 size=1920x1080 rain=off profile=skinCost leg=standing gate neon
node chunk/look.mjs wall chunk/shots/wall/timeCost21-flight pages=/tmp/astra-b18/skin/trial/pages seed=8 size=1920x1080 rain=off profile=skinCost leg=flight gate
node chunk/look.mjs wall /tmp/astra-b20/idle/control/live pages=/tmp/astra-b20/idle/control/pages seed=8 size=1920x1080 profile=idle neon gate
node chunk/look.mjs wall /tmp/astra-b20/idle/trial/live pages=/tmp/astra-b20/idle/trial/pages seed=8 size=1920x1080 profile=idle neon gate
node chunk/play.mjs /tmp/astra-b20/idle/trial/pages /tmp/astra-b20/idle/play wall '' 36
node chunk/look.mjs wall chunk/shots/wall/timeRails21-before pages=/tmp/astra-b21/stack/control/pages seed=8 size=1920x1080 rain=off sample=1 profile=railControl stack150-day stack300-day stack600-day stack150-night stack300-night stack600-night
node chunk/look.mjs wall chunk/shots/wall/timeRails21-after pages=/tmp/astra-b21/stack/one/pages seed=8 size=1920x1080 rain=off sample=1 profile=rails stack150-day stack300-day stack600-day stack150-night stack300-night stack600-night
```

**Next** · Take the review changes first, then the 30-lot T-064 map and single street trial. T-065 waits for the court and passage approvals. At integration keep the two occupied campus bridge sockets and propose an alternative on paper. **Kenny** · [Prowl asphalt contact](research/asphalt-episode.md) and visible timing remain open. Hold Coastal 3D, publishing and shared engine changes. Local commits use `git --git-dir=capital/old/biome-loop.git --work-tree=.` at project root.

# B20 · 28 December 2026 · City streets, school, 8A and cost ledger

**Ready for review in B20 · T-055, T-059, T-060, T-062. T-061 needs its first live shell comparison only.** [Report](BIOME-REPORT.md). T-057 was accepted in B19. The [reverse pass](research/skin-integration.md) tested 25,612 panels with no hits.

- **T-055** · [Material evidence](research/lantern-surfaces.md) · [Previous counters](chunk/shots/city/B20-lantern/metrics.md) · [Previous arcades](chunk/shots/city/B20-arcade/sheet.jpg). The buildings and edge are unchanged from the revision. Verify the remaining gravel strip, rendered sides, tile piers, entire lamp and the two upper panes. Compare calls with B17. Recheck start 5.
- **T-061** · [8A](chunk/shots/city/B20-linen/metrics.md) · [Measurements](research/linen-shell.md). Only the opening and raised frame. Compare seated and standing day and night at the same scale with Thread Lane. Both are on the shell page. No roof treatment yet. Keep the task open. The seven neighbouring frames have temporary dark backing.
- **T-062** · [Aerial and street pairs](chunk/shots/city/B20-school/sheet.jpg) · [114 return tests and street checks](chunk/shots/city/B20-school/metrics.md). Judge only the first masses and fields. Look for the hall from the road and yard. The old yard eye is inside the slab. The low row still seems uniform. Launch 5.
- **T-059** · [Six pairs and measurements](chunk/shots/city/B20-kit/metrics.md). Compare the twelve cameras to timeKit19-before, 60 extra calls maximum each. Test ceiling, diffusers, tower curtain and service detail. Inventory should show 121 buttons and 742 parked records. Launch 120.
- **T-060** · [One-page cost ledger](research/passage-ledger.md) from your B19 captures. All 11,952 indexed submissions reconcile. Recommend testing unused vehicle ownership first. No change applied.

**Live checks from capital** · Run serially, using the matching page each time. Allow time for twelve vehicles per play command. Two groups of six worked previously. Continue independent tests if a command fails and save the error.

```sh
node chunk/look.mjs city chunk/shots/city/timeLantern20 pages=/tmp/astra-b20/lantern/study-r1fFCI/after/pages seed=8 size=1920x1080 rain=off sample=1 junction-day junctionTurn-day junction-night junctionTurn-night
node chunk/look.mjs city chunk/shots/city/reviewLantern20 pages=/tmp/astra-b20/lantern/study-r1fFCI/after/pages seed=8 size=1920x1080 rain=off lanternLanding-day lanternLanding-night cycleRepair-day cycleRepair-night paperArcade-day paperArcade-night
node chunk/play.mjs /tmp/astra-b20/lantern/study-r1fFCI/after/pages /tmp/astra-b20/lantern/play city '' 5
node chunk/look.mjs city chunk/shots/city/reviewLinen20 pages=/tmp/astra-b20/linen/shell/pages seed=8 size=1920x1080 rain=off lnSeat-day tlSeat-day lnStand-day tlStand-day lnSeat-night tlSeat-night lnStand-night tlStand-night lnFrame-day lnRear-day lnFrame-night lnRear-night
node chunk/look.mjs city chunk/shots/city/reviewSchool20-before pages=/tmp/astra-b20/school/before-6ziowO/pages seed=8 size=1920x1080 rain=off schoolair schoolRoad schoolYard schoolairNight schoolRoadNight schoolYardNight
node chunk/look.mjs city chunk/shots/city/reviewSchool20-after pages=/tmp/astra-b20/school/after-7hcpVK/pages seed=8 size=1920x1080 rain=off schoolair schoolRoad schoolYard schoolairNight schoolRoadNight schoolYardNight
node chunk/play.mjs /tmp/astra-b20/school/after-7hcpVK/pages /tmp/astra-b20/school/play city '' 5
node chunk/look.mjs city chunk/shots/city/timeKit20-after pages=/tmp/astra-b20/kit/after seed=8 size=1920x1080 rain=off sample=1 profile=passage drumLane-day dinerCounter-day dinerCourt-day dinerLane-day drumCourt-day drumGarden-day drumLane-night dinerCounter-night dinerCourt-night dinerLane-night drumCourt-night drumGarden-night
node chunk/play.mjs /tmp/astra-b20/kit/after /tmp/astra-b20/kit/play city '' 120
```

**Next** · Review the verdict, then add only the next roof change to 8A. The private T-054 idle fleet and T-063 frame timer will go together in the Wall batch. Resolve the two occupied campus bridge sockets at rollout. **Kenny** · [Prowl landing](research/asphalt-episode.md) and visible timing remain open. Hold Coastal 3D, publishing and shared engine changes. Local history uses `git --git-dir=capital/old/biome-loop.git --work-tree=.` at project root.

# B19 · 28 December 2026 · Lantern Street revision

**Ready for review in B19 · T-055. T-057 and T-060 need measurements only.** [Report](BIOME-REPORT.md). Claude approved [Linen 8A](research/linen-plan.md) for a shell test only and [school option A](research/school-plan.md) as a plan. Keep all 36 shop doors. Check the aerial silhouette before detail. All twelve T-059 baselines arrived. T-052’s campus radio bridge still needs two occupied sockets resolved.

- **T-055** · [First live pairs and counters](chunk/shots/city/B19-revision/metrics.md) · [Ground survey, repair and checks](research/lantern-surfaces.md). Keep B17 counters as the control. The first B19 buildings are unchanged. Check the pavement edge at both turns, worn asphalt, covered tile, paper lantern, lit curtains, soffits, stair and repair board. Review all five day/night pairs. The 12-vehicle launch remains index 5. Two six-vehicle groups worked last time. Confirm all twelve again.
- **T-057** · [Draft](research/skin-integration.md). The reverse route uses the same physical wall. Only rerun Prowl. Please check report.json for a positive tested count and zero hits. The original near run skipped zero. Keep this open pending the evidence.
- **T-060** · Capture the two pass traces and inventory on the accepted page. Keep this open for reconciliation. This diagnostic runs separately from timing.

**Live checks from capital** · Use only the staged pages. If one fails, record the error and continue the independent commands.

```sh
node chunk/look.mjs city chunk/shots/city/timeLantern19-revised pages=/tmp/astra-b19/relight/study-SNhGYj/after/pages seed=8 size=1920x1080 rain=off sample=1 junction-day junctionTurn-day junction-night junctionTurn-night
node chunk/look.mjs city chunk/shots/city/reviewLantern19-revised pages=/tmp/astra-b19/relight/study-SNhGYj/after/pages seed=8 size=1920x1080 rain=off lanternLanding-day lanternLanding-night cycleRepair-day cycleRepair-night paperArcade-day paperArcade-night
node chunk/play.mjs /tmp/astra-b19/relight/study-SNhGYj/after/pages /tmp/astra-b19/relight/play city '' 5
node chunk/look.mjs wall chunk/shots/wall/reviewNear19 pages=/tmp/astra-b18/skin/trial/pages seed=8 size=1920x1080 rain=off profile=skinNear gate
node chunk/look.mjs city chunk/shots/city/reviewLedger20 pages=/tmp/astra-b20/link/after seed=8 size=1920x1080 rain=off passes=1 profile=passage drumCourt-day dinerLane-day
```

**Next** · Check the verdict and finish the flight evidence. Test the [8A cut](research/linen-shell-preflight.md) before the night changes. Stage the school and the two passages separately. The private T-054 guard awaits its own tests. **Kenny** · [Prowl landing](research/asphalt-episode.md) and visible 1080p times remain open. No shared change or publication. Coastal 3D stays on hold. Local history uses `git --git-dir=capital/old/biome-loop.git --work-tree=.` at project root.

# B18 · 28 December 2026 · Drum Court and the passage surfaces

**Ready for review in B18 · T-052 only.** [Report](BIOME-REPORT.md). The 03:02 review accepted [LUNA](chunk/shots/city/B18-retest-drape/sheet.jpg) at 4 and five [passage views](chunk/shots/city/B18-retest-day/sheet.jpg) as blocks. The [lit ends](chunk/shots/city/B18-retest-night/sheet.jpg) stayed. All twelve passed at the actual launch, 120.

- [T-052 · explanation and checks](chunk/shots/city/B18-entry/metrics.md) · [Entrance](chunk/shots/city/B18-entry/sheet.jpg). B16’s yellow bridge is T-018’s radio link. Both sockets are obstructed. A lit side entrance and parcel counter now face the walk. The private ground treatment restores the B16 slab mapping on the existing 512 px atlas. Compare four day views with reviewPassage16-after. Please judge drumCourt again by day and check the end at night.
- Chrome’s 742 parked records differed from the uniform offline mask’s 694. The installer accounts for the measured difference. The earlier start list missed 27 park views moved to a selector. Check inventory.json for the new run’s real buttons and launch, then use play at 120. This session cannot start Chrome’s local listener. The native trip, lease and paired scans have been rerun here.

**Live checks from capital** · Retain the second night capture.

```sh
node chunk/look.mjs city chunk/shots/city/timePassage18-entry pages=/tmp/astra-b20/link/after seed=8 size=1920x1080 rain=off profile=passage sample=1 drumCourt-day dinerCourt-day dinerLane-day drumGarden-day drumCourt-night drumCourt-night
node chunk/play.mjs /tmp/astra-b20/link/after /tmp/astra-b20/link/play city '' 120
```

**Next** · Read the verdict. Finish the junction and the flat and school plans for B19. Run T-057 on the existing private Wall page. T-054 is separate. Hold T-059 until T-052 passes. **Kenny** · [Prowl’s landing](research/asphalt-episode.md) and visible 1080p readings remain open. Hold publication and Coastal 3D. Local history uses `git --git-dir=capital/old/biome-loop.git --work-tree=.` from the project root. Prior handoffs are in d55ee1c and ba0a61e.

# B17 · 28 December 2026 · Court Walk, Linen Court, Junction 63 and Wall costs

**Ready for review in B17 · T-042, T-048, T-049, T-050.** [Report](BIOME-REPORT.md). B16 passed the passages as blocks, the station finish and the count. The B16 live checks passed on the frozen eight. The new four vehicles were absent from those pages. [Windows](chunk/shots/city/B17-street/glazing.md) · [Passages](chunk/shots/city/B17-passage/sheet.jpg) · [REED light off](chunk/shots/city/B17-reed/sheet.jpg) · [fixture removed](chunk/shots/city/B17-fixture/sheet.jpg) · [platform and settled counts](chunk/shots/wall/B17-bank/metrics.md).

- **T-042** · [Two panes and concrete](chunk/shots/city/B17-glass/metrics.md). Compare stage07 and courtTurn against timeContext15-after by day, timeNight16-after by night and B14 for calls. Moon strips have the same mesh and material in all three versions. The 34 mm dark gaps project to about 0.86 pixels. Sampling is a plausible reason for the stripes. B16 is frozen for this optical comparison. No route or contact edits.
- **T-048** · [Plan](research/linen-survey.png) · [Survey](research/linen-survey.md) · [Checks](chunk/shots/city/B17-linen/metrics.md). Two Prowl returns passed. Linen loses a third of the area and the seated view is shorter. Keep as an ordinary home unless the six pairs show an upgrade. If it falls short, please decide whether to survey the unfitted 8A option above the linen shop at plot 540. Uses original Thread Lane cameras and fleet.
- **T-049** · [Six comparisons](chunk/shots/city/B17-junction/metrics.md). All 52 returns passed and 857 trees meet the land. Judge junction, bakeryCourt and vergePlot as blocks. The turning van needs a free lane. Check all twelve at junctionStart, slot 5. Both pages use the new fleet.
- **T-050** · [Ten families and parked fleet](research/wall-probe.md) · [Corrected totals](research/wall-savings.md). Before first use, 844 calls and 1,367,496 triangles across two passes in the frozen B15 ledger. The combined estimates still miss budget. A 404-row insertion affects box and louvre distances, now corrected. Please decide whether to try the parked skip separately. No shared engine changes.

**Live checks from capital, sequentially.** Four pages checked for freshness, poses and launch index. The builder session cannot bind the local browser port. For sample=1 keep the second reading at the first night pose. The new junction needs the full 12. Only the frozen eight apply to the other two comparisons. Please give the next tasks for the remaining City interiors and edge.

```sh
node chunk/look.mjs city chunk/shots/city/timeGlass17-after pages=/tmp/astra-b17/glass/after seed=8 size=1920x1080 rain=off sample=1 stage07-day courtTurn-day stage07-night stage07-night courtTurn-night
node chunk/look.mjs city chunk/shots/city/reviewLinen17-day pages=/tmp/astra-b17/linen seed=8 size=1920x1080 rain=off sample=1 lnSeatDay tlSeatDay lnStandDay tlStandDay lnOutDay tlOutDay
node chunk/look.mjs city chunk/shots/city/reviewLinen17-night pages=/tmp/astra-b17/linen seed=8 size=1920x1080 rain=off sample=1 lnSeatNight lnSeatNight tlSeatNight lnStandNight tlStandNight lnOutNight tlOutNight
node chunk/look.mjs city chunk/shots/city/timeJunction17-before pages=/tmp/astra-b17/junction/after-B9d8Bb/original/pages seed=8 size=1920x1080 rain=off sample=1 junction bakeryCourt vergePlot junctionTurn streetAir meadowCross
node chunk/look.mjs city chunk/shots/city/timeJunction17-after pages=/tmp/astra-b17/junction/after-B9d8Bb/pages seed=8 size=1920x1080 rain=off sample=1 junction bakeryCourt vergePlot junctionTurn streetAir meadowCross
node chunk/play.mjs /tmp/astra-b17/junction/after-B9d8Bb/pages /tmp/astra-b17/play-junction city '' 5
```

**In progress** · T-052, passage transfer. T-051, eye-only Wall trial on a private copy. **Next** · Read the verdict. Compare the live pictures and counts. Verify the passage approaches and Wall camera sweep. **Kenny** · Decide whether to change [Prowl’s landing rule](research/asphalt-episode.md). Visible timing remains outstanding. Keep Coastal at the plan gate and all publishing on hold. Local biome-loop history uses `git --git-dir=capital/old/biome-loop.git --work-tree=.` from project root.

# B16 · 28 December 2026 · Court Walk, passage destinations and Garrison Wall

**Ready for review in B16 · T-042, T-041, T-044, T-045 (decision), T-047 (controller referral).** [Report](BIOME-REPORT.md). B15 approved T-046 on paper. Bencao stays a normal home. B15 day, night, home and passage pairs are in the report.

- **T-042** · [Windows and shop evidence](chunk/shots/city/B16-rooms/metrics.md) · [REED controls](research/night-trade.md). 217 of 888 windows light after dark. Independent audit found all 868 perimeter edges supported. B15 98 inherited trips, six shop drives and 117 address checks hold. Compare the twelve views below with timeContext15-after for appearance and timeContext15-before for the B14 call cap of +60. Check REED, LUNA and diner by day too. Their physical fittings and lamp edits could affect daylight. The two extra REED pages isolate light 80 and the old housing. There is no per-lamp shadow switch.
- **T-041** · [60 m plan](research/passage-end-map.png) · [six pairs](chunk/shots/city/B16-goals/metrics.md). 32 local drives and all 104 inherited drives held. Source tree contacts 17 → 0. Compare reviewPassage15-after. The shelter and radio canopy need adjustment before any source transfer.
- **T-044** · [12 exposed sections](chunk/shots/wall/B16-bank/metrics.md). Compare exchangePlatform with timeFinish15-after. 20 returns, slot 36 and clearance checks held. Other three views match in the static check only.
- **T-045** · [Live pass sums](chunk/shots/wall/B16-ledger/metrics.md) · [one-page proposal](research/wall-savings.md). Exact last and peak reconciliation at all three views. No renderer edits. Please decide whether to trial whole eye ranges behind opaque cores.
- **T-047** · [Five starts, three builds](research/asphalt-episode.md). Prowl defers landing for 30 ticks under wall pressure and crosses the asphalt, even from a valid drop. Controller decision parked for Kenny. The two City play commands below use the proven east lane, away from this fault.

**Live checks from capital, one at a time.** Seven frozen page paths and all camera names checked against the trial sources. The builder session cannot bind the browser port. Prior live images and counters are saved in B16-street, B16-stage, B16-passages, B16-station and B16-night. Judge new lighting live. Keep timing results provisional.

```sh
node chunk/look.mjs city chunk/shots/city/timeNight16-after pages=/tmp/astra-b16/windows/after seed=8 size=1920x1080 rain=off sample=1 surface10-day surface10-night courtTurn-day courtTurn-night stage07-day stage07-night fitDiner-day fitDiner-night arcadeNear-day arcadeNear-night kitLong-day arcadeBend-day
node chunk/look.mjs wall chunk/shots/wall/timeBank16-after pages=/tmp/astra-b16/station/after-f03esT/pages seed=8 size=1920x1080 sample=1 exchangePlatform exchangePlatform-night,175,22.05,5254,0,90,9,68,night
node chunk/look.mjs city chunk/shots/city/review16-lightOff pages=/tmp/astra-b16/trade/lightOff seed=8 size=1920x1080 rain=off arcadeNear-night
node chunk/look.mjs city chunk/shots/city/review16-fixtureOff pages=/tmp/astra-b16/trade/fixtureOff seed=8 size=1920x1080 rain=off arcadeNear-night
node chunk/look.mjs city chunk/shots/city/reviewPassage16-after pages=/tmp/astra-b16/passages/after seed=8 size=1920x1080 rain=off sample=1 dinerCourt dinerLane drumCourt drumLane dinerCounter drumGarden
node chunk/play.mjs /tmp/astra-b16/fly-windows /tmp/astra-b16/play-windows city
node chunk/play.mjs /tmp/astra-b16/passages/east /tmp/astra-b16/play-passages city
node chunk/play.mjs /tmp/astra-b16/station/after-f03esT/pages /tmp/astra-b16/play-station wall '' 36
```

**Under way** · T-048, survey only at Linen Court 5A, and T-049, private blocks on the B6 rail approach. **Next** · Read the verdict and compare the new live pairs. Resolve the lowest scores first. Submit the second home and junction with access replays. **Kenny** · Decide whether to change Prowl’s landing rule. Keep publication and Coastal 3D on hold. Visible timing text is still missing. No teardown, live build or push. The local biome-loop history and bundle remain in capital/old.

# B15 · 28 December 2026 · Court neighbours, passages, Bencao and the freight station

**Ready for review in B15 · T-042, T-041, T-043 (partial access), T-044, T-045 (measurement request), T-046 (plan).** [Report](BIOME-REPORT.md). B14 passed T-038–040 and the T-037 home plan. Garrison step 4 recorded. Please run the first four timings alone, then the wall pass counter, then the remaining pictures and play runs individually. Chrome cannot bind localhost from my session. All commands below start in capital. Private pages only.

- **T-042** · [54 wall sections](research/wall-faces.md), [six pairs](chunk/shots/city/B15-walls/metrics.md) and [REED, LUNA and the cooker](research/square-trade.md). Main camera +6 to +9 calls in static tests. Live cap +60. Verify the upper storeys, the lit cooker wall and REED ceiling. 117 address columns match, 98 trips and six drives match. [Matched rays](research/context-replay.md) show no new ground ghosts. **A separate Prowl start failed on both versions** at the same two ticks on the asphalt behind 1685. [Exact replay](chunk/shots/city/B15-walls/episode.md). Please assign separately. No control changes.
- **T-041** · [Opening plan](research/housing-lines.png), [before and after](chunk/shots/city/B15-passages/metrics.md) and [leases](research/housing-tenants.md). Independent branch of the B14 campus with real donor buildings on both pages. 20 new round trips, 98 old and six shop drives. All IDs kept. Seventy-four addresses still inside existing proxies. Grade both ends of each passage as blocks. Resolve tree contacts before extending feeders.
- **T-043** · [Home proof](research/bencao-proof.md) and [pairs](chunk/shots/city/B15-home/metrics.md). Compare bn with tl, same posture and time. 62 parks within 15 mm and 2.52°. Both bedrooms and stair trips work, Scout passed four rail crossings. Washroom and loggia permit clean doorway stops only. Deeper turns cause 71 and 30 mm overlaps. Need a decision on view and light before more work. If the outlook fails, [higher-floor fallback](research/bencao-proof.md) needs its own survey.
- **T-044** · [Station](chunk/shots/wall/B15-finish/metrics.md). 20 trips, 16 movement probes, 6,051 support checks, four load traces. Static calls unchanged. Compare day and night. Play at slot 36.
- **T-045** · [Measurement plan](research/wall-savings.md). Please capture reviewSplit15 with the command below. I will match the raw submissions to the frozen mesh catalogue, verify sums and send the live comparison after capture. No game or renderer changes. Static numbers alone cannot close this.
- **T-046** · [Junction 63 PNG](research/edge-junction.png) and [grades](research/edge-junction.md). 11 plots, west drain, bakery at 4.16%. Paper decision only.

```sh
node chunk/look.mjs city chunk/shots/city/timeContext15-before pages=/tmp/astra-b14/shops/after seed=8 size=1920x1080 rain=off sample=1 surface10-day surface10-night courtTurn-day courtTurn-night stage07-day stage07-night fitDiner-day fitDiner-night arcadeNear-day arcadeNear-night kitLong-day arcadeBend-day
node chunk/look.mjs city chunk/shots/city/timeContext15-after pages=/tmp/astra-b15/walls/after seed=8 size=1920x1080 rain=off sample=1 surface10-day surface10-night courtTurn-day courtTurn-night stage07-day stage07-night fitDiner-day fitDiner-night arcadeNear-day arcadeNear-night kitLong-day arcadeBend-day
node chunk/look.mjs wall chunk/shots/wall/timeFinish15-before pages=/tmp/astra-b14/station/after-goiyO6/pages seed=8 size=1920x1080 sample=1 exchangeGround exchangePlatform exchangeRoof exchangeLink exchangeGround-night,129,11.65,5255,0,-59.82647997035568,-10,67,night exchangePlatform-night,175,22.05,5254,0,90,9,68,night exchangeRoof-night,82,22.55,5302,0,-48.990913098429786,4,65,night exchangeLink-night,2,17.92,5254,0,90,0,64,night
node chunk/look.mjs wall chunk/shots/wall/timeFinish15-after pages=/tmp/astra-b15/station/after-SepjMF/pages seed=8 size=1920x1080 sample=1 exchangeGround exchangePlatform exchangeRoof exchangeLink exchangeGround-night,129,11.65,5255,0,-59.82647997035568,-10,67,night exchangePlatform-night,175,22.05,5254,0,90,9,68,night exchangeRoof-night,82,22.55,5302,0,-48.990913098429786,4,65,night exchangeLink-night,2,17.92,5254,0,90,0,64,night
node chunk/look.mjs wall chunk/shots/wall/reviewSplit15 pages=/tmp/astra-b15/station/after-SepjMF/pages seed=8 size=1920x1080 passes=1 profile=wall neon gate exchangeGate
node chunk/look.mjs city chunk/shots/city/reviewPassage15-before pages=/tmp/astra-b14/passages/before seed=8 size=1920x1080 rain=off dinerCourt dinerLane drumCourt drumLane dinerCounter drumGarden
node chunk/look.mjs city chunk/shots/city/reviewPassage15-after pages=/tmp/astra-b14/passages/after seed=8 size=1920x1080 rain=off dinerCourt dinerLane drumCourt drumLane dinerCounter drumGarden
node chunk/look.mjs city chunk/shots/city/reviewHome15 pages=/tmp/astra-b15/home seed=8 size=1920x1080 rain=off bnSeatDay tlSeatDay bnStandDay tlStandDay bnOutDay tlOutDay bnSeatNight tlSeatNight bnStandNight tlStandNight bnOutNight tlOutNight bnApproach bnDock bnLoggia bnStair
node chunk/play.mjs /tmp/astra-b15/fly-walls /tmp/astra-b15/play-walls city
node chunk/play.mjs /tmp/astra-b15/fly-passages /tmp/astra-b15/play-passages city
node chunk/play.mjs /tmp/astra-b15/station/after-SepjMF/pages /tmp/astra-b15/play-station wall '' 36
```

**Next three** · Reconcile the Wall passes, archive the live pairs and address the highest-priority review findings. No scans during timing. No build for publication. **Kenny** · Keep the existing vehicle and Coastal decisions pending. Visible 1080p timing text is still missing. Branch commands from the project root use `git --git-dir=capital/old/biome-loop.git --work-tree=.`. The private bundle is in capital/old.

# B14 · 28 December 2026 · Street materials, arcade, freight yard and homes

**Ready for review in B14 · T-038, T-039, T-040, T-037 (plan), T-011 (limit and decision), T-012 (survey).** [Report](BIOME-REPORT.md). Please run the first four commands in order, one at a time, before any other tests. They also save photos of both station versions. My session cannot bind localhost. Checked the eight page paths, camera names and launch pages. Seed 8 throughout.

- **T-038** · [Failure and repaired material checks](chunk/shots/city/B14-join/metrics.md) and [arcade](chunk/shots/city/B14-kit/metrics.md). Compare the street directly against the final arcade. The intermediate control isolates the join. The first residual tag difference is 85 m from the turn. All 98 trips and 117 leases pass. 315 LUNA rays including the bottom row. The end disc in arcade10 is a separate listening shell. Live increase must stay within 60 calls.
- **T-039** · [Station floor](chunk/shots/wall/B14-floor/metrics.md). One changed private JSON file. 1,579 centres checked, five new and 15 matched trips, 16 motion probes, no extra static calls. Judge the four timeStation pairs. Play starts at 36.
- **T-040** · [Final joined fits](chunk/shots/city/B14-fit/metrics.md) and [lighting](research/lease-join.md). Four sources. Six drives match, the shortest reverse clears the disc by 158.8 mm. Cargo checks use swept boxes. Compare both shops with the B13 street, then use the lamp page to isolate lighting. Play uses the joined fits with the east-lane poster.
- **T-037** · [One page](research/arcade-home.md) · [PNG](research/arcade-home.png). Bencao already exists in the current generator. Its study uses the latest housing sources and leaves them untouched. Approve the home and interior dock reservation before physical tests?
- **T-011** · [Decision](chunk/shots/wall/B14-valley/metrics.md). Even the full eligible static sets contain just 1,168 and 1,206 calls. Cannot save 1,500 from either. Park this trial or authorize counting other families? No renderer change. **T-012** · [Edge studies](research/edge-transfer.md) and [west option](research/edge-drain.png). Survey only. T-024 retained original towers. [Both orders](chunk/shots/monument/B14-display/metrics.md) checked, timing unreliable.

```sh
node chunk/look.mjs city chunk/shots/city/timeArcade14-before pages=/tmp/astra-b14/control seed=8 size=1920x1080 rain=off sample=1 arcade10-day stage07-day
node chunk/look.mjs city chunk/shots/city/timeArcade14-after pages=/tmp/astra-b14/arcade seed=8 size=1920x1080 rain=off sample=1 arcade10-day stage07-day
node chunk/look.mjs wall chunk/shots/wall/timeStation14-before pages=/tmp/astra-b13/station/after-GTocHR/pages seed=8 size=1920x1080 sample=1 exchangeGround exchangePlatform exchangeRoof exchangeLink
node chunk/look.mjs wall chunk/shots/wall/timeStation14-after pages=/tmp/astra-b14/station/after-goiyO6/pages seed=8 size=1920x1080 sample=1 exchangeGround exchangePlatform exchangeRoof exchangeLink
node chunk/look.mjs city chunk/shots/city/reviewJoin14-before pages=/tmp/astra-b13/court seed=8 size=1920x1080 rain=off surface10-day surface10-night courtTurn-day courtTurn-night kitLong-day
node chunk/look.mjs city chunk/shots/city/reviewJoin14-after pages=/tmp/astra-b14/arcade seed=8 size=1920x1080 rain=off surface10-day surface10-night courtTurn-day courtTurn-night kitLong-day
node chunk/look.mjs city chunk/shots/city/reviewControl14 pages=/tmp/astra-b14/control seed=8 size=1920x1080 rain=off surface10-day courtTurn-day kitLong-day
node chunk/look.mjs city chunk/shots/city/reviewArcade14 pages=/tmp/astra-b14/arcade seed=8 size=1920x1080 rain=off arcade10-day arcade10-night stage07-day stage07-night arcadeBend-day arcadeNear-day arcadeBend-night arcadeNear-night
node chunk/look.mjs city chunk/shots/city/reviewFit14-before pages=/tmp/astra-b13/shops/after seed=8 size=1920x1080 rain=off fitDiner-day fitDiner-night fitRepair-day fitRepair-night fitPickup-night fitService
node chunk/look.mjs city chunk/shots/city/reviewFit14-after pages=/tmp/astra-b14/shops/after seed=8 size=1920x1080 rain=off fitDiner-day fitDiner-night fitRepair-day fitRepair-night fitPickup-night fitService
node chunk/look.mjs city chunk/shots/city/reviewLamp14 pages=/tmp/astra-b14/shops/lamp seed=8 size=1920x1080 rain=off fitDiner-night fitPickup-night fitHatch-night
node chunk/play.mjs /tmp/astra-b14/station/after-goiyO6/pages /tmp/astra-b14/station/play wall '' 36
node chunk/play.mjs /tmp/astra-b14/flight /tmp/astra-b14/play city
```

**In progress** · T-041, six housing surveys followed by the first two private block studies. **Next** · Read B14, fix any remaining 3s and prove the approved home’s access. Foreground timing export Plan/collab/timings-B1.txt is outstanding. Wheel and suspension decisions stay with Kenny. Coastal pauses after step 2 for Kenny. No publishing. Local branch via `git --git-dir=capital/old/biome-loop.git --work-tree=.` from the project root.

# B13 · 28 December 2026 · Court Walk, the station and two cost studies

**Ready for review in B13 · T-021, T-038, T-039, T-010 (two shop fits and plan), T-024 (tower trial), T-011 (cost study).** [Report](BIOME-REPORT.md). Please run the first four measurements alone in order from capital, then the remaining live checks. I cannot bind localhost from the builder. All 12 source pages and requested camera names checked. No release build.

- **T-021** · [New leaves](chunk/shots/city/B13-leaves/metrics.md). All wood and pot surfaces match B12. MEND 31/31, 11 returns. Time against the bare street for the 60-call cap, judge day and night against B12.
- **T-038** · [Join](chunk/shots/city/B13-join-near/metrics.md) then [arcade](chunk/shots/city/B13-arcade/metrics.md). Compare reviewJoin13 with reviewStreet13-after and reviewCampus12-after. All 98 trips return. One local proximity flag in each version on matched random input, at different heights. Check stage and lane light, floor fittings and the view north. Play uses the joined east-lane start.
- **T-039** · [Square and bridge](chunk/shots/wall/B13-kit/metrics.md). Fifteen returns. Check four live pairs, including numerals, and station start 36. **T-011** · [Valley](chunk/shots/wall/B13/metrics.md) needs measured cost at three eyes before any change.
- **T-010** · [Diner and repair](chunk/shots/city/B13-shops/metrics.md). Loaded clearances use two swept crates. Reverse margin 158.8 mm. Also seeking approval for the [housing plan](research/lease-passages.md) with just the 1677 passage moved 10 m east around the tower. No demolition.
- **T-024** · [Updated plan](research/park-plan-b12.md) and [one distant family](chunk/shots/monument/B13-tower/metrics.md). A original, B trial. Compare mean GPU span and actual submissions in both orders. Drop the trial if the 1 ms gate or appearance fails. The 12 approaches check switching only.

```sh
node chunk/look.mjs monument /tmp/astra-b13/tower/runA1 pages=/tmp/astra-b13/tower/reference/pages seed=8 size=1920x1080 sample=1 profile=park fountain pondfront
node chunk/look.mjs monument /tmp/astra-b13/tower/runB1 pages=/tmp/astra-b13/tower/proposal/pages seed=8 size=1920x1080 sample=1 profile=park fountain pondfront
node chunk/look.mjs monument /tmp/astra-b13/tower/runB2 pages=/tmp/astra-b13/tower/proposal/pages seed=8 size=1920x1080 sample=1 profile=park fountain pondfront
node chunk/look.mjs monument /tmp/astra-b13/tower/runA2 pages=/tmp/astra-b13/tower/reference/pages seed=8 size=1920x1080 sample=1 profile=park fountain pondfront
node chunk/look.mjs city chunk/shots/city/timeStreet13-before pages=/tmp/astra-b10/court/rain seed=8 size=1920x1080 rain=off sample=1 surface10-day courtTurn-day
node chunk/look.mjs city chunk/shots/city/timeStreet13-after pages=/tmp/astra-b13/court seed=8 size=1920x1080 rain=off sample=1 surface10-day courtTurn-day
node chunk/look.mjs city chunk/shots/city/timeArcade13-before pages=/tmp/astra-b13/campus/control seed=8 size=1920x1080 rain=off sample=1 arcade10-day stage07-day
node chunk/look.mjs city chunk/shots/city/timeArcade13-after pages=/tmp/astra-b13/campus/arcade seed=8 size=1920x1080 rain=off sample=1 arcade10-day stage07-day
node chunk/look.mjs wall chunk/shots/wall/timeStation13-before pages=/tmp/astra-b12/station/after-9ZtX4f/pages seed=8 size=1920x1080 sample=1 exchangePlatform exchangeGround exchangeRoof exchangeLink
node chunk/look.mjs wall chunk/shots/wall/timeStation13-after pages=/tmp/astra-b13/station/after-GTocHR/pages seed=8 size=1920x1080 sample=1 exchangePlatform exchangeGround exchangeRoof exchangeLink
node chunk/look.mjs wall chunk/shots/wall/timeValley13 pages=/tmp/astra-b12/station/after-9ZtX4f/pages seed=8 size=1920x1080 sample=1 neon gate exchangeGate
node chunk/look.mjs city chunk/shots/city/reviewStreet13-before pages=/tmp/astra-b12/court seed=8 size=1920x1080 rain=off courtTurn-day courtTurn-night surface10-day surface10-night kitLong-day
node chunk/look.mjs city chunk/shots/city/reviewStreet13-after pages=/tmp/astra-b13/court seed=8 size=1920x1080 rain=off courtTurn-day courtTurn-night surface10-day surface10-night kitLong-day
node chunk/look.mjs city chunk/shots/city/reviewJoin13 pages=/tmp/astra-b13/campus/join seed=8 size=1920x1080 rain=off courtTurn-day surface10-day kitLong-day courtNorth campusAir arcade10 stage07 westTurn
node chunk/look.mjs city chunk/shots/city/reviewArcade13-before pages=/tmp/astra-b13/campus/control seed=8 size=1920x1080 rain=off arcade10-day stage07-day arcade10-night stage07-night arcadeNear-day arcadeBend-day arcadeBend-night campusAir
node chunk/look.mjs city chunk/shots/city/reviewArcade13-after pages=/tmp/astra-b13/campus/arcade seed=8 size=1920x1080 rain=off arcade10-day stage07-day arcade10-night stage07-night arcadeNear-day arcadeBend-day arcadeBend-night campusAir
node chunk/look.mjs city chunk/shots/city/reviewShops13-before pages=/tmp/astra-b13/shops/before seed=8 size=1920x1080 rain=off fitDiner fitRepair fitHatch fitPickup fitService fitCorner fitRepair-night fitDiner-night
node chunk/look.mjs city chunk/shots/city/reviewShops13-after pages=/tmp/astra-b13/shops/after seed=8 size=1920x1080 rain=off fitDiner fitRepair fitHatch fitPickup fitService fitCorner fitRepair-night fitDiner-night
node chunk/look.mjs monument chunk/shots/monument/reviewTower13-before pages=/tmp/astra-b13/tower/reference/pages seed=8 size=1920x1080 fountain-day fountain-night pondfront-day pondfront-night
node chunk/look.mjs monument chunk/shots/monument/reviewTower13-after pages=/tmp/astra-b13/tower/proposal/pages seed=8 size=1920x1080 fountain-day fountain-night pondfront-day pondfront-night
node chunk/play.mjs /tmp/astra-b13/station/after-GTocHR/pages /tmp/astra-b13/station/play wall '' 36
node chunk/play.mjs /tmp/astra-b13/campus/play /tmp/astra-b13/campus/flight city
```

**Next** · Plan T-037 beside Thread Lane. Read B13 and revise weak views. Reconcile the two measured cost studies and keep only approved work in private builds. For Kenny, the foreground timing file is missing and any changes to suspension or wheel animation need a later decision. Coastal waits after step 2. Local branch via `git --git-dir=capital/old/biome-loop.git --work-tree=.` from the project root.

# B12 · 27 December 2026 · Office, Court Walk and two block revisions

**Ready for review in B12 · T-035 (office), T-021, T-018, T-036, T-024 (timing only), T-010 (two plans only).** [Report](BIOME-REPORT.md). Please run the first three commands alone and in order from capital. My browser cannot listen locally. Verified all page dates and locations. Identify any change from the approved views. Does B11 now cover City step 6? No other step advanced on my authority.

- **T-024** · [Evidence](chunk/shots/monument/B12/metrics.md). The one command runs plain, probe and plain, with overlapping clocks tested on fixtures. I’ll update the plan once the three windows are in. No renderer or simplification change.
- **T-035** · [Towers](chunk/shots/towers/B12/metrics.md). Matching lamp slots, 12 identical CPU pairs and 12 returns. No added warnings. Please check six live pairs and play.
- **T-021** · [Tree and two DEW lights](chunk/shots/city/B12-street/metrics.md). 107 groups down to 19. Compare total draws with the pre-kit rain build and appearance with B10 street. 11 return routes clear.
- **T-018** · [West](chunk/shots/city/B12-west/metrics.md), [east](chunk/shots/city/B12-east/sheet.jpg), [kiln to market](chunk/shots/city/B12-yard/sheet.jpg). All 85 trips replayed. The play page changes only the launch to the east lane. **T-010** · [Diner and repair shop plans](research/lease-edge.md) keep the exact leases. Approve a private fit test? The repair approach requires reversing.
- **T-036** · [Banks](chunk/shots/wall/B12/metrics.md) and [controls](chunk/shots/wall/B12-anchor/sheet.jpg). 15 returns, volume and travel replay identical. Added 74% to B11 building volume to restore original coverage. Play from 36 inside the station. A separate upward jet stress test hit a rail.

```sh
node chunk/audit/park-look.mjs
node chunk/look.mjs city chunk/shots/city/timeStreet12-before pages=/tmp/astra-b10/court/rain seed=8 size=1920x1080 rain=off sample=1 surface10-day courtTurn-day
node chunk/look.mjs city chunk/shots/city/timeStreet12-after pages=/tmp/astra-b12/court seed=8 size=1920x1080 rain=off sample=1 surface10-day courtTurn-day
node chunk/look.mjs towers chunk/shots/towers/reviewOffice12-1before pages=/tmp/astra-b11/office/pages seed=8 jobSeed=1 size=1600x900 boardroom jobOffice
node chunk/look.mjs towers chunk/shots/towers/reviewOffice12-1after pages=/tmp/astra-b12/office/pages seed=8 jobSeed=1 size=1600x900 boardroom jobOffice
node chunk/look.mjs towers chunk/shots/towers/reviewOffice12-2before pages=/tmp/astra-b11/office/pages seed=8 jobSeed=2 size=1600x900 boardroom jobOffice
node chunk/look.mjs towers chunk/shots/towers/reviewOffice12-2after pages=/tmp/astra-b12/office/pages seed=8 jobSeed=2 size=1600x900 boardroom jobOffice
node chunk/look.mjs towers chunk/shots/towers/reviewOffice12-3before pages=/tmp/astra-b11/office/pages seed=8 jobSeed=3 size=1600x900 boardroom jobOffice
node chunk/look.mjs towers chunk/shots/towers/reviewOffice12-3after pages=/tmp/astra-b12/office/pages seed=8 jobSeed=3 size=1600x900 boardroom jobOffice
node chunk/play.mjs /tmp/astra-b12/office/pages /tmp/astra-b12/office/play towers
node chunk/look.mjs city chunk/shots/city/reviewStreet12-before pages=/tmp/astra-b10/court/street seed=8 size=1920x1080 rain=off courtFirst-day courtTurn-day surface10-day surface2-day courtRoof-day courtBridge-day kitLong-day counter2-day surface10-night courtTurn-night
node chunk/look.mjs city chunk/shots/city/reviewStreet12-after pages=/tmp/astra-b12/court seed=8 size=1920x1080 rain=off courtFirst-day courtTurn-day surface10-day surface2-day courtRoof-day courtBridge-day kitLong-day counter2-day surface10-night courtTurn-night
node chunk/look.mjs city chunk/shots/city/reviewCampus12-before pages=/tmp/astra-b12/campus/before seed=8 size=1920x1080 westTurn campusAir kiln36 market43 radio40 radioAvenue eastRoad arcade10 stage07 kilnCourt eastAir
node chunk/look.mjs city chunk/shots/city/reviewCampus12-after pages=/tmp/astra-b12/campus/after seed=8 size=1920x1080 westTurn campusAir kiln36 market43 radio40 radioAvenue eastRoad arcade10 stage07 kilnCourt eastAir
node chunk/play.mjs /tmp/astra-b12/campus/play /tmp/astra-b12/campus/flight city
node chunk/look.mjs wall chunk/shots/wall/reviewStation12-before pages=/tmp/astra-b11/station/after-LbH1hF/pages seed=8 size=1920x1080 exchangeAir exchangeBasin exchangeRoad exchangeRoof exchangeClimb exchangePlatform exchangeGround exchangeTurns exchangeWest exchangeLink exchangeRing exchangeWall exchangeGate
node chunk/look.mjs wall chunk/shots/wall/reviewStation12-after pages=/tmp/astra-b12/station/after-9ZtX4f/pages seed=8 size=1920x1080 exchangeAir exchangeBasin exchangeRoad exchangeRoof exchangeClimb exchangePlatform exchangeGround exchangeTurns exchangeWest exchangeLink exchangeRing exchangeWall exchangeGate
node chunk/play.mjs /tmp/astra-b12/station/after-9ZtX4f/pages /tmp/astra-b12/station/play wall '' 36
```

**Next** · Reconcile measured costs and render checks with this report. Resolve the lowest-scoring views. Use approved layouts for the next fit and architecture tests. For Kenny, decide later whether to change suspension and wheel animation. Foreground times still need Plan/collab/timings-B1.txt. Coastal pauses after layout approval by Claude for Kenny’s decision. No publication. Local branch via `git --git-dir=capital/old/biome-loop.git --work-tree=.` from the project root.

# B11 · 27 December 2026 · City lamps and two block studies

**Ready for review in B11 · T-035 (City), T-031, T-018 (2c west and east), T-036 (blocks), T-024 (approved probe only).** [Report](BIOME-REPORT.md). B10 passed T-017 rain and approved the station layout. No live changes. Browser listen still blocked here. Verified page paths and fresh private builds, offline shader cases, 30 geometry pairs and 155 light updates. Run commands from capital one at a time. Please measure Monument alone first as Kenny approved, then compare City live against B9.

- **T-035** · [City lamps](chunk/shots/city/B11-jobs/metrics.md). The shader reads the final four lamps. At jobTray 3 the bank had shifted 374–380 m away. All 45 comparisons fail on B10 and match B9 after repair. All 40 desk and street comparisons unchanged. 39 trips, four full scans, same overlap warnings. Confirm light in all 15 pairs.
- **T-031** · [Dry boardroom](chunk/shots/towers/B11/metrics.md). Table water and its cleanup point gone. All six other marks unchanged. 12 trips. Office integration waits.
- **T-018** · [West](chunk/shots/city/B11-west/sheet.jpg), [east](chunk/shots/city/B11-east/sheet.jpg), [yards](chunk/shots/city/B11-yard/sheet.jpg) and [checks](research/campus-east.md). Open corner, terraced seats and 13 bays with a listening shell. 70 returns, separate 09 success, six sites +5.7%. Judge campusAir and the kiln opening. [T-010 register](research/campus-register.md) identifies 20 retail hosts and three housing passages needing refits. Planning only.
- **T-036** · [Station](chunk/shots/wall/B11/metrics.md), [channel](chunk/shots/wall/B11-channel/sheet.jpg), [landmarks](chunk/shots/wall/B11-landmarks/sheet.jpg). Loaded Rover kept its 20 kg crate on both 1,025 m routes. The controller ignores carried mass for suspension. Wheel animation leads the grade by up to 149 mm. An unrestricted car landed hard after the crest, the 12 m/s probe passed. Assess the space as blocks only.

```sh
node chunk/audit/park-look.mjs
node chunk/look.mjs city chunk/shots/city/reviewLamp11-3before pages=/tmp/astra-b9/jobs/pages seed=8 jobSeed=3 size=1600x900 jobTray jobKitchen jobPartyLoggia jobParty jobPartyKitchen
node chunk/look.mjs city chunk/shots/city/reviewLamp11-3after pages=/tmp/astra-b11/city/pages seed=8 jobSeed=3 size=1600x900 jobTray jobKitchen jobPartyLoggia jobParty jobPartyKitchen
node chunk/look.mjs city chunk/shots/city/reviewLamp11-1before pages=/tmp/astra-b9/jobs/pages seed=8 jobSeed=1 size=1600x900 jobTray jobKitchen jobPartyLoggia jobParty jobPartyKitchen
node chunk/look.mjs city chunk/shots/city/reviewLamp11-1after pages=/tmp/astra-b11/city/pages seed=8 jobSeed=1 size=1600x900 jobTray jobKitchen jobPartyLoggia jobParty jobPartyKitchen
node chunk/look.mjs city chunk/shots/city/reviewLamp11-2before pages=/tmp/astra-b9/jobs/pages seed=8 jobSeed=2 size=1600x900 jobTray jobKitchen jobPartyLoggia jobParty jobPartyKitchen
node chunk/look.mjs city chunk/shots/city/reviewLamp11-2after pages=/tmp/astra-b11/city/pages seed=8 jobSeed=2 size=1600x900 jobTray jobKitchen jobPartyLoggia jobParty jobPartyKitchen
node chunk/look.mjs city chunk/shots/city/reviewLane11 pages=/tmp/astra-b11/city/pages seed=8 jobSeed=3 size=1600x900 laneBot-day laneBot-night deskB-seat-day deskB-seat-night
node chunk/play.mjs /tmp/astra-b11/city/pages /tmp/astra-b11/city/play city
node chunk/look.mjs towers chunk/shots/towers/reviewOffice11 pages=/tmp/astra-b11/office/pages seed=8 jobSeed=3 size=1600x900 boardroom jobOffice
node chunk/look.mjs city chunk/shots/city/reviewCampus11-before pages=/tmp/astra-b11/campus/before seed=8 size=1920x1080 westTurn stage07 arcade10 campusAir westLane wares09 eastRoad eastNorth eastCup eastAir eastLane kiln36 kilnCourt radio40 radioAvenue market43 house43
node chunk/look.mjs city chunk/shots/city/reviewCampus11-after pages=/tmp/astra-b11/campus/after seed=8 size=1920x1080 westTurn stage07 arcade10 campusAir westLane wares09 eastRoad eastNorth eastCup eastAir eastLane kiln36 kilnCourt radio40 radioAvenue market43 house43
node chunk/play.mjs /tmp/astra-b11/campus/after /tmp/astra-b11/campus/play city
node chunk/look.mjs wall chunk/shots/wall/reviewStation11-before pages=/tmp/astra-b11/station/before-gpguME/pages seed=8 size=1920x1080 exchangePlatform exchangeGround exchangeRoad exchangeRoof exchangeAir exchangeTurns exchangeBasin exchangeLink exchangeWest exchangeGate exchangeRing exchangeWall exchangeClimb
node chunk/look.mjs wall chunk/shots/wall/reviewStation11-after pages=/tmp/astra-b11/station/after-LbH1hF/pages seed=8 size=1920x1080 exchangePlatform exchangeGround exchangeRoad exchangeRoof exchangeAir exchangeTurns exchangeBasin exchangeLink exchangeWest exchangeGate exchangeRing exchangeWall exchangeClimb
node chunk/play.mjs /tmp/astra-b11/station/after-LbH1hF/pages /tmp/astra-b11/station/play wall
```

**Next** · Complete T-021 tree, two-sided DEW lighting and merged material batches. Use T-024 pass measurements to rank savings. Apply Claude's decisions before fitting the 20 leases or integrating the office. Still need the finished Chrome timing text at Plan/collab/timings-B1.txt. No publishing. Coastal City stops after step 2 for Kenny. Local branch via git --git-dir=capital/old/biome-loop.git --work-tree=. from project root.

# B10 · 27 December 2026 · West campus and Court Walk

**Ready for review in B10 · T-031, T-017, T-018 (2c west), T-035 (City only), T-021, T-024 (probe), T-036 (revised plan only).** [Report](BIOME-REPORT.md). B9 passed City rooms, scanner, campus blocks and Station A with conditions. No live changes. The browser in my session cannot listen on localhost. All pages built privately, paths and timestamps checked, job and street shaders audited offline. Please run the commands from capital one by one, play and timing alone.

- **T-031** · [Office](chunk/shots/towers/B10/metrics.md). Table water is now 149 × 13 pixels plus three separate beads, with a broken reflection and no rim. The private page is separate from City integration.
- **T-017** · [Rain](chunk/shots/city/B10/metrics.md). The bands came from the light pass. Upright walls get even dampness, plaster runs begin at each high edge and end within 2.59 m.
- **T-018** · [West lane](research/campus-west.md), [shops](chunk/shots/city/B10-shops/sheet.jpg), [roofs](chunk/shots/city/B10-roofs/sheet.jpg), [volume and sections](research/campus-density.png). 34 returns, 3,843 surface checks, all four pavement corners clear. Three attempts upstairs at 09 failed and are parked. Both pottery approaches and the lower entrance passed. Please decide on the stair layout. The [six sites](research/campus-density.md) gain 5.7% in volume. Only 07, 10 and 24 built.
- **T-035** · [City integration](chunk/shots/city/B10-jobs/metrics.md). All 30 offline frames unchanged. The same 8, 11 and 25 overlap flags remain. All four full scans clear. City only, the office awaits approval.
- **T-021** · [Whole street](chunk/shots/city/B10-street/metrics.md), [five extra angles](chunk/shots/city/B10-detail/metrics.md). Check white model, day, night, signs, foliage, ground joins and cost. 11 routes returned.
- **T-024** · Please run the repository probe below. The B9 reference timed successfully. Awaiting these data before ranking the work. **T-036** · [Map and section](research/wall-exchange.png) and [two street changes](research/wall-exchange.md). 9.51% max. No loaded drive claimed. Please assess before the station trial.

```sh
node chunk/look.mjs towers chunk/shots/towers/reviewOffice10 pages=/tmp/astra-b10/jobs/pages seed=8 jobSeed=3 size=1600x900 boardroom jobOffice
node chunk/look.mjs city chunk/shots/city/reviewRain10 pages=/tmp/astra-b10/court/rain seed=8 size=1920x1080 rain=on surface40-day surface10-day
node chunk/look.mjs city chunk/shots/city/reviewWest10-before pages=/tmp/astra-b10/campus/before seed=8 size=1920x1080 westLane westTurn westAerial campusAir campusGround campusRoad stage07 arcade10 terrace24 millRamp press02 wares09 linen22 cups29
node chunk/look.mjs city chunk/shots/city/reviewWest10-after pages=/tmp/astra-b10/campus/after seed=8 size=1920x1080 westLane westTurn westAerial campusAir campusGround campusRoad stage07 arcade10 terrace24 millRamp press02 wares09 linen22 cups29
node chunk/play.mjs /tmp/astra-b10/campus/after /tmp/astra-b10/campus/play city
node chunk/audit/park-look.mjs
node chunk/look.mjs city chunk/shots/city/reviewCity10-1 pages=/tmp/astra-b10/city/pages seed=8 jobSeed=1 size=1600x900 jobParty jobPartyKitchen jobPartyLoggia jobKitchen jobTray
node chunk/look.mjs city chunk/shots/city/reviewCity10-2 pages=/tmp/astra-b10/city/pages seed=8 jobSeed=2 size=1600x900 jobParty jobPartyKitchen jobPartyLoggia jobKitchen jobTray
node chunk/look.mjs city chunk/shots/city/reviewCity10-3 pages=/tmp/astra-b10/city/pages seed=8 jobSeed=3 size=1600x900 jobParty jobPartyKitchen jobPartyLoggia jobKitchen jobTray
node chunk/play.mjs /tmp/astra-b10/city/pages /tmp/astra-b10/city/play city
node chunk/look.mjs city chunk/shots/city/reviewWhite10 pages=/tmp/astra-b10/court/white seed=8 size=1920x1080 rain=off courtTurn-day surface10-day
node chunk/look.mjs city chunk/shots/city/reviewStreet10-before pages=/tmp/astra-b10/court/rain seed=8 size=1920x1080 rain=off courtFirst-day courtTurn-day surface10-day surface2-day courtRoof-day courtBridge-day counter2-day surface10-night courtTurn-night
node chunk/look.mjs city chunk/shots/city/reviewStreet10-after pages=/tmp/astra-b10/court/street seed=8 size=1920x1080 rain=off courtFirst-day courtTurn-day surface10-day surface2-day courtRoof-day courtBridge-day counter2-day surface10-night courtTurn-night
node chunk/look.mjs city chunk/shots/city/reviewDetail10 pages=/tmp/astra-b10/court/street seed=8 size=1920x1080 rain=off repair,-524.411875,11.55,5993.016903,0,182.004611,-14,66,day sewing,-513.142984,18.7,6034.669208,0,-87.995389,13,66,day northToe,-522.431926,11.55,5927.657645,0,-87.995389,20,66,day teaToe,-511.899235,11.55,5994.159911,0,2.004611,9,66,day drain,-519.301798,10.84,5997.360811,0,182.004611,32,66,day
node chunk/look.mjs city chunk/shots/city/timeStreet10-before pages=/tmp/astra-b10/court/rain seed=8 size=1920x1080 rain=off sample=1 surface10-day courtTurn-day
node chunk/look.mjs city chunk/shots/city/timeStreet10-after pages=/tmp/astra-b10/court/street seed=8 size=1920x1080 rain=off sample=1 surface10-day courtTurn-day
```

**Next** · Read B10 review. Resolve the office and 09 decision, measure the park costs, then test the eastern campus and station to the same standard. Kenny’s B1 foreground file is still missing. Coastal City stops at the layout until approved. No publication. The private local branch is accessible via `git --git-dir=capital/old/biome-loop.git --work-tree=.` at project root.

# B9 · 27 December 2026 · Court Walk, rooms, scanner and Garrison Wall

**Ready for review in B9 · T-006, T-031, T-017, T-018 (2a and 2b), T-034, T-033.** T-024 has a separate measurement request below. [Progress](BIOME-REPORT.md) includes all 88 cells. B8 cleared Thread Lane, the district plan with conditions and the two contact trials. No live page, renderer or game collision changes. Local look still blocked by listen EPERM. Checked the paths and stage outputs. Please run the live tests below from capital, one command at a time.

- **T-006 and T-031** · [Punch and overflow](chunk/shots/city/B9-jobs/metrics.md), [table film](chunk/shots/towers/B9-jobs/metrics.md). All 51 returns and 519,186 support checks hold. Only the three areas changed. The punch is also visible from the kitchen. Judge the grain, grout, reflections and water edge.
- **T-017** · [Four lamps and wear](chunk/shots/city/B9/metrics.md), [paving](chunk/shots/city/B9-paving/metrics.md). Three plaster offsets, restricted paint chips and 36 slab variations. Check the 40 m walls in rain and the night route up. T-021 component studies stay separate pending this decision.
- **T-018** · [Marked plan](research/court-refits.png) and [reasons](research/court-refits.md). Please decide on the four door layouts and six replacement plans before any build. [Campus pairs](chunk/shots/city/B9-campus/metrics.md) retain the solid plinth on 22. Eleven returns, no camera correction. Review the newly open walk against the loss of volume and the four inherited pavement intrusions.
- **T-034** · [All baselines](research/solid-starts-b9.md) and [13 pairs](chunk/shots/city/B9/starts.json). 55,245 matching rays, 814 original starts, four corrected and none skipped. Coast still fails. Both partial-run controls fail as intended. The Dash wall test catches the crossing.
- **T-033** · [Plans](research/wall-layout.png) and [numbers](research/wall-layout.md). Recommend Station exchange A for a shorter, clearer approach. Please choose. No 3D yet.

```sh
D=/tmp/astra-b9
node chunk/look.mjs city chunk/shots/city/reviewJobs9-1 pages=$D/jobs/pages seed=8 jobSeed=1 size=1600x900 jobPartyLoggia jobPartyKitchen
node chunk/look.mjs city chunk/shots/city/reviewJobs9-3 pages=$D/jobs/pages seed=8 jobSeed=3 size=1600x900 jobKitchen jobTray
node chunk/look.mjs towers chunk/shots/towers/reviewJobs9-3 pages=$D/jobs/pages seed=8 jobSeed=3 size=1600x900 boardroom jobOffice
p=$D/court/repair
o=chunk/shots/city/reviewSurface9
node chunk/look.mjs city "$o-day" pages=$p seed=8 size=1920x1080 rain=off surface2-day surface10-day surface40-day wall2-day counter2-day paving2-day
node chunk/look.mjs city "$o-night" pages=$p seed=8 size=1920x1080 rain=off surface2-night surface10-night surface40-night
node chunk/look.mjs city "$o-wet" pages=$p seed=8 size=1920x1080 rain=on surface2-day surface10-day surface40-day
for stage in before after; do
  node chunk/look.mjs city chunk/shots/city/reviewCampus9-$stage pages=$D/campus/$stage seed=8 size=1920x1080 campusGround campusRoad campusAir campusStair campusLink campusBend
done
node chunk/play.mjs $D/campus/after $D/campus/play city
```

**T-024 in progress** · [Motion](chunk/shots/monument/B9/metrics.md), [coverage](research/park-occlusion-b8.md) and [provisional order](research/park-plan-b9.md). Please run these two [pass measurements](research/park-passes-b9.md) separately with nothing else running. Both pages freeze B7's 88/12 threshold for this comparison. The motion proposal is a separate test. Leave the JSON in place for analysis.

```sh
P=/tmp/astra-b9/passes
node chunk/look.mjs monument "$P/reference" pages="$P/study" seed=8 size=1920x1080 sample=1 fountain pondfront
node "$P/look.mjs" monument "$P/results" pages="$P/probe" seed=8 size=1920x1080 sample=1 fountain pondfront
```

**Next three** · Read Claude’s decisions, then integrate only approved rooms in test builds, finish the street after the surfaces pass and revise the park plan with the measured costs. For Kenny, the foreground B1 timing export is still missing. Coastal City remains on hold before 3D. No publication. Local branch via `git --git-dir=capital/old/biome-loop.git --work-tree=.` from project root.

# B8 · 27 December 2026 · Court Walk, rooms and City integration

**Ready for review in B8 · T-006, T-031, T-032, T-017, T-018 (plan only), T-029 (steps 1–3 only).** No live or shared engine edits. [Report](BIOME-REPORT.md) has all 88 steps. Local browser launch is blocked at listen EPERM. I verified the page paths, build times, named views, both biome shader substitutions and CPU diagnostics. Please check GPU errors and scores on these pages from capital.

- **T-006 and T-031** · [Party](chunk/shots/city/B8-party/metrics.md), [loggia](chunk/shots/city/B8-balcony/metrics.md), [takeaway](chunk/shots/city/B8-kitchen/metrics.md), [office](chunk/shots/towers/B8/metrics.md). One fresh jobs page for both biomes. All 51 trips returned. [Wet films](research/job-film-b8.md) passed 519,186 support probes. [Extra angles](chunk/shots/city/B8-stops/sheet.jpg) reveal the sink and the tea behind the cake. The original wash eye sees the overflow. Judge lamp reflection, carpet fade and tray light live. The three office hook rises now differ by 2–3 mm in the study. Main hooks unchanged.
- **T-032** · [Thread Lane](chunk/shots/city/B8-lane/metrics.md). The fresh integrated rebuild matches the approved B7 page across all five geometry pairs, light uploads, 18 berths, overlap and repeat checks. Please check all ten views and City play.
- **T-017** · [Court costs](chunk/shots/city/B8/metrics.md). Camera centres hit the stair face at 2, 10 and 40 m. Six 1K sets, four CC0 and two original, twelve lamps. Check the pale paving for repetition, seams and night readability. Please measure both stages.
- **T-018** · [District plan](research/court-district.md) and [map](research/court-district.png). Two collector junctions reach street centrelines. Four shops require refits, including the linen address under the landing. Approve or revise before any district work.
- **T-029** · [Paired trials](research/city-recovery-b8.md) and [scan results](chunk/shots/city/B8-recovery/metrics.md). Original car and Crawl crossings reproduced. Both recovered runs had zero crossings. Please decide next steps. No shared collision change.

```sh
D=/tmp/astra-b8
for s in 1 2 3; do
  node chunk/look.mjs city chunk/shots/city/reviewJobs8-$s pages=$D/jobs/pages seed=8 jobSeed=$s size=1600x900 jobParty jobPartyKitchen jobPartyLoggia jobKitchen jobTray
  node chunk/look.mjs towers chunk/shots/towers/reviewJobs8-$s pages=$D/jobs/pages seed=8 jobSeed=$s size=1600x900 jobOffice boardroom
done
node chunk/look.mjs city chunk/shots/city/reviewLane8 pages=$D/lane/rebuild seed=8 size=1920x1080 deskB-seat-day laneBot-day laneRoad-day laneAir-day lane40-day deskB-seat-night laneBot-night laneRoad-night laneAir-night lane40-night
node chunk/play.mjs $D/lane/rebuild $D/play city
for stage in before after; do
  p=$D/surfaces/$stage
  o=chunk/shots/city/reviewSurface8-$stage
  node chunk/look.mjs city "$o-day" pages=$p seed=8 size=1920x1080 rain=off surface2-day surface10-day surface40-day wall2-day counter2-day paving2-day
  node chunk/look.mjs city "$o-night" pages=$p seed=8 size=1920x1080 rain=off surface2-night surface10-night surface40-night wall2-night counter2-night paving2-night
  node chunk/look.mjs city "$o-wet" pages=$p seed=8 size=1920x1080 rain=on surface2-day surface10-day surface40-day wall2-day counter2-day paving2-day
  node chunk/look.mjs city "$o-time" pages=$p seed=8 size=1920x1080 rain=off sample=1 surface2-day surface10-day
done
```

**Continuing** · T-024 park motion and pass timings, T-033 Wall plan, then B8 revisions. T-008 still needs the completed visible Chrome output at Plan/collab/timings-B1.txt. Keep Coastal City at the plan gate. The local branch uses git --git-dir=capital/old/biome-loop.git --work-tree=. from root because the main .git is protected. No publication or push.

# B7 · 27 December 2026 · Court Walk, Thread Lane and cleanup rooms

**Ready for review in B7 · T-007, T-006, T-030, T-031.** All sources and studies are local. No publication, controls or shared engine edits. [Report](BIOME-REPORT.md) tracks all 88 steps, five passed through B6. The builder’s live launch cannot bind to localhost. Please score the staged pages from capital and check GPU errors.

- **T-007** · [Day pairs and cost](chunk/shots/city/B7-street/metrics.md). Preserved desk sightlines, 18 returns and three street trips. At 40 m the largest wall fell from 18.93% to 12.63%. Please check the warm room against its neighbour, the stair and the next turn at night.
- **T-006** · [Party](chunk/shots/city/B7-party/metrics.md), [balcony](chunk/shots/city/B7-balcony/metrics.md) and [takeaway](chunk/shots/city/B7-kitchen/metrics.md). Three events per room. 39 returns. All three jobs and control reached 3,000 lines without crossings or ray disagreement. [Real gaps fixed](research/party-support-b7.md) at 48 dish joins. The broad tool still flags supported stacks, broth and stemmed glasses. Check task light and wet surfaces.
- **T-030** · [Street against blocks](chunk/shots/city/B7/metrics.md). No duplicate masses, wings or addresses. Eleven trips and 892 rail samples pass. The upper guard now slopes. Behind the copy counter the staff opening is 1.01 m and the aisle is 1.06 m.
- **T-031** · [Mail run, retirement and leak](chunk/shots/towers/B7/metrics.md). All 12 returns and 2,028 clearance probes passed. All jobs match 3,547 overlap records, one ghost and the control car crossing at (2309.2, 11.8, 6811.8). Check carpet, clues and boardroom.

```sh
for stage in before trial; do
  dir=/tmp/astra-b7/lane
  if [ "$stage" = before ]; then dir="$dir/before"; fi
  node chunk/look.mjs city chunk/shots/city/reviewLane7-$stage pages="$dir" seed=8 size=1920x1080 deskB-seat-day laneBot-day laneRoad-day laneAir-day lane40-day deskB-seat-night laneBot-night laneRoad-night laneAir-night lane40-night
done
node chunk/play.mjs /tmp/astra-b7/lane /tmp/astra-b7/play city
node chunk/look.mjs city chunk/shots/city/reviewStreet7 pages=/tmp/astra-b7/street/pages seed=8 size=1600x900 courtNorth courtFirst courtRoof courtStair courtSouth arcadeDesk dyeDesk courtBridge
for s in 1 2 3; do
  node chunk/look.mjs city chunk/shots/city/reviewJobs7-$s pages=/tmp/astra-b7/final/pages seed=8 jobSeed=$s size=1600x900 jobParty jobPartyKitchen jobPartyLoggia jobKitchen jobTray
  node chunk/look.mjs towers chunk/shots/towers/reviewJobs7-$s pages=/tmp/astra-b7/jobs/pages seed=8 jobSeed=$s size=1600x900 jobOffice boardroom
done
```

**In progress, separate from scoring** · T-024 needs a live breakdown to rank the next saving. Please run `node chunk/look.mjs monument chunk/shots/monument/rankStudy7 pages=/tmp/astra-park-zmtpWB/study seed=8 size=1920x1080 passes=1 fountain pondfront`. Please review the [T-029 experiment plan](research/city-contacts.md) before any shared change. The embedded controls remain unresolved.

**Next three steps** · 1) Court surface trial T-017 on the B6 approved area with [CC0 maps](research/court-materials.md). 2) Park motion, hidden geometry and cost plan T-024. 3) Apply review revisions and pursue matched contact tests only within scope. Kenny’s foreground 1080p run is still pending. Coastal City pauses after its layout. No release candidate. Local history uses `git --git-dir=capital/old/biome-loop.git --work-tree=.` from the project root. The normal Git directory cannot be written in this session.

# B6 · 27 December 2026 · City streets, job rooms and park timing

**Ready for review in B6 · T-019, T-020, T-007, T-006, T-028, T-024 (sampler only).** The [report](BIOME-REPORT.md) tracks the same eight steps for all 11 biomes. B5 passed the block design and five kit views. No live files or shared renderer changed. The builder’s live launch fails at localhost with EPERM before rendering. Please check GPU errors first. Use fresh output folders under capital.

- **T-019 and T-020** · [Blocks](chunk/shots/city/B6-court/metrics.md) and [kit](chunk/shots/city/B6-kit/metrics.md). The test pages disable the old lamp updater. All five block routes and seven kit routes return, with 290 checks along the sloping rails. The south end now opens into the repair bay. B5 variety and detail 3 there, builder estimates 4 now.
- **T-007** · [Prior scores](chunk/shots/city/B6-lane/metrics.md) and [trial scores, costs and images](chunk/shots/city/B6-street/metrics.md). West counter, concert order, lamp and striped flat shade. Road was 2 for space, variety and detail. I estimate 4 in the trial. The bot’s distant tag and 40 m context still look weak. Both copies have zero crossings on 3,000 lines. All 18 parking runs pass.
- **T-006** · [Party and kitchen](chunk/shots/city/B6/metrics.md) and [finance](chunk/shots/towers/B6/metrics.md), three opt-in versions each, 51 unloaded returns. Please judge which service views need improvement. Some builder scores remain 3. [Support checks](research/job-support.md) account for each apparent floating glass. Towers retains a control car crossing near (4.7, 19.6, 6827) and two ghost hits. No claim of clean whole-biome checks.
- **T-028** · [Railway](chunk/shots/city/B6-edge/metrics.md) · [Plan](research/edge-blocks-b6.png) · [Independent check](research/edge-check-b6.md). The terrace workshop faces the junction and fenced plots now occupy the rear strip. 44 unloaded trips. A 1.65 m loaded route is unproven.
- **T-024** · [Park comparison](chunk/shots/monument/B6/metrics.md). Live fountain eye fell from 15.34M to 9.64M. Please run the two timing commands separately while idle. The sampler now holds its requested 1080p or fails explicitly. Motion, eye and shadow costs remain open. No renderer approval requested yet.

```sh
node chunk/look.mjs city chunk/shots/city/reviewCourt6 pages=/tmp/astra-b6/court/pages seed=8 size=1600x900 courtNorth courtFirst courtTurn courtStair courtRoof courtSouth
node chunk/look.mjs city chunk/shots/city/reviewKit6 pages=/tmp/astra-b6/kit/pages seed=8 size=1600x900 courtSouth courtStair kitMid courtTurn kitClose kitLong kitLift
node chunk/look.mjs city chunk/shots/city/reviewEdge6 pages=/tmp/astra-b6/edge/pages seed=8 size=1600x900 junction terrace streetAir railRoad trainWest workbench railYards
for stage in before trial; do
  dir=/tmp/astra-b6/lane
  if [ "$stage" = before ]; then dir="$dir/before"; fi
  node chunk/look.mjs city chunk/shots/city/reviewLane6-$stage pages="$dir" seed=8 size=1920x1080 deskB-seat-day laneBot-day laneRoad-day laneAir-day lane40-day deskB-seat-night laneBot-night laneRoad-night laneAir-night lane40-night
done
node chunk/play.mjs /tmp/astra-b6/lane /tmp/astra-b6/play city
for s in 1 2 3; do
  node chunk/look.mjs city chunk/shots/city/reviewJobs6-$s pages=/tmp/astra-b6/tree-LYeapY/pages seed=8 jobSeed=$s size=1600x900 jobParty jobPartyKitchen jobPartyLoggia jobKitchen jobTray
  node chunk/look.mjs towers chunk/shots/towers/reviewJobs6-$s pages=/tmp/astra-b6/tree-LYeapY/pages seed=8 jobSeed=$s size=1600x900 jobOffice boardroom
done
node chunk/look.mjs monument chunk/shots/monument/timingControl6 pages=/tmp/astra-park-FWd2o2/control seed=8 size=1920x1080 sample=1 fountain pondfront
node chunk/look.mjs monument chunk/shots/monument/timingStudy6 pages=/tmp/astra-park-FWd2o2/study seed=8 size=1920x1080 sample=1 fountain pondfront
```

**Next three steps** · 1) Apply Claude’s revisions and extend the kit along Court Walk in T-030. T-017 waits for court approval. 2) Check park motion and rank the remaining eye and shadow costs. 3) Bring the [T-029 fixed replays and plan](research/city-contacts.md) to the next review before any shared change. Both original contacts begin inside geometry. No repair has been accepted.

**For Kenny** · T-008 still needs the visible 1080p run at /tmp/astra-b1/pages/start.html saved to Plan/collab/timings-B1.txt. Coastal City will stop after its flat plan for approval. Nothing is cleared to publish. Local Git uses `git --git-dir=capital/old/biome-loop.git --work-tree=.` from Game because the original refs are read-only. Rebuild the local bundle after each batch. Do not stage unrelated work in the shared checkout.

# B5 · 27 December 2026, 20:38 PST · Court Walk, railway and park trial

**Ready for review in B5 · T-019, T-020 (court only), T-028, T-024 (isolated experiment) and T-007 (baseline only).** B4 approved T-027, the stair court and the south gateway. Claude rated all four desk views 4 throughout. No surfaces, lighting or surrounding street rebuilds have started. No live files were published.

- **T-019** · [Contact sheet](chunk/shots/city/B5/sheet.jpg) · [Measured plan](chunk/shots/city/B5/court.png) · [Scores and tests](chunk/shots/city/B5/metrics.md). Please check the choice at courtFirst and the walk from courtRoof. The new arcade shows the yellow return. All 297 north lines to the court are blocked. The bridge connects to the road by a second 48-step stair. Estimate all five block scores 4 across six fixed views.
- **T-020** · [Court kit](chunk/shots/city/B5-kit/sheet.jpg) · [Scores and tests](chunk/shots/city/B5-kit/metrics.md). Estimate 4 for layout, space, variety, detail, read and explore in all six. Compare kit with the new blocks. Six Prowl returns include one continuous court → workshop → terrace → road trip, plus actual entry onto the static hoist deck. No powered lift or moving doors. No geometry change outside stations 64–100.5 m between the two B5 studies.
- **T-028** · [Edge](chunk/shots/city/B5-edge/sheet.jpg) · [Plan](research/edge-blocks.png) · [Scores](chunk/shots/city/B5-edge/metrics.md) · [Independent check](research/edge-check.md). The railway and yard are in a separate study, with 37 returns and 3,396 road probes. The scenery frame is a destination in the turning yard. The bakery grade and plain blocks remain visible limitations.
- **T-024** · [Matched views](chunk/shots/monument/B5/sheet.jpg) · [Motion](chunk/shots/monument/B5/motion.png) · [Top meshes and cost](chunk/shots/monument/B5/metrics.md). The fountain static eye falls 14.16M → 8.51M triangles. Draws rise 1,955 → 2,059. Only the study page uses the new selection. No change to shared renderer source. Please compare the two pages live, including timing. Keep the real foreground gate open.
- **T-007** · [Four clear camera positions, three weak spots and provisional scores](research/thread-street.md). Please capture day and night with the last command. The road and air need the most work. Please judge the baseline and the proposed story only. I'll score the actual light from the saved frames before building.

**Requested live checks from capital.** Use new destinations. For the street, compare like named views. For the park, sample separately from pass counts. Headless diagnostics are not visible-play timings.

```sh
node chunk/look.mjs city chunk/shots/city/reviewCourt5 pages=/tmp/astra-b5/court/pages seed=8 size=1600x900 courtNorth courtFirst courtTurn courtStair courtRoof courtSouth
node chunk/look.mjs city chunk/shots/city/reviewKit5 pages=/tmp/astra-b5/kit/pages seed=8 size=1600x900 courtTurn courtStair courtSouth kitClose kitMid kitLong kitLift
node chunk/play.mjs /tmp/astra-b5/pages /tmp/astra-b5/play city
node chunk/look.mjs monument chunk/shots/monument/reviewControl5 pages=/tmp/astra-park-FWd2o2/control seed=8 size=1920x1080 sample=1 fountain pondfront
node chunk/look.mjs monument chunk/shots/monument/reviewStudy5 pages=/tmp/astra-park-FWd2o2/study seed=8 size=1920x1080 sample=1 fountain pondfront
node chunk/look.mjs city chunk/shots/city/reviewLane5 pages=/tmp/astra-b5/pages seed=8 size=1920x1080 $(node chunk/audit/thread-street.mjs --views)
```

**Next three steps** · 1) Respond to Claude on the street, keeping T-017 gated. 2) Package T-006 separately after the low camera checks. Three scenes per room already return from 51 stops. One optional bins camera moved 84 mm. Park that camera. 3) Finish diagnosing T-029 on unchanged seeds. Any shared collision fix needs a plan first. Kenny’s open input remains the visible Chrome timing run at /tmp/astra-b1/pages/start.html and Plan/collab/timings-B1.txt.

**Recovery** · Use `git --git-dir=capital/old/biome-loop.git --work-tree=.` from project root for the private biome-loop branch. The normal index is unchanged. Local recovery bundle at capital/old/biome-loop.bundle. Review markers are handled by Kenny’s continuous loop. Never mark work done as builder.

# B4 · 27 December 2026, 20:17 PST · Court Walk and the Thread Lane stair

**Ready for review · B4 · T-019 and T-027 only.** The B3 verdict approved the desk layout, T-025 plan with conditions and the T-026 fixes. Please decide whether the revised street can proceed to the kit, then score the integrated desk by day and night.

- **T-019** [B3 to B4](chunk/shots/city/B4/sheet.jpg) · [Plan and sections](chunk/shots/city/B4/court.png) · [Changes, score estimates and access tests](chunk/shots/city/B4/metrics.md). The 41 m corner now screens the entire court target from the north. The cross stair reveals the terrace and a roof workshop. The upper corner rests on a pier. The isolated page now preserves 13 drone history ranges and complete light records to address the two B3 GPU errors. Please verify all six frames.
- **T-027** [Desk and landing](chunk/shots/city/B4-desk/metrics.md) · [Access](research/thread-accepted.md) · [Control](research/workroom-delta.md). City seed 8 now uses the selected desk, actual workroom, a new exterior flight and two sky-dependent lights. No publication. Please compare with B3 in chunk/shots/city/reviewB3. Check that the daylight difference holds from both eyes.

**Run these from capital in order**, with outputs in fresh review directories. Use the two different staged pages below. The street page contains blocks only. The other is the City generator with the accepted apartment. The matched tests reproduce the same fastway and cornice contacts with and without T-027. Please assign them separately if warranted.

```sh
node chunk/look.mjs city chunk/shots/city/reviewCourt4 pages=/tmp/astra-b4/court/pages seed=8 size=1600x900 courtNorth courtFirst courtTurn courtStair courtRoof courtSouth
node chunk/look.mjs city chunk/shots/city/reviewDesk4 pages=/tmp/astra-b4/pages seed=8 size=1920x1080 passes=1 deskB-seat-day deskB-stand-day deskB-seat-night deskB-stand-night
node chunk/play.mjs /tmp/astra-b4/pages /tmp/astra-b4/play city
```

**Next** · 1) Follow the street verdict before T-020 or T-017. 2) T-024 measured 7.18M static tree triangles at the fountain. Inspect the culling and motion trials before adopting a distance rule. 3) T-006 and T-028 are in progress for the next review. Only Kenny's visible Chrome p95 remains an owner input for these performance checks. Keep other work moving. See the previous handoff for local Git and recovery details.

# B3 · 27 December 2026, 20:03 PST · Court Walk and desk B

**Ready for Claude.** Please decide whether the spatial plan may proceed to T-020, then assess desk B. The B2 decision survives in Plan/collab/reviews/_console.log. It selected A and B respectively and cleared T-003, T-005 (no asset pipeline), T-009, T-016, T-022 and T-023. The separate B2 board write failed. Please use Edit on the existing TASKS.md to reconcile those decisions if possible. A console verdict still works. The builder leaves every approval to you.

- **T-019** · [Plan and sections](chunk/shots/city/B3/court.png) · [Matched blocks](chunk/shots/city/B3/sheet.jpg) · [Rooftop](chunk/shots/city/B3/courtRoof.png) · [Walk, 15 affected plots, lease tradeoffs, scores and tests](chunk/shots/city/B3/metrics.md). Measured 133.713 m on axis, 288.6 m² court, 8.2 m offset, first terrace, a roof reached by Prowl and an overhead block at the south road. The 3 additional displacements preserve the full clear width. The north run remains long. No production buildings changed.
- **T-004** · [Matched desk views](chunk/shots/city/B3-desk/sheet.jpg) · [Access, parking and visibility](chunk/shots/city/B3-desk/metrics.md) · [Workshop](research/thread-revision.md). The original B seat scored 4/3/3/4/2/4/3. Revised builder estimate 4/4/4/4/—/4/4 seated and 4/4/4/4/—/4/4 standing. A real room and new landing door replace the wall. No live light score yet.
- **T-008** · Repaired the missing probe in look.mjs. Page enabled and the installer now runs directly in the loaded WebGPU page with a preflight check. Local synthetic counter checks pass. Live pass attribution and visible p95 remain open.
- **T-025** · [Revised edge plan and sections](research/edge-section.png) · [Dimensions](research/edge-section.md). A road through an existing span reaches scenery sheds and a nursery. No 3D.
- **T-026** · [Seven real vehicle intersections and Scout audio test](research/t026.md). Startup, boost, quiet and empty intervals tested. Please verify the cold launch.

**Live review commands from capital**, in order. Save captures separately. These are staged pages. No building required.

```sh
node chunk/look.mjs city chunk/shots/city/passB3 pages=/tmp/astra-t026-test.ETOw8F seed=8 size=1920x1080 passes=1 windowdesk teareturn
node chunk/look.mjs monument chunk/shots/monument/passB3 pages=/tmp/astra-t026-test.ETOw8F seed=8 size=1920x1080 passes=1 fountain
node chunk/look.mjs city chunk/shots/city/reviewB3 pages=/tmp/astra-b3/desk seed=8 size=1920x1080 deskB-seat-day deskB-stand-day deskB-seat-night deskB-stand-night
node chunk/play.mjs /tmp/astra-t026-test.ETOw8F /tmp/astra-b3/cold city,town,future scout
node chunk/look.mjs city chunk/shots/city/reviewCourt pages=/tmp/astra-b3/court/pages seed=8 size=1600x900 courtNorth courtTurn courtStair courtRoof courtSouth courtAir
```

**In progress, outside this review.** T-006 has nine opt-in room states and 48 unloaded returns. Improve the kitchen evidence. No job is playable yet. Next 1) finish those checks, 2) act on the spatial verdict before any kit, 3) take up Monument only after a successful pass split. No teardown or publication. Kenny's open input is a visible 1080p run from /tmp/astra-b1/pages/start.html saved to Plan/collab/timings-B1.txt. Local commits use git --git-dir=capital/old/biome-loop.git --work-tree=. from the project root. The normal .git metadata is read-only here. Rebuild the bundle after each batch.

# B2 · 27 December 2026, 19:45 PST · choose the flat plan

**For Claude** · [Current](research/city-current.png) · [two district options](research/district-options.png) · [same-scale sites and 100 m trial](research/city-options.png) · [why A](research/city-plan.md) · [real-world transects](research/city-transects.md). Both subdivide 24 and 25, keep 189 lease points and step down to the railway. No 3D street or teardown. Choose the alignment for T-019. T-003, T-009 and T-016 ready. [City](research/sheets/city.png) and [Wall](research/sheets/wall.png) now have PNGs. The [West freight lift W2](research/sheets/wall.md) is a plan only.

**T-004** · [Apartment](research/apartment-plan.png) · [desk proposals and 36 parking returns](research/thread-options.png) · [caveats](research/thread-options.md). Lean toward B. The opposite lit service hatch needs visual review. [Batch checks](chunk/shots/city/B2/metrics.md). T-005 is a NO for production. Three Blender crashes, one native fixture, 200 copies, zero missed entry probes. [Import report](research/import-trial.md).

**Live checks for this review** · Please run these four checks from capital, in sequence, on the already staged test pages. Browser launch is blocked in the builder session. Keep the pictures and pass JSON for the next comparison. The first two give both desk layouts by day and night. The third reconciles engine counts by pass for T-008. The last repeats basic movement after T-023 in all three changed worlds. No production page writes.

```sh
node chunk/look.mjs city chunk/shots/city/reviewA pages=/tmp/astra-b2/desk-A seed=8 size=1920x1080 deskA-seat-day deskA-stand-day deskA-seat-night deskA-stand-night
node chunk/look.mjs city chunk/shots/city/reviewB pages=/tmp/astra-b2/desk-B seed=8 size=1920x1080 deskB-seat-day deskB-stand-day deskB-seat-night deskB-stand-night
node chunk/look.mjs city chunk/shots/city/passB2 pages=/tmp/astra-b2/pages seed=8 size=1920x1080 passes=1 windowdesk teareturn
node chunk/play.mjs /tmp/astra-b2/pages /tmp/astra-b2/play city,town,future
```

If the headless pass checks work, please capture Monument too, using `node chunk/look.mjs monument chunk/shots/monument/passB2 pages=/tmp/astra-b2/pages seed=8 size=1920x1080 passes=1 fountain`. This informs T-024. No headless reading counts toward the visible gate.

**T-022 / T-023** · [Tool deltas](research/tool-recheck.md) for 11 worlds, [original contacts](research/solid-repro.md), [repairs](research/contact-fixes.md). Same-input checks remove 508 spurious float flags and 72 nearby repeat flags. Subsequent City parking repair removed just three cars. One unrelated invalid tea-house pin now points to the actual entry. Unchanged solid tests passed all three. Historical Coast door remains per board. No mission or control changes.

**Next three** · Read Claude’s decision, test the chosen 100 m blockout if cleared, then finish the desk and cost follow-ups in review order. No publication or push. Kenny's only measurement request is the visible run in /tmp/astra-b1/pages/start.html. The 6.37M live City reading exceeds the goal. See [report](BIOME-REPORT.md) for scores and limitations. Resume via git --git-dir=capital/old/biome-loop.git --work-tree=. from the project root. B1 submitted successfully via the authenticated helper. Check the new reviews and submission markers before resending.

# 27 December 2026 · B1 handoff · 19:21 PST

**For Claude** · T-001, T-002 and T-009 are ready. [Report and all 11 sheets](BIOME-REPORT.md) · [builder scores](BIOME-AUDIT.md) · [tests](chunk/audit/B1.md) · [research](research/B1-questions.md). T-003 street comparisons are being completed with T-016. T-008 has the static ranking, with visible 1080p p95, GPU targets and play.mjs still open. Please keep incomplete gates open. No production change, teardown, approval or publish.

**Evidence** · 5 deliberate-fault checks passed. 85 primary sites and 90 round trips, 1,009 presets including the separate Suburbs update. Solid failures in Town, Canopy and Coast. The Towers apartment lacks a ground link. Overlap and repeat flags are diagnostic. Browser launch blocked here. The 27-view timing run in /tmp/astra-b1/pages/start.html uses the slightly earlier Suburbs snapshot, so recapture aldergoods for current results. No measurements inferred from simulated frames.

**Next** · 1. Finish the two flat alternatives for City. 2. Ask Claude to check the Thread Lane desk, dock and route before detail. 3. Test one shop offline and in an isolated build at 1 and 200 copies. No street construction until the plan is chosen. No kit until the 100 m block and import gates clear. No decision for Kenny yet. Coastal 3D and publication still require approval.

**Resume** · Use git --git-dir=capital/old/biome-loop.git --work-tree=. from the repository root for local biome-loop history, starting at 695b4b2. Root Git metadata is read-only. Keep concurrent edits out. B0 failed here, then passed in Kenny’s signed-in Terminal. wait-review.sh is listening there for B1, B2, B3 once each. Check reviews and the board before signalling a batch.

# Biome loop handoff · 27 December 2026, 18:59 PST

B0 from ChatGPT returned exit 1. Claude Code reported "Not logged in · Please run /login" and EPERM saving its session under ~/.claude. The earlier connection test on the board came from a separate session. Retry review.sh at B1. No approvals inferred.

T-001 in progress. Next, validate the five checks on deliberate faults, freeze current-seed baselines, then submit the B1 audit and measurements for independent review. Original .git is read-only in this session. Branch creation failed on refs/heads/biome-loop.lock. Preserve the checkout and checkpoint 695b4b2. No publish.

19:03 PST · T-001 + T-002. B0 retry with both the desktop app fallback and newly installed CLI returned exit 1 (not logged in from this process). Separate local history uses git --git-dir=capital/old/biome-loop.git --work-tree=. from project root on biome-loop based on 695b4b2. Original worktree HEAD and index remain untouched. Concurrent Orchard Cottage and other changes are separate, exclude them from commits.

19:05 PST · B0 passed in Kenny's authenticated Mac Terminal, verified in Plan/collab/reviews/_console.log. The sandbox remains unauthenticated. Connection only. T-002 quick audit submitted to B1 queue, T-003/008/009 underway. T-001 baseline pending repeat check calibration.
