/**
 * TAPA (Figma frame "TAPA"): a radial wash over the whole page, light in the middle and dark at
 * the edges — a printed, paper texture. It sits over the content and under the menu, and lets
 * every click through. Off with ?tapa=0 to compare (the colour themes but 2028 and 2029: off unless
 * ?tapa=1); to remove it for good, set ON to false.
 *
 * The frame lays a grey gradient over the page in hard light at 60 % (40 % in 2028 and 2029). A blend
 * mode over the whole screen made the browser blend every pixel of every frame (7× the compositing
 * work, measured), and that is what made the page stutter on ordinary machines. The same result
 * needs no blending: hard light with a grey g over a colour B is
 *   g > ½: B + (2g − 1)(1 − B)   = white laid at alpha (2g − 1)
 *   g < ½: B · 2g                = black laid at alpha (1 − 2g)
 * so at opacity o the wash is plain white (centre) to plain black (edges) at alpha o·|2g − 1|,
 * drawn with normal blending. Its warm tint differs per channel, which one plain layer can only
 * match exactly on one backdrop: the colour that fills most of the screen — the stages' (--pale) in the
 * story, the closing's (--red) from chapter 07 on. Other colours are off by a few levels at most.
 */
const ON = true;
import { THEME_NAME, themed } from './theme';
/** colour themes that take the TAPA too */
const WITH_TAPA = ['2028', '2029'];

// the frame's gradient: #d8d6c3 at the centre (52.5 %, 50 %) to #6f674f at 82.8 % of its radius
const CENTRE = [0xd8, 0xd6, 0xc3], EDGE = [0x6f, 0x67, 0x4f], END = 82.8;

/** The hard-light wash as a plain gradient: stops along the radius, premultiplied-linear between them */
function wash(o: number, page: number[]): string {
  const stops: string[] = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const k = CENTRE.map((c, j) => o * (2 * ((c + (EDGE[j] - c) * t) / 255) - 1)); // signed, per channel
    const a = Math.max(...k.map(Math.abs));
    // colour C so that B(1 − a) + aC equals the hard-light result on the page colour B, channel by channel
    const ch = k.map((kc, j) => (a ? Math.round(255 * Math.min(1, Math.max(0, (page[j] * (a - Math.abs(kc)) + Math.max(kc, 0)) / a))) : 0));
    stops.push(`rgba(${ch.join(',')},${a.toFixed(4)}) ${(t * END).toFixed(2)}%`);
  }
  return `radial-gradient(73.2% 73.2% at 52.5% 50%, ${stops.join(', ')})`;
}

/** A CSS colour (#rrggbb, #rgb or rgb()) as 0–1 channels */
function rgb(c: string): number[] {
  const probe = document.createElement('i');
  probe.style.color = c.trim();
  document.body.append(probe);
  const v = (getComputedStyle(probe).color.match(/[\d.]+/g) ?? ['0', '0', '0']).slice(0, 3).map((x) => +x / 255);
  probe.remove();
  return v;
}

export function mountTapa() {
  const q = new URLSearchParams(location.search).get('tapa');
  // the colour themes come without it (their frames have none); ?tapa=1 adds it to compare
  if (!ON || q === '0' || (themed && !WITH_TAPA.includes(THEME_NAME) && q !== '1')) return;
  const el = document.createElement('div');
  el.className = 'tapa';
  el.setAttribute('aria-hidden', 'true');
  const o = themed ? 0.4 : 0.6; // 2028 and 2029: 20 points lighter
  Object.assign(el.style, { position: 'fixed', inset: '0', zIndex: '55', pointerEvents: 'none' });
  // ?tapa=blend: the frame's original hard-light layer, to compare
  if (q === 'blend') Object.assign(el.style, { background: `radial-gradient(73.2% 73.2% at 52.5% 50%, rgb(${CENTRE}) 0%, rgb(${EDGE}) ${END}%)`, mixBlendMode: 'hard-light', opacity: String(o) });
  else {
    const css = getComputedStyle(document.documentElement);
    el.style.setProperty('--tapa-story', wash(o, rgb(css.getPropertyValue('--pale'))));
    el.style.setProperty('--tapa-closing', wash(o, rgb(css.getPropertyValue('--red'))));
  }
  document.body.append(el);
}
