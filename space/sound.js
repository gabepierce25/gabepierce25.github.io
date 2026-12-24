// Music and sound effects, all generated with Web Audio (no audio files).
const sound = (() => {
  const VOLUME = 0.5;
  let audio, master, musicBus, noise;
  let muted = localStorage.getItem("spaceMuted") === "1";
  let timer, step, nextTime, bpm;
  let bossFight = false;
  let guitar;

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
  // Boss fights are rock: distorted power chords, a lead guitar and hard drums.
  // In the riff, negative notes are short muted chugs and positive ones ring.
  const RIFF = [
    [-40, -40, 43, 0, -40, -40, 45, 0, -40, -40, 46, 45, 43, 0, -40, -40],
    [-40, -40, 43, 0, -40, -40, 45, 0, 48, 0, 47, 0, 45, 0, 43, 0],
    [-36, -36, 40, 0, -36, -36, 43, 0, -38, -38, 42, 0, -38, -38, 45, 0],
    [-40, -40, -40, -40, 43, 0, -40, -40, 50, 0, 48, 0, 47, 0, 43, 0],
  ];
  const LEAD = [
    [76, 0, 79, 0, 81, 0, 79, 76, 0, 0, 74, 0, 76, 0, 0, 0],
    [83, 0, 81, 0, 79, 0, 81, 0, 76, 0, 79, 0, 74, 0, 76, 0],
    [72, 0, 76, 0, 79, 0, 76, 0, 74, 0, 78, 0, 81, 0, 78, 0],
    [83, 81, 79, 76, 83, 81, 79, 76, 86, 0, 84, 0, 83, 0, 0, 0],
  ];
  const KICKS = [0, 3, 6, 8, 10, 14];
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
    // guitar amp: heavy distortion, then a speaker-like filter
    guitar = audio.createGain();
    guitar.gain.value = 5;
    const drive = audio.createWaveShaper();
    drive.curve = Float32Array.from({ length: 1025 }, (_, i) => Math.tanh((i / 512 - 1) * 4));
    drive.oversample = "2x";
    const cabinet = audio.createBiquadFilter();
    cabinet.type = "lowpass";
    cabinet.frequency.value = 3400;
    const rumble = audio.createBiquadFilter();
    rumble.type = "highpass";
    rumble.frequency.value = 75;
    const level = audio.createGain();
    level.gain.value = 0.34;
    guitar.connect(drive);
    drive.connect(cabinet);
    cabinet.connect(rumble);
    rumble.connect(level);
    level.connect(musicBus);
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
    ribbit: (t) => {
      for (const wait of [0, 0.16]) tone("sawtooth", 130, 260, t + wait, 0.13, 0.28);
    },
    lick: (t) => tone("triangle", 260, 1100, t, 0.22, 0.35),
    slurp: (t) => {
      tone("triangle", 1000, 180, t, 0.45, 0.35);
      hiss("bandpass", 1400, t, 0.4, 0.25);
    },
    gulp: (t) => {
      tone("sine", 420, 90, t, 0.22, 0.5);
      tone("sine", 200, 70, t + 0.2, 0.25, 0.45);
    },
    spit: (t) => {
      hiss("bandpass", 900, t, 0.3, 0.5);
      tone("sawtooth", 110, 320, t, 0.25, 0.25);
    },
    ink: (t) => {
      tone("sine", 500, 150, t, 0.16, 0.3);
      hiss("lowpass", 1200, t, 0.14, 0.25);
    },
    bubbles: (t) => {
      for (let i = 0; i < 6; i++) tone("sine", 260 + i * 70, 420 + i * 90, t + i * 0.13, 0.1, 0.22);
    },
    splash: (t) => {
      hiss("lowpass", 2200, t, 0.5, 0.6);
      tone("sawtooth", 80, 240, t, 0.3, 0.3);
    },
    gun: (t) => {
      hiss("bandpass", 1500, t, 0.05, 0.3);
      tone("square", 210, 70, t, 0.05, 0.1);
    },
    spinUp: (t) => tone("sawtooth", 60, 720, t, 1.1, 0.16),
    steam: (t) => {
      hiss("highpass", 3000, t, 1.1, 0.3);
      tone("sawtooth", 420, 50, t, 0.9, 0.18);
    },
    ice: (t) => {
      tone("triangle", 1900, 1300, t, 0.12, 0.2);
      tone("triangle", 2500, 1700, t + 0.06, 0.14, 0.14);
    },
    breath: (t) => {
      hiss("bandpass", 1900, t, 1.5, 0.5);
      hiss("lowpass", 500, t, 1.4, 0.4);
    },
    web: (t) => {
      tone("sine", 900, 260, t, 0.15, 0.25);
      hiss("highpass", 2600, t, 0.12, 0.16);
    },
    cannon: (t) => {
      hiss("lowpass", 600, t, 0.35, 0.7);
      tone("sine", 140, 45, t, 0.3, 0.5);
    },
    eyeCharge: (t) => tone("sine", 300, 1100, t, 0.8, 0.1),
    eyeBeam: (t) => {
      tone("sawtooth", 900, 300, t, 0.4, 0.14);
      hiss("bandpass", 2400, t, 0.35, 0.15);
    },
    alarm: (t) => {
      for (let i = 0; i < 3; i++) tone("sawtooth", 420, 840, t + i * 0.42, 0.38, 0.2);
    },
    roar: (t) => {
      tone("sawtooth", 130, 48, t, 1, 0.4);
      tone("square", 95, 38, t, 1.1, 0.25);
      hiss("lowpass", 1000, t, 1, 0.6);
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
    shield: (t) => {
      tone("sine", 300, 900, t, 0.3, 0.35);
      tone("triangle", hz(79), hz(79), t + 0.15, 0.3, 0.25);
    },
    shieldPop: (t) => {
      tone("sine", 900, 160, t, 0.25, 0.4);
      hiss("highpass", 3000, t, 0.2, 0.35);
    },
    gold: (t) => {
      [72, 76, 79, 84, 88, 91].forEach((n, i) => tone("square", hz(n), hz(n), t + i * 0.06, 0.28, 0.13));
    },
    heart: (t) => {
      [67, 72, 76].forEach((n, i) => tone("triangle", hz(n), hz(n), t + i * 0.08, 0.24, 0.35));
    },
    warp: (t) => {
      tone("sawtooth", 55, 420, t, 2.3, 0.22);
      tone("sine", 900, 70, t, 2.3, 0.3);
      hiss("bandpass", 700, t, 1.9, 0.45);
      [72, 79, 84, 91].forEach((n, i) => tone("triangle", hz(n), hz(n), t + 2.35 + i * 0.07, 0.5, 0.25));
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

  function playRock(i, t) {
    const bar = Math.floor(i / 16) % 4;
    const beat = i % 16;
    const length = 60 / bpm / 4;

    const note = RIFF[bar][beat];
    if (note) {
      const root = hz(Math.abs(note));
      const ring = note > 0 ? length * 2.1 : length * 0.75;
      const volume = note > 0 ? 0.16 : 0.12;
      for (const ratio of [1, 1.5, 2]) tone("sawtooth", root * ratio, root * ratio, t, ring, volume, guitar);
      tone("triangle", root, root, t, ring, 0.55, musicBus);
    }
    // the lead guitar joins every second time around
    const lead = LEAD[bar][beat];
    if (lead && Math.floor(i / 64) % 2 === 1) {
      tone("sawtooth", hz(lead) * 0.97, hz(lead), t, length * 2.2, 0.16, musicBus);
      tone("square", hz(lead) * 1.004, hz(lead) * 1.004, t, length * 2.2, 0.07, musicBus);
    }

    // drums, with a double-kick run in the last bar
    if (KICKS.includes(beat) || bar === 3) tone("sine", 170, 42, t, 0.13, 0.95, musicBus);
    if (beat % 8 === 4) {
      hiss("bandpass", 1900, t, 0.17, 0.9, musicBus);
      tone("triangle", 230, 140, t, 0.1, 0.5, musicBus);
    }
    if (beat % 2 === 0) hiss("highpass", 7500, t, 0.04, 0.22, musicBus);
    if (i % 32 === 0) hiss("highpass", 4200, t, 0.9, 0.5, musicBus);
  }

  function playStep(i, t) {
    if (bossFight) {
      playRock(i, t);
      return;
    }
    const bar = Math.floor(i / 16) % 4;
    const beat = i % 16;
    const length = 60 / bpm / 4;
    if (beat % 4 === 0 || beat % 8 === 3) {
      const n = hz(BASS[bar]);
      tone("triangle", n, n, t, length * 2.2, 0.6, musicBus);
    }
    const chordNote = hz(CHORDS[bar][i % 3]);
    if (beat % 2 === 0) tone("square", chordNote, chordNote, t, length * 1.2, 0.07, musicBus);
    // the tune sits out every third time around so it doesn't wear thin
    const note = MELODY[bar][beat];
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
      // start each tune from its first bar
      if (isBoss !== bossFight) step = 0;
      bossFight = isBoss;
      bpm = isBoss ? 160 : Math.min(160, 112 + level * 6);
    },
    // the rock gets faster as the boss gets angrier
    setFury(phase) {
      bpm = 150 + phase * 10;
    },
    play(name) {
      if (audio && audio.state === "running" && !muted) EFFECTS[name](audio.currentTime);
    },
  };
})();
