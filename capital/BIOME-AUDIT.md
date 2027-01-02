# Biome audit · B1 • 27 December 2026

**Start in City at the school and housing edge.** The same paired slabs reappear beside compact roofs and sports tracks at opposite ends of the map. From a home, the strongest existing alternative is the inhabited lane between Camellia and the parcel court. Compare both places in the flat plan before changing a road. Garrison needs two separate inspections below its airfield. The gridded blocks visible in front of the wall and the rail valley behind it have different access problems.

## What the scores cover

Builder observations for T-002. The twelve linked WebP frames are Kenny’s local, pre-loop captures. They show ten environments. The two new Cloud Towers PNGs use unlit geometry. Linked JPGs are **earlier** staged game views from the [street archive](chunk/audit/streets/index.html) and individual reviews. They show how a shot worked at that time. The [architecture gallery](chunk/audit/Architecture.html) provides a closer look at the generated rooms. The listed camera keys are next inspection points. A free camera in an owner capture may differ from a bookmark.

Each row assesses one image, from 1 (fails) through 3 (promising with visible problems) to 5 (exceptional). **Plan** measures layout realism. **Space** covers architecture and spatial design. **Read** means readability. **Explore** needs a focal point, a partly concealed route, evidence of life and a verified next destination to reach 4 outdoors. A still seldom proves the last condition. A dash means the image cannot support that judgment. All scores are provisional. Claude’s review, full camera sets, motion, weather, clearance, play and measured frame budgets remain separate gates.

The [latest inventory](chunk/audit/next-pass.md) records **85 primary sites and 47 previews** after Orchard Cottage, including one flight. The [presence checks](chunk/audit/library-pass.mjs) use 23 City sites, 12 each in Suburbs and Cloud Towers, nine in Town, five in Canopy and four each in the other six. These are expected counts, independent of the number of playable contracts. Job descriptions below are opportunities for the environment. The standard input seeds are 7 for Town and Suburbs, 8 elsewhere. Some generators bind their own internal layout seed.

**Comparison method.** The [roadmap](chunk/audit/art-direction.md), [housing](chunk/audit/housing-review.md), [workplaces](chunk/audit/workplace-review.md), [director critique](chunk/audit/director.md) and [architecture field notes](chunk/audit/architecture-batches.md) establish what already works. Real-place comparisons use the [atlas](chunk/audit/biome-atlas.md) and linked local studies. Proposed bases still require measurement before use. City is the provisional reference for all eleven while Garrison awaits review. Once Garrison passes, use it for imaginary environments and the two mixed settings. The [shared spatial reference](../Ref/styles/shared/white-canyon-city.jpg) places projecting rooms against an irregular skyline and frames a bright turn through a deep opening. Look for that relationship in each local building language. Ranked lists below put the weakest area first.

---

## 1 · City — realistic

**Taipei and Tokyo • financial centre and mixed housing.** Shop arcades, rail shadows, elevated roads, courts, lake, night trading, small rentals. Work includes apartment resets, parcels, office care and kitchen returns.

| Frame | Plan | Space | Variety | Detail | Light | Read | Explore |
|---|---:|---:|---:|---:|---:|---:|---:|
| [Core and expansion](../Ref/current-biomes-2026-12-27/city.webp) | 3 | 3 | 3 | 3 | 4 | 4 | 3 |
| [Under the interchange](chunk/audit/streets/city-street.jpg) | 3 | 4 | 3 | 3 | 2 | 3 | 2 |
| [Market aisle](chunk/audit/city-market.jpg) | 3 | 2 | 2 | 2 | 3 | 3 | 2 |

**Why it works.** Two expressways curve through the tallest fronts. Gaps between their decks frame the skyline and put a patch of sunlight on the road below. The lake breaks the small roofs into recognisable districts. At the other extreme, the gallery’s `pilotsill` catches the orange hood over a parcel bank just past the screens. The reverse angle `laneparcels` explains the work through a loaded cart, several locker sizes and a separate intake. Keep the public, residential and service approaches distinct. This level of specific, visible purpose is the standard for other streets.

