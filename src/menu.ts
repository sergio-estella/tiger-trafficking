/**
 * Menu (frame MENU): the black triangle top right opens a black panel over the page.
 * The story has it in index.html (with its chapter list); the dashboard and About
 * the data build it here, with only the pages: the one you are on is left out.
 */
import './menu.css';
import tigerUrl from './assets/tiger-sitting.svg?url';

type Page = 'story' | 'dashboard' | 'about';
const PAGES: Record<Page, { href: string; label: string; cls: string }> = {
  about: { href: './about.html', label: 'About the data', cls: 'menu__about' },
  story: { href: './', label: 'Story', cls: 'menu__dashboard' },          // highlighted, as Dashboard is in the story
  dashboard: { href: './dashboard.html', label: 'Dashboard', cls: 'menu__dashboard' },
};

const TRIANGLE = '<svg viewBox="0 0 134 67" aria-hidden="true"><path d="M67 67L0 0H134L67 67Z" /></svg>';

/** Adds the button and the panel to a page other than the story */
export function mountMenu(current: Exclude<Page, 'story'>) {
  const links = (['about', 'story', 'dashboard'] as Page[]).filter((p) => p !== current)
    .map((p) => `<a class="${PAGES[p].cls}" href="${PAGES[p].href}">${PAGES[p].label}</a>`).join('');
  const wrap = document.createElement('div');
  wrap.innerHTML = `
    <button class="menu-btn" type="button" aria-haspopup="dialog" aria-controls="menu">${TRIANGLE}<span class="menu-btn__label">Menu</span></button>
    <div class="menu menu--pages" id="menu" role="dialog" aria-modal="true" aria-label="Menu" hidden>
      <div class="menu__side">${links}<a class="menu__contact" href="./#contact">Contact</a></div>
      <img class="menu__tiger" src="${tigerUrl}" alt="" width="1199" height="1312" />
      <button class="menu-close" type="button" aria-label="Close menu">${TRIANGLE}<span class="menu-btn__label">Close</span></button>
    </div>`;
  document.body.prepend(...Array.from(wrap.children));
  wireMenu();
}

/** Open / close behaviour, shared with the story */
export function wireMenu() {
  const menu = document.querySelector<HTMLElement>('#menu')!;
  const btn = document.querySelector<HTMLButtonElement>('.menu-btn')!;
  const open = () => { menu.hidden = false; menu.querySelector<HTMLElement>('a')?.focus(); document.body.style.overflow = 'hidden'; };
  const close = () => { menu.hidden = true; document.body.style.overflow = ''; btn.focus(); };
  btn.addEventListener('click', open);
  menu.querySelector('.menu-close')!.addEventListener('click', close);
  menu.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  menu.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', close));
}
