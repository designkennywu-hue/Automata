# Astra · Canal City and White Gardens

**Run B · Continued at the owner’s request. M1 remains open for final validation.** One unit equals one metre. Seed 31. Decisions in this file govern the work order. The roadmap is [MASTER-TASKS](../Plan/MASTER-TASKS.md). The [image register](REF-INDEX.md) defines the matched views. The [log](ASTRA-LOG.md) records observations, test outcomes and parked work. Read only its latest entry and the active section on resumption.

## Scope and cost

Work from a clean checkpoint with the owner's approval for M1. No changes to drone, atlas, the Square, Red Road, FIXED = 3, controls, missions or progression. Keep the surrounding terrain, authored plan and approved tiles stable. Only change shared generators where Canal City needs them. Other districts may consume the data contracts later. The public repo excludes Plan and source art. Keep them local.

| Gate | Time limit | Token allowance | Roadmap coverage | Repeated work to automate first |
|---|---:|---:|---|---|
| M0 | 1 h | 55k | Phase 2 study, 3 reference rules, 7/8 baseline | Source sheets, ID and dimension checks |
| M1 | 5 h | 90k | Phase 1 01–09, 11–12 locally, 14 checks, Phase 2 Infrastructure 1–9 | Query a layer, validate seams and supports, hash bakes, replay drives |
| M2 | 3 h | 55k | Phase 2 Architecture 2–8, Phase 3 parcel and variation rules | Hash neighbours, diff footprint and proxy by tile |
| M3 | 3 h | 45k | Phase 2 Street-level 1–12, Phase 7 detail residency | Render the camera list and count visible detail |
| M4 | 2 h | 35k | Phase 2 Architecture 1 and 9, Phase 5 canyon discoveries | Sample two-way sightlines and record paired reveals |
| M5 | 4 h | 65k | Phase 4 Underworld and wall link, Phase 6 underground lighting | Sample roof and shaft clearance, replay transfers |
| M6 | 4 h | 55k | Phases 6–8 scoped validation and remaining defects | Compare profiles and run blind reviews |

Total planned ceiling 22 hours and 400k tokens inclusive of checks and delegated work, with 2 hours reserved within the 24-hour maximum for recovery and handoff. These are planning limits. No billing control or account limit is available here. Authorize no paid external services. Track actual usage where exposed and label estimates. At 80% of either allowance finish the active item, save and log incomplete work, then advance only independent work. Never treat an expired allowance as acceptance. M0 always stops for review. Version locally each hour during execution and at every gate. No remote push.

## M0 · Design freeze for review

- [x] Inspect supplied references, existing exports, world plan, generator plan, both audits, v2 block studies pp. 51–55, 62, 65–66 and v3 pp. 3, 8–11, 20. Record the image IDs and provenance.
- [x] Set three visual targets per district and one set of shared rules. See [Core](biomes/core.json), [Residential](biomes/residential.json), [Industrial](biomes/industrial.json), [Edges](biomes/edges.json), [Underworld](biomes/underworld.json) and [sections and forms](biomes/_rules.json). Section widths are proposed clear dimensions. Reconcile them against real road envelopes before changing pavement.
- [x] Identify the pilot, risk sites and pre-existing checks. Save a local version. No geometry approval implied.

### Plan and section decisions

| Place | In plan, follow this sequence | In section, preserve this relationship |
|---|---|---|
| Core | Concourse → fork under black hall → arcade → kitchen alley → rental stair | Tall office above offset retail podium. Cross to a second landing while leaving the slot to the pool open to the sky. |
| Residential | Continue the old boulevard into a real T. Packing court on the busy arm, orchard stair on the other. Separate the inn lane from the shrine approach. | Long narrow timber lots step back around a garden. Taller green frames hold occupied terraces above a drain. |
| Industrial | Ship → hoist → shed → rail or truck gate. Divert walkers to a dry quay. Keep repair traffic separate from the tram trace. | Old floor floods beneath a new raised door. Put hung homes on verified columns above the dam repair route. |
| Edges | Western fractures → freight bay → eastern wall. Feed lift apron from a collector with a turning pocket. | Rock shoulder takes a stepped abutment. Dressed ribs bear on it. Span a through road between actual foundations. |
| Underworld | Cliff Foot Road → Mouth Road → lift court → repair street → canopy → Neon Mile. Branch down Basin Street to the Harbour. | Rock and relief shafts carry the surface. Keep a dark arrival, low workshop bounce, then strong neon. Leave the well sky bright above the cistern. |

## M1 · Restore continuous routes

**Preflight.** Use the existing queries in land, reach, ground, net and road-reserve. Add one offline inspector under tools for x,z,layer → source ID, owner, footprint, lane and floor/roof. Extend the existing tests for one tile. Add a bake input manifest before repeating any builds. Hash source polygons, neighbouring boundary sections, version, seed and generator dependencies. Invalidate both sides of changed seams. Compare untouched hashes. Never run a whole-world overwrite to test one tile.

