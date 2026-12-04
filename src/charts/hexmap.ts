/**
 * Seizures recorded, 2020 – June 2025: one hexagon per tiger range country (a tile
 * map, positions approximate), threads from the six year tags (width = seizures
 * that country that year), grey hexagons for countries outside the range.
 * Drawn in the 1440 × 900 frame of the storyboard; shared by the story (06) and
 * the dashboard. Hover / tap a country or a year; a click keeps it.
 */
import { parseCsv } from '../data/series';
import { svgEl } from './faces';
import { placeTip } from '../tip';
import countriesCsv from '../data/data_countries.csv?raw';
import { c as tc } from '../theme';

const fmt = new Intl.NumberFormat('en-GB');

export const YEARS = ['2020', '2021', '2022', '2023', '2024', '2025*'];
export const YEAR_COLS = ['s2020', 's2021', 's2022', 's2023', 's2024', 's2025H1'];
// hexagon centres as drawn in frame 86 (1440 × 900)
export const POS: Record<string, [number, number]> = {
  India: [507, 530], Bangladesh: [593, 530], Myanmar: [679, 530], Laos: [764, 530], 'Viet Nam': [850, 530],
  Nepal: [636, 456], Bhutan: [721, 456], China: [807, 456], Russia: [850, 382],
  Thailand: [722, 604], Cambodia: [807, 604], Malaysia: [679, 678], Indonesia: [722, 752],
};
// outline = country colour, as in "People jailed"
export const OUTLINE: Record<string, string> = { India: tc('#e2560c'), China: tc('#ffffff'), Indonesia: tc('#6b3214'), 'Viet Nam': tc('#9e220a'), Nepal: tc('#6e5a96') };
export const THREAD: Record<string, string> = { India: tc('#e2560c'), China: tc('#d9cfa0'), Indonesia: tc('#8a4a1c'), 'Viet Nam': tc('#9e220a'), Nepal: tc('#8a7ab0') };
export const OTHER = tc('#8c8070');

const rows = parseCsv(countriesCsv);
export const range = rows.filter((r) => POS[r.country]).map((r) => ({
  name: r.country,
  pos: POS[r.country],
  seizures: Number(r.seizures_2020_25 || 0),
  byYear: YEAR_COLS.map((c) => Number(r[c] || 0)),
  whole: r.pct_whole_animals_2020_25 === '' ? null : Number(r.pct_whole_animals_2020_25),
  wild: Number(r.wild_tigers_2023 || 0),
  outline: OUTLINE[r.country] ?? OTHER,
  thread: THREAD[r.country] ?? OTHER,
}));
export const outside = rows.filter((r) => /non-range/.test(r.country)).map((r) => ({
  name: r.country.replace(' (non-range)', '').replace('United Kingdom', 'UK'),
  seizures: Number(r.seizures_2000_jun2025),
}));
export const maxWild = Math.max(...range.map((c) => c.wild));
export const yearTotals = YEAR_COLS.map((_, y) => range.reduce((s, c) => s + c.byYear[y], 0));

export const hexPath = (r: number) => {
  const p = [];
  for (let i = 0; i < 6; i++) { const a = (Math.PI / 3) * i - Math.PI / 2; p.push(`${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`); }
  return `M${p.join('L')}Z`;
};


export interface Hexmap {
  hexGs: SVGGElement[]; outsideGs: SVGGElement[]; tags: SVGGElement[];
  threads: { el: SVGPathElement; c: number; y: number }[];
  notes: SVGGElement; how: SVGGElement; foot: SVGTextElement; outsideG: SVGGElement;
  /** Clears any selection */
  reset(): void;
}

/**
 * @param root   group in frame coordinates (1440 × 900)
 * @param card   the floating card (HTML) for the selected country or year
 * @param focusHost element that gets `has-focus` while something is selected
 * @param active whether hover / tap is live (false while a scene animates)
 */
