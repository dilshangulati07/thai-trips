# Thai Trips

Every way between any two places in Thailand, on one page: all 77 provinces plus 5,169 districts, sub-districts, towns, islands and beaches you can search by name in English or Thai.

- **Trains**: State Railway of Thailand timetable with every class (sleepers, 2nd and 3rd class), its fare and the days it runs, including the weekend-only excursion trains to Kanchanaburi, Hua Hin and Pattaya.
- **Buses with times**: named operators on the busy routes (Nakhonchai Air, Sombat Tour, GreenBus, Roong Reuang, Lignite and more), with departures, times, prices and a link to where each was checked.
- **Every bus class**: 2nd class, 1st class, VIP 32 / Gold and VIP 24 / First class for any pair, with prices and times worked out from the road distance.
- **Minivans, shared shuttles and private cars**: what each costs and how long it takes, door to door. Distances are worked out to the exact place you pick, and coast-to-coast trips go round the Gulf through Bangkok.
- **Bus + boat** joint tickets to Koh Samui, Koh Phangan and Koh Tao.
- **Cafés at your destination** from [Kafé Thailand](https://kafe-thailand.pages.dev), and links to [Metro Buddy](https://metro-buddy.pages.dev) for getting to Bangkok's stations and bus terminals.

Live: https://thai-trips.pages.dev · English and Thai.

## Data

| File | What it holds |
|---|---|
| `tools/provinces.txt` | 77 provinces: names, region, position, road km from Bangkok, Bangkok terminal, stations |
| `tools/trains.txt` | 61 SRT trains with every stop, time and running days |
| `data/places.json` | 5,169 districts, sub-districts, towns, islands and beaches from Wikidata (CC0), built from `tools/places-wikidata.json.gz` |
| `img/photos/` | destination photos from Wikimedia Commons, resized; each is credited on the page with its author and licence |
| `tools/services.txt` | named buses, vans, shuttles, private transfers and bus + boat tickets, each with its source |
| `tools/cafes.json` | café picks per province, from Kafé Thailand |

`node tools/build.mjs` turns them into `data/trips.json`. `node tests/run.mjs` checks the planner.

Estimates are calibrated on published fares (December 2026): Bangkok to Chiang Mai buses run about 600 to 1,016 baht by class, minivans about 1.15 baht a km, private cars about 500 baht plus 8.5 baht a km. The page marks every estimate with "about".

## Hosting

Plain HTML, CSS and JavaScript on Cloudflare Pages: no build step, no framework.

Built by **Dilshan Gulati** · [Portfolio](https://dilshangulati.pages.dev)
