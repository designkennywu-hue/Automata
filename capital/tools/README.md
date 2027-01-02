# Astra offline tools

Run from the Game root. Neither tool imports the renderer or changes a bake.

- `node capital/tools/check-brief.mjs --local` checks M0 reference paths and data contracts. Omit the flag in a checkout without local art. Exit nonzero on errors, print at most 20 examples.
- `swift capital/tools/proofs.swift paths.txt /tmp/proofs 6 6 158` builds numbered JPEG review sheets from a UTF-8 list of paths, one per line, in input order on macOS. Use a fresh output directory. Defaults are columns, rows, cell width. For later comparisons pass at most six renders and only their primary targets, alternating reference and render, with two columns and up to six rows. The sheet numbers are local to the input list. Store reference pairs locally.

Reuse `go.mjs` for rendering, existing check scripts for motion. Add only missing comparisons or measurements as each milestone begins.

## M1

Run these from capital. The geometry checks use the real builders and exit nonzero for a failed gate.

- `node tools/bake.mjs routes` updates shared route sections. `node tools/bake.mjs build` also updates the HTML if its input or output digest changed. Cached digests live in Plan/Astra-review/cache.
- `node tools/at.mjs x z y [radius] [--built]` lists nearby routes and layer. Add the last flag for oriented instance bounds and mesh tops.
- `node tools/check-seams.mjs` measures the 72 seam probes and 32 low/design speed crossings.
- `node tools/check-cave.mjs [--verbose]` runs Scout wind trials and layer regressions, including tow and recovery.
- `node tools/check-clearance.mjs` checks the actual driving surface and overhead clearance along roads and slips.
- `node tools/review.mjs stage seams` serves a single-use loopback capture page for a WebGPU browser. It stores JPEGs from cameras.json under Plan/Astra-review. Supply one set per pass. Use a new stage for each version. Only the signoff suffix requests 1080p.
- `node tools/views.mjs seams output-directory` uses the same cameras via go.mjs on a machine with headless WebGPU. Use the review server where headless launch is unavailable.
- `node tools/check-profile.mjs` inspects grades, changes between successive grades, radii and deck width proxies on 75 routes. Width is a coarse screen. A pass does not certify individual lanes, superelevation or sight distance.
- `node tools/check-seams.mjs --extended` adds 56 short path-following runs along four tapers and three cave approaches. These are 50 m windows with run-in and run-out.
- `node tools/check-parcels.mjs` checks every source street, loss accounting, instance IDs and three equal-size land-use fixtures across three seeds.
- For a labelled landscape sheet append cell height to the proofs command, for example `swift tools/proofs.swift paths.txt /tmp/review 2 3 640 378`.
- `node tools/check-parcels.mjs --sheet` checks the trial, then writes a plan and section sheet. Supply `--sheet=/tmp/dir` to change destination.
- `node tools/check-road-ends.mjs` tests the reported (2398,4499) industrial roads for walls, props and missing surfaces.
- `PROFILE=core node tools/review.mjs stage trade` adds two repeatable, 180-frame flight traces to the review. Setting TIMING_ONLY=1 skips photos. REVIEW_HTML can select a saved build. The benchmark checks frame interval percentiles and records GPU time when available. Tile counts precede frustum culling. Only stages ending in signoff request 1080p.
- Add `--dam` to check-road-ends to sweep the arterial crossings within 120 m of either side of the dam. The trial mode of check-parcels also verifies tenant tile bounds and walk/run clearance on both rental bridges.

`node capital/tools/regress.mjs <fresh scratch directory>` runs nine checks on a sealed source snapshot. It keeps verbose diagnostics outside the repo and prints the combined result.

`node capital/tools/check-hall.mjs` samples three routes across the exchange at centre and ±42 cm. `--before` checks the same four nearby entrance streets with or without the exchange.

- `node tools/check-cave.mjs --roof` tests emitted cave lots against the rock ceiling.
- `node tools/check-hall.mjs --ferry` probes the quay steps, boats and stepped bridges in both directions. `--gate` checks the centre and ±3 m of the whole channel for grade, extent and five metres of vertical clearance.
- `node tools/check-seams.mjs --mouth` exercises the dam and both approach windows. This is stricter than the four original boundary tests.
- `node tools/check-seams.mjs --bridges` exercises Rover and Dash on the two road bridges across the harbour channel.
- `node tools/check-views.mjs match1 match2 match3` checks zero-distance camera eyes against solid geometry, reporting nearest clear alternatives.
- `node tools/compare.mjs soft matches` pairs the 15 target shots with indexed sources. `node tools/compare.mjs identity blind` makes six shuffled, numbered sheets. Append the 60 guesses as one string of C/R/I/E/U to score. Capture inputs via `node tools/review.mjs identity blind{1..10}` (ten six-shot passes). Dusk is an offline variation on dawn with a reversed bearing and lower sun.

### Regional acceptance

Use `node tools/check-views.mjs atmos match1 match2 match3` for the camera solid test before shooting. Shared positions count once. Open the printed URL from `node tools/review.mjs verified match1 match2 match3 atmos` in the local WebGPU browser. Each set contains at most six shots. Use a fresh stage for changed cameras. The runner preserves previous files. A clean eye test does not guarantee an unobstructed view to a subject.

For the six native 1080p traces use `TIMING_ONLY=1 PROFILE=districts node tools/review.mjs sample-signoff atmos` and open the printed URL. Review flight-districts.json in the stage directory. Each row has 180 measured frames. Compare fps, p95 and p99 with 60, 16.7 ms and 33.3 ms. CPU submit and GPU times are diagnostics. The runner records misses even where image capture succeeds. Indexed calls require the M6 engine counter. A zero on older builds means unavailable. The reciprocal sunrise preset approximates dusk for review only.

### Review tolerated movement warnings

From capital, `node tools/regress.mjs --review ../Plan/Astra-review/m6-suite` reads retained fleet and drone logs. It exits nonzero on missing Canal City modes, failed logs or Canal City anomalies including rows with only jumps. Other areas are reported separately. This is a stricter diagnostic than the original command exit codes. The movement threshold compares total displacement with final speed. It does not identify a vertical road break by itself.

Run `TRACE_AREA="canal city" node check-fleet.mjs` to emit at most 20 individual displacement events with coordinates, input, floor and speed. Do not select individual vehicle kinds or starting areas to reproduce the standard suite. Changing the run order changes its random inputs.

The trace's nine support values use the spawn surface probe at half-frame spatial increments along the measured displacement. Index 4 is the start and index 6 the end. The other points are extrapolated positions, not recorded vehicle history. The support under a point can differ from the last contacted floor. Use `node tools/at.mjs x z y radius --built` to identify the structure with the same default seed as the game and fleet check.
