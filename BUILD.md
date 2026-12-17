# Reproduce the news pilot

Use the same repository commit for the source, checked-in results and website. The pilot snapshot is dated 17 December 2026. Node 24 and Python 3 are sufficient for the offline build and checks. No external service, install, key, paid resource or database is required. The optional generator for rebuilding the map uses a separate pinned source documented in [WORLD.md](WORLD.md).

```sh
node scripts/build-api.mjs
node --test tests/*.test.mjs
python3 -m unittest test_contribute
git diff --exit-code -- site/api/v1
python3 -m http.server 8000 --bind 127.0.0.1 --directory site
```

Open [the atlas](http://127.0.0.1:8000/news.html) on that computer. The initial result should count Ukraine in 5 of 40 listings and 3 of 4 outlets. Try a base without listings, an October selection and title-only counts. Compare against [the API](API.md). For a clean checkout the generated JSON should remain byte-identical. An updated dataset may require a deliberate revision of the pilot checks.

The editable records are [episodes](data/episodes.json) and [outlet bases](data/news-outlets.json). Keep the original edition available through version history. Do not include full copyrighted articles, transcripts or private reviews. Original software uses GPL-3.0-only and original project content uses CC BY-SA 4.0. Keep map credits and third-party terms intact. External source checks require a connection. Local checks verify arithmetic and structure only.

[Report a failed reproduction](https://github.com/levyio/proportionate-journalism/issues/new?template=coverage.md) with the revision, environment, steps and expected and observed counts. Remove private data. Independent review remains pending.
