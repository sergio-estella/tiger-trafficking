// Solves the Voronoi heads in a browser and saves them to src/data/voronoi-heads.json,
// so the page does not compute them on load. Run after changing the data:
//   npm run build && npx vite preview --port 4173   (in another terminal)
//   npm run voronoi-cache && npm run build
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const out = {};
  for (const page of ['/', '/dashboard.html']) {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    await p.goto(`http://localhost:4173${page}?voronoi-dump`, { waitUntil: 'load' });
    await p.waitForTimeout(1000);
    Object.assign(out, await p.evaluate(() => window.__voronoi()));
    await p.close();
  }
  await b.close();
  const file = path.join(__dirname, '../src/data/voronoi-heads.json');
  fs.writeFileSync(file, JSON.stringify(out));
  console.log(Object.keys(out).length, 'heads →', file);
})();
