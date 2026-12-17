# What did the news cover today?

[Register one outlet](https://github.com/levyio/proportionate-journalism/issues/6) · [Tracker](OUTLETS.md) · [Daily, monthly and yearly results](DAILY.md)

## Start with five minutes

Pick one service you know. Check existing names, languages and aliases. Find its own website and one dated archive, feed or programme schedule. Record the service name, home base, intended audience, language, medium, public links and what you could verify today. A language edition with its own editorial output gets its own ID. Keep syndication, sister stations, relays and renamed brands linked in the note to avoid double counting.

[Submit one candidate](https://github.com/levyio/proportionate-journalism/issues/new?template=outlet.md) or hand those fields to a reviewer privately in plain text. An inaccessible archive can be a useful finding. No need to install anything or open a GitHub account to prepare a draft. The starter issue is a shared invitation. Each candidate gets a separate check.

## Tick off one step at a time

1. **Register.** Check duplicates and source provenance. A maintainer adds a stable ID and public evidence to [the log](data/outlet-log.json). Use the atlas country code for the service base. For a multilingual brand, specify the edition in the display name. Leave unsupported candidates in review. New services can join the inventory without entering the original pilot.
2. **Verify.** An independent reviewer checks the service and archive links. Record the date in `checked` and evidence in `check_note`. The field `updated` tracks edits to this record. Neither date is the publication date of the latest listing.
3. **Survey one day.** Choose the local date, time zone, edition, unit and exclusions first. Compare scheduled items or minutes against distinct items or minutes actually obtained. Add one record to `periods` with `date`, `unit`, `observed`, `expected` and an HTTPS `evidence` link. Record scope and time zone in the note. Use null for an unknown total. Document missing material, reruns, corrections and duplicates. Never divide the web stories found by the same search results and call it complete.
4. **Review topics.** Record the last completed review date as `surveyed` and the window, evidence and limitations as `survey_note`. This can be later than the date of the news. Leave unperformed steps blank. Keep the dated source history in Git. Regenerate with `node scripts/build-api.mjs` and run the [checks](BUILD.md).

## Let topics emerge

Read the material before naming topics. Start with a brief description in the original language, then group related descriptions. Keep unfamiliar subjects, from a weather bulletin to a local water shortage. Add new labels as needed. Record disputed assignments, version the mapping and reprocess earlier periods when categories change. Treat a suggested pattern as a question to test on later material.

The [pilot coding](data/listing-topics.json) uses the project’s short English labels alone. One AI-assisted pass grouped 37 of 40 listings and left three ambiguous or multi-topic items unresolved. For example, “Press coverage of a new premier” centres on journalism while “A new governing coalition” centres on politics. Another reader may disagree. No full broadcasts were assessed. The pilot lacks a complete day or reliable national sampling frame. The tracker therefore leaves independent verification, survey and capture fields open.

**Capture share** is observed units divided by expected units for that service and day. **Topic share** here is listings with that primary topic divided by all sampled listings, including unresolved ones. One primary label makes the composition add to 100% before rounding. This cannot measure time spent on a story. A future timed survey should use topic seconds divided by total observed editorial seconds, and publish the unclassified time. Keep article counts, listing counts and timed segments in separate series.

The [report](DAILY.md) groups source publication dates as supplied. The [JSON](site/api/v1/patterns.json) also breaks down each period by service. Monthly and yearly percentages use the summed item counts. Missing days remain absent. A year label means observations within that year. To investigate a change, compare the same outlets, languages and programmes on comparable days, review source examples and check for feed outages. Do not rank national opinion or infer bias from these frequencies.
