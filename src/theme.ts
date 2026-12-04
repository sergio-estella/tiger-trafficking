/**
 * Colour themes (Figma frames 108, 109, 110, 2028, 2029, 2030). Each theme page
 * (108.html, 109.html…) is the story with <html data-theme="…">; index.html has none
 * and keeps the original look. ?theme=… overrides the attribute, for quick checks.
 *
 * CSS: the variables in styles.css ([data-theme] blocks) recolour page, ink and accents.
 * JS:  c(hex) maps a colour of the original palette to the theme's (charts, legends);
 *      tint(svg, kind) recolours a drawing; retint() does it for an <img> or background
 *      whose SVG came in by URL. In the original theme all of them change nothing.
 *
 * Dark themes (108, 109, 2028) take the livelier chart colours of the "tiger black"
 * style test (#ff4d0c, #fb9629, #3fb8a5, #8dc24a, #a895c8…).
 */
type Theme = {
  page: string; ink: string; red: string;
  /** tigers (walker, closing, menu): body, lines, white patches */
  tiger: [string, string, string];
  /** the shot's ink splash (the original red when not given) */
  splash?: string;
  /** the last tiger ("A tiger should never die…"), when it differs from the others */
  endTiger?: [string, string, string];
  /** the parts of chapter 04 (skin, skull, teeth…) in two colours: lines and fill (the 'ink' recolouring when not given) */
  parts?: [string, string];
  /** intro head: lines (the silhouette shows through as lines) and fill, or a gradient */
  head: { lines: string; fill: string | [string, string]; clip: boolean };
  /** original colour → theme colour, for charts and drawings */
  map: Record<string, string>;
};

const DARK_DATA: Record<string, string> = {
  '#e2560c': '#ff4d0c', '#9e220a': '#d9301a', '#741505': '#ff8060', '#6b3214': '#d9825c',
  '#f7c6a4': '#f7c6a4', '#111111': '#f2ede4', '#fff8e6': '#ffffff', '#ffffff': '#ffffff',
  '#f49a2e': '#fb9629', '#d3311a': '#ff6a3d', '#b4451a': '#c4824f', '#9c9c9c': '#8a8378',
  '#9c8a72': '#aba397', '#8c8070': '#8a8378', '#8a7a66': '#8a8378', '#a89a86': '#aba397',
  '#0b5a50': '#3fb8a5', '#24520f': '#8dc24a', '#ffdd03': '#ffdd03', '#8a1c06': '#ff8060',
  '#6e5a96': '#a895c8', '#8a7ab0': '#a895c8', '#f6a33b': '#fb9629', '#d9cfa0': '#cbbfa6',
  '#8a4a1c': '#d9825c', '#f6dd3c': '#ffdd03', '#e8cf2a': '#3a3530', '#5a5030': '#aba397',
  '#3b321c': '#cbbfa6',
};
// saturated warm pages (red, orange): the oranges would vanish, so the data goes
// yellow, white, navy and deep maroon
const WARM_DATA = (ink: string): Record<string, string> => ({
  '#e2560c': '#ffe14d', '#9e220a': '#5a0b06', '#741505': '#2a3a8c', '#6b3214': '#3d1a0a',
  '#f7c6a4': '#ffd9c4', '#111111': ink, '#fff8e6': '#ffffff', '#ffffff': '#ffffff',
  '#f49a2e': '#ffb347', '#d3311a': '#8a0f05', '#b4451a': '#6b2a10', '#9c9c9c': '#c9c3d6',
  '#9c8a72': '#b8a9a0', '#8c8070': '#b8a9a0', '#8a7a66': '#b8a9a0', '#a89a86': '#d8cfc8',
  '#0b5a50': '#0b3d4a', '#24520f': '#1f5c1a', '#ffdd03': '#f7ffae', '#8a1c06': ink,
  '#6e5a96': '#3b2a7a', '#8a7ab0': '#3b2a7a', '#f6a33b': '#ffb347', '#d9cfa0': '#f7ffae',
  '#8a4a1c': '#3d1a0a', '#f6dd3c': '#f7ffae', '#e8cf2a': '#ff8a7e', '#5a5030': ink, '#3b321c': ink,
});

/** 2028 and 2029: the white with a touch of salmon ("blanco asalmonado") of small texts, the shot, cards */
export const SALMON = '#ffede4';

