# Global newsstand

Adds a **Global newsstand** entry to the left sidebar and the front page it opens in the main column. The page is assembled at request time from public RSS and Atom feeds published by newsrooms around the world.

## What is on the page

- **Masthead and live status** — edition date, active newsroom count, story count, feed warnings, and a refresh action. The first visit can paint a saved edition immediately while the Host pulls the live one.
- **The live wire** — the newest headlines scroll in a compact strip. Hover or focus pauses it; the pause control holds it still; reduced-motion settings turn it into a static scroller.
- **Front page** — one lead story, four secondary stories, a numbered brief, and the newsroom mix by story count.
- **Around the world** — the latest stories from the Americas, Europe, Africa, the Middle East, and Asia-Pacific, excluding stories already on the front page.
- **Filters and search** — region tabs, topic chips (conflict, politics, business, technology, climate, science and health, culture, sport, general), and a search over headlines, summaries, sources, and regions.
- **Reading list** — bookmark any story; saved stories persist in this browser and survive feed refreshes. They are shown with the date you saved them.
- **Article brief** — a drawer with the source, byline, publication time, summary, region and desk, a link to the full story, and a short list of related coverage from the edition.

## Data

The Host half fetches 25 public feeds from 23 newsrooms in the BBC, Al Jazeera, DW, Euronews, NPR, CBC, Los Angeles Times, The Washington Post, El País, Buenos Aires Times, Africanews, Premium Times, The Africa Report, Middle East Eye, South China Morning Post, The Japan Times, ABC News (Australia), The Times of India, CNA, The New York Times, UN News, Global Voices, and Mongabay. Individual feeds can fail without emptying the edition; failures appear as warnings in the masthead.

The normalized edition is cached in memory and served same-origin at `/dsh-newsstand/edition`, so the browser does not need cross-origin access to each publisher. The cache lasts six minutes by default, and the refresh button asks for a new pull no more than once every ten seconds. If every feed is unreachable, the page shows a snapshot baked into the package at build time and offers **Try again**.

Only the headline, summary, byline, publication time, preview image URL, and link provided by each feed are included in the edition. No article body is copied. Every headline opens the source's own page for the full story.

## Configuration

The patch row accepts optional settings; values outside the safe range are clamped.

```yaml
- id: global-newsstand
  name: '@local/global-newsstand'
  config:
    refreshMinutes: 6
    maxItemsPerSource: 8
    maxItems: 240
    timeoutMs: 8000
    forceCooldownMs: 10000
```

## Reading list

Saved stories are kept in `localStorage` under `dsh.global-newsstand.saved.v1`. Nothing else is persisted, and turning the bundle off leaves the reading list in place.

## Limitations

- The page shows feed summaries, not full articles. Some feeds omit images, authors, or timestamps; those fields fall back to a source mark, no byline, and **Time not given**.
- Region classification uses the story text first and the source desk as a fallback. It is a reading aid, not an authoritative geography.
- "Newsroom mix" counts story slots in the current edition, not audience reach or editorial weight.
- Preview images load from the publishers' image servers in the browser; that request reveals the reader's IP address to the publisher. The Host's feed requests come from the DSH server.
- The saved snapshot is a point-in-time copy and does not update by itself.
