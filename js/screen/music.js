// Background music: an upbeat disco loop, played live by the browser from the
// notes below. No audio files, no licences.

const TEMPO = 120;
const STEP = 60 / TEMPO / 4;  // a sixteenth note; a bar has 16
// One chord per bar, in C major: [bass, chord notes], as MIDI numbers.
const CHORDS = [
  [36, [60, 64, 67, 71]], // C
  [33, [60, 64, 67, 69]], // A minor
  [29, [60, 65, 69, 72]], // F
  [31, [59, 62, 65, 67]], // G
];
// Tunes: four bars each, one entry per sixteenth, 0 is a rest.
const HOOK = [
  76, 0, 0, 76, 0, 79, 0, 0, 81, 0, 79, 0, 76, 0, 74, 0,
  72, 0, 0, 74, 0, 76, 0, 0, 0, 0, 79, 0, 76, 0, 0, 0,
  81, 0, 0, 81, 0, 79, 0, 0, 77, 0, 81, 0, 84, 0, 0, 0,
  83, 0, 0, 81, 0, 79, 0, 0, 74, 0, 0, 0, 79, 0, 83, 0,
];
const ANSWER = [
  84, 0, 79, 0, 76, 0, 79, 0, 84, 0, 0, 0, 0, 0, 0, 0,
  84, 0, 81, 0, 76, 0, 81, 0, 84, 0, 0, 0, 0, 0, 0, 0,
  84, 0, 81, 0, 77, 0, 81, 0, 84, 0, 86, 0, 84, 0, 81, 0,
  83, 0, 0, 83, 0, 0, 83, 0, 86, 0, 83, 0, 79, 0, 0, 0,
];
// The song, four bars at a time.
const SONG = [
  { drums: true },
  { drums: true, tune: HOOK },
  { drums: true, tune: HOOK },
  { drums: true, tune: ANSWER },
  { drums: false },                 // breakdown: no kick, so it lands when it returns
  { drums: true, tune: HOOK, high: true },
  { drums: true, tune: HOOK, high: true },
  { drums: true, tune: ANSWER },
];
const BASS = { 0: 0, 2: 12, 4: 0, 6: 12, 7: 12, 8: 0, 10: 12, 12: 0, 14: 12, 15: 7 }; // step: interval
const STABS = [3, 6, 11, 14];
const hz = (note) => 440 * 2 ** ((note - 69) / 12);

// Plays into any audio context, so it can also be rendered offline for testing.
export function createBand(audio, output) {
  const filter = (type, frequency, to) => {
    const f = audio.createBiquadFilter();
    f.type = type;
    f.frequency.value = frequency;
    f.connect(to);
    return f;
  };
  const glue = audio.createDynamicsCompressor(); // keeps drums and tune together
  glue.threshold.value = -16;
  glue.ratio.value = 4;
  glue.connect(output);
  const bassTone = filter('lowpass', 700, glue);
  const stabTone = filter('lowpass', 2600, glue);
  const leadTone = filter('lowpass', 3200, glue);
  const clapTone = filter('bandpass', 1700, glue);
  const hatTone = filter('highpass', 7500, glue);
  const echo = audio.createDelay(1);
  echo.delayTime.value = STEP * 3;
  const fade = audio.createGain();
  fade.gain.value = 0.25;
  leadTone.connect(echo).connect(fade).connect(glue);

  const noise = audio.createBuffer(1, audio.sampleRate / 2, audio.sampleRate);
  noise.getChannelData(0).forEach((_, i, data) => { data[i] = Math.random() * 2 - 1; });

  // Every sound is a source with a sharp start that dies away.
  function hit(source, at, length, gain, to) {
    const vol = audio.createGain();
    vol.gain.setValueAtTime(0.0001, at);
    vol.gain.exponentialRampToValueAtTime(gain, at + 0.005);
    vol.gain.exponentialRampToValueAtTime(0.0001, at + length);
    source.connect(vol).connect(to);
    source.start(at);
    source.stop(at + length + 0.02);
  }
  function note(pitch, at, length, type, gain, to) {
    const osc = audio.createOscillator();
    osc.type = type;
    osc.frequency.value = hz(pitch);
    hit(osc, at, length, gain, to);
  }
  function kick(at) {
    const osc = audio.createOscillator();
    osc.frequency.setValueAtTime(150, at);
    osc.frequency.exponentialRampToValueAtTime(48, at + 0.09);
    hit(osc, at, 0.24, 0.55, glue);
  }
  function hiss(at, length, gain, to) {
    const source = audio.createBufferSource();
    source.buffer = noise;
    hit(source, at, length, gain, to);
  }

  // `lead` false leaves the tune out, for when people need to hear each other.
  return function step(n, at, lead = true) {
    const beat = n % 16;
    const bar = Math.floor(n / 16);
    const [root, chord] = CHORDS[bar % 4];
    const part = SONG[Math.floor(bar / 4) % SONG.length];
    const fill = bar % 4 === 3 && beat >= 12; // a little clap roll into the next part

    if (part.drums && beat % 4 === 0) kick(at);
    if (beat === 4 || beat === 12 || (fill && beat % 2 === 0)) hiss(at, 0.16, 0.5, clapTone);
    if (beat % 4 === 2) hiss(at, 0.13, 0.2, hatTone);
    else if (part.drums) hiss(at, 0.035, beat % 2 ? 0.05 : 0.09, hatTone);
    if (beat in BASS) note(root + 12 + BASS[beat], at, STEP * 1.7, 'sawtooth', 0.3, bassTone);
    if (STABS.includes(beat)) chord.forEach((p) => note(p, at, STEP * 1.5, 'sawtooth', 0.09, stabTone));
    const tune = lead && part.tune?.[(bar % 4) * 16 + beat];
    if (tune) {
      note(tune, at, STEP * 2.6, 'square', 0.2, leadTone);
      if (part.high) note(tune + 12, at, STEP * 2, 'triangle', 0.14, leadTone);
    }
  };
}

const LEVEL = { menu: 0.6, game: 0.2 }; // people have to hear each other in a game
let on = localStorage.getItem('gamenight.music') !== '0';
let mood = 'menu';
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
      while (nextAt < audio.currentTime + 1.6) { band(count++, nextAt, mood === 'menu'); nextAt += STEP; }
    }, 200);
    glide(LEVEL[mood]);
  } catch { /* music is optional */ }
}

export function setMusicMood(next) {
  mood = next;
  if (on) glide(LEVEL[mood]);
}

export function toggleMusic() {
  on = !on;
  localStorage.setItem('gamenight.music', on ? '1' : '0');
  if (on) startMusic();
  else { clearInterval(timer); timer = null; glide(0); }
  return on;
}
export const isMusicOn = () => on;
