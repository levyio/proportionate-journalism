# World map sources

`site/news-world.json` lists 249 ISO 3166-1 country and territory codes. English names
and numeric code conversion use Node's built-in Intl (CLDR 48). The directory
is independent of the news sample. A place can have no sampled outlets.

The paths use the [Equal Earth projection](https://doi.org/10.1080/13658816.2018.1504949),
SVG viewBox `0 0 1000 500` and the even-odd fill rule. Each `x,y` is a label
anchor. The atlas omits five territories at this scale. Their paths are empty
and their approximate anchors mark Bouvet Island, Gibraltar, Atafu (Tokelau),
Funafuti (Tuvalu) and Midway (U.S. Outlying Islands). Small islands are simplified.

Made with [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/)
4.1.0, public domain, via [world-atlas](https://github.com/topojson/world-atlas)
2.0.2. This historical base map makes no claim about current sovereignty.
Some island groups were separated to match the directory. Northern Cyprus and
Somaliland use CY and SO for geographic lookup. Kosovo and the Siachen Glacier
lack separate ISO 3166-1 entries and their atlas shapes are left unassigned.

## Rebuild

Extract `countries-50m.json` from the [pinned archive](https://registry.npmjs.org/world-atlas/-/world-atlas-2.0.2.tgz)
and run the following in the repository root with the generator and Node
24.24.0. The generator verifies the input SHA-256. No download is needed
to use the checked-in map.

```sh
node scripts/build-world.mjs countries-50m.json > site/news-world.json
```

## world-atlas licence

```
Copyright 2013-2019 Michael Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.
```
