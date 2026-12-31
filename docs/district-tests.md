# Checking the city as it grows

Use Node 24. Keep the original game available in a separate checkout. Run `node tools/street-memory.mjs /path/to/checkout` for five independent measurements of that checkout. The increases for streets and roofs are relative to the imported modules. Keep the import cost and the total increase alongside them. The output also records array buffers, both map checksums, the revision and any uncommitted source changes.

## Repeatable browser runs

Start the checkout under test with `npm run dev -- --host 127.0.0.1 --port 57462 --strictPort`. Keep this harness in the new checkout to test older versions. Use a separate Playwright CLI session with the testing Chromium binary. Set PWCLI to the CLI executable. For example, on the development Mac run the following in a terminal.

```sh
export PWCLI="$HOME/.codex/skills/playwright/scripts/playwright_cli.sh"
export PLAYWRIGHT_MCP_BROWSER=chromium PLAYWRIGHT_CLI_SESSION=barev-districts
"$PWCLI" open about:blank
trap '"$PWCLI" close' EXIT
node tools/run-city-bench.mjs http://127.0.0.1:57462/ output/base cold 5
node tools/run-city-bench.mjs http://127.0.0.1:57462/ output/base jumps 1
node tools/run-city-bench.mjs http://127.0.0.1:57462/ output/base drive 5
```

Create `output/base` first. Run `python3 tools/browser-memory.py PID > output/base/browser-rss.jsonl` in another terminal using the daemon PID printed on open. This samples just the test browser tree until the session closes. The aggregate includes shared pages in more than one process. Compare runs on the same machine with the same number of tabs.

Every cold start has a new context, a fixed viewport and Sharp graphics. Compare desktop and touch configurations separately. The development server sends uncompressed modules. Measure transfer size on the packaged site as well. The heap shown by Chromium is approximate. Check the process and GPU counters alongside it.

The directed drive follows the same road centreline at 34 m/s on every checkout. A temporary browser-only pose hook steers the car for repeatable scenery loads. Use manual driving and collision tests for vehicle physics. The results retain frame intervals, stalls over 100 ms, resource timing and scene counts. Check both ends of each jump and the game screenshots before accepting the results. Touch emulation leaves the physical iPhone test outstanding.

Run `node tools/summarize-city.mjs output/base` with the matching `browser-rss.jsonl` in the results folder. Alongside `measurements.json`, `pauses.json` lists every frame over 100 ms by route, distance from the start of that leg, and approximate UTC time. An empty array means that drive stayed under or at the threshold. Compare the same distance in the other runs. The regular drive and Arabkir runs travel at 34 m/s. Quick runs travel at 148 m/s.

The benchmark checks the street version after frame zero, every 15 frames and at the end of a leg. A change anywhere in that window is reported for all its slow frames. A null value means the build supplied no version data. This cannot attribute a pause to a particular operation. The sample gap is the longest interval between browser memory readings overlapping the estimated frame time. The clock uses a reading taken after the leg ended, so a delayed reading can move the interval.

## Building data

The current inputs are `tools/map-source/city.json` and its matching `city-entrances.json`. Keep the original `kentron.json` pilot frozen. Its signed terrain samples and first building corners protect old streets and links. Use the pinned local Armenia PBF for extraction. The script checks the checksum and cache date and never downloads a replacement.

Run `npm run map` for a prepared survey. For a complete extraction use `npm run map:nubarashen`. It stages all twelve districts in a temporary directory and replaces the map only after every compiler succeeds. Earlier district commands write historical comparisons to `work/kentron/expansion`. Run one extraction at a time. After an interrupted extraction, check that no generator is running before removing the empty `work/kentron/.extracting` lock directory. Check the inputs and all generated files together, including the legacy plot aliases, search shards, streets and ground pages. Use `node tools/terrain-memory.mjs` to verify the terrain window.

Run `node --test tests/preparedMap.test.js` to check for missing survey targets and stale outputs. For a change to the data format, run `node tools/compare-map.mjs /path/to/original/checkout` before accepting it. This compares each finished building, the grids in their actual order (including shared records), paths and the late roof pass. Roof tests compare values recursively because the shipped map and the source surveys are parsed separately.

The first comparison against 26adbd9 on Node 24.9.0 matched all 29,312 buildings and all six spatial indexes at both stages. Five fresh processes gave these median heap increases in MiB.

| Build | Imports | Network | With roofs | Imports and roofed network |
| --- | ---: | ---: | ---: | ---: |
| 26adbd9 | 18.635 | 121.288 | 125.074 | 143.708 |
| Prepared buildings | 13.608 | 117.473 | 123.994 | 137.602 |

The compressed entry script plus map changed from 5,224,870 to 5,210,197 bytes. Neither result meets the goal for isolated starts yet. Both still load the entire city.

## Download squares

Use `node tools/split-city.mjs work/city 576` or choose 288 for comparison. The runtime default lives in `src/citySquares.js`. Coordinates use the game's world origin and floor division. A square has a local file and pointers to shared files. Each oversize feature has one owner at the centre of its bounds. Other squares reference the owner's shared file directly. Its records list the squares they touch. A crossing therefore does not pull in the adjacent square's local buildings. Roof files use the same owners. Original row order and source rings survive assembly.

### Checking the current street files

Rebuild the squares after changing streets or verified heights. The browser, packaged site and single-file game use the same data. The index and shared records are JSON. Street, edge, parcel and roof files use gzip with a `.bin` extension. Each visit gets a fresh decompressed buffer. Use `readCity` in `tools/read-city.mjs` for street and roof files in local tools. Keep the extension out of the key.

The street cache holds 1 MiB on touch screens or 1.5 MiB on desktop. Distant buildings and ground images share another 1.5 MiB. Never cache decoded views because restoring the triangle indices changes their buffer. Check that a failed or cancelled request leaves space for a valid retry.

- Run `node --test tests/packedCity.test.js tests/groundStream.test.js tests/nextRegion.test.js tests/citySquares.test.js` for cache, collision and boundary tests.
- Run `node --conditions=regional --expose-gc tools/region-memory.mjs public/map/city`. Each start reports the measured network separately from estimates with both caches full.
- Run `node --conditions=regional --expose-gc tools/load-course.mjs public/map/city --driving`. Repeat with `--phone`, then with `--arabkir` and `--addresses` on each layout. Use `peakWithAllCaches` for the 40 MiB check. The measured street network already includes resident street files. The command adds 1 MiB for placements and 1.5 MiB for distant views. The file totals measure payloads on disk. Use the browser for actual transfer sizes and frame times.
- Run `node --conditions=regional tools/check-crossings.mjs . /path/to/main` to compare contacts, junctions, camera rays and hand-built stretches. Test immediate reversals as well. While moving, at most two trailing squares can wait for the next rebuild within one drawing tile of the 610 m ring. Stop, add a square or approach a skipped building and the normal checks apply immediately.

The checked-in car collision file stays the survey source. For a local rescan pass `{ i, j }` to the default export of `tools/car-walls.js` in the development browser. Only boxes and posts centred in that square are replaced. The scan uses an extra 80 m around the edges. Inspect the merged file before replacing the original, then rebuild the squares.

Run `node --test tests/citySquares.test.js tests/cityRecords.test.js` for a round trip through both formats and a check of shared geometry, parcel links and collision order. Numeric labels, sign placements, shopping bays and walking endpoints are derived from the full city when building. Detailed building lookups and the guide follow the active region. The full-map path remains available for comparison.

