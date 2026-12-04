/**
 * Sound: off by default, switched on and off from the bar along the bottom of the story
 * (mountAudioBar; pages with <html data-audio>: audio.html, 2028, 2029, or ?audio).
 *   music     "Whispers of the Strings" by JumpingBunny (Pixabay Content License), made into
 *             a seamless loop (its last 4 s crossfade into its start; 61.5 s)
 *   gunshot   the shot on the walking tiger (chapter 01), synthesised
 *   thunder   the cut to the man's silhouette on black (chapter 05), synthesised
 *   roar      the last tiger appearing (frame 105): "angry-tiger" by schots, CC0
 *             (freesound.org/people/schots/sounds/439280, via Wikimedia Commons)
 * Music and roar are downloaded only once the reader turns the sound on (that click is
 * what lets the browser play sound). Effects duck the music for a moment.
 */
import musicUrl from './assets/audio/whispers-loop.mp3?url';
import roarUrl from './assets/audio/tiger-roar.mp3?url';

const MUSIC_VOL = 0.5;

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let musicGain: GainNode | null = null;
let musicBuf: AudioBuffer | null = null;
let roarBuf: AudioBuffer | null = null;
let music: AudioBufferSourceNode | null = null;
let on = false;

const ready = () => on && ctx !== null && ctx.state === 'running';

const load = async (url: string) => ctx!.decodeAudioData(await (await fetch(url)).arrayBuffer());

async function loadRoar() {
  if (roarBuf || !ctx) return;
  try { roarBuf = await load(roarUrl); } catch { /* no roar, no harm */ }
}

async function startMusic() {
  if (!ctx || !musicGain || music) return;
  try {
    musicBuf ??= await load(musicUrl);
  } catch { return; }
  if (!on || music) return;
  music = ctx.createBufferSource();
  music.buffer = musicBuf;
  music.loop = true;
  music.loopStart = 0;
  music.loopEnd = musicBuf.duration; // the whole file: it is already a seamless loop
  music.connect(musicGain);
  const t = ctx.currentTime;
  musicGain.gain.cancelScheduledValues(t);
  musicGain.gain.setValueAtTime(0, t);
  musicGain.gain.linearRampToValueAtTime(MUSIC_VOL, t + 1.5);
  music.start(t);
}

function stopMusic() {
  if (!ctx || !musicGain || !music) return;
  const t = ctx.currentTime, m = music;
  music = null;
  musicGain.gain.cancelScheduledValues(t);
  musicGain.gain.setValueAtTime(musicGain.gain.value, t);
  musicGain.gain.linearRampToValueAtTime(0, t + 0.4);
  m.stop(t + 0.45);
}

function setSound(next: boolean) {
  on = next;
  if (on) {
    if (!ctx) {
      ctx = new AudioContext();
      master = ctx.createGain();
      master.connect(ctx.destination);
      musicGain = ctx.createGain();
      musicGain.gain.value = 0;
      musicGain.connect(master);
    }
    void ctx.resume().then(() => { void loadRoar(); return startMusic(); });
  } else {
    stopMusic();
    if (ctx) window.setTimeout(() => { if (!on) void ctx?.suspend(); }, 500);
  }
}

/** The music steps back while an effect sounds */
function duck(seconds: number) {
  if (!ctx || !musicGain || !music) return;
  const t = ctx.currentTime, g = musicGain.gain;
  g.cancelScheduledValues(t);
  g.setValueAtTime(g.value, t);
  g.linearRampToValueAtTime(MUSIC_VOL * 0.25, t + 0.05);
  g.setValueAtTime(MUSIC_VOL * 0.25, t + seconds);
  g.linearRampToValueAtTime(MUSIC_VOL, t + seconds + 1.2);
}

/** A source of noise: white, or brown (deeper, for rumbles) */
function noise(seconds: number, brown = false) {
  const len = Math.floor(ctx!.sampleRate * seconds);
  const buf = ctx!.createBuffer(1, len, ctx!.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    d[i] = brown ? (last = (last + 0.02 * white) / 1.02) * 3.5 : white;
  }
  const src = ctx!.createBufferSource();
  src.buffer = buf;
  return src;
}

