# Iceland in Numbers — Best National Statistics Site

[![make.fun](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/c/best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/xeraaGH/best-national-statistics-site-20261126-0539-e3/rank.svg)](https://make.fun/c/best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/xeraaGH/best-national-statistics-site-20261126-0539-e3/reward.svg)](https://make.fun/c/best-national-statistics-site-20261126-0539)

Entry #3 for the [make.fun bounty "Make the best national statistics site"](https://make.fun/c/best-national-statistics-site-20261126-0539): a working national statistics site for Iceland — "One island, measured."

Seven hash-routed pages (Overview, Population & Society, Energy & Climate, Economy, Regions & Towns, Data Explorer, Sources & Methods) with hand-written SVG charts, sortable tables, year selectors, a region selector and a GWh/% unit toggle. 33 indicators, every figure verified with its source and year (Statistics Iceland, Eurostat, IMF, World Bank, Icelandic Tourist Board, Icelandic Met Office, Orkustofnun).

Static files under `app/` — no build step, no network request, no library. First load: 6 files, 16,611 bytes gzip-9. `main.ts` hands the site in with the kit's `buildDossier`.
