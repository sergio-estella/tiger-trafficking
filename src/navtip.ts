/**
 * "Scroll down" explains itself: on hover (or keyboard focus) a tooltip tells how to move
 * through the story. English for now; the text is here, one place to translate.
 */
const TEXT = {
  title: 'How to move through the story',
  lines: [
    '<b>Scroll down</b> (or swipe up on a phone) to go forward, one step at a time; scroll up to go back.',
    '<b>Keys:</b> <kbd>↓</kbd>, <kbd>Page Down</kbd> or <kbd>Space</kbd> forward; <kbd>↑</kbd>, <kbd>Page Up</kbd> or <kbd>Shift</kbd> + <kbd>Space</kbd> back; <kbd>Home</kbd> to the start, <kbd>End</kbd> to the end.',
    'The <b>menu</b>, top right, jumps to any chapter.',
  ],
};

let tip: HTMLElement | null = null;
function tooltip() {
  if (tip) return tip;
  tip = document.createElement('div');
  tip.className = 'navtip';
  tip.id = 'navtip';
  tip.setAttribute('role', 'tooltip');
  tip.hidden = true;
  tip.innerHTML = `<strong>${TEXT.title}</strong>${TEXT.lines.map((l) => `<p>${l}</p>`).join('')}`;
  document.body.append(tip);
  return tip;
}

/** Shows the tooltip above `el` while the pointer is on it or it has the focus */
export function attachNavTip(el: HTMLElement) {
  const t = tooltip();
  el.tabIndex = 0;
  el.removeAttribute('aria-hidden');
  el.setAttribute('role', 'note');
  el.setAttribute('aria-describedby', t.id);
  const show = () => {
    t.hidden = false;
    const r = el.getBoundingClientRect();
    const w = t.offsetWidth, h = t.offsetHeight;
    t.style.left = `${Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2))}px`;
    t.style.top = `${Math.max(12, r.top - h - 10)}px`;
  };
  const hide = () => { t.hidden = true; };
  el.addEventListener('pointerenter', show);
  el.addEventListener('pointerleave', hide);
  el.addEventListener('focus', show);
  el.addEventListener('blur', hide);
  // it leaves with the next step: no tooltip left floating over the next screen
  window.addEventListener('scroll', hide, { passive: true });
}
