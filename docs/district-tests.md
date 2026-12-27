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