**Keep and connect.** Preserve Emerald Pond (`lakeair`, `lakepier`), Xiangti Square (`xiangti`), the rail market (`railair`, `marketlane`), Merchant Row, Linen Court and the [west gallery](chunk/audit/architecture-batches.md). Test whether a courier can identify a staffed corner beneath a ramp, turn through the market and arrive at a rear counter. Protect the [original lease centres](src/chunk/city-blocks.js), including the office at (269.67, 6928.61), party home at (195.23, 6935.03) and kitchen at (166.02, 6503.56).

**Weakest first**

1. Lower-right school district. [District generation](src/chunk/districts.js) pairs a four-storey, 14 m deep school wing with a track and places 13 m deep paired bars in nearby garden courts. Compare a street-front school with a side gate against an L-shaped school around a protected play court. Give adjoining estates different entrances and service sides.
2. Upper-left and foreground housing wedges. Close-packed roofs reach almost the same height until a single green margin. Carry older lanes through regrouped lots, step down towards yards and let a boundary follow a real drain, rail line or slope.
3. The aisle’s uninterrupted fascia and the dark underpass. [Ximending](chunk/audit/taipei-reference.md) has recorded 6, 8 and 12.73 m street edges around one block. Compare those sections with the game’s 9–14 m district collectors and 4.4–6.8 m secondary gaps. Check clear widths separately. Test a side opening with a visible upper stair against the current continuous counters.

**First test.** On the flat map choose one 100 m sequence with a visible client, a sheltered turn and two service approaches. Protect the [Camellia](chunk/audit/pilot-plan.md) sightline and compare an upper Linen Court home before selecting the first apartment.

---

## 2 · Garrison Wall — imaginary

**Gibraltar’s Grand Casemates and the Lindholme watch office • military rim and freight valley.** Cold stone, cantilevered roadways, radar, amber apron lamps, gate towers, engine bays. Work includes rotor inspection, supply runs, mess cleanup and signal checks.

| Frame | Plan | Space | Variety | Detail | Light | Read | Explore |
|---|---:|---:|---:|---:|---:|---:|---:|
| [Wall and lower city](../Ref/current-biomes-2026-12-27/garrison.webp) | 2 | 4 | 3 | 3 | 3 | 3 | 3 |
| [Wet gate avenue](chunk/audit/streets/wall-street.jpg) | 3 | 4 | 3 | 4 | 4 | 4 | 3 |

**Keep and connect.** Preserve the ring, dome, radar fortress, stepped gate silhouette and the horizontal airfield line across them (`poster`, `wall`, `fortress`). In the wet street, the gate opening sits at the end of deep projecting bays. Blue and amber hanging signs show how far away it is. The [Watch House](chunk/audit/watch-house.md) desk and `watchrail` both frame the same cart under the hangars. Continue that legibility through Dispatch, Hangar 5 (`h5west`) and Crew Mess (`messapron`). Keep freight clear of the flight line.

**Weakest first**

1. Front city, especially the blocks to the right of the stepped gate. The [layout](src/chunk/wall-size.js) repeats streets about 180–220 m apart. The red-lit dome and gate survive the haze while the blocks lose their entrances. Break one oversized block around a parts yard visible from the gate, with a sheltered dispatch door and a separate through walk.
2. Rear valley at the rail junction (`valley`, `station`, `railway`). The rear station sits at local u 184, v −1046 to −1166. Inspect it independently. The owner frame mostly shows the front city at positive v. Verify which routes descend to this junction before assigning freight sheds.
3. Apron behind the canteen. The `crewroof` study leaves little to explain the distance from the back of the barrel roof to the safety markings. Show where supplies enter using a recessed yard off the marked routes.

