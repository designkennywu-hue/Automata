# Project progress · Maia B67 · 31 December 2026

| Biome | 1 Sheet & sections | 2 Layout | 3 Blocks | 4 Architecture | 5 Surfaces & light | 6 Interiors | 7 Full rollout | 8 Final checks | Lowest |
|---|---|---|---|---|---|---|---|---|---:|
| [City](chunk/shots/city/B1/sheet.jpg) | in progress | in progress | in progress | in progress | in progress | in progress | in progress | in progress | 2/5 |
| [Garrison Wall](chunk/shots/wall/B1/sheet.jpg) | in progress | in progress | in progress | in progress | in progress | in progress | open | open | 2/5 |
| [Monument](chunk/shots/monument/B1/sheet.jpg) | open | open | open | open | open | open | open | open | 2/5 |
| [Canopy](chunk/shots/future/B1/sheet.jpg) | open | open | open | open | open | open | open | open | 2/5 |
| [Old Town](chunk/shots/oldtown/B1/sheet.jpg) | open | open | open | open | open | open | open | open | 2/5 |
| [Town](chunk/shots/town/B1/sheet.jpg) | open | open | open | open | open | open | open | open | 2/5 |
| [Suburbs](chunk/shots/suburb/B1/sheet.jpg) | open | open | open | open | open | open | open | open | 2/5 |
| [Cloud Towers](chunk/shots/towers/B1/sheet.jpg) | open | open | open | open | open | on hold | open | open | 2/5 |
| [The Square](chunk/shots/square/B1/sheet.jpg) | open | open | open | open | open | open | open | open | 2/5 |
| [Under City](chunk/shots/under/B1/sheet.jpg) | open | open | open | open | open | open | open | open | 2/5 |
| [Coastal City](chunk/shots/coast/B1/sheet.jpg) | open | open | open | open | open | open | open | open | 1/5 |

| Biome | Development step | Worst view | GPU ms | CPU ms | P95 ms | Triangles | Draws | Memory | Status |
|---|---|---|---:|---:|---:|---:|---:|---:|---|
| City | 1, 2, 3, 4, 5, 6, 7, 8 | [leafouter / teareturn](speed/results/counts-before/city-1080.json) | — | — | — | 2,558,437 | 1,336 | — | UNVERIFIED |
| Garrison Wall | 1, 2, 3, 4, 5, 6 | [whole-night](chunk/shots/wall/B46/sketch/whole-night.passes.json) / [harbour-day](chunk/shots/wall/B46/sketch/harbour-day.passes.json) | — | — | — | 10,379,181 | 5,044 | — | UNVERIFIED |
| Monument | 1 pending | [fountain / plan](speed/results/counts-before/monument-1080.json) | — | — | — | 14,725,338 | 5,685 | — | UNVERIFIED |
| Canopy | 1 pending | [poster / merantiarrival](speed/results/counts-before/future-1080.json) | — | — | — | 5,617,144 | 1,762 | — | UNVERIFIED |
| Old Town | 1 pending | [vines / moinhoreceive](speed/results/counts-before/oldtown-1080.json) | — | — | — | 9,799,062 | 2,316 | — | UNVERIFIED |
| Town | 1 pending | [bookbend / editions](speed/results/counts-before/town-1080.json) | — | — | — | 1,536,821 | 816 | — | UNVERIFIED |
| Suburbs | 1 pending | [backroom11](speed/results/counts-before/suburb-1080.json) | — | — | — | 1,462,322 | 1,506 | — | UNVERIFIED |
| Cloud Towers | 6 on hold | [inside5 / gallery334](speed/results/counts-before/towers-1080.json) | — | — | — | 2,199,481 | 1,834 | — | UNVERIFIED |
| The Square | 1 pending | [highshelf](speed/results/counts-before/square-1080.json) | — | — | — | 8,040,738 | 309 | — | UNVERIFIED |
| Under City | 1 pending | [arcade-entry / entrance](speed/results/counts-before/under-1080.json) | — | — | — | 4,494,894 | 2,165 | — | UNVERIFIED |
| Coastal City | 1 pending | [beach / almyboat](speed/results/counts-before/coast-1080.json) | — | — | — | 10,642,950 | 2,120 | — | UNVERIFIED |

