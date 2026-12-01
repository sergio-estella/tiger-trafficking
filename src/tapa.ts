/**
 * TAPA (Figma frame "TAPA", on trial): a radial wash over the whole page, light in the
 * middle and dark at the edges, in hard light at 72 % — a printed, paper texture.
 * It sits over the content and under the menu, and lets every click through.
 * Off with ?tapa=0 to compare; to remove it for good, set ON to false.
 */
const ON = true;

export function mountTapa() {
  if (!ON || new URLSearchParams(location.search).get('tapa') === '0') return;
  const el = document.createElement('div');
  el.className = 'tapa';
  el.setAttribute('aria-hidden', 'true');
  Object.assign(el.style, {
    position: 'fixed', inset: '0', zIndex: '55', pointerEvents: 'none',
    // the frame's gradient: #d8d6c3 at the centre (52.5 %, 50 %) to #6f674f at 83 % of its radius
    background: 'radial-gradient(73.2% 73.2% at 52.5% 50%, #d8d6c3 0%, #6f674f 82.8%)',
    mixBlendMode: 'hard-light', opacity: '0.72',
  });
  document.body.append(el);
}
