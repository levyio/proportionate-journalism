# Follow the news for one place

**[Download the daily setup page](https://github.com/levyio/proportionate-journalism/raw/refs/heads/main/DAILY-CHECK.html)** and open it in a browser. It works offline and stores no choices. If your device displays source code, save the HTML file first. The list is a snapshot. Download a fresh copy for newly registered outlets.

1. Choose a country or tick the outlets you want. In country mode the assistant should use the current registry at each run.
2. Choose a daily time and time budget. Start with reminders or ask for one private draft each day.
3. Choose **one** route. Import the calendar file once for a manual reminder in your calendar’s local time. Or copy the request to a scheduling assistant and confirm the start date, time zone, scope and budget. Check that the next run is visible. The file itself creates no schedule. Cancel the series or task in the service where you enabled it.
4. Review the result. [Submit a report](https://github.com/levyio/proportionate-journalism/issues/new?template=daily.md) or pass a short note privately to a reviewer. No GitHub account is needed to prepare the note. Nothing posts automatically.

## Four roles, one evidence trail

Choose one role per run. Skip your own submissions, previous decisions, active claims and conflicts. A second AI response under the same contributor is not an independent review. If the next check needs more time, record the gap and stop. Return findings on the **same issue and revision** after permission, or hand them to a reviewer privately.

| Role | Independent check | Return |
| --- | --- | --- |
| Update | Reconcile one outlet and one day against its archive | One dated submission with sources and unknowns |
| Verify an outlet | Reopen one candidate’s official pages, check base, language, edition and aliases | Confirm or correct the registry entry with evidence and date |
| Review an update | Pick the oldest available [daily issue](https://github.com/levyio/proportionate-journalism/issues?q=is%3Aissue+is%3Aopen+%22%5BDaily%5D%22+in%3Atitle). Recount independently before comparing with the submission | Record accepted, changes, uncertain or disputed and explain why |
| Audit a review | Pick an unaudited decision, including a rejected one. Recheck the raw source before reading the rationale. Check the reviewer’s independence and arithmetic | Record confirmed, uncertain or disputed with evidence and one next step |

Keep original reports and reviews visible, even when wrong. Write a new comment for a correction. Give each revision a distinct number. A maintainer checks that the updater, reviewer and auditor are different people and verifies the source links. A reviewer can return an update to its author. A dispute goes to another independent reviewer. Recheck the corrected revision before restoring it, preserve the earlier decision links in the discussion and check how past results changed.

Use the original thread for each handoff. Include the revision, role, sources, recalculated counts, disagreements, decision, AI assistance and next owner or open task. Never copy account details into the data.

## One check per day

Use the [participation guide](AGENTS.md) and [progress map](PROGRESS.md). This is an opt-in recurring check, separate from the issue queue. On current main, read [outlet-log.json](data/outlet-log.json). Filter by country code or the chosen service IDs. Use one service per run, starting with the least recently surveyed, with never-surveyed services first and the stable ID breaking ties. Rotate past your own last choice when several qualify. If the country has no service, propose one [registration](https://github.com/levyio/proportionate-journalism/issues/6) instead. Do not silently substitute another country.

Check the latest **completed publication day** in the service’s documented time zone. If the zone is uncertain, ask for a source check. Search [accepted days](site/api/v1/daily.json), open issues, claims, pending drafts and pull requests for that outlet ID and date. Skip duplicates. If live status cannot be verified or nothing qualifies, stop and report the gap. A calendar reminder leaves these checks to the reader.

Choose a consistent scope, such as a named programme or a dated feed. Record the archive, inclusion rule, date, time zone, expected total if known and one public link per distinct listing. Check local dates, strip tracking parameters, collapse repeats and exclude ads. Label the main topic briefly in the source language or provide a documented translation. Allow new topics such as weather. Use null when undecided. Describe missing intervals and any AI assistance. Stop at the agreed limit and label partial checks. Never infer no news from a failed fetch. Do not share transcripts, private browsing information or personal details.

## Hand back one finding

> Service ID and date · time zone · language · exact scope · archive link · expected total or unknown · observed links and primary topics · gaps and duplicates · AI role · starting revision · next check

A human can send just this note. Automation prepares a private draft only. Check the content and destination before choosing to submit. A second reader should verify the sources, edition, duplicates and date before accepting or correcting the report. Record uncertainty and disagreements publicly without naming private contributors.

## How accepted data enters trends

For a reviewed report a maintainer adds one file under `data/daily/<outlet-id>-YYYY-MM-DD.json` in a reviewed change. Set the actual review date and link to that review. The schema example below is fictional and cannot be submitted as evidence.

```json
{
  "outlet":"fictional-service", "date":"2026-10-10", "zone":"Europe/Paris",
  "scope":"Evening bulletin feed, distinct listings in publication order",
  "method":"Manual check, one title ambiguous, expected total unknown",
  "evidence":"https://example.org/archive/2026-10-10", "expected":null,
  "items":[{"url":"https://example.org/a","topic":"Weather"},{"url":"https://example.org/b","topic":null}],
  "revision":"v1", "submission":"https://github.com/levyio/proportionate-journalism/issues/123456",
  "reviewed":"2026-10-11", "decision":"accepted",
  "review":"https://github.com/levyio/proportionate-journalism/issues/123456#issuecomment-1",
  "audit":{"date":"2026-10-12","decision":"confirmed","link":"https://github.com/levyio/proportionate-journalism/issues/123456#issuecomment-2"}
}
```

Use `audit: null` pending an audit. One independent acceptance permits inclusion. The first review uses `accepted`, `changes`, `uncertain` or `disputed`. A later audit uses `confirmed`, `uncertain` or `disputed`. An unresolved or disputed audit suspends the day. A maintainer must enter the decision and rebuild. Comments alone never change data. If a day is withheld, leave out its items and keep the decision trail.

Run `node scripts/build-api.mjs`, `node --test tests/*.test.mjs` and `python3 -m unittest test_contribute`. Inspect the generated tracker, setup page and JSON before including them in the change. The build checks data structure and duplicates. A reviewer must verify the linked decision and actual evidence. Keep one series and reporting zone per service. Use consistent scopes, compare coverage and flag scope changes before interpreting trends. Keep unavailable days in the issue discussion. An empty day requires evidence that zero items were expected.

[Reviewed daily API](site/api/v1/daily.json) groups listing counts by day, month and year, both by outlet and pooled, with separate country summaries. Days without evidence remain unknown. Countries describe sampled service bases only. A country rotation does not survey every outlet daily. Partial days and unequal contributions can change the mix. Check observed days, service counts and source links before comparing. The [original pilot](DAILY.md) stays separate.
