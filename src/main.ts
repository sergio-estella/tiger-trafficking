import './fonts.css';
import './theme'; // first: it settles the colour theme before anything is drawn
import './styles.css';

import { createMap } from './map';
import { buildStory } from './story';
import { startStepper } from './stepper';
import { getStops, isBusy } from './engine';
import { createClosing } from './closing';
import { mountMenu } from './menu';
// Sound: only audio.html (<html data-audio>, or ?audio) mounts the bar; the rest stay silent
// (the bar, the music and every effect live in src/sound.ts)
import { mountAudioBar } from './sound';

// Menu first: the intro fades its button in
mountMenu('story');
// The black bar along the bottom with Audio on/off (off at first)
if (new URLSearchParams(location.search).has('audio')) document.documentElement.dataset.audio = '';
if (document.documentElement.hasAttribute('data-audio')) mountAudioBar();

const closingSection = document.querySelector<HTMLElement>('#closing')!;
// Intro, chapter openers and chart placeholders go before the closing (it measures its offset)
buildStory(closingSection);
const map = createMap(closingSection.querySelector<HTMLElement>('.map')!);
const closing = createClosing(closingSection);
map.onInteract(() => closing.notifyInteraction());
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