**First test.** Trace ground to armory at +70 m, then to the deck at +320 m in section. Identify real transfer points, supports and a return route. Compare the gate from road and air against City’s interchange. A dramatic skyline alone leaves the access question open.

---

## 3 · Monument — realistic

**Seoul’s Gangnam and Euljiro • river financial centre.** Wet stone, dark towers, viaducts, statue, hillside print shops, pond courts. Work includes overnight office cleaning, controlled document delivery, optical repairs and book dispatch.

| Frame | Plan | Space | Variety | Detail | Light | Read | Explore |
|---|---:|---:|---:|---:|---:|---:|---:|
| [River and skyline](../Ref/current-biomes-2026-12-27/monument.webp) | 3 | 4 | 2 | 3 | 3 | 3 | 3 |
| [Statue from the crossing](chunk/audit/streets/monument-street.jpg) | 4 | 4 | 4 | 3 | 4 | 4 | 3 |

**Keep and connect.** Preserve the dark overhead frame, elevated line across the statue and pale towers receding through the rain (`poster`, `statue`, `river`). The ground should explain that silhouette. Use the Exchange clock and statement window (`ticker`, `slip`) as a turn toward the [Folio print shop](chunk/audit/monument-home.md). Keep its narrow private entrance, Pond Optics handover, Songrim’s timber court and separate kitchen slot. Extend the sequence down to a sheltered river walk.

**Weakest first**

1. Teal and pale roof fields below the central towers. Start with the [s1 and s3 lane districts](src/chunk/monument-plan.js) on opposite sides of the fountain. Both occupy 425 × 380 m envelopes, with different crests. Give one a stepped printing court and the other a covered food lane around a retained house. Test how each meets a cross street.
2. Repeated tower forecourts near the axis. The towers have individual crowns, yet the shadowed lower floors merge. Recess a document intake into a queue-free side frontage, visible under the elevated route.
3. River embankment and distant sports precinct. Bridge lights lead along the bank, but from the aerial the turn down to the park is hard to locate. Let a stair and ramp share a lit landing across the 7 m drop to the park.

**First test.** Follow an unloaded courier from the Exchange past `paperlane` to `pondsteps`, then back uphill in rain. Compare City’s parcel counter with the side entrances here. Check draw cost and frame time at the densest skyline before extending geometry.

---

## 4 · Canopy — imaginary

**Singapore’s Marina One and Pagoda Street • White Gardens.** Humid daylight, sky gardens, citrus trim, yellow umbrellas, irrigated balconies, planted arches. Work includes greenhouse tending, premium deliveries, water-system inspection and residential care.

| Frame | Plan | Space | Variety | Detail | Light | Read | Explore |
|---|---:|---:|---:|---:|---:|---:|---:|
| [Market to arch](../Ref/current-biomes-2026-12-27/canopy-street.webp) | 3 | 4 | 4 | 4 | 3 | 4 | 3 |
| [Tower district](../Ref/current-biomes-2026-12-27/canopy-above.webp) | 2 | 3 | 3 | 3 | 3 | 3 | 2 |

**Keep and connect.** In `poster`, orange balcony frames and receding signs converge under the bridge toward a white tower. Keep the bright opening, suspended planting and market edge (`market`, `bridge`). Use the visible rain collector, planted screen and bench of the home (`loggia`, `rainbench`) to lead to Fern House’s misting equipment. A covered garden court could join the two while preserving a quieter route for home deliveries.

**Weakest first**

1. Two towers beyond the northern street. Their bases look detached from the district overhead. The [path review](chunk/audit/canopy-review.md) and [finished east walk](chunk/audit/canopy/east-finish.jpg) show paths and shade planting already exist. Tie the paths to occupied lower rooms or greenhouse terraces where they cross open ground. Check visibility from altitude before adding another path.
2. Dense small roofs behind the main tower and beside the expressway. The city beneath the landmark loses the distinction between market servicing and private gardens. Open a rain court inside one podium, with visible drains, potting access and a resident stair.
3. At the arch, umbrellas merge over the intended path and the right-hand palm reads nearly black. Open a narrow staggered gap, then check leaf undersides, shadow response and canopy distance transitions from the same camera.

