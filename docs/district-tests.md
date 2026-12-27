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

Run `python3 tools/browser-memory.py PID > output/browser.jsonl` in another terminal using the daemon PID printed on open. This samples just the test browser tree until the session closes. The aggregate includes shared pages in more than one process. Compare runs on the same machine with the same number of tabs.

Every cold start has a new context, a fixed viewport and Sharp graphics. Compare desktop and touch configurations separately. The development server sends uncompressed modules. Measure transfer size on the packaged site as well. The heap shown by Chromium is approximate. Check the process and GPU counters alongside it.

The directed drive follows the same road centreline at 34 m/s on every checkout. A temporary browser-only pose hook steers the car for repeatable scenery loads. Use manual driving and collision tests for vehicle physics. The results retain frame intervals, stalls over 100 ms, resource timing and scene counts. Check both ends of each jump and the game screenshots before accepting the results. Touch emulation leaves the physical iPhone test outstanding.

## Building data

The raw input is `tools/map-source/kentron.json`. It retains the original outlines, street names and address tags. Use the pinned local Armenia PBF for any extraction. The script checks the checksum and cache date and never downloads a replacement. After editing a survey, run `npm run map`. Commit the resulting `public/map/kentron.json` together with its inputs. The game reads this file without loading the build-time survey modules. A façade layout lists its attribute names once, including any undefined fields. Each matching building stores only values. Details follow the order of the drawn blocks, then the additional heritage buildings. Original first corners remain the keys for links, roofs and addresses.

Run `node --test tests/preparedMap.test.js` to check for missing survey targets and stale outputs. For a change to the data format, run `node tools/compare-map.mjs /path/to/original/checkout` before accepting it. This compares each finished building, the grids in their actual order (including shared records), paths and the late roof pass. Roof tests compare values recursively because the shipped map and the source surveys are parsed separately.

The first comparison against 26adbd9 on Node 24.9.0 matched all 29,312 buildings and all six spatial indexes at both stages. Five fresh processes gave these median heap increases in MiB.

| Build | Imports | Network | With roofs | Imports and roofed network |
| --- | ---: | ---: | ---: | ---: |
| 26adbd9 | 18.635 | 121.288 | 125.074 | 143.708 |
| Prepared buildings | 13.608 | 117.473 | 123.994 | 137.602 |

The compressed entry script plus map changed from 5,224,870 to 5,210,197 bytes. Neither result meets the goal for isolated starts yet. Both still load the entire city.

## Download squares

Use `node tools/split-city.mjs work/city 576` or choose 288 for comparison. The runtime default lives in `src/citySquares.js`. Coordinates use the game's world origin and floor division. A square has a local file and pointers to shared files. Each oversize feature has one owner at the centre of its bounds. Other squares reference the owner's shared file directly. Its records list the squares they touch. A crossing therefore does not pull in the adjacent square's local buildings. Roof files use the same owners. Original row order and source rings survive assembly.

The checked-in car collision file stays the survey source. For a local rescan pass `{ i, j }` to the default export of `tools/car-walls.js` in the development browser. Only boxes and posts centred in that square are replaced. The scan uses an extra 80 m around the edges. Inspect the merged file before replacing the original, then rebuild the squares.

Run `node --test tests/citySquares.test.js tests/cityRecords.test.js` for a round trip through both formats and a check of shared geometry, parcel links and collision order. Numeric labels, sign placements, shopping bays and walking endpoints are derived from the full city when building. Detailed building lookups and the guide follow the active region. The full-map path remains available for comparison.

## Atlas and routes

`uv run --offline tools/district-map.py` reads the pinned Armenia extract. The overview contains the twelve administrative areas and main roads. The teal playable area follows the actual game outline, including approaches that cross administrative boundaries. `npm run atlas` rebuilds the direction and bridge data and the English and Armenian search files. Search only reads the current initial. No building data is needed to find the correct door. The standalone edition embeds the files and defers decoding.

Run `node tools/road-memory.mjs` with Node 24. Five fresh runs on the two-district graph measured 1.306 MiB median, including 1.186 MiB in typed arrays for 22,993 vertices and 24,910 edges. This excludes temporary decode buffers, which also count towards peak browser memory. Reserve at most **6 MiB of the 40 MiB street-data budget** for the permanent network as it grows. The current road length estimate for twelve districts is about 4.2 times today's. Remeasure and optimize at each addition. No unused allowance is added to the total.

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

Run `node --expose-gc --conditions=regional tools/load-course.mjs public/map/city --driving`. The driving version extends the forward edge at 34 m/s and includes a 2 MiB cache of raw bytes. The touch allocation is 1.5 MiB. The measured peak across five drives was 34.96 MiB (range 34.961 to 34.965). This is retained data after collection. The pending window is temporary and counts in the browser peak.

For a combined test, create two disposable checkouts, one at the paving revision and one with the merge. Regenerate the routing atlas and squares in the combined checkout, since the paving work moves road vertices. Run `node --conditions=regional tools/check-crossings.mjs /combined /paving`. The first trial compared 14 crossings in both directions of travel, including the bridge approach. It made 243,360 collision comparisons and checked 12,249 scheduled bus segments across the sampled regions. Probes repeat where areas overlap. The stock bus, pavement, crossing and traffic tests must pass as well.

### Travel and recovery