## Atlas and routes

`uv run --offline tools/district-map.py` reads the pinned Armenia extract. The overview contains the twelve administrative areas and main roads. The teal playable area follows the actual game outline, including approaches that cross administrative boundaries. `npm run atlas` rebuilds the direction and bridge data and the English and Armenian search files. Search only reads the current initial. No building data is needed to find the correct door. The standalone edition embeds the files and defers decoding.

Run `node tools/road-memory.mjs` with Node 24. Five fresh runs on the original two-district graph measured 1.306 MiB median, including 1.186 MiB in typed arrays for 22,993 vertices and 24,910 edges. This excludes temporary decode buffers, which also count towards peak browser memory. Reserve at most **6 MiB of the 40 MiB street-data budget** for the permanent network as it grows. The current road length estimate for twelve districts is about 4.2 times today's. Remeasure and optimize at each addition. No unused allowance is added to the total.

`node tools/test-city-map.mjs http://127.0.0.1:57462/ output/map` exercises the district view, pan, zoom and address search on desktop and touch devices. Check the network log and compare object counts while paused.

## Independent starts and terrain

Run `npm run squares` before invoking Vite directly. Both `npm run dev` and `npm run build` run this automatically. The generated directory is ignored by Git. It contains only the selected size. `?start=square`, `?start=adonts`, `?start=yeraz` and `?start=komitas` give the four fixed arrivals. A valid recovery point takes priority and is consumed only by the game. The initial request is the index. The large legacy map is available for attribution, tests and comparison.

Use `node tools/region-memory.mjs public/map/city` and `node --conditions=regional --expose-gc tools/load-course.mjs public/map/city`. The regional condition selects the same terrain and collision modules as the browser. Node normally selects the full survey for tests and build tools. The first measurement includes the permanent route graph, index, local ground, collision layers and roofs. It reports the import step separately. The second replays the recorded drive at 17 m intervals without rendering. Counts are distinct geometry and roof files, assuming a warm HTTP cache on revisits. Unused bytes count entire gzip files that never intersect the 484 m drawing range, a lower bound. CPU times include local file reads. Check frame stalls separately in the browser.

| Square size | Square | Adonts | Yeraz | Komitas | Drive peak | Files | Rebuilds | Gzip bytes | Unused file bytes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 576 m | 22.33 | 11.57 | 9.25 | 13.86 | 27.57 | 116 | 68 | 950,349 | 274,207 |
| 288 m | 17.59 | 8.61 | 8.06 | 11.24 | 23.22 | 302 | 177 | 838,678 | 172,440 |

These are the packaging trial results in MiB, before predictive loading. The first four columns are medians of five processes. Imports added 9.82 MiB. The smaller option saves 112 KB across the drive but more than doubles request count and rebuilds. Use 576 m for the driving trial. Keep the comparison setting for reproducing the experiment. Neither trial had a synchronous replacement over 100 ms. Real drives must also account for rendering, GC and uploads.

Each local terrain slice includes the original measured cells plus a two-cell overlap for seams and suspension. The backdrop uses a sparse grid. Test every survey cell and both sides of each border with `node --test tests/localTerrain.test.js`. The skyline file contains outlines and heights for the extended view from the elevated lookouts and is requested only from those views.

### Packaged comparison

Five cold contexts per starting point on the same testing Chromium, at Sharp. Each RSS figure below is a median of the maximum process-tree RSS readings over the boot and settling interval, in MiB. These figures include the browser, renderer and GPU processes and can double count shared pages. Use the original rows as fixed ceilings for these local comparisons. They do not estimate the amount of physical RAM available to Safari on a phone.

| View | Place | Original ms | 576 m ms | 288 m ms | Original peak | 576 m peak | 288 m peak |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Desktop | Square | 3029 | 2208 | 2266 | 3547 | 3137 | 3246 |
| Desktop | Adonts | 2905 | 1756 | 1768 | 3450 | 2850 | 2939 |
| Touch | Square | 2648 | 2304 | 2431 | 3322 | 3007 | 2672 |
| Touch | Adonts | 2542 | 1820 | 1816 | 3195 | 2766 | 2687 |

The 576 m format needed 37 map requests at Adonts and 68 at the Square. The 288 m variant needed 75 and 126. Smaller squares were slightly quicker in some contexts but did not deliver a consistent speed advantage. Package only the 576 m set. The trials include transfer sizes and process samples. Run `node tools/summarize-city.mjs /path/to/results` to see median, minimum and maximum. Keep startup comparisons separate from in-game comparisons.

### Streaming

Run `node --expose-gc --conditions=regional tools/load-course.mjs public/map/city --driving`. At this earlier checkpoint the driving version extended the forward edge at 34 m/s and used a 2 MiB raw cache on desktop or 1.5 MiB on touch. The measured peak across five drives was 34.96 MiB (range 34.961 to 34.965). This is retained data after collection. The pending window is temporary and counts in the browser peak.

For a combined test, create two disposable checkouts, one at the paving revision and one with the merge. Regenerate the routing atlas and squares in the combined checkout, since the paving work moves road vertices. Run `node --conditions=regional tools/check-crossings.mjs /combined /paving`. The first trial compared 14 crossings in both directions of travel, including the bridge approach. It made 243,360 collision comparisons and checked 12,249 scheduled bus segments across the sampled regions. Probes repeat where areas overlap. The stock bus, pavement, crossing and traffic tests must pass as well.

### Travel and recovery

Run `node tools/test-district-travel.mjs http://127.0.0.1:57462/ output/travel` with the development server and an open testing CLI session. The test interrupts the first district request, selects Return, repeats the failure, retries, switches destinations while the files are delayed, and reloads with a saved northern position. It then visits Mount Aragats and comes back via the normal return code. The phone configuration is emulated. Test the physical device separately before release. The saved record carries the player's position and persistent state across a page reload. In-flight geometry and addresses never enter it.

### District boundary checks

The 576 m square still owns the roads. Buildings use a separate file per district in the owning square, with the same suffix for late roofs. The district suffix is a packing hint based on the first corner. Coverage uses the original unrounded outline. These two operations answer different questions at a border. A long road must never force a download of distant buildings that happen to share its square.

On a new load the selector keeps any referenced building page whose bounding box is within 695 m of the current point or a predicted point. This covers the 484 m drawing range and a full tile diagonal. On a drive the game can reuse an unchanged set of road squares while all current and predicted views have at least 620 m of building coverage. That leaves 34 m beyond the outer tile corners. Missing local pages fail the load and preserve the previous road. Both the safety check and tile construction account for omitted pages. Run `node --test tests/districtIsolation.test.js tests/citySquares.test.js` after changing bounds, overlap or the draw distance.

With the testing session described above, run `node tools/run-city-bench.mjs http://127.0.0.1:57462/ output/pilot pilot 5` on both the development server and the Vite preview of a fresh build. The pilot checks each of the four arrivals for the wrong district, missing local data and legacy downloads. Use `node tools/test-city-map.mjs http://127.0.0.1:57462/ output/atlas` on the development server to compare active squares and scene counts across opening, panning and searching the map.

Use `drive` for the measured road speed, `quick` for an accelerated 148 m/s stress run, and `repeat` for 10 warm-up round trips followed by 10 recorded round trips. A separate `retained` run asks the testing browser to collect garbage at each end of the journey. Keep its results separate from frame timing. For a longer run, use `node tools/run-city-bench.mjs http://127.0.0.1:57462/ output/long retained 1 phone 40`. This records 40 round trips. Compare the scene counts on the same side of the border after warm-up. The optional final argument also works with `repeat`. A warm-up or a single drive is useful for fault finding. Use five comparable runs before accepting a performance reference.