export function gunshot() {
  if (!ready()) return;
  const c = ctx!, t = c.currentTime;
  duck(1.2);
  const out = c.createGain();
  out.gain.value = 0.9;
  out.connect(master!);

  // Crack: a burst of white noise, high-passed, with a very fast decay
  const crack = noise(1.2);
  const hp = c.createBiquadFilter();
  hp.type = 'highpass'; hp.frequency.value = 900;
  const crackGain = c.createGain();
  crackGain.gain.setValueAtTime(1, t);
  crackGain.gain.exponentialRampToValueAtTime(0.01, t + 0.18);
  crack.connect(hp).connect(crackGain).connect(out);

  // Body: noise, low-passed, longer tail (the shot echoing)
  const body = noise(1.2);
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass'; lp.frequency.setValueAtTime(1800, t); lp.frequency.exponentialRampToValueAtTime(200, t + 0.9);
  const bodyGain = c.createGain();
  bodyGain.gain.setValueAtTime(0.8, t);
  bodyGain.gain.exponentialRampToValueAtTime(0.001, t + 1.1);
  body.connect(lp).connect(bodyGain).connect(out);

  // Thump: a short low sine drop
  const thump = c.createOscillator();
  thump.frequency.setValueAtTime(140, t);
  thump.frequency.exponentialRampToValueAtTime(40, t + 0.2);
  const thumpGain = c.createGain();
  thumpGain.gain.setValueAtTime(0.9, t);
  thumpGain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
  thump.connect(thumpGain).connect(out);

  crack.start(t); body.start(t); thump.start(t);
  crack.stop(t + 0.3); body.stop(t + 1.2); thump.stop(t + 0.3);
}

/** Thunder: a close crack, then a long rumble that rolls (uneven swells) and dies away */
export function thunder() {
  if (!ready()) return;
  const c = ctx!, t = c.currentTime;
  const D = 4.5;
  duck(3.5);
  const out = c.createGain();
  out.gain.value = 1;
  out.connect(master!);

  // crack: bright noise, a few quick strikes
  const crack = noise(0.8);
  const bp = c.createBiquadFilter();
  bp.type = 'bandpass'; bp.frequency.value = 2200; bp.Q.value = 0.6;
  const cg = c.createGain();
  cg.gain.setValueAtTime(0, t);
  for (const [dt, v] of [[0, 0.9], [0.06, 0.25], [0.11, 0.8], [0.2, 0.2], [0.26, 0.5]] as const) cg.gain.linearRampToValueAtTime(v, t + dt + 0.01);
  cg.gain.exponentialRampToValueAtTime(0.001, t + 0.75);
  crack.connect(bp).connect(cg).connect(out);

  // rumble: brown noise, low-passed, rolling swells
  const rumble = noise(D, true);
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass'; lp.frequency.setValueAtTime(900, t); lp.frequency.exponentialRampToValueAtTime(120, t + D);
  const rg = c.createGain();
  rg.gain.setValueAtTime(0, t);
  rg.gain.linearRampToValueAtTime(1.3, t + 0.15);
  let at = 0.35;
  for (const v of [0.7, 1.15, 0.55, 0.9, 0.4, 0.55, 0.25]) { rg.gain.linearRampToValueAtTime(v, t + at); at += 0.45 + Math.random() * 0.15; }
  rg.gain.exponentialRampToValueAtTime(0.001, t + D);
  rumble.connect(lp).connect(rg).connect(out);

  crack.start(t); rumble.start(t);
  crack.stop(t + 0.8); rumble.stop(t + D);
}

/** Roar: a real recording (CC0, see the header), fetched with the music when the sound goes on */
export function roar() {
  if (!ready() || !roarBuf) return;
  const c = ctx!, t = c.currentTime;
  duck(roarBuf.duration);
  const src = c.createBufferSource();
  src.buffer = roarBuf;
  src.connect(master!);
  src.start(t);
}

// ------------------------------------------------------------------ the bar
const ICON_ON = '<svg viewBox="0 0 32 29" aria-hidden="true"><path d="M2.5 10.5H8.5L16 3.5V25.5L8.5 18.5H2.5V10.5Z" /><path d="M21 9.5C22.6 11 23.5 12.7 23.5 14.5C23.5 16.3 22.6 18 21 19.5M25 5.5C27.9 7.9 29.5 11.1 29.5 14.5C29.5 17.9 27.9 21.1 25 23.5" /></svg>';
const ICON_OFF = '<svg viewBox="0 0 32 29" aria-hidden="true"><path d="M2.5 10.5H8.5L16 3.5V25.5L8.5 18.5H2.5V10.5Z" /><path d="M21.5 10L29.5 19M29.5 10L21.5 19" /></svg>';

/** The bar along the bottom of the story, with the Audio on/off button (off at first) */
export function mountAudioBar() {
  const bar = document.createElement('div');
  bar.className = 'audio-bar';
  bar.innerHTML = '<button type="button" class="audio-bar__btn"></button>';
  const btn = bar.querySelector('button')!;
  const draw = () => {
    btn.innerHTML = `${on ? ICON_ON : ICON_OFF}<span>Audio ${on ? 'on' : 'off'}</span>`;
    btn.setAttribute('aria-pressed', String(on)); // its name is what it shows, "Audio on/off" (WCAG 2.5.3)
  };
  btn.addEventListener('click', () => { setSound(!on); draw(); });
  draw();
  document.body.append(bar);
}
