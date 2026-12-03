/**
 * 06 · Seizures recorded, 2020 – June 2025 (frames 86–91).
 *
 * One hexagon per tiger-range country, laid out roughly as on a map. In each:
 * a green circle for its wild tigers (2023, area ∝ number; dashed when there are
 * none), a hatched fill from the bottom for the % of seizures with whole animals,
 * the outline in the country colour of "People jailed". From the six year tags
 * (top right) one thread per country and year runs down to it: thread width =
 * seizures that year. Outside the tiger range, grey hexagons (2000 – June 2025).
 *
 *  hidden → in   the hexagons pop in, the threads pour down from the years;
 *                HOLD · EXPLORE: hover / tap a country or a year to follow its
 *                threads (a click keeps it selected)
 *  in → out      blood: drops start to fall, one, then another, then many, and
 *                the red rises from the bottom until it fills the page (87–91);
 *                chapter 07 carries on, on red
 */
import { gsap } from 'gsap';
import { registerScene } from '../engine';
import { parseCsv } from '../data/series';
import { svgEl } from '../charts/faces';
import { drawHexmap, range, MOBILE_BOX, type Hexmap } from '../charts/hexmap';
import countriesCsv from '../data/data_countries.csv?raw';
import { stageH } from '../viewport';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const FPS = 12;
const vw = () => window.innerWidth;
const vh = stageH; // the screen above the audio bar, if any (src/viewport.ts)
const fmt = new Intl.NumberFormat('en-GB');