Run `npm run release` locally with production integrations unset. Serve `release/site` on loopback and the standalone HTML from a second local directory. Run `node tools/test-city-package.mjs http://127.0.0.1:57468/play.html http://127.0.0.1:57477/offline.html output/package` with the second name pointing at `Play Yerevan.html`. This checks the map, the apartment, the Square and the return to Adonts. The standalone HTML trial switches off the network after boot. Its initial download still carries all the assets.

### Replay the two new addresses

Run `node tools/run-city-bench.mjs http://127.0.0.1:57462/ output/addresses addresses 5` with the development server and test session described above. Run against both references using this same driver. The first three sections match the `arabkir` course. Then the drive follows Davit Hovhannes Street by number 6 and Nikoghayos Tigranyan Street alongside Komitas 59/12. Compare the original sections independently of the longer run. The driver checks each added building before timing and records the height and per-tower levels. An unloaded target fails the drive.

### Arabkir review

Run `uv run tools/arabkir.py --output work/kentron/arabkir-report` with the pinned Armenia extract at `work/kentron/armenia.osm.pbf`. The optional `--port` is for links to the local packaged game. Add the four screenshots from the desktop pilot to the report directory as `square.png`, `adonts.png`, `yeraz.png` and `komitas.png`. Open `review.html` to search the source and game outlines by road, address or ID. A grouping by nearest road is only for navigation. The CSV keeps it distinct from an address. The review page offers visits only for plots with a court or pavement viewpoint. After building the squares, add `--check-views` to test those views against the actual streamed data. The test groups identical loading plans, finds the exact plot key in the local network and checks ground coverage and collision clearance.

Use `review.html#questions` for addresses that need more evidence. The audit matches each item in `tools/map-source/arabkir-questions.json` to its exact unresolved building ID, street and house number. It exports each link to `questions.csv` for review. A lead cannot change a building height. Remove the open question when the evidence is resolved.

Start a checked change with the source ID, street, house number including any suffix and the permitted reference. Preserve mixed floors by wing and keep partial evidence in the queue. For a new checked project, update the matching record in `tools/arabkir.py`, run the script with `--prepare`, then `npm run map`, the audit and `npm test`. Inspect the changes to the prepared map and the source estimates. The pinned extract, local observations and imagery stay out of the game package. The separate compiled data for attribution stays available.

