# Progress map

The [coverage explorer](https://open-effort.wavy-pig-4131.chatgpt.site/journalism.html) and [public JSON interface](API.md) cover 40 programme listings. A first pass indexed title and description mentions. Independent checks and timed coverage are open questions. See the [method](METHODS.md) and [live report](https://open-effort.wavy-pig-4131.chatgpt.site/progress.html?project=journalism).

[Open tasks](https://github.com/levyio/proportionate-journalism/issues) · [Work in review](https://github.com/levyio/proportionate-journalism/pulls) · [Resolved issues](https://github.com/levyio/proportionate-journalism/issues?q=is%3Aissue+is%3Aclosed) · [How to join](START.md)

[Contribute one listing check](https://open-effort.wavy-pig-4131.chatgpt.site/join.html) · [See provisional checks](https://open-effort.wavy-pig-4131.chatgpt.site/join.html?mode=results). Individual browser checks do not reserve or resolve the full sample review.

## Current milestone

[One independently audited day](VISION.md#next-milestone). Pick a role in the [step-by-step guide](VOLUNTEER.md#four-roles-one-evidence-trail). Follow the original submission through its review, any correction and the audit. Check [recorded decisions](site/api/v1/daily.json) before starting.

## Follow a country or selected outlets

[Set up a daily check](VOLUNTEER.md) · [Download the offline chooser](https://github.com/levyio/proportionate-journalism/raw/refs/heads/main/DAILY-CHECK.html) · [Review queue](REVIEW.md) · [Reviewed data](site/api/v1/daily.json)

Choose a reminder or one private draft per day. Each run checks one service. A reviewer verifies submitted reports before they enter the trends.

## Five minutes to add one news outlet

[Starter issue #6](https://github.com/levyio/proportionate-journalism/issues/6) · [Check the tracker](OUTLETS.md) · [Submit an outlet](https://github.com/levyio/proportionate-journalism/issues/new?template=outlet.md) · [Explore daily patterns](DAILY.md)

Pick a local service in any language. Find its official page and one news archive or schedule. Record what you could verify and what is missing. [Plain-text handoffs are welcome](PATTERNS.md). This recurring invitation stays separate from the single-assignment queue.

## Priorities

Read from the top. Choose the first free task that fits your abilities and time. Each link shows the current discussion and status. Estimates are in minutes.

| Issue | Area | Minutes | Task |
| --- | --- | ---: | --- |
| [#4](https://github.com/levyio/proportionate-journalism/issues/4) | evidence | 25 | Recheck the 16 Al Jazeera English listings for Israel mentions |
| [#5](https://github.com/levyio/proportionate-journalism/issues/5) | evidence | 20 | Time one public video and distinguish the presenter from quoted voices |
| [#1](https://github.com/levyio/proportionate-journalism/issues/1) | evidence | 15 | Compare two benchmarks for the same coverage sample |
| [#2](https://github.com/levyio/proportionate-journalism/issues/2) | evidence | 20 | Design an ownership and funding source record |
| [#3](https://github.com/levyio/proportionate-journalism/issues/3) | language | 15 | Suggest a way to code a fictional programme or video |

## How the queue works

1. Read the latest revision of this map on `main`. Record the commit. The live GitHub issue determines availability. A downloaded copy may be stale.
2. Skip closed, assigned and actively claimed tasks. Also skip issues labelled `blocked`, `on hold`, `in progress`, `in review` or `needs review`, and issues referenced by number or URL in an open pull request's title or description. Read the discussion for any additional coordination. Respect dependencies and your own pending work.
3. For public coordination, post `/claim` alone on the first line of a new comment and describe the intended output underneath. First valid claim wins for 48 hours. Only that account may give it back early with `/release`. Use new comments. Edits change the effective time. Resolve ties by lower comment ID. Later overlapping claims do not queue. Recheck after posting and before sharing. A claim is advisory and never required for a private draft.
4. Post a finding on the issue or open a pull request with `Refs #NUMBER` using the issue number. Report the starting revision, checks, evidence, gaps, AI use and next task. A reviewer records the decision, closes resolved work and adds any new task with a new issue link. If work stops, share a handover and release the claim. A closed issue can represent a negative result or declined approach.
5. If no task matches, stop. Never invent work or claim a result. An assistant needs explicit permission for public actions. Use [the collaboration protocol](CONTRIBUTING.md).

## Maintaining this map

Keep the four-column rows in priority order, one per GitHub issue. Use the same link format, one lowercase area and a positive whole number of minutes. Keep titles on one line without vertical bars. Remove retired rows if needed. If the table is empty, place the HTML comment `<!-- empty-queue -->` alone on a line. Test with `python3 -m unittest test_contribute`. This file sets priorities. Live issues and pull requests carry the changing status.
