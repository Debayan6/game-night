// Short synthesised sounds, so there are no audio files to load or license.
let audio;
let muted = localStorage.getItem('gamenight.muted') === '1';

function tone(freq, start, length, type = 'sine', gain = 0.2, slideTo = freq) {
  const t = audio.currentTime + start;
  const osc = audio.createOscillator();
  const vol = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  osc.frequency.exponentialRampToValueAtTime(slideTo, t + length);
  vol.gain.setValueAtTime(gain, t);
  vol.gain.exponentialRampToValueAtTime(0.001, t + length);
  osc.connect(vol).connect(audio.destination);
  osc.start(t);
  osc.stop(t + length);
}

const sounds = {
  join: () => { tone(520, 0, 0.12); tone(780, 0.08, 0.18); },
  good: () => { tone(660, 0, 0.1, 'triangle'); tone(990, 0.08, 0.22, 'triangle'); },
  skip: () => tone(420, 0, 0.16, 'triangle', 0.15, 260),
  foul: () => { tone(150, 0, 0.7, 'sawtooth', 0.35, 90); tone(157, 0, 0.7, 'square', 0.2, 95); },
  tick: () => tone(1100, 0, 0.05, 'square', 0.06),
  start: () => { tone(330, 0, 0.12); tone(440, 0.12, 0.12); tone(660, 0.24, 0.3); },
  end: () => { tone(500, 0, 0.25, 'triangle', 0.3); tone(330, 0.22, 0.5, 'triangle', 0.3); },
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.35, 'triangle', 0.25)),
};

export function play(name) {
  if (muted) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume();
    sounds[name]();
  } catch { /* sound is optional */ }
}

export function toggleMute() {
  muted = !muted;
  localStorage.setItem('gamenight.muted', muted ? '1' : '0');
  return muted;
}
export const isMuted = () => muted;
