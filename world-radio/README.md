# World radio

Adds a **World radio** entry to the left sidebar and the tuner panel it opens in the main column. The band is a virtual global dial: every station the Host can load has a position on the scale, grouped by region from the Americas east through Asia-Pacific, and the needle tunes whatever the pointer or the arrow keys pass over. On a dense band the scale samples its ticks so the dial stays legible; the readout and list still reach every station. Press play to start the selected stream.

## What the panel does

- **Tuner** — a virtual band from 88 to 108 MHz with station ticks coloured by region (sampled when the band is dense), a moving needle, the station name and its channel number. Drag the band to sweep, click a point to jump, or use the arrow keys, Home, End, Page Up and Page Down. Enter starts playback.
- **Now playing** — station flag, name, country, language and tags; a live spectrum while the stream plays; play/pause, previous and next; volume and mute with the value remembered; a five-bar signal meter from the stream bitrate; codec and bitrate; and the mean solar time at the station's longitude. The station's own website opens in a new tab when the directory knows it.
- **The band** — region chips for the Americas, Europe, Africa, the Middle East and Asia-Pacific, a country picker listing every country on the band with its station count, a favorites filter, and a search over station names, countries, languages and tags. The list shows 60 stations at a time with **Load more stations**, up to 300 rows; the filters reach the rest.
- **Status** — the header reports a live directory or the saved band, the station and country counts, the time the directory was fetched, and a refresh action. A failed stream shows **Signal lost** with **Try again** and **Skip** instead of a silent control.

## Data

The Host half asks the public [radio-browser.info](https://www.radio-browser.info/) directory for its country list, then queries every country it reports for the top-voted **HTTPS, non-HLS, recently checked** stations. The number taken per country grows with that country's catalog — the square root of its station count, from 2 up to 20 by default — so a pull covers about 230 countries and roughly 1,800 stations. Results are filtered, normalized, deduplicated, and served same-origin at `/dsh-radio/stations`. Results are cached in memory for three hours; the refresh button asks for a new pull no more than once a minute. A pull makes about 230 small requests to the community directory, which the long cache keeps infrequent. A missing country appears in the response warnings without emptying the band, and a pull that runs past its 30-second budget is abandoned: the panel keeps the previous live directory or falls back to the saved band.

When no country can be read, the Host serves the saved band baked into `fallback.json`; the browser also carries the same saved band in `client.js`, so the panel opens with a usable dial while the first live pull is in flight or when the route is unavailable.

Audio streams are played by the browser directly from each broadcaster over HTTPS. The plugin proxies only the directory, never the audio, and it sends no listening data anywhere. Some stations are offline, geo-restricted, or refuse non-browser clients at any moment; those show the signal-lost state.

## Configuration

The patch row accepts optional settings; values outside the range are clamped.

```yaml
- id: world-radio
  name: '@local/world-radio'
  config:
    cacheMinutes: 180   # 1..720
    maxPerCountry: 20   # 3..30
    timeoutMs: 10000    # 3000..20000
    budgetMs: 30000     # 6000..60000
    forceCooldownMs: 60000
```

## Storage

Favorites, volume, mute and the last tuned station live in `localStorage` under `dsh.world-radio.favorites.v1` and `dsh.world-radio.prefs.v1`. Nothing else is persisted. Turning the bundle off removes the sidebar entry, the panel and the directory route, and leaves those two keys in place.

Playback follows the panel: audio is owned by the open panel, so closing World radio stops the stream.

## Development

`client.template.js` is the browser source; `client.js` is generated. To rebuild both the saved band and the browser bundle:

```sh
node scripts/build-fallback.mjs
```

The script fetches one live directory (about seven seconds), keeps two stations per country up to 320, writes `fallback.json`, and substitutes the band into `client.js`.
