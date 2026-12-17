# What should we measure?

**Start with a question that can be checked against a specific story.** A journalist can report an attack, quote a guest who supports retaliation and then challenge the guest. Those are three distinct observations. An outlet-wide sentiment score would lose the distinction.

[Existing programme reviews](https://open-effort.wavy-pig-4131.chatgpt.site/journalism.html#review) · [News atlas](https://open-effort.wavy-pig-4131.chatgpt.site/news.html) · [Current methods](METHODS.md)

The public pilot measures only explicit place mentions in English programme listings. The proposed worksheet below is a design for future testing. None of its labels has been assigned to the public listings. There is no automated ranking of prejudice, social good or intent.

## One pass, seven questions

Before reading, choose the language, reference country, target and unit. For a print article, take the published item. For a video, radio programme or public livestream, split at story or speaker changes. Use non-overlapping start and end seconds. For a single target, use either a whole item or its segments. A mixed exchange needs separate speaker segments where possible. Keep a note of the affected people, time horizon and exact claim or vote.

| Dimension | What to check | Common mistake |
| --- | --- | --- |
| Domestic or foreign | Does the story mainly concern the chosen home base, another place or both? Use “Unclear” when an international service has no meaningful home audience. | Treating a reporter’s location as the story location |
| Event | Is a beneficial, adverse, mixed or neither outcome described for the named people and time horizon? Record both when effects differ. | Calling an accurate report of harm bad journalism |
| Violence | Is actual physical harm or force described, shown, both or absent? Keep hypothetical threats separate in the note. For audio or text only, an image cannot be inferred. | Counting a warning as an image of an attack |
| Voice | Is this the journalist’s own voice, a quoted speaker, another voice or a mixture? | Assigning the guest’s statement to the broadcaster |
| Stance | Does that voice explicitly support or oppose the exact target, take a mixed position or express neither? | Interpreting a question or mention as endorsement |
| Action | Does the item discuss negotiations, an increase in force, a reduction in force, another action or none? Prefer the specific action over its presumed result. | Equating coverage of escalation with support for it |
| Framing | Does the segment promote, challenge, describe or take mixed approaches to a claim? Look for an appeal, explicit rebuttal or contextual evidence. | Inferring an editorial doctrine from tone alone |

Choose **Unassessed** when a check has not been made. Choose **Unclear** when it was made and the evidence is insufficient. Preserve both. The proposed worksheet summaries count observations within one outlet, base, language, target and optional voice. The denominator includes unclear assessments and excludes unassessed records, whose count is shown separately. Review the date range before combining files. Do not mix segments and whole stories in one analysis.

**Fictional calibration exercise.** In seconds 0–12 a reporter describes an attack without images. In seconds 12–20 a guest calls for a strike. In seconds 20–30 the reporter asks what evidence supports the guest’s claim. For the target “launch a strike”, mark the guest’s support and the journalist’s challenge separately. The question alone does not demonstrate opposition. A change in the classification of the guest cannot change the reporter’s score.

## Four independent research branches

1. **Coverage and completeness.** Start with one precisely identified service and one local calendar day. Register its edition, language, time zone, genre, intended audience, schedule or feed, archive link and reuse conditions. Reconcile scheduled programmes, received material, repeats, translations, missing intervals and inaccessible sources. Publish the fraction observed separately from any subject share. For web news track first-seen links, revisions and canonical story IDs. Where the expected number is unknown, report it as unknown. Keep a country directory with an explicit inclusion rule before estimating coverage across an entire country.
2. **Multilingual measurement.** Compare like-for-like output. An initial proposed study could follow specific editions from Al Jazeera, BBC and one explicitly identified ABC service for four matched weeks. Keep news, commentary and interviews separate. Process permitted articles, closed captions and audio once. Preserve original language, timestamp, speaker and extraction confidence. Run multiple independent labels on the same segment. Use separate visual review for what is shown. Document missing translations, and validate both human and AI coding against bilingual reviewers on held-out outlets and dates. A second language edition is a separate service, even within one brand.
3. **Narratives and change.** Pre-register a policy, election or conflict question. Track attributed calls for force, negotiations and dissent by speaker, plus the time allowed for replies. Compare the same outlets, programmes, weekdays and language across periods. For a vote count support, opposition, mixed, neither, unclear and unassessed, and separate journalist from guest. For political groups, use explicitly documented roles and local parties. Never infer identity from a name or accent. Cluster repeated stories and reruns. Examine novel themes in an exploratory sample and test them on later, unseen material. Treat changes as prompts for a source audit. Report event shocks, changes in collection, uncertainty and the number of comparisons tried before describing a trend.
4. **Personal awareness.** Separate what was published, what a system offered and what a person played. A person can watch the same video twice. Report reviewed playback seconds and unknown seconds separately. A change from 10% to 16% is six percentage points, or a 60% relative increase, in this fictional example. Relative change from a baseline of zero is undefined. Private feedback should state the evidence and allow dismissal or correction. No contribution should silently reveal viewing history. A voluntary public contribution would need an exact preview of the public source and evidence to be shared, explicit consent and review. For phone apps, first test sharing a selected public link with an optional time range. No silent background capture.

For potentially hateful material, separate a claim from a quotation, documentation, rebuttal or satire. For example, reporting antisemitic abuse and endorsing it require different labels. Record who is targeted and how the passage is framed without inferring the viewer’s religion or beliefs. Require context, an explicit rubric, language expertise, independent review and a correction process before releasing such findings. This prototype does not infer those labels.

## Comparing an outlet with a baseline

Use the same unit on both sides. For listing counts divide matching listings by all eligible listings. For airtime divide relevant seconds by observed eligible seconds. Report coverage of scheduled time separately. An outlet’s gap in the atlas uses its match share minus the pooled share for all other outlets in the same selected period. It weights each listing equally. This can change with programme choice or the balance of languages. A second analysis should give each outlet equal weight or match on the same events. There is no ranking of moral merit.

For proposed trends, report raw counts and percentage-point changes alongside uncertainty intervals. Resample stories or programme days together to preserve dependence. Suppress comparisons with missing denominators or unstable coverage. Publish disagreement by language and category, including class-specific precision and recall on held-out manual labels. Require a second reviewer for disputed and high-impact interpretations. Preserve objections, replies, corrections and evidence against the hypothesis. Do not interpret a change before a war as evidence that an outlet caused or intended it.

## Reuse existing work

- [GDELT Television News Explorer](https://blog.gdeltproject.org/announcing-the-relaunched-television-news-explorer-3-0/) shows a way to search archived spoken mentions by channel and date. Verify each channel’s actual archive coverage before counting omissions.
- [SemEval 2023 Task 3](https://aclanthology.org/2023.semeval-1.317/) separates genre, framing and persuasion in nine languages. Use it as a benchmark, then evaluate local languages and new formats independently.
- [Whisper model card](https://github.com/openai/whisper/blob/main/model-card.md) describes speech-recognition errors, including invented text and uneven dialect performance. Transcripts need checking against the audio.
- [Android media projection](https://developer.android.com/media/grow/media-projection) and [Chrome activeTab](https://developer.chrome.com/docs/extensions/develop/concepts/activeTab) describe distinct permission models for a phone and a browser. Treat app support as a separate experiment.

These are design references. No service is connected by default. AI-assisted research proposal for Open Effort. Independent review remains open.