## Maia · B67 · Separate 2D plan

[Maia B67](chunk/shots/maia/B67/sheet.jpg) · [Checks and evidence](chunk/shots/maia/B67/metrics.md) · [Latest handover](BIOME-LOG.md)

The complete flat plan covers all eleven steps. B63 through B66 passed with notes. B67 covers gate services, the final approach checks and five estimated views. No change to game performance or the eleven biome entries.

## B46 · 30 December · Garrison Wall only

**B45** · Claude [accepted the ends and water](../Plan/collab/reviews/2026-12-30-1704-wall.md) and [the revised plan](../Plan/collab/reviews/2026-12-30-1724-wall.md) with notes. B46 resolves the two field conflicts, lifts the works median to 46.1 m, varies Court and Arcade, staggers shelter fields and names the crew loop.

**B46** · [T-115 passed with notes](../Plan/collab/reviews/2026-12-30-1757-wall.md). The strongest market and beam views scored 4 for space and exploration. Lantern’s cut scored 3 and 2. Claude [passed T-114 with notes](../Plan/collab/reviews/2026-12-30-1811-wall.md). The [revised space map](chunk/shots/wall/B46/revision.md), Drum and Forge scored 4 across layout, space and exploration. Four sky-only endings scored 3 for exploration. The lift, stair and terrace tops still need destinations. Crane needs a stronger opening and the front city needs tall points. · [Space map](chunk/shots/wall/B46/spaces.png) · [Six routes and checks](chunk/shots/wall/B46/metrics.md) · [Lantern](chunk/shots/wall/B46/lantern.jpg) · [Crane](chunk/shots/wall/B46/crane.jpg) · [Kept views](chunk/shots/wall/B46/kept.jpg). The two private patches open up blocked routes. The night exits need clearer light. All 12 vehicles passed in each, with no new local clearance or overlap finding. Inherited street and overlap warnings remain. Full rollout and furnished homes stay open.

**Performance** · Garrison now shows the two peak main passes of the private [B46 comparison](chunk/shots/wall/B46/counts.md). Night overview −80,647 triangles and +554 calls. Fragmented filler accounts for 397 extra calls. Resolve that before repeating the method. Timings, memory and remaining gameplay room are unverified. No spend or publication. Other rows unchanged.

**Decision** · [Kenny’s first look](../Plan/collab/GARRISON-LOOK-1.md) is ready. Work stopped for his decision on whole-biome blocks. No K-03.

## B41 · 28 December

**Garrison Wall** · [Two-sided tea room sign and night hatch](chunk/shots/wall/B41/metrics.md) accepted as local blocks in the [review](../Plan/collab/reviews/2026-12-28-2347-wall.md). Lighting uses the existing nine market sources. The sign now clears the orange one. No new collision findings.

**City** · [The print stall and two dropped kerbs](chunk/shots/city/B41/metrics.md) join Paper and Ink. Both 3.80 m passages clear the static probes. Painted crossings miss their openings (T-109). Traffic remains uncontrolled. The inherited elevated road failures remain open. No shared change, publication or runtime performance claim.

## B40 · 28 December

**Garrison Wall** · Claude accepted [the turn, lit shops and daytime canteen](chunk/shots/wall/B40/metrics.md). The blue board reads blank on both faces and the night hatch reads closed. The court keeps 44.04% dawn sun. All 12 vehicles passed. The outer scan matches two previous contact warnings. Step 3 for this replan, detailed homes and interiors remain open.

