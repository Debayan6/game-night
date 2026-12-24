// Background music, composed as it plays: a slow four-chord loop with a random
// melody on top, so it never repeats exactly. No audio files, no licences.

const STEP = 60 / 84 / 2;   // an eighth note at 84 beats a minute
const BAR = 16;             // steps per chord
// Dm9, B flat major 7, F major 7, C6: [bass, chord notes], as MIDI numbers.
const CHORDS = [
  [38, [57, 60, 64, 65]],
  [34, [58, 62, 65, 69]],
  [41, [57, 60, 64, 67]],
  [36, [55, 60, 64, 69]],
];
const MELODY = [74, 77, 79, 81, 84, 86]; // D minor pentatonic: fits every chord
const hz = (note) => 440 * 2 ** ((note - 69) / 12);

// Plays into any audio context, so it can also be rendered offline for testing.
export function createBand(audio, output) {
  const soft = audio.createBiquadFilter();
  soft.type = 'lowpass';
  soft.frequency.value = 1500;
  soft.connect(output);
  const echo = audio.createDelay(2);
  echo.delayTime.value = STEP * 3;
  const fade = audio.createGain();
  fade.gain.value = 0.38;
  echo.connect(fade).connect(echo);
  fade.connect(output);

  function note(pitch, at, length, { type = 'triangle', gain, attack = 0.01, to = [soft] }) {
    const osc = audio.createOscillator();
    const vol = audio.createGain();
    osc.type = type;
    osc.frequency.value = hz(pitch);
    vol.gain.setValueAtTime(0, at);
    vol.gain.linearRampToValueAtTime(gain, at + attack);
    vol.gain.setValueAtTime(gain, at + Math.max(attack, length * 0.4));
    vol.gain.linearRampToValueAtTime(0, at + length);
    osc.connect(vol);
    to.forEach((node) => vol.connect(node));
    osc.start(at);
    osc.stop(at + length + 0.05);
  }

  let last = 2;
  return function step(n, at) {
    const [bass, chord] = CHORDS[Math.floor(n / BAR) % CHORDS.length];
    const beat = n % BAR;
    if (beat === 0) chord.forEach((p) => note(p, at, STEP * BAR * 1.15, { type: 'sine', gain: 0.055, attack: 1.2 }));
    if ([0, 6, 10].includes(beat)) note(bass, at, STEP * 3.5, { gain: 0.2, attack: 0.02 });
    if (beat % 2 === 0) note(chord[(beat / 2) % 4], at, STEP * 1.4, { gain: 0.05, to: [soft, echo] });
    if (beat % 2 === 0 && Math.random() < 0.38) {
      last = Math.min(5, Math.max(0, last + Math.round(Math.random() * 4 - 2)));
      note(MELODY[last], at, STEP * 2.5, { type: 'sine', gain: 0.075, to: [output, echo] });
    }
  };
}

const LEVEL = { menu: 0.55, game: 0.2 }; // people have to hear each other in a game
let on = localStorage.getItem('gamenight.music') !== '0';
let level = LEVEL.menu;
let audio, master, band, timer;
let count = 0;
let nextAt = 0;

const glide = (value) => master?.gain.setTargetAtTime(value, audio.currentTime, 0.5);

// Browsers only allow sound after a key press or click, so call this from one.
export function startMusic() {
  if (!on || timer) return;
  try {
    if (!audio) {
      audio = new AudioContext();
      master = audio.createGain();
      master.gain.value = 0;
      master.connect(audio.destination);
      band = createBand(audio, master);
    }
    audio.resume();
    nextAt = audio.currentTime + 0.15;
    // Schedule ahead, because timers in a background tab run once a second.
    timer = setInterval(() => {
      if (nextAt < audio.currentTime) nextAt = audio.currentTime + 0.1;
      while (nextAt < audio.currentTime + 1.6) { band(count++, nextAt); nextAt += STEP; }
    }, 200);
    glide(level);
  } catch { /* music is optional */ }
}

export function setMusicMood(mood) {
  level = LEVEL[mood];
  if (on) glide(level);
}

export function toggleMusic() {
  on = !on;
  localStorage.setItem('gamenight.music', on ? '1' : '0');
  if (on) startMusic();
  else { clearInterval(timer); timer = null; glide(0); }
  return on;
}
export const isMusicOn = () => on;
