# Barev, Yerevan!

The original program code is available under the MIT license. Map data, music, photographs, artwork, fonts, models and third-party software have separate terms as listed here.

An original, fictional game set in Yerevan. Characters, vehicles, buildings and businesses are artistic interpretations.

The gameplay short uses the game’s own rendered scenes and [kanun recording by Benoît Prieur](https://commons.wikimedia.org/wiki/File:Kanun_music_during_the_5th_anniversary_of_Wikimedia_Armenia.webm) under CC0. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).

## Photographs on the 2026 highlights

The photographs come from [Wikimedia Commons](https://commons.wikimedia.org/) and were only cropped or made smaller. Each highlight shows its photographer, licence and original page under the picture; the same details are in the `photo` part of its file in `public/cards`. Pictures that people download or share show the game, never these photographs.

- [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): 23artashes, Dor Shabashewitz
- [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/): GeoO, Robot8A

41 other highlights show the publisher’s own picture. It loads from their site when someone opens the highlight, with their name and a link to their page under it. Those pictures belong to their owners. They are not part of this project, are not in this repository and are not covered by its license. Each address is in the `press` part of its file in `public/cards/`. If you own one and want it gone, [tell us which one](https://github.com/VazgenBadalyan/barev-yerevan-game/issues/new?title=Please+remove+a+photo) and it will be removed.

10 highlights can also play a video from YouTube, through its own player and only after someone presses play.

## Northern Avenue 12/1 and the courtyards

The [Coffee House branch directory](https://www.coffeehouse.am/en/branches) shows the takeaway window at 12/1. The counter, signs and menu boards were drawn in the game. The drinks, prices, staff and sprint effects are fictional. [Median Hotel](https://medianhotel.am/) lists its address as 75 Yeznik Koghbatsi. The [entrance photograph](https://hyurservice.com/en/hotel-booking-armenia/median-hotel-city-center-yerevan) and [patio view](https://www.alean.ru/hotels/armeniya/erevan/median_hotel_median_otel/) informed the lobby glazing, lighting, pier and terrace rails.

The [courtyard register](previews/Kentron/WindowWalk/Fronts.json) links to those two buildings and eight Google Maps panoramas or details within them. Some photos date from 2016 to 2020. Ground-floor tenants, upper storeys, trees, wall finishes and portions obscured by neighbouring blocks are uncertain. The game uses no Google Maps or hotel images as textures. There are another 111 estimates of roof colour and form from the [2021 orthophoto](https://am.loboto.moe/en/map), each linked in the roof register. Roof estimates are separate from street evidence.

## Myasnikyan and Arshakuniats

The avenue walk links to July 2024 street panoramas on Google Maps. Views [along the shop arches](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.1709420,44.5083419&heading=282&pitch=14&fov=89) and [above the garages](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.1937266,44.5313385&heading=193&pitch=-8&fov=53) informed the lower bays and the two sides of the avenue. OpenStreetMap identifies the fire station. The service yard layout, shutter sizes, retaining walls, vehicle positions and the rear workshops are estimates. The aerial notes describe a different year.

## At the steps and inside the block

The six corner comparisons link to Google Maps panoramas. The terrace at [6 Tamanyan](https://www.tomsarkgh.am/en/restro/show/2956/Los-Pueblos-Yerevan) looks onto a small portion of the wall of No. 8. The view of No. 7 informs the estimate of four storeys, including the upper loggia. Byron 1/1 is partly behind the corner. The two different buildings at Pushkin 21/3 and an unnumbered third flank share a yard. Some windows in the longer wing are indistinct in the available view. The colour blocks along the terrace are original decoration.

## Rooftops

The aerial survey uses the following [OpenAerialMap](https://openaerialmap.org/) imagery under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The game uses interpreted roof shapes, approximate colours, terraces and rooftop installations. The imagery stays outside the game. Match notes for each building list the relevant survey and original provider.

- [Aram/Buzand old block](https://api.openaerialmap.org/meta/6734f52b5604c600010b432d) by arcturus, 2024-11-04. [Original GeoTIFF](https://oin-hotosm-temp.s3.us-east-1.amazonaws.com/6734f31d5604c600010b4329/0/6734f31d5604c600010b432a.tif)
- [Manukyan str.](https://api.openaerialmap.org/meta/66e5804acd0baa0001b62160) by Justin Forest, 2024-09-13. [Original GeoTIFF](https://oin-hotosm-temp.s3.us-east-1.amazonaws.com/66e57e99cd0baa0001b6215e/0/66e57e99cd0baa0001b6215f.tif)
- [Anrapetutyan str.](https://api.openaerialmap.org/meta/6725277712636c00010d7121) by Justin Forest, 2024-10-31. [Original GeoTIFF](https://oin-hotosm-temp.s3.us-east-1.amazonaws.com/6725257912636c00010d711f/0/6725257912636c00010d7120.tif)
- [Amiryan str, Yerevan](https://api.openaerialmap.org/meta/67a902261fe3ddfb7e5e0164) by Kanach Yerevan, 2025-02-06. [Original GeoTIFF](https://oin-hotosm-temp.s3.us-east-1.amazonaws.com/67a900021fe3ddfb7e5dfe1f/0/67a900021fe3ddfb7e5dfe20.tif)
- [Tsitsernakaberd](https://api.openaerialmap.org/meta/6910de4e045027e68e77fc3c) by Justin Forest, 2025-10-06. [Original GeoTIFF](https://oin-hotosm-temp.s3.us-east-1.amazonaws.com/6910dc27045027e68e77f720/0/6910dc27045027e68e77f721.tif)

The roof compiler uses [py_straight_skeleton](https://pypi.org/project/py-straight-skeleton/) and Shapely for the hips and valleys. The underlying footprints are © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).

## Historic streets in Kentron

The [Kentron heritage list](https://hy.wikipedia.org/wiki/Կենտրոն_վարչական_շրջանի_պատմության_և_մշակույթի_անշարժ_հուշարձանների_ցանկ_(Երևան)) links the historical photographs that informed these models. Building records link to the file descriptions with individual credits and licences. The descriptions in the [visual notes](previews/Kentron/Historic-views.json) were written for this project. Screenshots in the comparison gallery are from the game. Building names and geometry use [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0.

## Tumanyan and nearby streets

The [comparison list](previews/Kentron/Tumanyan/Fronts.json) links the Google Maps street views used for the new fronts, including Armenia360 imagery. The roof register uses the existing extract from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The game renders original models. The photographs remain on their respective sites.

## King Pap Street from Republic Square

The 55 comparison records cover King Pap Street from the square to Saryan. The reference list links to Google Maps panoramas by Armenia360, a July 2017 terrace panorama at Republica Hotel, and the municipal school register. They informed the shapes and street details. All comparison screenshots show the game. The original game geometry uses [OpenStreetMap contributors’ building outlines](https://www.openstreetmap.org/copyright) and the existing shared textures.

## Low roofs and the Paronyan screen

The building notes link to the [panorama facing the shop](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.1830377,44.4996674&heading=118&pitch=5&fov=89), [Paronyan panorama](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.1853817,44.5028560&heading=347&pitch=2&fov=93) and [aerial references](previews/Kentron/RoofNotes.json). I used these as visual references for original geometry. The [storey estimates](previews/Kentron/LowRise.csv) derive from map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. The comparison images show the game.

## Southern Kentron and the district inspection map

The survey notes link to the street panoramas, satellite views and [Kilikia brewery reference](https://kilikia.am/). The game reconstructs the façades with original geometry and uses shared textures. The [building register](previews/Kentron/Southwest.csv) and offline district map use data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0, including the [Kentron boundary](https://www.openstreetmap.org/relation/13404218). Reference photographs and Google Maps tiles are not distributed in these files.

## Parpetsi and inner Kentron

The [new building sheet](previews/Kentron/Downtown.csv) links the individual outlines to [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) and contains approximate roof observations from Google Maps. No Google imagery is shipped with the game. The museum uses [Visit Yerevan’s street view](https://visityerevan.am/media/images/bKaren_Demirchyan_Museum.jpeg), [Jan Armenia’s doorway view](https://janarmenia.com/uploads/0000/1/2020/09/07/karen-demirchyan-museum-1.jpg) and [the museum listing](https://karen-demirchyan.mus.am/en/). Other references include [the house museum](https://www.visityerevan.am/places/details/253/en/), [its plaque](https://commons.wikimedia.org/wiki/File:Silva_Kaputikyan_House_Museum_(2).jpg), [the Pantomime Theatre renovation](https://www.construction.am/news/759-yerevan-pantomime-theater-new-building/) and [its address](https://www.spyur.am/en/companies/yerevan-state-pantomime-theatre/82227/). The game uses original geometry, text and colours. The gymnastics hall depicts the older mapped location near Sayat-Nova.

The two additional exterior studies use photographs of [the Sharambeyan museum](https://sharambeyan-museum.mus.am/am/), [its side elevation](https://www.azatutyun.am/a/31740426.html), and [Amar by AGL Architects](https://archello.com/project/amar-restaurant). The banners and architectural details were drawn and modelled for the game. [Visit Yerevan](https://www.visityerevan.am/places/details/705/en/) describes the folk art collection.

## Kond, drinking fountains and invitations

Footprints, address data and drinking-water nodes © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. The game uses the local Armenia extract. The location records in `src/drinkingWater.json` and `src/walkUpWater.json` identify the source nodes. The list describes game locations and does not verify present-day water service.

The design of the old neighbourhood draws on [Visit Yerevan](https://visityerevan.am/places/details/414/en/), [EVN Report](https://evnreport.com/lifestyle/salt-kond-in-autumn-rain/) and aerial and street references listed in the [building register](previews/Kentron/Core.csv). Map imagery was used for visual reference only. The stories, family and wedding are fictional. The [Seven Springs location](https://pulpulak.com/fountain/seven-springs/), [Armenian khash customs](https://armenia.travel/articles/explore-armenias-must-try-dishes/) and [Lake Kari](https://gavag.am/en/kari-lake-aragats/) informed the invitations. The mountain scene is an original interpretation. The table scenes reuse the credited local character models and music.

## Summer vegetation and ground surfaces

Contains modified Copernicus Sentinel data 2026. The [vegetation grid](src/vegetation.json) uses Sentinel-2 Level-2A red and near-infrared observations of tile 38TMK on 26 July, 5 August and 23 August 2026. [Sentinel-2 Cloud-Optimized GeoTIFFs](https://registry.opendata.aws/sentinel-2-l2a-cogs/) accessed 18 December 2026. The build script projects the observations onto the game map, computes a median vegetation index and packs it for offline use. Individual plants, ground materials and the density of added trees are interpretations.

The [paved areas](src/hardscape.json) are derived from © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under ODbL 1.0. Extraction script. Reference imagery is not bundled.

## Isahakyan Street

See the Isahakyan guide for the street, restaurant, school, metro and music hall references. The game reuses the credited Alagyaz recording and the existing map extract from [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) for the two pools, road geometry and building footprints. The four-note game and animated musical jets are original.

## Saryan Street

The Saryan guide links the architectural, street and gallery references. The exhibition is a fictional installation of original landscapes and still lifes created in code for the game. No paintings by Martiros Saryan or museum photographs are included.

## Pavstos Buzand Street

The Buzand walk lists the street photographs, archives, shop references and aerial survey. The gallery compares two versions of the game at each stop. All wall, roof, sign and window designs are drawn in game.

## Pushkin Street and Zoravor

The Pushkin guide lists the map data, street photographs and church references. The new stonework, shop signs, window patterns and church fittings were built in code. The reference photographs are separate from the game.

## Teryan Street

The Teryan comparisons pair 35 current and earlier game views with links to street imagery. The Teryan guide identifies the street survey and visual references. The game uses original geometry for the library stairs, Reader sculpture, civic façades, university buildings and the stepped [Citadel complex](https://www.sahakyanshin.com/our-works/citadel-biznes-kentroni-verakarhowts-owm). Reference photographs are excluded from the game. Footprints and addressed street data come from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).

## Swan Lake, Moscow Cinema, Koghbatsi and Nar-Dos

The sculpture study at Swan Lake interprets David Bejanyan’s 2003 monument. The site follows [OpenStreetMap node 614334689](https://www.openstreetmap.org/node/614334689). References include [Visit Yerevan](https://www.visityerevan.am/places/details/104/en/), the [hands and face](https://commons.wikimedia.org/wiki/File:Arno_Babajanian_statue,_Yerevan_20.jpg) and the [profile and piano](https://commons.wikimedia.org/wiki/File:Arno_Babajanian,_Yerevan,_June_2016.jpg). The [side view of the casting](https://commons.wikimedia.org/wiki/File:Arno_Babajanian_statue_Yerevan_-_2018-05-09_-_Andy_Mabbett_-_15.jpg) informed the new relief and bronze patina. The figure, the piano and the slab are generated with tools/arno.py, and the photographs are listed under “Photographs behind the rebuilt monuments”. The original game interlude is synthesized locally and has no attribution to the composer.

The cinema guide, Koghbatsi walk and Nar-Dos guide link to the building and storefront references. The in-game models use original geometry and signs. The cinema plays original views of the game with the kanun and duduk recordings credited below. The school uses the 1912 Shahmuradian and Komitas recording.

## Northern Avenue and the railway

The gallery guide covers the three original exhibits. The listening case plays I. Mazia’s duduk recording from the car radio. The rug shares its artwork with the market and apartment.

The railway guide links to the station and tunnel photographs and the OpenStreetMap ways used for the route. The [Kond wall data](src/kondLanesData.json) and [rail centreline](src/railLine.json) are derived from © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the [ODbL](https://opendatacommons.org/licenses/odbl/1-0/).

## Parliament and the northern lanes

The Assembly and neighbourhood guide and Hrazdan guide list the reference photographs for original models. The game uses the existing OpenStreetMap extract for building positions and street names. The quiz, menus, rewards, prices and visitor access are fictional.

## Hamalir and Tsitsernakaberd Highway

The western guide credits architectural references for Hamalir, the memorial, Hrazdan Stadium, Dalma and Kievyan Bridge. The meshes, animation and stadium graphics were created for the game. The road extensions, building positions, stair runs and river centreline use data from [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The [map builder](tools/kentron.py) retains the Kievyan Street crossover and the highway return ramp.

## Tashir Arena and Arshakuniats

The southern streets guide lists the references for the original building models. The [wall data](src/southernWalls.json) and [museum pool outline](src/printPlan.js) derive from [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The map footer offers the wall data under **South**. The interactive Arax show uses the dhol performance by Mihran Badoyan. The museum plays the 1912 recording of Armenak Shahmuradian accompanied by Komitas. Both recordings are credited below.

## Heratsi, Aygestan and Nork

The Nork guide credits the references for the cableway, two hotels, clinic, monument and hillside streets. The station and cabin meshes are original. The [wall clearances](src/norkWalls.json) use [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The terrain generator combines the Skadi elevation source credited below with road grades and two level station sites.

## Aygestan and the eastern hillside

The [Aygestan register](previews/Kentron/Aygestan.csv) links each of 464 map outlines to © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/). The source notes distinguish street observations from estimates. Google Maps aerial views and contributor panoramas served as visual references. The game contains original geometry and no Google Maps imagery. [Spyur](https://www.spyur.am/en/companies/lanj-restaurant/47904/) lists Lanj at 213/9. The outdoor counter, menu and placement within the site are artistic choices.

## Kilikia and Noragyugh

The Kilikia guide lists references for the station, Alex Hotel and the lane houses. The [wall clearance data](src/noragyughEdges.json) derives from the Kentron building footprints by [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Open the map and choose **Yards** to save a copy. The [terrain grid](src/noragyughGrade.json) uses the same Skadi source as the rest of the city. No reference photos are bundled for this area.

The [Noragyugh and Isakov register](previews/Kentron/Noragyugh.csv) uses 727 outlines from © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. Another 20 estimates come from [Microsoft Global ML Building Footprints](https://github.com/microsoft/GlobalMLBuildingFootprints), Armenia tile 122111113 under [CDLA Permissive 2.0](https://cdla.dev/permissive-2-0/). The [licence text](CDLA-Permissive-2.0.txt) is included in the offline game. The restaurant footprint is a separate estimate. The register links to Google Maps aerial views and Armenia360 panoramas used for visual comparison. No Maps images or tiles ship with the game. See the sources and limits of this reconstruction.

## Charles Aznavour Square

The square guide lists visual references for Moscow Cinema, the hotels and the artworks. The game uses original meshes, textures and fictional movie posters. The [plaza and film star data](src/aznavourSurvey.json) and Kentron district boundary are derived from [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Use **M → Square** in the map footer to save the plaza data offline.

## Kentron, Arabkir and the railway station

[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The [Kentron database](public/map/kentron.json) is available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The standalone game includes a copy via the Map data link in the Yerevan map. The [Geofabrik Armenia extract](https://download.geofabrik.de/asia/armenia.html) has a replication timestamp of 16 December 2026, 21:21 UTC. [The generator](tools/kentron.py) reprojects and simplifies the coordinates, clips streets around [Kentron](https://www.openstreetmap.org/relation/13404218) and [Arabkir](https://www.openstreetmap.org/relation/13404297), selects connected roads, estimates missing heights and widths, and clears building footprints around roads. The game draws original landmark geometry, lighting and textures over this data.

[District coverage](tools/district_coverage.py) compares each district with the same snapshot. Buildings are counted by original ID and an interior point, with a minimum footprint of 18 m². Small structures and non-building features such as canopies are excluded. The [northern terrain extension](src/arabkirRelief.json) uses the same Mapzen Skadi source as the original terrain. Davtashen Bridge uses an estimated deck profile between terrain samples. The location and height of its supports are approximate.

Kentron architecture and street photographs informed the original geometry. Street names, house numbers, recorded entrances, building attributes and the [street furniture layer](tools/streetscape.py) come from the same OpenStreetMap extract. Missing architectural details are inferred. No reference photographs are embedded in the new buildings.

The cathedral walk lists the photo references for Saint Gregory the Illuminator, the twin horses of the General Andranik monument and the four nearby hotel façades. The hill profile and church interior are original approximations.

The Hrazdan guide lists references for Victory Bridge, the two factories, Saint Sarkis and the riverside. The [river and height database](src/gorgeGrade.json) uses the same projection and extract, including [way 47930646](https://www.openstreetmap.org/way/47930646). © OpenStreetMap contributors, [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Choose **River** in the map footer to download it. The generator interpolates estimated road and terrain heights on a 2 m grid. The rendered tree silhouettes use the game's existing licensed tree models.

The Cascade and Saryan Park guide links the photographic references for the monuments, museums, hotel, market and restaurant. The three prints in [parkPrints.js](src/parkPrints.js) are original drawings made for the game.

The Shahumyan Garden and King Pap guide links the city park descriptions, hotel photographs and street views used to design the garden and the 15 building exteriors. The gallery shows gameplay captures. All the references remain external.

The eastern Kentron guide lists the references for Republic Square metro, Government House 3, the university, three hotels and the Republican Stadium. The buildings, stadium seats, pitch, monument, plaza, moving water and stairways use original game geometry and procedural materials.

The Kond and Saryan guide lists the references for the western streets, houses, museum, hotels and former mosque. The hill generator uses the Mapzen terrain tile N40E044. Street art, masonry textures and laundry were made for this game.

The southern streets guide lists references for the station, the sculpture in the fountain, Rossia Cinema, hotels and market façades. These are original game models. The underground guide describes Tashir Street. The in-game floor map follows the virtual gallery.

The Tumanyan and Sayat-Nova guide lists the architectural references. The glass lift, park board and chess artwork were modelled for the game. Legal moves, game history and position checks use [chess.js](https://github.com/jhlywa/chess.js), version 1.4.0. The offline file includes its BSD two-clause licence.

The Vernissage, Aram and Buzand guide lists the city heritage entries, hotel photos and market references used for these exteriors. The [rug patterns and prints](src/vernissageArt.js) are original canvas drawings shared by the market, Tashir Street and the apartment. The two craft counters in the gallery are fictional.

Street references and game views show how the map connects Cascade, the centre and Adonts. The [shop matching code](tools/shops.py) derives business names, categories and approximate frontages from the same OSM extract. Restaurant menus, prices, signage, vehicles and the apartment are artistic interpretations.

The Abovyan reference gallery lists the architectural references for custom façades above Aram Street. The [lane and parking metadata](tools/kentron.py) uses the same OpenStreetMap extract. The original street and shopping gallery geometry uses no downloaded reference photos as textures.

Mashtots Avenue lists references for the building details, shops and art venues. The postcard pictures are four in-game views of Yerevan. The exhibits and patterned frieze are original game artwork.

Baghramyan Avenue lists the photographs used to model the National Assembly, the Academy of Sciences, the metro entrance and other street elevations. The game renders original geometry. The photographs are linked as references only.

## Republic Square

Architectural photographs and in-game views informed the five principal buildings, Abovyan Street up to Aram, the stone carpet, the arcade details and the water features. The game uses new 3D geometry and a generated masonry texture. The central pool uses the water polygon in the Kentron extract. The evening performance uses the Ververi recording credited below, with original animation and lighting.

## Northern Avenue, Swan Lake and Freedom Square

Photo sources and location notes cover the route from Abovyan to the Opera. The game uses mapped footprints and shoreline, original modelled elevations and street furniture, generated shop windows and two animated swans. Three bronze figures use posed geometry from the Mint models credited below. The sculptures are artistic interpretations.

The underground gallery references [Tashir’s opening description and images](https://tashir.ru/en/media/news/2016/tashir-opens-a-modern-shopping-gallery-tashir-street-in-yerevan-downtown.html), [Visit Yerevan](https://www.visityerevan.am/places/details/330/en/) and [Note Mote](https://www.notemote.am/our-stores/). Store names, placement, goods, prices and exhibits are game interpretations. The marble, displays, signs and graphics were made for the game.

## Horizon photograph

[Mount Ararat and the Yerevan skyline in spring from the Cascade](https://commons.wikimedia.org/wiki/File:Mount_Ararat_and_the_Yerevan_skyline_in_spring_from_the_Cascade.jpg) © 2016 Սէրուժ Ուրիշեան (Serouj Ourishian), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Resized, color graded and blended into the southern horizon behind a 3D city. No endorsement is implied.

## Characters and models

- Aram uses [Man in Varsity Jacket](https://mint.gg/free-3d-models/man-in-varsity-jacket) by Mint, CC0. Custom rig, walk and run cycles, poses, hair, shading and Yerevan embroidery.
- Pedestrians use ten [Everyday People models from Mint](https://mint.gg/free-3d-models/collection/everyday-people/realistic), CC0. Custom skeletons, walking cycles, expressions, surface materials and portrait textures. Sources and texture prompts.
- Unused legacy files in the source folder from [Casual People](https://vinish.dev/free-3d-models/casual-people) by vinish.dev, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Woman in Denim Jacket, Man in Flannel Shirt, Woman in Summer Dress, Man with Backpack, Older Man in Cardigan, Woman in Oversized Sweater, and Man in Shorts and Cap. Modified colors, animation mixing and scaling.
- [Tevy](https://tevy.dev/models), CC0 1.0. Electric GT, [Family Sedan](https://tevy.dev/models/family-sedan) (LOD1 and LOD2), Hatchback, SUV, Reindeer, Roe Deer, Red Fox, Mountain Hare, Bronze Ribbon Sculpture, Plane Tree, Lombardy Poplar, Norway Spruce, Sugar Maple and Wildflower Patch. The vehicles, sculptures and planting have custom materials, detailing and placement.
- [Poly Haven](https://polyhaven.com/), CC0 1.0. Kloofendal 38d Partly Cloudy Pure Sky, Concrete Pavement 02, Pavement 04, Asphalt 02, Grass Ground and Leafy Grass.
- Architectural proportions and layout informed by the [Cafesjian Center for the Arts](https://www.cca.am/The-Cascade-Complex), photographs of the Cascade on Wikimedia Commons, and the view from Tamanyan Street. The game models a 302 m run with five terrace sections and 572 risers per side.

## Adonts Street and Yeraz

The courtyards at [6/1](https://www.openstreetmap.org/relation/16234424), [6](https://www.openstreetmap.org/relation/10790277) and [4](https://www.openstreetmap.org/relation/16234425) use © OpenStreetMap contributors, ODbL. The eleven ground-floor passages include ten mapped pedestrian ways and one service way. Run `uv run tools/yeraz.py path/to/armenia.osm.pbf` to regenerate the ground plan from the same Armenia extract. Passage widths, masonry, planting and the central wing adjustments for the playable lobby are game interpretations.

The buildings and interiors are original game geometry. Street and landscape references include the [Adonts Street façade on Aparto](https://aparto.am/en/2-bedroom-apartment-in-yeraz-district/3536), [courtyard photographs on Ararat Realty](https://ararat-realty.com/property/apartment/buy/yerevan/arabkir/adonts-street/4-rooms/415455), the [terrace and garden on List.am](https://www.list.am/ru/item/22380811) and [architectural illustrations for the Yeraz housing development](https://www.petbnakaran.am/news). These images informed the design and are not bundled. Aram’s apartment, the lobby, the route to Cascade and the shop names are fictional.

## Software and type

- Three.js, MIT. The offline build includes the Three.js and font license texts.
- Meshoptimizer © 2016–2024 Arseny Kapoulkine, [MIT](https://github.com/zeux/meshoptimizer/blob/master/LICENSE.md). Basis Universal by Binomial, [Apache 2.0](https://github.com/BinomialLLC/basis_universal/blob/master/LICENSE).
- Inter, Barlow Condensed, Noto Sans Armenian and Yellowtail via Fontsource, SIL Open Font License.
- Web Audio generates footsteps, ambience, impacts and arcade sounds.

## Yerevan FM

The first four recordings and their adapted MP3 tracks in `public/music/` are shared under [Creative Commons Attribution-ShareAlike 4.0 International](https://creativecommons.org/licenses/by-sa/4.0/). Audio was extracted, trimmed for silence, high-pass filtered, loudness adjusted, faded at both ends and converted to MP3. The license covers the music edits. Each link opens the original source on Wikimedia Commons.

- **Վերվերի · Ververi** — [Armenian folk dance at the Cascade](https://commons.wikimedia.org/wiki/File:Armenian_folk_dance_at_the_Cascade.webm) by T.Madoyan, recorded in Yerevan on 27 September 2024.
- **Դհոլ · Dhol** — [Performance with the Armenian dhol 01](https://commons.wikimedia.org/wiki/File:Performance_with_the_Armenian_dhol_01.webm) by Արարատ Թրվանց, performed by Mihran Badoyan.
- **Դուդուկ · Duduk** — [Sound of Armenian Duduk](https://commons.wikimedia.org/wiki/File:Sound_of_Armenian_Duduk.ogg) played and recorded by I. Mazia (איליה מעזיה).

- **Գլգլալեն ջուրն է իջնում** — [Armenian folk song](https://commons.wikimedia.org/wiki/File:Armenian_folk_song.webm), sung by Yan Sargsyan and recorded by Արարատ Թրվանց.

The next two live recordings by Benoît Prieur are dedicated to the public domain under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Both were recorded at Wikimedia Armenia’s fifth anniversary. [Kanun](https://commons.wikimedia.org/wiki/File:Kanun_music_during_the_5th_anniversary_of_Wikimedia_Armenia.webm) and [voice with kanun](https://commons.wikimedia.org/wiki/File:Kanun_music_and_singing_during_the_5th_anniversary_of_Wikimedia_Armenia.ogg) have been filtered, levelled, faded and encoded as MP3.

[Alagyaz – Xnki tsar](https://commons.wikimedia.org/wiki/File:Alagyaz_–_Xnki_tsar_%28Armenak_Shahmuradian_sings,_Komitas_accompanies%29_-_1912.ogg) was performed by Armenak Shahmuradian with Komitas on piano in 1912. Public domain recording. The game uses a filtered, levelled, faded MP3.

- **Էլի Էլի · Eli Eli** (`eli-eli.mp3`). Grigory Esayan, [original release](https://www.youtube.com/watch?v=96s_QR60ehQ) and [archived recording with licence review](https://commons.wikimedia.org/wiki/File:Grigory_Esayan_-_Eli_Eli_-_Григорий_Есаян_Official_Music_Video_2016.webm). Words and music by Grigor Kyokchyan. Arrangement by Alexey Silantyev and Narek Stambolstyan (5LON Production), mixing by Anton Paramonov and voice recording by Levon Tevanyan. [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). This radio edit extracts 103.8 seconds starting at 129.05 seconds, adjusts loudness, adds fades and encodes the audio as MP3. The game plays the local audio file.

## Monument and Lavash

Terrain uses [Mapzen elevation tiles](https://github.com/tilezen/joerd/blob/master/docs/attribution.md), Skadi N40E044. SRTM data courtesy of the U.S. Geological Survey. The game smooths and regrades the terrain for driving. Heights are relative to the Cascade garden.

[Victory Park](https://www.google.com/maps/search/?api=1&query=Victory+Park+Yerevan), [Mother Armenia](https://www.google.com/maps/search/?api=1&query=Mother+Armenia+Monument+Yerevan), [Radisson Blu](https://www.google.com/maps/search/?api=1&query=Radisson+Blu+Hotel+Yerevan) and [Lambada Bridge](https://www.google.com/maps/search/?api=1&query=Lambada+Bridge+Yerevan) photos on Google Maps served as visual references, along with [Visit Yerevan](https://visityerevan.am/places/details/676/en/) and [Armenia Discovery](https://armeniadiscovery.com/en/place/mother-armenia). No Google imagery is distributed.

The Lavash model draws on [the restaurant’s own description and photos](https://www.yeremyanprojects.com/en/restaurants/lavash), [the summer terrace](https://ru.restaurantguru.com/Lavash-Restaurant-Yerevan), [outdoor seating](https://commons.wikimedia.org/wiki/File:Lavash_Restaurant_in_Yerevan_%28Armenia%29.JPG), [interior views](https://wte.am/places/lavash/) and [the counter](https://www.advantour.com/rus/armenia/yerevan/restaurants/lavash.htm). The frontage sits on the mapped building. The interior layout, staff, diners and dialogue are fictional. The diner in this edition uses the fictional resident atlas, an articulated seated rig and an original khinkali animation. The dialogue is fictional. The Armenian voice was synthesized locally with Piper and [Gor](https://huggingface.co/rhasspy/piper-voices/tree/main/hy/hy_AM/gor/medium) using the Armenian voice model by [davit312](https://huggingface.co/davit312/piper-TTS-Armenian). The game includes only the rendered lines and uses no podcast audio. OpenAI image generation provided the restaurant material textures and the close-up table background. The guests, animated dumplings, filling, steam and droplets are rendered in 3D. The dining room uses the kanun recording by Benoît Prieur credited above.

## Shahumyan and the City Hall approaches

The [206 building records](previews/Kentron/Plaza.csv) use outlines and attributes from © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. The street guide links the building photographs, official listings and Google Maps references used for visual comparison. All comparison images are screenshots of the game. The game includes no Google panorama tiles or third-party building photos from this study.

## Southeastern Kentron

Buildings in the [southeast register](previews/Kentron/Southeast.csv) use outlines and address attributes from © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. Thirty additional unnumbered outlines come from [Microsoft Global ML Building Footprints](https://github.com/microsoft/GlobalMLBuildingFootprints), Armenia tile 122111113, under [CDLA Permissive 2.0](https://cdla.dev/permissive-2-0/). The [licence text](CDLA-Permissive-2.0.txt) accompanies the data and is included in the standalone game. The extra shapes are estimates from aerial imagery. They can include small outbuildings.

The register links to individual Google Maps views used for visual comparison, including [Nar-Dos](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.1671956,44.5220690&heading=338&pitch=10&fov=90). All new walls, signs, gates, balconies and roofs are game geometry. No Google imagery is included. Estimated finishes, heights, storefront categories and sign text are artistic interpretations.

The [Aram Street source list](previews/Kentron/Aram/Fronts.json) identifies the Armenia360 panoramas viewed on Google Maps in the study of those façades. The comparison photographs in the gallery are captures from the local game.

The courtyard register uses the same OpenStreetMap extract. The tags describe uses at the time of mapping. Status and capacity may have changed. A garage capacity can exceed the number of doors that fit along the exposed wall. The [gallery notes](previews/Kentron/Yards/Fronts.json) link separately to four exterior views on Google Maps and 18 map records. All comparison images are from the game.

The passage register links each road and footprint to [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The 41 street references link to panoramas and their photographer credits in Google Maps. The left and right images in the comparison page are original game captures.

The covered footpath register and [walkway data](src/walkways.json) use the local extract © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. The file includes one record per crossing of a footprint, the tagged path type and the recorded width where available. Width estimates, local ground adjustments and the artwork are described in Footways.

The Tamanyan, Saryan and Kond steps comparisons use renders from the game. The source links open street panoramas and contributor credits in Google Maps. The comparison notes describe which architectural features were visible.

The Paronyan and Dzorapi walk pairs in-game views at 11 stops. Links lead to street panoramas with contributor information on Google Maps. An [apartment listing at Paronyan 28Ա](https://www.list.am/ru/item/995152480?ld_src=18) gives the floor count for the second wing. The service base, heights and hidden sections are estimates.

The earlier roof register links to the 2021 orthophoto layer displayed by [Armenia Geographic Map](https://am.loboto.moe/en/map). It records visual interpretations on OpenStreetMap outlines, including estimates of broad colours, roof forms and repairs. Individual place links show the source view. Neither the game nor its comparison pages include the aerial photography. See roof notes.

The Deghatan walk links to Google Maps panoramas at seven stops. The entrance and stepped roofs at Piazza Grande also draw on [Target Development](https://www.td.am/gallery.html), [Construction.am](https://www.construction.am/news/548-piazza-grande-on-the-site-of-the-former-house-of-officers/) and [the view above Vazgen Sargsyan](https://www.google.com/maps/@40.176083,44.511335,20z/data=!3m1!1e3). The photos and panoramas stay with their respective publishers. The comparisons show original game renders.

## Vardanants

The street walk links to Google Maps panoramas with individual credits. The views shown in the gallery are game captures. The round office and its stairs also use the [bank presentation, page 39](https://www.evoca.am/files/presentations/1/16164099260839.pdf#page=39) and [entrance listing](https://yandex.com/maps/org/evocabank_head_office/181210866830/). Address and shop references include [Vernisazh Business Center](https://www.list.am/en/item/995193324?ld_src=2), [Urartu](https://www.spyur.am/en/companies/urartu-chain-store/37999/), [Vardanants Medical Center](https://www.vardanants.am/en) and [Luminarium](https://www.lumi.am/ru/contacts). See [OpenAerialMap](https://api.openaerialmap.org/meta/6725277712636c00010d7121) and the earlier roof register for overhead coverage.

## The training ground

The [football school opening](https://www.primeminister.am/en/press-release/item/2023/07/11/Nikol-Pashinyan-Football-Academy/) includes the [south elevation](https://www.primeminister.am/files/pics/2023/07/11/38221.jpg) and [view of both towers](https://www.primeminister.am/files/pics/2023/07/11/38228.jpg). The [academy directory entry](https://www.spyur.am/en/companies/football-academy-after-khoren-hovhannisyan/53130/) and [Visit Yerevan](https://www.visityerevan.am/places/details/815/en/) confirm the shared Vardanants 65 address. [Google Maps](https://www.google.com/maps/@40.1733555,44.5252395,19z/data=!3m1!1e3) provided a view of the diagonal alignment. The court and all player views are rendered in the game. No source photographs are included in the gallery or game.

## Along Charents

The Charents walk links to the individual Google Maps panoramas. Photo credits appear in the viewer. The street-level study draws on Armenia360's 2024 views and 2018 close views at Nos. 10 and 15. See also [the second angle at Zigzag](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.1797677,44.5276820&heading=272&pitch=29&fov=98). The gallery pictures are in-game renders. Sign lettering and window arrangements are reconstructed as seen at the time. Current tenants can differ. The separate overhead study at Jahukyan 97 uses the earlier aerial layer described above.

## Courtyards and lightwells

The nine comparisons use inner rings from the same OpenStreetMap extract as the city. Each page links to the 2021 Armenia Geographic Map aerial layer. Opening outlines, roof colour and apparent tree cover inform the model. The façades inside each courtyard, furniture, atrium glazing and equipment are interpretations. The gallery contains game screenshots.

## Kochar, Zavaryan and Nar-Dos

The 15 stops link directly to Google Maps panoramas. The 2019 FastWeb views show parts of the school, garage rows and the low houses. The 2024 Armenia360 views cover the Nar-Dos crossing and showrooms. Dates and contributor credits appear in the linked viewer. Partial views are labelled in the walk. Signs, shop displays and upper floors may have changed. The gallery contains only rendered game views.

## Byron and Moskovyan

Each of the 14 stops links to the Google Maps panorama used for the design. The view of Byron 12 inside the court and the side elevation of the college were contributed by Paron Lotion in March 2019. The college entrance is based on the 2016 view by Karen Antashyan. The Moskovyan streetscape uses Armenia360 views from July 2024. Shop tenants, signs, balconies, stone colour and the number of window openings may differ today. The game and comparisons contain original geometry and game captures.

## Pak Shuka and the Blue Mosque

[Visit Yerevan on the market](https://www.visityerevan.am/places/details/539/en/) and the [mosque garden](https://visityerevan.am/uobjects/details/18/en/) provide historical context and an approximate scale. [Advantour](https://www.advantour.com/armenia/yerevan/blue-mosque.htm) and [Prendre la Route](https://prendre-la-route.fr/voyage-europe-asie-sans-avion/journal-de-bord/2022-09-27-armenie) show the portal, brick arcades, blue dome and pool. See [the older entrance on Google Maps](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.1783141,44.5044223&heading=320&pitch=11&fov=99) and the four game comparisons for the other panorama links. The designs combine dates. The metalwork, mosaic and planting are interpretations. The market has a taller front hall than the rear wing and elevated side galleries to preserve the playable approaches. Its three mapped levels are unchanged.

## Along Mashtots

Twenty-four comparisons link to their Google Maps references. [Another view of the arch at 5Բ](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.1792183,44.5054767&heading=306&pitch=18&fov=92) shows the upper part and the adjoining buildings. Street observations include shop colours and small details like plaques. The rest of a façade can be inferred from very little. Signs in the game may differ from the photograph. At 16Ա the curved surround fits the mapped path. The stepped block opposite No. 20 follows the five visible levels on the left and nine mapped levels on the right. The position of the step and its shape toward the yard are estimates. The game uses original geometry and shared materials. Panorama images stay out of the game.

## Abovyan Street

Twenty-two comparisons include the individual Google Maps panorama links. At 22Ա the reference only shows part of the lower floors, and at 42 and 44 the tree cover makes it difficult to see the stonework. The view of No. 60 describes the street-facing wing. Only the original game drawings and links are distributed. In the block between 33 and 48, the window spacing, signs, infill and relationship of the shop doors to the slope are approximate.

## The pitches beside Dalma

The [club](https://fcpyunik.am/hy/academy) gives the academy address as 4/7. The [Ministry’s list](https://welfare.gov.am/day-rehabilitation-services) identifies the separate Pyunic centre at 16. See also [Orange Fitness](https://orangefitness.am/contact/en). The six comparisons link to Wikimedia Commons photographs and [Europlan](https://www.europlan-online.de/pyunik-training-centre-kr/stadion-69.html). The [high view over the gorge](https://commons.wikimedia.org/wiki/File:Harzdan_stadion_and_kond.jpg) and [view toward Dalma](https://commons.wikimedia.org/wiki/File:FC_Pyunik_Training_Centre.jpg) help position the smaller fields. The colour blocks on the stand take cues from [this earlier view](https://commons.wikimedia.org/wiki/File:FC_Pyunik_Stadium,_Yerevan.jpg). The photos represent different years. The small score display tracks your own shots.

As with the rest of Kentron, OpenStreetMap contributors supplied the map outlines. The main pitch uses way 116719142. Practice fields use ways 543740696 and 116719153. The six clay courts use ways 1499487583–1499487588. Two training lawns are visually estimated from the 2021 aerial view. Door positions, seat count, the lower walls of the two buildings north of the courts, roof pitches, fences and field markings are interpretations. The two service wings at 4/5 and 4/6, the sheds to the east and the low building by the service road have estimated heights and do not count as exterior matches. No reference images are used as textures.


### Sayat-Nova Avenue

The comparison walk links the Google Maps panoramas used as visual references for each elevation. Trees and parked vehicles hide portions of several façades. The frames for 8, 22 and 29 cover only part of the building. At 35 the view looks beyond the small mapped structure. Arcade heights, shop layouts, the puppet theatre artwork and the apartment-by-apartment mix of enclosures are interpretations. The map preserves the original storey records. The inspection guide groups the two spellings of the avenue.

Additional references for the hotel include [Ani Plaza by day](https://commons.wikimedia.org/wiki/File:Ani_Plaza_Hotel,_Yerevan_03.jpg) and [at night](https://commons.wikimedia.org/wiki/File:Ani_Plaza_Hotel,_Yerevan_04.jpg). The entrance follows the mapped doorway. Two rendered trees flank it, offset from their map points, to keep the steps clear. The gameplay captures are rendered locally. No panorama pixels or hotel photographs are used in the game.

### Kond vine courtyard

The four views interpret one [Google Maps panorama](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.1808876,44.5018793&heading=0&pitch=1&fov=86) in the lane. The steps, timber doors, overhead growth, basalt wall and ladder follow what is visible. Footprint boundaries in the yard, timberwork, furniture and stairs are approximate. The trellis allows room for the camera on both landings. Access is fictional. All comparison images come from the game.

### Sarmen, Baghramyan and Zarobyan

The comparison gallery links 2017 and 2019 Google Maps panoramas. Several panels use different directions from a single point. Only the corner of Sarmen 16 and part of the institute on Zarobyan are visible. The [red stone façade](https://armtimes.com/hy/article/332149) also helped identify the building at Baghramyan 24. Sarmen 11 uses the visible ironwork without assuming the name attached to the panorama is an occupant. The grade, upper floors, unobserved wings, ironwork and vines are approximations. All street photographs on the comparison page are gameplay captures.

### Hanrapetutyan

The 15 comparisons pair original game captures with links to Google Maps panoramas. [School 114](https://114-school.com/) provides a second view of the entrance at No. 73. See the [municipal school directory](https://www.yerevan.am/en/school/?lang=en&page=5) for School 71. Its entrance is partly obscured and the signage, window counts and setbacks are estimates. The division of the two-tone walls at 83 and 85Ա is uncertain. The covered entrances here have no confirmed exit in the street data. A street study may show only one side of a building.

### The second walk along Tumanyan

Compare 23 further addresses or revisit the earlier Tumanyan gallery. Reference links open Google Maps panoramas. The bank's [September 2026 financial statements](https://www.inecobank.am/file/resources/documents/Inecobank_CJSC_eng.30.09.2026.pdf?language_id=1#page=8) give its registered address as 17 Tumanyan. Both sides of the street draw on multiple years of imagery and the shops may have changed. The hotel and shop names on adjacent plots are independent map labels. The study at 21 concerns the apartments above Lavash. The restaurant keeps its own playable layout.
### Northern Avenue

The walk from Swan Lake to Abovyan links each comparison to a Google Maps panorama. Other angles show the [curved balconies at 3](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.1829827,44.5148473&heading=86&pitch=20&fov=97), the [Europe Square recess](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.1821992,44.5146947&heading=104&pitch=19&fov=94) and the [west shop canopies](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.1805061,44.5144951&heading=264&pitch=26&fov=91). Adjacent views were used where trees or a gallery entrance obscured a wall. Window spacing, colours, shop order and depths are approximations. Northern Avenue 10 has one exterior shared by OpenStreetMap way 133144312 and relation 2244100.

### Khanjyan and the park footbridge

The 21 street comparisons link to panorama viewpoints. Reference checks include the [pedagogical university buildings](https://old.aspu.am/en/page/aspu_buildings/), the [Football Federation](https://tickets.ffa.am/about) and the [Tekeyan Centre](https://www.tekeyancentre.am/contacts). The [bridge from the road](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.1738509,44.5177008&heading=302&pitch=13&fov=93), [opposite side](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.1738058,44.5178887&heading=258&pitch=9&fov=100), [school](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.1736978,44.5173837&heading=346&pitch=13&fov=77) and [relief at No. 51](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.1820461,44.5236191&heading=265&pitch=8&fov=44) informed the game models. No panorama pixels are included. © OpenStreetMap contributors for the crossing and approaches, ways 563093104, 1101322464, 1101322465 and 1455272711. The 6.24 m clearance to the walking surface, rail profiles and school garden stair dimensions are design estimates. The panel above traffic uses original decoration.


### Leo Street below Kond

Leo and Paronyan links 19 comparisons to Google Maps panoramas. Street views guided the exterior colours, arches, balconies, awnings, glazing, porch and washing lines. The wall assignments on the slope near the stairs are approximate. The leafy bank obscures most lower floors. The new blocks at 44 and 48/1 use visual height estimates. The map attaches the restaurant to the 48/1 footprint. [Visit Yerevan](https://visityerevan.am/restaurants/details/106/en/) and [Spyur](https://www.spyur.am/en/companies/the-kond-house-home-restaurant/41212/) list The Kond House on Leo at 46. The in-game counter represents the neighbourhood and does not establish its exact door.


### Ararat and the courtyard in Kond

The Ararat view on the homepage is a render of the game. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). A June 2026 photograph by Юлия Лобачева in the [100 Years Kond listing](https://www.google.com/maps/place/100+Years+Kond/@40.1826546,44.5037619,17z/data=!4m6!3m5!1s0x406abd24a5edbb37:0xf1362aecf6d44f5e!8m2!3d40.1826546!4d44.5037619!16s%2Fg%2F11xsqj7rbv) informed the outdoor seating, old sewing table, roses and trellis. The game moves the garden furniture next to the counter. The façade is an interpretation. No source photo is included.


### Above the Cascade and Yeritasardakan

The upper lane comparisons link to Google Maps panoramas by Andrey Maznyak (December 2026) and Armenia360.org (2016 and 2017). The Isahakyan comparisons use Armenia360's July 2024 views of the kiosks and the buildings across the street. Each stop includes its reference link. The comparison pictures show the game. The game uses original geometry and lettering with building footprints from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The counter fittings, prices and menu are fictional. Some shops may have changed.

## Metro, station approaches and upper Cascade

Photo sources and scope for the three entrances, train and platform references, Northern Avenue shop fronts, hotel terrace, Cascade, Teryan and the additional construction outlines. The street panoramas and linked venue images are visual references. The new screenshots show game geometry and local materials. The original train audio uses synthesized tones and filtered noise. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).

Proshyan Street uses July 2024 panoramas by Armenia360 on Google Maps as visual references for original game geometry. The linked comparison images are game captures.

Demirchyan and Paronyan uses street photographs published on Wikimedia Commons and July 2024 views by Armenia360 on Google Maps. These references informed the modelling. All comparison images are renders from the game.

## Paronyan and the edge of Kond

The street studies use [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) for the building outlines and Armenia360 panoramas on Google Maps from July 2024 for the visible exteriors. Each comparison links to its reference. The game and gallery contain original geometry and game renders.

## Lower Paronyan and missions

Street references for the lower bend include Google Maps panoramas and the eleven OpenStreetMap outlines. The façades are original geometry. Menu pictures and the wedding card use game renders. Street photographs are linked for comparison only.

## Paronyan and Dzorapi

The street notes link the individual OpenStreetMap outlines and the Google Maps panoramas credited to Armenia360. [Parajanov Club House](https://parajanov.am/gallery) and the [floor selector](https://parajanov.am/floorplans) informed the tower's silhouette and levels. The building meshes and illustrated hoarding are original game artwork. The gallery contains game screenshots.

## Simeon Yerevantsi and Rustaveli

The six comparisons link to street views on Google Maps and Yandex Maps. [Armenian Public Television](https://1tv.am/hy/video/93162) shows the materials along the lane. The game uses modelled details and the existing material atlas. The street photographs and TV footage are external references.

## Israyelyan and Dzorapi

The street notes list the OpenStreetMap outlines and panorama directions. The [gorge photograph](https://domophoto.ru/photo/335695/?vid=403053) by TORMOZZ, dated 10 October 2021, shows both Israyelyan apartment buildings. Other references include panoramas by Armenia360.org, Artsrun Arshakyan and Arthur Petrosyan, Elite Group’s [Dzorap 40](https://elitegroup.am/en/projects/6/) and [Dzorap 2](https://elitegroup.am/en/projects/23/) project photographs and [the demolition report](https://oragir.news/hy/material/2024/09/27/130931). External photographs are linked for reference. The comparison images are game renders.

## Close-up characters

The packed face and neck in `src/portraitRings.json` adapt the [MakeHuman HM08 mesh](https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/3dobjs/base.obj) and [young adult target](https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/targets/macrodetails/caucasian-female-young.target) from the MakeHuman community under [CC0](https://github.com/makehumancommunity/makehuman/blob/master/LICENSE.md). The offline bake extracts the head, subdivides and reshapes the surface, and quantizes it. To rebuild, follow the source notes in `tools/bake-portraits.py` and run `python3 tools/bake-portraits.py <asset-directory>` with NumPy. The game needs only the packed file. The eyes, hair guides, expression controls and jewellery are authored in the game.

## Komitas Avenue in Arabkir

The extension uses the same [OpenStreetMap contributors’ data](https://www.openstreetmap.org/copyright) and ODbL terms described above. Visual references for original game geometry include a [residential street view](https://www.real-estate.am/prp/bnakaran/gnel/yerevan/arabkir/komitas-avenue/2-senyakanoc/406961), [the shopping row](https://aparto.am/am/4-room-apartment-on-komitas-avenue/5131) and [a newer apartment block](https://www.list.am/item/20847845). The shop signs and balconies include invented details.

## Northern Avenue street album

Pavel is the Northern Avenue photographer in the game. The following real photographs are credited to their creators. The player displays the original Wikimedia Commons previews with captions. Each image retains its own terms.

- [Vernissage Armenia.jpg](https://commons.wikimedia.org/wiki/File:Vernissage_Armenia.jpg) by Armenak Margarian. [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Game caption “At the stall”.
- [Rain Never Disturbs Yerevan Wine Days.jpg](https://commons.wikimedia.org/wiki/File:Rain_Never_Disturbs_Yerevan_Wine_Days.jpg) by Bogossi Production. [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Game caption “Rain on Saryan”.
- [Musica tradicional armenia en Yerevan.JPG](https://commons.wikimedia.org/wiki/File:Musica_tradicional_armenia_en_Yerevan.JPG) by Wiquijote. Public domain. Game caption “One more song”.
- [Roundelay on Saryan Street on Yerevan Wine Days.jpg](https://commons.wikimedia.org/wiki/File:Roundelay_on_Saryan_Street_on_Yerevan_Wine_Days.jpg) by Bogossi Production. [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Game caption “Join the circle”.
- [Good Mood on Yerevan Wine Days.jpg](https://commons.wikimedia.org/wiki/File:Good_Mood_on_Yerevan_Wine_Days.jpg) by Bogossi Production. [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Game caption “Wine Days, between showers”.
- [Yerevan Wine Days Visitors.jpg](https://commons.wikimedia.org/wiki/File:Yerevan_Wine_Days_Visitors.jpg) by Bogossi Production. [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Game caption “The last dance”.

Armen and Pavel appear with permission in the live game. Their supplied portraits are excluded from the source distribution, which uses fictional faces.

## Nardi and the wedding

The short and long games use [USBGF rules](https://usbgf.org/backgammon-basics-how-to-play/) and the [Nardy Union description of long nardy](https://nardyunion.com/en/learn/how-to-play-long-nardy). They are single games with no wagering or doubling cube.

The wedding uses excerpts from public folk dance performances in Yerevan. The musicians are not individually identified in these listings. The recording credits belong to the people who captured the performances. The project has permission to use these excerpts in the game. Check the terms of the underlying music before reusing the recordings elsewhere.

- **Քոչարի · Kochari** (`yard-dance.mp3`) plays on the dance floor at Dvin. [Danse arménienne, rue Tamanian, Erevan, July 2017](https://commons.wikimedia.org/wiki/File:Danse_arm%C3%A9nienne_-_rue_Tamanian_%C3%A0_Erevan_(Arm%C3%A9nie)_en_juillet_2017.webm) was recorded by Benoît Prieur and catalogued under Kochari. [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).
- **Կոմիտասի շորոր · Komitasi Shoror** (`wedding-ride.mp3`) plays during Wedding Express. [Komitasi Shoror Dance at Cascade](https://commons.wikimedia.org/wiki/File:Komitasi_Shoror_Dance_at_Cascade.webm) was recorded by Avetisyan Ani. The recording and the adapted audio are shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The backing music closely matches the version credited to the Karin Ensemble in [Ergir’s Komitasi Shoror listing](https://ergir.am/par_2/).
- **Փափուռի · Papuri** (`papuri.mp3`) follows Ververi on the drive. Avetisyan Ani recorded [Papuri Dance at Cascade](https://commons.wikimedia.org/wiki/File:Papuri_Dance_at_Cascade.webm) on 26 September 2025. The recording and this edit are shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The backing music closely matches the version credited to the Karin Ensemble in [Ergir’s Papuri listing](https://ergir.am/par_3/).
- **Mayroke** (`mayroke.mp3`) opens Wedding Express and plays when the couple cuts the cake. T.Madoyan recorded [Armenian folk dance Mayroke in Motion](https://commons.wikimedia.org/wiki/File:Armenian_folk_dance_Mayroke_in_Motion.webm) on 27 August 2021. The recording and this edit are shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- Ververi (`ververi.mp3`) follows Mayroke. The car plays four dance recordings from Cascade. The solo dhol performance remains on Yerevan FM and at the arena.

The game includes the edited audio. To reproduce the edits with FFmpeg, run `node tools/wedding-score.mjs tamanyan.webm shoror.webm` for the two measured cuts. For the other ten tracks, place the originals linked above under their Wikimedia Commons filenames in a separate directory, then run `python3 tools/music-edits.py /path/to/originals`. The script checks the source hashes and applies the excerpt times, EQ, levels, fades and MP3 settings. Only the edited audio goes into the player.

## Abovyan Street 20 and 22

The new ground floors in `src/living/streets/abovyan1.js` are original geometry, modelled after looking at two street views in Yandex Panoramas dated 2024. No picture and no data from Yandex is stored or distributed here. The street file says which parts were seen and which are guesses. Footprints and the shop Axis come from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The kinds of two shops without a name, a cocktail bar and a beauty salon, follow [Overture Maps Foundation](https://overturemaps.org) places data: the first from [Foursquare](https://opensource.foursquare.com/places-notice-txt/) under [Apache 2.0](https://www.apache.org/licenses/LICENSE-2.0), the second from Meta under [CDLA Permissive 2.0](https://cdla.dev/permissive-2-0/). Shop names belong to their owners and only describe the street.

## Shop names from open data

84 of the shop and café names in the centre come from the [Overture Maps Foundation](https://overturemaps.org), places data accessed 25 December 2026, with data from [Meta](https://about.meta.com/) under the [Community Data License Agreement, Permissive 2.0](https://cdla.dev/permissive-2-0/). We picked places whose address or position agrees with a house in the game, shortened some names to what a sign would say, and chose window pictures, widths and colours ourselves. The fronts are not copies of the real ones. Overture's record id and the source stand in every row of `src/openPlaces.json`.

## Photographs behind the rebuilt houses

The houses in `src/living/streets/` are original geometry and drawing. These photographs from [Wikimedia Commons](https://commons.wikimedia.org/) were looked at for shapes, colours and numbers of windows. None of them is part of the game. Each street file says what is a guess.

- `abovyanhouse3.js`: [3 Abovyan Street in Yerevan - 2021-12-03 - f1](https://commons.wikimedia.org/wiki/File:3_Abovyan_Street_in_Yerevan_-_2021-12-03_-_f1.jpg), [3 Abovyan Street in Yerevan - 2021-12-03 - f2](https://commons.wikimedia.org/wiki/File:3_Abovyan_Street_in_Yerevan_-_2021-12-03_-_f2.jpg), [3 Abovyan Street in Yerevan - 2021-12-03 - f3](https://commons.wikimedia.org/wiki/File:3_Abovyan_Street_in_Yerevan_-_2021-12-03_-_f3.jpg), [3 Abovyan Street in Yerevan - 2021-12-03 - f4](https://commons.wikimedia.org/wiki/File:3_Abovyan_Street_in_Yerevan_-_2021-12-03_-_f4.jpg), [3 Abovyan Street in Yerevan - 2021-12-03 - f5](https://commons.wikimedia.org/wiki/File:3_Abovyan_Street_in_Yerevan_-_2021-12-03_-_f5.jpg) by Александр Сигачёв, CC BY-SA 4.0; [Door of AOKS building](https://commons.wikimedia.org/wiki/File:Door_of_AOKS_building.jpg) by Armineaghayan, CC BY-SA 4.0; [Eta skulptaĵo sur muro de domo en Erevano](https://commons.wikimedia.org/wiki/File:Eta_skulpta%C4%B5o_sur_muro_de_domo_en_Erevano.jpg) by RG72, CC BY-SA 4.0; [Yerevan - July 2017 - various topics - 31](https://commons.wikimedia.org/wiki/File:Yerevan_-_July_2017_-_various_topics_-_31.JPG), [Yerevan - July 2017 - various topics - 32](https://commons.wikimedia.org/wiki/File:Yerevan_-_July_2017_-_various_topics_-_32.JPG), [Yerevan - July 2017 - various topics - 33](https://commons.wikimedia.org/wiki/File:Yerevan_-_July_2017_-_various_topics_-_33.JPG) by Benoît Prieur, CC0; [Abovyan str. AOKS 01](https://commons.wikimedia.org/wiki/File:Abovyan_str._AOKS_01.JPG), [Abovyan str. AOKS 02](https://commons.wikimedia.org/wiki/File:Abovyan_str._AOKS_02.JPG), [Abovyan str. AOKS 03](https://commons.wikimedia.org/wiki/File:Abovyan_str._AOKS_03.JPG), [Abovyan str. AOKS 04](https://commons.wikimedia.org/wiki/File:Abovyan_str._AOKS_04.jpg), [Abovyan str. AOKS 05](https://commons.wikimedia.org/wiki/File:Abovyan_str._AOKS_05.JPG) by 23artashes, CC BY-SA 4.0
- `abovyanhouse12.js`: [Abovyan Street 12 - 2021-12-03 - f1](https://commons.wikimedia.org/wiki/File:Abovyan_Street_12_-_2021-12-03_-_f1.jpg), [Abovyan 12](https://commons.wikimedia.org/wiki/File:Abovyan_12.jpg), [Abovyan Street 12 - 2021-12-03 - f2](https://commons.wikimedia.org/wiki/File:Abovyan_Street_12_-_2021-12-03_-_f2.jpg) by Александр Сигачёв, CC BY-SA 4.0; [Dalan Restaurant - 1](https://commons.wikimedia.org/wiki/File:Dalan_Restaurant_-_1.JPG), [Yerevan - July 2017 - various topics - 13](https://commons.wikimedia.org/wiki/File:Yerevan_-_July_2017_-_various_topics_-_13.JPG), [Yerevan - July 2017 - various topics - 32](https://commons.wikimedia.org/wiki/File:Yerevan_-_July_2017_-_various_topics_-_32.JPG) by Benoît Prieur, CC0
- `abovyanhouse9.js`: [Abovyan Street 9 - 2021-12-03 - f1](https://commons.wikimedia.org/wiki/File:Abovyan_Street_9_-_2021-12-03_-_f1.jpg), [Abovyan Street 9 - 2021-12-03 - f2](https://commons.wikimedia.org/wiki/File:Abovyan_Street_9_-_2021-12-03_-_f2.jpg) by Александр Сигачёв, CC BY-SA 4.0; [Yerevan - July 2017 - various topics - 34](https://commons.wikimedia.org/wiki/File:Yerevan_-_July_2017_-_various_topics_-_34.JPG), [Yerevan - July 2017 - various topics - 36](https://commons.wikimedia.org/wiki/File:Yerevan_-_July_2017_-_various_topics_-_36.JPG) by Benoît Prieur, CC0
- `tumanyanhouse211.js`: [Tumanyan Street 21-1 - 2021-12-03](https://commons.wikimedia.org/wiki/File:Tumanyan_Street_21-1_-_2021-12-03.jpg) by Александр Сигачёв, CC BY-SA 4.0
- `mashtotscorner40.js`: [Hin Yerevantsu Street, 47A](https://commons.wikimedia.org/wiki/File:Hin_Yerevantsu_Street,_47A.png) by Namastucci, CC BY-SA 4.0
- `pushkinhouse38.js`: [Yerevan - July 2017 - various topics - 74](https://commons.wikimedia.org/wiki/File:Yerevan_-_July_2017_-_various_topics_-_74.JPG), [Yerevan - July 2017 - various topics - 75](https://commons.wikimedia.org/wiki/File:Yerevan_-_July_2017_-_various_topics_-_75.JPG) by Benoît Prieur, CC0; [Yerevan, House of Araqel Afrikyan, arch. Mirzoyan V. - panoramio](https://commons.wikimedia.org/wiki/File:Yerevan,_House_of_Araqel_Afrikyan,_arch._Mirzoyan_V._-_panoramio.jpg) by vahemart, CC BY-SA 3.0
- `tumanyanhouse25.js`: [Tumanyan Street, Yerevan 18](https://commons.wikimedia.org/wiki/File:Tumanyan_Street,_Yerevan_18.jpg), [Tumanyan Street, Yerevan 19](https://commons.wikimedia.org/wiki/File:Tumanyan_Street,_Yerevan_19.jpg), [Tumanyan Street, Yerevan 20](https://commons.wikimedia.org/wiki/File:Tumanyan_Street,_Yerevan_20.jpg), [Tumanyan Street, Yerevan 21](https://commons.wikimedia.org/wiki/File:Tumanyan_Street,_Yerevan_21.jpg), [Tumanyan Street, Yerevan 22](https://commons.wikimedia.org/wiki/File:Tumanyan_Street,_Yerevan_22.jpg), [Tumanyan Street, Yerevan 23](https://commons.wikimedia.org/wiki/File:Tumanyan_Street,_Yerevan_23.jpg), [Tumanyan Street, Yerevan 24](https://commons.wikimedia.org/wiki/File:Tumanyan_Street,_Yerevan_24.jpg), [Tumanyan Street, Yerevan 25](https://commons.wikimedia.org/wiki/File:Tumanyan_Street,_Yerevan_25.jpg), [Tumanyan Street, Yerevan 26](https://commons.wikimedia.org/wiki/File:Tumanyan_Street,_Yerevan_26.jpg), [Tumanyan Street, Yerevan 27](https://commons.wikimedia.org/wiki/File:Tumanyan_Street,_Yerevan_27.jpg), [Tumanyan Street, Yerevan 28](https://commons.wikimedia.org/wiki/File:Tumanyan_Street,_Yerevan_28.jpg), [Tumanyan Street, Yerevan 29](https://commons.wikimedia.org/wiki/File:Tumanyan_Street,_Yerevan_29.jpg), [Tumanyan Street, Yerevan 30](https://commons.wikimedia.org/wiki/File:Tumanyan_Street,_Yerevan_30.jpg), [Tumanyan Street, Yerevan 31](https://commons.wikimedia.org/wiki/File:Tumanyan_Street,_Yerevan_31.jpg), [Tumanyan Street, Yerevan 32](https://commons.wikimedia.org/wiki/File:Tumanyan_Street,_Yerevan_32.jpg), [Tumanyan Street, Yerevan 33](https://commons.wikimedia.org/wiki/File:Tumanyan_Street,_Yerevan_33.jpg), [Tumanyan Street, Yerevan 34](https://commons.wikimedia.org/wiki/File:Tumanyan_Street,_Yerevan_34.jpg), [Tumanyan Street, Yerevan 36](https://commons.wikimedia.org/wiki/File:Tumanyan_Street,_Yerevan_36.jpg), [Tumanyan Street, Yerevan 37](https://commons.wikimedia.org/wiki/File:Tumanyan_Street,_Yerevan_37.jpg) by 23artashes, CC BY-SA 4.0
- `mashtotshouse36.js`: [Pushkin Street, 35](https://commons.wikimedia.org/wiki/File:Pushkin_Street,_35.png), [Pushkin Street in Yerevan](https://commons.wikimedia.org/wiki/File:Pushkin_Street_in_Yerevan.png) by Namastucci, CC BY-SA 4.0
- `abovyanhouse8.js`: [8 Abovyan str. Yerevan 01](https://commons.wikimedia.org/wiki/File:8_Abovyan_str._Yerevan_01.jpg), [8 Abovyan str. Yerevan 02](https://commons.wikimedia.org/wiki/File:8_Abovyan_str._Yerevan_02.jpg), [8 Abovyan str. Yerevan 03](https://commons.wikimedia.org/wiki/File:8_Abovyan_str._Yerevan_03.jpg), [8 Abovyan str. Yerevan 04](https://commons.wikimedia.org/wiki/File:8_Abovyan_str._Yerevan_04.jpg), [8 Abovyan str. Yerevan 05](https://commons.wikimedia.org/wiki/File:8_Abovyan_str._Yerevan_05.jpg), [8 Abovyan str. Yerevan 06](https://commons.wikimedia.org/wiki/File:8_Abovyan_str._Yerevan_06.jpg), [8 Abovyan str. Yerevan 07](https://commons.wikimedia.org/wiki/File:8_Abovyan_str._Yerevan_07.jpg), [8 Abovyan str. Yerevan 08](https://commons.wikimedia.org/wiki/File:8_Abovyan_str._Yerevan_08.jpg), [8 Abovyan str. Yerevan 10](https://commons.wikimedia.org/wiki/File:8_Abovyan_str._Yerevan_10.JPG), [8 Abovyan str. Yerevan 11](https://commons.wikimedia.org/wiki/File:8_Abovyan_str._Yerevan_11.jpg), [8 Abovyan str. Yerevan 12](https://commons.wikimedia.org/wiki/File:8_Abovyan_str._Yerevan_12.jpg) by 23artashes, CC BY-SA 4.0; [Abovyan 8 Entrance](https://commons.wikimedia.org/wiki/File:Abovyan_8_Entrance.JPG) by Pandukht, CC BY-SA 4.0
- `abovyanhouse10.js`: [The Abovyan street in Yerevan, Armenia 2025](https://commons.wikimedia.org/wiki/File:The_Abovyan_street_in_Yerevan,_Armenia_2025.jpg) by Դանիէլ, CC0; [Yerevan - July 2017 - various topics - 13](https://commons.wikimedia.org/wiki/File:Yerevan_-_July_2017_-_various_topics_-_13.JPG) by Benoît Prieur, CC0; [Abovyan 12](https://commons.wikimedia.org/wiki/File:Abovyan_12.jpg) by Александр Сигачёв, CC BY-SA 4.0; [Բնակելի տուն Գրիգոր Ամիրյանի, ArmAg](https://commons.wikimedia.org/wiki/File:%D4%B2%D5%B6%D5%A1%D5%AF%D5%A5%D5%AC%D5%AB_%D5%BF%D5%B8%D6%82%D5%B6_%D4%B3%D6%80%D5%AB%D5%A3%D5%B8%D6%80_%D4%B1%D5%B4%D5%AB%D6%80%D5%B5%D5%A1%D5%B6%D5%AB,_ArmAg.JPG) by Armineaghayan, CC BY-SA 4.0
- `abovyanhouse31.js`: [Աբովյան 31, բնակելի շենք (1)](https://commons.wikimedia.org/wiki/File:%D4%B1%D5%A2%D5%B8%D5%BE%D5%B5%D5%A1%D5%B6_31,_%D5%A2%D5%B6%D5%A1%D5%AF%D5%A5%D5%AC%D5%AB_%D5%B7%D5%A5%D5%B6%D6%84_(1).JPG), [Աբովյան 31, բնակելի շենք (2)](https://commons.wikimedia.org/wiki/File:%D4%B1%D5%A2%D5%B8%D5%BE%D5%B5%D5%A1%D5%B6_31,_%D5%A2%D5%B6%D5%A1%D5%AF%D5%A5%D5%AC%D5%AB_%D5%B7%D5%A5%D5%B6%D6%84_(2).JPG), [Աբովյան 31, բնակելի շենք](https://commons.wikimedia.org/wiki/File:%D4%B1%D5%A2%D5%B8%D5%BE%D5%B5%D5%A1%D5%B6_31,_%D5%A2%D5%B6%D5%A1%D5%AF%D5%A5%D5%AC%D5%AB_%D5%B7%D5%A5%D5%B6%D6%84.JPG), [Աբովյան փող. 31, ArmAg (1)](https://commons.wikimedia.org/wiki/File:%D4%B1%D5%A2%D5%B8%D5%BE%D5%B5%D5%A1%D5%B6_%D6%83%D5%B8%D5%B2._31,_ArmAg_(1).JPG), [Աբովյան փող. 31, ArmAg](https://commons.wikimedia.org/wiki/File:%D4%B1%D5%A2%D5%B8%D5%BE%D5%B5%D5%A1%D5%B6_%D6%83%D5%B8%D5%B2._31,_ArmAg.JPG), [Բնակելի տուն, Աբովյան 31, ArmAg (1)](https://commons.wikimedia.org/wiki/File:%D4%B2%D5%B6%D5%A1%D5%AF%D5%A5%D5%AC%D5%AB_%D5%BF%D5%B8%D6%82%D5%B6,_%D4%B1%D5%A2%D5%B8%D5%BE%D5%B5%D5%A1%D5%B6_31,_ArmAg_(1).jpg), [Բնակելի տուն, Աբովյան 31, ArmAg (2)](https://commons.wikimedia.org/wiki/File:%D4%B2%D5%B6%D5%A1%D5%AF%D5%A5%D5%AC%D5%AB_%D5%BF%D5%B8%D6%82%D5%B6,_%D4%B1%D5%A2%D5%B8%D5%BE%D5%B5%D5%A1%D5%B6_31,_ArmAg_(2).jpg), [Բնակելի տուն, Աբովյան 31, ArmAg (3)](https://commons.wikimedia.org/wiki/File:%D4%B2%D5%B6%D5%A1%D5%AF%D5%A5%D5%AC%D5%AB_%D5%BF%D5%B8%D6%82%D5%B6,_%D4%B1%D5%A2%D5%B8%D5%BE%D5%B5%D5%A1%D5%B6_31,_ArmAg_(3).jpg), [Բնակելի տուն, Աբովյան 31, ArmAg](https://commons.wikimedia.org/wiki/File:%D4%B2%D5%B6%D5%A1%D5%AF%D5%A5%D5%AC%D5%AB_%D5%BF%D5%B8%D6%82%D5%B6,_%D4%B1%D5%A2%D5%B8%D5%BE%D5%B5%D5%A1%D5%B6_31,_ArmAg.jpg) by Armineaghayan, CC BY-SA 4.0
- `mashtotshouse9.js`: [Mashtots ave N nine 01](https://commons.wikimedia.org/wiki/File:Mashtots_ave_N_nine_01.jpg), [Mashtots ave N nine 02](https://commons.wikimedia.org/wiki/File:Mashtots_ave_N_nine_02.JPG), [Mashtots ave N nine 03](https://commons.wikimedia.org/wiki/File:Mashtots_ave_N_nine_03.JPG), [Mashtots ave N nine 04](https://commons.wikimedia.org/wiki/File:Mashtots_ave_N_nine_04.JPG), [Mashtots ave N nine 05](https://commons.wikimedia.org/wiki/File:Mashtots_ave_N_nine_05.JPG), [Mashtots ave N nine 06](https://commons.wikimedia.org/wiki/File:Mashtots_ave_N_nine_06.JPG), [Mashtots ave N nine 07](https://commons.wikimedia.org/wiki/File:Mashtots_ave_N_nine_07.JPG), [Mashtots ave N nine 08](https://commons.wikimedia.org/wiki/File:Mashtots_ave_N_nine_08.JPG), [Mashtots ave N nine 09](https://commons.wikimedia.org/wiki/File:Mashtots_ave_N_nine_09.JPG), [Mashtots ave N nine 10](https://commons.wikimedia.org/wiki/File:Mashtots_ave_N_nine_10.jpg), [Mashtots ave N nine 15](https://commons.wikimedia.org/wiki/File:Mashtots_ave_N_nine_15.jpg), [Mashtots ave N nine 30](https://commons.wikimedia.org/wiki/File:Mashtots_ave_N_nine_30.jpg) by 23artashes, CC BY-SA 4.0; [Mashtots ave N9 - 2021-12-04 - f1](https://commons.wikimedia.org/wiki/File:Mashtots_ave_N9_-_2021-12-04_-_f1.jpg), [Mashtots ave N9 - 2021-12-04 - f2](https://commons.wikimedia.org/wiki/File:Mashtots_ave_N9_-_2021-12-04_-_f2.jpg) by Александр Сигачёв, CC BY-SA 4.0
- `nalbandyanhouse46.js`: [Nalbandyan Street in Yerevan](https://commons.wikimedia.org/wiki/File:Nalbandyan_Street_in_Yerevan.jpg) by Preacher lad, CC BY-SA 4.0; [Nalbandyan street, Yerevan 04](https://commons.wikimedia.org/wiki/File:Nalbandyan_street,_Yerevan_04.jpg), [Nalbandyan street, Yerevan 05](https://commons.wikimedia.org/wiki/File:Nalbandyan_street,_Yerevan_05.jpg), [Nalbandyan street, Yerevan 06](https://commons.wikimedia.org/wiki/File:Nalbandyan_street,_Yerevan_06.jpg), [Nalbandyan street, Yerevan 07](https://commons.wikimedia.org/wiki/File:Nalbandyan_street,_Yerevan_07.jpg), [Nalbandyan street, Yerevan 20](https://commons.wikimedia.org/wiki/File:Nalbandyan_street,_Yerevan_20.jpg), [Nalbandyan street, Yerevan 21](https://commons.wikimedia.org/wiki/File:Nalbandyan_street,_Yerevan_21.jpg), [Nalbandyan street, Yerevan 22](https://commons.wikimedia.org/wiki/File:Nalbandyan_street,_Yerevan_22.jpg), [Nalbandyan street, Yerevan 23](https://commons.wikimedia.org/wiki/File:Nalbandyan_street,_Yerevan_23.jpg) by 23artashes, CC BY-SA 4.0

## Photographs behind the rebuilt monuments

The Arno Babajanyan and Alexander Tamanyan monuments are original models, written as shapes in `tools/arno.py` and `tools/tamanyan.py`, which build `public/models/babajanyan.glb` and `public/models/tamanyan.glb`. These photographs from Wikimedia Commons were looked at for pose, proportions and colours, and points read from them by eye served to place the camera for comparison. No photograph is part of the game, and no photogrammetry was used.

- Arno Babajanyan (sculptor David Bejanyan): Arno Babajanian statue Yerevan, 9 May 2018, [01](https://commons.wikimedia.org/wiki/File:Arno_Babajanian_statue_Yerevan_-_2018-05-09_-_Andy_Mabbett_-_01.jpg), [02](https://commons.wikimedia.org/wiki/File:Arno_Babajanian_statue_Yerevan_-_2018-05-09_-_Andy_Mabbett_-_02.jpg), [03](https://commons.wikimedia.org/wiki/File:Arno_Babajanian_statue_Yerevan_-_2018-05-09_-_Andy_Mabbett_-_03.jpg), [04](https://commons.wikimedia.org/wiki/File:Arno_Babajanian_statue_Yerevan_-_2018-05-09_-_Andy_Mabbett_-_04.jpg), [05](https://commons.wikimedia.org/wiki/File:Arno_Babajanian_statue_Yerevan_-_2018-05-09_-_Andy_Mabbett_-_05.jpg), [06](https://commons.wikimedia.org/wiki/File:Arno_Babajanian_statue_Yerevan_-_2018-05-09_-_Andy_Mabbett_-_06.jpg), [07](https://commons.wikimedia.org/wiki/File:Arno_Babajanian_statue_Yerevan_-_2018-05-09_-_Andy_Mabbett_-_07.jpg), [08](https://commons.wikimedia.org/wiki/File:Arno_Babajanian_statue_Yerevan_-_2018-05-09_-_Andy_Mabbett_-_08.jpg), [09](https://commons.wikimedia.org/wiki/File:Arno_Babajanian_statue_Yerevan_-_2018-05-09_-_Andy_Mabbett_-_09.jpg), [10](https://commons.wikimedia.org/wiki/File:Arno_Babajanian_statue_Yerevan_-_2018-05-09_-_Andy_Mabbett_-_10.jpg), [11](https://commons.wikimedia.org/wiki/File:Arno_Babajanian_statue_Yerevan_-_2018-05-09_-_Andy_Mabbett_-_11.jpg), [12](https://commons.wikimedia.org/wiki/File:Arno_Babajanian_statue_Yerevan_-_2018-05-09_-_Andy_Mabbett_-_12.jpg), [13](https://commons.wikimedia.org/wiki/File:Arno_Babajanian_statue_Yerevan_-_2018-05-09_-_Andy_Mabbett_-_13.jpg), [14](https://commons.wikimedia.org/wiki/File:Arno_Babajanian_statue_Yerevan_-_2018-05-09_-_Andy_Mabbett_-_14.jpg), [15](https://commons.wikimedia.org/wiki/File:Arno_Babajanian_statue_Yerevan_-_2018-05-09_-_Andy_Mabbett_-_15.jpg), [16](https://commons.wikimedia.org/wiki/File:Arno_Babajanian_statue_Yerevan_-_2018-05-09_-_Andy_Mabbett_-_16.jpg), [17](https://commons.wikimedia.org/wiki/File:Arno_Babajanian_statue_Yerevan_-_2018-05-09_-_Andy_Mabbett_-_17.jpg), [18](https://commons.wikimedia.org/wiki/File:Arno_Babajanian_statue_Yerevan_-_2018-05-09_-_Andy_Mabbett_-_18.jpg), [19](https://commons.wikimedia.org/wiki/File:Arno_Babajanian_statue_Yerevan_-_2018-05-09_-_Andy_Mabbett_-_19.jpg), [20](https://commons.wikimedia.org/wiki/File:Arno_Babajanian_statue_Yerevan_-_2018-05-09_-_Andy_Mabbett_-_20.jpg), [21](https://commons.wikimedia.org/wiki/File:Arno_Babajanian_statue_Yerevan_-_2018-05-09_-_Andy_Mabbett_-_21.jpg), [22](https://commons.wikimedia.org/wiki/File:Arno_Babajanian_statue_Yerevan_-_2018-05-09_-_Andy_Mabbett_-_22.jpg) by Andy Mabbett, CC BY-SA 4.0; [Arno Babajanian, Yerevan, June 2016](https://commons.wikimedia.org/wiki/File:Arno_Babajanian,_Yerevan,_June_2016.jpg) by Dmitry Karyshev, CC BY 2.0; [Arno Babajanian's Iconic Profile - panoramio](https://commons.wikimedia.org/wiki/File:Arno_Babajanian%27s_Iconic_Profile_-_panoramio.jpg) by Art Anderson, CC BY-SA 3.0; [Statue d'Arno Babadjanian (Erevan)](https://commons.wikimedia.org/wiki/File:Statue_d%27Arno_Babadjanian_(Erevan).JPG) by Benoît Prieur, CC0
- Alexander Tamanyan (sculptor Artashes Hovsepyan, architect S. Petrosyan): Alexander Tamanyan monument, Yerevan, [01](https://commons.wikimedia.org/wiki/File:Alexander_Tamanyan_monument,_Yerevan_01.jpg), [02](https://commons.wikimedia.org/wiki/File:Alexander_Tamanyan_monument,_Yerevan_02.jpg), [03](https://commons.wikimedia.org/wiki/File:Alexander_Tamanyan_monument,_Yerevan_03.jpg), [04](https://commons.wikimedia.org/wiki/File:Alexander_Tamanyan_monument,_Yerevan_04.jpg), [05](https://commons.wikimedia.org/wiki/File:Alexander_Tamanyan_monument,_Yerevan_05.jpg), [08](https://commons.wikimedia.org/wiki/File:Alexander_Tamanyan_monument,_Yerevan_08.jpg), [09](https://commons.wikimedia.org/wiki/File:Alexander_Tamanyan_monument,_Yerevan_09.jpg), [11](https://commons.wikimedia.org/wiki/File:Alexander_Tamanyan_monument,_Yerevan_11.jpg), [13](https://commons.wikimedia.org/wiki/File:Alexander_Tamanyan_monument,_Yerevan_13.jpg), [14](https://commons.wikimedia.org/wiki/File:Alexander_Tamanyan_monument,_Yerevan_14.jpg), [15](https://commons.wikimedia.org/wiki/File:Alexander_Tamanyan_monument,_Yerevan_15.jpg), [16](https://commons.wikimedia.org/wiki/File:Alexander_Tamanyan_monument,_Yerevan_16.jpg), [17](https://commons.wikimedia.org/wiki/File:Alexander_Tamanyan_monument,_Yerevan_17.jpg) by 23artashes, CC BY-SA 4.0; [2014 Erywań, Pomnik Aleksandra Tamaniana (01)](https://commons.wikimedia.org/wiki/File:2014_Erywa%C5%84,_Pomnik_Aleksandra_Tamaniana_(01).jpg) by Marcin Konsek, CC BY-SA 4.0
- The tower at Khanjyan 9/3 and the houses in `src/living/streets/firdusi1.js` are original geometry, modelled after looking at street views in Yandex Panoramas dated 2024. No picture and no data from Yandex is stored or distributed here. The outlines and addresses are from OpenStreetMap. Each file says what is a guess.