1. **Seams.** Begin east north (3721,2878), then east south (3101,5733), west north (−4430,2886), west south (−4268,5733). The historical result was 72/72 misses, 14/16 vehicle falls. Reproduce on the current bake first. Clip the source curve at one shared station before thinning. Store stable ID, owner, source interval, permitted modes, direction, deck ID, endpoint XYZ, tangent, grade, normal, crossfall, lane offsets, width, kerbs and adjoining IDs. Both meshes, traffic, barriers, navigation lines and collision consume one section. Each triangle has one owner. Require welded boundaries and driveable normals in addition to 72/72 road hits within the original 2 m search.
2. **Ownership.** Classify all 278 links (143 north, 58 suburb, 45 south, 32 under) and 14 separate cave-mouth links as drive, walk, service, shared, superseded or rejected with evidence. Record both endpoints, levels and owner. Restrict physical edits to the project boundary. No asphalt on pedestrian shortcuts. Dispatch all 43 cave main pieces from the existing cave roads array, handling overlaps with ramps and streets once.
3. **Thresholds.** Trace every sub-9 m street to its rendered strip or intentional shared surface. Check the two service roads at 2419,4679, the fork at 253,3531 and obstruction at 670,4332. Classify every end as junction, terminal or tunnel. At skew T junctions keep the far kerb uninterrupted. Sweep turning envelopes, crossings, bridge-only crossings, merge taper, weaving length, vertical acceleration, sightlines and banking by class.
4. **Layers.** Persist layer and supporting surface ID through floor/ceiling lookup, spawn, recovery, map, towing, vehicle changes and save/load. Test −2700,2230 and −2299,2212 where wheel and flight heights disagreed. Never select a deck just because it is highest. Use Capital adapters only. Check exposure against local floor and roof, clamp gust magnitude and preserve direction. Replay the 27 wind cases from the audit with wind on/off. Do not change the shared drone model.
5. **Transfers.** Survey the four records below before generating. Store signed entry and exit heights in both directions. Floor Y −320, street base −319.70 and cave Y −316 are different. Portal geometry must use the final rendered top, including surface offsets. Broad descent begins at the upper rim. From the Canal surface the Mouth actually rises about 3.7 m. Never force a downhill grade into the cave.
6. **Semantics.** Carry source rings, front and service edges, labelled neighbours, use, store, part, age and street flags through export. Trace source → bake → instance by ID. Resolve filtered records before editing bake-canal. Verify geometric difference between market, shop and office even when colour and signs are suppressed.
7. **Structures.** Survey all interchanges, piers and named monuments, especially −4632,5467 and −186,3843. Reject overlapping solids by level. Size spans and pier sections by unsupported length and load. Show pile caps, bearings, beams, foundations and abutments. Keep access below, place parking, courts, work bays or markets with a lit exit. Reserve water, drainage, stairs, footbridges, galleries, retaining walls and quay access before parcel subdivision. Reserve cargo transfer and reversing space before containers. Reuse working barriers and fleet.

| Transfer | Survey and continuity | Light adaptation |
|---|---|---|
| Mouth | Trace floorE (−1500,3190) → mE (−1500,3035) → a (−1480,2700). Fit the actual floor delta then ease onto cave grade. | Three blocks of diminishing sky, warm service lamps, then neon |
| Freight lift | Measure both sill tops and shaft travel at the widened Wall bay. Lock platform to each served deck. | Shaded queue to lit car to lower pool |
| Well | Start with well centre −2308,2185, radius 92. Measure actual rim, stair and cistern landings outside the aperture. | Sky slot to baffle to dark court |
| Water gate | Resolve both bank levels and the basin datum independently. Provide a continuous dry bypass. | Wet reflected light and shielded edge lamps |

**Gate.** Export named lines for the five proposed races, measured 1.5–4 km each. Add the sixth trip rim → canal approach → Mouth ramp → cave bypass → outbound driveable ramp → rim. Keep lifts optional. Validate reverse routing and both travel directions. Reject paths through night lanes, flooded refuge or isolated decks. No race distances or lift heights are certified at M0.

## M2 · Ten-block trial, then district rollout

Query stable block IDs in the saved plan. Start with 1979, near station (1540,3851). The nearest flagged market start is about 12 m from the station. Test the following four cohorts around it before touching the region. They span 95 exported lots. These are sampled clusters, not a claim of continuous adjacency. Keep the v2 Kohlenweg plates as a separate frontage study. Their printed labels are not export IDs.

| Plan part | Source block IDs | Lots | Test |
|---|---|---:|---|
| 0 | 1329, 1751 | 18 | podium, upper slab and real transfer gap |
| 1 | 959, 944 | 22 | porch and rear service court |
| 2 | 579, 578, 581 | 29 | small tenancy, corner threshold and side stair |
| 3 | 1979, 1723, 1726 | 26 | setback and private upper access |

Use the original ring via lotPlan and the actual frontage. Retire the upright rectangle as the final footprint. Clip row, wedge, court, linked and stepped forms to buildable area. Party walls agree across lots. Fit alterations to bearing lines. Keep roof access and occupied rooms distinct from equipment. No generic green square. Hash facade, roof and block compositions independent of colour. Reject exact repeats within 200 m. Prove land use and district identity with text and colour off. Compare policy across the second Core–Feldkirch transect near −1113,3783 and −1156,4395. Roll out only after the trial passes.

