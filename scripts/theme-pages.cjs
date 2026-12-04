// Writes one page per colour theme (108.html, 109.html…): index.html with <html data-theme="…">.
// Run by `npm run build` (and `npm run themes`); edit index.html, never the copies.
// index.html itself is the light / dark story (2029 / 2028, picked by its inline "mode" script);
// the copies drop that script and get a fixed theme (audio.html: the original design, with sound).
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const THEMES = { 108: '#111111', 109: '#0d0f2b', 110: '#fb483b', 2028: '#000224', 2029: '#ff571f', 2030: '#13a7ae' };
// the two versions picked to finish the story come with the sound (the audio bar)
const WITH_AUDIO = ['2028', '2029'];
const src = fs.readFileSync(path.join(root, 'index.html'), 'utf8')
  .replace(/ *<!-- mode:[\s\S]*?<!-- \/mode -->\n/, '')
  .replace('<html lang="en" data-audio>', '<html lang="en">');
if (src.includes('tt-mode')) throw new Error('theme-pages: the mode script of index.html was not removed');
for (const [name, color] of Object.entries(THEMES)) {
  const out = src
    .replace('<html lang="en">', `<html lang="en" data-theme="${name}"${WITH_AUDIO.includes(name) ? ' data-audio' : ''}>`)
    .replace(/<meta name="theme-color" content="[^"]*" \/>/, `<meta name="theme-color" content="${color}" />`)
    .replace('<title>Tiger Trafficking</title>', `<title>Tiger Trafficking · ${name}</title>`)
    .replace('<head>', `<head>\n    <!-- generated from index.html by scripts/theme-pages.cjs: do not edit -->`);
  fs.writeFileSync(path.join(root, `${name}.html`), out);
}
// audio.html: the original design with the sound (the black bar with Audio on/off, music and effects)
fs.writeFileSync(path.join(root, 'audio.html'), src
  .replace('<html lang="en">', '<html lang="en" data-audio>')
  .replace('<title>Tiger Trafficking</title>', '<title>Tiger Trafficking · audio</title>')
  .replace('<head>', '<head>\n    <!-- generated from index.html by scripts/theme-pages.cjs: do not edit -->'));
console.log('theme pages:', Object.keys(THEMES).join(', '), '+ audio');