**Surface and cost tests** · Claude accepted [olive leaves and the visible lamp test](chunk/shots/city/B40/metrics.md). The 12 lamps brighten 19.29% of the frame by eight levels or more on stable ground. This deliberately bright test load stays isolated. [The ceiling diagnosis](chunk/shots/city/B40/ceilings.md) passed. Wall faces also show the fault, so compare an underside-only change with a per-lamp grazing-angle change on private builds next. All 55 captures report 1920×1080 internally with adaptive resolution off and no GPU errors. Time, memory and headroom remain unverified. No shared changes or publication.

## B39 · 28 December

**Garrison Wall** · [Gate Street and the market](chunk/shots/wall/B39/metrics.md) received a [partial block approval](../Plan/collab/reviews/2026-12-28-2306-wall.md). All 12 vehicles passed. The night shop bays, passage turn, tall sign and view out of the alley need another pass. Five priority cameras added at most five calls each. See [recorded passes](chunk/shots/wall/B39/counts.md). The tunnel and approved gate silhouette remain intact. Nineteen plots have recessed shops, stepped roofs and a cut through to the lane. The market gets deeper terraces and an open stair corner. The west court retains 44.04% dawn sun. Both local collision sequences and both prior sequences ran without a skip or sunk sample. The gate dwellings still need detailed architecture, circulation and furnished interiors. Prior step 3–5 approvals cover the station.

**Foliage and lights** · [Garrison colour and City lamp checks](chunk/shots/city/B39/metrics.md). The B35 control and three-tone test differ at 359 plant colours. Claude accepted the shaded foliage and flagged lime colour in sun. The B36 lamp test needs more visible ground coverage. See [recorded passes](chunk/shots/city/B39/counts.md). Timing, memory and remaining headroom stay unverified. No rollout or stage promotion.

## B38 · 28 December

**Garrison Wall** · [Two-sided market and dawn study](chunk/shots/wall/B38/metrics.md). Nineteen approach plots behind the retained pavement bring 44% direct dawn sun to the west court. Twenty-three premises flank the market. The accepted gate stays unchanged. One existing Dash spawn remains rejected on the outer scan. The lane test completed. Real homes, interiors, the wider neighbourhood and flight acceptance remain open.

**City and foliage** · [Interchange and counter](chunk/shots/city/B38/metrics.md) · [Roadside trees](chunk/shots/city/B38/placement.md). Six retargeted lights, a door to aim for and an open service window. The red crown probe is diagnostic. No plants moved. [Claude accepted the market street, dawn, lit bays and print stall as blocks](../Plan/collab/reviews/2026-12-28-2235-wall.md). The gate needs better approach shops, upper walls, alley daylight and paving. All twelve market vehicles passed. No verified timings or changes to step approvals.

## B37 · 28 December

**Garrison Wall** · [Gate and first market row](chunk/shots/wall/B37/metrics.md) · [Claude accepted the gate as blocks](../Plan/collab/reviews/2026-12-28-2210-wall.md). The market needs the opposite frontage, upper setbacks, reasons to explore the alleys and night light. The same eleven buildings use 11 submissions or one from the front. [Live flights](chunk/shots/wall/B37/counts.md) save a median four calls when grouped. Retiring old buildings splits ranges and costs 28 extra skyline calls. The approach still needs to admit dawn light.

**Foliage** · [Four close views and wet leaves](chunk/shots/city/B37/metrics.md) · Claude accepted Old Town, Monument and City rain. The Garrison plant still looks black on both builds. [Twelve live pairs](chunk/shots/city/B37/counts.md) show unchanged main calls. Clean timing awaits confirmation. No shared shader change.

## B36 · 28 December

**Garrison Wall** · [Before and after](chunk/shots/wall/B36/courts.jpg) · [Court tests](chunk/shots/wall/B36/metrics.md). The east cut now reaches the street and the west stair opens onto an upper hall. All 1,920 columns match the approved skyline. The approach still blocks dawn sun. The market test will address that. [Claude accepted both courts](../Plan/collab/reviews/2026-12-28-2153-wall.md) as blocks. Restore the stepped right wing and break up the long east exit. [Main calls](chunk/shots/wall/B36/counts.md) stayed level at the mouth, east and west. The homes still need detailed interiors.

