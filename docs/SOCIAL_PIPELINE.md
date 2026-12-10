# Social data stories: handoff for Gemini

This sets up two posts a day **about Marigold**, written from **@chb_coop**. Marigold has no social account of its own.

## What exists already
- `src/lib/social/storyBank.ts` has the `DataStory` types, `xLength()` (counts every URL as 23 characters), and `checkStory()`, which enforces the 280-character limit, alt text, a source line, and a simple PII scan.
- `src/data/social/story-bank.sample.json` holds 4 seed stories (2 morning maps, 2 evening threads). The numbers in them are real and are aggregates only.
- `src/lib/socialCardRenderer.ts` is the existing 1200×675 chart-card renderer, used by Data Stories.

## What Gemini needs to build
1. **Story generator** (`scripts/social/build-story-bank.mjs`): query the Parquet lake in `public/datasets/civic/` with DuckDB, and write 30–60 candidate `DataStory` objects to `src/data/social/story-bank.json` with `approved: false`.
   - 80% U.S. county stories, 20% global. For global, add keyless World Bank and Our World in Data CSVs to the lake first.
   - Rotate topics so the same dataset never appears two days in a row.
2. **Card rendering:** render each post's `image` as a PNG to `public/social/<id>-<n>.png` using `socialCardRenderer`. Morning slots get a county choropleth, evening slots get bar charts.
3. **Validation:** run `checkStory()` on every story and fail the batch if any post is over 280 characters or flags PII.
4. **Review UI** (optional, nice to have): a `/social` page, hidden and signed-in only, that lists the batch with previews and an Approve toggle.
5. **Asterisk handoff:** push only `approved: true` stories into Asterisk's schedule. Morning posts go out around 8:00 CT, evening around 6:00 CT. Threads are posted as replies to post 1, and the deep link goes in the last post.

## Rules that never change
- **No PII.** Only county, state, or country totals. Never individual voter records, names, addresses, or IDs.
- Every post names its source and year.
- Plain English, non-partisan: describe what the data shows, without editorializing.
- Use the ❁ mark once per post at most, and no hashtags beyond one topical tag.
- Free X account: 280 characters max, links count as 23, up to 4 images.
