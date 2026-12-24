// Music and sound effects, all generated with Web Audio (no audio files).
const sound = (() => {
  const VOLUME = 0.5;
  let audio, master, musicBus, noise;
  let muted = localStorage.getItem("spaceMuted") === "1";
  let timer, step, nextTime, bpm;
  let bossFight = false;

  // the music: four bars of 16 steps. Numbers are MIDI notes, 0 is a rest.
  const BASS = [45, 41, 48, 43];
  const CHORDS = [
    [57, 60, 64],
    [57, 60, 65],
    [55, 60, 64],
    [55, 59, 62],
  ];
  const MELODY = [
    [69, 0, 0, 72, 0, 0, 76, 0, 74, 0, 72, 0, 71, 0, 0, 0],
    [72, 0, 0, 69, 0, 0, 65, 0, 69, 0, 72, 0, 77, 0, 76, 0],
    [76, 0, 0, 79, 0, 0, 76, 0, 72, 0, 74, 0, 76, 0, 0, 0],
    [74, 0, 71, 0, 67, 0, 71, 0, 74, 0, 0, 76, 74, 0, 71, 0],
  ];
  // boss fights swap in a low, pounding tune
  const BOSS_BASS = [40, 40, 43, 41];
  const BOSS_CHORDS = [
    [52, 55, 58],
    [52, 55, 58],
    [55, 58, 62],
    [53, 57, 60],
  ];
  const BOSS_MELODY = [
    [64, 0, 65, 0, 64, 0, 0, 0, 70, 0, 0, 0, 67, 0, 0, 0],
    [64, 0, 65, 0, 64, 0, 0, 0, 71, 0, 70, 0, 67, 0, 65, 0],
    [67, 0, 70, 0, 67, 0, 0, 0, 74, 0, 0, 0, 70, 0, 0, 0],
    [65, 0, 69, 0, 72, 0, 0, 0, 71, 0, 0, 0, 65, 0, 0, 0],
  ];
  const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

  function setup() {
    audio = new (window.AudioContext || window.webkitAudioContext)();
    const limiter = audio.createDynamicsCompressor();
    limiter.connect(audio.destination);
    master = audio.createGain();
    master.gain.value = muted ? 0 : VOLUME;
    master.connect(limiter);
    musicBus = audio.createGain();
    musicBus.gain.value = 0.45;
    musicBus.connect(master);
    noise = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }

  function envelope(at, length, volume, out) {
    const gain = audio.createGain();
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(volume, at + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    gain.connect(out);
    return gain;
  }

  function tone(type, from, to, at, length, volume, out = master) {
    const osc = audio.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(from, at);
    osc.frequency.exponentialRampToValueAtTime(to, at + length);
    osc.connect(envelope(at, length, volume, out));
    osc.start(at);
    osc.stop(at + length + 0.02);
  }

  function hiss(filterType, frequency, at, length, volume, out = master) {
    const source = audio.createBufferSource();
    source.buffer = noise;
    const filter = audio.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = frequency;
    source.connect(filter);
    filter.connect(envelope(at, length, volume, out));
    source.start(at, Math.random() * 0.4, length + 0.02);
  }

  const EFFECTS = {
    cyclops: (t) => tone("square", 760, 180, t, 0.16, 0.12),
    bat: (t) => tone("sawtooth", 1500, 700, t, 0.12, 0.09),
    ghost: (t) => {
      tone("sine", 320, 640, t, 0.25, 0.2);
      tone("sine", 640, 300, t + 0.2, 0.3, 0.16);
    },
    dragon: (t) => {
      hiss("lowpass", 900, t, 0.45, 0.4);
      tone("sawtooth", 150, 55, t, 0.4, 0.2);
    },
    charge: (t) => tone("sawtooth", 90, 900, t, 1.15, 0.16),
    beam: (t) => {
      tone("sawtooth", 190, 150, t, 1.1, 0.35);
      tone("square", 97, 80, t, 1.1, 0.25);
      hiss("bandpass", 2600, t, 0.9, 0.25);
    },
    laser: (t) => tone("square", 1300, 320, t, 0.1, 0.08),
    empty: (t) => tone("square", 130, 110, t, 0.05, 0.1),
    crack: (t) => hiss("bandpass", 1100, t, 0.18, 0.5),
    boom: (t) => {
      hiss("lowpass", 700, t, 0.6, 0.8);
      tone("sine", 160, 35, t, 0.5, 0.6);
    },
    pickup: (t) => {
      tone("triangle", hz(72), hz(72), t, 0.08, 0.3);
      tone("triangle", hz(79), hz(84), t + 0.07, 0.16, 0.3);
    },
    clang: (t) => {
      tone("triangle", 1900, 1500, t, 0.25, 0.22);
      tone("square", 2750, 2500, t, 0.12, 0.07);
    },
    token: (t) => {
      tone("square", hz(83), hz(83), t, 0.07, 0.1);
      tone("square", hz(88), hz(88), t + 0.06, 0.2, 0.1);
    },
    buy: (t) => {
      [72, 76, 79, 84].forEach((n, i) => tone("triangle", hz(n), hz(n), t + i * 0.06, 0.2, 0.35));
    },
    hit: (t) => {
      hiss("lowpass", 1400, t, 0.5, 0.8);
      tone("square", 220, 40, t, 0.45, 0.3);
    },
    outlasted: (t) => {
      tone("triangle", hz(76), hz(76), t, 0.1, 0.3);
      tone("triangle", hz(83), hz(83), t + 0.08, 0.22, 0.3);
    },
    levelUp: (t) => {
      [69, 73, 76, 81].forEach((n, i) => tone("square", hz(n), hz(n), t + i * 0.09, 0.2, 0.16));
    },
    gameOver: (t) => {
      [69, 65, 62, 57].forEach((n, i) => {
        tone("triangle", hz(n), hz(n) * 0.97, t + 0.25 + i * 0.2, 0.32, 0.35);
      });
    },
  };

  function playStep(i, t) {
    const bar = Math.floor(i / 16) % 4;
    const beat = i % 16;
    const length = 60 / bpm / 4;
    if (bossFight ? beat % 2 === 0 : beat % 4 === 0 || beat % 8 === 3) {
      const n = hz((bossFight ? BOSS_BASS : BASS)[bar]);
      tone("triangle", n, n, t, length * 2.2, 0.6, musicBus);
    }
    const chordNote = hz((bossFight ? BOSS_CHORDS : CHORDS)[bar][i % 3]);
    if (beat % 2 === 0) tone("square", chordNote, chordNote, t, length * 1.2, 0.07, musicBus);
    // the tune sits out every third time around so it doesn't wear thin
    const note = (bossFight ? BOSS_MELODY : MELODY)[bar][beat];
    if (note && Math.floor(i / 64) % 3 !== 2) {
      tone("square", hz(note), hz(note), t, length * 2.4, 0.14, musicBus);
    }
    if (beat % 8 === 0) tone("sine", 140, 45, t, 0.14, 0.8, musicBus);
    if (beat % 8 === 4) hiss("bandpass", 1800, t, 0.11, 0.35, musicBus);
    if (beat % 2 === 0) hiss("highpass", 8000, t, 0.03, 0.12, musicBus);
  }

  // queue notes slightly ahead of time so the beat stays steady
  function schedule() {
    if (audio.state !== "running") return;
    if (nextTime < audio.currentTime) nextTime = audio.currentTime + 0.05;
    while (nextTime < audio.currentTime + 0.15) {
      playStep(step, nextTime);
      nextTime += 60 / bpm / 4;
      step += 1;
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (!audio) return;
    if (document.hidden) audio.suspend();
    else audio.resume();
  });

  return {
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      localStorage.setItem("spaceMuted", muted ? "1" : "0");
      if (audio) master.gain.value = muted ? 0 : VOLUME;
    },
    // must first be called from a click: browsers block sound before that
    startMusic() {
      if (!audio) setup();
      audio.resume();
      bpm = 118;
      step = 0;
      nextTime = 0;
      clearInterval(timer);
      timer = setInterval(schedule, 40);
    },
    stopMusic() {
      clearInterval(timer);
    },
    // the music speeds up with the levels, and changes for a boss
    setLevel(level, isBoss) {
      bossFight = isBoss;
      bpm = Math.min(160, 112 + level * 6);
    },
    play(name) {
      if (audio && audio.state === "running" && !muted) EFFECTS[name](audio.currentTime);
    },
  };
})();