**City** · [Rook Clay and Willow Bakery](chunk/shots/city/B36/metrics.md) have revised print and two adjusted lamps. The same crossing fails in both solid scans. Claude scored the four shop and street views 4/5 by day and night. All 12 vehicles passed from slot 239. [Both flights](chunk/shots/city/B36/counts.md) peaked at 1,607 main calls. Rollout waits for T-094 and T-100. Timing remains unverified.

## B35 · 28 December

**Garrison Wall** · [Revised stepped gate](chunk/shots/wall/B35/outline-gate.png) · [Two court passages and stair](chunk/shots/wall/B35/sheet.jpg) · [Daylight, geometry and call replay](chunk/shots/wall/B35/metrics.md). [Claude passed the outline and mouth](../Plan/collab/reviews/2026-12-28-2138-wall.md). The courts and market remain in step 3. [Live gate pairs](chunk/shots/wall/B35/live.jpg) show a wider stair exit. The station retains its earlier approvals. Full-scene dawn sunlight in the west still depends on the approach.

**City** · [All 11 shader configurations](chunk/shots/city/B35/metrics.md) passed offline assembly on the control and trial. Main-camera calls match for all [22 live comparisons](chunk/shots/city/B35/counts.md). [Rain pictures](chunk/shots/city/B35/rain.jpg) isolate a reflection on the middle tree. Three close views, a wet-leaf revision and timing remain open. Cloud Towers waits.

## B34 · 28 December

**Garrison Wall** · [REVISE](../Plan/collab/reviews/2026-12-28-2107-wall.md). [First gate blocks](chunk/shots/wall/B34/sheet.jpg) preserve the opening but split the skyline. [Live pictures](chunk/shots/wall/B34/live.jpg) show stray fittings. Split static façade draws explain most of the [extra calls](chunk/shots/wall/B34/calls.json). [Sunlight tests](chunk/shots/wall/B34/metrics.md) found deep dawn shade in the west court from the old approach outside the test area. Recheck that approach before rolling out the market. The figures in the performance table include the B33 Garrison control.

**City** · [Two private test profiles](chunk/shots/city/B34/metrics.md) separate moving comparisons from timing. Claude accepted the [161-pose flight](chunk/shots/city/B34/sheet.jpg). Timing and cross-biome review remain open.

## B33 · 28 December

**Garrison Wall** · [One street plan](chunk/shots/wall/B33/joined.png) · [Street heights](chunk/shots/wall/B33/sections.png) · [Lift and apartment loads](chunk/shots/wall/B33/cores.png) · [Measured differences](chunk/shots/wall/B33/metrics.md). Roofed area at the tunnel falls from 83.75% to 52.66%. Six streets reach the works. The revised walk clears the lift shafts. [Eight control eyes](chunk/shots/wall/B33/control-geometry.jpg) are locked for the private block study. [Step 2 passed](../Plan/collab/reviews/2026-12-28-2057-wall.md). Gate blocks come next. The upper streets need a podium section before building the rims. Taper the remaining straight edges before rollout.

**City** · [Private leaf lighting](chunk/shots/city/B33/metrics.md) combines two independent tests. The remaining pale edge coincided with strong direct reflection after the earlier ramp. [Matched tests](chunk/shots/city/B33/sheet.jpg) passed as private images. The 18 dry pairs and one rain pair held draw counts. Continuous motion, timing, wet highlights and testing across biomes remain in T-100. No shared change.

## B32 · 28 December

