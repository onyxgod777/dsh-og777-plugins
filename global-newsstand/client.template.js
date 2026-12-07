/**
 * Browser half of the Global Newsstand bundle.
 *
 * Adds a "Global newsstand" entry to the left sidebar and the front page it
 * opens in the main column: a live wire, lead and secondary stories, a
 * regional round-up, a reading list, and an article brief drawer. Edition data
 * comes from the bundle's same-origin Host route; the saved snapshot below
 * keeps the page useful while the first live pull is in flight.
 */
window.__ModuleLoader__.load({
  id: '@local/global-newsstand',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useCallback, useEffect, useMemo, useRef, useState } = React;

    const NS = 'globalNewsstand';
    const PANEL_ID = 'global-newsstand';
    const DATA_PATH = 'dsh-newsstand/edition';
    const SAVED_KEY = 'dsh.global-newsstand.saved.v1';
    const PAGE_SIZE = 24;
    const FALLBACK = /*__FALLBACK__*/null;

    const REGIONS = [
      { id: 'americas', labelKey: 'regionAmericas' },
      { id: 'europe', labelKey: 'regionEurope' },
      { id: 'africa', labelKey: 'regionAfrica' },
      { id: 'middleeast', labelKey: 'regionMiddleEast' },
      { id: 'asiapacific', labelKey: 'regionAsiaPacific' },
      { id: 'global', labelKey: 'regionGlobal' },
    ];

    const TOPICS = [
      { id: 'conflict', labelKey: 'topicConflict' },
      { id: 'politics', labelKey: 'topicPolitics' },
      { id: 'business', labelKey: 'topicBusiness' },
      { id: 'technology', labelKey: 'topicTechnology' },
      { id: 'climate', labelKey: 'topicClimate' },
      { id: 'science', labelKey: 'topicScience' },
      { id: 'culture', labelKey: 'topicCulture' },
      { id: 'sport', labelKey: 'topicSport' },
      { id: 'world', labelKey: 'topicWorld' },
    ];

    const EN = {
      panel: 'Global newsstand',
      masthead: 'The Global Newsstand',
      edition: 'International edition',
      kicker: 'The world, in one front page',
      subtitle: 'A live front page from {n} newsrooms on six continents. Open any headline for the brief and the full story at its source.',
      live: 'Live',
      updating: 'Updating',
      connecting: 'Connecting to newsrooms',
      offline: 'Offline',
      savedEdition: 'Saved edition',
      cachedEdition: 'Cached edition',
      updated: 'Updated {time}',
      refresh: 'Refresh',
      retry: 'Try again',
      newsroomCount: '{n} newsrooms',
      storyCount: '{n} stories',
      sourceWarning: '1 feed unavailable',
      sourceWarnings: '{n} feeds unavailable',
      savedFilteredCount: '{shown} of {total} saved match these filters',
      savedLimitNote: 'The reading list holds up to 120 stories; saving another removes the oldest.',
      emptyEditionTitle: 'No stories are available',
      emptyEditionBody: 'The newsroom feeds returned no stories for this edition. Try again in a moment.',
      viewsLabel: 'Newsstand views',
      credits: 'Reporting by the listed newsrooms',
      wireLabel: 'News wire',
      pauseWire: 'Pause the news wire',
      resumeWire: 'Resume the news wire',
      errorTitle: 'The newsstand could not connect',
      errorBody: 'The host route did not return an edition. Check the newsroom feeds and try again.',
      offlineBanner: 'Live newsrooms could not be reached. Showing the saved edition from {time}.',
      cachedBanner: 'The last live update failed. Showing the edition loaded at {time}.',
      staleBanner: 'The host is serving its cached edition from {time}.',
      frontPage: 'Front page',
      readingList: 'Reading list',
      savedCount: '{n} saved',
      searchPlaceholder: 'Search headlines, sources, regions',
      searchLabel: 'Search the edition',
      clearSearch: 'Clear search',
      allRegions: 'All regions',
      regionLabel: 'Region',
      regionGlobal: 'Global',
      regionAmericas: 'Americas',
      regionEurope: 'Europe',
      regionAfrica: 'Africa',
      regionMiddleEast: 'Middle East',
      regionAsiaPacific: 'Asia-Pacific',
      topicsLabel: 'Topics',
      topicAll: 'All topics',
      topicConflict: 'Conflict',
      topicPolitics: 'Politics',
      topicBusiness: 'Business',
      topicTechnology: 'Technology',
      topicClimate: 'Climate',
      topicScience: 'Science & health',
      topicCulture: 'Culture',
      topicSport: 'Sport',
      topicWorld: 'General',
      clearFilters: 'Clear filters',
      filteredEdition: 'Filtered edition',
      searchResultsFor: 'Results for “{q}”',
      resultCount: '{n} stories',
      loadMore: 'Load more stories',
      noResultsTitle: 'No stories match this edition',
      noResultsBody: 'Try a broader search term or another region and topic.',
      emptySavedTitle: 'Your reading list is empty',
      emptySavedBody: 'Save any headline with the bookmark button and it will wait for you here.',
      browseFront: 'Browse the front page',
      leadLabel: 'Lead story',
      alsoToday: 'Also on the front page',
      theBrief: 'The brief',
      briefHint: 'The next stories in the queue',
      newsroomMix: 'Newsroom mix',
      newsroomMixHint: '{shown} of {total} newsrooms with stories',
      aroundWorld: 'Around the world',
      aroundWorldHint: 'The latest from each regional desk',
      savedOn: 'Saved {date}',
      undated: 'Time not given',
      justNow: 'Just now',
      minutesAgo: '{n}m ago',
      hoursAgo: '{n}h ago',
      daysAgo: '{n}d ago',
      readBrief: 'Read brief',
      saveStory: 'Save to reading list',
      removeStory: 'Remove from reading list',
      closeBrief: 'Close brief',
      openSource: 'Read the full story at {source}',
      byline: 'By {author}',
      noSummary: 'No summary was provided by this newsroom.',
      articleBrief: 'Article brief',
      relatedTitle: 'Elsewhere in {topic}',
      relatedHint: 'More coverage from this edition',
      drawerHint: 'Headlines and summaries are shown as published by the source. The full story opens on the newsroom’s site.',
      footerNote: 'Headlines and summaries link to their original newsrooms. This page stores only your reading list in this browser.',
      editionMeta: 'Edition updated {time}',
    };

    /* ---------- icons ---------- */

    function icon(children, size) {
      return h('svg', {
        width: size || 16,
        height: size || 16,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.7,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
        focusable: false,
      }, children);
    }

    function IconSearch({ size }) {
      return icon([
        h('circle', { key: 'c', cx: 11, cy: 11, r: 6.5 }),
        h('path', { key: 'l', d: 'M16 16L21 21' }),
      ], size);
    }

    function IconRefresh({ size, spinning }) {
      return h('svg', {
        className: spinning ? 'gns-spin' : undefined,
        width: size || 15,
        height: size || 15,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.7,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
      },
      h('path', { key: 'a', d: 'M20 7v5h-5' }),
      h('path', { key: 'b', d: 'M4 17v-5h5' }),
      h('path', { key: 'c', d: 'M6.1 8.5A7 7 0 0 1 19 10.1' }),
      h('path', { key: 'd', d: 'M17.9 15.5A7 7 0 0 1 5 13.9' }));
    }

    function IconBookmark({ size, filled }) {
      return h('svg', {
        width: size || 15,
        height: size || 15,
        viewBox: '0 0 24 24',
        fill: filled ? 'currentColor' : 'none',
        stroke: 'currentColor',
        strokeWidth: 1.7,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
      }, h('path', { d: 'M6 4.5h12v16l-6-4.3-6 4.3z' }));
    }

    function IconClose({ size }) {
      return icon([
        h('path', { key: 'a', d: 'M6 6l12 12' }),
        h('path', { key: 'b', d: 'M18 6L6 18' }),
      ], size);
    }

    function IconArrow({ size }) {
      return icon([
        h('path', { key: 'a', d: 'M5 12h14' }),
        h('path', { key: 'b', d: 'M13 6l6 6-6 6' }),
      ], size);
    }

    function IconExternal({ size }) {
      return icon([
        h('path', { key: 'a', d: 'M14 5h5v5' }),
        h('path', { key: 'b', d: 'M19 5l-8 8' }),
        h('path', { key: 'c', d: 'M18 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10' }),
      ], size);
    }

    function IconPause({ size }) {
      return icon([
        h('path', { key: 'a', d: 'M9 5v14' }),
        h('path', { key: 'b', d: 'M15 5v14' }),
      ], size);
    }

    function IconPlay({ size }) {
      return h('svg', {
        width: size || 13,
        height: size || 13,
        viewBox: '0 0 24 24',
        fill: 'currentColor',
        'aria-hidden': true,
      }, h('path', { d: 'M7 4.6l12 7.4-12 7.4z' }));
    }

    function IconInfo({ size }) {
      return icon([
        h('circle', { key: 'a', cx: 12, cy: 12, r: 8.5 }),
        h('path', { key: 'b', d: 'M12 11v5' }),
        h('path', { key: 'c', d: 'M12 8h.01' }),
      ], size);
    }

    function IconGlobe({ size }) {
      return icon([
        h('circle', { key: 'a', cx: 12, cy: 12, r: 8.5 }),
        h('path', { key: 'b', d: 'M3.8 9h16.4M3.8 15h16.4' }),
        h('path', { key: 'c', d: 'M12 3.5c2.3 2.3 3.5 5.1 3.5 8.5S14.3 18.2 12 20.5c-2.3-2.3-3.5-5.1-3.5-8.5S9.7 5.8 12 3.5z' }),
      ], size);
    }

    function IconNewspaper({ size }) {
      return h('svg', {
        width: size || 18,
        height: size || 18,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.6,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
      },
      h('path', { key: 'a', d: 'M4 5.5h13.5A2.5 2.5 0 0 1 20 8v11H6.5A2.5 2.5 0 0 1 4 16.5z' }),
      h('path', { key: 'b', d: 'M7 8.5h6M7 11.5h6M7 14.5h3.5' }),
      h('path', { key: 'c', d: 'M15.5 8.5H18v3h-2.5z' }));
    }

    /* ---------- formatting ---------- */

    function appBase() {
      const scripts = document.querySelectorAll('script[src*="/plugins/"]');
      for (let index = 0; index < scripts.length; index += 1) {
        const source = scripts[index].src;
        const at = source.indexOf('/plugins/');
        if (at !== -1) return source.slice(0, at + 1);
      }
      return new URL('/', document.location.href).href;
    }

    const CLOCK = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });
    const FULL_DATE = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    const SHORT_DATE = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' });
    const LONG_DATE = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });

    function parseTime(value) {
      const date = new Date(value);
      return Number.isNaN(date.getTime()) ? null : date;
    }

    function formatClock(value) {
      const date = parseTime(value);
      return date === null ? '—' : CLOCK.format(date);
    }

    function formatEditionTime(value, includeDate) {
      const date = parseTime(value);
      if (date === null) return '—';
      const clock = CLOCK.format(date);
      return includeDate ? SHORT_DATE.format(date) + ' · ' + clock : clock;
    }

    function fold(value) {
      return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    }

    function formatLongDate(value) {
      const date = parseTime(value);
      return date === null ? '—' : LONG_DATE.format(date);
    }

    function timeAgo(ms, now, t) {
      if (!Number.isFinite(ms)) return t('undated');
      const diff = Math.max(0, now - ms);
      const minutes = Math.floor(diff / 60000);
      if (minutes < 1) return t('justNow');
      if (minutes < 60) return t('minutesAgo', { n: minutes });
      const hours = Math.floor(minutes / 60);
      if (hours < 24) return t('hoursAgo', { n: hours });
      const days = Math.floor(hours / 24);
      if (days < 7) return t('daysAgo', { n: days });
      return SHORT_DATE.format(new Date(ms));
    }

    function leadScore(story, reference) {
      const ageHours = story.publishedAt ? Math.max(0, reference - story.publishedAt) / 3600000 : 24;
      const recency = ageHours < 1 ? 4 : ageHours < 3 ? 3 : ageHours < 6 ? 2 : ageHours < 12 ? 1 : 0;
      const weights = { conflict: 3, politics: 2.4, business: 2, climate: 2, technology: 1.6, science: 1.6, culture: 1.2, sport: 0.8, world: 1 };
      const topic = (Array.isArray(story.topics) ? story.topics : ['world'])[0];
      const image = story.image ? 0.6 : 0;
      const summary = story.summary && story.summary.length > 80 ? 0.3 : 0;
      return recency + (weights[topic] || 1) + image + summary;
    }

    function regionLabel(t, id) {
      const found = REGIONS.find(region => region.id === id);
      return found ? t(found.labelKey) : id;
    }

    function topicLabel(t, id) {
      const found = TOPICS.find(topic => topic.id === id);
      return found ? t(found.labelKey) : id;
    }

    function isHttpUrl(value) {
      return typeof value === 'string' && /^https?:\/\//i.test(value);
    }

    function isStorySnapshot(value) {
      return value !== null && typeof value === 'object'
        && typeof value.id === 'string'
        && typeof value.title === 'string'
        && isHttpUrl(value.url)
        && typeof value.sourceName === 'string';
    }

    function storySnapshot(story) {
      return {
        id: story.id,
        title: story.title,
        url: story.url,
        summary: story.summary || '',
        author: story.author || '',
        image: story.image || '',
        published: story.published || null,
        publishedAt: story.publishedAt || null,
        sourceId: story.sourceId || '',
        sourceName: story.sourceName,
        sourceShort: story.sourceShort || story.sourceName.slice(0, 2),
        sourceDesk: story.sourceDesk || '',
        sourceHomepage: story.sourceHomepage || '',
        sourceRegion: story.sourceRegion || 'global',
        region: story.region || 'global',
        topics: Array.isArray(story.topics) ? story.topics.slice(0, 3) : ['world'],
        savedAt: Date.now(),
      };
    }

    function readSaved() {
      if (typeof window === 'undefined') return [];
      try {
        const parsed = JSON.parse(window.localStorage.getItem(SAVED_KEY) || '[]');
        if (!Array.isArray(parsed)) return [];
        const seen = new Set();
        return parsed.filter(item => {
          if (!isStorySnapshot(item) || seen.has(item.id)) return false;
          seen.add(item.id);
          return true;
        });
      } catch {
        return [];
      }
    }

    function storeSaved(items) {
      if (typeof window === 'undefined') return;
      try {
        window.localStorage.setItem(SAVED_KEY, JSON.stringify(items));
      } catch {
        // A full or blocked localStorage must not take the page down.
      }
    }

    function useEdition() {
      const initial = FALLBACK !== null && Array.isArray(FALLBACK.items) && FALLBACK.items.length > 0
        ? { status: 'refreshing', data: { ...FALLBACK, snapshot: true }, error: null, fromSnapshot: true }
        : { status: 'loading', data: null, error: null, fromSnapshot: false };
      const [state, setState] = useState(initial);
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
          if (body === null || !Array.isArray(body.items)) throw new Error('The edition response was not valid');
          if (requestSeq.current !== seq) return;
          setState({ status: 'ready', data: body, error: null, fromSnapshot: false });
        } catch (error) {
          if (requestSeq.current !== seq) return;
          const message = error instanceof Error ? error.message : String(error);
          setState(current => {
            if (current.data !== null) {
              return { ...current, status: 'ready', error: message };
            }
            if (FALLBACK !== null && Array.isArray(FALLBACK.items)) {
              return { status: 'ready', data: { ...FALLBACK, snapshot: true }, error: message, fromSnapshot: true };
            }
            return { status: 'error', data: null, error: message, fromSnapshot: false };
          });
        }
      }, []);

      useEffect(() => { void load(false); }, [load]);

      useEffect(() => {
        const timer = window.setInterval(() => { void load(false); }, 6 * 60 * 1000);
        return () => { window.clearInterval(timer); };
      }, [load]);

      return { ...state, refresh: () => { void load(true); } };
    }

    function useSavedStories() {
      const [saved, setSaved] = useState(readSaved);
      const toggle = useCallback(story => {
        setSaved(current => {
          const exists = current.some(item => item.id === story.id);
          const next = exists
            ? current.filter(item => item.id !== story.id)
            : [storySnapshot(story), ...current].slice(0, 120);
          storeSaved(next);
          return next;
        });
      }, []);
      return { saved, toggle };
    }

    /* ---------- styles ---------- */

    const CSS = `
.gns-root{position:relative;display:flex;flex-direction:column;height:100%;min-height:0;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-base);}
.gns-scroll{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;}
.gns-scroll.is-locked{overflow:hidden;}
.gns-page{box-sizing:border-box;max-width:1180px;margin:0 auto;padding:26px clamp(18px,3.4vw,44px) 64px;display:flex;flex-direction:column;}
html[data-platform="darwin"] .gns-page{padding-top:calc(26px + var(--dsh-frame-top-clearance,0px));}
.gns-masthead{position:relative;display:flex;flex-direction:column;gap:14px;padding-bottom:17px;border-bottom:2px solid var(--dsw-alias-label-primary);}
.gns-masthead::after{content:"";position:absolute;left:0;right:0;bottom:-6px;height:.5px;background:var(--dsw-alias-border-l2);}
.gns-mastline{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:10px;line-height:14px;letter-spacing:.13em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary);}
.gns-brand-row{display:flex;align-items:flex-end;justify-content:space-between;gap:24px;flex-wrap:wrap;}
.gns-brand-text{min-width:0;flex:1 1 520px;}
.gns-kicker{display:inline-flex;align-items:center;gap:6px;font-size:10px;line-height:14px;letter-spacing:.13em;text-transform:uppercase;color:var(--dsw-alias-state-business-primary);font-weight:600;}
.gns-mast-title{margin:3px 0 0;font-family:Georgia,"Iowan Old Style","Palatino Linotype","Book Antiqua",serif;font-size:clamp(34px,5vw,54px);font-weight:700;line-height:1.01;letter-spacing:-.025em;text-wrap:balance;}
.gns-mast-sub{margin:8px 0 0;max-width:680px;font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary);text-wrap:pretty;}
.gns-mast-actions{display:flex;align-items:flex-end;gap:14px;flex-wrap:wrap;}
.gns-status{display:flex;flex-direction:column;align-items:flex-end;gap:2px;min-width:132px;}
.gns-status-main{display:inline-flex;align-items:center;gap:7px;font-size:11px;line-height:16px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;}
.gns-status-time{font-size:10px;line-height:15px;color:var(--dsw-alias-label-tertiary);font-variant-numeric:tabular-nums;text-align:right;}
.gns-live-dot{width:6px;height:6px;border-radius:50%;background:var(--dsw-alias-state-success-primary);box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-state-success-primary) 16%,transparent);flex:none;}
.gns-live-dot.is-warn{background:var(--dsw-alias-state-warn-primary);box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-state-warn-primary) 16%,transparent);}
.gns-mastmeta{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:11px;line-height:16px;color:var(--dsw-alias-label-tertiary);}
.gns-mastmeta strong{font-weight:500;color:var(--dsw-alias-label-secondary);}
.gns-warn-details{position:relative;display:inline-block;}
.gns-warn-details summary{cursor:pointer;list-style:none;text-decoration:underline dotted;text-underline-offset:2px;}
.gns-warn-details summary::-webkit-details-marker{display:none;}
.gns-warn-details summary:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:2px;border-radius:2px;}
.gns-warn-details[open] summary{color:var(--dsw-alias-label-primary);}
.gns-warn-panel{position:absolute;top:calc(100% + 6px);left:0;z-index:10;display:flex;flex-direction:column;gap:8px;width:min(320px,calc(100vw - 40px));padding:10px 12px;border:.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-1);box-shadow:var(--dsw-elevation-prominent);}
.gns-warn-row{display:flex;flex-direction:column;gap:1px;font-size:10px;line-height:15px;color:var(--dsw-alias-label-tertiary);white-space:normal;}
.gns-warn-row strong{font-size:11px;font-weight:600;color:var(--dsw-alias-label-secondary);}
.gns-meta-dot{color:var(--dsw-alias-border-l4);}
.gns-mast-credit{margin-left:auto;font-style:italic;}
.gns-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:32px;padding:0 11px;border:.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;line-height:16px;cursor:pointer;white-space:nowrap;text-decoration:none;}
.gns-btn:hover{background:var(--dsw-alias-interactive-bg-hover);}
.gns-btn:focus-visible,.gns-tab:focus-visible,.gns-region:focus-visible,.gns-topic:focus-visible,.gns-wire-item:focus-visible,.gns-wire-toggle:focus-visible,.gns-related-item:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:1px;}
.gns-btn:disabled{opacity:.55;cursor:default;}
.gns-btn-primary{background:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-label-primary);color:var(--dsw-alias-bg-base);}
.gns-btn-primary:hover{background:var(--dsw-alias-button-primary-hover,var(--dsw-alias-label-primary));}
.gns-btn-ghost{background:transparent;border-color:transparent;color:var(--dsw-alias-label-secondary);}
.gns-btn-ghost:hover{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-interactive-bg-hover);}
.gns-btn-sm{height:27px;padding:0 8px;font-size:11px;line-height:15px;}
.gns-banner{display:flex;align-items:flex-start;gap:8px;margin-top:14px;padding:9px 11px;border:.5px solid var(--dsw-alias-state-warn-primary);border-radius:var(--dsw-radius-md);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 7%,var(--dsw-alias-bg-base));font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);}
.gns-banner .gns-btn{margin-left:auto;flex:none;}
.gns-toolbar{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;padding:17px 0 11px;}
.gns-tabs{display:flex;align-items:center;gap:20px;}
.gns-tab{display:inline-flex;align-items:center;gap:6px;padding:4px 0 6px;border:0;border-bottom:2px solid transparent;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:13px;line-height:18px;cursor:pointer;}
.gns-tab:hover{color:var(--dsw-alias-label-primary);}
.gns-tab.is-on{color:var(--dsw-alias-label-primary);font-weight:600;border-bottom-color:var(--dsw-alias-label-primary);}
.gns-tab-count{display:inline-flex;align-items:center;justify-content:center;min-width:17px;height:17px;padding:0 4px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font-size:10px;line-height:12px;font-weight:500;}
.gns-search{display:inline-flex;align-items:center;gap:7px;flex:1 1 230px;max-width:360px;min-width:180px;height:33px;padding:0 7px 0 10px;border:.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-tertiary);}
.gns-search:focus-within{border-color:var(--dsw-alias-state-business-primary);box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-state-business-primary) 14%,transparent);}
.gns-search input{flex:1;min-width:0;height:31px;padding:0;border:0;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;line-height:16px;outline:none;}
.gns-search input::placeholder{color:var(--dsw-alias-label-tertiary);}
.gns-search input::-webkit-search-cancel-button{display:none;}
.gns-search-clear{display:inline-flex;align-items:center;justify-content:center;flex:none;width:20px;height:20px;padding:0;border:0;border-radius:50%;background:transparent;color:var(--dsw-alias-label-tertiary);cursor:pointer;}
.gns-search-clear:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);}
.gns-filterbar{display:flex;flex-direction:column;gap:7px;padding:0 0 14px;border-bottom:.5px solid var(--dsw-alias-border-l2);}
.gns-regions{display:flex;align-items:center;gap:2px;overflow-x:auto;scrollbar-width:none;}
.gns-regions::-webkit-scrollbar,.gns-topics::-webkit-scrollbar{display:none;}
.gns-region{flex:none;height:26px;padding:0 9px;border:0;border-radius:999px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;line-height:16px;cursor:pointer;}
.gns-region:hover{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-interactive-bg-hover);}
.gns-region.is-on{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);box-shadow:inset 0 0 0 .5px var(--dsw-alias-border-l2);}
.gns-topics{display:flex;align-items:center;gap:5px;overflow-x:auto;scrollbar-width:none;}
.gns-topic{flex:none;height:23px;padding:0 8px;border:.5px solid var(--dsw-alias-border-l2);border-radius:999px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:11px;line-height:15px;cursor:pointer;}
.gns-topic:hover{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-interactive-bg-hover);}
.gns-topic.is-on{background:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-label-primary);color:var(--dsw-alias-bg-base);}
.gns-clear-inline{margin-left:auto;flex:none;padding:0 2px;border:0;background:transparent;color:var(--dsw-alias-state-business-primary);font:inherit;font-size:11px;line-height:16px;cursor:pointer;}
.gns-clear-inline:hover{text-decoration:underline;text-underline-offset:2px;}
.gns-wire{display:flex;align-items:center;gap:12px;height:38px;margin:14px 0 18px;border-top:.5px solid var(--dsw-alias-border-l2);border-bottom:.5px solid var(--dsw-alias-border-l2);overflow:hidden;}
.gns-wire-label{display:inline-flex;align-items:center;gap:6px;flex:none;padding-right:2px;font-size:10px;line-height:14px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:var(--dsw-alias-label-secondary);}
.gns-wire-viewport{flex:1;min-width:0;overflow:hidden;}
.gns-wire-track{display:flex;width:max-content;animation:gns-marquee 64s linear infinite;}
.gns-wire:hover .gns-wire-track,.gns-wire:focus-within .gns-wire-track,.gns-wire-track.is-paused{animation-play-state:paused;}
.gns-wire-group{display:flex;align-items:center;flex:none;}
.gns-wire-item{display:inline-flex;align-items:center;gap:8px;height:36px;padding:0 13px;border:0;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;line-height:16px;cursor:pointer;white-space:nowrap;}
.gns-wire-item:hover{color:var(--dsw-alias-label-primary);}
.gns-wire-item:hover .gns-wire-headline{text-decoration:underline;text-underline-offset:2px;}
.gns-wire-source{font-size:9px;line-height:12px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary);}
.gns-wire-headline{max-width:400px;overflow:hidden;text-overflow:ellipsis;}
.gns-wire-time{font-size:10px;line-height:13px;color:var(--dsw-alias-label-tertiary);font-variant-numeric:tabular-nums;}
.gns-wire-sep{width:3px;height:3px;border-radius:50%;background:var(--dsw-alias-border-l4);flex:none;}
.gns-wire-toggle{display:inline-flex;align-items:center;justify-content:center;flex:none;width:24px;height:24px;padding:0;border:0;border-radius:50%;background:transparent;color:var(--dsw-alias-label-tertiary);cursor:pointer;}
.gns-wire-toggle:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);}
@keyframes gns-marquee{from{transform:translateX(0);}to{transform:translateX(-50%);}}
.gns-front{display:grid;grid-template-columns:minmax(0,1fr) 292px;gap:34px;padding-bottom:28px;}
.gns-front-main{min-width:0;display:flex;flex-direction:column;}
.gns-lead{display:grid;grid-template-columns:minmax(0,1.12fr) minmax(220px,.88fr);gap:24px;align-items:start;padding-top:14px;border-top:2px solid var(--dsw-alias-label-primary);}
.gns-lead-body{min-width:0;display:flex;flex-direction:column;gap:12px;}
.gns-story-kicker{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:10px;line-height:15px;color:var(--dsw-alias-label-tertiary);letter-spacing:.02em;}
.gns-story-kicker .gns-source-name{font-weight:600;color:var(--dsw-alias-label-secondary);}
.gns-kicker-strong{font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--dsw-alias-state-business-primary);}
.gns-story-kicker time{font-variant-numeric:tabular-nums;}
.gns-lead-title{margin:0;font-family:Georgia,"Iowan Old Style","Palatino Linotype","Book Antiqua",serif;font-size:clamp(27px,3.2vw,39px);font-weight:700;line-height:1.08;letter-spacing:-.018em;text-wrap:balance;}
.gns-headline-btn{display:inline;margin:0;padding:0;border:0;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer;}
.gns-headline-btn:hover{text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:3px;}
.gns-headline-btn:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:3px;border-radius:2px;}
.gns-lead-summary{margin:0;font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary);text-wrap:pretty;}
.gns-lead-foot{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:2px;}
.gns-lead-actions{display:flex;align-items:center;gap:6px;}
.gns-lead-media{display:block;width:100%;aspect-ratio:4/3;padding:0;border:0;border-radius:var(--dsw-radius-lg);overflow:hidden;background:var(--dsw-alias-bg-layer-2);cursor:pointer;}
.gns-lead-media:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:2px;}
.gns-lead-img{display:block;width:100%;height:100%;object-fit:cover;}
.gns-image-fallback{display:flex;align-items:center;justify-content:center;width:100%;height:100%;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-tertiary);font-family:Georgia,"Iowan Old Style",serif;font-size:28px;letter-spacing:.02em;user-select:none;}
.gns-secondary-head{display:flex;align-items:center;gap:10px;margin-top:26px;padding-top:12px;border-top:1px solid var(--dsw-alias-border-l2);}
.gns-secondary-head h2{margin:0;font-size:10px;line-height:14px;font-weight:600;letter-spacing:.13em;text-transform:uppercase;color:var(--dsw-alias-label-secondary);}
.gns-secondary-head::after{content:"";flex:1;height:.5px;background:var(--dsw-alias-border-l2);}
.gns-secondary{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px 26px;margin-top:16px;}
.gns-card{display:flex;flex-direction:column;min-width:0;gap:7px;padding-top:10px;border-top:1px solid var(--dsw-alias-border-l3);}
.gns-card-media{display:block;width:100%;aspect-ratio:16/9;padding:0;border:0;border-radius:var(--dsw-radius-md);overflow:hidden;background:var(--dsw-alias-bg-layer-2);cursor:pointer;margin-bottom:2px;}
.gns-card-media:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:2px;}
.gns-card-media img{display:block;width:100%;height:100%;object-fit:cover;}
.gns-card-title{margin:0;font-family:Georgia,"Iowan Old Style","Palatino Linotype","Book Antiqua",serif;font-size:18px;font-weight:600;line-height:1.2;letter-spacing:-.005em;text-wrap:balance;}
.gns-card-summary{margin:0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;}
.gns-card-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:2px;}
.gns-card-topic{font-size:10px;line-height:14px;letter-spacing:.09em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary);}
.gns-save{display:inline-flex;align-items:center;justify-content:center;flex:none;width:27px;height:27px;padding:0;border:0;border-radius:var(--dsw-radius-sm);background:transparent;color:var(--dsw-alias-label-tertiary);cursor:pointer;}
.gns-save:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);}
.gns-save.is-on{color:var(--dsw-alias-state-business-primary);}
.gns-save-drawer{width:30px;height:30px;}
.gns-save:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:1px;}
.gns-rail{min-width:0;padding-left:22px;border-left:.5px solid var(--dsw-alias-border-l2);}
.gns-rail-section{display:flex;flex-direction:column;gap:0;}
.gns-rail-section + .gns-rail-section{margin-top:22px;padding-top:17px;border-top:1px solid var(--dsw-alias-border-l2);}
.gns-rail-title{margin:0;font-size:10px;line-height:14px;font-weight:600;letter-spacing:.13em;text-transform:uppercase;color:var(--dsw-alias-label-secondary);}
.gns-rail-sub{margin:3px 0 8px;font-size:10px;line-height:15px;color:var(--dsw-alias-label-tertiary);}
.gns-brief-item{display:grid;grid-template-columns:24px minmax(0,1fr);gap:8px;padding:9px 0;border-top:.5px solid var(--dsw-alias-border-l2);}
.gns-brief-item:first-of-type{border-top:0;}
.gns-brief-num{font-family:Georgia,"Iowan Old Style",serif;font-size:17px;line-height:20px;color:var(--dsw-alias-label-tertiary);font-variant-numeric:tabular-nums;}
.gns-brief-body{min-width:0;display:flex;flex-direction:column;gap:3px;}
.gns-brief-title{font-size:12px;line-height:17px;font-weight:500;color:var(--dsw-alias-label-primary);text-align:left;}
.gns-brief-meta{display:flex;align-items:center;gap:5px;flex-wrap:wrap;font-size:10px;line-height:14px;color:var(--dsw-alias-label-tertiary);}
.gns-brief-meta .gns-source-name{font-weight:500;color:var(--dsw-alias-label-secondary);}
.gns-mix-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 8px;padding:7px 0;border-top:.5px solid var(--dsw-alias-border-l2);text-decoration:none;color:inherit;}
.gns-mix-row:first-of-type{border-top:0;}
.gns-mix-row:hover .gns-mix-name{text-decoration:underline;text-underline-offset:2px;}
.gns-mix-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11px;line-height:15px;color:var(--dsw-alias-label-secondary);}
.gns-mix-count{font-size:10px;line-height:15px;color:var(--dsw-alias-label-tertiary);font-variant-numeric:tabular-nums;}
.gns-mix-bar{grid-column:1/-1;height:2px;border-radius:2px;background:var(--dsw-alias-bg-layer-2);overflow:hidden;}
.gns-mix-fill{display:block;height:100%;background:var(--dsw-alias-state-business-primary);opacity:.55;border-radius:2px;}
.gns-regions-section{display:flex;flex-direction:column;margin-top:2px;padding-top:22px;border-top:2px solid var(--dsw-alias-label-primary);}
.gns-section-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:14px;}
.gns-section-title{margin:0;font-family:Georgia,"Iowan Old Style","Palatino Linotype","Book Antiqua",serif;font-size:25px;line-height:1.15;letter-spacing:-.01em;font-weight:700;}
.gns-section-sub{font-size:11px;line-height:16px;color:var(--dsw-alias-label-tertiary);}
.gns-region-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:22px 20px;}
.gns-region-col{min-width:0;padding-top:9px;border-top:1px solid var(--dsw-alias-border-l3);}
.gns-region-name{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin:0 0 8px;font-size:10px;line-height:14px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--dsw-alias-label-secondary);}
.gns-region-lead{display:flex;flex-direction:column;gap:6px;margin-bottom:2px;}
.gns-region-lead-media{display:block;width:100%;aspect-ratio:16/9;padding:0;border:0;border-radius:var(--dsw-radius-sm);overflow:hidden;background:var(--dsw-alias-bg-layer-2);cursor:pointer;}
.gns-region-lead-media img{display:block;width:100%;height:100%;object-fit:cover;}
.gns-region-lead-title{margin:0;font-family:Georgia,"Iowan Old Style","Palatino Linotype","Book Antiqua",serif;font-size:16px;font-weight:600;line-height:1.22;}
.gns-region-item{display:flex;flex-direction:column;gap:3px;padding:9px 0;border-top:.5px solid var(--dsw-alias-border-l2);}
.gns-region-item:first-of-type{border-top:0;}
.gns-region-item-title{margin:0;font-family:Georgia,"Iowan Old Style",serif;font-size:14px;font-weight:500;line-height:1.25;}
.gns-region-meta{font-size:10px;line-height:14px;color:var(--dsw-alias-label-tertiary);}
.gns-results{display:flex;flex-direction:column;padding-top:12px;}
.gns-results-head{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:16px;padding-bottom:10px;border-bottom:1px solid var(--dsw-alias-border-l2);}
.gns-results-title{margin:0;font-family:Georgia,"Iowan Old Style",serif;font-size:24px;line-height:1.2;font-weight:700;}
.gns-results-sub{display:block;margin-top:3px;font-size:11px;line-height:16px;color:var(--dsw-alias-label-tertiary);}
.gns-results-note{color:var(--dsw-alias-label-tertiary);}
.gns-results-title:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:3px;border-radius:2px;}
.gns-results-actions{display:flex;align-items:center;gap:6px;}
.gns-results-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:23px 22px;}
.gns-empty{display:flex;flex-direction:column;align-items:center;gap:7px;padding:54px 20px;border-top:.5px solid var(--dsw-alias-border-l2);text-align:center;}
.gns-empty-icon{display:flex;align-items:center;justify-content:center;width:40px;height:40px;margin-bottom:2px;border-radius:50%;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-tertiary);}
.gns-empty h2,.gns-empty strong{margin:0;font-family:Georgia,"Iowan Old Style",serif;font-size:20px;line-height:1.2;font-weight:600;}
.gns-empty p{max-width:430px;margin:0 0 5px;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary);}
.gns-error{display:flex;flex-direction:column;align-items:center;gap:8px;padding:54px 20px;border-top:.5px solid var(--dsw-alias-border-l2);text-align:center;}
.gns-error strong{margin:0;font-family:Georgia,"Iowan Old Style",serif;font-size:20px;line-height:1.2;}
.gns-error p{margin:0;max-width:520px;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);}
.gns-error code{max-width:100%;font-size:10px;line-height:15px;color:var(--dsw-alias-label-tertiary);overflow-wrap:anywhere;}
.gns-footer{display:flex;align-items:flex-start;justify-content:space-between;gap:18px;flex-wrap:wrap;margin-top:30px;padding-top:13px;border-top:.5px solid var(--dsw-alias-border-l2);font-size:10px;line-height:16px;color:var(--dsw-alias-label-tertiary);}
.gns-footer p{margin:0;max-width:680px;}
.gns-footer-meta{display:flex;align-items:center;gap:7px;flex-wrap:wrap;white-space:nowrap;}
.gns-loadmore{display:flex;justify-content:center;margin-top:22px;}
.gns-drawer-layer{position:fixed;inset:0;z-index:60;display:flex;justify-content:flex-end;}
.gns-drawer-backdrop{position:absolute;inset:0;background:var(--dsw-alias-bg-mask-1,color-mix(in srgb,var(--dsw-alias-label-primary) 24%,transparent));}
.gns-drawer{position:relative;z-index:1;display:flex;flex-direction:column;width:min(560px,100%);height:100%;background:var(--dsw-alias-bg-layer-1);border-left:.5px solid var(--dsw-alias-border-l2);box-shadow:var(--dsw-elevation-prominent);animation:gns-slide-in .18s ease-out;outline:none;}
@keyframes gns-slide-in{from{transform:translateX(20px);opacity:.55;}to{transform:translateX(0);opacity:1;}}
.gns-drawer-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:15px 18px 11px;border-bottom:.5px solid var(--dsw-alias-border-l2);}
.gns-drawer-label{display:inline-flex;align-items:center;gap:6px;font-size:10px;line-height:14px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary);}
.gns-drawer-actions{display:flex;align-items:center;gap:2px;}
.gns-drawer-scroll{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:18px 22px 36px;}
.gns-drawer-scroll:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:-2px;}
.gns-drawer-kicker{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:10px;line-height:15px;color:var(--dsw-alias-label-tertiary);}
.gns-drawer-kicker .gns-source-name{font-weight:600;color:var(--dsw-alias-label-secondary);}
.gns-drawer-title{margin:8px 0 0;font-family:Georgia,"Iowan Old Style","Palatino Linotype","Book Antiqua",serif;font-size:clamp(27px,3.5vw,34px);font-weight:700;line-height:1.1;letter-spacing:-.018em;text-wrap:balance;}
.gns-drawer-byline{margin:8px 0 0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary);}
.gns-drawer-media{width:100%;aspect-ratio:16/9;margin:16px 0 14px;border-radius:var(--dsw-radius-lg);overflow:hidden;background:var(--dsw-alias-bg-layer-2);}
.gns-drawer-media img{display:block;width:100%;height:100%;object-fit:cover;}
.gns-drawer-summary{margin:0 0 14px;font-size:14px;line-height:22px;color:var(--dsw-alias-label-secondary);text-wrap:pretty;}
.gns-drawer-actions-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 12px;}
.gns-drawer-note{margin:0;font-size:11px;line-height:17px;color:var(--dsw-alias-label-tertiary);}
.gns-drawer-related{margin-top:22px;padding-top:15px;border-top:1px solid var(--dsw-alias-border-l2);}
.gns-drawer-related h3{margin:0 0 3px;font-family:Georgia,"Iowan Old Style",serif;font-size:17px;line-height:1.25;font-weight:600;}
.gns-related-hint{margin:0 0 9px;font-size:10px;line-height:15px;color:var(--dsw-alias-label-tertiary);}
.gns-related-item{display:flex;flex-direction:column;gap:3px;width:100%;padding:9px 0;border:0;border-top:.5px solid var(--dsw-alias-border-l2);background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer;}
.gns-related-item:first-of-type{border-top:0;}
.gns-related-item:hover .gns-related-title{text-decoration:underline;text-underline-offset:2px;}
.gns-related-title{font-family:Georgia,"Iowan Old Style",serif;font-size:14px;line-height:1.25;font-weight:500;}
.gns-related-meta{font-size:10px;line-height:14px;color:var(--dsw-alias-label-tertiary);}
.gns-skeleton{position:relative;overflow:hidden;background:var(--dsw-alias-bg-skeleton);border-radius:var(--dsw-radius-sm);}
.gns-skeleton::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,var(--dsw-alias-interactive-bg-hover),transparent);animation:gns-pulse 1.4s ease-in-out infinite;}
.gns-skeleton-mast{height:88px;margin:16px 0 0;border-radius:var(--dsw-radius-md);}
.gns-skeleton-grid{display:grid;grid-template-columns:2fr 1fr;gap:26px;margin-top:26px;}
.gns-skeleton-lead{height:330px;}
.gns-skeleton-side{display:flex;flex-direction:column;gap:12px;}
.gns-skeleton-line{height:16px;}
.gns-skeleton-line:nth-child(2n){width:86%;}
.gns-skeleton-line:nth-child(3n){width:72%;}
.gns-skeleton-card{height:150px;}
@keyframes gns-pulse{0%{transform:translateX(-100%);}100%{transform:translateX(100%);}}
.gns-spin{animation:gns-rotate .9s linear infinite;transform-origin:center;}
@keyframes gns-rotate{to{transform:rotate(360deg);}}
.gns-sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}
@media (max-width:1024px){.gns-front{grid-template-columns:minmax(0,1fr);gap:24px;}.gns-rail{padding-left:0;border-left:0;border-top:1px solid var(--dsw-alias-border-l2);padding-top:18px;display:grid;grid-template-columns:1fr 1fr;gap:22px;}.gns-rail-section + .gns-rail-section{margin-top:0;padding-top:0;border-top:0;}.gns-skeleton-grid{grid-template-columns:1fr;}.gns-skeleton-side{display:none;}}
@media (max-width:820px){.gns-lead{grid-template-columns:1fr;gap:16px;}.gns-lead-media{max-height:360px;order:-1;}.gns-region-grid{grid-template-columns:repeat(2,minmax(0,1fr));}.gns-mast-credit{display:none;}}
@media (max-width:640px){.gns-page{padding:18px 16px 48px;}.gns-mastline{font-size:9px;}.gns-mast-title{font-size:36px;}.gns-brand-row{gap:14px;}.gns-mast-actions{width:100%;align-items:center;justify-content:space-between;}.gns-status{align-items:flex-start;}.gns-status-time{text-align:left;}.gns-toolbar{gap:10px;padding-top:14px;}.gns-tabs{gap:14px;}.gns-search{max-width:none;flex-basis:100%;}.gns-secondary{grid-template-columns:1fr;gap:18px;}.gns-rail{grid-template-columns:1fr;}.gns-region-grid{grid-template-columns:1fr;}.gns-mastmeta{gap:6px;font-size:10px;}.gns-drawer{border-left:0;}.gns-drawer-title{font-size:27px;}.gns-wire-label{font-size:9px;}.gns-wire-headline{max-width:250px;}.gns-results-grid{grid-template-columns:1fr;}.gns-footer{flex-direction:column;}}
@media (prefers-reduced-motion:reduce){.gns-wire-track{animation:none;}.gns-wire-viewport{overflow-x:auto;scrollbar-width:none;}.gns-wire-dup{display:none;}.gns-wire-toggle{display:none;}.gns-drawer{animation:none;}.gns-skeleton::after{animation:none;}.gns-spin{animation:none;}}
`;

    function installStyles() {
      const tagId = '@local/global-newsstand/styles';
      if (document.querySelector('style[data-plugin-css="' + tagId + '"]') !== null) return () => {};
      const style = document.createElement('style');
      style.dataset.plugin = '@local/global-newsstand';
      style.dataset.pluginCss = tagId;
      style.textContent = CSS;
      document.head.appendChild(style);
      return () => { style.remove(); };
    }

    /* ---------- shared pieces ---------- */

    function SaveButton({ saved, onToggle, t, className }) {
      return h('button', {
        type: 'button',
        className: 'gns-save' + (saved ? ' is-on' : '') + (className ? ' ' + className : ''),
        'aria-pressed': saved,
        'aria-label': saved ? t('removeStory') : t('saveStory'),
        title: saved ? t('removeStory') : t('saveStory'),
        onClick: event => { event.stopPropagation(); onToggle(event); },
      }, h(IconBookmark, { size: 15, filled: saved }));
    }

    function StoryImage({ story, className, eager }) {
      const [failed, setFailed] = useState(false);
      const image = story && story.image;
      useEffect(() => { setFailed(false); }, [image]);
      if (!image || failed) {
        return h('span', { className: 'gns-image-fallback' + (className ? ' ' + className : ''), 'aria-hidden': true },
          h('span', null, story && story.sourceShort ? story.sourceShort : 'N'));
      }
      return h('img', {
        className,
        src: image,
        alt: '',
        loading: eager ? 'eager' : 'lazy',
        decoding: 'async',
        referrerPolicy: 'no-referrer',
        onError: () => setFailed(true),
      });
    }

    function StoryKicker({ story, now, t, label }) {
      return h('div', { className: 'gns-story-kicker' },
        label ? h('span', { className: 'gns-kicker-strong' }, label) : null,
        label ? h('span', { className: 'gns-meta-dot' }, '·') : null,
        h('span', { className: 'gns-source-name' }, story.sourceName),
        h('span', { className: 'gns-meta-dot' }, '·'),
        h('span', null, regionLabel(t, story.region)),
        h('span', { className: 'gns-meta-dot' }, '·'),
        h('time', {
          dateTime: story.published || undefined,
          title: story.published ? formatLongDate(story.published) : undefined,
        }, timeAgo(story.publishedAt, now, t)));
    }

    function LeadStory({ story, onOpen, saved, onToggleSave, now, t }) {
      return h('article', { className: 'gns-lead' },
        h('div', { className: 'gns-lead-body' },
          h(StoryKicker, { story, now, t, label: t('leadLabel') }),
          h('h2', { className: 'gns-lead-title' },
            h('button', {
              type: 'button',
              className: 'gns-headline-btn',
              onClick: event => onOpen(story, event),
            }, story.title)),
          story.summary ? h('p', { className: 'gns-lead-summary' }, story.summary) : null,
          h('div', { className: 'gns-lead-foot' },
            h('span', { className: 'gns-card-topic' }, topicLabel(t, (story.topics || ['world'])[0])),
            h('div', { className: 'gns-lead-actions' },
              h('button', { type: 'button', className: 'gns-btn gns-btn-sm', onClick: event => onOpen(story, event) },
                t('readBrief'), h(IconArrow, { size: 13 })),
              h(SaveButton, { saved, onToggle: () => onToggleSave(story), t })))),
        h('button', {
          type: 'button',
          tabIndex: -1,
          className: 'gns-lead-media',
          'aria-label': t('readBrief') + ': ' + story.title,
          onClick: event => onOpen(story, event),
        }, h(StoryImage, { story, className: 'gns-lead-img', eager: true })));
    }

    function StoryCard({ story, onOpen, saved, onToggleSave, now, t, savedMode }) {
      const handleToggle = event => {
        const button = event.currentTarget;
        const grid = button.closest('.gns-results-grid');
        const card = button.closest('.gns-card');
        const index = grid !== null && card !== null ? [...grid.querySelectorAll('.gns-card')].indexOf(card) : -1;
        const wasSaved = saved;
        onToggleSave(story);
        if (!savedMode || !wasSaved) return;
        window.requestAnimationFrame(() => {
          const cards = grid !== null && grid.isConnected ? [...grid.querySelectorAll('.gns-card')] : [];
          const next = index >= 0 && index < cards.length ? cards[index] : null;
          const target = next !== null ? next.querySelector('.gns-save') : document.getElementById('gns-results-title');
          if (target !== null && typeof target.focus === 'function') target.focus();
        });
      };
      return h('article', { className: 'gns-card' },
        h('button', {
          type: 'button',
          tabIndex: -1,
          className: 'gns-card-media',
          'aria-label': t('readBrief') + ': ' + story.title,
          onClick: event => onOpen(story, event),
        }, h(StoryImage, { story })),
        h(StoryKicker, { story, now, t }),
        h('h3', { className: 'gns-card-title' },
          h('button', {
            type: 'button',
            className: 'gns-headline-btn',
            onClick: event => onOpen(story, event),
          }, story.title)),
        story.summary ? h('p', { className: 'gns-card-summary' }, story.summary) : null,
        h('div', { className: 'gns-card-foot' },
          h('span', { className: 'gns-card-topic' }, savedMode && story.savedAt
            ? t('savedOn', { date: SHORT_DATE.format(new Date(story.savedAt)) })
            : topicLabel(t, (story.topics || ['world'])[0])),
          h(SaveButton, { saved, onToggle: handleToggle, t })));
    }

    function Brief({ stories, onOpen, now, t }) {
      if (stories.length === 0) return null;
      return h('section', { className: 'gns-rail-section', 'aria-labelledby': 'gns-brief-title' },
        h('h2', { className: 'gns-rail-title', id: 'gns-brief-title' }, t('theBrief')),
        h('p', { className: 'gns-rail-sub' }, t('briefHint')),
        stories.map((story, index) => h('div', { className: 'gns-brief-item', key: story.id },
          h('span', { className: 'gns-brief-num', 'aria-hidden': true }, String(index + 1).padStart(2, '0')),
          h('div', { className: 'gns-brief-body' },
            h('button', {
              type: 'button',
              className: 'gns-headline-btn gns-brief-title',
              onClick: event => onOpen(story, event),
            }, story.title),
            h('div', { className: 'gns-brief-meta' },
              h('span', { className: 'gns-source-name' }, story.sourceName),
              h('span', { className: 'gns-meta-dot' }, '·'),
              h('time', {
                dateTime: story.published || undefined,
                title: story.published ? formatLongDate(story.published) : undefined,
              }, timeAgo(story.publishedAt, now, t)))))));
    }

    function SourceMix({ edition, newsrooms, t }) {
      const sources = useMemo(() => {
        if (edition === null || !Array.isArray(edition.items)) return [];
        const map = new Map();
        for (const story of edition.items) {
          const key = story.sourceName;
          const current = map.get(key) || {
            id: key,
            name: story.sourceName,
            homepage: story.sourceHomepage,
            count: 0,
          };
          current.count += 1;
          map.set(key, current);
        }
        return [...map.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
      }, [edition]);
      if (sources.length === 0) return null;
      const max = Math.max(1, ...sources.map(source => source.count));
      return h('section', { className: 'gns-rail-section', 'aria-labelledby': 'gns-mix-title' },
        h('h2', { className: 'gns-rail-title', id: 'gns-mix-title' }, t('newsroomMix')),
        h('p', { className: 'gns-rail-sub' }, t('newsroomMixHint', { shown: sources.length, total: newsrooms || sources.length })),
        sources.slice(0, 8).map(source => h('a', {
          key: source.id,
          className: 'gns-mix-row',
          href: source.homepage || undefined,
          target: source.homepage ? '_blank' : undefined,
          rel: source.homepage ? 'noopener noreferrer' : undefined,
          title: source.name,
        },
        h('span', { className: 'gns-mix-name' }, source.name),
        h('span', { className: 'gns-mix-count' }, String(source.count)),
        h('span', { className: 'gns-mix-bar', 'aria-hidden': true },
          h('span', { className: 'gns-mix-fill', style: { width: Math.max(6, Math.round((source.count / max) * 100)) + '%' } })))));
    }

    function Skeleton() {
      return h('div', { 'aria-busy': 'true' },
        h('div', { className: 'gns-skeleton gns-skeleton-mast' }),
        h('div', { className: 'gns-skeleton-grid' },
          h('div', { className: 'gns-skeleton gns-skeleton-lead' }),
          h('div', { className: 'gns-skeleton-side' },
            h('div', { className: 'gns-skeleton gns-skeleton-line', style: { width: '52%' } }),
            h('div', { className: 'gns-skeleton gns-skeleton-line' }),
            h('div', { className: 'gns-skeleton gns-skeleton-line' }),
            h('div', { className: 'gns-skeleton gns-skeleton-line' }),
            h('div', { className: 'gns-skeleton gns-skeleton-card' }))));
    }

    function EmptyState({ iconNode, title, body, action }) {
      return h('div', { className: 'gns-empty' },
        iconNode ? h('div', { className: 'gns-empty-icon' }, iconNode) : null,
        h('h2', null, title),
        body ? h('p', null, body) : null,
        action || null);
    }

    function ErrorState({ message, onRetry, t }) {
      return h('div', { className: 'gns-error' },
        h(IconInfo, { size: 20 }),
        h('strong', null, t('errorTitle')),
        h('p', null, t('errorBody')),
        message ? h('code', null, message) : null,
        h('button', { type: 'button', className: 'gns-btn', onClick: onRetry }, t('retry')));
    }

    /* ---------- main page ---------- */

    function GlobalNewsstandPage(props) {
      const t = props.t;
      const editionState = useEdition();
      const { saved, toggle: toggleSave } = useSavedStories();
      const [mode, setMode] = useState('front');
      const [region, setRegion] = useState('all');
      const [topic, setTopic] = useState('all');
      const [query, setQuery] = useState('');
      const [limit, setLimit] = useState(PAGE_SIZE);
      const [now, setNow] = useState(() => Date.now());
      const [selected, setSelected] = useState(null);
      const lastFocusRef = useRef(null);
      const edition = editionState.data;

      useEffect(() => {
        const timer = window.setInterval(() => setNow(Date.now()), 60 * 1000);
        return () => { window.clearInterval(timer); };
      }, []);

      useEffect(() => {
        setLimit(PAGE_SIZE);
      }, [mode, region, topic, query]);

      const savedIds = useMemo(() => new Set(saved.map(item => item.id)), [saved]);
      const isSaved = useCallback(story => story !== null && savedIds.has(story.id), [savedIds]);

      const matches = useCallback(story => {
        if (region !== 'all' && story.region !== region) return false;
        if (topic !== 'all' && !(Array.isArray(story.topics) ? story.topics : []).includes(topic)) return false;
        const term = fold(query.trim());
        if (term === '') return true;
        const topics = Array.isArray(story.topics) ? story.topics : [];
        const haystack = [
          story.title,
          story.summary,
          story.sourceName,
          story.sourceDesk,
          story.region,
          regionLabel(t, story.region),
          ...topics,
          ...topics.map(item => topicLabel(t, item)),
        ].filter(Boolean).join(' ');
        return fold(haystack).includes(term);
      }, [region, topic, query, t]);

      const filtered = useMemo(() => {
        if (edition === null || !Array.isArray(edition.items)) return [];
        return edition.items
          .filter(matches)
          .slice()
          .sort((a, b) => (b.publishedAt || 0) - (a.publishedAt || 0));
      }, [edition, matches]);

      const savedStories = useMemo(() => {
        if (saved.length === 0) return [];
        const live = new Map((edition && Array.isArray(edition.items) ? edition.items : []).map(story => [story.id, story]));
        return saved
          .map(snapshot => {
            const current = live.get(snapshot.id);
            return current ? { ...snapshot, ...current, savedAt: snapshot.savedAt } : snapshot;
          })
          .filter(matches)
          .slice()
          .sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
      }, [saved, edition, matches]);

      const scopedStories = mode === 'saved' ? savedStories : filtered;
      const visibleStories = scopedStories.slice(0, limit);
      const hasFilters = region !== 'all' || topic !== 'all' || query.trim() !== '';
      const showResults = mode === 'saved' || hasFilters;
      const frontNow = edition && edition.asOf ? parseTime(edition.asOf)?.getTime() || now : now;
      const lead = useMemo(() => {
        const pool = filtered.slice(0, 32);
        return pool.slice().sort((a, b) => leadScore(b, frontNow) - leadScore(a, frontNow))[0] || null;
      }, [filtered, frontNow]);
      const secondary = useMemo(() => {
        const excludeLead = lead === null ? filtered : filtered.filter(story => story.id !== lead.id);
        return excludeLead.slice(0, 4);
      }, [filtered, lead]);
      const briefStories = useMemo(() => {
        const used = new Set([lead, ...secondary].filter(Boolean).map(story => story.id));
        return filtered.filter(story => !used.has(story.id)).slice(0, 6);
      }, [filtered, lead, secondary]);
      const frontIds = useMemo(() => new Set([lead, ...secondary, ...briefStories].filter(Boolean).map(story => story.id)), [lead, secondary, briefStories]);
      const wireItems = useMemo(() => edition && Array.isArray(edition.items) ? edition.items.slice(0, 8) : [], [edition]);
      const selectedStory = useMemo(() => {
        if (selected === null) return null;
        const live = edition && Array.isArray(edition.items)
          ? edition.items.find(story => story.id === selected.id)
          : null;
        return live ? { ...selected, ...live } : selected;
      }, [selected, edition]);

      const related = useMemo(() => {
        if (selectedStory === null || edition === null || !Array.isArray(edition.items)) return [];
        const words = new Set(selectedStory.title.toLowerCase().split(/[^a-z0-9]+/).filter(word => word.length > 4));
        const targetTopics = Array.isArray(selectedStory.topics) ? selectedStory.topics : [];
        return edition.items
          .filter(story => story.id !== selectedStory.id)
          .map(story => {
            const otherWords = story.title.toLowerCase().split(/[^a-z0-9]+/).filter(word => word.length > 4);
            const shared = otherWords.reduce((total, word) => total + (words.has(word) ? 1 : 0), 0);
            const topicMatch = (Array.isArray(story.topics) ? story.topics : []).some(item => targetTopics.includes(item));
            return { story, score: shared * 2 + (topicMatch ? 1 : 0) + (story.region === selectedStory.region ? 1 : 0) };
          })
          .filter(row => row.score > 0)
          .sort((a, b) => b.score - a.score || (b.story.publishedAt || 0) - (a.story.publishedAt || 0))
          .slice(0, 3)
          .map(row => row.story);
      }, [selectedStory, edition]);

      const openStory = useCallback((story, event) => {
        const target = event && event.currentTarget ? event.currentTarget : document.activeElement;
        lastFocusRef.current = target;
        setSelected(story);
      }, []);

      const closeStory = useCallback(() => {
        setSelected(null);
        window.requestAnimationFrame(() => {
          const target = lastFocusRef.current;
          if (target && target.isConnected && typeof target.focus === 'function') target.focus();
          else {
            const root = document.querySelector('.gns-root');
            if (root !== null && typeof root.focus === 'function') root.focus();
          }
        });
      }, []);

      const openRelated = useCallback(story => {
        setSelected(story);
      }, []);

      const clearFilters = useCallback(() => {
        setRegion('all');
        setTopic('all');
        setQuery('');
      }, []);

      const onSearchKeyDown = event => {
        if (event.key === 'Escape' && query !== '') {
          event.preventDefault();
          setQuery('');
        }
      };

      const switchMode = next => {
        setMode(next);
      };

      const dateLabel = FULL_DATE.format(now);
      const fromSnapshot = editionState.fromSnapshot || (edition !== null && edition.snapshot === true);
      const isRefreshing = editionState.status === 'refreshing';
      const isStale = edition !== null && edition.stale === true;
      const isLoading = edition === null && editionState.error === null;
      const showEditionDate = fromSnapshot || isStale;
      const editionDate = edition && edition.asOf ? parseTime(edition.asOf) : null;
      const dateInMasthead = showEditionDate && editionDate !== null ? FULL_DATE.format(editionDate) : dateLabel;
      const editionTime = includeDate => edition && edition.asOf ? formatEditionTime(edition.asOf, includeDate) : '—';
      const totalWarnings = edition && Array.isArray(edition.warnings)
        ? edition.warnings.length
        : edition && edition.counts && Number.isFinite(edition.counts.warnings) ? edition.counts.warnings : 0;
      const statusLabel = isLoading
        ? t('connecting')
        : isRefreshing
          ? t('updating')
          : fromSnapshot
            ? t('savedEdition')
            : edition === null && editionState.error !== null
              ? t('offline')
              : editionState.error !== null || isStale
                ? t('cachedEdition')
                : t('live');
      const statusTime = edition && edition.asOf
        ? t('updated', { time: editionTime(showEditionDate) })
        : isLoading ? t('connecting') : t('offline');
      const banner = editionState.error !== null
        ? (fromSnapshot
          ? t('offlineBanner', { time: editionTime(showEditionDate) })
          : t('cachedBanner', { time: editionTime(true) }))
        : edition && edition.stale
          ? t('staleBanner', { time: editionTime(true) })
          : null;
      const activeNewsrooms = useMemo(() => {
        if (edition === null) return 0;
        if (Array.isArray(edition.sources)) {
          return new Set(edition.sources.filter(source => source.ok).map(source => source.name)).size;
        }
        return edition.counts && Number.isFinite(edition.counts.newsrooms) ? edition.counts.newsrooms : 0;
      }, [edition]);
      const resultTitle = mode === 'saved'
        ? t('readingList')
        : query.trim() !== ''
          ? t('searchResultsFor', { q: query.trim() })
          : t('filteredEdition');
      const resultCount = mode === 'saved'
        ? savedStories.length === saved.length
          ? t('savedCount', { n: saved.length })
          : t('savedFilteredCount', { shown: savedStories.length, total: saved.length })
        : t('resultCount', { n: scopedStories.length });
      const emptyEdition = !hasFilters && filtered.length === 0;

      return h('div', { className: 'gns-root', tabIndex: -1 },
        h('div', {
          className: 'gns-scroll' + (selectedStory !== null ? ' is-locked' : ''),
          'aria-hidden': selectedStory !== null ? true : undefined,
          inert: selectedStory !== null,
        },
          h('div', { className: 'gns-page' },
            h('header', { className: 'gns-masthead' },
              h('div', { className: 'gns-mastline' },
                h('span', null, t('edition')),
                h('span', null, dateInMasthead)),
              h('div', { className: 'gns-brand-row' },
                h('div', { className: 'gns-brand-text' },
                  h('span', { className: 'gns-kicker' }, h(IconGlobe, { size: 13 }), t('kicker')),
                  h('h1', { className: 'gns-mast-title' }, t('masthead')),
                  h('p', { className: 'gns-mast-sub' }, t('subtitle', { n: activeNewsrooms || 23 }))),
                h('div', { className: 'gns-mast-actions' },
                  h('div', { className: 'gns-status', 'aria-live': 'polite' },
                    h('span', { className: 'gns-status-main' },
                      h('span', { className: 'gns-live-dot' + (fromSnapshot || edition === null || editionState.error !== null || isStale ? ' is-warn' : ''), 'aria-hidden': true }),
                      statusLabel),
                    h('span', { className: 'gns-status-time' }, statusTime)),
                  h('button', {
                    type: 'button',
                    className: 'gns-btn',
                    onClick: editionState.refresh,
                    disabled: isRefreshing,
                  }, h(IconRefresh, { size: 14, spinning: isRefreshing }), t('refresh')))),
              h('div', { className: 'gns-mastmeta' },
                edition && edition.counts
                  ? h('span', null, h('strong', null, t('newsroomCount', { n: activeNewsrooms })))
                  : null,
                edition && edition.counts ? h('span', { className: 'gns-meta-dot' }, '·') : null,
                edition && edition.counts
                  ? h('span', null, h('strong', null, t('storyCount', { n: edition.counts.stories })))
                  : null,
                totalWarnings > 0 ? h('span', { className: 'gns-meta-dot' }, '·') : null,
                totalWarnings > 0
                  ? h('details', { className: 'gns-warn-details' },
                    h('summary', null, t(totalWarnings === 1 ? 'sourceWarning' : 'sourceWarnings', { n: totalWarnings })),
                    h('div', { className: 'gns-warn-panel' },
                      (edition.warnings || []).map(warning => h('div', { className: 'gns-warn-row', key: warning.sourceId },
                        h('strong', null, warning.sourceName),
                        h('span', null, warning.message)))))
                  : null,
                h('span', { className: 'gns-mast-credit' }, t('credits')))),
            banner !== null
              ? h('div', { className: 'gns-banner', role: 'status' },
                h(IconInfo, { size: 14 }),
                h('span', null, banner),
                h('button', { type: 'button', className: 'gns-btn gns-btn-sm', onClick: editionState.refresh }, t('retry')))
              : null,
            edition === null && editionState.status === 'loading'
              ? h(Skeleton)
              : edition === null && editionState.status === 'error'
                ? h(ErrorState, { message: editionState.error, onRetry: editionState.refresh, t })
                : h(React.Fragment, null,
                  h('div', { className: 'gns-toolbar' },
                    h('div', { className: 'gns-tabs', role: 'group', 'aria-label': t('viewsLabel') },
                      h('button', {
                        type: 'button',
                        id: 'gns-tab-front',
                        'aria-pressed': mode === 'front',
                        className: 'gns-tab' + (mode === 'front' ? ' is-on' : ''),
                        onClick: () => switchMode('front'),
                      }, t('frontPage')),
                      h('button', {
                        type: 'button',
                        id: 'gns-tab-saved',
                        'aria-pressed': mode === 'saved',
                        className: 'gns-tab' + (mode === 'saved' ? ' is-on' : ''),
                        onClick: () => switchMode('saved'),
                      }, t('readingList'), saved.length > 0 ? h('span', { className: 'gns-tab-count' }, String(saved.length)) : null)),
                    h('div', { className: 'gns-search' },
                      h(IconSearch, { size: 15 }),
                      h('label', { className: 'gns-sr-only', htmlFor: 'gns-search-input' }, t('searchLabel')),
                      h('input', {
                        id: 'gns-search-input',
                        type: 'search',
                        value: query,
                        placeholder: t('searchPlaceholder'),
                        onChange: event => setQuery(event.target.value),
                        onKeyDown: onSearchKeyDown,
                      }),
                      query !== ''
                        ? h('button', { type: 'button', className: 'gns-search-clear', 'aria-label': t('clearSearch'), onClick: () => setQuery('') }, h(IconClose, { size: 12 }))
                        : null)),
                  h('div', { className: 'gns-filterbar' },
                    h('div', { className: 'gns-regions', role: 'group', 'aria-label': t('regionLabel') },
                      h('button', {
                        type: 'button',
                        className: 'gns-region' + (region === 'all' ? ' is-on' : ''),
                        'aria-pressed': region === 'all',
                        onClick: () => setRegion('all'),
                      }, t('allRegions')),
                      REGIONS.map(item => h('button', {
                        key: item.id,
                        type: 'button',
                        className: 'gns-region' + (region === item.id ? ' is-on' : ''),
                        'aria-pressed': region === item.id,
                        onClick: () => setRegion(item.id),
                      }, t(item.labelKey)))),
                    h('div', { className: 'gns-topics', role: 'group', 'aria-label': t('topicsLabel') },
                      h('button', {
                        type: 'button',
                        className: 'gns-topic' + (topic === 'all' ? ' is-on' : ''),
                        'aria-pressed': topic === 'all',
                        onClick: () => setTopic('all'),
                      }, t('topicAll')),
                      TOPICS.map(item => h('button', {
                        key: item.id,
                        type: 'button',
                        className: 'gns-topic' + (topic === item.id ? ' is-on' : ''),
                        'aria-pressed': topic === item.id,
                        onClick: () => setTopic(item.id),
                      }, t(item.labelKey))),
                      hasFilters ? h('button', { type: 'button', className: 'gns-clear-inline', onClick: clearFilters }, t('clearFilters')) : null)),
                  h('div', { className: 'gns-wire', role: 'region', 'aria-label': t('wireLabel') },
                    h('span', { className: 'gns-wire-label' },
                      h('span', { className: 'gns-live-dot' + (fromSnapshot || edition === null || editionState.error !== null || isStale ? ' is-warn' : ''), 'aria-hidden': true }),
                      fromSnapshot ? t('savedEdition') : editionState.error !== null || isStale ? t('cachedEdition') : t('live')),
                    h(Wire, { items: wireItems, onOpen: openStory, now, t, pausedLabel: t('pauseWire'), playLabel: t('resumeWire') })),
                  showResults
                    ? h('section', { className: 'gns-results', 'aria-labelledby': 'gns-results-title' },
                      h('div', { className: 'gns-results-head' },
                        h('div', null,
                          h('h2', { className: 'gns-results-title', id: 'gns-results-title', tabIndex: -1 }, resultTitle),
                          h('span', { className: 'gns-results-sub', role: 'status' },
                            resultCount,
                            mode === 'saved' && saved.length >= 120
                              ? h('span', { className: 'gns-results-note' }, ' · ' + t('savedLimitNote'))
                              : null)),
                        h('div', { className: 'gns-results-actions' },
                          hasFilters ? h('button', { type: 'button', className: 'gns-btn gns-btn-sm gns-btn-ghost', onClick: clearFilters }, t('clearFilters')) : null)),
                      scopedStories.length === 0
                        ? h(EmptyState, {
                          iconNode: mode === 'saved' ? h(IconBookmark, { size: 20 }) : h(IconSearch, { size: 20 }),
                          title: mode === 'saved' && saved.length === 0 ? t('emptySavedTitle') : t('noResultsTitle'),
                          body: mode === 'saved' && saved.length === 0 ? t('emptySavedBody') : t('noResultsBody'),
                          action: mode === 'saved' && saved.length === 0
                            ? h('button', { type: 'button', className: 'gns-btn gns-btn-sm', onClick: () => switchMode('front') }, t('browseFront'))
                            : h('button', { type: 'button', className: 'gns-btn gns-btn-sm', onClick: clearFilters }, t('clearFilters')),
                        })
                        : h(React.Fragment, null,
                          h('div', { className: 'gns-results-grid' },
                            visibleStories.map(story => h(StoryCard, {
                              key: story.id,
                              story,
                              onOpen: openStory,
                              saved: isSaved(story),
                              onToggleSave: toggleSave,
                              now,
                              t,
                              savedMode: mode === 'saved',
                            }))),
                          scopedStories.length > visibleStories.length
                            ? h('div', { className: 'gns-loadmore' },
                              h('button', { type: 'button', className: 'gns-btn', onClick: () => setLimit(current => current + PAGE_SIZE) },
                                t('loadMore')))
                            : null))
                    : h(React.Fragment, null,
                      h('div', { className: 'gns-front' },
                        h('div', { className: 'gns-front-main' },
                          lead !== null
                            ? h(LeadStory, {
                              story: lead,
                              onOpen: openStory,
                              saved: isSaved(lead),
                              onToggleSave: toggleSave,
                              now,
                              t,
                            })
                            : h(EmptyState, {
                              iconNode: h(IconNewspaper, { size: 22 }),
                              title: emptyEdition ? t('emptyEditionTitle') : t('noResultsTitle'),
                              body: emptyEdition ? t('emptyEditionBody') : t('noResultsBody'),
                              action: h('button', { type: 'button', className: 'gns-btn gns-btn-sm', onClick: editionState.refresh }, t('retry')),
                            }),
                          secondary.length > 0
                            ? h(React.Fragment, null,
                              h('div', { className: 'gns-secondary-head' },
                                h('h2', null, t('alsoToday'))),
                              h('div', { className: 'gns-secondary' },
                              secondary.map(story => h(StoryCard, {
                                key: story.id,
                                story,
                                onOpen: openStory,
                                saved: isSaved(story),
                                onToggleSave: toggleSave,
                                now,
                                t,
                                savedMode: false,
                              }))))
                            : null),
                        h('aside', { className: 'gns-rail' },
                          h(Brief, { stories: briefStories, onOpen: openStory, now, t }),
                          h(SourceMix, { edition, newsrooms: activeNewsrooms, t }))),
                      h(RegionSections, {
                        edition,
                        exclude: frontIds,
                        onOpen: openStory,
                        now,
                        t,
                      }))),
            h('footer', { className: 'gns-footer' },
              h('p', null, t('footerNote')),
              h('div', { className: 'gns-footer-meta' },
                edition && edition.counts ? h('span', null, t('newsroomCount', { n: activeNewsrooms })) : null,
                edition && edition.counts ? h('span', { className: 'gns-meta-dot' }, '·') : null,
                h('span', null, edition && edition.asOf ? t('editionMeta', { time: formatEditionTime(edition.asOf, true) }) : t('connecting')))))),
        selectedStory !== null
          ? h(StoryDrawer, {
            story: selectedStory,
            related,
            saved: isSaved(selectedStory),
            onToggleSave: toggleSave,
            onClose: closeStory,
            onOpenRelated: openRelated,
            now,
            t,
          })
          : null);
    }

    function Wire({ items, onOpen, now, t, pausedLabel, playLabel }) {
      const [paused, setPaused] = useState(false);
      if (items.length === 0) return null;
      const renderGroup = duplicate => h('div', {
        className: 'gns-wire-group' + (duplicate ? ' gns-wire-dup' : ''),
        'aria-hidden': duplicate ? true : undefined,
      }, items.map(story => h('button', {
        key: (duplicate ? 'wire-dup-' : '') + story.id,
        type: 'button',
        className: 'gns-wire-item',
        tabIndex: duplicate ? -1 : 0,
        onClick: event => onOpen(story, event),
        title: story.title,
      },
      h('span', { className: 'gns-wire-source' }, story.sourceShort || story.sourceName),
      h('span', { className: 'gns-wire-headline' }, story.title),
      h('span', { className: 'gns-wire-time' }, timeAgo(story.publishedAt, now, t)),
      h('span', { className: 'gns-wire-sep', 'aria-hidden': true }))));
      return h(React.Fragment, null,
        h('div', { className: 'gns-wire-viewport' },
          h('div', {
            className: 'gns-wire-track' + (paused ? ' is-paused' : ''),
            style: { animationDuration: Math.max(48, items.length * 7) + 's' },
          },
          renderGroup(false),
          renderGroup(true))),
        h('button', {
          type: 'button',
          className: 'gns-wire-toggle',
          'aria-label': paused ? playLabel : pausedLabel,
          'aria-pressed': paused,
          title: paused ? playLabel : pausedLabel,
          onClick: () => setPaused(current => !current),
        }, paused ? h(IconPlay, { size: 12 }) : h(IconPause, { size: 13 })));
    }

    function RegionSections({ edition, exclude, onOpen, now, t }) {
      const items = edition && Array.isArray(edition.items) ? edition.items : [];
      const sections = REGIONS.filter(item => item.id !== 'global').map(item => {
        const available = items.filter(story => story.region === item.id && !exclude.has(story.id));
        return { id: item.id, label: t(item.labelKey), stories: available.slice(0, 3) };
      }).filter(section => section.stories.length > 0);
      if (sections.length === 0) return null;
      return h('section', { className: 'gns-regions-section', 'aria-labelledby': 'gns-regions-title' },
        h('div', { className: 'gns-section-head' },
          h('h2', { className: 'gns-section-title', id: 'gns-regions-title' }, t('aroundWorld')),
          h('span', { className: 'gns-section-sub' }, t('aroundWorldHint'))),
        h('div', { className: 'gns-region-grid' },
          sections.map(section => h('div', { className: 'gns-region-col', key: section.id },
            h('h3', { className: 'gns-region-name' }, section.label),
            section.stories.map((story, index) => index === 0
              ? h('div', { className: 'gns-region-lead', key: story.id },
                h('button', {
                  type: 'button',
                  tabIndex: -1,
                  className: 'gns-region-lead-media',
                  'aria-label': t('readBrief') + ': ' + story.title,
                  onClick: event => onOpen(story, event),
                }, h(StoryImage, { story })),
                h('h4', { className: 'gns-region-lead-title' },
                  h('button', { type: 'button', className: 'gns-headline-btn', onClick: event => onOpen(story, event) }, story.title)),
                h('div', { className: 'gns-region-meta' }, story.sourceName, ' · ', timeAgo(story.publishedAt, now, t)))
              : h('div', { className: 'gns-region-item', key: story.id },
                h('h4', { className: 'gns-region-item-title' },
                  h('button', { type: 'button', className: 'gns-headline-btn', onClick: event => onOpen(story, event) }, story.title)),
                h('div', { className: 'gns-region-meta' }, story.sourceName, ' · ', timeAgo(story.publishedAt, now, t))))))));
    }

    function StoryDrawer({ story, related, saved, onToggleSave, onClose, onOpenRelated, now, t }) {
      const drawerRef = useRef(null);
      const closeRef = useRef(null);
      const bodyRef = useRef(null);

      useEffect(() => {
        if (bodyRef.current !== null) {
          bodyRef.current.focus();
          bodyRef.current.scrollTop = 0;
        } else if (closeRef.current !== null) {
          closeRef.current.focus();
        }
      }, [story.id]);

      useEffect(() => {
        const onKeyDown = event => {
          if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            onClose();
            return;
          }
          if (event.key !== 'Tab' || drawerRef.current === null) return;
          const focusable = [...drawerRef.current.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),[tabindex]:not([tabindex="-1"])')]
            .filter(element => element.offsetParent !== null);
          if (focusable.length === 0) return;
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        };
        document.addEventListener('keydown', onKeyDown, true);
        return () => { document.removeEventListener('keydown', onKeyDown, true); };
      }, [onClose]);

      const relatedTopic = topicLabel(t, (story.topics || ['world'])[0]);

      return h('div', { className: 'gns-drawer-layer' },
        h('div', { className: 'gns-drawer-backdrop', onClick: onClose, 'aria-hidden': true }),
        h('aside', {
          className: 'gns-drawer',
          role: 'dialog',
          'aria-modal': 'true',
          'aria-labelledby': 'gns-drawer-title',
          ref: drawerRef,
        },
        h('div', { className: 'gns-drawer-head' },
          h('span', { className: 'gns-drawer-label' }, h(IconNewspaper, { size: 14 }), t('articleBrief')),
          h('div', { className: 'gns-drawer-actions' },
            h(SaveButton, { saved, onToggle: () => onToggleSave(story), t, className: 'gns-save-drawer' }),
            h('button', {
              type: 'button',
              ref: closeRef,
              className: 'gns-btn gns-btn-ghost gns-btn-sm',
              'aria-label': t('closeBrief'),
              title: t('closeBrief'),
              onClick: onClose,
            }, h(IconClose, { size: 14 })))),
        h('div', { className: 'gns-drawer-scroll', ref: bodyRef, tabIndex: -1 },
          h('div', { className: 'gns-drawer-kicker' },
            h('span', { className: 'gns-source-name' }, story.sourceName),
            h('span', { className: 'gns-meta-dot' }, '·'),
            h('span', null, regionLabel(t, story.region)),
            story.sourceDesk ? h(React.Fragment, null, h('span', { className: 'gns-meta-dot' }, '·'), h('span', null, story.sourceDesk)) : null,
            h('span', { className: 'gns-meta-dot' }, '·'),
            h('time', {
              dateTime: story.published || undefined,
              title: story.published ? formatLongDate(story.published) : undefined,
            }, story.published ? formatLongDate(story.published) : timeAgo(story.publishedAt, now, t))),
          h('h2', { className: 'gns-drawer-title', id: 'gns-drawer-title' }, story.title),
          story.author ? h('p', { className: 'gns-drawer-byline' }, t('byline', { author: story.author })) : null,
          story.image ? h('div', { className: 'gns-drawer-media' }, h(StoryImage, { story, eager: true })) : null,
          h('p', { className: 'gns-drawer-summary' }, story.summary || t('noSummary')),
          h('div', { className: 'gns-drawer-actions-row' },
            isHttpUrl(story.url)
              ? h('a', {
                className: 'gns-btn gns-btn-primary gns-btn-sm',
                href: story.url,
                target: '_blank',
                rel: 'noopener noreferrer',
              }, t('openSource', { source: story.sourceName }), h(IconExternal, { size: 13 }))
              : null),
          h('p', { className: 'gns-drawer-note' }, t('drawerHint')),
          related.length > 0
            ? h('section', { className: 'gns-drawer-related' },
              h('h3', null, t('relatedTitle', { topic: relatedTopic })),
              h('p', { className: 'gns-related-hint' }, t('relatedHint')),
              related.map(item => h('button', {
                key: item.id,
                type: 'button',
                className: 'gns-related-item',
                onClick: () => onOpenRelated(item),
              },
              h('span', { className: 'gns-related-title' }, item.title),
              h('span', { className: 'gns-related-meta' }, item.sourceName, ' · ', timeAgo(item.publishedAt, now, t)))))
            : null)));
    }

    function PanelIcon({ size }) {
      return h(IconNewspaper, { size: size || 18 });
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { en: EN }), 'global-newsstand: dictionaries');
        ctx.effect(installStyles, 'global-newsstand: styles');
        const t = ctx.locale.bind(NS);
        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
          locale: NS,
        }, GlobalNewsstandPage));
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 15,
          label: () => t('panel'),
          locale: NS,
        }, PanelIcon));
      },
    };
  },
});