const THEMES: Record<string, Theme> = {
  '108': {
    page: '#111111', ink: '#f7ffae', red: '#e52316',
    tiger: ['#ff2400', '#000000', '#ffffff'],
    head: { lines: 'black', fill: ['#f7ffae', '#000000'], clip: true },
    map: { ...DARK_DATA, '#111': '#f7ffae' },
  },
  '109': {
    page: '#0d0f2b', ink: '#df4136', red: '#df4136',
    tiger: ['#ff4e42', '#0d0f2b', '#f7ffae'],
    head: { lines: '#ff4e42', fill: '#0d0f2b', clip: false },
    map: { ...DARK_DATA, '#111': '#df4136', '#111111': '#f7ffae', '#e2560c': '#fb9629', '#9e220a': '#ff4d0c' },
  },
  '110': {
    page: '#fb483b', ink: '#070d2b', red: '#070d2b',
    tiger: ['#070d2b', '#fb483b', '#070d2b'],
    head: { lines: '#fb483b', fill: '#070d2b', clip: false },
    map: { ...WARM_DATA('#070d2b'), '#111': '#070d2b', '#fff': '#fff' },
  },
  '2028': {
    page: '#000224', ink: '#ec3b00', red: '#ec3b00',
    tiger: ['#ec3b00', '#000224', '#f7ffae'],
    splash: SALMON, // the shot in the salmon white
    parts: ['#000224', SALMON],
    head: { lines: '#000224', fill: '#ec3b00', clip: false },
    map: { ...DARK_DATA, '#111': '#ec3b00', '#111111': '#f7ffae', '#e2560c': '#fb9629', '#9e220a': '#ff4d0c' },
  },
  '2029': {
    page: '#ff571f', ink: '#000224', red: '#000224',
    tiger: ['#ec3b00', '#000224', '#f7ffae'], // the same tigers as 2028 (walk, shot, map, closing, menu)
    splash: '#000224', // the shot in the page's dominant navy
    parts: ['#000224', SALMON], // the same parts as 2028
    head: { lines: '#e24f1d', fill: '#000224', clip: false },
    map: { ...WARM_DATA('#000224'), '#111': '#000224', '#fff': '#fff' },
  },
  '2030': {
    page: '#13a7ae', ink: '#54175e', red: '#e55800',
    tiger: ['#e55800', '#54175e', '#ffffff'],
    head: { lines: '#54175e', fill: ['#e55800', '#7f3100'], clip: false },
    map: {
      '#111': '#54175e', '#111111': '#54175e', '#9e220a': '#7f1d1d', '#741505': '#54175e', '#0b5a50': '#0a3f4f',
      '#24520f': '#0b3d2a', '#e8cf2a': '#4fc4c9', '#f6dd3c': '#ffdd03', '#5a5030': '#54175e', '#3b321c': '#54175e',
      '#8a1c06': '#54175e', '#fff': '#fff',
    },
  },
};

const param = new URLSearchParams(location.search).get('theme');
export const THEME_NAME = (param && THEMES[param] ? param : document.documentElement.dataset.theme) ?? '';
if (THEME_NAME) document.documentElement.dataset.theme = THEME_NAME;
const T: Theme | undefined = THEMES[THEME_NAME];
export const themed = !!T;

/** The theme's version of a colour of the original palette (unchanged when not themed) */
export function c(hex: string): string {
  if (!T) return hex;
  return T.map[hex.toLowerCase()] ?? hex;
}
/** Page and ink of the theme (the original's when not themed) */
export const PAGE = T?.page ?? '#f7ffae';
export const INK = T?.ink ?? '#111';

export type TintKind = 'tiger' | 'end' | 'ink' | 'part' | 'red' | 'head';

/** Recolours an SVG drawing for the theme */
export function tint(svg: string, kind: TintKind): string {
  if (!T) return svg;
  // either quote: small SVGs come inlined by Vite as data URLs, with single quotes
  const swap = (table: Record<string, string>) =>
    svg.replace(/(fill|stroke|stop-color)=(["'])(#[0-9a-fA-F]{3,6}|black|white)\2/g, (m, attr, q, col) => {
      const to = table[col.toLowerCase()];
      return to ? `${attr}=${q}${to}${q}` : m;
    });
  if (kind === 'tiger' || kind === 'end') {
    const [body, lines, white] = kind === 'end' ? T.endTiger ?? T.tiger : T.tiger;
    return swap({ '#ff2400': body, '#000000': lines, black: lines, '#000': lines, '#ffffff': white, white, '#fff': white });
  }
  if (kind === 'part' && T.parts) {
    const [lines, fill] = T.parts;
    return swap({ '#000000': lines, black: lines, '#000': lines, '#ff2400': fill, '#ffffff': fill, white: fill, '#fff': fill });
  }
  if (kind === 'ink' || kind === 'part') {
    return swap({
      '#f7ffae': T.page, '#000000': T.ink, black: T.ink, '#000': T.ink, '#111111': T.ink,
      '#ffffff': T.page, white: T.page, '#fff': T.page, '#ff2400': c('#e2560c'),
    });
  }
  // the splash comes inlined by Vite (single quotes), so this one matches either quote
  if (kind === 'red') return swap({ '#e52316': T.splash ?? T.red });
  // head: the black silhouette gives the lines; the two gradient fills become the theme's fill
  let s = svg.replace('fill="black"', `fill="${T.head.lines}"`);
  if (typeof T.head.fill === 'string') s = s.replace(/fill="url\(#paint[01][^"]*\)"/g, `fill="${T.head.fill}"`);
  else {
    const [a, b] = T.head.fill;
    s = s.replace(/<stop stop-color="#F7FFAE"\/>/gi, `<stop stop-color="${a}"/>`).replace(/<stop offset="1"\/>/g, `<stop offset="1" stop-color="${b}"/>`);
  }
  return s;
}

/** Does the intro head stay inside the letters (the original) or draw whole over them */
export const headClipped = true; // every theme: inside the letters, as in the original (was: !T || T.head.clip)

const blobs = new Map<string, Promise<string>>();
/** A themed copy of an SVG served by URL, as a blob URL (the same URL when not themed) */
export function tintUrl(url: string, kind: TintKind): Promise<string> {
  if (!T) return Promise.resolve(url);
  const key = kind + url;
  if (!blobs.has(key)) {
    blobs.set(key, fetch(url).then((r) => r.text()).then((t) => URL.createObjectURL(new Blob([tint(t, kind)], { type: 'image/svg+xml' }))).catch(() => url));
  }
  return blobs.get(key)!;
}

/** Points an <img> or an element's background at the themed copy of its SVG */
export function retint(el: HTMLElement, url: string, kind: TintKind) {
  if (!T) return;
  void tintUrl(url, kind).then((u) => {
    if (el instanceof HTMLImageElement) el.src = u;
    else el.style.backgroundImage = `url('${u}')`;
  });
}
