import './fonts.css';
import './theme'; // first: it settles the colour theme before anything is drawn
import './viewport'; // and whether the audio bar is there (?audio)
import './styles.css';

import { createMap } from './map';
import { buildStory } from './story';
import { startStepper } from './stepper';
import { getStops, isBusy } from './engine';
import { createClosing } from './closing';
import { currentChapter, mountMenu } from './menu';
// Sound: the pages with <html data-audio> (audio.html, 2028, 2029; or ?audio) mount the bar;
// the rest stay silent (the bar, the music and every effect live in src/sound.ts)
import { mountAudioBar } from './sound';

// Menu first: the intro fades its button in
mountMenu('story');
// The bar along the bottom with Audio on/off (off at first)
if (document.documentElement.hasAttribute('data-audio')) mountAudioBar();

const closingSection = document.querySelector<HTMLElement>('#closing')!;
// Intro, chapter openers and chart placeholders go before the closing (it measures its offset)
buildStory(closingSection);
// Shown only now: painted alone at the top before the story was built above it, then shoved down (a big layout shift)
document.documentElement.classList.add('is-built');
const map = createMap(closingSection.querySelector<HTMLElement>('.map')!);
const closing = createClosing(closingSection);
// <html class="in-closing"> from chapter 07 on (2028 recolours the audio bar and the menu tab there)
const markClosing = () => document.documentElement.classList.toggle('in-closing', closingSection.getBoundingClientRect().top <= 1);
window.addEventListener('scroll', markClosing, { passive: true });
markClosing();
map.onInteract(() => closing.notifyInteraction());
// Where the reader was, for About's "Back to the story" (src/about.ts)
window.addEventListener('pagehide', () => {
  try { sessionStorage.setItem('tt-story', location.pathname + location.search + (currentChapter() ? `#${currentChapter()}` : '')); } catch { /* no storage */ }
});
// One gesture = one step (see src/stepper.ts)
startStepper();

// Mobile: start with the map centred, so countries on both sides stay in view
requestAnimationFrame(() => map.center());


// Decode every picture of the story ahead of time, while the reader is still on the
// title: otherwise the first frame that shows one (the shot tiger, the parts, the man in
// jail) waits for the decode and the animation hitches there.
window.addEventListener('load', () => {
  const urls = new Set<string>();
  document.querySelectorAll<HTMLImageElement>('img').forEach((i) => urls.add(i.currentSrc || i.src));
  document.querySelectorAll<HTMLElement>('[style*="background-image"]').forEach((e) => {
    const m = e.style.backgroundImage.match(/url\(["']?(.*?)["']?\)/);
    if (m) urls.add(m[1]);
  });
  const warm = () => urls.forEach((u) => { const im = new Image(); im.src = u; im.decode().catch(() => {}); });
  ('requestIdleCallback' in window ? window.requestIdleCallback : (f: () => void) => setTimeout(f, 300))(warm);
});

// ?debug exposes the step model to automated checks
if (new URLSearchParams(location.search).has('debug')) Object.assign(window, { __busy: isBusy, __stops: () => getStops().map((s) => s.y) });
// ?perf shows a frame meter with a report to copy (src/perf.ts); loaded only then
if (new URLSearchParams(location.search).has('perf')) import('./perf').then((m) => m.mountPerf());
