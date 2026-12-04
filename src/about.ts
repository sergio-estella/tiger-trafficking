// About the data: a plain reading page, same type as the story
import './fonts.css';
import './about.css';
import { mountMenu } from './menu';

mountMenu('about');

// "Back to the story" takes the reader back to where they were: the very same screen when they
// came straight from the story (the browser's own back), else the chapter they last read there
// (saved by src/main.ts), else the start
const cameFromStory = (() => {
  try {
    const r = new URL(document.referrer);
    return r.origin === location.origin && !/(about|dashboard)\.html$/.test(r.pathname);
  } catch { return false; }
})();
let saved: string | null = null;
try { saved = sessionStorage.getItem('tt-story'); } catch { /* no storage */ }
document.querySelectorAll<HTMLAnchorElement>('.about-back').forEach((a) => {
  if (saved) a.href = saved;
  a.addEventListener('click', (e) => {
    if (cameFromStory && history.length > 1) { e.preventDefault(); history.back(); }
  });
});