## M3 · Street life

Start in the arcade beside the market. Use real depth for doors and 15–30 cm window reveals. Share trims for shutters, tiled columns, railings, AC, cables, pipes and drains. Distinguish a grocer, repair counter, upstairs restaurant, home stair and shuttered service back by shape. Sequence awnings, lit projecting signs and exhaust by tenant. Give each crossing signals, directional cues and a protected sightline. Route tactile paving past scooter bays and stalls. Separate delivery pockets, wet drains, pocket parks, seating and sheltered works under decks. Check lane width at the narrowest point. Match each class by day and night. Measure detail residency on the same dash through the district before expanding.

## M4 · Landmarks and curiosity

Replace the black object with a split exchange hall spanning two unequal occupied wings. Bend the market frontage along the existing approach. Cut a public stair to the Sunken Pool through a transverse hall, retain the water stair and reflect blue light into the side passage. Keep the principal street open between cores. A rental row lowers beside the plaza to preserve the view back. From above, a cut roof identifies the stair. From the opposite bank the mass closes into one silhouette. Test the closed view, reveal and return without signs.

Protect Balconies, Small arena, the tree-filled sealed mall and great junction. For each, shape adjoining parcels and show one useful alternate route. Compare unchanged, architecture-only and reveal variants at equal camera, light and part budget. Record voluntary detours, return recognition and false invitations separately. No missions.

## M5 · Underworld

Build one vertical section per subarea before rollout. Use [Underworld](biomes/underworld.json) with actual caveAt samples across the entire footprint including roof apparatus. Floor −316 m, nominal 66–262 m roof rise plus local modulation. Reject null roof, never estimate clearance from nominal height. Preserve five metres at the lowest sampled roof, shorten by whole floors and retest. Preserve seven well openings, visible rain chains, drains, cistern roofs and access below. Trace load paths from hung rooms to real anchor pockets. Assign all 55 source pillars a role after checking clearance. Keep the dam Undercity separate.

Trace Neon Mile past the repair court, Pawnshop Road through the Sump and Basin Street to Black Harbour. Verify Harbor Ring, ferry, tide steps and dry return. Separate market traffic, lift queues and apron manoeuvres. Test bright shaft → dark street and reverse, local spray, rock bounce, transit glow and dark intervals.

## M6 · Acceptance and handoff

Finish local fog, underpass lighting, wet/dry materials, water edges, grounding, contact shadows, seams and flicker. Repeat the checks below on all scoped districts. Report raw counts, matched pairs, fixed connections, outstanding weak views, performance percentiles, roadmap and changed files. Flag missing evidence as untested. Time limit never implies a pass.

## Standing gates for M1–M6

- Work one block, district, then region. Reuse the modules named in the log. Offline tools only, one-line usage and README, summary plus first 20 failures, nonzero exit. Up to three attempts per class. Then park coordinates, measurements and one evidence image. Only amend this plan at a milestone boundary or blocker.
- Run changed checks before pictures. At a gate run routes, stairs, drone, fleet, rails, flight and environment with scratch output. Exclude plain and deep. Bake only dirty dependencies in order from capital using node on skeleton/export3d.mjs, bake-canal.mjs, bake-world.mjs, build.mjs. Never replace approved tiles to build a preview.
- Check support, clipping, ground overlap, road radius and grade, overhead clearance, repeated composition and hidden vertical jumps. Rover and Dash take every join and race both directions at low and design speeds. Scout and Strike fly low, mid and high in both wind states. Crawl and Prowl traverse stairs, quays and night lanes. Switch and reload at the Mouth, a well, harbour and under a highway. Zero snags, falls and unrequested layer changes.
- Populate cameras.json from spot checks, all target frames and 5, 30, 200 m and skyline views for five districts at day, dusk and night (60 recurring views plus extras). Store eye XYZ, layer, yaw, pitch, FOV, hour, seed and crop. Adapt go.mjs for the list. Use at most six 960×540 checks per pass. Only sign-off uses 1080p. Capture baseline before changing geometry.
- Use a low-cost independent scorer with anonymous IDs. Score matched pairs on massing, section, material, light and clutter from 1 to 5. Require ≥4 on each axis for every target. Return realism verdict and top three causes. Correct by class, rerun across districts. Separately shuffle the 60 unlabeled views. Require ≥54/60 correct, report per district too.
- Profile fixed 1080p paths through the densest block of each district and the cave transition including reversals. Record warm and cold CPU, GPU, bytes, draw calls and frame intervals. Sustain 60 fps, p95 ≤16.7 ms, p99 <33.3 ms, zero visible stalls or vanishing geometry. Keep cheap skyline resident, proxy real holes, separate movers, page by device limits, prefetch along velocity including vertical wells, use hysteresis, move static work offline or to workers where measured. Track before and after per milestone.