/**
 * Phones (frame 86_mobile, `mobile`): the year tags become a row of tabs at the top, the
 * card opens under them across the screen (with a close button), the hexagons are
 * drawn bigger and without threads, and the key sits under them. Frame area to show:
 * MOBILE_BOX (in the same 1440 × 900 coordinates, at 1 unit = 1 px on a 390 px phone).
 */
export const MOBILE_BOX = { x: 485, y: 87, w: 390, h: 844 };

export function drawHexmap(root: SVGGElement, card: HTMLElement, focusHost: HTMLElement, active: () => boolean = () => true, opts: { mobile?: boolean } = {}): Hexmap {
  const mobile = !!opts.mobile;
  let hexGs: SVGGElement[] = [], outsideGs: SVGGElement[] = [], tags: SVGGElement[] = [];
  let threads: { el: SVGPathElement; c: number; y: number }[] = [];
  let notes: SVGGElement;
  let yLeader: SVGPolylineElement;
  let yCorner = { x: 0, y: 0 };
  let tagPos = (_y: number) => ({ x: 0, y: 0 });
type Sel = { country?: number; year?: number } | null;
let pinned: Sel = null;
const same = (a: Sel, b: Sel) => !!a && !!b && a.country === b.country && a.year === b.year;
function focus(sel: Sel) {
  focusHost.classList.toggle('has-focus', !!sel);
  for (const t of threads) t.el.classList.toggle('is-on', !!sel && (sel.country === t.c || sel.year === t.y));
  hexGs.forEach((g, i) => g.classList.toggle('is-on', !!sel && (sel.country === i || (sel.year !== undefined && range[i].byYear[sel.year] > 0))));
  tags.forEach((g, y) => g.classList.toggle('is-on', !!sel && (sel.year === y || (sel.country !== undefined && range[sel.country].byYear[y] > 0))));
  if (!sel) { card.hidden = true; return; }
  const close = mobile ? '<button class="seizures__close" type="button" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg></button>' : '';
  if (sel.country !== undefined) {
    const c = range[sel.country];
    card.innerHTML = `${close}<strong>${c.name}</strong>
      <p>${c.seizures} seizures, 2020 – June 2025 · ${c.whole == null ? 'no whole animals data' : `${c.whole}% with whole animals`}</p>
      <p>Wild tigers (2023): ${c.wild ? fmt.format(c.wild) : 'none'}</p>
      <ol class="seizures__bars">${c.byYear.map((n, y) => `<li><span>${YEARS[y]}</span><i style="width:${n * 2}px;background:${c.thread}"></i><b>${n}</b></li>`).join('')}</ol>`;
  } else {
    const y = sel.year!;
    const list = range.map((c) => ({ c, n: c.byYear[y] })).filter((d) => d.n > 0).sort((a, b) => b.n - a.n);
    card.innerHTML = `${close}<strong>${YEARS[y].replace('*', ' (Jan–Jun)')}</strong>
      <p>${yearTotals[y]} seizures in tiger range countries</p>
      <ol class="seizures__bars">${list.map((d) => `<li><span>${d.c.name}</span><i style="width:${d.n * 2}px;background:${d.c.thread}"></i><b>${d.n}</b></li>`).join('')}</ol>`;
  }
  card.hidden = false;
  card.classList.toggle('is-year', sel.year !== undefined);
  card.classList.toggle('is-sheet', mobile);
  yLeader.setAttribute('points', '');
  if (mobile) {
    // under the row of tabs, across the screen
    const r = tags[0].getBoundingClientRect();
    Object.assign(card.style, { left: '12px', right: '12px', top: `${r.bottom + 8}px`, bottom: 'auto' });
    return;
  }
  if (sel.year !== undefined) {
    // right of the tags and lower, never over the threads; a line joins it to its year
    const m = root.getScreenCTM();
    if (m) {
      const p = new DOMPoint(yCorner.x, yCorner.y).matrixTransform(m);
      if (p.x + card.offsetWidth < window.innerWidth - 8) {
        const t = tagPos(sel.year);
        // straight down from the tag; then across to the card if the tag is left of it
        yLeader.setAttribute('points', t.x >= yCorner.x + 6 ? `${t.x},${t.y} ${t.x},${yCorner.y}` : `${t.x},${t.y} ${t.x},${yCorner.y + 16} ${yCorner.x},${yCorner.y + 16}`);
        Object.assign(card.style, { left: `${p.x}px`, top: `${p.y}px`, right: 'auto', bottom: 'auto' });
        return;
      }
    }
  }
  const anchorEl = sel.country !== undefined ? hexGs[sel.country] : tags[sel.year!];
  const a = anchorEl.getBoundingClientRect();
  const avoid = [...hexGs, ...tags].filter((g) => g.classList.contains('is-on')).map((g) => g.getBoundingClientRect());
  placeTip(card, a, avoid, sel.country !== undefined ? ['left', 'right', 'below', 'above'] : ['below', 'left']);
}
function bind(g: SVGGElement, sel: { country?: number; year?: number }) {
  g.addEventListener('pointerenter', (e) => { if (active() && e.pointerType === 'mouse') focus(sel); });
  g.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') focus(pinned); });
  g.addEventListener('click', () => { if (!active()) return; pinned = same(pinned, sel) ? null : sel; focus(pinned); });
  g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); g.dispatchEvent(new MouseEvent('click')); } });
}


  // Screens: the hexagons a third bigger than in frame 86 (they read too small there), around
  // the middle of the cluster; phones keep 86_mobile's own sizes
  const S = mobile ? 1 : 1.35;
  const at = (p: [number, number]): [number, number] => (mobile ? p : [700 + S * (p[0] - 679), 520 + S * (p[1] - 567)]);
  const defs = svgEl('defs');
  defs.innerHTML = `<pattern id="seiz-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" style="fill: var(--hex-hatch, ${tc('#f6dd3c')})"/><line x1="0" y1="0" x2="0" y2="6" style="stroke: var(--hex-hatch-line, ${tc('#5a4a10')})" stroke-width="1.6"/></pattern>`;
  root.append(defs);

  // threads first (under the hexagons); none on phones
  const tg = svgEl('g', { class: 'seizures__threads' });
  root.append(tg);
  threads = [];
  // phones: a row of tabs across the top of the screen
  const TAG_W = mobile ? 56 : 46, TAG_H = mobile ? 24 : 26;
  const tagX = (y: number) => (mobile ? MOBILE_BOX.x + 12 + TAG_W / 2 + y * 62 : 992 + y * 52), tagY = mobile ? MOBILE_BOX.y + 66 : 63; // phones: below the menu button
  if (mobile) card.onclick = (e) => { if ((e.target as Element).closest('.seizures__close')) { pinned = null; focus(null); } };
  if (!mobile) range.forEach((c, ci) => {
    c.byYear.forEach((n, y) => {
      if (!n) return;
      const [hx, hy] = at(c.pos);
      const x0 = tagX(y), y0 = tagY + 13;
      const x1 = hx, y1 = hy - 50 * S;
      const d = `M${x0},${y0} C${x0},${y0 + 260} ${x1},${y1 - 240} ${x1},${y1}`;
      const el = svgEl('path', { d, stroke: c.thread, 'stroke-width': Math.max(0.8, n * 0.36), class: 'seizures__thread', pathLength: 1 });
      tg.append(el);
      threads.push({ el, c: ci, y });
    });
  });

  // year tags
  tags = YEARS.map((label, y) => {
    const g = svgEl('g', { class: 'seizures__tag', tabindex: 0, role: 'button', 'aria-label': `${label}: ${yearTotals[y]} seizures` });
    g.append(svgEl('rect', { x: tagX(y) - TAG_W / 2, y: tagY - TAG_H / 2, width: TAG_W, height: TAG_H }));
    const t = svgEl('text', { x: tagX(y), y: tagY + 5, 'text-anchor': 'middle' });
    t.textContent = label;
    g.append(t);
    root.append(g);
    bind(g, { year: y });
    return g;
  });

  const hint = mobile
    ? svgEl('text', { x: tagX(0) - TAG_W / 2, y: tagY + 34, class: 'seizures__hint' })
    : svgEl('text', { x: tagX(0) - 36, y: tagY + 5, 'text-anchor': 'end', class: 'seizures__hint' });
  hint.textContent = mobile ? 'Tap a year or a country for more information' : 'Hover or tap a year or a country for more information →';
  root.append(hint);
  // the year card sits right of the tags and lower, joined by a line (as the head's legends)
  yLeader = svgEl('polyline', { class: 'seizures__yleader', points: '' });
  root.append(yLeader);
  yCorner = { x: 1212, y: 372 }; // free space right of the threads, below where they turn
  tagPos = (y: number) => ({ x: tagX(y), y: tagY + 13 });

  // hexagons
  hexGs = range.map((c, ci) => {
    const [px, py] = at(c.pos);
    const g = svgEl('g', { class: 'seizures__hex', transform: `translate(${px} ${py}) scale(${S})`, tabindex: 0, role: 'button', 'aria-label': `${c.name}: ${c.seizures} seizures` });
    const inner = svgEl('g', { class: 'seizures__hex-in' });
    const clip = svgEl('clipPath', { id: `seiz-clip-${ci}` });
    clip.append(svgEl('path', { d: hexPath(49) }));
    inner.append(clip);
    // no seizures in 2020–25: the colour of the countries where the tiger is gone, as in the closing map
    inner.append(svgEl('path', { d: hexPath(49), class: c.seizures === 0 ? 'seizures__hex-fill is-zero' : 'seizures__hex-fill' }));
    if (c.whole) {
      const h = 98 * (c.whole / 100);
      inner.append(svgEl('rect', { x: -50, y: 49 - h, width: 100, height: h, fill: 'url(#seiz-hatch)', 'clip-path': `url(#seiz-clip-${ci})` }));
    }
    inner.append(svgEl('path', { d: hexPath(49), class: 'seizures__hex-line', stroke: c.outline }));
    if (c.wild > 0) inner.append(svgEl('circle', { cx: 0, cy: 0, r: Math.max(2.5, 19 * Math.sqrt(c.wild / maxWild)), class: 'seizures__wild' }));
    else inner.append(svgEl('circle', { cx: 0, cy: 0, r: 5, class: 'seizures__wild seizures__wild--none' }));
    const name = svgEl('text', { x: 0, y: -23, 'text-anchor': 'middle', class: 'seizures__name' });
    name.textContent = c.name;
    const n = svgEl('text', { x: 0, y: 31, 'text-anchor': 'middle', class: 'seizures__n' });
    n.textContent = `${c.seizures} seizures`;
    // the share of whole animals is the hatching (its figure is in the card): two lines only, so
    // the labels of neighbouring hexagons never run into each other
    inner.append(name, n);
    g.append(inner);
    root.append(g);
    bind(g, { country: ci });
    return g;
  });

  // how to read
  // phones: under the hexagons, smaller
  const how = svgEl('g', { class: 'seizures__how', transform: mobile ? `translate(${MOBILE_BOX.x + 16} 800) scale(0.8)` : 'translate(150 100)' });
  how.innerHTML = `<text class="seizures__h">How to read each hexagon</text>
    <g transform="translate(42 76)"><path d="${hexPath(38)}" style="fill: var(--hex, ${tc('#ffdd03')})" stroke="${tc('#e2560c')}" stroke-width="2.5"/>
      <clipPath id="seiz-clip-how"><path d="${hexPath(37)}"/></clipPath>
      <rect x="-38" y="14" width="76" height="24" fill="url(#seiz-hatch)" clip-path="url(#seiz-clip-how)"/>
      <circle r="11" class="seizures__wild"/></g>
    <text x="100" y="30" class="seizures__how-t" fill="${tc('#24520f')}">green circle = wild tigers (2023), area ∝ number</text>
    <text x="100" y="50" class="seizures__how-t" fill="${tc('#24520f')}">dashed circle = no wild tigers</text>
    ${mobile
      ? `<text x="100" y="70" class="seizures__how-t">hatched fill from the bottom = % of seizures</text>
    <text x="100" y="90" class="seizures__how-t">with whole animals, 2020–25</text>
    <text x="100" y="110" class="seizures__how-t">outline = country colour, as in “People jailed”</text>`
      : `<text x="100" y="70" class="seizures__how-t">hatched fill from the bottom = % of seizures with whole animals, 2020–25</text>
    <text x="100" y="90" class="seizures__how-t">outline = country colour, as in “People jailed”</text>
    <text x="100" y="110" class="seizures__how-t">thread width = seizures that year</text>`}
    <g transform="translate(100 124)"><path d="${hexPath(9)}" transform="translate(9 9)" class="seizures__hex-fill is-zero" stroke="${tc('#8c8070')}" stroke-width="1.5"/><text x="26" y="14" class="seizures__how-t">no seizures in 2020–25</text></g>`;
  root.append(how);

  // notes
  notes = svgEl('g', { class: 'seizures__notes' });
  notes.innerHTML = `<text x="395" y="566" class="seizures__note" fill="${tc('#e2560c')}">India: the biggest circle</text>
    <text x="395" y="582" class="seizures__note" fill="${tc('#e2560c')}">and the thickest thread</text>
    <polyline points="991,474 1030,514" class="seizures__leader"/>
    <text x="1035" y="523" class="seizures__note" fill="${tc('#9e220a')}">Viet Nam: 55 seizures, 57% whole</text>
    <text x="1035" y="539" class="seizures__note" fill="${tc('#9e220a')}">animals… and no wild tigers</text>`;
  root.append(notes);

  // outside the tiger range
  const og = svgEl('g', { class: 'seizures__outside', transform: 'translate(206 652)' });
  const oh = svgEl('text', { class: 'seizures__h' }); oh.textContent = 'Outside tiger range';
  const os = svgEl('text', { y: 19, class: 'seizures__how-t seizures__how-t--big' }); os.textContent = 'seizures 2000 – June 2025 (no yearly breakdown)';
  og.append(oh, os);
  const maxO = Math.max(...outside.map((o) => o.seizures));
  outsideGs = outside.map((o, i) => {
    const x = 29 + (i % 3) * 60 + (i >= 3 ? 30 : 0), y = 67 + (i >= 3 ? 53 : 0);
    const g = svgEl('g', { transform: `translate(${x} ${y})` });
    const shade = Math.round(60 + 110 * (1 - o.seizures / maxO));
    g.innerHTML = `<path d="${hexPath(30)}" fill="rgb(${shade},${shade},${shade})" stroke="${tc('#f7ffae')}" stroke-width="2"/>
      <text y="2" text-anchor="middle" class="seizures__o-n">${o.seizures}</text>
      <text y="14" text-anchor="middle" class="seizures__o-c">${o.name}</text>`;
    og.append(g);
    return g;
  });
  root.append(og);
  const foot = svgEl('text', { x: 222, y: mobile ? 842 : 866, class: 'seizures__foot' });
  foot.textContent = '2025 = January–June. Positions are approximate, not a map to scale. Bhutan and Myanmar: no seizures 2020–25.';
  root.append(foot);

  return { hexGs, outsideGs, tags, threads, notes, how, foot, outsideG: og, reset: () => { pinned = null; focus(null); } };
}
