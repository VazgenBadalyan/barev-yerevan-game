# Barev, Yerevan!

**Բարև, Երևան։** A Yerevan you can walk through in your browser.

Start at Republic Square, climb the Cascade and turn around for Ararat, or go and find your old street.

### Play at [yerevanbarev.com](https://yerevanbarev.com/)

Free, with nothing to install. You can also [run it on your computer](#run-it-on-your-computer) in two commands.

![A player in a red Yerevan jacket at the top of the Cascade, looking across the city to Mount Ararat](docs/ararat.jpg)

## Things to do

| | |
| --- | --- |
| ![Water fight in front of the fountains on Republic Square](docs/vardavar.jpg) | ![A three-tier wedding cake sliding off a car roof on Paronyan Street](docs/cake.jpg) |
| **Get soaked at Vardavar.** Three water fights, starting at the fountains. | **Deliver a wedding cake** on the roof of a car. Brake before the turns. |
| ![Wedding guests dancing in a line](docs/kochari.jpg) | ![A stone house at number 130 in Kond](docs/kond.jpg) |
| **Dance kochari** at the reception, then raise a glass. | **Wander the lanes of Kond** and the courtyards of Kentron. |

You can also take any parked car, play nardi, order coffee and gata, drink from a pulpulak, or turn on Yerevan FM. Hidden around Kentron are the **2026 highlights**, short true stories placed where they happened.

## Controls

| Key | What it does |
| --- | --- |
| **W A S D** | Walk or drive |
| Drag the mouse | Look around |
| **Shift** / **Space** | Run / jump |
| **E** | Talk, order, get in or out of a car |
| **M** | Map. Search for an address in Armenian or English and go there |
| **J** | Missions |
| **B** / **G** | Start driving / go back to Republic Square |
| **P** | Hide the controls for a photo |
| **Esc** | Pause and see all the controls |

## Help build the city

**You know a street.** That is enough. Look at your building in the game and [tell us what is wrong or missing](../../issues/new?template=building.md): a balcony, a shop sign, the colour of the stone. Armenian and English are both welcome. [These buildings](community/streets.json) need a street view the most.

**You write code.** [CONTRIBUTING.md](CONTRIBUTING.md) walks you through a first change to one building on Aram Street. If you change how the city is drawn, check it against the [speed limits](CONTRIBUTING.md#keep-the-city-fast).

**Something broke.** [Report it](../../issues/new?template=bug.md) with your browser and where you were standing.

## Run it on your computer

You need [Node.js](https://nodejs.org/) 24 and a browser with WebGL 2.

```sh
npm ci
npm run dev
```

Open the address it prints. You do not need an account or an API key.

| Command | What it does |
| --- | --- |
| `npm test` | Checks driving, routes, missions and the map |
| `npm run building -- Aram` | Finds buildings on a street and prints links to them in the game |
| `npm run cards` | Checks the 2026 highlights |
| `npm run release` | Builds the website in `release/site` and an offline copy, `Play Yerevan.html` |

The game is plain JavaScript with [Three.js](https://threejs.org/) and [Vite](https://vite.dev/). The city is in `src/`, models and music are in `public/`, a standalone homepage is in `web/`, and the optional server for players' messages is in `server/`.

For static hosting, upload only the contents of `release/site/`. Set `YEREVAN_URL` to your own public HTTPS address with a trailing slash before building to enable link previews. For an optional moderated message server, see [WISHES.md](WISHES.md).

The standalone build uses fictional faces for Armen at Lavash and Pavel on Northern Avenue. Their conversations and missions work without the production portraits. The live homepage, visitor messages and moderation credentials are maintained separately.

## How real is it?

Streets, building outlines and addresses come from [OpenStreetMap](https://www.openstreetmap.org/copyright). Many façades are modelled from street views and photographs. Others are estimates, including heights, back walls and courtyards we have not seen. Shops change, and a yard you can enter in the game may be private in real life.

The characters and their stories are fictional, apart from the 2026 highlights, which link to their sources. The project is not connected to the businesses, hotels or institutions it shows.

## Languages

The game speaks English, and a quiet row in the pause screen offers other languages. Each one is a single file in `public/words/`, keyed by the English line, and loads only for people who use it. `npm run dev` offers every language. It also has a page where a native speaker can read and correct each line: `/drafts/armenian` and `/drafts/russian`. A released game offers a language only after it says `"ready": true`.

Lines without a translation stay in English, so a new language can start small. Building notes, business names and highlights stay in English for now.

## Counting visits

The game counts nothing by default. The official site can count visits, how people arrive, time on screen, missions, highlights, messages, shares and errors with PostHog:

```
YEREVAN_POSTHOG=phc_your_public_key YEREVAN_POSTHOG_REGION=eu npm run release
```

The two settings can also live in a file named `.env.local`, which git ignores.

It uses the few kilobytes in `src/counting.js` instead of PostHog's own script, and stays quiet until the city is open. The pages around the game use the same file, see `web/visits.js`: which parts of the front page people reach, how long they stay and what they press. It never sends what people write, sets no cookies and records no screens. Each browser gets a random number, so a return can be told from a first visit. It skips browsers that ask not to be tracked. The message server can also count how many messages and comments it saves, because many browsers block visit counts, see `server/savedCount.js`. That says only that something was saved, and nothing about who wrote it.

## Licence

The code is under the [MIT licence](LICENSE). The map, music, photographs, models and artwork have their own terms. Read [ASSETS.md](ASSETS.md) before you reuse them, and see [CREDITS.md](CREDITS.md) for everyone whose work is in the game.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Some shop names: Overture Maps Foundation, [overturemaps.org](https://overturemaps.org). The view of Ararat uses [a photograph by Serouj Ourishian](https://commons.wikimedia.org/wiki/File:Mount_Ararat_and_the_Yerevan_skyline_in_spring_from_the_Cascade.jpg), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), resized, recoloured and blended into the scene.