Run `node tools/test-district-travel.mjs http://127.0.0.1:57462/ output/travel` with the development server and an open testing CLI session. The test interrupts the first district request, selects Return, repeats the failure, retries, switches destinations while the files are delayed, and reloads with a saved northern position. It then visits Mount Aragats and comes back via the normal return code. The phone configuration is emulated. Test the physical device separately before release. The saved record carries the player's position and persistent state across a page reload. In-flight geometry and addresses never enter it.

### District boundary checks

The 576 m square still owns the roads. Buildings use a separate file per district in the owning square, with the same suffix for late roofs. The district suffix is a packing hint based on the first corner. Coverage uses the original unrounded outline. These two operations answer different questions at a border. A long road must never force a download of distant buildings that happen to share its square.

On a new load the selector keeps any referenced building page whose bounding box is within 695 m of the current point or a predicted point. This covers the 484 m drawing range and a full tile diagonal. On a drive the game can reuse an unchanged set of road squares while all current and predicted views have at least 620 m of building coverage. That leaves 34 m beyond the outer tile corners. Missing local pages fail the load and preserve the previous road. Both the safety check and tile construction account for omitted pages. Run `node --test tests/districtIsolation.test.js tests/citySquares.test.js` after changing bounds, overlap or the draw distance.

With the testing session described above, run `node tools/run-city-bench.mjs http://127.0.0.1:57462/ output/pilot pilot 5` on both the development server and the Vite preview of a fresh build. The pilot checks each of the four arrivals for the wrong district, missing local data and legacy downloads. Use `node tools/test-city-map.mjs http://127.0.0.1:57462/ output/atlas` on the development server to compare active squares and scene counts across opening, panning and searching the map.

Use `drive` for the measured road speed, `quick` for an accelerated 148 m/s stress run, and `repeat` for 10 warm-up round trips followed by 10 recorded round trips. A separate `retained` run asks the testing browser to collect garbage at each end of the journey. Keep its results separate from frame timing. A warm-up or a single drive is useful for fault finding. Use five comparable runs before accepting a performance reference.

Run `npm run release` locally with production integrations unset. Serve `release/site` on loopback and the standalone HTML from a second local directory. Run `node tools/test-city-package.mjs http://127.0.0.1:57468/play.html http://127.0.0.1:57477/offline.html output/package` with the second name pointing at `Play Yerevan.html`. This checks the map, the apartment, the Square and the return to Adonts. The standalone HTML trial switches off the network after boot. Its initial download still carries all the assets.

### Arabkir review

Run `uv run tools/arabkir.py --output work/kentron/arabkir-report` with the pinned Armenia extract at `work/kentron/armenia.osm.pbf`. The optional `--port` is for links to the local packaged game. Add the four screenshots from the desktop pilot to the report directory as `square.png`, `adonts.png`, `yeraz.png` and `komitas.png`. Open `review.html` to search the source and game outlines by road, address or ID. A grouping by nearest road is only for navigation. The CSV keeps it distinct from an address. The review page offers visits only for plots with a court or pavement viewpoint. After building the squares, add `--check-views` to test those views against the actual streamed data. The test groups identical loading plans, finds the exact plot key in the local network and checks ground coverage and collision clearance.

Start a checked change with the source ID, street, house number including any suffix and the permitted reference. Preserve mixed floors by wing and keep partial evidence in the queue. For a new checked project, update the matching record in `tools/arabkir.py`, run the script with `--prepare`, then `npm run map`, the audit and `npm test`. Inspect the changes to the prepared map and the source estimates. The pinned extract, local observations and imagery stay out of the game package. The separate compiled data for attribution stays available.

The current audit counts 6,401 source IDs. It explains 46 split outlines, three suppressed overlaps, two hand-built roadside models and the small Gyulbenkyan shop that fell below 18 m² on rounding. The checked changes include the separate roof heights at Gevorg Vardanyan 6 and [the developer’s floor count for Malkhasyants 4](https://cbs-construction.am/նախագծեր/մալխասյանց-4/). The [garage plan at Malkhasyants 6/1](https://cbs-construction.am/նախագծեր/ավտոկայանատեղի/) confirms five levels above ground. It extends beyond the mapped ramp section. Check the full extent and the neighbouring tower separately. Of 1,825 large footprints, 779 still need checked floor counts. Visual estimates cannot count toward completion.

The local review and CSV files offer Yandex Maps links for orientation. All coordinates come from inside the pinned OpenStreetMap outlines, excluding courtyards. A location link cannot verify a floor count. Use a separate permitted project record, survey or matching tag. The audit and game make no Yandex requests.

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

Before any release, finish the building checks and test ten round trips on a physical iPhone. Emulation leaves both device memory pressure and Safari reloads unverified. A later release needs separate approval and monitoring of the iPhone crash share before work advances to another district.

### Pilot measurements, 27 December 2026

These are local checkpoints for comparison. Keep the two-district reference open until the accuracy, full-speed route, memory and iPhone checks pass. Measurements use `26adbd9` as the original. Five fresh Chromium contexts per start, Sharp graphics, 1280 × 720 desktop and 915 × 412 touch emulation. Parentheses show the minimum and maximum across runs. Use the original results to evaluate the corresponding routes. A blank denotes a place with no original comparison.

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

The median end-of-drive RSS fell by 341 MiB. Four of the five pairs ended lower. The difference between median peaks was only 7 MiB, much smaller than the spread. The highest pilot sample exceeded the highest original sample by 108 MiB. Keep peak memory under review. No paired run reproduced the earlier long frame. These stress runs cannot replace five normal-speed passes or the physical iPhone trial.
