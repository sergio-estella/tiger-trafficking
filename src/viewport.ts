/**
 * The screen the story is laid out in. With the audio bar (audio.html, or ?audio) the
 * black bar takes the bottom 20 px: every stage stops above it (styles.css) and every
 * chart is laid out in stageH(), so nothing is ever drawn under the bar. Scroll distances
 * (stops, triggers) keep using the whole window.
 */
if (new URLSearchParams(location.search).has('audio')) document.documentElement.dataset.audio = '';
export const AUDIO_BAR = document.documentElement.hasAttribute('data-audio') ? 20 : 0;
/** Height of the visible stage: the window minus the audio bar, if there is one */
export const stageH = () => window.innerHeight - AUDIO_BAR;