export function buildSeizures(): HTMLElement {
  const section = document.createElement('section');
  section.className = 'scene seizures';
  section.dataset.frames = '86–91';
  section.style.height = '230vh';
  section.setAttribute('aria-label', 'Seizures recorded by country, 2020 – June 2025');
  section.innerHTML = `
    <div class="scene__stage seizures__stage">
      <svg class="seizures__svg" aria-hidden="true"></svg>
      <div class="seizures__card" hidden></div>
      <svg class="seizures__blood" aria-hidden="true"></svg>
    </div>`;
  const stage = section.querySelector<HTMLElement>('.seizures__stage')!;
  const svg = section.querySelector<SVGSVGElement>('.seizures__svg')!;
  const card = section.querySelector<HTMLElement>('.seizures__card')!;
  const blood = section.querySelector<SVGSVGElement>('.seizures__blood')!;

  let root: SVGGElement;
  let hexGs: SVGGElement[] = [];
  let outsideGs: SVGGElement[] = [];
  let tags: SVGGElement[] = [];
  let threads: { el: SVGPathElement; c: number; y: number }[] = [];
  let notes: SVGGElement;
  let k = 1;

  function layout() {
    svg.innerHTML = '';
    const W = vw(), H = vh();
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    // the 1440 × 900 frame, fitted inside the screen
    // phones (frame 86_mobile): tabs, hexagons and key, from the top of the screen
    const mobile = H > W;
    const box = mobile ? MOBILE_BOX : { x: 0, y: 0, w: 1440, h: 900 };
    k = Math.min(W / box.w, H / box.h);
    const ox = (W - box.w * k) / 2 - box.x * k, oy = mobile ? -box.y * k : (H - box.h * k) / 2 - box.y * k;
    stage.classList.toggle('is-narrow', H > W);
    root = svgEl('g', { transform: `translate(${ox} ${oy}) scale(${k})` });
    svg.append(root);
    hex = drawHexmap(root, card, stage, () => explorable, { mobile });
    ({ hexGs, outsideGs, tags, threads, notes } = hex);
    buildBlood();
  }

  // ---------------------------------------------------------------- explore
  let explorable = false;
  let hex: Hexmap;
  // ---------------------------------------------------------------- blood
  // As drawn in 87–91: long angular drops (a needle tail on top, a faceted bulb below).
  // Few, and spread out: one drop swells at the top edge, hangs, lets go; then a second;
  // then the rest in a steady beat (pum, pum, pum), each bigger than the last. Each one falls under gravity, getting
  // longer as it speeds up, while the red rises from the bottom; drops that reach it sink in.
  type Drop = { el: SVGPathElement; x: number; w: number; len: number; t0: number; drip: number };
  let drops: Drop[] = [];
  let flood: SVGPathElement;
  // start times (s): one … another … then the beat
  const STARTS = [0, 0.95, 1.7, 2.05, 2.4, 2.75, 3.1];
  const XS = [0.5, 0.28, 0.7, 0.16, 0.56, 0.84, 0.38]; // across the page, never two close in a row
  const N = STARTS.length;
  const T_FLOOD = [2.2, 3.9] as const;
  const T_END = 4.0;
  const GRAV = 2.6; // screen heights / s² — a drop crosses the page in about 0.9 s
  const dropD = (w: number, L: number) => {
    const h = w / 2;
    return `M0,0 L${h * 0.22},${L * 0.45} L${h * 0.62},${L * 0.72} L${h},${L * 0.86} L${h * 0.55},${L} L${-h * 0.55},${L} L${-h},${L * 0.86} L${-h * 0.62},${L * 0.72} L${-h * 0.22},${L * 0.45}Z`;
  };
  // a fixed shuffle, so every run (and every rebuild) looks the same
  const rnd = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  function buildBlood() {
    blood.innerHTML = '';
    const W = vw(), H = vh();
    const u = Math.max(W / 1440, H / 900);
    blood.setAttribute('viewBox', `0 0 ${W} ${H}`);
    drops = [];
    for (let i = 0; i < N; i++) {
      // the first two at the base size, then each one bigger, the last ones much bigger
      const grow = i < 2 ? 1 : 1 + 1.9 * Math.pow((i - 1) / (N - 2), 1.5);
      const w = (118 + rnd(i, 1) * 14) * grow * u;
      const len = w * (3.8 + rnd(i, 2) * 1.2);
      const el = svgEl('path', { d: dropD(w, len), class: 'seizures__drop' });
      blood.append(el);
      drops.push({
        el, w, len,
        x: W * XS[i],
        t0: STARTS[i],
        drip: i === 0 ? 0.55 : i === 1 ? 0.35 : 0.12, // the first ones hang on the edge a while
      });
    }
    flood = svgEl('path', { class: 'seizures__drop' });
    blood.append(flood); // on top: the drops sink into it, their tails stick out as spikes
    renderBlood();
  }
  const bl = { t: 0 };
  const floodTop = (t: number) => {
    const H = vh();
    const f = Math.max(0, Math.min(1, (t - T_FLOOD[0]) / (T_FLOOD[1] - T_FLOOD[0])));
    return H * (1.02 - 1.15 * f * f * (3 - 2 * f));
  };
  const renderBlood = () => {
    const W = vw(), H = vh();
    const t = Math.floor(bl.t * FPS + 1e-6) / FPS; // on twos
    for (const d of drops) {
      const a = t - d.t0;
      if (a < 0) { d.el.style.visibility = 'hidden'; continue; }
      // it swells out of the top edge (the drip), lets go, and falls faster and faster,
      // stretching with its speed; a little squash when it lets go
      const swell = Math.min(1, a / d.drip);
      const fall = Math.max(0, a - d.drip);
      const y = -d.len + d.len * 0.5 * swell * swell + 0.5 * GRAV * H * fall * fall;
      const speed = GRAV * fall;                                   // screen heights / s
      const sy = fall > 0 ? 1 + Math.min(0.55, speed * 0.22) : 0.92 + 0.08 * swell;
      const sx = fall > 0 ? 1 / Math.sqrt(sy) : 1;
      d.el.style.visibility = y > H ? 'hidden' : 'visible';
      d.el.setAttribute('transform', `translate(${d.x.toFixed(1)} ${y.toFixed(1)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`);
    }
    const top = floodTop(t);
    if (top >= H) { flood.setAttribute('d', ''); return; }
    let d = `M0,${H + 2}`;
    const n = 12;
    for (let i = 0; i <= n; i++) d += `L${((W * i) / n).toFixed(1)},${(top + (rnd(i, 9) - 0.5) * H * 0.07).toFixed(1)}`;
    flood.setAttribute('d', `${d}L${W},${H + 2}Z`);
  };

  // ---------------------------------------------------------------- timeline
  let tl = gsap.timeline({ paused: true });
  function build() {
    const progress = tl.progress();
    tl.kill();
    layout();
    const D = reduced ? 0.01 : 1;
    tl = gsap.timeline({ paused: true });
    const order = range.map((_, i) => i).sort((a, b) => range[b].seizures - range[a].seizures);
    tl.addLabel('hidden')
      .fromTo(order.map((i) => hexGs[i].firstElementChild), { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.17 * D, ease: 'steps(2)', stagger: 0.05 * D }, 0)
      .fromTo(tags, { autoAlpha: 0, y: -20 }, { autoAlpha: 1, y: 0, duration: 0.17 * D, ease: 'steps(2)', stagger: 0.05 * D }, 0.5 * D)
      .fromTo(threads.map((t) => t.el), { strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.7 * D, ease: `steps(${Math.round(0.7 * FPS)})`, stagger: 0.008 * D }, 0.8 * D)
      .fromTo([...outsideGs, notes, root.querySelector('.seizures__how'), root.querySelector('.seizures__foot'), root.querySelector('.seizures__outside')],
        { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'steps(2)', stagger: 0.04 }, 1.4 * D)
      .addLabel('in')
      // 87 → 91: blood
      .call(() => hex.reset(), [], 'in+=0.01')
      .fromTo(bl, { t: 0 }, { t: T_END, duration: T_END * D, ease: 'none', onUpdate: renderBlood, immediateRender: false }, 'in+=0.01')
      .addLabel('out');
    renderBlood();
    tl.progress(progress);
  }
  build();
  let resizeTimer = 0;
  window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = window.setTimeout(build, 200); });

  registerScene({
    section, get tl() { return tl; }, labels: ['hidden', 'in', 'out'], at: [-0.35, 1.0], cutBackFrom: 2, passAt: [1],
    onStep: (i) => { explorable = i === 1; stage.classList.toggle('is-explorable', explorable); if (!explorable) hex.reset(); },
  } as Parameters<typeof registerScene>[0]);
  return section;
}