**First test.** From a home, identify where the nursery deliveries enter. From the market, trace a route to the same planted grille. City’s handoff windows provide the comparison. Verify the planned vertical relationship with Under City separately.

---

## 5 · Old Town — realistic

**Nördlingen’s ring and Lisbon’s Alfama • wine and craft quarter.** Tram curves, fountain, pointed gables, cellars, tiled crossings, terrace ovens. Work includes inn turnovers, pottery packing, bakery deliveries and cellar stock.

| Frame | Plan | Space | Variety | Detail | Light | Read | Explore |
|---|---:|---:|---:|---:|---:|---:|---:|
| [Ring and outskirts](../Ref/current-biomes-2026-12-27/oldtown.webp) | 3 | 3 | 2 | 3 | 3 | 4 | 3 |
| [Arcade and tram curve](chunk/audit/streets/oldtown-street.jpg) | 4 | 4 | 3 | 3 | 4 | 4 | 3 |

**Keep and connect.** Preserve the fountain framed by the civic arcades, church towers, tight ring, tram bend and the climb to the inn. The long arcades in the street view send the eye around the tram curve toward a smaller tiled frontage. At [Terraces](chunk/audit/terraces.md), `tiledwalk` ties two trades to one island. Keep the serving window on `pantrylane` opposite the inn. Extend one wedge plot into a shared pottery and wine packing yard, with the chimney visible from the tram.

**Weakest first**

1. Rows beyond the upper ring. Similar houses occupy equal green margins all the way to the fields. Along North Road and its branches, alternate attached courts, small press sheds and deeper vineyard plots according to parcel shape. Follow the [existing radial routes](src/chunk/ring-plan.js).
2. Pale towers above the upper-left gateway. Abrupt height and broad pale fronts make the transition to the tiled town difficult to read. Study a stepped station base and an arcade cut into the slope while retaining the skyline markers.
3. Opposite the bakery, the long blank pantry flank and repeated paving bands flatten the lane. Let a recessed supply yard reveal where the return route bends. Preserve the clear tram envelope.

**First test.** Follow the service turn with the HUD hidden. From `upperhill`, locate the crossing again. Compare the specificity of the pottery and pantry thresholds with City’s laundry and receiving counter. Recheck the tram sweep after any move.

---

## 6 · Town — realistic

**Keswick Market Square, Lucca courtyards and Lewes shop doors • hillside housing and brick works.** Church porch, market stalls, stepped lanes, brick workshops, bridge, modest rooms. Work includes book returns, bakery cleanup, domestic care and workshop deliveries.

| Frame | Plan | Space | Variety | Detail | Light | Read | Explore |
|---|---:|---:|---:|---:|---:|---:|---:|
| [Church, market and works](../Ref/current-biomes-2026-12-27/town.webp) | 3 | 2 | 2 | 2 | 3 | 3 | 2 |
| [Shutter and sash study](chunk/audit/streets/town-street.jpg) | 3 | 2 | 2 | 3 | 3 | 3 | 2 |

**Keep and connect.** Keep the angular streets, paired clearings, church roof, River Gate bridge and brick works. Preserve the view from the hillside desk and the sequence from Paper & Ink’s night return through `bookbend` to `marketrow` and `churchporch`. The [workshop lane](chunk/audit/market-walk.md) has four individually stepped fronts. The low display on the left leads to green workshop doors opposite. Extend that relationship to a brickmaker’s yard and the slope beyond.

**Weakest first**