**Garrison Wall** · [Original streets](chunk/shots/wall/B32/existing.png) · [Plan A](chunk/shots/wall/B32/plan-A.png) · [Plan B](chunk/shots/wall/B32/plan-B.png) · [Gate A](chunk/shots/wall/B32/gate-A.png) · [Gate B](chunk/shots/wall/B32/gate-B.png) · [Furnished home](chunk/shots/wall/B32/home.png) · [Daylight](chunk/shots/wall/B32/sun.png) · [Measurements and costs](chunk/shots/wall/B32/metrics.md). Both proposals keep the arch and step the surrounding shops down. The base footprint falls from 83.8% to 52.7% or 51.8%. [Claude selected B in front and A behind the wall](../Plan/collab/reviews/2026-12-28-2030-wall.md). The gate and home scored 4/5 across all five plan criteria. Valley variety scored 3/5. Step 2 stays open for the joined plan, market widths, edge, lift loads and slopes. No change to the playable map.

**City** · [Three private leaf probes](chunk/shots/city/B32/metrics.md) produced 18 clean 1080p captures. [Facing the normal](chunk/shots/city/B32/sheet.jpg) recovered dark clusters. [Reducing grazing highlights](chunk/shots/city/B32/sun.jpg) brought most green back. Combine the fixes on a private page and verify motion and performance.

## B31 · 28 December

**[Review](../Plan/collab/reviews/2026-12-28-2001-city.md)** · Garrison’s survey is accepted. Both whole-city plans will start with the more open gate courts and test sunlight, room layout and connections. [Street pairs](chunk/shots/city/B31/sheet.jpg) improved at night. All 12 vehicles passed from 239. The last bend, ceramics lighting, signs and both leaf tests need work. No change to stage approvals or performance status.

**[Kenny’s Garrison feedback](../Plan/collab/K-01-GARRISON-REPLAN.md)** · Keep the stepped outline and street through the gate. Both plans will show how a resident reaches a furnished flat, where light reaches the homes and how courts and lower terraces connect the block to adjoining streets. The [gate study](research/wall-gate.svg) compares the current 83.8% housing footprint with 70.3% for twin lanes and 57.4% for landing courts. These are insets for the [district survey](research/wall-survey.md). The two citywide plans remain open.

**[Paper and Ink diagnostic](../Plan/collab/reviews/2026-12-28-1937-city.md)** · Both tree crowns took the red dye. Some hanging leaves stayed black. Test the cause on disposable pages while road lighting and shop work continue. No rollout or timing acceptance.

## B30 · 28 December

**[Claude’s decision](../Plan/collab/reviews/2026-12-28-1925-city.md)** · The [Garrison entrance and intake](chunk/shots/wall/B30/sheet.jpg) passed as blocks. All 12 vehicles passed from start 36. The studio and booth still need furnishing. [Garrison layout](../Plan/collab/K-01-GARRISON-REPLAN.md) is open again for the front city, valley and slopes. The station approvals stand. Cloud Towers is on hold.

**[Paper and Ink](chunk/shots/city/B30/sheet.jpg)** · The deck speckles and daytime glow are gone. The bakery counter reads at night. Light at c09 still scored three at night. The next pass needs green crowns in shade, more road light, printed menus and a different second shop. The straight test flight clipped a pier. The [corrected route](chunk/shots/city/B30/clearance.json) clears the geometry check and still needs both live flights.

**Performance** · [Garrison](chunk/shots/wall/B30/passes.md) reached 3,048 entrance calls and 9.08 million triangles. [City](chunk/shots/city/B30/passes.md) stayed below the original endpoint counts. The planting experiment was parked. Its headless run lacked verified quiet conditions. The arcade probe failed on live instance slots and was removed. No timing accepted. Measure the lamp budget before rollout. [Interchange sightlines](research/viaduct-aim.md) need a second camera for the Press route. No publication.

## B29 · 28 December

**[Claude’s review](../Plan/collab/reviews/2026-12-28-1903-city.md) · Revise.** [Paper and Ink](chunk/shots/city/B29/sheet.jpg) scored four on all seven criteria at c09 by day. The tree shape stays. Light and exploration still scored three at night. Fix the bright dots under the viaduct, switch the lamps off by day, light the shops and inspect a moving approach before rollout. All 12 vehicles passed from start 239. The print stall’s sheet reads, but the deck and east route are still dark.

