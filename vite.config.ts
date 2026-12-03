import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { readdirSync } from 'node:fs';

// one page per colour theme (108.html, 2028.html…), written by scripts/theme-pages.cjs
const themePages = Object.fromEntries(readdirSync(import.meta.dirname).filter((f) => /^(\d+|audio)\.html$/.test(f)).map((f) => [`t${f.slice(0, -5)}`, resolve(import.meta.dirname, f)]));

// Relative base so the build works on GitHub Pages under /<repo>/
export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      input: { main: resolve(import.meta.dirname, 'index.html'), about: resolve(import.meta.dirname, 'about.html'), dashboard: resolve(import.meta.dirname, 'dashboard.html'), ...themePages },
    },
  },
});