1. Flat-roofed pale blocks between the church and works, especially the two long parallel wings. The setbacks reveal equal green strips on all sides. Use a workers’ court with a street-facing stair and a yard entered from the works road. Preserve a separate quiet approach to the church.
2. Outer short house rows and the abrupt green perimeter by the river. The bridge leads through almost featureless ground. Let garden walls continue as hedges, then meet a towpath or drainage line. Keep the bridge visible.
3. Palace-like trim alternates with almost flush dark windows. At the foot of the market steps the counters share a broad empty apron. Establish one window section through ordinary and dressed bays, then let deep porches distinguish the workshops.

**First test.** From the three approaches to the square, identify books, church and works by silhouette. Trace a low-machine route around the stairs before adding detail. City’s active rear lanes are a useful standard for these service doors.

---

## 7 · Suburbs — realistic

**Orinda Village and Portland’s Cully Grove • outer housing and local retail.** Divided avenue, curved terraces, clock tower, round tower, porch gardens, supermarket, foothills. Work includes food collection, kitchen resets, porch delivery and small equipment repair.

| Frame | Plan | Space | Variety | Detail | Light | Read | Explore |
|---|---:|---:|---:|---:|---:|---:|---:|
| [Retail spine](../Ref/current-biomes-2026-12-27/suburbs.webp) | 2 | 2 | 2 | 2 | 3 | 3 | 2 |
| [Porch approach](chunk/audit/streets/suburb-street.jpg) | 3 | 3 | 3 | 3 | 4 | 4 | 3 |

**Keep and connect.** The circular tower marks the town centre from the avenue. Keep the smaller commercial street, school, garden home and Orchard Cottage. The latter now provides a concrete standard for progress between homes. The [cottage review](chunk/audit/market-cottage.md) records 285.8 m for the unloaded desk-to-Freshway round trip against 1,689.6 m for the older garden home. At `windowdesk` the broad opening beyond the two displays reveals the service side. Use the raised `valezebra` crossing to continue the route to the mall without driving a bot through parking aisles.

**Weakest first**

1. Paired parking fields at the foreground junction. Entries and shop walls sit on the far edges of nearly mirrored lots. Bring one door to the crossing, serve the other from a shared rear lane and retain a clear loading court. Compare the crossing against City’s separate customer and courier approaches.
2. Back-to-back rows to the right of the round tower. [The lot rule](src/chunk/suburb.js) starts at 17.5–25 m. Use corner plots for a second entrance, side garden or added room. Vary the depth of the garage and porch with grade. Preserve lot 1543’s working stair and door.
3. Beyond the last stores, bright trees appear scattered over an indistinct mountain foot. Group them along drainage channels and field boundaries. Use the end of the avenue to reveal the next destination.

**First test.** Compare six adjacent homes from both directions, find `orchardrise` from `grocer` and verify the walking route in wet light. The cottage currently fits one surveyed plot.

---

## 8 · Cloud Towers — mixed

**Barbican high walks, Sha Tin floodplain and Singapore gallery housing • canyon, finance and works.** Twelve towers, diagonal links, mail court, terraces, river bridges, portals, warehouses. Work includes high-window delivery, financial office cleanup, parcel sorting and freight inspection.

| Frame | Plan | Space | Variety | Detail | Light | Read | Explore |
|---|---:|---:|---:|---:|---:|---:|---:|
| [B1 poster, static](chunk/shots/towers/B1/towers-poster.png) | 2 | 3 | 2 | 2 | — | 4 | 2 |
| [B1 upper desk, static](chunk/shots/towers/B1/towers-windowdesk.png) | 3 | 3 | 2 | 2 | — | 3 | 2 |
| [Earlier bridge approach](chunk/audit/streets/towers-street.jpg) | 3 | 3 | 2 | 2 | 3 | 3 | 2 |

**Keep and connect.** The bridges cast a second street network over the towers. Preserve `bridges`, the mail court, five sky terraces and the Level 80 tray. In the new `windowdesk` study a large monitor hides the central sightline. A bridge joint still shows above it and the river beyond the right edge. Compare an offset chair angle with the [Riverside 334](chunk/audit/river-flat.md) sightline between the screens, covered path and crossing. From `sill334` it is possible to see the same desk through the gallery opening.