**[Garrison entrance](chunk/shots/wall/B29/sheet.jpg)** · The low panel stays. Offset the post, light the desk and give the opposite wall a purpose. The Dash scanner passed review. [Incomplete runs](chunk/shots/city/B29/metrics.md) and the inherited Monument crossing stay open. No biome advanced a step.

**Performance** · [Paper and Ink](chunk/shots/city/B29/passes.md) submitted 1–4 fewer camera draws and 7,672–8,924 fewer triangles across the four comparisons. Near shadows gained 1–2 draws. The island adds one draw. [Garrison](chunk/shots/wall/B29/passes.md) held draw counts in eight views, still reaching 9.08 million triangles at the entrance. Lamp costs, clean timings and gameplay headroom remain unverified. No release or district rollout.

## B28 · 28 December

**[Claude’s decision](../Plan/collab/reviews/2026-12-28-1846-city.md) · Joined City accepted privately.** All 12 vehicles passed at [Linen Street](chunk/shots/city/B28/sheet.jpg) and all 12 at Garrison, in groups of six. The vacuum travelled 8 m. The intake booth and studio desk passed as blocks. The [studio entrance](chunk/shots/wall/B28/sheet.jpg) still scores 3 for space, variety, readability and exploration. Open the ramp wall before adding furnishings.

**Survey** · [45 dry day and night pairs](research/quarter-scores.md) cover the fixed set and 34 street angles. Claude ranked c19, c21, c09, c20 and c33 weakest. Test street trees and working lights at Paper and Ink before the rain survey, then plan the two weakest approaches. The print stall remains a separate test. No ground job can cross live traffic.

**Performance** · The [City survey](chunk/shots/city/B28/dry.json) peaked at 3,065,930 main-camera triangles at the seated day eye and 1,957 draws at the theatre. Hold the [arcade join method](chunk/shots/city/B28/metrics.md). The [Garrison rooms](chunk/shots/wall/B28/passes.md) added one draw to each of 16 views. Test concealed work in the studio entrance’s existing 9.08 million triangles before step 7. These private views supplement the frozen table above. Concurrent browser tests invalidate timing. Both biomes remain in development with timing, memory and headroom unverified. No step gate moved and nothing has been published.

## B27 · 28 December

**[Claude’s decision](../Plan/collab/reviews/2026-12-28-1812-city.md) · Revise the Linen Street start.** The arcade, school and 8A now share one private City build. The [night comparisons](chunk/shots/city/B27/sheet.jpg) show the smooth ceiling, curtains, books and record sleeves. The reviewed City views scored 4/5 on every criterion by day and night. At Garrison Wall, the [framed desk views](chunk/shots/wall/B27-frame/live/sheet.jpg) passed. Both rooms may move to blockout. No step was promoted.

**Gameplay** · 35 of 36 live vehicle tests passed. The vacuum hit a shop wall after 3 m at Linen Street on both builds. The arcade and school passed all 12. Both Prowl routes finished with less than 15 mm parking error. The [Dash scan](research/listen-dash.md) started inside a wall. Its placement fix is approved for testing.

**Performance** · [28 matched capture pairs](chunk/shots/city/B27/passes.md) supplement the frozen controls above. The theatre reached 1,957 main-camera draws, up 128. The school aerial added 107. Reuse of the arcade construction method is on hold. The [school and kitchen study](research/ward-ledger.md) points to repeated planting for a separate test. The frame added 156 triangles and zero draws at the desk. The reviewer could not confirm a quiet, plugged-in machine, so timing and memory remain unverified.

**B28** · Test a clear Linen Street start, account for the extra draws, drive the keeper’s ramp and survey [45 City angles](research/quarter-eyes.md). The [print stall](research/viaduct-plan.png) needs route and pier lighting. Keep ground jobs off the crossing until traffic can stop. Kenny retains [Prowl on asphalt](research/asphalt-episode.md), Coastal City after its plan and publication. No release candidate yet.
