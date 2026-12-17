# Public coverage API

**What can someone check without running the website?**

[Browse the API](https://open-effort.wavy-pig-4131.chatgpt.site/journalism.html#api) · [Index](https://open-effort.wavy-pig-4131.chatgpt.site/api/v1/index.json) · [Methods](METHODS.md)

Use an ordinary HTTPS GET. The resources are static UTF-8 JSON files with a versioned structure. No account or API key. The initial edition contains public listing metadata only. New editions require a reviewed data change and publication. There is no live broadcast ingestion, custom query endpoint or write API.

| Path under `/api/v1/` | Contents |
| --- | --- |
| [index.json](https://open-effort.wavy-pig-4131.chatgpt.site/api/v1/index.json) | Edition, relative resource paths and count definitions |
| [episodes.json](https://open-effort.wavy-pig-4131.chatgpt.site/api/v1/episodes.json) | Source links, original topic labels, selected credits, title and description tags, archives and term dictionary |
| [subjects/israel.json](https://open-effort.wavy-pig-4131.chatgpt.site/api/v1/subjects/israel.json) | One subject across all outlets and programmes, plus matching IDs |
| [outlets/al-jazeera-english.json](https://open-effort.wavy-pig-4131.chatgpt.site/api/v1/outlets/al-jazeera-english.json) | Dates, sample IDs and all subject counts for one outlet |
| [programmes/inside-story.json](https://open-effort.wavy-pig-4131.chatgpt.site/api/v1/programmes/inside-story.json) | The same breakdown within a single programme |
| [review-codes.json](https://open-effort.wavy-pig-4131.chatgpt.site/api/v1/review-codes.json) | Categories for private review files. No reviewer data is collected. |

Resolve paths against the index URL. Use the actual keys from the index. `version` identifies the schema and `snapshot` the compilation date. Pin a commit of this repository for reproducible work. For a cross-origin client where browser policy blocks a request, fetch the files server-side or serve a local copy. Do not rely on ordering within JSON objects.

## A reproducible example

This Python 3 example reads the subject record and calculates an outlet share. Compare with [the same filter in the explorer](https://open-effort.wavy-pig-4131.chatgpt.site/journalism.html?outlet=Al+Jazeera+English&place=Israel#compare).

```python
import json
from urllib.request import urlopen

base = "https://open-effort.wavy-pig-4131.chatgpt.site/api/v1/"

def get(path):
    with urlopen(base + path, timeout=15) as response:
        return json.load(response)

index = get("index.json")
result = get(index["subjects"]["Israel"])
assert result["snapshot"] == index["snapshot"]
outlet = next(row for row in result["outlets"] if row["name"] == "Al Jazeera English")
print(outlet["title"], outlet["both"], outlet["n"])
print(outlet["both"] / outlet["n"] if outlet["n"] else None)
```

`n` counts all eligible listings. `title` counts listings with the term in the title, `summary` in the description, and `both` in **either** field. Count an ID once even if it matches twice. The number in both fields together is `title + summary - both`. Counts from different places can overlap. An empty denominator has an undefined share. The pilot has no field for inferred intent, airtime or audience demand.

For custom comparisons, download `episodes.json` and filter `rows` by inclusive ISO date, outlet, programme, medium or explicit credit. Intersect your selected places with `title_places` and/or `summary_places`. [The same functions](site/media-core.mjs) power the page and the API build. CSV includes all listings within the filter, including non-matches, so the denominator travels with the data.

## Rebuild or mirror

Use Node 18 or later. No package installation is needed.

```sh
node scripts/build-api.mjs
node --test tests/*.test.mjs
python3 -m unittest test_contribute
python3 -m http.server 8000 --bind 127.0.0.1 --directory site
```

Open [journalism.html](http://127.0.0.1:8000/journalism.html). For corrections edit [the source data](data/episodes.json), regenerate, review the changed files including removed resources, and submit the changes together. The public Open Effort directory mirrors the contents of `site/` in its own `dist/`. Source links retain their publishers’ terms. Credit Open Effort and contributors under [the project licences](LICENSE).

## Community reports

The [Open Effort pilot](https://github.com/levyio/open-effort/blob/main/PILOT.md) serves provisional checks separately from the static v1 catalogue. Read [one suggested task](https://open-effort.wavy-pig-4131.chatgpt.site/api/v2/next?topic=Israel&minutes=3) before consulting [per-listing results](https://open-effort.wavy-pig-4131.chatgpt.site/api/v2/results?topic=Israel). Use the exact subject names from the dictionary. Join records using edition, subject and listing ID. A single answer stays hidden. Missing answers are unknown. Do not mix report counts with listing counts or overwrite the original data. The [public protocol](https://open-effort.wavy-pig-4131.chatgpt.site/open-effort.json) describes the response codes and private AI drafts.

## News by outlet base

[News JSON](https://open-effort.wavy-pig-4131.chatgpt.site/api/v1/news.json) · [Atlas](https://open-effort.wavy-pig-4131.chatgpt.site/news.html) · [Registry sources](data/news-outlets.json) · [Measurement guide](SCREENING.md)

Resolve `index.news` against the API index, or use the checked-in [news.json](site/api/v1/news.json). The stable path is `api/v1/news.json`. Read it with HTTP GET, no key. To reproduce a historical analysis, pin the same Git commit for all resources.

```python
import json
from urllib.request import urlopen

base = "https://open-effort.wavy-pig-4131.chatgpt.site/api/v1/"
with urlopen(base + "news.json", timeout=15) as response:
    news = json.load(response)
sample = news["subjects"]["Ukraine"]["both"]
print(news["snapshot"], sample["listings"], sample["outlets"])
by_base = {row["country"]: row for row in sample["by_base"]}
print(by_base.get("QA"))
```

- `directory` gives 249 two-letter country or territory codes and names. `outlets` gives the base, evidence and caveats for each service. The directory describes geography. National inventories remain incomplete.
- Each subject has `title`, `summary` and `both` results. Each result includes `listings` and `outlets` totals plus `by_base`. Each metric has `hits`, `n` and `pct` on a 0–100 scale. A missing base has no registered service. A null percentage has no observations. A measured zero requires a positive denominator.
- A listing matching in either or both fields counts once in `both`. Each outlet with any matching listing counts once among outlets with eligible listings. The pie splits matched and unmatched for one subject. Overlapping subjects cannot be added.
- Join `months[].ids` to `episodes.json` rows by `id`, then `outlet` to registry `name`. Months reflect observed dates only. For custom filters use [news-core.mjs](site/news-core.mjs). The CSV contains all eligible rows including non-matches.
- Review forms run locally. No viewing history or private review records enter this API. A reviewed edition changes only when the catalogue is rebuilt and published.

## Inventory and topic summaries

The GitHub edition adds two snapshot resources to the index. [inventory.json](site/api/v1/inventory.json) lists services, verification dates and measured capture where available. [patterns.json](site/api/v1/patterns.json) contains pooled and per-service records for each observed day, month and year. See [the definitions](PATTERNS.md).

Use the raw GitHub files from a common revision. For example, [download the current patterns](https://raw.githubusercontent.com/levyio/proportionate-journalism/main/site/api/v1/patterns.json). Hosted mirrors may lag this repository.

Filter `periods` by `outlet` (service ID or null for all) and `period` (YYYY-MM-DD, YYYY-MM or YYYY). Each row reports observed days, number of services, sample size and topic counts with listing IDs. Join IDs to `episodes.json`. A null topic is unresolved. A missing period has no observations. Never add pooled rows to their constituents.

## Reviewed volunteer series

[Daily JSON](site/api/v1/daily.json) · [Contribution and review steps](VOLUNTEER.md)

Use `index.daily`. Inspect `days` for evidence, scope, observed and expected totals, source time zones and review URLs. Join `periods[].topics[].ids` to this file’s `rows`. IDs identify rows within a revision. Null outlet means the pooled sample. `by_country` groups by service base. Empty results mean no accepted reports. Do not combine these observations with the pilot or treat changes in the contributor pool as editorial trends.

Each entry in `decisions` records a submission, revision, review, optional audit and inclusion status. Only accepted reports with no audit or a confirmed audit contribute to totals. [Review steps](VOLUNTEER.md#four-roles-one-evidence-trail).
