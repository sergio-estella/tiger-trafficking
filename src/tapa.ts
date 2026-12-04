/**
 * TAPA (Figma frame "TAPA", on trial): a radial wash over the whole page, light in the
 * middle and dark at the edges, in hard light at 60 % (40 % in 2028 and 2029) — a printed, paper texture.
 * It sits over the content and under the menu, and lets every click through.
 * Off with ?tapa=0 to compare (the colour themes but 2028 and 2029: off unless ?tapa=1); to remove it for good, set ON to false.
 */
const ON = true;
import { THEME_NAME, themed } from './theme';
/** colour themes that take the TAPA too */
const WITH_TAPA = ['2028', '2029'];

export function mountTapa() {
  const q = new URLSearchParams(location.search).get('tapa');
  // the colour themes come without it (their frames have none); ?tapa=1 adds it to compare
  if (!ON || q === '0' || (themed && !WITH_TAPA.includes(THEME_NAME) && q !== '1')) return;
  const el = document.createElement('div');
  el.className = 'tapa';
  el.setAttribute('aria-hidden', 'true');
  Object.assign(el.style, {
    position: 'fixed', inset: '0', zIndex: '55', pointerEvents: 'none',
    // the frame's gradient: #d8d6c3 at the centre (52.5 %, 50 %) to #6f674f at 83 % of its radius
    background: 'radial-gradient(73.2% 73.2% at 52.5% 50%, #d8d6c3 0%, #6f674f 82.8%)',
    mixBlendMode: 'hard-light', opacity: themed ? '0.4' : '0.6', // 2028 and 2029: 20 points lighter
  });
  document.body.append(el);
}