**Weakest first**

1. Near edge of the new poster. Light apartment groups and long rows of small industrial roofs stand in broad green strips. Break up their relationship with a short access street, a retaining edge and a receiving court visible from the apartments. Use the [valley study](chunk/audit/cloud-valley.md) to preserve all four local bridges and six portals.
2. At the tower feet the older street view shows a bright, blank cylindrical band and high bridge with little evidence of its landing. Compare those approaches with the 42 mailboxes and parcel hatch at `cloudcourt`. Show a transfer lobby at one actual bridge end.
3. The repeating gallery blocks. Only one of 374 residential exteriors has the Riverside fit-out. Use another structural bay with a different wet core and a nearby work entrance. Give the client a door facing the cycle shelter.

**First test.** Compare `forward`, `span`, `riverdesk` and `sill334` in live weather. Trace the upper arrival separately. The camera flight and the ground-level mail court leave a lift connection to resolve. The staged JPG predates the river expansion. Lighting remains unscored for both new captures.

---

## 9 · The Square — imaginary

**Venice’s Piazza San Marco for colonnades and service access • imperial civic heart.** Stage, vertical beams, basalt walls, monumental piers, brass, archive, shaded promenade. Work includes document transfer, conservation support, appliance maintenance and café cleanup.

| Frame | Plan | Space | Variety | Detail | Light | Read | Explore |
|---|---:|---:|---:|---:|---:|---:|---:|
| [Night aerial](../Ref/current-biomes-2026-12-27/square.webp) | 2 | 4 | 2 | 2 | 4 | 4 | 2 |
| [Front after the aisle revision](chunk/audit/square/front.jpg) | 3 | 4 | 2 | 2 | 4 | 4 | 2 |

**Keep and connect.** Preserve the silent centre, long approach, beam wall and bright stage lip (`poster`, `crowd`, `stage`). The [revised aisle](chunk/audit/square/plan.jpg) holds its axis. Along the edge, Civic Press and the Reading Room offer a useful public route. In `lindenwalk`, the little vaulted café fits between larger piers, with trees and red awnings marking the turn. Connect its [receiving lane](chunk/audit/linden.md) to a rear museum door and the restoration bench. Keep public and freight circulation easy to tell apart.

**Weakest first**

1. Identical silhouette along both flanks. [Six ministries per side](src/chunk/square-ministries.js) repeat at 146 m intervals with 24 m bays. Vary the cuts through the base by use. Compare an open reading court, a deep archive vestibule and a controlled rear loading arch while keeping the long parapet line.
2. The last ministry turns directly into bare terrain. Set the perimeter against a service embankment with drainage, utility access and a recognisable outer gate. Check from `ramparts` and `above`.
3. Dark gaps between the avenue lamps. From ground level the beam identifies the event, but turning sideways gives few clues about which entrance serves the archive. Use reflected light behind one colonnade to reveal the book counter or a sheltered stair.

**First test.** Track a parcel from `pressdrop` to the archive, then compare the museum bridge and `conservation` from bot height. Match City’s clear delivery decisions without compromising the long central void. An operator home outlook still needs identification.

---

## 10 · Under City — imaginary

**Hong Kong shophouses and Montréal’s underground passages for inhabited routes • subterranean commerce.** Water reflections, cyan shafts, hanging structures, market terraces, repair alleys, hidden rooms. Work includes late kitchen returns, electronics repair and deliveries in signal shadows. Geological precedents remain a dedicated research task.

| Frame | Plan | Space | Variety | Detail | Light | Read | Explore |
|---|---:|---:|---:|---:|---:|---:|---:|
| [Cave mouth](../Ref/current-biomes-2026-12-27/undercity.webp) | 2 | 3 | 3 | 3 | 4 | 3 | 3 |
| [Waterline flank](chunk/audit/streets/under-street.jpg) | 2 | 2 | 2 | 2 | 2 | 2 | 2 |

