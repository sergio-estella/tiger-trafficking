/**
 * Menu (frame MENU_NEW): one menu for the story, the dashboard and About the data.
 * The black triangle top right opens a black panel over the page:
 *   left   STORY, its chapters, DASHBOARD
 *   right  ABOUT THE DATA, CONTACT, the sitting tiger
 * Every item is a pale box; the page you are on is a red one; in the story, an arrow marks the chapter you are in.
 */
import './menu.css';
import { mountTapa } from './tapa';
import { retint, THEME_NAME } from './theme';
import tigerUrl from './assets/tiger-sitting-tail.svg?url'; // its tail moves (SMIL, plays inside an <img>)

export type Page = 'story' | 'dashboard' | 'about';

const CHAPTERS = [
  'Intro', 'Tiger Trafficking', 'Sold in Pieces', 'How Many Tigers?', 'What Is Trafficked',
  'People Jailed', 'Seizures Recorded', 'Tigers Extinct', 'Where Tigers Still Live',
];

// written in two halves so the address is not in the HTML as one string (fewer spam crawlers)
const CONTACT = ['sergio.estella', 'vizzuality.com'];

// Light and dark: the two finished versions (2029 light, 2028 dark). On the root pages (story,
// dashboard, about: <html data-mode>) the switch stores the choice and reloads; 2028.html and
// 2029.html, fixed in one mode, link to each other.
const MODES = [
  { theme: '2029', label: 'Light', icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5" /><path d="M12 1.5v2.5M12 20v2.5M1.5 12H4M20 12h2.5M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8" /></svg>' },
  { theme: '2028', label: 'Dark', icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" /></svg>' },
];

const TRIANGLE = '<svg viewBox="0 0 134 67" aria-hidden="true"><path d="M67 67L0 0H134L67 67Z" /></svg>';

/** Adds the button and the panel to the page */
export function mountMenu(current: Page) {
  const inStory = current === 'story';
  const story = inStory ? '' : './'; // chapter links jump into the story from the other pages
  const cur = (p: Page) => (p === current ? ' is-current" aria-current="page' : '');
  const chapters = CHAPTERS.map((t, i) => {
    const n = String(i).padStart(2, '0');
    return `<li><a href="${story}#ch${n}" data-ch="ch${n}"><span class="menu__num">${n}.</span>${t}</a></li>`;
  }).join('');
  const modes = MODES.some((m) => m.theme === THEME_NAME)
    ? `<nav class="menu-modes" aria-label="Colour mode">${MODES.map((m) => `<a class="menu-mode${m.theme === THEME_NAME ? ' is-current" aria-current="page' : ''}" href="${document.documentElement.dataset.mode ? '#' : `./${m.theme}.html`}" data-theme-page="${m.theme}" data-mode-name="${m.label.toLowerCase()}">${m.icon}<span>${m.label}</span></a>`).join('')}</nav>`
    : '';
  const wrap = document.createElement('div');
  wrap.innerHTML = `
    <button class="menu-btn" type="button" aria-haspopup="dialog" aria-controls="menu">${TRIANGLE}<span class="menu-btn__label">Menu</span></button>
    <div class="menu" id="menu" role="dialog" aria-modal="true" aria-label="Menu" tabindex="-1" hidden>
      <div class="menu__col menu__col--story">
        <a class="menu__box${cur('story')}" href="${inStory ? '#ch00' : './'}">Story</a>
        <nav class="menu__chapters" aria-label="Chapters"><ol>${chapters}</ol></nav>
        <a class="menu__box menu__dashboard${cur('dashboard')}" href="./dashboard.html">Dashboard</a>
      </div>
      <div class="menu__col menu__col--side">
        <a class="menu__box menu__about${cur('about')}" href="./about.html">About the data</a>
        <div class="menu__foot">
          <img class="menu__tiger" alt="" width="1199" height="1392" />
          <a class="menu__box menu__contact" href="mailto:${CONTACT.join('@')}">Contact</a>
        </div>
      </div>
      ${modes}
      <button class="menu-close" type="button" aria-label="Close menu">${TRIANGLE}<span class="menu-btn__label">Close</span></button>
    </div>`;
  document.body.prepend(...Array.from(wrap.children));
  wireMenu();
  mountTapa();
}

/** The chapter the reader is in: the last chapter anchor above the middle of the screen */
export function currentChapter(): string | null {
  let id: string | null = null;
  const mid = window.scrollY + window.innerHeight / 2;
  for (let i = 0; i < CHAPTERS.length; i++) {
    const el = document.getElementById(`ch${String(i).padStart(2, '0')}`);
    if (el && el.getBoundingClientRect().top + window.scrollY <= mid) id = el.id;
  }
  return id;
}

function wireMenu() {
  const menu = document.querySelector<HTMLElement>('#menu')!;
  const btn = document.querySelector<HTMLButtonElement>('.menu-btn')!;
  // the sitting tiger (265 KB, its tail animated) loads only when the menu is about to open
  const tiger = menu.querySelector<HTMLImageElement>('.menu__tiger')!;
  const loadTiger = () => { if (!tiger.src) { tiger.src = tigerUrl; retint(tiger, tigerUrl, 'tiger'); } };
  btn.addEventListener('pointerenter', loadTiger);
  btn.addEventListener('focus', loadTiger);
  btn.addEventListener('pointerdown', loadTiger);
  const open = () => {
    loadTiger();
    const ch = document.getElementById('ch00') ? currentChapter() : null;
    menu.querySelectorAll<HTMLElement>('[data-ch]').forEach((a) => a.classList.toggle('is-here', a.dataset.ch === ch));
    menu.hidden = false;
    menu.focus(); // the panel, not its first link: no focus ring on Story
    document.body.style.overflow = 'hidden';
  };
  const close = () => { menu.hidden = true; document.body.style.overflow = ''; btn.focus(); };
  btn.addEventListener('click', open);
  menu.querySelector('.menu-close')!.addEventListener('click', close);
  menu.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  menu.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', close));
  // light / dark: the other version, at the chapter the reader is in
  menu.querySelectorAll<HTMLAnchorElement>('[data-theme-page]').forEach((a) => a.addEventListener('click', (e) => {
    const ch = document.getElementById('ch00') ? currentChapter() : null;
    if (document.documentElement.dataset.mode) {
      e.preventDefault();
      try { localStorage.setItem('tt-mode', a.dataset.modeName!); } catch { /* private mode: this visit only */ }
      if (ch) history.replaceState(null, '', `#${ch}`);
      location.reload();
    } else a.hash = ch ?? '';
  }));
}
