# Build one piece of Yerevan

## Tell us what you remember

Run `npm run building -- Aram` or browse [the list of places needing a street view](community/streets.json). Pick one building. Open a building correction issue with the address, building ID, direction you faced, date and a link to a public reference or a photograph you can share. Describe one visible difference and what is hidden behind trees or other buildings. A memory is useful too. Label it as a memory. Write in Armenian or English.

Keep personal information, private interiors and identifiable bystanders out of submissions. Link to street panoramas for reference. Do not copy map tiles, screenshots or third-party photographs into textures. Describe the stone, door, window count or balcony from the reference and build original geometry.

## A first change at Aram 54

1. Install Node.js 24. Run `npm ci` and `npm run dev`. In a second terminal run `npm run building -- 82550810`. Open the printed game link to face the courtyard wing directly. The command also gives you a map link and numbered wall lengths. Replace the port if Vite chose a different one.
2. Look for the ID in `src/fourStreets.js`. It selects the walls drawn by `rearStudy` in `src/bankWalls.js`. This is the western wing inside the block. The old bank itself is 82550759 and the clinic is 82550763. Keep changes to this specific wing local, for example by branching on a wall index inside `rearStudy`. Helpers in `src/amiryanStone.js` draw stone courses, casements, grilles and arches in metres.
3. To check the approach from the street, open `/?start=aram-54`. Walk past the kiosk and turn left in the yard to review the back wing. Then pass under the blue sign and drive back. Press Shift+P for a clean view and P to return. Capture the same camera before and after. Mark guesses explicitly.
4. New solid objects need matching collision shapes. Compare `src/aramCourtDetails.js` with `src/aramCourts.js`. The clinic opening is in `src/footwayPlan.js`. Keep both travel paths clear. Use shared materials and the existing wall batches.
5. Run `npm run check:aram` and `npm test`. Add a test for any new route or collision. Try the first walk and drive at Republic Square using Auto graphics. Note the browser and any stalls.
6. Open a pull request with the building ID, source, before and after views and test results. Leave the research list unchanged until a maintainer verifies the match. Send original code under MIT. Describe separately the origin and license of all non-code files.

## Add a 2026 highlight

Each highlight is a short true story about something that happened in Yerevan in 2026, tied to one exact place in Kentron.

1. Copy any file in `public/cards/` and give it a short new name such as `robot-dance.json`. That name becomes the link. Fill in `title`, `place`, `when` (it ends with 2026), `text` (two or three plain sentences in your own words) and at least one link in `sources`. The first one opens from the Explore more button. `more` gives that button other words, such as “See the winner”. Add `language` if that page is not in English. Say so in the text when accounts differ.
2. Run `npm run dev`, walk to the spot and face what the story is about. In the browser console, `test.state()` gives `position` (x, height, z) and `yaw` in radians. Set `at` to `[x, z, turn in degrees, tilt in degrees]`. A turn of 0 faces north and 90 faces east. Keep off the road and at least 11 m from other highlights.
3. A picture is optional. It must show the thing itself, never a different event or just the place. Without one the card shows only the words. There are two kinds:
   - A free photo from Wikimedia Commons (public domain, CC0, CC BY or CC BY-SA). Save it about 1,200 pixels wide as `public/photos/robot-dance.jpg` and add `photo` with `about` (what it shows, without an older year), `by`, `license`, `link` (its Commons page) and `size` in pixels.
   - The publisher’s own picture, shown from their site. Add `press` with `src` (the picture’s address), `about`, `by`, `link` (the page it is on) and `size`. Do not copy the file. If the site refuses to show it elsewhere, leave it out. Pick one under 1 MB.

   With either, `video` can add a play button: `id` (the YouTube id), `by` (the channel) and, if you like, `play` (the button’s words). Use the channel of whoever filmed it.
4. Run `npm run cards`. It checks every highlight and rebuilds the list of pins in `src/cardPins.json`. Only that list loads with the game. A story and its photo download when someone opens it.
5. Reload the game and run `await test.wishes.covers(['your-highlight'])` in the console. It takes the picture that shows up when the link is shared and saves it in `web/cards/`. Check that nothing blocks the view.
6. Run `npm test` and open a pull request with the new files, the pin list and the picture.

The messages from other players are described in [WISHES.md](WISHES.md).

## Keep the city fast

The city has to stay smooth on phones and ordinary laptops. Check the speed when you change light, shadows, water, materials, crowds or traffic, or add something large.

1. On `main`, run `npm run dev` and open `/?start=square`. Choose Graphics · Sharp in the pause screen, so both versions draw the same number of pixels. Go back to the game and wait until the city has finished loading.
2. Run `(await import('/tools/speed.js')).default()` in the browser console. It draws the square while moving and while standing still. Run it twice and close other heavy tabs, because a busy computer gives wrong times.
3. Do the same on your branch, on the same computer, with the same window size and from the same spot.
4. Turn on the phone view in the browser's developer tools, reload and repeat both. The game picks its phone settings while loading.

5. If you changed something that one sees when the city opens, open `/` as well and look at the console. It says which surfaces of the first picture were not asked for early. Add those to `src/firstSurfaces.js`, or the city opens later on slow computers and phones.

| Moving and standing still, on a computer and in the phone view | Limit |
| --- | --- |
| `ms`, the time to draw one picture | At most 10% more than `main` |
| `draw calls` and `triangles` | At most 10% more than `main` |

- Do not win the time back by lowering the default sharpness.
- Load new pictures, models and sounds when the player comes near, not while the city opens.
- After a change to light or materials, also look at the Yeraz buildings (`/?start=adonts`), at people up close, and for shader errors in the console. The tests do not see these.

If something is worth more than the limit, open the pull request anyway, with the numbers and the reason.

## Keep cars out of walls

A wall you see and the barrier that stops a car are two separate things in the code. If they differ, a car sinks into the stone. Give a new wall, step, bench or column its own `solid(...)` with the same numbers as its `box(...)`.

`src/carWalls.json` closes the places where that is missing. It stops only cars, so people walk as before. Renew it when you add, move or remove something solid, or cars will stop at a thing that is no longer there. The first lines of `tools/car-walls.js` say how. It takes about half an hour. `more()` there keeps the present list and only adds what is still open.

## Other contributions

- Missions live in `src/missionBook.js` and `src/invitations.js`. Include the entry point, finish, replay and exit back to the city.
- The public homepage lives in `web/`. Check a phone layout and keyboard controls.
- For a performance report include the browser, graphics setting, precise starting point, steps and whether a repeat visit behaves differently. Avoid committing build products, private files or credentials.