The current audit counts 6,401 source IDs. It explains 46 split outlines, three suppressed overlaps, two hand-built roadside models and the small Gyulbenkyan shop that fell below 18 m² on rounding. The checked changes include the separate roof heights at Gevorg Vardanyan 6 and [the developer’s floor count for Malkhasyants 4](https://cbs-construction.am/նախագծեր/մալխասյանց-4/). The [garage plan at Malkhasyants 6/1](https://cbs-construction.am/նախագծեր/ավտոկայանատեղի/) confirms five levels above ground. It extends beyond the mapped ramp section. Check the full extent and the neighbouring tower separately. Of 1,825 large footprints, 747 still need checked floor counts. Of 29 disputed buildings, two overlap that list. The combined queue has 772 large buildings and two smaller ones. Visual estimates cannot count toward completion.

For [Adonts 6/1](https://www.openstreetmap.org/relation/16234424), [4](https://www.openstreetmap.org/relation/16234425) and [4/3](https://www.openstreetmap.org/way/1201358637), the compiler checks that nine mapped parts cover the three parents exactly, excluding courtyards. It fits the shared edges to the existing plans and writes `src/yerazLevels.json`. The street floor and the seven passage cutouts keep their original plans. The façades, roof planes and eight height transitions use the individual counts. Run `node --test tests/yeraz.test.js tests/arabkirAccuracy.test.js` for the levels, ray and clearance checks.

The [2022](https://www.yerevan.am/uploads/media/default/0002/03/e38f73afafd413f7352118eab6bf8b534e4fe077.pdf#page=70) and [2023](https://www.yerevan.am/uploads/media/default/0002/17/54dbd58451be7e945ad00ba8dd2f22a3b3f9627d.pdf#page=76) schedules and [2024](https://armeps.am/epps/cft/listContractDocuments.do?resourceId=9971685), [2025](https://armeps.am/epps/cft/listContractDocuments.do?resourceId=10921111) and [2026](https://armeps.am/epps/cft/listContractDocuments.do?resourceId=11838671) tender documents include floor counts. In the Armenian invitation, read the Arabkir tables. Use the building floor column, excluding elevator stops or totals across elevators. The 2026 document has two Arabkir tables.

Keep the full address, expected original tag, source, independent check and decision in `tools/map-source/arabkir-city.csv`. The compiler checks the complete address against a unique outline and rejects stale tags. `apply` requires both references. Use `review` for disagreements and keep the rendered count unchanged. The local `municipal.csv` covers 15 corrections and seven newly checked buildings. Select Conflicting floor counts for the ten unresolved municipal records and the other open disagreements in `conflicts.csv`. Aram Khachatryan 8 is also in `pending.csv`. Select Mixed storeys to compare the Adonts wings and their floor labels against the source outline.

The local review can also search the original Armenian street and house number together. Check `Կոմիտասի պողոտա 40` in the conflicts list. The source tag is 12 and the municipal count is 13. Neither is labeled as checked. Use **All open floor checks** or `unresolved.csv` to review each of the 774 distinct open cases once. The original address remains separate from the road used to group unidentified buildings.

Select Checked buildings or open `checked.csv` for the 55 reviewed counts. At [Charagayt](https://www.mlmining.am/en/complex/charagayt), the [handover announcement](https://www.gloopla.com/AM/Yerevan/108523877523750/Ճառագայթ-բնակելի-համալիր---Charagayt-Residential-Complex) and the February 2024 association notice identify the first four houses as the 14-storey A–D group. Check each numbered suffix separately. The remaining three houses have independent counts. At Griboyedov 1/1 the [point](https://www.openstreetmap.org/node/10284330817) and [hotel](https://www.openstreetmap.org/way/558534706) have the same complete address. The point must lie inside the hotel and outside any courtyard. Its `building:levels` gives the building count. The `level` of the apartment is a separate field.

Two independent address records apiece support five floors at [Hovsep Emin 2/1](https://www.estate.am/en/3-rooms-apartment-sale-in-arabkir-yerevan-d121952) and nine at [Mamikonyants 49](https://wse.am/en/kupit/3-komn-arabkir-mamikonyantsa-49-19845). See `STREET_CHECKS` for both links per address. The compiler requires a unique apartment outline, the full number and no existing tagged count or dispute. The tower at 49/1 keeps its separate sixteen-storey tag. These are street references, distinct from municipal surveys.

At [Davit Hovhannes 6](https://www.openstreetmap.org/way/49858049), the [city address record](https://www.arlis.am/en/acts/191211/print/act) connects the current name to Arabkir 19th Street. See the [2023 invitation for 23/8](https://armeps.am/epps/cft/listContractDocuments.do?resourceId=9141888), Arabkir rows 3–5. All three entrances have 13 storeys. The original tag of 14 stays in the audit.

At [Komitas 59/12](https://www.openstreetmap.org/way/1312655673), keep the single ground outline. The [site plan](https://www.capitalbuild.am/en/projects/project/project-1) identifies three buildings. Compare the selectors for [A](https://www.capitalbuild.am/en/projects/project/1/building/building-a), [B](https://www.capitalbuild.am/en/projects/project/1/building/building-b) and [C](https://www.capitalbuild.am/en/projects/project/1/building/building-c). They reach 18, 20 and 18 respectively. Keep the three underground parking levels out of the height. The shared base through floor 2, upper footprints, courtyard and façade details remain approximate. Check each tower from the street, from above and across the transition to the distant model. Above floor 18 a horizontal ray through A or C should pass, while B still blocks it.

At Aram Khachatryan 3, the two low wings have ten floors and the raised section has fourteen. The question mark in the local review indicates the remaining 684 m². Ten floors are provisional there. Keep the full building open until that area is checked. The tower sits inside the road-cleared footprint and the camera meets the same four-storey rise visible in the roof view.

Six more inner rings in Arabkir now cut through the roof and the interior collision surface. In a plot view choose **From above** and then **Courtyard**. Test the centre and every wall at both walking and vehicle radii. No new walk-through or driveway is implied. The build also matches 29 additional home, office and garage entrances across 22 buildings to their original wall nodes. One building lacks a safe entrance match. The ten individual points that still need checking are listed in `open-entrances.csv`.

The local review and CSV files offer Yandex Maps links for orientation. All coordinates come from inside the pinned OpenStreetMap outlines, excluding courtyards. A location link cannot verify a floor count. Use a separate permitted project record, survey or matching tag. The audit and game make no Yandex requests.

### Offline city source and signed ground

The game opens the requested area of the twelve-district survey. Reproduce the survey locally with the existing 16 December Armenia extract at `work/kentron/armenia.osm.pbf` and the original Mapzen Skadi tile at `work/monument/N40E044.hgt.gz`. Both are checked by SHA-256. Do not replace either file with a fresh download.

```sh
uv run tools/kentron.py --city-source
uv run tools/check-city-source.py
uv run tools/city-ground.py
node --conditions=expanded tools/check-city-ground.mjs
uv run tools/city-ground-coverage.py
```

The local source covers the twelve administrative outlines plus an approach margin. It checks complete ways and keeps outer rings separate, with courtyard rings attached. There are 75,461 eligible outer polygons for 75,447 distinct typed IDs. Seven relations have multiple exteriors. Keep the feature type, ID and outer index together. Coordinates here are world metres. The frozen pilot uses its own rounded local frame. Rebuilding the original extraction now leaves differing estimates in `work/kentron/candidate` so that the proposed heights can be compared separately.

The city grid uses signed decimetres at 12 m intervals relative to 1,018 m. It anchors to the playable outline, which includes approaches beyond the municipal borders. A 95 m edge offset gets about 1,330 m to return to the smoothed terrain. A 30 m offset gets about 420 m. Road probes guide a local correction on steep sections. These are game grades. A bridge, tunnel or unusual road still needs its own survey before play.

The default builder passes the signed grid from `readGroundWindow()` to `terrainPages`. The `expanded` condition is used for the independent terrain checks. For a selected square the height field travels inside its existing ground payload, with a two-cell overlap. The interior uses the old survey directly. Outer pages skip the old survey. At the join the wheel slope includes the derivative of the blend. Staging and rollback exchange both windows together. The all-city array belongs to the build tool only.

The coverage test compares one point per exterior to raw Skadi. The difference includes intentional levelling of the existing city, smoothing and the join. It measures ground, not storeys or façade accuracy. The test does not enable travel to those areas. Separate the story sets before activating east-side streets. Keep the building review and real-device checks ahead of any new district.

### Compatibility with the paving work

The pilot starts at `26adbd9`. The comparison paving revision is `14895fd`. Run `git merge-tree --write-tree --name-only HEAD 14895fd` at each milestone. Merging in a disposable checkout also requires rebuilding the atlas and squares before testing because the paved road coordinates change. Keep generated paving routes out of the unmerged branch.

| Milestone | Checked revision | Textual conflicts resolved in the pilot |
| --- | --- | --- |
| Baseline | `005d396` | None |
| Building preparation | `71af32a` | Preserved the street import block used by the new junctions |
| Squares | `ce230be` | Moved the plot lookup import alongside the other plot helpers |
| Map | `385f753` | Kept the touch layout beside the map canvas rule |
| Independent start | `6633294` | Separated generated files in the ignore list and left the frame callback open for wind updates |
| Driving | `8cf8dbe` | None. Combined tests also caught a shop lookup used by both renderers |
| Travel | `510baf2` | None |
| Arabkir pilot | `304bef7` | None. Checked sub-decimetre junctions and roadside signs on the combined map |
| Adonts wings | `4f8d601` | None |
| Municipal corrections | `c272e77` | None. Rebuilt and tested the combined map at `cdc1d4b` |
| Source and route checks | `7a3b370`, `11234c8`, `d2b3777` | None |
| Tile-owned street signs | `a2a3733`, `ae87a7e` | None. Tested the combined map at `3efde92` |
| Review labels and arrival notice | `71e079d`, `8e08cdd` | None |
| City source preparation | `ddbf31b` | None |
| Signed terrain preparation | `a670a1d` | None. Tested with paving in `b64e47c` |

Before any release, finish the building checks and test ten round trips on a physical iPhone. Emulation leaves both device memory pressure and Safari reloads unverified. A later release needs separate approval and monitoring of the iPhone crash share before work advances to another district.

### Pilot measurements, 27 December 2026

These are local checkpoints for comparison. Keep the two-district reference open until the building, peak memory and physical iPhone checks pass. Measurements use `26adbd9` as the original. Five fresh Chromium contexts per start, Sharp graphics, 1280 × 720 desktop and 915 × 412 touch emulation. Parentheses show the minimum and maximum across runs. Use the original results to evaluate the corresponding routes. A blank denotes a place with no original comparison.

| Start | Old ms | Pilot ms | Old peak MiB | Pilot peak MiB | Pilot settled MiB | JS heap MiB |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Desktop · Square | 3029 (2970–3071) | 2061 (2042–2174) | 3547 (3268–3599) | 3045 (2709–3096) | 3045 | 459 |
| Desktop · Adonts | 2905 (2895–2942) | 1614 (1568–1614) | 3450 (3357–3473) | 2714 (2685–2788) | 2698 | 228 |
| Desktop · Yeraz | — | 1559 (1555–1587) | — | 2704 (2687–2775) | 2693 | 227 |
| Desktop · Komitas | — | 1490 (1487–1494) | — | 2692 (2669–2697) | 2687 | 212 |
| Touch · Square | 2648 (2577–2661) | 2043 (2004–2095) | 3322 (3301–3328) | 3004 (2997–3043) | 3004 | 290 |
| Touch · Adonts | 2542 (2486–2566) | 1625 (1618–1664) | 3195 (3153–3202) | 2705 (2699–2706) | 2705 | 187 |
| Touch · Yeraz | — | 1607 (1591–1611) | — | 2676 (2672–2688) | 2674 | 188 |
| Touch · Komitas | — | 1563 (1529–1576) | — | 2658 (2656–2662) | 2658 | 230 |

The initial packaged benchmark used `9c3b2d6`. Komitas was rerun at `304bef7` after correcting the Malkhasyants tower. All trials checked the district building download lists. No detailed Kentron buildings or roofs were requested from the three northern starts, and no Arabkir buildings or roofs were requested from the Square. The map and search tests checked that the active 3D scene stayed the same.

On Node 24.9.0, five fresh processes retained 22.11 MiB at the Square, 11.58 at Adonts, 9.26 at Yeraz and 13.78 at Komitas, including the route graph and late roofs. Imports added 9.88 MiB. The highest retained value on each of five recorded loading replays was between 34.478 and 34.480 MiB. The median was 34.479. Avoiding unnecessary rebuilds of covered views cut the replacement count from 143 to 78 and compressed data from 920,221 to 880,261 bytes on this route.

The combined checkout at `4ebf188` used 73 swaps during one browser replay at 34 m/s. The three legs had 95th percentiles of 16.7, 16.8 and 16.7 ms, with no blocked frame or interval above 50 ms. Peak process-tree RSS reached 3,209 MiB against 3,747 MiB with paving alone. These two runs cannot establish a repeatable saving.

The first separate desktop run at 148 m/s had one 150 ms interval on the return toward Baghramyan. A touch pass had a 50.1 ms maximum. Neither encountered an unprepared road. Compare the paired stress runs separately from the normal drive. Keep the initial long frame on the review list.

Five matched pairs at 148 m/s used fresh testing Chromium sessions and the same route, light and display settings. Run order alternated. The first two memory columns show process-tree RSS at the peak and at the last frame. The next column is the JS heap at the last frame. Frame and memory values show the median and range. Stalls and blocked frames are totals over the five runs.

| Desktop at 148 m/s | Peak RSS MiB | End RSS MiB | End heap MiB | Outbound p95 ms | Return p95 ms | Bridge p95 ms | Worst frame ms | Stalls over 100 ms | Blocked frames |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Original | 3558 (3412–3714) | 3278 (3161–3347) | 745 (727–753) | 16.7 (16.7–16.8) | 16.7 (16.7–16.8) | 16.7 (16.7–16.8) | 16.8 (16.8–33.2) | 0 | 0 |
| Pilot | 3551 (3266–3822) | 2937 (2683–3450) | 570 (555–588) | 16.7 (16.7–16.8) | 16.7 (16.7–16.8) | 16.7 (16.7–16.8) | 33.4 (33.3–50.0) | 0 | 0 |

The median end-of-drive RSS fell by 341 MiB. Four of the five pairs ended lower. The difference between median peaks was only 7 MiB, much smaller than the spread. The highest pilot sample exceeded the highest original sample by 108 MiB. Keep peak memory under review. No paired run reproduced the earlier long frame. The following comparison uses normal driving speed. The physical iPhone trial is still pending.

### Driving with a bounded file cache

The recorded 6.29 km course covers both directions on Baghramyan and Komitas and a run across Davtashen Bridge at 34 m/s. Each row has five fresh browser sessions at the same resolution, route, light and Sharp preset. Original is the public baseline at `26adbd9`. Pilot uses the streaming code from `304bef7`. The first 20 trials alternated the two builds. Updated is the current cache at `9fe67ae`, measured in ten more trials. The garage gained a confirmed floor count with no change to its height or outline. All runs used the local development server. Touch means mobile emulation on the same computer.

Each cell gives the median and range, except the last two columns, which count all five drives. The process-tree memory samples include shared pages and can vary as macOS changes memory pressure. Frame times are the 95th percentile for each direction. The last frame sets the end readings.

| At 34 m/s | Peak RSS MiB | End RSS MiB | End heap MiB | Outbound p95 ms | Return p95 ms | Bridge p95 ms | Worst frame ms | Stalls over 100 ms | Blocked frames |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Desktop · original | 3780 (3136–4485) | 3179 (2158–4142) | 720 (713–740) | 16.7 (16.7–16.7) | 16.7 (16.7–16.8) | 16.7 (16.7–16.8) | 33.3 (33.3–33.4) | 0 | 0 |
| Desktop · pilot | 3612 (2807–3634) | 2798 (997–3599) | 551 (540–552) | 16.7 (16.7–16.8) | 16.7 (16.7–16.8) | 16.7 (16.7–16.8) | 33.4 (33.3–133.3) | 2 | 0 |
| Desktop · updated | 3591 (3140–3741) | 2783 (2514–3304) | 544 (535–567) | 16.7 (16.7–16.7) | 16.7 (16.7–16.7) | 16.7 (16.7–16.8) | 33.4 (33.3–50.0) | 0 | 0 |
| Touch · original | 3792 (3603–3802) | 3621 (1973–3628) | 489 (472–544) | 16.7 (16.7–16.8) | 16.7 (16.7–16.7) | 16.8 (16.7–16.8) | 16.8 (16.8–66.7) | 0 | 0 |
| Touch · pilot | 3611 (3253–3765) | 2511 (1662–3558) | 478 (412–549) | 16.7 (16.7–16.8) | 16.7 (16.7–16.8) | 16.7 (16.7–16.8) | 33.4 (33.4–149.9) | 1 | 0 |
| Touch · updated | 3687 (3630–3806) | 3531 (3296–3568) | 403 (341–559) | 16.7 (16.7–16.8) | 16.7 (16.7–16.8) | 16.8 (16.7–16.8) | 33.4 (33.3–50.0) | 0 | 0 |

Median browser peaks fell about 189 MiB on desktop and 106 MiB on touch versus the original. The highest touch peak was 3,806 MiB, about 4 MiB above the original maximum. Median touch peak rose 75 MiB versus the earlier pilot. Its unusually low end readings did not repeat. Earlier sessions showed large swings in resident memory. The ranges overlap, while the median end heap and estimated scene storage stay below the original. Keep the physical-device and worst-peak checks open.

The earlier pilot had two desktop intervals above 100 ms, 2,114 m outbound and 367 m on the return. A touch trial had one 149.9 ms interval 3,359 m into the return. These occurred at different spots with ready roads. The ten updated runs had no intervals above 50 ms and no blocked frames. The tests cannot identify the cause of the earlier pauses.

| 34 m/s | Map requests | Distinct files | Map MB | Repeat MB | Live objects | Geometry MiB | Texture estimate MiB |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Desktop · original | 2 | 2 | 6.71 | 0.00 | 35,523 | 233 | 1,923 |
| Desktop · pilot | 208 | 172 | 6.25 | 0.93 | 17,046 | 157 | 1,461 |
| Desktop · updated | 204 | 172 | 6.16 | 0.83 | 17,029 | 157 | 1,462 |
| Touch · original | 2 | 2 | 6.71 | 0.00 | 17,948 | 94 | 839 |
| Touch · pilot | 292 | 172 | 8.61 | 3.29 | 16,086 | 87 | 830 |
| Touch · updated | 231 | 172 | 7.26 | 1.94 | 15,895 | 87 | 830 |

The cache holds raw data only, capped at 1.5 MiB on touch and 2 MiB on desktop. A large incoming group could evict a roof or road needed later in the same load. The updated cache evicts obsolete pages first. When every retained page is still needed, it decodes the new file without keeping a second copy for reuse. The visible area, building heights, materials and display resolution stay the same.

Touch repeated transfers fell from 3.29 to 1.94 MB, roughly 41%. Even the highest updated result was below the lowest earlier pilot result. Desktop repeated transfers fell from 0.93 to 0.83 MB at the median, with overlapping ranges. Full-route map traffic still exceeded the original on touch by about 0.55 MB. On desktop it was about 0.55 MB lower. These are browser transfer bytes from the development server, including repeated responses and headers. The separate cold-start comparisons use gzip sizes from the packaged game.

The object counts and geometry and texture estimates cover the scene at the end of the route. The texture estimate uses dimensions and mipmaps. Actual GPU residency depends on the driver. The browser process samples, JS heap and scene estimates overlap and should never be summed.

In five new loading-only replays per device, the median highest retained street data was 34.484 MiB on desktop (34.4838–34.4845) and 33.998 MiB on touch (33.9980–33.9995). These stay inside 40 MiB including the shared road graph. The previous desktop median was 34.479 MiB. The increase is about 5 KiB. Replay with `node --expose-gc --conditions=regional tools/load-course.mjs public/map/city --driving` and add `--phone` for the touch cache.

With the updated cache, the combined checkout and the paving checkout alone again agreed on all 14 boundaries, including 243,360 collision comparisons and 12,249 bus segments. One replay with the updated cache measured 16.7 ms p95 on all three legs and a maximum interval of 50.1 ms. Its 3,745 MiB peak was effectively tied with 3,747 MiB for paving alone. Keep this comparison separate from the repeated trials with the public baseline.

### Repeated travel with the updated cache

The updated local game completed 20 desktop and 40 touch round trips between the Square and Adonts. Each stop requested garbage collection in testing Chromium. These measurements help check retention. They exclude time spent collecting garbage from the driving benchmarks. The first ten trips on each device warm up both destinations. The site count tracks collision registrations from scenery loaded during play.

| Endpoint | Trips | Squares | Sites | Objects | Geometries | Textures | Heap MiB | Geometry MiB |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Desktop · Adonts | 11–20 | 10 | 12 | 15,860 | 517–527 | 356 | 430.3–431.7 | 172.3 |
| Desktop · Square | 11–20 | 9 | 12 | 15,912 | 528–538 | 355 | 432.8–433.6 | 201.6 |
| Touch · Adonts | 11–20 | 10 | 11 | 14,887–14,905 | 478–480 | 364–365 | 309.5–310.2 | 84.2 |
| Touch · Adonts | 21–40 | 10 | 11 | 14,905 | 480–483 | 365 | 308.6–311.7 | 82.8–84.2 |
| Touch · Square | 11–20 | 9 | 11 | 15,002–15,020 | 499–502 | 367–368 | 343.0–344.1 | 109.6–110.5 |
| Touch · Square | 21–40 | 9 | 11 | 15,020 | 502–505 | 368 | 342.2–344.0 | 109.6–110.5 |

All 120 arrivals kept a working WebGL context and stayed under the raw cache limits. The active square count and site count at each end held steady. Desktop scene object and texture totals were flat after warm-up. On touch the final increase of 18 objects comprised two groups, 14 bones, one mesh and one skinned mesh. This is consistent with the game creating a pedestrian model on first sight. The object and texture counts at each endpoint were constant for the final 20 touch round trips. The heap did not show sustained growth across those trips.

Renderer geometry counts still varied. Desktop Adonts went from 517 on trip 11 to 527 on trip 20 despite constant scene geometry bytes. Renderer counts alone cannot distinguish a newly drawn resource from one retained after disposal. The test does not establish that all previously visited landmarks release their GPU resources. Keep this under review and repeat the physical iPhone trial before release.

### Following individual geometries

At `b292f79` a separate development run recorded geometry IDs when Three.js first drew and released them. It also took a set of IDs from the scene at each arrival, without holding references to the objects. The tracked count matched the renderer at all 144 arrivals. No WebGL context was lost. The first ten round trips set a reference for each endpoint.

| Route end | Return trips | Geometries registered at trip 10 → last | Already in scene at trip 10, first drawn later | Net change from other IDs |
| --- | ---: | ---: | ---: | ---: |
| Desktop · Adonts | 32 | 519 → 539 | 19 | +1 |
| Desktop · Square | 32 | 533 → 554 | 16 | +5 |
| Touch · Adonts | 40 | 485 → 493 | 5 | +3 |
| Touch · Square | 40 | 508 → 513 | 3 | +2 |

From trip 10 on, each endpoint had the same 23 renderer geometries outside the scene, with identical IDs and attribute buffer totals of 987,292 bytes on desktop and 103,744 on touch. The largest increase came from drawing objects already present at warm-up. Releases and replacements also changed the totals. This rules out a growing set of detached geometries during the sampled returns. It leaves texture lifetimes, actual driver allocation and other routes open. This diagnostic preceded the Adonts roof and municipal corrections.

### Arabkir building corrections

In five new loading runs per device at `c272e77`, retained street data on the driving course peaked at a median of 34.484 MiB on desktop (34.481–34.485) and 33.999 MiB on touch (33.998–34.034). The paving comparison peaked at 35.335 MiB in one run. The largest individual loading step across the ten pilot runs took 59.93 ms. These are loading times in Node. They do not measure display frames.

Five independent processes per start retained medians of 22.114 MiB at the Square, 11.606 at Adonts, 9.285 at Yeraz and 13.783 at Komitas. Compared with the earlier pilot, the two Yeraz starts added about 0.022 MiB each after adding the stepped building sections and their camera walls. Imports measured another 9.918 MiB, up about 0.04 MiB. The 40 MiB limit includes the shared route graph and excludes imports.

### Packaged starts after the building corrections

At `c272e77` the local Vite preview completed 40 Sharp starts with a fresh browser context each time. The four places drew only the intended district’s detailed building pages. Only the Square loaded central landmarks. No WebGL context was lost. The table reports medians with the full range over five starts. Peak and settled figures are process-tree RSS, which counts some shared memory more than once. Map bytes use the browser’s response sizes.

| Start | To control, ms | Peak MiB | Settled MiB | Heap MiB | Map bytes |
| --- | ---: | ---: | ---: | ---: | ---: |
| Desktop · Square | 2128 (2081–2582) | 3032 (2583–3046) | 3032 (2389–3046) | 468 (446–477) | 984,942 |
| Desktop · Adonts | 1680 (1559–2330) | 2691 (2081–2711) | 2677 (1787–2711) | 231 (229–235) | 508,767 |
| Desktop · Yeraz | 1613 (1540–1917) | 2683 (2222–2714) | 2673 (2154–2714) | 231 (227–232) | 483,986 |
| Desktop · Komitas | 1541 (1473–1664) | 2671 (2297–2697) | 2659 (2060–2691) | 211 (209–214) | 604,854 |
| Touch · Square | 2088 (2029–2213) | 2928 (2886–2972) | 2928 (2886–2972) | 291 (277–316) | 984,942 |
| Touch · Adonts | 1671 (1603–1712) | 2646 (2638–2657) | 2646 (2638–2650) | 186 (183–188) | 508,767 |
| Touch · Yeraz | 1695 (1607–1761) | 2615 (2607–2638) | 2615 (2607–2638) | 187 (186–189) | 483,986 |
| Touch · Komitas | 1577 (1553–1633) | 2609 (2603–2612) | 2609 (2603–2612) | 231 (230–236) | 604,854 |

The original and current games both have measurements at the Square and Adonts. On desktop, median time to control fell from 3.03 to 2.13 seconds at the Square and from 2.91 to 1.68 seconds at Adonts. On touch, those times fell from 2.65 to 2.09 seconds and from 2.54 to 1.67 seconds. Median and highest process-tree peaks at all four of these comparisons were lower than the original. The earlier streaming pilot was faster at the median on all eight starts. The largest relative difference was on touch at Yeraz, up 5.5% from 1,607 to 1,695 ms.

#### Additional Yeraz timing checks

A separate test used each of the six possible orders for three fresh Vite builds. Each revision occupied each position twice. The original five-run results above remain the comparison for the plan.

| Revision | Six starts, median and range in ms | Peak process RSS, median MiB | Settled heap, median MiB |
| --- | ---: | ---: | ---: |
| First pilot `9c3b2d6` | 1,664 (1,605–2,103) | 2,626 | 185.9 |
| Before the building changes `b292f79` | 1,737 (1,587–2,065) | 2,585 | 186.5 |
| Updated game `c272e77` | 1,860 (1,635–2,046) | 2,580 | 184.9 |

All three made 45 map requests, with 74 additional bytes for the updated map. The median of the six within-round time differences was +49.5 ms against the first pilot and +24 ms against the build before the building changes. The updated build took 258 ms longer than its immediate predecessor in one round and 133 ms longer in another. Keep the variation visible when evaluating later builds.

For a second diagnostic, twelve starts alternated the two most recent builds using timing marks only in disposable copies. Only Adonts 6 and 6/1 were built before the game hid its loading screen. Of these, only 6/1 changed. Its construction took 5–8 ms before and 6–7 ms after, with medians of 6 and 6.5 ms. The street network took 15–19 ms in the updated build. The largest variations were in the initial file phase (434–616 ms), the interval between graphics readiness and hiding the loading screen (378–564 ms), and the time before the test recorded that change (158–240 ms). The timing marks measure the game’s own reveal separately from the test observation. They do not measure the first touch.

The updated game hid the loading screen in a median of 1,707 ms against 1,816 ms before the changes in that diagnostic. The direction reversed between the two trials, so the timing difference is inconclusive. The measured construction cost of 6/1 does not explain the longer starts. Keep the slower samples in the record and verify on the physical phone.

### Street signs and navigation memory

Build the squares before a browser trial. Run `node --test tests/streetBoards.test.js tests/cityRecords.test.js` for the placement and disposal checks. A sign is part of its street page. Loading the centre should never be necessary to display a sign on Adonts. The board sits above the local terrain with the post ending inside the lower rim. The two faces and any nearby instances of the same street name share a painted texture. Dropping the last tile releases it.

Compare the full sign list on both supported grid sizes. The pilot kept 1,672 original placements, and the paving comparison kept 1,673. During the Adonts → Square → Adonts test the live scene had 2, 95 and 2 signs, respectively. Both Adonts textures and all 18 Square textures were disposed on departure. Check the text close up from each side.

Each navigation index chooses 16 or 32 bits independently. The linked list sentinel is twice the edge count and can require 32 bits even with fewer than 65,536 vertices. Typed array bytes fell from 1,243,544 to 933,816. The median for five fresh processes fell from 1.272 MiB to 0.977 MiB. An offline capacity trial used 2,781 km of roads clipped to the 12 district outlines, preserving junctions while simplifying intermediate points by 0.22 m. Its graph held 79,805 vertices and 86,704 segments in 4.033 MiB (4.028–4.039). This tests storage only. The trial used placeholder costs and widths and never enters a game package. Keep the graph inside its existing 6 MiB allowance.

### Latest local measurements

At `ae87a7e` the pilot passed all 1,839 tests. The isolated combined build passed all 1,943. All 6,219 linked street and courtyard views passed the streamed terrain and collision check. The later review and CSS changes leave the compiled city data unchanged. For the Adonts welcome message, compare the desktop mission panel and notification rectangles at 768, 1024, 1280, 1440 and 1920 pixels. Check long guidance text too. Touch at 915 × 412 retains the separate phone positioning.

Five fresh Node 24.9.0 processes per start or driving mode. These figures include the road graph and delayed roofs. The limit is 40 MiB. The import cost is separate.

| Retained street data | Median and range, MiB |
| --- | ---: |
| Republic Square | 21.565 (21.539–21.568) |
| Adonts | 11.339 (11.337–11.341) |
| Yeraz | 9.007 (9.007–9.037) |
| Komitas | 13.562 (13.562–14.099) |
| Drive · desktop | 34.088 (34.088–34.089) |
| Drive · touch | 33.617 (33.616–33.617) |
| Imports across starts | 9.921 (9.918–9.921) |

At the busiest point, the median fell from 34.484 to 34.088 MiB on desktop and from 33.999 to 33.617 MiB on touch versus the previous building pass. One loading replay with paving peaked at 34.884 MiB. The longest individual step in these ten pilot replays took 59.22 ms. An earlier run recorded 168 ms and 547 ms while local file access was also stalling. The cause is unresolved. These are Node load timings, separate from gameplay frame times.

### Forty packaged cold starts

Fresh browser contexts, five per place per display, Sharp preset. Each value shows the median and full range. RSS includes the browser, renderer and GPU processes and can count shared pages more than once. The heap column is sampled before requesting collection. Map bytes are browser transfer sizes including request overhead.

| Start | To control, ms | Peak RSS MiB | Settled RSS MiB | JS heap MiB | Map bytes |
| --- | ---: | ---: | ---: | ---: | ---: |
| Desktop · Republic Square | 2421 (2169–2897) | 2394 (2343–3085) | 2256 (2161–3085) | 453 (448–456) | 938,819 |
| Desktop · Adonts | 1788 (1658–1859) | 2294 (2282–2788) | 1907 (1716–2772) | 228 (221–233) | 512,969 |
| Desktop · Yeraz | 1687 (1588–1839) | 2315 (2069–2780) | 2070 (1939–2765) | 225 (223–230) | 486,350 |
| Desktop · Komitas | 1744 (1570–2693) | 2235 (2080–2540) | 1948 (1611–2085) | 208 (207–209) | 616,678 |
| Touch · Republic Square | 2182 (2028–2440) | 2890 (2699–2909) | 2890 (2297–2909) | 486 (278–493) | 938,819 |
| Touch · Adonts | 1691 (1598–2048) | 2584 (2237–2592) | 2582 (2211–2592) | 183 (180–186) | 512,969 |
| Touch · Yeraz | 1604 (1591–1787) | 2557 (2514–2560) | 2557 (2514–2560) | 185 (184–188) | 486,350 |
| Touch · Komitas | 1621 (1556–1643) | 2547 (2524–2566) | 2547 (2524–2566) | 236 (230–247) | 616,678 |

All 40 starts fetched only their own district's detailed building pages. Only the Square needed the centre file. No WebGL context was lost. Relative to the original, median desktop control time fell from 3.03 to 2.42 seconds at the Square and 2.91 to 1.79 seconds at Adonts. Touch control times fell from 2.65 to 2.18 seconds and 2.54 to 1.69 seconds. All four maximum RSS readings stayed below the original maxima. The other two starts have no identical pre-pilot baseline.

#### Alternating old and new sign builds

Five fresh pairs per test alternated which build ran first. This diagnostic isolates the street sign change by comparing the same buildings and graph at `d2b3777` and `ae87a7e`. Collection was requested **after** the usual control and settled measurements. Each measurement is a median with its range. The last column shows the median difference within pairs.

| Place and build | Control ms | Peak RSS MiB | Heap before GC MiB | Heap after GC MiB | Paired time ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| Desktop · Square before | 2447 (2041–2906) | 2794 (2493–3097) | 458.9 (457.9–476.6) | 360.0 (359.9–360.5) | — |
| Desktop · Square after | 2399 (2065–2543) | 2605 (2515–3112) | 438.9 (434.5–456.4) | 353.4 (352.3–353.5) | -195 |
| Desktop · Komitas before | 1630 (1458–1975) | 2584 (2258–2761) | 208.7 (207.1–210.7) | 191.2 (191.1–191.2) | — |
| Desktop · Komitas after | 1620 (1488–1767) | 2645 (2537–2759) | 209.3 (205.4–212.2) | 191.5 (191.3–192.0) | -10 |
| Touch · Square before | 2293 (2005–2410) | 2985 (2583–3102) | 307.7 (277.4–323.7) | 275.3 (273.2–275.6) | — |
| Touch · Square after | 2241 (2056–2598) | 2915 (2651–2980) | 482.2 (282.2–492.3) | 267.5 (267.4–268.5) | -52 |

The peak spread is too large to claim a browser-wide saving. The after-build showed a higher median peak at Komitas (+61 MiB) and a slightly higher maximum at the desktop Square (+15 MiB). Median control times were slightly lower at all three starts. This test did not reproduce a consistent slowdown from the sign change.

At the touch Square the pre-collection heap increased substantially, yet after collection it fell from 275.3 to 267.5 MiB. The desktop Square also fell from 360.0 to 353.4 MiB. Komitas increased by 0.3 MiB with its local signs available. The map transfer fell by 46,123 bytes at the Square and rose by 11,687 at Komitas. Do not count temporary allocations as retained data or dismiss them when evaluating memory pressure on a phone.

### Drawing and fast driving

Five runs of the project’s drawing test at the Square, Sharp at 1280 × 720. Lower values cost less. Each cell is a median with its range.

| Build | Frame cost ms | Draw calls | Triangles |
| --- | ---: | ---: | ---: |
| Original · moving | 12.2 (11.0–13.1) | 893 (893–895) | 2583787 (2580180–2598703) |
| Original · still | 11.0 (10.2–12.5) | 738 (738–738) | 1480225 (1480225–1480225) |
| Pilot · moving | 10.7 (10.7–11.6) | 894 (893–894) | 2588117 (2582300–2591641) |
| Pilot · still | 9.8 (9.7–10.9) | 738 (737–739) | 1523228 (1503388–1523230) |

One 148 m/s replay per configuration gave the following results. These single passes supplement the earlier repeated drives.

| Build | Outbound p95 ms | Return p95 ms | Bridge p95 ms | Worst ms | Over 100 ms | Blocked frames | Peak RSS MiB |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Desktop | 16.7 | 16.7 | 16.7 | 33.4 | 0 | 0 | 2915 |
| Touch | 16.7 | 16.7 | 16.8 | 33.3 | 0 | 0 | 3503 |
| Desktop with paving | 16.8 | 16.8 | 16.7 | 149.9 | 1 | 0 | 3363 |

### Repeated map travel

The first ten round trips warmed both endpoints. These are the ranges for trips 11–20 with natural garbage collection. Renderer memory counts and estimated buffer sizes describe different parts of memory. Neither measures physical GPU allocation.

| Endpoint | Active squares | Sites | Scene objects | Geometries | Textures | Heap MiB | Geometry MiB | Texture estimate MiB |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Desktop · Adonts | 10 | 12 | 12049–12050 | 522–528 | 343 | 491.7–999.5 | 171.7 | 1315.1 |
| Desktop · Square | 9 | 12 | 12205–12206 | 532–539 | 350 | 439.3–925.7 | 201.1 | 1387.6 |
| Touch · Adonts | 10 | 11 | 11074–11092 | 481–482 | 350–351 | 390.3–732.6 | 83.7 | 809.3 |
| Touch · Square | 9 | 11 | 11293–11311 | 502–504 | 361–362 | 346.6–706.3 | 109.1–110.1 | 818.8 |

All 80 arrivals kept a WebGL context and stayed within the file-cache limit. The active tile sets kept the same size and the number of collision registrations was stable at each endpoint. The desktop object count varied by one. On touch, one increase of 18 objects and one texture was followed by stable totals. That pattern resembles an earlier character load, though this run did not trace the individual objects.

RSS samples call for caution. From trips 11–15 to 16–20, median endpoint RSS increased by 78 MiB at Adonts and 45 MiB at the Square on desktop. On touch the increases were 154 MiB and 119 MiB. Texture storage is an estimate based on scene images, including full mip chains where applicable. Driver allocation and the timing of garbage collection can both vary.

#### Extended touch retention check

The second touch session requested garbage collection after each arrival for 36 round trips. The first ten warmed the endpoints. RSS is the latest process-tree reading at each stop. The tests used local Chromium on the development Mac.

| Place | Trips | Scene objects | Geometries | Textures | Heap MiB | RSS MiB | GPU process MiB |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Adonts | 11–20 | 11072–11091 | 481–485 | 350–351 | 302.0 (301.6–303.4) | 1123 (946–1271) | 344 (321–357) |
| Adonts | 21–28 | 11092 | 485–487 | 351 | 301.9 (300.7–315.9) | 984 (788–1031) | 326 (283–334) |
| Adonts | 29–36 | 11092 | 487–488 | 351 | 302.2 (301.8–302.4) | 1072 (1023–1110) | 302 (292–305) |
| Square | 11–20 | 11291–11310 | 503–507 | 361–362 | 336.2 (335.1–336.4) | 1206 (1023–1333) | 346 (314–364) |
| Square | 21–28 | 11311 | 508–509 | 362 | 335.0 (334.6–335.5) | 1072 (865–1141) | 336 (298–346) |
| Square | 29–36 | 11311 | 508–510 | 362 | 336.2 (334.5–337.0) | 1138 (1037–1171) | 307 (298–310) |

By trip 21 each end held exactly the same number of scene objects and textures for 16 more round trips. The change from trip 11 to 36 comprised 14 bones, a skinned mesh, three meshes and two groups at each end. Every visit to each endpoint used the same set of squares. The cache stayed within its cap, and all 72 arrivals retained their WebGL context. Median heap after collection varied by 0.3 MiB across the three intervals at Adonts and 1.2 MiB at the Square.

The start of this session overlapped a low-priority test rerun, stopped at 18:39:19 local time. System load and memory pressure varied. The table is useful for live counts and heap after collection. Do not treat these RSS values as proof of a saving. Renderer geometry counts still fluctuated. The earlier geometry trace above covers a different build. Keep peak memory and the physical phone check open.

#### Return to Baghramyan

One frame took 149.9 ms on the integrated stress drive, roughly 106 m before the end of the 3,414 m return leg, at game coordinates (−6393.5, 2291.4). The closest recorded region swaps bracketed the frame by 18 and 27 frames. The road remained ready. An earlier normal-speed touch trial also recorded a long frame within 55 m of the finish.

On the final layout, five repetitions of the last 958 m at 148 m/s were run in each checkout. In the combined version the median p95 was 16.8 ms and the median worst frame was 50.0 ms. With only the paving work the medians were also 16.8 and 50.0 ms. Both peaked at 66.6 ms. No sample exceeded 100 ms and no road was unavailable. This short replay did not reproduce the long frame. Keep it flagged until longer tests can establish a cause.

After the desktop message adjustment at `8e08cdd`, the comparison checkout at `4418219` added the CSS and local review changes. The rebuilt package matched all 731 previous map files byte for byte. The site and offline file completed the apartment and travel checks again on desktop and touch.
