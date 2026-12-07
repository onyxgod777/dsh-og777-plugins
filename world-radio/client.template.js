/**
 * Browser half of the World radio bundle.
 *
 * Adds a "World radio" entry to the left sidebar and the tuner panel it opens
 * in the main column: a virtual global band with station ticks, a
 * transport and spectrum for the live stream, region and search filters, and
 * a station list. The station directory comes from the bundle's same-origin
 * Host route; a saved band baked into this file keeps the panel useful while
 * the first live pull is in flight or the directory is unreachable.
 */
window.__ModuleLoader__.load({
  id: '@local/world-radio',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useCallback, useEffect, useMemo, useRef, useState } = React;

    /* ---------- constants ---------- */

    const NS = 'world-radio';
    const PANEL_ID = 'world-radio';
    const DATA_PATH = 'dsh-radio/stations';
    const POLL_MS = 15 * 60 * 1000;
    const PAGE_SIZE = 60;
    const LOAD_LIMIT = 300;
    const MAX_FAVORITES = 200;
    const PREFS_KEY = 'dsh.world-radio.prefs.v1';
    const FAVORITES_KEY = 'dsh.world-radio.favorites.v1';
    const FALLBACK = /*__FALLBACK__*/null;

    const REGION_META = [
      { id: 'americas', labelKey: 'regionAmericas', color: '#3ea6ff' },
      { id: 'europe', labelKey: 'regionEurope', color: '#8b8cf8' },
      { id: 'africa', labelKey: 'regionAfrica', color: '#2fbf87' },
      { id: 'middleeast', labelKey: 'regionMiddleEast', color: '#e8a04c' },
      { id: 'asiapacific', labelKey: 'regionAsiaPacific', color: '#e86f92' },
    ];

    // Approximate country centroids for the station's local-time readout when
    // the directory has no coordinate for it (most public entries do not).
    const COUNTRY_LON = {
      US: -98, CA: -106, MX: -102, BR: -47, AR: -58, CO: -74, CL: -71, PE: -75,
      VE: -66, EC: -78, UY: -56, CU: -79,
      GB: 0, DE: 10, FR: 2, IT: 12, ES: -4, NL: 5, PL: 19, SE: 15, NO: 10,
      DK: 10, FI: 25, IE: -8, PT: -8, CH: 8, GR: 22, UA: 31,
      ZA: 24, NG: 8, KE: 37, GH: -1, UG: 32, TZ: 35, ET: 39, SN: -14, MA: -6, EG: 30,
      AE: 54, SA: 45, QA: 51, KW: 48, IL: 35, JO: 36, LB: 35, IR: 53,
      IN: 78, PK: 69, BD: 90, CN: 105, JP: 138, KR: 127, TW: 121, HK: 114,
      SG: 104, MY: 102, ID: 113, TH: 101, VN: 106, PH: 122, AU: 134, NZ: 174,
    };

    const STATUS_META = {
      idle: { labelKey: 'standby', tone: 'idle' },
      connecting: { labelKey: 'tuningIn', tone: 'warn' },
      buffering: { labelKey: 'buffering', tone: 'warn' },
      playing: { labelKey: 'onAir', tone: 'live' },
      paused: { labelKey: 'paused', tone: 'idle' },
      error: { labelKey: 'signalLost', tone: 'error' },
    };

    const EN = {
      panel: 'World radio',
      kicker: 'Global broadcast band',
      bandId: 'Band 01 · World',
      title: 'World radio',
      subtitle: 'Tune across {n} stations in {c} countries. Every stream plays live from its broadcaster.',
      subtitleLoading: 'Reading the global station directory.',
      live: 'Live directory',
      stale: 'Stale',
      saved: 'Saved band',
      offline: 'Offline',
      refreshing: 'Refreshing',
      connectingShort: 'Connecting',
      stationCount: '{n} stations',
      countryCount: '{c} countries',
      updated: 'Updated {time}',
      refresh: 'Refresh the station directory',
      savedBanner: 'The live directory is unreachable. Showing the saved band from {time}.',
      staleBanner: 'The last refresh failed. Showing the directory from {time}.',
      partialBanner: '{n} countries could not be read, so some stations may be missing from the band.',
      retry: 'Try again',
      tunerTitle: 'Tuner',
      virtualBand: 'Virtual band',
      channel: 'CH {n}',
      tuneHint: 'Drag the band or use the arrow keys to tune. Enter starts playback.',
      readingBand: 'Reading the band',
      nowPlaying: 'Now playing',
      standby: 'Standby',
      tuningIn: 'Tuning in',
      buffering: 'Buffering',
      onAir: 'On air',
      paused: 'Paused',
      signalLost: 'Signal lost',
      signalLostBody: 'The stream did not respond. It may be offline right now. Try again or pick another station.',
      directoryUnavailable: 'Directory unavailable',
      noStation: 'No station available',
      noStationBody: 'The station directory could not be loaded.',
      autoplayBlocked: 'The browser blocked playback. Press play to start.',
      skip: 'Skip',
      play: 'Play',
      pause: 'Pause',
      previous: 'Previous station',
      next: 'Next station',
      volume: 'Volume',
      mute: 'Mute',
      unmute: 'Unmute',
      signal: 'Signal',
      format: 'Format',
      localTime: 'Solar time',
      localTimeApprox: 'Solar time approx.',
      localTimeHint: 'Mean solar time at the station location. Civil clocks and daylight saving are not applied.',
      visit: 'Station website',
      unknown: 'Unknown',
      browseTitle: 'The band',
      resultCount: '{n} stations',
      oneResult: '1 station',
      searchPlaceholder: 'Search stations, countries, languages',
      searchLabel: 'Search the band',
      countryFilter: 'Filter by country',
      allCountries: 'All countries ({n})',
      clearSearch: 'Clear search',
      regionFilter: 'Filter by region',
      all: 'All',
      favorites: 'Favorites',
      regionAmericas: 'Americas',
      regionEurope: 'Europe',
      regionAfrica: 'Africa',
      regionMiddleEast: 'Middle East',
      regionAsiaPacific: 'Asia-Pacific',
      stationList: 'Stations on the band',
      loadMore: 'Load more stations',
      loadLimit: 'Showing the first {n}. Use a region, country, or search to narrow the band.',
      emptyFavorites: 'No favorites yet',
      emptyFavoritesBody: 'Star a station to keep it on your dial.',
      emptyResults: 'No stations match',
      emptyResultsBody: 'Try another region, country, or a broader search.',
      clearFilters: 'Clear filters',
      loadingTitle: 'Tuning the band',
      loadingBody: 'Reading the global station directory. This can take a few seconds on the first visit.',
      errorTitle: 'The station directory could not be reached',
      errorBody: 'The station list could not be loaded. Check the connection, then try again.',
      emptyDirectory: 'No stations are available',
      emptyDirectoryBody: 'The directory returned no stations. Try again in a moment.',
      favorite: 'Add to favorites',
      unfavorite: 'Remove from favorites',
      footerSource: 'Station directory by',
      sourceName: 'radio-browser.info',
      footerNote: 'Streams play directly from each broadcaster, so a station may be offline or geo-restricted. Favorites and volume stay in this browser.',
      audioNote: 'Audio plays while this panel is open.',
    };

    /* ---------- helpers ---------- */

    function appBase() {
      const scripts = document.querySelectorAll('script[src*="/plugins/"]');
      for (let index = 0; index < scripts.length; index += 1) {
        const source = scripts[index].src;
        const at = source.indexOf('/plugins/');
        if (at !== -1) return source.slice(0, at + 1);
      }
      return new URL('/', document.location.href).href;
    }

    function readPrefs() {
      try {
        const value = JSON.parse(localStorage.getItem(PREFS_KEY) || 'null');
        return value !== null && typeof value === 'object' && !Array.isArray(value) ? value : {};
      } catch {
        return {};
      }
    }

    function writePrefs(patch) {
      try {
        localStorage.setItem(PREFS_KEY, JSON.stringify({ ...readPrefs(), ...patch }));
      } catch {
        // A browser that refuses storage keeps the radio working without persistence.
      }
    }

    function readFavorites() {
      try {
        const value = JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]');
        return Array.isArray(value) ? value.filter(id => typeof id === 'string').slice(0, MAX_FAVORITES) : [];
      } catch {
        return [];
      }
    }

    function writeFavorites(ids) {
      try {
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));
      } catch {
        // Same as prefs: favorites are a convenience, not a requirement.
      }
    }

    function clamp01(value) {
      const parsed = typeof value === 'number' ? value : Number(value);
      if (!Number.isFinite(parsed)) return 0.7;
      return Math.min(1, Math.max(0, parsed));
    }

    function frequencyAt(index, total) {
      if (total <= 1) return 100;
      return 87.5 + (index / (total - 1)) * 20.5;
    }

    function channelAt(index) {
      return String(index + 1).padStart(3, '0');
    }

    function regionLabel(t, id) {
      const meta = REGION_META.find(region => region.id === id);
      return meta ? t(meta.labelKey) : id;
    }

    const CLOCK = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' });
    const STAMP = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    const NUM = new Intl.NumberFormat();
    const REGION_NAMES = typeof Intl.DisplayNames === 'function'
      ? new Intl.DisplayNames(undefined, { type: 'region' })
      : null;

    function countryName(code, fallback) {
      if (REGION_NAMES !== null && typeof code === 'string' && /^[A-Z]{2}$/.test(code)) {
        try {
          const name = REGION_NAMES.of(code);
          if (typeof name === 'string' && name !== code && name !== '') return name;
        } catch {
          // Unknown region codes fall back to the directory's own country text.
        }
      }
      return fallback || code || '—';
    }

    function formatCount(value) {
      const parsed = Number(value);
      return Number.isFinite(parsed) ? NUM.format(parsed) : String(value);
    }

    function clockOf(iso) {
      if (typeof iso !== 'string' && typeof iso !== 'number') return '—';
      const date = new Date(iso);
      if (Number.isNaN(date.getTime())) return '—';
      const sameDay = date.toDateString() === new Date().toDateString();
      return (sameDay ? CLOCK : STAMP).format(date);
    }

    function stationClock(lon, now) {
      if (typeof lon !== 'number' || !Number.isFinite(lon)) return null;
      const offset = Math.max(-12, Math.min(14, Math.round(lon / 15)));
      const shifted = new Date(now + offset * 3600 * 1000);
      const clock = new Intl.DateTimeFormat(undefined, {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'UTC',
      }).format(shifted);
      return { clock, offset: 'UTC' + (offset >= 0 ? '+' : '−') + Math.abs(offset) };
    }

    function signalStrength(bitrate) {
      if (!Number.isFinite(bitrate) || bitrate <= 0) return 1;
      if (bitrate >= 192) return 5;
      if (bitrate >= 128) return 4;
      if (bitrate >= 96) return 3;
      if (bitrate >= 64) return 2;
      return 1;
    }

    /* ---------- icons ---------- */

    function PanelIcon({ size, active }) {
      const edge = size || 18;
      return h('svg', {
        width: edge,
        height: edge,
        viewBox: '0 0 24 24',
        fill: 'none',
        'aria-hidden': true,
        style: { display: 'block' },
      },
      h('path', { d: 'M3.4 9.2a12.6 12.6 0 0 1 17.2 0', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', opacity: active ? 1 : 0.7 }),
      h('path', { d: 'M6.6 12.6a7.9 7.9 0 0 1 10.8 0', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', opacity: active ? 1 : 0.7 }),
      h('circle', { cx: 12, cy: 16.4, r: 2.1, fill: 'currentColor' }),
      h('path', { d: 'M12 18.5v2.6', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' }));
    }

    function PlayGlyph({ size = 15 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': true },
        h('path', { d: 'M8 5.4v13.2L19.2 12 8 5.4Z', fill: 'currentColor' }));
    }

    function PauseGlyph({ size = 15 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': true },
        h('path', { d: 'M7.4 5.2h3.1v13.6H7.4zM13.5 5.2h3.1v13.6h-3.1z', fill: 'currentColor' }));
    }

    function PrevGlyph({ size = 14 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': true },
        h('path', { d: 'M6.6 5h2.2v14H6.6z', fill: 'currentColor' }),
        h('path', { d: 'M19 5.6v12.8L9.3 12 19 5.6Z', fill: 'currentColor' }));
    }

    function NextGlyph({ size = 14 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': true },
        h('path', { d: 'M15.2 5h2.2v14h-2.2z', fill: 'currentColor' }),
        h('path', { d: 'M5 5.6v12.8L14.7 12 5 5.6Z', fill: 'currentColor' }));
    }

    function RefreshGlyph({ size = 14, className }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true, className },
        h('path', { d: 'M20 12a8 8 0 1 1-2.34-5.66', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' }),
        h('path', { d: 'M20 4.3v4.6h-4.6', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' }));
    }

    function VolumeGlyph({ size = 15 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': true },
        h('path', { d: 'M4 9.4h3.3L12 6v12L7.3 14.6H4z', fill: 'currentColor' }),
        h('path', { d: 'M15.2 9a4.2 4.2 0 0 1 0 6', stroke: 'currentColor', strokeWidth: 1.6, fill: 'none', strokeLinecap: 'round' }),
        h('path', { d: 'M17.8 6.6a7.6 7.6 0 0 1 0 10.8', stroke: 'currentColor', strokeWidth: 1.6, fill: 'none', strokeLinecap: 'round' }));
    }

    function MuteGlyph({ size = 15 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': true },
        h('path', { d: 'M4 9.4h3.3L12 6v12L7.3 14.6H4z', fill: 'currentColor' }),
        h('path', { d: 'M16 9.6l4.6 4.8M20.6 9.6L16 14.4', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' }));
    }

    function StarGlyph({ size = 15, filled }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': true },
        h('path', {
          d: 'M12 3.5l2.63 5.33 5.88.86-4.25 4.14 1 5.86L12 16.92l-5.26 2.77 1-5.86-4.25-4.14 5.88-.86z',
          fill: filled ? 'currentColor' : 'none',
          stroke: 'currentColor',
          strokeWidth: 1.4,
          strokeLinejoin: 'round',
        }));
    }

    function SearchGlyph({ size = 14 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true },
        h('circle', { cx: 10.8, cy: 10.8, r: 6.3, stroke: 'currentColor', strokeWidth: 1.7 }),
        h('path', { d: 'M15.4 15.4L20 20', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' }));
    }

    function CloseGlyph({ size = 12 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true },
        h('path', { d: 'M6 6l12 12M18 6L6 18', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' }));
    }

    function LinkGlyph({ size = 11 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true },
        h('path', { d: 'M8 16L16 8M9.5 8H16v6.5', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' }));
    }

    function AlertGlyph({ size = 14 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true },
        h('path', { d: 'M12 4.2l8.4 15H3.6z', stroke: 'currentColor', strokeWidth: 1.5, strokeLinejoin: 'round' }),
        h('path', { d: 'M12 9.4v4.6', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' }),
        h('circle', { cx: 12, cy: 16.7, r: 0.95, fill: 'currentColor' }));
    }

    function MiniEq({ paused }) {
      return h('span', { className: 'wr-eq-mini' + (paused ? ' is-paused' : ''), 'aria-hidden': true },
        h('span', null), h('span', null), h('span', null));
    }

    function Flag({ code }) {
      const upper = typeof code === 'string' ? code.toUpperCase() : '';
      if (!/^[A-Z]{2}$/.test(upper)) {
        return h('span', { className: 'wr-flag', 'aria-hidden': true }, '🌐');
      }
      const points = [];
      for (const character of upper) points.push(0x1f1e6 + character.charCodeAt(0) - 65);
      return h('span', { className: 'wr-flag', 'aria-hidden': true }, String.fromCodePoint(...points));
    }

    /* ---------- data ---------- */

    function initialDirectory() {
      if (FALLBACK !== null && Array.isArray(FALLBACK.stations) && FALLBACK.stations.length > 0) {
        return { status: 'loading', data: { ...FALLBACK, source: 'saved' }, error: null };
      }
      return { status: 'loading', data: null, error: null };
    }

    function useDirectory() {
      const [state, setState] = useState(initialDirectory);
      const requestSeq = useRef(0);

      const load = useCallback(async force => {
        const seq = requestSeq.current + 1;
        requestSeq.current = seq;
        setState(current => ({
          ...current,
          status: current.data === null ? 'loading' : 'refreshing',
          error: null,
        }));
        try {
          const response = await fetch(appBase() + DATA_PATH + (force ? '?refresh=1' : ''), {
            cache: 'no-store',
            headers: { accept: 'application/json' },
          });
          const body = await response.json().catch(() => null);
          if (!response.ok) {
            const detail = body && (body.detail || body.error);
            throw new Error(detail || 'HTTP ' + response.status);
          }
          if (body === null || !Array.isArray(body.stations)) throw new Error('The directory response was not valid');
          if (requestSeq.current !== seq) return;
          setState({ status: 'ready', data: body, error: null });
        } catch (error) {
          if (requestSeq.current !== seq) return;
          const message = error instanceof Error ? error.message : String(error);
          setState(current => {
            if (current.data !== null) return { ...current, status: 'ready', error: message };
            if (FALLBACK !== null && Array.isArray(FALLBACK.stations) && FALLBACK.stations.length > 0) {
              return { status: 'ready', data: { ...FALLBACK, source: 'saved' }, error: message };
            }
            return { status: 'error', data: null, error: message };
          });
        }
      }, []);

      useEffect(() => { void load(false); }, [load]);
      useEffect(() => {
        const timer = window.setInterval(() => { void load(false); }, POLL_MS);
        return () => { window.clearInterval(timer); };
      }, [load]);

      return { ...state, refresh: useCallback(() => { void load(true); }, [load]) };
    }

    /* ---------- band ---------- */

    const BAND_W = 1000;
    const BAND_H = 132;
    const BAND_PAD = 30;

    function Tuner({ stations, selected, onSelect, onTogglePlay, unavailable, t }) {
      const total = stations.length;
      const index = selected === null ? 0 : Math.max(0, stations.findIndex(station => station.id === selected.id));
      const svgRef = useRef(null);
      const draggingRef = useRef(false);

      const xFor = useCallback(i => {
        if (total <= 1) return BAND_W / 2;
        return BAND_PAD + (i / (total - 1)) * (BAND_W - BAND_PAD * 2);
      }, [total]);

      const spacing = (BAND_W - BAND_PAD * 2) / Math.max(1, total - 1);
      // Keep the dial legible: when stations are closer than the tick width,
      // sample the scale instead of drawing an unreadable solid block.
      const tickStride = Math.max(1, Math.ceil(1.8 / spacing));
      const tickPaths = useMemo(() => REGION_META.map(meta => {
        let path = '';
        for (let i = 0; i < total; i += tickStride) {
          if (stations[i].region !== meta.id) continue;
          path += 'M' + xFor(i).toFixed(1) + ' 56V98';
        }
        return { id: meta.id, color: meta.color, path };
      }), [stations, total, xFor, tickStride]);

      const groups = useMemo(() => {
        const found = [];
        let current = null;
        for (let i = 0; i < total; i += 1) {
          const region = stations[i].region;
          if (current === null || current.id !== region) {
            current = { id: region, start: i, end: i };
            found.push(current);
          } else {
            current.end = i;
          }
        }
        return found.map(group => ({
          id: group.id,
          label: regionLabel(t, group.id),
          x: (xFor(group.start) + xFor(group.end)) / 2,
          edge: group.start > 0 ? xFor(group.start) : null,
        }));
      }, [stations, total, xFor, t]);

      const tuneFromEvent = useCallback(event => {
        if (total === 0) return;
        const svg = svgRef.current;
        if (svg === null) return;
        const rect = svg.getBoundingClientRect();
        if (rect.width === 0) return;
        const localX = ((event.clientX - rect.left) / rect.width) * BAND_W;
        const fraction = (localX - BAND_PAD) / (BAND_W - BAND_PAD * 2);
        const nextIndex = Math.max(0, Math.min(total - 1, Math.round(fraction * (total - 1))));
        const station = stations[nextIndex];
        if (station) onSelect(station);
      }, [stations, total, onSelect]);

      const handlePointerDown = event => {
        if (total === 0) return;
        draggingRef.current = true;
        if (typeof event.currentTarget.setPointerCapture === 'function') {
          event.currentTarget.setPointerCapture(event.pointerId);
        }
        tuneFromEvent(event);
      };

      const handlePointerMove = event => {
        if (!draggingRef.current) return;
        event.preventDefault();
        tuneFromEvent(event);
      };

      const handlePointerUp = event => {
        draggingRef.current = false;
        if (typeof event.currentTarget.releasePointerCapture === 'function') {
          try { event.currentTarget.releasePointerCapture(event.pointerId); } catch { /* pointer already released */ }
        }
      };

      const moveBy = useCallback(delta => {
        if (total === 0) return;
        const nextIndex = Math.max(0, Math.min(total - 1, index + delta));
        const station = stations[nextIndex];
        if (station) onSelect(station);
      }, [stations, total, index, onSelect]);

      const handleKeyDown = event => {
        if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
          event.preventDefault();
          moveBy(1);
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
          event.preventDefault();
          moveBy(-1);
        } else if (event.key === 'PageUp') {
          event.preventDefault();
          moveBy(10);
        } else if (event.key === 'PageDown') {
          event.preventDefault();
          moveBy(-10);
        } else if (event.key === 'Home') {
          event.preventDefault();
          moveBy(-index);
        } else if (event.key === 'End') {
          event.preventDefault();
          moveBy(total - 1 - index);
        } else if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onTogglePlay();
        }
      };

      const scale = [88, 92, 96, 100, 104, 108];
      const scaleX = value => BAND_PAD + ((value - 87.5) / 20.5) * (BAND_W - BAND_PAD * 2);
      const needleX = xFor(index);
      const frequency = total > 0 ? frequencyAt(index, total).toFixed(2) : '—';
      const selectedPlace = selected === null ? '' : countryName(selected.countryCode, selected.country);

      return h('div', { className: 'wr-tuner-body' },
        h('div', { className: 'wr-tuner-head' },
          h('span', { className: 'wr-mono' }, t('virtualBand')),
          h('span', { className: 'wr-mono' }, total > 0 ? t('channel', { n: channelAt(index) }) + ' / ' + formatCount(total) : t(unavailable ? 'directoryUnavailable' : 'readingBand'))),
        total === 0
          ? h('div', { className: 'wr-band-empty' },
            h('span', { className: 'wr-band-empty-label' }, t(unavailable ? 'directoryUnavailable' : 'readingBand')))
          : h('svg', {
            ref: svgRef,
            viewBox: '0 0 ' + BAND_W + ' ' + BAND_H,
            className: 'wr-band',
            role: 'slider',
            tabIndex: 0,
            'aria-label': t('virtualBand'),
            'aria-orientation': 'horizontal',
            'aria-valuemin': 0,
            'aria-valuemax': Math.max(0, total - 1),
            'aria-valuenow': index,
            'aria-valuetext': selected === null ? '' : (selected.name + (selectedPlace ? ', ' + selectedPlace : '')),
            onPointerDown: handlePointerDown,
            onPointerMove: handlePointerMove,
            onPointerUp: handlePointerUp,
            onPointerCancel: handlePointerUp,
            onKeyDown: handleKeyDown,
          },
          h('line', { x1: BAND_PAD, y1: 101.5, x2: BAND_W - BAND_PAD, y2: 101.5, className: 'wr-band-rule' }),
          h('line', { x1: BAND_PAD, y1: 50.5, x2: BAND_W - BAND_PAD, y2: 50.5, className: 'wr-band-rule is-faint' }),
          scale.map(value => h('g', { key: value },
            h('text', { x: scaleX(value), y: 40, textAnchor: 'middle', className: 'wr-scale-label' }, String(value)),
            h('line', { x1: scaleX(value), y1: 44, x2: scaleX(value), y2: 50, className: 'wr-scale-tick' }))),
          groups.map(group => h('text', {
            key: 'label-' + group.id,
            x: group.x,
            y: 18,
            textAnchor: 'middle',
            className: 'wr-region-label',
          }, group.label)),
          groups.map(group => group.edge === null ? null : h('line', {
            key: 'divider-' + group.id,
            x1: group.edge,
            y1: 54,
            x2: group.edge,
            y2: 100,
            className: 'wr-band-divider',
          })),
          tickPaths.map(region => region.path === '' ? null : h('path', {
            key: 'ticks-' + region.id,
            d: region.path,
            stroke: region.color,
            strokeWidth: 1.15,
            strokeLinecap: 'round',
            opacity: 0.72,
          })),
          h('line', { x1: needleX, y1: 46, x2: needleX, y2: 102, className: 'wr-needle' }),
          h('path', {
            d: 'M' + (needleX - 4.6) + ' 45L' + (needleX + 4.6) + ' 45L' + needleX + ' 54Z',
            className: 'wr-needle-head',
          })),
        h('div', { className: 'wr-readout' },
          h('span', { className: 'wr-freq' }, frequency),
          h('span', { className: 'wr-freq-unit' }, 'MHz'),
          h('span', { className: 'wr-readout-sep' }),
          h('span', { className: 'wr-readout-name' }, selected === null ? '—' : selected.name),
          h('span', { className: 'wr-readout-country' }, selected === null ? '' : countryName(selected.countryCode, selected.country))),
        h('p', { className: 'wr-hint' }, t('tuneHint')));
    }

    /* ---------- now playing ---------- */

    function NowPlaying({ station, status, errorText, volume, muted, unavailable, onToggle, onPrev, onNext, onVolume, onMute, t }) {
      const [now, setNow] = useState(() => Date.now());
      useEffect(() => {
        const timer = window.setInterval(() => setNow(Date.now()), 30000);
        return () => { window.clearInterval(timer); };
      }, []);
      const meta = STATUS_META[status] || STATUS_META.idle;
      const live = status === 'playing' || status === 'buffering' || status === 'connecting';
      const usableLon = station === null
        ? null
        : (typeof station.lon === 'number' ? station.lon : (COUNTRY_LON[station.countryCode] ?? null));
      const approximateTime = station !== null && typeof station.lon !== 'number';
      const clock = usableLon === null ? null : stationClock(usableLon, now);
      const strength = station === null ? 0 : signalStrength(station.bitrate);
      const format = station === null
        ? t('unknown')
        : [station.codec || '', station.bitrate > 0 ? station.bitrate + ' kbps' : ''].filter(Boolean).join(' · ') || t('unknown');

      return h('div', { className: 'wr-now-body' },
        h('div', { className: 'wr-now-head' },
          h('span', { className: 'wr-mono wr-label' }, t('nowPlaying')),
          h('span', { className: 'wr-now-status ' + meta.tone, role: 'status' },
            h('span', { className: 'wr-dot is-' + meta.tone }),
            t(meta.labelKey))),
        station === null
          ? h('div', { className: 'wr-now-empty' },
            h('p', null, t(unavailable ? 'noStation' : 'standby')),
            h('span', null, t(unavailable ? 'noStationBody' : 'subtitleLoading')))
          : h(React.Fragment, null,
            h('div', { className: 'wr-station-line' },
              h(Flag, { code: station.countryCode }),
              h('h2', { className: 'wr-station-name', title: station.name }, station.name)),
            h('div', { className: 'wr-station-sub' },
              station.country || station.countryCode ? h('span', null, countryName(station.countryCode, station.country)) : null,
              (station.country || station.countryCode) && station.language ? h('span', { className: 'wr-sub-dot' }, '·') : null,
              station.language ? h('span', null, station.language) : null,
              station.country || station.countryCode || station.language ? h('span', { className: 'wr-sub-dot' }, '·') : null,
              h('span', { className: 'wr-region-value' }, regionLabel(t, station.region))),
            Array.isArray(station.tags) && station.tags.length > 0
              ? h('div', { className: 'wr-tags' }, station.tags.slice(0, 3).map(tag => h('span', { key: tag, className: 'wr-tag' }, tag)))
              : null,
            status === 'error'
              ? h('div', { className: 'wr-now-error', role: 'alert' },
                h('strong', null, t('signalLost')),
                h('span', null, errorText || t('signalLostBody')),
                h('div', { className: 'wr-inline-actions' },
                  h('button', { type: 'button', className: 'wr-btn wr-btn-sm', onClick: onToggle }, t('retry')),
                  h('button', { type: 'button', className: 'wr-btn wr-btn-sm', onClick: onNext }, t('skip'))))
              : null,
            h('div', { className: 'wr-spectrum' + (status === 'playing' ? ' is-on' : ''), 'aria-hidden': true },
              Array.from({ length: 26 }, (_, i) => h('span', {
                key: i,
                className: 'wr-spectrum-bar',
                style: {
                  animationDelay: ((i * 7) % 13) * 0.06 + 's',
                  animationDuration: (0.6 + ((i * 3) % 7) * 0.12) + 's',
                },
              }))),
            h('div', { className: 'wr-transport' },
              h('button', { type: 'button', className: 'wr-skip', onClick: onPrev, 'aria-label': t('previous'), title: t('previous') }, h(PrevGlyph)),
              h('button', {
                type: 'button',
                className: 'wr-play',
                onClick: onToggle,
                'aria-label': live ? t('pause') : t('play'),
                title: live ? t('pause') : t('play'),
              }, live ? h(PauseGlyph, { size: 16 }) : h(PlayGlyph, { size: 17 })),
              h('button', { type: 'button', className: 'wr-skip', onClick: onNext, 'aria-label': t('next'), title: t('next') }, h(NextGlyph)),
              h('div', { className: 'wr-volume' },
                h('button', { type: 'button', className: 'wr-mute', onClick: onMute, 'aria-label': muted ? t('unmute') : t('mute'), title: muted ? t('unmute') : t('mute') }, muted ? h(MuteGlyph) : h(VolumeGlyph)),
                h('input', {
                  type: 'range',
                  min: 0,
                  max: 100,
                  step: 1,
                  value: Math.round((muted ? 0 : volume) * 100),
                  'aria-label': t('volume'),
                  onChange: event => onVolume(Number(event.target.value) / 100),
                }))),
            h('div', { className: 'wr-meters' },
              h('div', { className: 'wr-meter' },
                h('span', { className: 'wr-meter-label' }, t('signal')),
                h('span', { className: 'wr-signal', 'aria-hidden': true },
                  Array.from({ length: 5 }, (_, i) => h('span', { key: i, className: i < strength ? 'is-on' : '' })))),
              h('div', { className: 'wr-meter' },
                h('span', { className: 'wr-meter-label' }, t('format')),
                h('span', { className: 'wr-meter-value' }, format)),
              h('div', { className: 'wr-meter' },
                h('span', { className: 'wr-meter-label', title: t('localTimeHint') }, approximateTime ? t('localTimeApprox') : t('localTime')),
                h('span', { className: 'wr-meter-value' }, clock === null ? '—' : clock.clock + ' ' + clock.offset))),
            station.homepage
              ? h('a', { className: 'wr-link', href: station.homepage, target: '_blank', rel: 'noopener noreferrer' },
                t('visit'), h(LinkGlyph))
              : null));
    }

    /* ---------- station row ---------- */

    function StationRow({ station, selected, active, paused, favorite, onPlay, onToggleFavorite, t }) {
      return h('li', { className: 'wr-row' + (selected ? ' is-selected' : '') },
        h('button', {
          type: 'button',
          className: 'wr-row-main',
          onClick: () => onPlay(station),
          'aria-current': selected ? 'true' : undefined,
          title: station.name + (station.country ? ' · ' + station.country : ''),
        },
        h('span', { className: 'wr-row-flag' }, h(Flag, { code: station.countryCode })),
        h('span', { className: 'wr-row-text' },
          h('span', { className: 'wr-row-name' },
            active ? h(MiniEq, { paused }) : null,
            h('span', null, station.name)),
          h('span', { className: 'wr-row-meta' },
            [countryName(station.countryCode, station.country) || regionLabel(t, station.region), station.language, Array.isArray(station.tags) ? station.tags[0] : ''].filter(Boolean).join(' · '))),
        h('span', { className: 'wr-row-side' },
          station.bitrate > 0 ? h('span', { className: 'wr-row-kbps' }, station.bitrate + 'k') : null)),
        h('button', {
          type: 'button',
          className: 'wr-star' + (favorite ? ' is-on' : ''),
          onClick: () => onToggleFavorite(station.id),
          'aria-pressed': favorite,
          'aria-label': favorite ? t('unfavorite') : t('favorite'),
          title: favorite ? t('unfavorite') : t('favorite'),
        }, h(StarGlyph, { filled: favorite })));
    }

    /* ---------- page ---------- */

    function WorldRadioPage(props) {
      const t = props.t;
      const directory = useDirectory();
      const data = directory.data;
      const stations = data !== null && Array.isArray(data.stations) ? data.stations : [];
      const [storedPrefs] = useState(readPrefs);

      const [selectedId, setSelectedId] = useState(null);
      const [playingId, setPlayingId] = useState(null);
      const [status, setStatus] = useState('idle');
      const [errorText, setErrorText] = useState('');
      const [volume, setVolume] = useState(() => clamp01(storedPrefs.volume));
      const [muted, setMuted] = useState(storedPrefs.muted === true);
      const [region, setRegion] = useState('all');
      const [country, setCountry] = useState('all');
      const [query, setQuery] = useState('');
      const [favorites, setFavorites] = useState(readFavorites);
      const [visible, setVisible] = useState(PAGE_SIZE);
      const audioRef = useRef(null);
      const tuneTimerRef = useRef(null);
      const prefsRef = useRef({ volume, muted });
      prefsRef.current = { volume, muted };

      const selected = useMemo(() => {
        if (stations.length === 0) return null;
        return stations.find(station => station.id === selectedId) || stations[0];
      }, [stations, selectedId]);

      useEffect(() => {
        if (stations.length === 0) return;
        setSelectedId(current => {
          if (current !== null && stations.some(station => station.id === current)) return current;
          const prefs = readPrefs();
          if (typeof prefs.lastId === 'string' && stations.some(station => station.id === prefs.lastId)) return prefs.lastId;
          return stations[0].id;
        });
      }, [stations]);

      useEffect(() => {
        const audio = audioRef.current;
        if (audio === null) return;
        try { audio.volume = muted ? 0 : volume; } catch { /* volume is read-only on some mobile browsers */ }
      }, [volume, muted]);

      useEffect(() => {
        const timer = window.setTimeout(() => writePrefs(prefsRef.current), 250);
        return () => { window.clearTimeout(timer); };
      }, [volume, muted]);

      useEffect(() => () => { writePrefs(prefsRef.current); }, []);

      useEffect(() => {
        if (playingId === null || stations.some(station => station.id === playingId)) return;
        const audio = audioRef.current;
        if (audio !== null) {
          audio.pause();
          audio.removeAttribute('src');
          audio.load();
        }
        setPlayingId(null);
        setStatus('idle');
      }, [stations, playingId]);

      useEffect(() => () => {
        if (tuneTimerRef.current !== null) window.clearTimeout(tuneTimerRef.current);
      }, []);

      useEffect(() => { setVisible(PAGE_SIZE); }, [region, country, query]);

      useEffect(() => {
        if (status !== 'paused' && status !== 'error' && status !== 'idle') return;
        if (tuneTimerRef.current !== null) {
          window.clearTimeout(tuneTimerRef.current);
          tuneTimerRef.current = null;
        }
      }, [status]);

      useEffect(() => {
        const deadline = status === 'connecting' ? 15000 : status === 'buffering' ? 25000 : null;
        if (deadline === null) return undefined;
        const timer = window.setTimeout(() => {
          const audio = audioRef.current;
          if (audio !== null) audio.pause();
          setStatus('error');
          setErrorText(t('signalLostBody'));
        }, deadline);
        return () => { window.clearTimeout(timer); };
      }, [status, playingId, t]);

      const saveLast = useCallback(station => {
        if (station !== null) writePrefs({ lastId: station.id });
      }, []);

      const start = useCallback(station => {
        if (station === null) return;
        const audio = audioRef.current;
        if (audio === null) return;
        if (tuneTimerRef.current !== null) {
          window.clearTimeout(tuneTimerRef.current);
          tuneTimerRef.current = null;
        }
        setSelectedId(station.id);
        setPlayingId(station.id);
        setStatus('connecting');
        setErrorText('');
        saveLast(station);
        try {
          audio.pause();
          audio.src = station.url;
          audio.load();
          const attempt = audio.play();
          if (attempt && typeof attempt.then === 'function') {
            attempt.then(() => setStatus('playing')).catch(error => {
              if (error && error.name === 'AbortError') return;
              setStatus('error');
              setErrorText(error && error.name === 'NotAllowedError' ? t('autoplayBlocked') : t('signalLostBody'));
            });
          }
        } catch {
          setStatus('error');
          setErrorText(t('signalLostBody'));
        }
      }, [saveLast, t]);

      const step = useCallback(delta => {
        if (stations.length === 0) return;
        const index = Math.max(0, stations.findIndex(station => station.id === (selected === null ? '' : selected.id)));
        const next = stations[(index + delta + stations.length) % stations.length];
        start(next);
      }, [stations, selected, start]);

      const toggle = useCallback(() => {
        const audio = audioRef.current;
        if (audio === null || selected === null) return;
        if (status === 'playing' || status === 'buffering' || status === 'connecting') {
          if (tuneTimerRef.current !== null) {
            window.clearTimeout(tuneTimerRef.current);
            tuneTimerRef.current = null;
          }
          audio.pause();
          setStatus('paused');
          return;
        }
        if (status === 'paused' && playingId === selected.id) {
          setStatus('connecting');
          setErrorText('');
          const attempt = audio.play();
          if (attempt && typeof attempt.then === 'function') {
            attempt.then(() => setStatus('playing')).catch(error => {
              if (error && error.name === 'AbortError') return;
              setStatus('error');
              setErrorText(error && error.name === 'NotAllowedError' ? t('autoplayBlocked') : t('signalLostBody'));
            });
          }
          return;
        }
        start(selected);
      }, [selected, status, playingId, start, t]);

      const playStation = useCallback(station => {
        if (station === null) return;
        if (station.id === playingId && (status === 'playing' || status === 'buffering' || status === 'connecting')) {
          toggle();
          return;
        }
        start(station);
      }, [playingId, status, toggle, start]);

      const selectStation = useCallback(station => {
        if (station === null) return;
        setSelectedId(station.id);
        const tuning = status === 'playing' || status === 'buffering' || status === 'connecting';
        // The dial is a continuous control: wait for the sweep to settle
        // before moving the stream, so dragging does not fire a stream per tick.
        if (tuneTimerRef.current !== null) {
          window.clearTimeout(tuneTimerRef.current);
          tuneTimerRef.current = null;
        }
        if (!tuning || station.id === playingId) return;
        tuneTimerRef.current = window.setTimeout(() => {
          tuneTimerRef.current = null;
          start(station);
        }, 380);
      }, [status, start, playingId]);

      const changeVolume = useCallback(value => {
        const next = clamp01(value);
        setVolume(next);
        setMuted(next === 0);
      }, []);

      const toggleMute = useCallback(() => {
        setMuted(current => !current);
      }, []);

      const toggleFavorite = useCallback(stationId => {
        setFavorites(current => {
          const next = current.includes(stationId)
            ? current.filter(id => id !== stationId)
            : [stationId, ...current].slice(0, MAX_FAVORITES);
          writeFavorites(next);
          return next;
        });
      }, []);

      const countries = useMemo(() => {
        const found = new Map();
        for (const station of stations) {
          if (region === 'favorites' && !favorites.includes(station.id)) continue;
          if (region !== 'all' && region !== 'favorites' && station.region !== region) continue;
          const code = station.countryCode;
          if (typeof code !== 'string' || !/^[A-Z]{2}$/.test(code)) continue;
          const entry = found.get(code) || {
            code,
            name: countryName(code, station.country),
            count: 0,
          };
          entry.count += 1;
          found.set(code, entry);
        }
        return [...found.values()].sort((left, right) => left.name.localeCompare(right.name));
      }, [stations, region, favorites]);

      useEffect(() => { setCountry('all'); }, [region]);

      useEffect(() => {
        if (country === 'all') return;
        if (countries.some(entry => entry.code === country)) return;
        setCountry('all');
      }, [countries, country]);

      const stationIds = useMemo(() => new Set(stations.map(station => station.id)), [stations]);
      const favoriteCount = useMemo(() => favorites.filter(id => stationIds.has(id)).length, [favorites, stationIds]);
      const regionCounts = useMemo(() => {
        const counts = {};
        for (const station of stations) counts[station.region] = (counts[station.region] || 0) + 1;
        return counts;
      }, [stations]);

      const filtered = useMemo(() => {
        const needle = query.trim().toLowerCase();
        return stations.filter(station => {
          if (region === 'favorites' && !favorites.includes(station.id)) return false;
          if (region !== 'all' && region !== 'favorites' && station.region !== region) return false;
          if (country !== 'all' && station.countryCode !== country) return false;
          if (needle === '') return true;
          const haystack = [
            station.name,
            countryName(station.countryCode, station.country),
            station.country,
            station.countryCode,
            station.language,
            station.region,
            ...(Array.isArray(station.tags) ? station.tags : []),
          ].join(' ').toLowerCase();
          return haystack.includes(needle);
        });
      }, [stations, region, country, query, favorites]);

      const shown = filtered.slice(0, visible);
      const loading = directory.status === 'loading' && stations.length === 0;
      const failed = directory.status === 'error' && stations.length === 0;
      const unavailable = stations.length === 0 && !loading;
      const saved = data !== null && data.source === 'saved';
      const stale = data !== null && data.stale === true;
      const savedBanner = saved && (directory.status === 'ready' || directory.error !== null);
      const partialBanner = !saved && !stale && directory.error === null && data !== null && data.counts && data.counts.failedCountries > 0;
      const refreshFailed = stale || (directory.error !== null && data !== null);
      const asOf = data === null ? '—' : clockOf(data.asOf);
      const countryCount = data !== null && data.counts && typeof data.counts.countries === 'number' ? data.counts.countries : 0;
      const headerLabel = directory.status === 'error' ? t('offline') : loading ? t('connectingShort') : directory.status === 'refreshing' ? t('refreshing') : saved ? t('saved') : refreshFailed ? t('stale') : t('live');
      const headerDot = directory.status === 'error' ? 'error' : refreshFailed || loading || saved ? 'warn' : 'live';
      const pendingTune = selected !== null && playingId !== null && selected.id !== playingId
        && (status === 'playing' || status === 'buffering' || status === 'connecting');
      const displayStatus = pendingTune ? 'connecting' : status;
      const activeStationId = pendingTune && selected !== null ? selected.id : playingId;

      return h('div', { className: 'wr-root' },
        h('audio', {
          ref: audioRef,
          preload: 'none',
          playsInline: true,
          className: 'wr-audio',
          onPlaying: () => { setStatus('playing'); setErrorText(''); },
          onWaiting: () => setStatus(current => (current === 'playing' ? 'buffering' : current)),
          onStalled: () => setStatus(current => (current === 'playing' ? 'buffering' : current)),
          onPause: () => setStatus(current => (current === 'playing' || current === 'buffering' ? 'paused' : current)),
          onError: () => {
            setStatus(current => (current === 'idle' ? current : 'error'));
            setErrorText(t('signalLostBody'));
          },
        }),
        h('div', { className: 'wr-scroll' },
          h('div', { className: 'wr-page' },
            h('header', { className: 'wr-head' },
              h('div', { className: 'wr-eyebrow' },
                h('span', { className: 'wr-brandline' }, h(PanelIcon, { size: 14, active: true }), t('kicker')),
                h('span', { className: 'wr-mono' }, t('bandId'))),
              h('div', { className: 'wr-title-row' },
                h('div', { className: 'wr-title-block' },
                  h('h1', { className: 'wr-title' }, t('title')),
                  h('p', { className: 'wr-sub' }, stations.length > 0
                    ? t('subtitle', { n: formatCount(stations.length), c: formatCount(countryCount) })
                    : t('subtitleLoading'))),
                h('div', { className: 'wr-head-actions' },
                  h('span', { className: 'wr-status' },
                    h('span', { className: 'wr-dot is-' + headerDot }),
                    headerLabel),
                  h('button', {
                    type: 'button',
                    className: 'wr-refresh',
                    onClick: directory.refresh,
                    disabled: directory.status === 'refreshing' || loading,
                    'aria-label': t('refresh'),
                    title: t('refresh'),
                  }, h(RefreshGlyph, { className: (directory.status === 'refreshing' ? 'wr-spin' : ''), size: 14 })))),
              h('div', { className: 'wr-meta-line' },
                h('span', null, t('stationCount', { n: formatCount(stations.length) })),
                h('span', null, t('countryCount', { c: formatCount(countryCount) })),
                h('span', null, t('updated', { time: asOf })))),

            savedBanner || partialBanner || refreshFailed
              ? h('div', { className: 'wr-banner', title: directory.error || undefined },
                h(AlertGlyph),
                h('span', null, savedBanner
                  ? t('savedBanner', { time: asOf })
                  : partialBanner
                    ? t('partialBanner', { n: formatCount(data.counts.failedCountries) })
                    : t('staleBanner', { time: asOf })),
                h('button', { type: 'button', className: 'wr-btn wr-btn-sm', onClick: directory.refresh }, t('retry')))
              : null,

            h('section', { className: 'wr-console' },
              h('div', { className: 'wr-panel wr-tuner' },
                h('div', { className: 'wr-panel-head' },
                  h('span', { className: 'wr-mono wr-label' }, t('tunerTitle')),
                  h('span', { className: 'wr-mono wr-panel-id' }, 'RX-01')),
                h(Tuner, {
                  stations,
                  selected,
                  onSelect: selectStation,
                  onTogglePlay: toggle,
                  unavailable,
                  t,
                })),
              h('div', { className: 'wr-panel wr-now' },
                h(NowPlaying, {
                  station: selected,
                  status: displayStatus,
                  errorText,
                  volume,
                  muted,
                  unavailable,
                  onToggle: toggle,
                  onPrev: () => step(-1),
                  onNext: () => step(1),
                  onVolume: changeVolume,
                  onMute: toggleMute,
                  t,
                }))),

            h('section', { className: 'wr-browse' },
              h('div', { className: 'wr-browse-head' },
                h('h2', { className: 'wr-section-title' }, t('browseTitle')),
                h('span', { className: 'wr-section-sub', role: 'status', 'aria-live': 'polite' }, filtered.length === 1 ? t('oneResult') : t('resultCount', { n: formatCount(filtered.length) }))),
              h('div', { className: 'wr-toolbar' },
                h('div', { className: 'wr-chips', role: 'group', 'aria-label': t('regionFilter') },
                  h('button', {
                    type: 'button',
                    className: 'wr-chip' + (region === 'all' ? ' is-on' : ''),
                    onClick: () => setRegion('all'),
                    'aria-pressed': region === 'all',
                  }, t('all'), h('span', { className: 'wr-chip-count' }, formatCount(stations.length))),
                  REGION_META.map(meta => h('button', {
                    key: meta.id,
                    type: 'button',
                    className: 'wr-chip' + (region === meta.id ? ' is-on' : ''),
                    onClick: () => setRegion(meta.id),
                    'aria-pressed': region === meta.id,
                  },
                  h('span', { className: 'wr-chip-dot', style: { background: meta.color } }),
                  t(meta.labelKey),
                  h('span', { className: 'wr-chip-count' }, formatCount(regionCounts[meta.id] || 0)))),
                  h('button', {
                    type: 'button',
                    className: 'wr-chip' + (region === 'favorites' ? ' is-on' : ''),
                    onClick: () => setRegion('favorites'),
                    'aria-pressed': region === 'favorites',
                  }, h(StarGlyph, { size: 11, filled: region === 'favorites' }), t('favorites'), h('span', { className: 'wr-chip-count' }, formatCount(favoriteCount)))),
                h('div', { className: 'wr-search-row' },
                  h('label', { className: 'wr-search' },
                    h(SearchGlyph),
                    h('input', {
                      type: 'search',
                      value: query,
                      placeholder: t('searchPlaceholder'),
                      'aria-label': t('searchLabel'),
                      onChange: event => setQuery(event.target.value),
                    }),
                    query === ''
                      ? null
                      : h('button', { type: 'button', className: 'wr-search-clear', onClick: () => setQuery(''), 'aria-label': t('clearSearch') }, h(CloseGlyph))),
                  h('label', { className: 'wr-country' },
                    h('span', { className: 'wr-sr-only' }, t('countryFilter')),
                    h('select', {
                      value: country,
                      'aria-label': t('countryFilter'),
                      onChange: event => setCountry(event.target.value),
                    },
                    h('option', { value: 'all' }, t('allCountries', { n: formatCount(countries.length) })),
                    countries.map(entry => h('option', { key: entry.code, value: entry.code },
                      countryName(entry.code, entry.name) + ' (' + formatCount(entry.count) + ')')))))),

              failed
                ? h('div', { className: 'wr-empty wr-error', title: directory.error || undefined },
                  h('span', { className: 'wr-empty-icon' }, h(AlertGlyph, { size: 20 })),
                  h('strong', null, t('errorTitle')),
                  h('p', null, t('errorBody')),
                  h('button', { type: 'button', className: 'wr-btn', onClick: directory.refresh }, t('retry')))
                : loading
                  ? h('div', { className: 'wr-empty' },
                    h('span', { className: 'wr-loading-dot' }),
                    h('strong', null, t('loadingTitle')),
                    h('p', null, t('loadingBody')))
                  : stations.length === 0
                    ? h('div', { className: 'wr-empty' },
                      h('span', { className: 'wr-empty-icon' }, h(AlertGlyph, { size: 18 })),
                      h('strong', null, t('emptyDirectory')),
                      h('p', null, t('emptyDirectoryBody')),
                      h('button', { type: 'button', className: 'wr-btn', onClick: directory.refresh }, t('retry')))
                    : filtered.length === 0
                    ? h('div', { className: 'wr-empty' },
                      h('span', { className: 'wr-empty-icon' }, region === 'favorites' ? h(StarGlyph, { size: 18 }) : h(SearchGlyph, { size: 18 })),
                      h('strong', null, region === 'favorites' && favoriteCount === 0 ? t('emptyFavorites') : t('emptyResults')),
                      h('p', null, region === 'favorites' && favoriteCount === 0 ? t('emptyFavoritesBody') : t('emptyResultsBody')),
                      h('button', {
                        type: 'button',
                        className: 'wr-btn',
                        onClick: () => { setRegion('all'); setCountry('all'); setQuery(''); },
                      }, t('clearFilters')))
                    : h(React.Fragment, null,
                      h('ul', { className: 'wr-list', 'aria-label': t('stationList') },
                        shown.map(station => h(StationRow, {
                          key: station.id,
                          station,
                          selected: selected !== null && selected.id === station.id,
                          active: activeStationId === station.id && (displayStatus === 'playing' || displayStatus === 'buffering' || displayStatus === 'connecting'),
                          paused: displayStatus !== 'playing',
                          favorite: favorites.includes(station.id),
                          onPlay: playStation,
                          onToggleFavorite: toggleFavorite,
                          t,
                        }))),
                      filtered.length > visible
                        ? visible < LOAD_LIMIT
                          ? h('div', { className: 'wr-loadmore' },
                            h('button', {
                              type: 'button',
                              className: 'wr-btn',
                              onClick: () => setVisible(current => Math.min(LOAD_LIMIT, current + PAGE_SIZE)),
                            }, t('loadMore')))
                          : h('p', { className: 'wr-loadlimit' }, t('loadLimit', { n: formatCount(visible) }))
                        : null)),

            h('footer', { className: 'wr-footer' },
              h('p', null,
                t('footerSource') + ' ',
                h('a', { href: 'https://www.radio-browser.info/', target: '_blank', rel: 'noopener noreferrer' }, t('sourceName')),
                '. ',
                t('footerNote')),
              h('span', { className: 'wr-footer-meta' }, t('audioNote'))))));
    }

    /* ---------- styles ---------- */

    const CSS = `
.wr-root{position:relative;display:flex;flex-direction:column;height:100%;min-height:0;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-base);--wr-americas:#3ea6ff;--wr-europe:#8b8cf8;--wr-africa:#2fbf87;--wr-middleeast:#e8a04c;--wr-asiapacific:#e86f92;--wr-mono:ui-monospace,"SF Mono","Cascadia Mono","Roboto Mono",Menlo,Consolas,monospace;}
.wr-scroll{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;}
.wr-page{box-sizing:border-box;max-width:1120px;margin:0 auto;padding:24px clamp(18px,3.2vw,40px) 56px;display:flex;flex-direction:column;}
html[data-platform="darwin"] .wr-page{padding-top:calc(24px + var(--dsh-frame-top-clearance,0px));}
.wr-audio{display:none;}
.wr-mono{font-family:var(--wr-mono);}
.wr-head{display:flex;flex-direction:column;gap:12px;padding-bottom:15px;border-bottom:1px solid var(--dsw-alias-border-l2);}
.wr-eyebrow{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;font-family:var(--wr-mono);font-size:10px;line-height:14px;letter-spacing:.14em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary);}
.wr-brandline{display:inline-flex;align-items:center;gap:7px;color:var(--dsw-alias-label-secondary);}
.wr-title-row{display:flex;align-items:flex-end;justify-content:space-between;gap:18px;flex-wrap:wrap;}
.wr-title-block{min-width:0;flex:1 1 460px;}
.wr-title{margin:0;font-size:clamp(30px,4vw,41px);line-height:1.02;font-weight:650;letter-spacing:-.03em;text-wrap:balance;}
.wr-sub{margin:7px 0 0;max-width:640px;font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary);text-wrap:pretty;}
.wr-head-actions{display:flex;align-items:center;gap:9px;flex:none;}
.wr-status{display:inline-flex;align-items:center;gap:7px;height:29px;padding:0 10px;border:.5px solid var(--dsw-alias-border-l2);border-radius:999px;background:var(--dsw-alias-bg-layer-1);font-family:var(--wr-mono);font-size:10px;line-height:14px;letter-spacing:.08em;text-transform:uppercase;color:var(--dsw-alias-label-secondary);white-space:nowrap;}
.wr-dot{width:6px;height:6px;border-radius:50%;background:var(--dsw-alias-state-idle-primary);flex:none;}
.wr-dot.is-live{background:var(--dsw-alias-state-success-primary);box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-state-success-primary) 18%,transparent);}
.wr-dot.is-warn{background:var(--dsw-alias-state-warn-primary);box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-state-warn-primary) 16%,transparent);}
.wr-dot.is-error{background:var(--dsw-alias-state-error-primary);box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-state-error-primary) 16%,transparent);}
.wr-refresh{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;padding:0;border:.5px solid var(--dsw-alias-border-l2);border-radius:50%;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);cursor:pointer;flex:none;}
.wr-refresh:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);}
.wr-refresh:disabled{opacity:.55;cursor:default;}
.wr-meta-line{display:flex;align-items:center;gap:16px;flex-wrap:wrap;font-family:var(--wr-mono);font-size:10px;line-height:15px;letter-spacing:.05em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary);}
.wr-warn-text{color:var(--dsw-alias-state-warn-primary);}
.wr-banner{display:flex;align-items:center;gap:8px;margin-top:14px;padding:8px 11px;border:.5px solid color-mix(in srgb,var(--dsw-alias-state-warn-primary) 55%,var(--dsw-alias-border-l2));border-radius:var(--dsw-radius-md);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 7%,var(--dsw-alias-bg-base));font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);}
.wr-banner span{flex:1;min-width:0;}
.wr-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:30px;padding:0 11px;border:.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;line-height:16px;cursor:pointer;white-space:nowrap;}
.wr-btn:hover{background:var(--dsw-alias-interactive-bg-hover);}
.wr-btn-sm{height:26px;padding:0 9px;font-size:11px;}
.wr-console{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(288px,.95fr);gap:14px;margin-top:18px;}
.wr-panel{position:relative;display:flex;flex-direction:column;border:.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-lg);background:var(--dsw-alias-bg-layer-1);overflow:hidden;}
.wr-panel-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:11px 14px 0;}
.wr-label{font-family:var(--wr-mono);font-size:10px;line-height:14px;letter-spacing:.14em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary);}
.wr-panel-id{font-family:var(--wr-mono);font-size:9px;line-height:14px;letter-spacing:.12em;color:var(--dsw-alias-label-tertiary);}
.wr-tuner{padding-bottom:12px;}
.wr-tuner-body{display:flex;flex-direction:column;gap:6px;justify-content:space-between;flex:1;padding:6px 14px 0;}
.wr-tuner-head{display:flex;align-items:center;justify-content:space-between;gap:10px;font-family:var(--wr-mono);font-size:9px;line-height:14px;letter-spacing:.1em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary);}
.wr-band{display:block;width:100%;height:auto;margin-top:2px;touch-action:none;cursor:ew-resize;outline:none;user-select:none;}
.wr-band:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-brand-primary));outline-offset:3px;border-radius:var(--dsw-radius-sm);}
.wr-band-rule{stroke:var(--dsw-alias-border-l2);stroke-width:1;}
.wr-band-rule.is-faint{stroke:var(--dsw-alias-border-l1);}
.wr-scale-label{font-family:var(--wr-mono);font-size:20px;letter-spacing:.03em;fill:var(--dsw-alias-label-tertiary);}
.wr-scale-tick{stroke:var(--dsw-alias-border-l3);stroke-width:1;}
.wr-region-label{font-family:var(--wr-mono);font-size:18px;letter-spacing:.1em;text-transform:uppercase;fill:var(--dsw-alias-label-secondary);opacity:.85;}
.wr-band-divider{stroke:var(--dsw-alias-border-l2);stroke-width:1;stroke-dasharray:2 4;}
.wr-needle{stroke:var(--dsw-alias-brand-primary);stroke-width:2;filter:drop-shadow(0 0 4px color-mix(in srgb,var(--dsw-alias-brand-primary) 55%,transparent));}
.wr-needle-head{fill:var(--dsw-alias-brand-primary);}
.wr-band-empty{display:flex;align-items:center;justify-content:center;height:100px;margin-top:4px;border-top:.5px solid var(--dsw-alias-border-l1);border-bottom:.5px solid var(--dsw-alias-border-l1);background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--dsw-alias-brand-primary) 8%,transparent),transparent) 0 0/40% 100% no-repeat;animation:wr-scan 2.4s ease-in-out infinite;overflow:hidden;}
.wr-band-empty-label{font-family:var(--wr-mono);font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary);}
@keyframes wr-scan{0%{background-position:-40% 0;}100%{background-position:140% 0;}}
.wr-readout{display:flex;align-items:baseline;gap:7px;min-width:0;padding:4px 2px 0;flex-wrap:wrap;}
.wr-freq{min-width:74px;font-family:var(--wr-mono);font-size:29px;line-height:1;font-weight:600;letter-spacing:-.02em;font-variant-numeric:tabular-nums;}
.wr-freq-unit{font-family:var(--wr-mono);font-size:9px;letter-spacing:.13em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary);}
.wr-readout-sep{width:1px;height:18px;background:var(--dsw-alias-border-l2);align-self:center;margin:0 3px;}
.wr-readout-name{flex:1;min-width:0;font-size:14px;line-height:20px;font-weight:550;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.wr-readout-country{font-family:var(--wr-mono);font-size:9px;line-height:14px;letter-spacing:.08em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary);white-space:nowrap;}
.wr-hint{margin:2px 0 0;font-family:var(--wr-mono);font-size:9px;line-height:14px;letter-spacing:.02em;color:var(--dsw-alias-label-tertiary);}
.wr-now-body{display:flex;flex-direction:column;gap:8px;min-width:0;padding:10px 14px 12px;height:100%;}
.wr-now-head{display:flex;align-items:center;justify-content:space-between;gap:8px;}
.wr-now-status{display:inline-flex;align-items:center;gap:6px;font-family:var(--wr-mono);font-size:9px;line-height:13px;letter-spacing:.1em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary);white-space:nowrap;}
.wr-now-status.live{color:var(--dsw-alias-state-success-primary);}
.wr-now-status.warn{color:var(--dsw-alias-state-warn-primary);}
.wr-now-status.error{color:var(--dsw-alias-state-error-primary);}
.wr-station-line{display:flex;align-items:center;gap:8px;min-width:0;}
.wr-flag{flex:none;font-size:17px;line-height:1;filter:saturate(.92);}
.wr-station-name{margin:0;font-size:17px;line-height:21px;font-weight:600;letter-spacing:-.01em;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-width:0;}
.wr-station-sub{display:flex;align-items:center;gap:5px;flex-wrap:wrap;font-family:var(--wr-mono);font-size:10px;line-height:14px;color:var(--dsw-alias-label-tertiary);}
.wr-sub-dot{color:var(--dsw-alias-label-tertiary);opacity:.6;}
.wr-tags{display:flex;align-items:center;gap:4px;flex-wrap:wrap;}
.wr-tag{font-family:var(--wr-mono);font-size:8.5px;line-height:12px;letter-spacing:.05em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary);border:.5px solid var(--dsw-alias-border-l2);border-radius:3px;padding:2px 4px;max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.wr-spectrum{display:flex;align-items:flex-end;gap:2px;height:24px;margin-top:2px;overflow:hidden;}
.wr-spectrum-bar{flex:1;height:100%;transform:scaleY(.1);transform-origin:bottom;border-radius:1px;background:linear-gradient(to top,color-mix(in srgb,var(--dsw-alias-brand-primary) 35%,transparent),var(--dsw-alias-brand-primary));opacity:.42;animation:wr-eq 1.1s ease-in-out infinite alternate;animation-play-state:paused;}
.wr-spectrum.is-on .wr-spectrum-bar{animation-play-state:running;opacity:.92;}
@keyframes wr-eq{from{transform:scaleY(.08);}to{transform:scaleY(1);}}
.wr-transport{display:flex;align-items:center;gap:7px;margin-top:2px;}
.wr-play{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;padding:0;border:.5px solid var(--dsw-alias-label-primary);border-radius:50%;background:var(--dsw-alias-label-primary);color:var(--dsw-alias-bg-base);cursor:pointer;flex:none;}
.wr-play:hover{background:var(--dsw-alias-button-primary-hover,var(--dsw-alias-label-primary));}
.wr-skip{display:inline-flex;align-items:center;justify-content:center;width:29px;height:29px;padding:0;border:.5px solid var(--dsw-alias-border-l2);border-radius:50%;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);cursor:pointer;flex:none;}
.wr-skip:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);}
.wr-volume{display:flex;align-items:center;gap:5px;margin-left:auto;flex:1;min-width:86px;max-width:132px;}
.wr-mute{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;padding:0;border:0;border-radius:var(--dsw-radius-sm);background:transparent;color:var(--dsw-alias-label-tertiary);cursor:pointer;flex:none;}
.wr-mute:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);}
.wr-volume input{flex:1;min-width:0;height:16px;accent-color:var(--dsw-alias-brand-primary);cursor:pointer;}
.wr-meters{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:2px;padding-top:8px;border-top:.5px solid var(--dsw-alias-border-l1);}
.wr-meter{display:flex;flex-direction:column;gap:3px;min-width:0;}
.wr-meter-label{font-family:var(--wr-mono);font-size:8.5px;line-height:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary);}
.wr-meter-value{font-family:var(--wr-mono);font-size:10px;line-height:14px;color:var(--dsw-alias-label-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.wr-signal{display:inline-flex;align-items:flex-end;gap:2px;height:13px;}
.wr-signal span{display:block;width:4px;border-radius:1px;background:var(--dsw-alias-border-l3);}
.wr-signal span:nth-child(1){height:20%;}
.wr-signal span:nth-child(2){height:40%;}
.wr-signal span:nth-child(3){height:60%;}
.wr-signal span:nth-child(4){height:80%;}
.wr-signal span:nth-child(5){height:100%;}
.wr-signal span.is-on{background:var(--dsw-alias-state-success-primary);}
.wr-link{display:inline-flex;align-items:center;gap:4px;align-self:flex-start;font-family:var(--wr-mono);font-size:9.5px;line-height:14px;letter-spacing:.04em;color:var(--dsw-alias-label-tertiary);text-decoration:none;}
.wr-link:hover{color:var(--dsw-alias-label-primary);text-decoration:underline;text-underline-offset:2px;}
.wr-now-error{display:flex;flex-direction:column;gap:5px;padding:7px 9px;border:.5px solid color-mix(in srgb,var(--dsw-alias-state-error-primary) 50%,var(--dsw-alias-border-l2));border-radius:var(--dsw-radius-md);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 7%,var(--dsw-alias-bg-layer-1));font-size:11px;line-height:15px;color:var(--dsw-alias-label-secondary);}
.wr-now-error strong{font-family:var(--wr-mono);font-size:9px;line-height:13px;letter-spacing:.1em;text-transform:uppercase;color:var(--dsw-alias-state-error-primary);}
.wr-inline-actions{display:flex;gap:5px;margin-top:1px;}
.wr-now-empty{margin:auto 0;display:flex;flex-direction:column;gap:4px;padding:16px 0;}
.wr-now-empty p{margin:0;font-size:14px;line-height:20px;color:var(--dsw-alias-label-secondary);}
.wr-now-empty span{font-family:var(--wr-mono);font-size:10px;line-height:14px;color:var(--dsw-alias-label-tertiary);}
.wr-browse{margin-top:24px;display:flex;flex-direction:column;}
.wr-browse-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:9px;}
.wr-section-title{margin:0;font-family:var(--wr-mono);font-size:10px;line-height:14px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:var(--dsw-alias-label-secondary);}
.wr-section-sub{font-family:var(--wr-mono);font-size:10px;line-height:14px;letter-spacing:.04em;color:var(--dsw-alias-label-tertiary);}
.wr-toolbar{display:flex;flex-direction:column;gap:7px;padding:0 0 10px;border-bottom:.5px solid var(--dsw-alias-border-l2);}
.wr-chips{display:flex;align-items:center;gap:2px;flex-wrap:wrap;}
.wr-chip{display:inline-flex;align-items:center;gap:5px;flex:none;height:27px;padding:0 9px;border:0;border-radius:999px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;line-height:16px;cursor:pointer;}
.wr-chip:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);}
.wr-chip.is-on{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);box-shadow:inset 0 0 0 .5px var(--dsw-alias-border-l2);}
.wr-chip-dot{width:6px;height:6px;border-radius:50%;flex:none;}
.wr-chip-count{font-family:var(--wr-mono);font-size:9px;line-height:12px;color:var(--dsw-alias-label-tertiary);}
.wr-search-row{display:flex;align-items:center;gap:8px;}
.wr-country{display:inline-flex;align-items:center;flex:none;}
.wr-country select{height:32px;max-width:220px;padding:0 8px;border:.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;line-height:16px;cursor:pointer;}
.wr-country select:hover{background:var(--dsw-alias-interactive-bg-hover);}
.wr-country select:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-brand-primary));outline-offset:1px;}
.wr-sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}
.wr-search{display:flex;align-items:center;gap:7px;flex:1;height:32px;padding:0 7px 0 10px;border:.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-tertiary);}
.wr-search:focus-within{border-color:var(--dsw-alias-brand-primary);box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-brand-primary) 14%,transparent);}
.wr-search input{flex:1;min-width:0;height:30px;padding:0;border:0;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;line-height:16px;outline:none;}
.wr-search input::placeholder{color:var(--dsw-alias-label-tertiary);}
.wr-search input::-webkit-search-cancel-button{display:none;}
.wr-search-clear{display:inline-flex;align-items:center;justify-content:center;flex:none;width:20px;height:20px;padding:0;border:0;border-radius:50%;background:transparent;color:var(--dsw-alias-label-tertiary);cursor:pointer;}
.wr-search-clear:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);}
.wr-list{list-style:none;margin:0;padding:0;border-top:1px solid var(--dsw-alias-border-l2);}
.wr-row{display:flex;align-items:stretch;border-bottom:.5px solid var(--dsw-alias-border-l1);min-width:0;}
.wr-row:hover{background:var(--dsw-alias-interactive-bg-hover);}
.wr-row.is-selected{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 6%,transparent);}
.wr-row.is-selected .wr-row-main{box-shadow:inset 2px 0 0 var(--dsw-alias-brand-primary);}
.wr-row-main{display:grid;grid-template-columns:22px minmax(0,1fr) auto;align-items:center;gap:10px;flex:1;min-width:0;padding:8px 6px 8px 10px;border:0;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer;}
.wr-row-flag{font-size:15px;line-height:1;}
.wr-row-text{display:flex;flex-direction:column;gap:1px;min-width:0;}
.wr-row-name{display:flex;align-items:center;gap:6px;min-width:0;font-size:13px;line-height:18px;font-weight:500;}
.wr-row-name>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.wr-row-meta{font-family:var(--wr-mono);font-size:9.5px;line-height:14px;letter-spacing:.02em;color:var(--dsw-alias-label-tertiary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.wr-row-side{display:flex;align-items:center;gap:4px;}
.wr-row-kbps{font-family:var(--wr-mono);font-size:9px;line-height:12px;color:var(--dsw-alias-label-tertiary);white-space:nowrap;}
.wr-star{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;margin-right:2px;padding:0;border:0;border-radius:var(--dsw-radius-sm);background:transparent;color:var(--dsw-alias-label-tertiary);cursor:pointer;flex:none;align-self:center;}
.wr-star:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);}
.wr-star.is-on{color:var(--dsw-alias-state-warn-primary);}
.wr-eq-mini{display:inline-flex;align-items:flex-end;gap:1px;height:10px;flex:none;}
.wr-eq-mini span{display:block;width:2px;border-radius:1px;background:var(--dsw-alias-brand-primary);animation:wr-eq-mini .8s ease-in-out infinite alternate;}
.wr-eq-mini span:nth-child(1){height:5px;animation-delay:0s;}
.wr-eq-mini span:nth-child(2){height:9px;animation-delay:.18s;}
.wr-eq-mini span:nth-child(3){height:6px;animation-delay:.36s;}
.wr-eq-mini.is-paused span{animation-play-state:paused;}
@keyframes wr-eq-mini{from{transform:scaleY(.5);}to{transform:scaleY(1.1);}}
.wr-empty{display:flex;flex-direction:column;align-items:center;gap:6px;padding:42px 20px 46px;border-top:.5px solid var(--dsw-alias-border-l2);text-align:center;}
.wr-empty-icon{display:flex;align-items:center;justify-content:center;width:38px;height:38px;margin-bottom:2px;border-radius:50%;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-tertiary);}
.wr-empty strong{font-size:14px;line-height:19px;font-weight:600;}
.wr-empty p{max-width:430px;margin:0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary);}
.wr-empty code{max-width:100%;font-family:var(--wr-mono);font-size:10px;line-height:15px;color:var(--dsw-alias-label-tertiary);overflow-wrap:anywhere;}
.wr-empty .wr-btn{margin-top:4px;}
.wr-loading-dot{width:8px;height:8px;margin-bottom:4px;border-radius:50%;background:var(--dsw-alias-brand-primary);animation:wr-blink 1.1s ease-in-out infinite alternate;}
@keyframes wr-blink{from{opacity:.25;}to{opacity:1;}}
.wr-loadmore{display:flex;justify-content:center;padding:16px 0 2px;}
.wr-loadlimit{margin:0;padding:16px 0 2px;text-align:center;font-family:var(--wr-mono);font-size:9.5px;line-height:15px;color:var(--dsw-alias-label-tertiary);}
.wr-footer{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-top:26px;padding-top:12px;border-top:.5px solid var(--dsw-alias-border-l2);font-family:var(--wr-mono);font-size:9.5px;line-height:15px;letter-spacing:.01em;color:var(--dsw-alias-label-tertiary);}
.wr-footer p{margin:0;max-width:700px;}
.wr-footer a{color:var(--dsw-alias-label-secondary);text-decoration:underline;text-underline-offset:2px;}
.wr-footer a:hover{color:var(--dsw-alias-label-primary);}
.wr-footer-meta{white-space:nowrap;}
.wr-spin{animation:wr-spin .9s linear infinite;transform-origin:center;}
@keyframes wr-spin{to{transform:rotate(360deg);}}
.wr-chip:focus-visible,.wr-btn:focus-visible,.wr-refresh:focus-visible,.wr-play:focus-visible,.wr-skip:focus-visible,.wr-mute:focus-visible,.wr-star:focus-visible,.wr-row-main:focus-visible,.wr-search-clear:focus-visible,.wr-link:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-brand-primary));outline-offset:2px;}
@media (max-width:1180px){.wr-console{grid-template-columns:minmax(0,1fr);}.wr-now-body{height:auto;}}
@media (max-width:640px){.wr-search-row{flex-wrap:wrap;}.wr-search{flex-basis:100%;}.wr-country{width:100%;}.wr-country select{width:100%;max-width:none;}.wr-page{padding:18px 16px 44px;}.wr-title-row{gap:12px;}.wr-head-actions{width:100%;justify-content:space-between;}.wr-meta-line{gap:10px;font-size:9px;}.wr-readout-name{flex-basis:100%;}.wr-hint{display:none;}.wr-meters{grid-template-columns:1fr 1fr;}.wr-row-main{grid-template-columns:20px minmax(0,1fr);}.wr-row-side{display:none;}.wr-footer{flex-direction:column;gap:6px;}}
@media (max-width:960px){.wr-region-label{display:none;}}
@media (prefers-reduced-motion:reduce){.wr-spectrum-bar,.wr-eq-mini span,.wr-band-empty,.wr-loading-dot,.wr-spin{animation:none;}.wr-band-empty{background:none;}}
`;

    function installStyles() {
      const tagId = '@local/world-radio/styles';
      if (document.querySelector('style[data-plugin-css="' + tagId + '"]') !== null) return () => {};
      const style = document.createElement('style');
      style.dataset.plugin = '@local/world-radio';
      style.dataset.pluginCss = tagId;
      style.textContent = CSS;
      document.head.appendChild(style);
      return () => { style.remove(); };
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { en: EN }), 'world-radio: dictionaries');
        ctx.effect(installStyles, 'world-radio: styles');
        const t = ctx.locale.bind(NS);
        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
          locale: NS,
        }, WorldRadioPage));
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 12,
          label: () => t('panel'),
          locale: NS,
        }, PanelIcon));
      },
    };
  },
});
