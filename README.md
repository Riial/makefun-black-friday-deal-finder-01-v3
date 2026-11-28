# FridayFinds — Black Friday Deal Radar

[![Black Friday Deal Finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/Riial/makefun-black-friday-deal-finder-01-v3/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/Riial/makefun-black-friday-deal-finder-01-v3/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

A static Black Friday deal finder: 104 deals at 12 stores, every price checked the morning of 29 Nov 2026 from the roundup named on each card. Each deal shows the product, store, sale price, usual price, discount, a store link, when it was checked and where the price was read — plus an honest signal (NEW LOW / STRONG / ROUTINE) with the reason for it.

What it does:

- Search by product or brand, filter by category, store, minimum discount and signal, sort by biggest discount, biggest saving, lowest or highest price.
- A compare page: 10 products sold at more than one store, with the cheapest price marked.
- A page per deal (`#/deal/<id>`) with the full evidence and the other stores' prices.
- Works on desktop and on a phone; no framework, no network requests, first load is four small files.

Run it:

```sh
node serve.ts        # http://localhost:8080
```

Hand it in:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots in `screenshots/` are real renders of this code: the full finder, the Tech category filtered and sorted by discount, the phone layout, and the compare page.
