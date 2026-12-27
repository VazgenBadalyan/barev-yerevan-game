# What you can reuse

The [MIT licence](LICENSE) covers the program code only. Everything else in the game has its own terms, listed here. Keep the credits and licence notes when you share any of it. [CREDITS.md](CREDITS.md) names each author and links each source.

| What | Where | Terms |
| --- | --- | --- |
| Map of Yerevan | `public/map/kentron.json`, plus outlines, shop names, paths and terrain data derived from it in `src/` and `tests/` | © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). If you publish a changed database, share it under the same licence. |
| Some building outlines | 20 estimates in Noragyugh | Microsoft, [CDLA Permissive 2.0](CDLA-Permissive-2.0.txt) |
| Map of Mount Aragats | `public/map/aragats.json` | © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Heights: Mapzen/SRTM, see the credits |
| Terrain and roof surveys | Used to shape the hills and roofs | See the aerial surveys and elevation sources in the credits |
| Music | `public/music/` | Mostly [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), including four dance recordings by T. Madoyan and Avetisyan Ani. The kanun and Kochari recordings are [CC0](https://creativecommons.org/publicdomain/zero/1.0/). The 1912 recording is in the public domain. The credits list each track. |
| Live radio | Not in this repository, see `src/liveStations.js` | Streamed from each station’s own server. The programmes belong to the stations and are not covered by any licence here. |
| Voices | `public/voice/` | Synthesized speech with fictional lines, made for the game |
| People, cars, animals and trees | `public/models/` | [CC0](https://creativecommons.org/publicdomain/zero/1.0/), from [Mint](https://mint.gg/free-3d-models) and [Tevy](https://tevy.dev/models) |
| Cars seen around Yerevan and the blue bus | `public/models/local-car-*.glb`, except the green bus | Drawn in code for the game by `tools/cars` and `tools/blue-bus.mjs` |
| Green city bus | `public/models/local-car-green-bus*.glb` | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), by KarpWorkz, changed for the game; see the credits |
| Walking and running | `src/runClips.json` | [CC0](https://creativecommons.org/publicdomain/zero/1.0/), from Quaternius’ [Universal Animation Library](https://quaternius.itch.io/universal-animation-library) |
| Sky, paving and grass | `public/textures/` | [CC0](https://creativecommons.org/publicdomain/zero/1.0/), from [Poly Haven](https://polyhaven.com/) |
| Ararat on the horizon | `public/textures/ararat.jpg` and the pictures that show it | © 2016 Serouj Ourishian, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), changed for the game |
| Photographs on the 2026 highlights | `public/photos/` | Each has its own free licence. The photographer, licence and original page are in the matching file in `public/cards/`. |
| Press photographs on the 2026 highlights | Not in this repository | The game shows them from the publisher’s own website with a credit and a link. They belong to the publishers and are not covered by any licence here. |
| Fonts | Installed with npm | SIL Open Font License |
| Texture decoder | `public/basis/` | [Apache 2.0](public/basis/LICENSE) |
| Original artwork, screenshots, highlight texts and the fictional starter message | The rest of `public/`, plus `docs/`, `web/` and `community/` | Made for this project and not covered by the MIT licence. You can use them to run, change and share the game. Ask first if you want to use them in something else. |

Some wall, shop window and portrait textures were made with an image generator. The people in them do not exist.

Business names and logos belong to their owners.

## Close-up characters

The packed face and neck in `src/portraitRings.json` adapt the [MakeHuman HM08 mesh](https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/3dobjs/base.obj) and [young adult target](https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/targets/macrodetails/caucasian-female-young.target) from the MakeHuman community under [CC0](https://github.com/makehumancommunity/makehuman/blob/master/LICENSE.md). The offline bake extracts the head, subdivides and reshapes the surface, and quantizes it. To rebuild, follow the source notes in `tools/bake-portraits.py` and run `python3 tools/bake-portraits.py <asset-directory>` with NumPy. The game needs only the packed file. The eyes, hair guides, expression controls and jewellery are authored in the game.

## When you add something

Say where each new file came from and under which licence. We can accept your own work and files under CC0, CC BY or CC BY-SA. We cannot accept map screenshots, street view images, or photographs you found online without a free licence.
