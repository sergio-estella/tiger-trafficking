/**
 * Sound (on trial): off by default, switched on and off from the black bar at the
 * bottom of the story (mountAudioBar). Everything but the music is synthesised with
 * the Web Audio API (no audio files, no licences):
 *   gunshot   the shot on the walking tiger (chapter 01)
 *   thunder   the cut to the man's silhouette on black (chapter 05)
 *   roar      the last tiger appearing (frame 105)
 * Music: the spy-jazz sketch (16 bars, 126 bpm) in a loop, downloaded only once the
 * reader turns the sound on. Effects duck the music for a moment.
 *
 * The reader's click on the button is what lets the browser play sound.
 */
import musicUrl from './assets/audio/spy-loop.mp3?url';

const MUSIC_VOL = 0.32;
const LOOP_S = (16 * 4 * 60) / 126; // 16 bars at 126 bpm

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let musicGain: GainNode | null = null;
let musicBuf: AudioBuffer | null = null;
let music: AudioBufferSourceNode | null = null;
let on = false;

const ready = () => on && ctx !== null && ctx.state === 'running';

async function startMusic() {
  if (!ctx || !musicGain || music) return;
  try {
    musicBuf ??= await ctx.decodeAudioData(await (await fetch(musicUrl)).arrayBuffer());
  } catch { return; }
  if (!on || music) return;
  music = ctx.createBufferSource();
  music.buffer = musicBuf;
  music.loop = true;
  music.loopStart = 0;
  music.loopEnd = Math.min(LOOP_S, musicBuf.duration);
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

export function setSound(next: boolean) {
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
    void ctx.resume().then(startMusic);
  } else {
    stopMusic();
    if (ctx) window.setTimeout(() => { if (!on) void ctx?.suspend(); }, 500);
  }
}
export const soundOn = () => on;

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

function noise(seconds: number) {
  const len = Math.floor(ctx!.sampleRate * seconds);
  const buf = ctx!.createBuffer(1, len, ctx!.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx!.createBufferSource();
  src.buffer = buf;
  return src;
}

/** Brown noise (deeper, for rumbles) */
function brown(seconds: number) {
  const len = Math.floor(ctx!.sampleRate * seconds);
  const buf = ctx!.createBuffer(1, len, ctx!.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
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
  const rumble = brown(D);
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

/** Roar: a low growling tone (rough, wobbling pitch) through a mouth-like filter, rising then falling */
export function roar() {
  if (!ready()) return;
  const c = ctx!, t = c.currentTime;
  const D = 2.4;
  duck(2.2);
  const out = c.createGain();
  out.gain.setValueAtTime(0, t);
  out.gain.linearRampToValueAtTime(0.85, t + 0.25);
  out.gain.setValueAtTime(0.85, t + 1.2);
  out.gain.exponentialRampToValueAtTime(0.001, t + D);
  out.connect(master!);

  // the voice: two detuned sawtooths, pitch up then down
  const pitch = (o: OscillatorNode, k: number) => {
    o.frequency.setValueAtTime(70 * k, t);
    o.frequency.linearRampToValueAtTime(118 * k, t + 0.45);
    o.frequency.linearRampToValueAtTime(96 * k, t + 1.3);
    o.frequency.linearRampToValueAtTime(58 * k, t + D);
  };
  const v1 = c.createOscillator(), v2 = c.createOscillator();
  v1.type = 'sawtooth'; v2.type = 'sawtooth';
  pitch(v1, 1); pitch(v2, 1.013);
  // roughness: a fast irregular wobble of the pitch (the growl)
  const wob = c.createOscillator();
  wob.type = 'square'; wob.frequency.value = 27;
  const wobGain = c.createGain();
  wobGain.gain.value = 9;
  wob.connect(wobGain);
  wobGain.connect(v1.frequency); wobGain.connect(v2.frequency);
  // the mouth: a resonant band that opens and closes
  const mouth = c.createBiquadFilter();
  mouth.type = 'bandpass'; mouth.Q.value = 1.4;
  mouth.frequency.setValueAtTime(350, t);
  mouth.frequency.linearRampToValueAtTime(900, t + 0.5);
  mouth.frequency.linearRampToValueAtTime(500, t + D);
  const low = c.createBiquadFilter();
  low.type = 'lowpass'; low.frequency.value = 2400;
  const vg = c.createGain();
  vg.gain.value = 0.55;
  v1.connect(mouth); v2.connect(mouth);
  mouth.connect(low).connect(vg).connect(out);
  // breath: noise through the same mouth
  const breath = noise(D);
  const bg = c.createGain();
  bg.gain.value = 0.35;
  breath.connect(bg).connect(mouth);
  // chest: a sub-octave sine
  const chest = c.createOscillator();
  pitch(chest, 0.5);
  const chg = c.createGain();
  chg.gain.value = 0.5;
  chest.connect(chg).connect(out);

  for (const n of [v1, v2, wob, breath, chest]) { n.start(t); n.stop(t + D); }
}

// ------------------------------------------------------------------ the bar
const ICON_ON = '<svg viewBox="0 0 32 29" aria-hidden="true"><path d="M2.5 10.5H8.5L16 3.5V25.5L8.5 18.5H2.5V10.5Z" /><path d="M21 9.5C22.6 11 23.5 12.7 23.5 14.5C23.5 16.3 22.6 18 21 19.5M25 5.5C27.9 7.9 29.5 11.1 29.5 14.5C29.5 17.9 27.9 21.1 25 23.5" /></svg>';
const ICON_OFF = '<svg viewBox="0 0 32 29" aria-hidden="true"><path d="M2.5 10.5H8.5L16 3.5V25.5L8.5 18.5H2.5V10.5Z" /><path d="M21.5 10L29.5 19M29.5 10L21.5 19" /></svg>';

/** The black bar along the bottom of the story, with the Audio on/off button (off at first) */
export function mountAudioBar() {
  const bar = document.createElement('div');
  bar.className = 'audio-bar';
  bar.innerHTML = '<button type="button" class="audio-bar__btn" aria-pressed="false"></button>';
  const btn = bar.querySelector('button')!;
  const draw = () => {
    btn.innerHTML = `${on ? ICON_ON : ICON_OFF}<span>Audio ${on ? 'on' : 'off'}</span>`;
    btn.setAttribute('aria-pressed', String(on));
    btn.setAttribute('aria-label', on ? 'Turn the audio off' : 'Turn the audio on');
  };
  btn.addEventListener('click', () => { setSound(!on); draw(); });
  draw();
  document.body.append(bar);
}