**Keep and connect.** The mouth frames a bright water route beneath a curved suspended line and hanging towers (`poster`, `canal`, `gorge`). Keep the reflection and the neon skyline. At a smaller scale, the [signwriter’s flat](chunk/audit/under-home.md) looks past open casements toward the return counter (`marketwindow`, `houseline`). Link the repair gantry, Wan Xing and the noodle kitchen to a sheltered loading ledge. Use the same prop from the home and the returning bot’s viewpoint.

**Weakest first**

1. Rounded supports on either bank and cones in front of the pool. Parallel ochre bands run across smooth profiles. Plan a branched cave with stepped rock beds, water cuts, collapse piles and visible tower anchors. Place lights at openings and changes of level. The darkest flank needs a readable route.
2. The right bank resolves into a single luminous strip. In [the terrace plan](src/chunk/under-terrace.js), separate Pool Market, Claw Alley and Clinic Row through setbacks, breaks in the sign rhythm and different receiving levels. Compare the visual hierarchy with City’s public and service fronts.
3. Between the water and shops, the lit banks have little evidence of how cargo moves uphill. Trace a protected bot loop around the stair landings and a separate open shaft for flyers.

**First test.** Draw the section through the mouth, river, market and suspended structures. Include two ways between the main levels and a return path around an obstruction. Record the ground route through the dark bend. Keep the cave redesign late in the sequence and obtain Claude’s drawing review before 3D.

---

## 11 · Coastal City — mixed • redesign last

**Honolulu and Naha as candidates for port and beach structure, Aegina for the fish market • coast and trade.** Turquoise shallows, sandy light, parasols, shaded commerce, net lofts, cranes. Work includes catch delivery, counter resets, net repairs and harbour inspections. The real plan comparison and terrain measurements remain open.

| Frame | Plan | Space | Variety | Detail | Light | Read | Explore |
|---|---:|---:|---:|---:|---:|---:|---:|
| [Town and waterfront](../Ref/current-biomes-2026-12-27/coast-above.webp) | 1 | 2 | 2 | 2 | 2 | 2 | 1 |
| [Beach level](../Ref/current-biomes-2026-12-27/coast-beach.webp) | 2 | 4 | 3 | 4 | 4 | 4 | 3 |

**Keep and connect.** Preserve the beach view’s warm sand, shade against the bright water and glimpse of a lively promenade beyond. Reframe the composition down a street opening to the sea. Preserve the [Tideway and Thalassa](chunk/audit/quay-and-pond.md) relationship. At `windowdesk`, crane arms cross the opening beside the screens. At `netcart` the same harbour economy is readable through floats and a fish sign. Link `thalassa` and `marketsteps` to a market street whose public entrances face town and whose unloading doors face the quay.

**Weakest first**

1. The isolated grassy mound and enclosed water cut occupy the strongest frontage. Start the new map with an open beach, a working port and streets reaching both. Exclude the old inlet plan and isolated mound. Keep the public route outside the dock manoeuvring area.
2. Inland patches of small roofs are separated by empty strips. A central trading street could collect winding older lanes, step uphill past a shaded civic space and meet larger blocks toward the port. Set the local block and street dimensions from real coastal plans.
3. The repetitive finger piers and regular warehouse rows lack a clear transition to the old quarter. Draw freight access back to the main road, then mark each service crossing and the route to the fish market. Compare it with City’s separate work and home thresholds.

**First test.** Submit only the sheet, plan with heights, two whole-area sections and a steepest-street section for Kenny’s decision. Carry forward the [earlier terrain failures](chunk/audit/fidelity.md) near (566, 7272) and (267, 7606) as regression references. **Kenny approves the new coastal plan before any 3D.**
