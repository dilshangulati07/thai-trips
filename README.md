# Thai Trips

Every way between any two of Thailand's 77 provinces, on one page:

- **Trains**: State Railway of Thailand timetable with every class (sleepers, 2nd and 3rd class) and its fare.
- **Buses with times**: named operators on the busy routes (Nakhonchai Air, Sombat Tour, GreenBus, Roong Reuang, Lignite and more), with departures, times, prices and a link to where each was checked.
- **Every bus class**: 2nd class, 1st class, VIP 32 / Gold and VIP 24 / First class for any pair, with prices and times worked out from the road distance.
- **Minivans, shared shuttles and private cars**: what each costs and how long it takes, door to door.
- **Bus + boat** joint tickets to Koh Samui, Koh Phangan and Koh Tao.
- **Cafés at your destination** from [Kafé Thailand](https://kafe-thailand.pages.dev), and links to [Metro Buddy](https://metro-buddy.pages.dev) for getting to Bangkok's stations and bus terminals.

Live: https://thai-trips.pages.dev · English and Thai.

## Data

| File | What it holds |
|---|---|
| `tools/provinces.txt` | 77 provinces: names, region, position, road km from Bangkok, Bangkok terminal, stations |
| `tools/trains.txt` | 55 SRT trains with every stop and time |
| `tools/services.txt` | named buses, vans, shuttles, private transfers and bus + boat tickets, each with its source |
| `tools/cafes.json` | café picks per province, from Kafé Thailand |

`node tools/build.mjs` turns them into `data/trips.json`. `node tests/run.mjs` checks the planner.

Estimates are calibrated on published fares (December 2026): Bangkok to Chiang Mai buses run about 600 to 1,016 baht by class, minivans about 1.15 baht a km, private cars about 500 baht plus 8.5 baht a km. The page marks every estimate with "about".

## Hosting

Plain HTML, CSS and JavaScript on Cloudflare Pages: no build step, no framework.

Built by **Dilshan Gulati** · [Portfolio](https://dilshangulati.pages.dev)
