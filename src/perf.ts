// ?perf: a small frame meter for readers' own machines. It counts, per story stop, the
// frames drawn and the ones that took too long, and copies a report to paste back.
import { getStops } from './engine';

type Row = { frames: number; slow: number; janky: number; worst: number; ms: number };

export function mountPerf() {
  const rows = new Map<number, Row>();
  const stopAt = () => {
    const y = scrollY + 2;
    const stops = getStops();
    let i = 0;
    for (let k = 0; k < stops.length; k++) if (stops[k].y <= y) i = k;
    return i;
  };
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:99999;font:12px/1.35 ui-monospace,monospace;background:#000c;color:#fff;padding:8px 10px;border-radius:6px;pointer-events:auto;white-space:pre';
  const text = document.createElement('div');
  const copy = document.createElement('button');
  copy.textContent = 'Copy report';
  copy.style.cssText = 'display:block;margin-top:6px;font:inherit;cursor:pointer;color:#000;background:#fff;border:0;border-radius:4px;padding:3px 8px';
  box.append(text, copy);
  document.body.append(box);

  let last = performance.now();
  let recent: number[] = [];
  const tick = (now: number) => {
    const dt = now - last;
    last = now;
    // Skip pauses (hidden tab, devtools): they are not jank
    if (dt < 1000 && !document.hidden) {
      const s = stopAt();
      const r = rows.get(s) ?? { frames: 0, slow: 0, janky: 0, worst: 0, ms: 0 };
      r.frames++; r.ms += dt;
      if (dt > 34) r.slow++; // missed at least one frame at 60 Hz
      if (dt > 100) r.janky++; // a visible hitch
      r.worst = Math.max(r.worst, dt);
      rows.set(s, r);
      recent.push(dt);
      if (recent.length > 60) recent.shift();
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  const report = () => {
    const lines = [`${navigator.userAgent}`, `${innerWidth}x${innerHeight} @${devicePixelRatio}`, 'stop  fps  slow>34ms  hitch>100ms  worst'];
    [...rows.entries()].sort((a, b) => a[0] - b[0]).forEach(([s, r]) => {
      lines.push(`${String(s).padStart(4)} ${String(Math.round((r.frames * 1000) / r.ms)).padStart(4)} ${String(r.slow).padStart(10)} ${String(r.janky).padStart(12)} ${Math.round(r.worst).toString().padStart(6)}ms`);
    });
    return lines.join('\n');
  };
  setInterval(() => {
    const avg = recent.reduce((a, b) => a + b, 0) / (recent.length || 1);
    const hitches = [...rows.values()].reduce((a, r) => a + r.janky, 0);
    text.textContent = `stop ${stopAt()}  ${Math.round(1000 / avg)} fps  hitches ${hitches}`;
  }, 500);
  copy.addEventListener('click', async () => {
    const r = report();
    try { await navigator.clipboard.writeText(r); copy.textContent = 'Copied ✓'; } catch { prompt('Copy this report', r); }
    setTimeout(() => (copy.textContent = 'Copy report'), 1500);
  });
}
