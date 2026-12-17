# How much attention, compared with what?

**Working thesis** — Describing a sample, the unit of attention and a competing baseline lets readers test claims that would otherwise be hard to challenge. Either the baseline or the thesis itself may be wrong.

## What this edition measures

On 17 December 2026 we compiled eight distinct listings per English-language programme in the order seen on the source pages. This small, non-random snapshot spans 18 October to 16 December. Feeds refresh at different times and may show different items by region. The [40 fixed source links](data/episodes.json) define the sample. Today’s feed order may differ.

| Outlet | Where to check the listings | Records |
| --- | --- | --- |
| Al Jazeera English | [Inside Story](https://www.aljazeera.com/video/inside-story) and [The Listening Post](https://www.aljazeera.com/video/the-listening-post) | 8 + 8 |
| France 24 | [The Debate](https://podcasts.apple.com/gb/podcast/the-debate/id1055025166) | 8 |
| BBC World Service | [The Global Story](https://podcasts.apple.com/us/podcast/the-global-story/id1715473158) | 8 |
| CNN | [Fareed Zakaria GPS](https://podcasts.apple.com/us/podcast/fareed-zakaria-gps/id377785090) | 8 |

An episode listing is the unit. Topic labels are our paraphrases. The linked page is the evidence for the metadata. No assumption is made about the truth of claims within a broadcast. Al Jazeera has twice as many listings as each other outlet in this sample. The combined share weights each listing equally. A programme-level comparison exposes that choice.

We indexed explicit names and selected national adjectives in titles and editorial descriptions, including secondary segments. A match counts once per field. Repeated mentions do not increase that count. Place names in navigation, ads, unrelated links, image captions, language lists, programme branding and credits are excluded. Review context to remove personal names such as Jordan Neely. A person, capital or landmark alone does not stand for a country. The dictionary in the source file gives candidate patterns with case-sensitive word boundaries. It is an initial vocabulary with omissions and ambiguous terms, including America and Europe. No identity or affiliation is inferred.

“The West” is a literal term or selected expression such as Western governments. It excludes the West Bank. To compare a different group, specify the countries, count their union per listing and share your filter link. Keep Gaza, the West Bank and Palestine individually inspectable. Geographic coding does not decide political status. Selected public credits identify roles such as presenter or first listed producer. They are incomplete and do not assign opinions or decisions to anyone.

For example, the [6 November](https://www.aljazeera.com/video/the-listening-post/2026/11/6/how-trumps-unconvincing-narrative-on-iran-lost-him-the-us-midterms) and [25 October](https://www.aljazeera.com/video/the-listening-post/2026/10/25/the-narrative-battle-over-frances-unrest) episodes of The Listening Post mention Israel in secondary material. Including descriptions raises the [Al Jazeera English count](site/api/v1/outlets/al-jazeera-english.json) from 4 to 6 of 16. The same change says nothing about minutes spoken. A zero for a particular term means no indexed match in the sampled field. It cannot identify a country’s interests.

This first AI-assisted coding pass awaits independent verification. Recode without seeing the initial tags, compare per ID and field, publish differences and explain how unavailable sources or changing descriptions were handled. Preserve competing readings. Correct the data through a linked change with a dated explanation.

## Volunteer checks

[Check one listing and place](https://open-effort.wavy-pig-4131.chatgpt.site/join.html) before reading the other answers. Read the linked original, then report each field separately. Record missing, inaccessible or ambiguous material as unsure. Disclose AI assistance. If you have already seen the original coding or the community answers, choose a different unit.

The [community service](https://github.com/levyio/open-effort/blob/main/PILOT.md) counts distinct browser keys, with up to three reports per unit. Two codes from one report cover the title and description. Incomplete pairs stay visible as uncertainty. Disagreement between complete pairs remains visible even with a two-to-one split. A match can flag the published index for checking. It cannot change the index. The service cannot guarantee independent readers, so these checks alone cannot establish inter-rater reliability. A human reviewer must verify changes against the original, record changed sources and keep a dated correction history.

## Questions that need a different sample

- **Time and prominence.** Select the window, editions, time zone and unit before coding. Log eligible, missing, syndicated, repeated and excluded material. Match time periods and compare across programme types separately. Record start and end times. Count overlapping intervals once per target. Publish target seconds divided by total reviewed seconds. A missing time is unknown. A timed absence can be zero.
- **Domestic and international.** Define the audience and home community before coding. A story may involve both. A language service and its parent channel may serve different publics. To measure audience interest, propose a separate study with appropriate public data and sampling.
- **Good news and criticism.** Separate consequences of an event from the speaker’s wording about a defined subject. Identify the speaker, give a timecode and note irony, translation or disputed context. A quoted criticism cannot be automatically assigned to the host. A description of suffering is not automatically hostility to a population.
- **Local culture and pluralism.** Record concrete examples of cultural expression or celebration. Record distinct reasoned positions, speaking time, opportunities to answer and missing perspectives separately. Several guests can voice one position. Counts alone cannot establish equal treatment or truth. Distinguish evidence-based disagreement from an obligation to present unsupported claims.
- **Other formats.** For YouTube, distinguish uploads from algorithmic recommendations. For public or state broadcasters, review oversight and editorial independence. For a drama, consider agency, dialogue, consequences and narrative resolution across a season. Propose a separate codebook where the news categories fail.
- **Funding and viewpoint.** Use dated public ownership and finance records in [funding.csv](funding.csv). Keep policy statements, observed patterns, alternative explanations and the outlet’s reply distinct. Never infer beliefs from names or build personal political profiles.

## Private reviews and public corrections

The [workbench](https://open-effort.wavy-pig-4131.chatgpt.site/journalism.html#review) stores drafts in tab memory. Export a JSON array to keep work before reloading. A record describes one source, target, home audience, date and programme. Combine non-overlapping intervals within that record. For independent coding keep separate exports until comparison. The importer rejects duplicate reviews of the same item and target. Different URLs can still point to duplicates. Check these manually.

The summary groups by outlet, medium, target and home. It weights airtime by seconds and category frequencies by record. Unclear observations stay visible. Use separate files for periods or programmes you want to keep distinct. Use the [review categories](site/api/v1/review-codes.json) and [validator](site/media-core.mjs) to reproduce an export. No private fields are sent to the public API.

[Propose a correction](https://github.com/levyio/proportionate-journalism/issues/new?template=coverage.md) with a source and the affected IDs. Do not upload recordings, full transcripts, identifying private information or allegations about individuals. Cite short paraphrases and precise timestamps. A second reader should check disputed material. Propose a competing method or a new direction at any time.
