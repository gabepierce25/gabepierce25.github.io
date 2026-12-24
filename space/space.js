const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const boardArea = document.getElementById("board-area");
const boardWrap = document.getElementById("board-wrap");

// The board is always 720 units tall. Its width follows the shape of the
// window (see layout): wide on laptops, tall and narrow on phones.
const H = 720;
const MIN_ASPECT = 0.56;
const MAX_ASPECT = 2;
let W = 720;

const SHIP_R = 22; // hit radius, a little smaller than the drawn ship
const SHIP_SPEED = 420; // px per second with the keyboard
const SHIP_TOP = H * 0.4; // the ship stays below the monsters
const START_LIVES = 3;
const SAFE_SECONDS = 2; // can't be hit again right after a hit
const LEVEL_SECONDS = 20;
const HARDEST_LEVEL = 6; // speeds and spawn rates reach full difficulty here
// Hand tuning for single levels, on top of the steady climb. Below 1 is easier,
// above 1 is harder; levels not listed are 1.
const LEVEL_TUNING = { 1: 0.75, 2: 0.75, 3: 0.8, 4: 1.12, 5: 1.12 };
const CHECKPOINT_EVERY = 2; // levels, plus the start of every galaxy
const COLLECT_SECONDS = 1.2; // after a boss, everything it dropped flies to the ship
const PULL_SECONDS = 2.4; // then the black hole pulls the ship in
const STAR_COLORS = ["#ffffff", "#ffc8dd", "#a2d2ff", "#fff3b0", "#caffbf", "#e0aaff"]; // one per galaxy
const HEART_SECONDS = 9; // between hearts floating in while you're hurt
const BOSS_HEART_SECONDS = 15; // slower in boss fights
const MONSTER_HEART_CHANCE = 0.25; // that a killed monster drops one
const SHIELD_SECONDS = 7; // between shields floating in, boss fights only
const GOLD_HEART_CHANCE = 1 / 30;
const GOLD_HEART_LIVES = 5; // on top of the usual most
const GOLD_CRATE_CHANCE = 1 / 10;
const GOLD_CRATE_AMMO = 20; // plus the same upgrades a normal crate gets
const MAX_FORM = 5; // monsters evolve once per level, up to this form
const EYE_LASER_LEVEL = 7; // from here monsters fire lasers from their eyes
const EYE_WARN_SECONDS = 0.9; // a thin line first, which locks on for the last part
const EYE_LOCK_SECONDS = 0.4;
const EYE_BEAM_SECONDS = 0.45;
const ELITE_COLORS = ["#5f0f9e", "#0b7a75", "#b5400b", "#8d0b41", "#2b2d42"]; // every three levels from there
const BANNER_SECONDS = 2.2;
const BACKDROP_SECONDS = 1.5; // fade from one level's background to the next
const BOSS_EVERY = 3; // a boss guards every third level
const BOSS_NAMES = { cyclops: "Laser Cyclops", flower: "Space Sunflower", frog: "Space Frog", kraken: "Space Kraken", rex: "Mecha Rex", icedragon: "Ice Dragon", spider: "Space Spider", ghostship: "Ghost Pirate Ship", urchin: "Space Sea Urchin" };
const BOSS_ORDER = ["cyclops", "flower", "frog", "kraken", "rex", "icedragon", "spider", "ghostship", "urchin"]; // one per galaxy, then around again
const BOSS_TOUGHNESS = { cyclops: 1, flower: 1.4, frog: 1.3, kraken: 1.3, rex: 1.2, icedragon: 1.15, spider: 1.1, ghostship: 1.1, urchin: 1.1 }; // multiplies its health
const BOSS_BODY = { flower: "#ffc300", frog: "#38b000", kraken: "#0096a7", rex: "#52b788", icedragon: "#90e0ef", spider: "#7b2cbf", ghostship: "#80ffdb", urchin: "#9d6bff" }; // the cyclops changes color
const TONGUE_WIDTH = 30;
const TONGUE_AIM_SECONDS = 1; // the warning before the tongue comes out
const TONGUE_LOCK_SECONDS = 0.4; // stops following the ship this long before
const TONGUE_OUT_SECONDS = 0.24;
const TONGUE_BACK_SECONDS = 0.4;
const CHEW_SECONDS = 0.9;
const ARM_WIDTH = 46; // the kraken's tentacles
const ARM_WARN_SECONDS = 1; // bubbles show where they'll come up
const ARM_UP_SECONDS = 0.95;
const INK_SECONDS = 3.5;
const SPIN_UP_SECONDS = 1.1; // the mecha rex's guns glow before the bullet storm
const STORM_SECONDS = 3.4;
const OVERHEAT_SECONDS = 2.4; // can't shoot, and takes double damage
const GATHER_SECONDS = 1.1; // the flower's petals glow before it sprays
const BLOOM_SECONDS = 2.4;
const BOSS_COLORS = ["#7209b7", "#0077b6", "#bc3908", "#343a40"]; // then around again
const BOSS_HEALTH = 40; // for the first one
const CHARGE_SECONDS = 1.2; // warning before the eye lasers fire
const BEAM_SECONDS = 1.1;
const BEAM_WIDTH = 26;

// for testing: /space/?level=3 starts at that level (and doesn't save a best score)
const testLevel = Number(new URLSearchParams(location.search).get("level")) || 0;
const START_LEVEL = testLevel ? Math.min(50, Math.max(1, Math.floor(testLevel))) : 1;
const SHOT_R = 7;
const IRON_LEVEL = 4; // iron meteors come from this level, or sooner if the ship has spikes
const IRON_ARMOR = 8; // laser hits to break one; spikes do nothing
const TOKEN_CHANCE = 0.3; // that a shot asteroid drops a token (monsters always do)
const BOSS_TOKENS = 20;
const START_AMMO = 20;
const MAX_AMMO = 30;
const CRATE_AMMO = 15;
const LOW_AMMO = 12; // crates float in once you're down to this many
const FIRE_SECONDS = 0.2; // between shots while the fire button is held

const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");
const livesEl = document.getElementById("lives");
const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlay-title");
const overlayMsg = document.getElementById("overlay-msg");
const muteBtn = document.getElementById("mute-btn");
const fireBtn = document.getElementById("fire-btn");
const shop = document.getElementById("shop");
const upgradesPanel = document.getElementById("upgrades");
const shopRows = document.getElementById("shop-rows");
const shipSection = document.getElementById("ship-section");
const skinCards = document.getElementById("skin-cards");
const inventory = document.getElementById("inventory");
const devPanel = document.getElementById("dev-panel");
const devStop = document.getElementById("dev-stop");
const giftScreen = document.getElementById("gift-screen");
const nameInput = document.getElementById("name-input");
const startShip = document.getElementById("start-ship");
const restartBtn = document.getElementById("restart-btn");
const startOverlay = document.getElementById("start-overlay");
const startBtn = document.getElementById("start-btn");

const TITLE_FONT = "Orbitron, 'Arial Black', sans-serif";
const TEXT_FONT = "Oxanium, 'Trebuchet MS', sans-serif";
// canvas text doesn't wait for web fonts, so fetch them up front
document.fonts.load(`20px ${TITLE_FONT}`);
document.fonts.load(`20px ${TEXT_FONT}`);

const KEYS = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  w: "up",
  s: "down",
  a: "left",
  d: "right",
  " ": "fire",
};

const rand = (min, max) => min + Math.random() * (max - min);
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const lerp = (a, b, t) => a + (b - a) * t;
const touching = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) < a.r + b.r;

const stars = Array.from({ length: 110 }, () => ({
  x: Math.random(), // across the board, 0 to 1
  y: rand(0, H),
  size: rand(0.6, 2.4),
}));

// colors: one per form. reload: how slow it shoots compared to the others.
const MONSTERS = {
  cyclops: {
    level: 1,
    r: 28,
    speed: 100,
    reload: 1,
    colors: ["#2a9d8f", "#3a86ff", "#9d4edd", "#d6286b", "#c1121f"],
    shoot(m, form) {
      // aimed straight at the ship, with more shots side by side as it evolves
      fan(m, [1, 1, 2, 2, 3][form - 1], 0.16, "#ff4d6d");
    },
  },
  bat: {
    level: 1,
    r: 22,
    speed: 170,
    reload: 1.4,
    colors: ["#7b6d8d", "#6a4c93", "#4361ee", "#b5179e", "#d00000"],
    shoot(m, form) {
      // a wide fan
      fan(m, [2, 3, 3, 4, 5][form - 1], 0.34, "#80ed99");
    },
  },
  ghost: {
    level: 2,
    r: 26,
    speed: 70,
    reload: 1.7,
    colors: ["#e0fbfc", "#caf0f8", "#b8f2c8", "#e0aaff", "#ffb3c1"],
    shoot(m, form) {
      // one shot that curves after the ship for a while
      const angle = Math.atan2(ship.y - m.y, ship.x - m.x);
      addShot(m, angle, 0.8, "#4cc9f0", { homing: 1 + form * 0.25 });
    },
  },
  dragon: {
    level: 3,
    r: 32,
    speed: 60,
    reload: 2,
    colors: ["#588157", "#588157", "#4f9d3a", "#e07a1f", "#b00020"],
    shoot(m, form) {
      // a ring of fire in every direction
      const count = 5 + form;
      const start = rand(0, Math.PI * 2);
      for (let i = 0; i < count; i++) {
        addShot(m, start + (i / count) * Math.PI * 2, 0.7, "#ff7b00");
      }
    },
  },
};

// Bought with tokens, kept between games. `next` says what each step adds.
const UPGRADES = {
  ammo: {
    name: "Ammo crates",
    costs: [10, 25, 50],
    next: Array(3).fill("+5 ammo per crate, and carry 10 more"),
  },
  ship: {
    name: "Spaceship",
    costs: [10, 25, 50, 80, 120, 170, 230, 300, 400],
    next: [
      "Blue ship: spikes stab monsters and launch meteors, +1 heart",
      "Red ship: sharper spikes, +1 heart",
      "Giant green ship: sharper spikes, +1 heart",
      "Purple ship: launched meteors chase and pierce monsters, +1 heart",
      "Orange ship: longer, sharper spikes, +1 heart",
      "Silver ship: longer, sharper spikes, +1 heart",
      "Black ship: spikes block monster shots too, +1 heart",
      "Pink ship: longer, sharper spikes, +1 heart",
      "Golden mega ship: the ultimate spikes, +1 heart",
    ],
  },
  guns: {
    name: "Guns",
    costs: [10, 25, 50],
    next: ["Double lasers", "Triple lasers", "Power lasers: double damage"],
  },
};
// one look per spaceship upgrade. Only the drawing gets bigger: the part of the
// ship that can be hit stays the same size, so upgrading is never a downside.
const SHIPS = [
  { body: "#ffd60a", wings: "#e63946", size: 1 },
  { body: "#3a86ff", wings: "#ffd60a", size: 1.05 },
  { body: "#e63946", wings: "#f8f9fa", size: 1.1, stripe: "#f8f9fa" },
  { body: "#2dc653", wings: "#ffb703", size: 1.15, stripe: "#ffb703", engines: true },
  { body: "#9d4edd", wings: "#80ed99", size: 1.18, stripe: "#80ed99", engines: true },
  { body: "#fb8500", wings: "#3a86ff", size: 1.2, stripe: "#3a86ff", engines: true },
  { body: "#ced4da", wings: "#e63946", size: 1.22, stripe: "#e63946", engines: true },
  { body: "#343a40", wings: "#ff1744", size: 1.25, stripe: "#ff1744", engines: true },
  { body: "#ff4fa3", wings: "#f8f9fa", size: 1.28, stripe: "#f8f9fa", engines: true },
  { body: "#ffc300", wings: "#fff3b0", size: 1.33, stripe: "#d00000", engines: true },
];

// Spikes come with the first spaceship upgrade and improve with each one.
// "Upgrades" here count from 0, so ship level 5 in the shop is 4 upgrades.
const AIM_AT = 4; // from here spiked meteors fly straight at monsters, and through them
const WALL_BOUNCES = 5; // then a spiked meteor crumbles
const BLOCK_SHOTS_AT = 7; // from here they stop monster shots too
const STAB_SECONDS = 0.4; // between stabs at the same monster
// how far they stab, which is much further than they show until they're used
const SPIKE_REACH = [46, 51.6, 57.8, 67.6, 71.4, 75.2, 79.3, 83.4, 87.8, 94.3];
const spikeReach = (upgrades) => SPIKE_REACH[upgrades];
// after stopping something the spikes need a moment: 3.2 seconds, down to 0.5
const spikeRecharge = () => lerp(3.2, 0.5, (owned.ship - 1) / 8);

let tokens = Math.max(0, Math.floor(Number(localStorage.getItem("spaceTokens")) || 0));
const owned = { ammo: 0, ship: 0, guns: 0 };
try {
  const saved = JSON.parse(localStorage.getItem("spaceUpgrades")) || {};
  for (const id in owned) owned[id] = clamp(Math.floor(Number(saved[id]) || 0), 0, UPGRADES[id].costs.length);
} catch {
  // unreadable save: start without upgrades
}

// skins only change how the ship looks
const skins = { owned: ["classic"], wearing: "classic" };
try {
  const saved = JSON.parse(localStorage.getItem("spaceSkins")) || {};
  for (const id of saved.owned || []) if (SKINS[id] && !skins.owned.includes(id)) skins.owned.push(id);
  if (skins.owned.includes(saved.wearing)) skins.wearing = saved.wearing;
} catch {
  // unreadable save: just the classic look
}

// until one is picked, upgraded ships get the cool pilot
let pilot = localStorage.getItem("spacePilot");
let boughtPilots = [];
try {
  boughtPilots = (JSON.parse(localStorage.getItem("spacePilots")) || []).filter((id) => Object.hasOwn(PILOTS, id));
} catch {
  // unreadable save: just the free pilots
}
const hasPilot = (id) =>
  Object.hasOwn(PILOTS, id) && ((!PILOTS[id].cost && !PILOTS[id].boss) || boughtPilots.includes(id));

// boughtPilots also holds the ones won or given. Returns the pilot if it's new.
function winPilot(bossType) {
  const id = Object.keys(PILOTS).find((key) => PILOTS[key].boss === bossType);
  if (!id || hasPilot(id)) return null;
  boughtPilots.push(id);
  localStorage.setItem("spacePilots", JSON.stringify(boughtPilots));
  return PILOTS[id];
}
if (!hasPilot(pilot || "")) pilot = null;
function pilotFor(version) {
  return pilot || (version > 0 ? "cool" : "smiley");
}

const trails = { owned: ["none"], using: "none" };
try {
  const saved = JSON.parse(localStorage.getItem("spaceTrails")) || {};
  for (const id of saved.owned || []) {
    if (Object.hasOwn(TRAILS, id) && !trails.owned.includes(id)) trails.owned.push(id);
  }
  if (trails.owned.includes(saved.using)) trails.using = saved.using;
} catch {
  // unreadable save: no trail
}

const maxLives = () => START_LIVES + owned.ship;
// most of the speed comes from the first three ships
const shipSpeed = () => SHIP_SPEED * (1 + Math.min(3, owned.ship) * 0.1 + Math.max(0, owned.ship - 3) * 0.02) * (slowTimer > 0 ? 0.55 : 1);
// with spikes the ship may fly right up to the monsters to stab them
const shipTop = () => (owned.ship > 0 ? 70 : SHIP_TOP);
const maxAmmo = () => MAX_AMMO + owned.ammo * 10;

const held = new Set();
let ship, asteroids, monsters, shots, lasers, crates, hearts, heartTimer, shields, shieldTimer, shielded, coins, sparks, popUps, tokensFound, spikeTimer, slowTimer = 0;
let score, lives, elapsed, asteroidTimer, monsterTimer, lastFrame;
let trailPoints = [], trailBits = [];
let level, levelTime, bannerTime, bannerTitle, bannerText, bannerNote, firstLevel, newKinds, ammo, reload, crateTimer, boss;
let warp = null, flashTime = 0; // the black hole ride, and the flash at its end
let backdrop, oldBackdrop, backdropFade = 0, shakeTime = 0;
let best = Number(localStorage.getItem("spaceBest") || 0);
let running = false;

// Fit the board to the space under the header. The board only changes shape
// between games; resizing or zooming mid-game just scales it.
function layout() {
  const areaW = boardArea.clientWidth;
  const areaH = boardArea.clientHeight;
  if (!running) {
    W = Math.round(H * clamp(areaW / areaH, MIN_ASPECT, MAX_ASPECT));
    canvas.width = W;
    canvas.height = H;
    backdrop = paintBackground(level || START_LEVEL, W, H, BOSS_EVERY);
    backdropFade = 0;
  }
  const scale = Math.min(areaW / W, areaH / H);
  boardWrap.style.width = `${Math.floor(W * scale)}px`;
  boardWrap.style.height = `${Math.floor(H * scale)}px`;
  if (!running) draw();
}

// ---------- galaxies and account level ----------

// Levels keep counting up inside the game (difficulty, bosses, checkpoints), but
// the player sees them in galaxies of three, each ending with a boss.
const galaxyOf = (n) => Math.ceil(n / BOSS_EVERY);
const levelInGalaxy = (n) => ((n - 1) % BOSS_EVERY) + 1;
const levelName = (n) => `Galaxy ${galaxyOf(n)}, Level ${levelInGalaxy(n)}`;

// goes up by one for every boss beaten, in any run, and is kept between visits
let account = Math.floor(Number(localStorage.getItem("spaceAccount"))) || 0;

// ---------- checkpoints ----------

// the furthest one reached, kept between visits
let checkpoint = null;
try {
  const saved = JSON.parse(localStorage.getItem("spaceCheckpoint"));
  if (saved && Number.isInteger(saved.level) && saved.level >= CHECKPOINT_EVERY && saved.level <= 999) {
    checkpoint = { level: saved.level, score: Math.max(0, Math.floor(Number(saved.score)) || 0) };
  }
} catch {
  // unreadable save: no checkpoint
}

if (account < 1) account = checkpoint ? galaxyOf(checkpoint.level) : 1;
// bosses beaten before their pilots could be won still count
const galaxiesReached = checkpoint ? galaxyOf(checkpoint.level) : 1;
if (galaxiesReached > 1 || account > 1) winPilot("cyclops");
if (galaxiesReached > 2) winPilot("flower");

function reachCheckpoint() {
  bannerNote = "";
  if (practicing() || level === 1) return;
  if (level % CHECKPOINT_EVERY !== 0 && levelInGalaxy(level) !== 1) return;
  if (checkpoint && level <= checkpoint.level) return;
  checkpoint = { level, score };
  localStorage.setItem("spaceCheckpoint", JSON.stringify(checkpoint));
  bannerNote = "Checkpoint saved!";
}

// with a checkpoint, continuing is the main button and starting over the other
function showContinue() {
  for (const button of document.querySelectorAll(".continue")) {
    button.hidden = !checkpoint;
    if (checkpoint) button.textContent = `Continue: ${levelName(checkpoint.level)}`;
  }
  for (const button of [startBtn, restartBtn]) button.classList.toggle("secondary", Boolean(checkpoint));
  startBtn.textContent = checkpoint ? "New Game" : "Start Game";
  restartBtn.textContent = checkpoint ? "New Game" : "Play Again";
}

// developer mode: play any level without losing hearts or ammo, and nothing is saved
let developing = false;
const practicing = () => developing || testLevel > 0;

function newGame() {
  developing = false;
  init({ level: START_LEVEL, score: 0 });
}
function continueGame() {
  developing = false;
  init(checkpoint);
}

// starts playing from a level, with full hearts and starting ammo
function init(from) {
  layout();
  ship = { x: W / 2, y: H * 0.8, r: SHIP_R, safe: SAFE_SECONDS };
  asteroids = [];
  monsters = [];
  shots = [];
  lasers = [];
  crates = [];
  hearts = [];
  heartTimer = HEART_SECONDS / 2;
  shields = [];
  shieldTimer = SHIELD_SECONDS;
  shielded = false;
  coins = [];
  tokensFound = 0;
  popUps = [];
  spikeTimer = 0;
  slowTimer = 0;
  shakeTime = 0;
  trailPoints = [];
  trailBits = [];
  ammo = START_AMMO + owned.ammo * 5;
  reload = 0;
  crateTimer = 3;
  sparks = [];
  held.clear();
  score = from.score;
  lives = maxLives();
  elapsed = 0;
  asteroidTimer = 0.6;
  monsterTimer = 4;
  level = from.level - 1;
  firstLevel = from.level;
  newKinds = [];
  boss = null;
  warp = null;
  flashTime = 0;
  updateScoreboard();
  overlay.classList.remove("show");
  running = true;
  boardArea.classList.add("playing");
  devStop.hidden = !developing;
  sound.startMusic();
  startLevel();
  lastFrame = null;
  requestAnimationFrame(frame);
}

function updateScoreboard() {
  scoreEl.textContent = score;
  bestEl.textContent = best;
  // two short rows once there are more than six
  const extra = Math.max(0, lives - maxLives()); // from gold hearts
  const icons = [
    ...Array(lives - extra).fill("❤️"),
    ...Array(extra).fill("💛"),
    ...Array(maxLives() - (lives - extra)).fill("🖤"),
  ];
  const perRow = icons.length > 6 ? Math.ceil(icons.length / 2) : 6;
  livesEl.textContent = [icons.slice(0, perRow), icons.slice(perRow)].map((h) => h.join("")).join("\n").trim();
  if (icons.length > 16) livesEl.textContent = `❤️ × ${lives}`;
  livesEl.classList.toggle("many", icons.length > 6 && icons.length <= 16);
  livesEl.setAttribute("aria-label", `${lives} of ${maxLives()} lives left`);
}

function addScore(points) {
  score += points;
  updateScoreboard();
}

// 0 at level 1, 1 once speeds and spawn rates are as hard as they get
function difficulty() {
  return Math.min(1, (level - 1) / (HARDEST_LEVEL - 1));
}

// Stronger ships face more asteroids and tougher monsters, so upgrading doesn't
// make the game easy. A basic ship isn't affected.
function meteorRate() {
  return tuning() * (1 + owned.ship * 0.08);
}

function ironChance() {
  if (owned.ship === 0 && level < IRON_LEVEL) return 0;
  return Math.min(0.35, 0.1 + owned.ship * 0.025);
}

// how often things spawn and shoot
function tuning() {
  return LEVEL_TUNING[level] || 1;
}

// how fast shots and asteroids fly: about half as sensitive to the tuning, and
// past the hardest level it still goes up a little each level
function speedScale() {
  const overtime = Math.min(1.5, 1 + 0.05 * Math.max(0, level - HARDEST_LEVEL));
  return overtime * (1 + (tuning() - 1) * 0.5);
}

function monsterForm() {
  return Math.min(MAX_FORM, level);
}

function kindsFirstSeenAt(n) {
  return Object.keys(MONSTERS).filter((k) => MONSTERS[k].level === n);
}

function startLevel() {
  level += 1;
  oldBackdrop = backdrop;
  backdrop = paintBackground(level, W, H, BOSS_EVERY);
  backdropFade = level === firstLevel ? 0 : BACKDROP_SECONDS;
  levelTime = 0;
  bannerTime = BANNER_SECONDS;
  bannerTitle = `Level ${levelInGalaxy(level)}`;
  newKinds.push(...kindsFirstSeenAt(level));
  sound.setLevel(level, level % BOSS_EVERY === 0);
  if (level % BOSS_EVERY === 0) {
    spawnBoss();
    bannerText = `${boss.type === "cyclops" ? "BOSS" : "SUPER BOSS"}: ${BOSS_NAMES[boss.type]}!`;
  } else if (level === firstLevel) {
    bannerTitle = `Galaxy ${galaxyOf(level)}`;
    bannerText = `Level ${levelInGalaxy(level)}`;
  } else {
    bannerText = level <= MAX_FORM ? "The monsters evolved!" : "Everything is faster!";
  }
  reachCheckpoint();
}

function levelUp() {
  sound.play("levelUp");
  startLevel();
  monsterTimer = Math.min(monsterTimer, 1);
  // monsters already on screen evolve on the spot
  if (level <= MAX_FORM) for (const m of monsters) burst(m.x, m.y, "#fff");
}

// ---------- the bosses ----------
// A giant cyclops with laser eyes, then a super boss: a space flower in an
// astronaut helmet that fires the bats' and ghosts' laser balls, then a space
// frog that fires them too and eats the ship with its tongue, then a kraken whose
// tentacles burst up from below, then a T. rex with rapid-fire guns, an ice
// dragon, a giant spider, a ghost pirate ship and a sea urchin. Then around again.

function spawnBoss() {
  const rank = level / BOSS_EVERY; // 1 for the first boss, 2 for the next...
  const type = BOSS_ORDER[(rank - 1) % BOSS_ORDER.length];
  const health = Math.round(
    (BOSS_HEALTH + 15 * (rank - 1) + 10 * owned.ship) * BOSS_TOUGHNESS[type]
  );
  boss = {
    type,
    kind: "cyclops",
    color: BOSS_BODY[type] || BOSS_COLORS[(rank - 1) % BOSS_COLORS.length],
    rank,
    x: W / 2,
    y: -200,
    r: Math.min(85, W * 0.17),
    age: 0,
    sway: 0,
    health,
    maxHealth: health,
    shownHealth: health, // drains smoothly behind the real bar
    phase: 1, // gets angrier at two thirds and one third health
    attack: 0,
    beams: 1,
    flash: 0,
    mode: "rest", // cyclops: rest, charge, beam. flower: rest, gather, bloom. The others: see their updates.
    timer: 3,
    shotTimer: 2.2,
    aim: Math.PI / 2,
    // so it can be drawn like the other monsters
    reload: 1,
    stay: Infinity,
    damage: 0,
    form: MAX_FORM,
  };
  shake(0.8);
  sound.play("alarm");
  // everyone else clears off
  for (const m of monsters) m.stay = 0;
}

const eyeOf = (b) => ({ x: b.x, y: b.y - b.r * 0.2 });

function beamAngles(b) {
  return Array.from({ length: b.beams }, (_, i) => b.aim + (i - (b.beams - 1) / 2) * 0.5);
}

// one beam for the first boss, two for the next two, then three. Angry bosses
// add one more.
function beamCount(b) {
  return Math.min(3, Math.ceil((b.rank + 1) / 2) + (b.phase === 3 ? 1 : 0));
}

const BOSS_ATTACKS = [
  (b) => fan(b, Math.min(7, 1 + b.rank + b.phase), 0.24, "#ff4d6d"),
  (b) => {
    // a ring, with gaps wide enough to slip through
    const count = 9 + b.phase * 2;
    const start = rand(0, Math.PI * 2);
    for (let i = 0; i < count; i++) {
      addShot(b, start + (i / count) * Math.PI * 2, 0.75, "#ff7b00");
    }
  },
  (b) => {
    for (const side of [-0.6, 0.6]) {
      addShot(b, Math.PI / 2 + side, 0.8, "#4cc9f0", { homing: 1.8 });
    }
  },
];

// `amount` seconds of screen shake, unless the player's system asks for less motion
const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
function shake(amount) {
  if (!calm.matches) shakeTime = Math.max(shakeTime, amount);
}

function beamHitsShip(b) {
  const eye = eyeOf(b);
  const dx = ship.x - eye.x;
  const dy = ship.y - eye.y;
  return beamAngles(b).some((angle) => {
    const along = dx * Math.cos(angle) + dy * Math.sin(angle);
    const across = Math.abs(dy * Math.cos(angle) - dx * Math.sin(angle));
    return along > 0 && across < BEAM_WIDTH / 2 + SHIP_R * 0.8;
  });
}

function turnAim(b, maxTurn) {
  const eye = eyeOf(b);
  const want = Math.atan2(ship.y - eye.y, ship.x - eye.x);
  b.aim += clamp(want - b.aim, -maxTurn, maxTurn);
}

// ---------- the black hole ride ----------

function startWarp(beaten) {
  let prize = null;
  if (!practicing()) {
    prize = winPilot(beaten);
    account += 1;
    localStorage.setItem("spaceAccount", String(account));
  }
  warp = { time: 0, x: W / 2, y: H * 0.38, scale: 1, spin: 0, from: null };
  ship.safe = Infinity;
  lasers = [];
  shields = [];
  held.clear();
  bannerTime = BANNER_SECONDS + 0.8;
  bannerTitle = "Boss defeated!";
  bannerText = prize ? `You won the ${prize.name} pilot!` : "";
  bannerNote = "";
  sound.stopMusic();
}

function updateWarp(dt) {
  elapsed += dt;
  bannerTime = Math.max(0, bannerTime - dt);
  shakeTime = Math.max(0, shakeTime - dt);
  updateTrail(dt);
  for (const s of sparks) {
    move(s, dt);
    s.life -= dt;
  }
  sparks = sparks.filter((s) => s.life > 0);
  warp.time += dt;

  // first, everything the boss dropped comes to you
  const late = warp.time >= COLLECT_SECONDS;
  const flyIn = (list, take) =>
    list.filter((t) => {
      const dist = Math.hypot(ship.x - t.x, ship.y - t.y);
      const step = Math.min(dist, 950 * dt);
      t.x += ((ship.x - t.x) / (dist || 1)) * step;
      t.y += ((ship.y - t.y) / (dist || 1)) * step;
      if (dist > 45 && !late) return true;
      take(t);
      return false;
    });
  coins = flyIn(coins, takeCoin);
  crates = flyIn(crates, takeCrate);
  hearts = flyIn(hearts, takeHeart);
  if (!late) return;

  // then the hole opens and pulls in the ship and any asteroids
  if (!warp.from) {
    warp.from = {
      dist: Math.hypot(ship.x - warp.x, ship.y - warp.y),
      angle: Math.atan2(ship.y - warp.y, ship.x - warp.x),
    };
    sound.play("warp");
    shake(PULL_SECONDS * 0.8);
  }
  const progress = Math.min(1, (warp.time - COLLECT_SECONDS) / PULL_SECONDS);
  const pull = progress ** 2.2;
  const angle = warp.from.angle + pull * 8;
  ship.x = warp.x + Math.cos(angle) * warp.from.dist * (1 - pull);
  ship.y = warp.y + Math.sin(angle) * warp.from.dist * (1 - pull);
  warp.scale = 1 - pull * 0.95;
  warp.spin = pull * 14;
  for (const a of asteroids) {
    a.x += (warp.x - a.x) * Math.min(1, dt * (1 + progress * 5));
    a.y += (warp.y - a.y) * Math.min(1, dt * (1 + progress * 5));
    a.angle += dt * 9;
  }
  asteroids = asteroids.filter((a) => Math.hypot(a.x - warp.x, a.y - warp.y) > 40);
  if (progress === 1) enterGalaxy();
}

// a fresh run in a new galaxy: full hearts, topped-up ammo, clear skies
function enterGalaxy() {
  warp = null;
  flashTime = 1;
  shakeTime = 0;
  asteroids = [];
  monsters = [];
  shots = [];
  lasers = [];
  trailPoints = [];
  trailBits = [];
  // shields are for boss fights only
  shielded = false;
  shieldTimer = SHIELD_SECONDS;
  ship.x = W / 2;
  ship.y = H * 0.8;
  ship.safe = SAFE_SECONDS;
  lives = Math.max(lives, maxLives());
  ammo = Math.max(ammo, START_AMMO + owned.ammo * 5);
  updateScoreboard();
  sound.startMusic();
  levelUp();
  asteroidTimer = 1.5;
  monsterTimer = 4;
  bannerTime = BANNER_SECONDS + 1;
  bannerTitle = `Galaxy ${galaxyOf(level)}`;
  bannerText = practicing() ? "Welcome to a new galaxy!" : `Account Level ${account}!`;
}

function takeCoin() {
  tokensFound += 1;
  if (!developing) {
    tokens += 1;
    saveTokens();
  }
  sound.play("token");
}

function takeCrate(crate) {
  if (crate.gold) {
    // may go over the most you can normally carry
    const amount = GOLD_CRATE_AMMO + owned.ammo * 5;
    ammo += amount;
    popUp(`+${amount} AMMO!`);
    sound.play("gold");
    return;
  }
  ammo = Math.max(ammo, Math.min(maxAmmo(), ammo + CRATE_AMMO + owned.ammo * 5));
  sound.play("pickup");
}

function takeHeart(heart) {
  if (heart.gold) {
    lives += GOLD_HEART_LIVES;
    updateScoreboard();
    popUp(`+${GOLD_HEART_LIVES} HEARTS!`);
    sound.play("gold");
    return;
  }
  healOne();
  sound.play("heart");
}

// gold hearts can take you over the usual most, and healing never takes that away
function healOne() {
  lives = Math.max(lives, Math.min(maxLives(), lives + 1));
  updateScoreboard();
}

// a few words that float up from the ship
function popUp(text) {
  popUps.push({ text, x: ship.x, y: ship.y - 60, life: 1.6 });
}

function drawPopUp(p) {
  ctx.globalAlpha = Math.min(1, p.life * 2);
  ctx.font = `30px ${TITLE_FONT}`;
  ctx.textAlign = "center";
  ctx.lineJoin = "round";
  ctx.lineWidth = 6;
  ctx.strokeStyle = "#7a4600";
  // keep it on the board near the edges
  const half = ctx.measureText(p.text).width / 2 + 8;
  const x = clamp(p.x, half, W - half);
  const y = Math.max(40, p.y);
  ctx.strokeText(p.text, x, y);
  ctx.fillStyle = "#ffd60a";
  ctx.fillText(p.text, x, y);
  ctx.globalAlpha = 1;
}

function drawWarp() {
  const open = clamp((warp.time - COLLECT_SECONDS + 0.4) / 0.9, 0, 1);
  if (open === 0) return;
  const size = 105 * open * (1 + Math.sin(elapsed * 9) * 0.03);
  ctx.save();
  ctx.translate(warp.x, warp.y);
  // everything darkens around it
  const shade = ctx.createRadialGradient(0, 0, size * 0.6, 0, 0, size * 5);
  shade.addColorStop(0, "rgba(60, 9, 108, 0.75)");
  shade.addColorStop(1, "rgba(5, 3, 8, 0)");
  ctx.fillStyle = shade;
  ctx.fillRect(-W * 2, -H * 2, W * 4, H * 4);
  // swirling arms
  const colors = ["#ff9e00", "#f72585", "#7b2cbf", "#48cae4"];
  ctx.lineCap = "round";
  for (let arm = 0; arm < 12; arm++) {
    ctx.strokeStyle = colors[arm % 4];
    ctx.globalAlpha = 0.6 * open;
    ctx.lineWidth = 7;
    ctx.beginPath();
    for (let i = 0; i <= 14; i++) {
      const angle = (arm / 12) * Math.PI * 2 + elapsed * 4 - i * 0.13;
      const dist = size * (1.02 + i * 0.13);
      ctx.lineTo(Math.cos(angle) * dist, Math.sin(angle) * dist);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  dot(0, 0, size * 1.08, "#ffd166");
  dot(0, 0, size, "#000");
  ctx.restore();
}

// ---------- trails ----------

function updateTrail(dt) {
  const trail = TRAILS[trails.using];
  const x = ship.x;
  const y = ship.y + 26 * SHIPS[owned.ship].size;
  if (trail.ribbon) {
    for (const p of trailPoints) p.y += 330 * dt;
    trailPoints.unshift({ x, y });
    // long enough to see, short enough to stay out of the way
    trailPoints = trailPoints.filter((p, i) => i < 55 && p.y < H + 30);
  }
  if (trail.spawn && Math.random() < trail.rate * dt) {
    const bit = trail.spawn();
    trailBits.push({ ...bit, x: x + rand(-7, 7), y, total: bit.life });
  }
  for (const bit of trailBits) {
    move(bit, dt);
    bit.life -= dt;
  }
  trailBits = trailBits.filter((bit) => bit.life > 0);
}

function paintTrail(g, trail, points, bits, time) {
  g.save();
  if (trail.ribbon && points.length > 1) trail.ribbon(g, points, time);
  g.restore();
  for (const bit of bits) {
    g.save();
    g.translate(bit.x, bit.y);
    trail.draw(g, bit, bit.life / bit.total);
    g.restore();
  }
}

// a still picture of a trail streaming down from a little ship
function trailPicture(id) {
  const trail = TRAILS[id];
  const picture = document.createElement("canvas");
  picture.width = 200;
  picture.height = 200;
  const g = picture.getContext("2d");
  g.translate(100, 52);
  const wave = (y) => Math.sin(y * 0.035) * 16;
  const points = Array.from({ length: 28 }, (_, i) => ({ x: wave(i * 5), y: 26 + i * 5 }));
  const bits = [];
  if (trail.spawn) {
    for (let i = 0; i < 20; i++) {
      const bit = trail.spawn();
      const age = i / 20;
      const y = age * 130;
      bits.push({ ...bit, total: bit.life, life: bit.life * (1 - age), x: wave(y) + bit.vx * age * 0.6, y: 26 + y });
    }
  }
  paintTrail(g, trail, points, bits.reverse(), 0.3);
  g.scale(0.9, 0.9);
  paintShip(g, 0, 0, 0, 1, "classic");
  return picture;
}

// ---------- spikes ----------

// true once a target has been stabbed, at most every STAB_SECONDS each
function canStab(target, dt) {
  target.stabWait = Math.max(0, (target.stabWait || 0) - dt);
  const near = Math.hypot(target.x - ship.x, target.y - ship.y) < target.r + spikeReach(owned.ship);
  if (!near || target.stabWait > 0) return false;
  target.stabWait = STAB_SECONDS;
  return true;
}

// a spiked meteor is on your side: it can't hurt you, ricochets off the walls,
// and hurts monsters
function launchMeteor(a) {
  let target = a;
  const enemies = boss ? [boss] : monsters;
  if (owned.ship >= AIM_AT && enemies.length) {
    const gap = (m) => Math.hypot(m.x - a.x, m.y - a.y);
    target = enemies.reduce((best, m) => (gap(m) < gap(best) ? m : best));
  }
  const from = target === a ? ship : a;
  const angle = Math.atan2(target.y - from.y, target.x - from.x);
  const speed = 460 + owned.ship * 25;
  a.vx = Math.cos(angle) * speed;
  a.vy = Math.sin(angle) * speed;
  a.spin *= 4;
  a.bounced = true;
  a.bouncesLeft = WALL_BOUNCES;
  a.hitWait = 0;
  burst(a.x, a.y, "#00e5ff");
}

function updateLaunched(a, dt) {
  const { r } = a;
  const vx = a.x < r ? Math.abs(a.vx) : a.x > W - r ? -Math.abs(a.vx) : a.vx;
  const vy = a.y < r ? Math.abs(a.vy) : a.y > H - r ? -Math.abs(a.vy) : a.vy;
  if (vx !== a.vx || vy !== a.vy) {
    a.vx = vx;
    a.vy = vy;
    a.bouncesLeft -= 1;
    burst(a.x, a.y, "#c9b8a8");
    sound.play("crack");
  }

  a.hitWait = Math.max(0, a.hitWait - dt);
  if (a.hitWait === 0) {
    const power = 3 + owned.ship;
    const m = monsters.find((t) => touching(t, a));
    const hitBoss = !m && boss && !hidden(boss) && touching(boss, a);
    if (m) damageMonster(m, power);
    if (hitBoss) damageBoss(a.x, a.y, power);
    if (m || hitBoss) {
      a.hitWait = 0.4;
      if (owned.ship < AIM_AT) a.bouncesLeft = -1;
    }
  }
  if (a.bouncesLeft < 0) {
    asteroids.splice(asteroids.indexOf(a), 1);
    burst(a.x, a.y, "#c9b8a8");
  }
}

function updateSpikes(dt) {
  const power = owned.ship;
  if (power === 0 || inFrog()) return;
  for (const m of [...monsters]) if (canStab(m, dt)) damageMonster(m, power);
  if (boss && !hidden(boss) && canStab(boss, dt)) {
    damageBoss((boss.x + ship.x) / 2, (boss.y + ship.y) / 2, Math.ceil(power / 2));
  }

  spikeTimer = Math.max(0, spikeTimer - dt);
  if (spikeTimer > 0) return;
  const reach = spikeReach(power);
  const inReach = (t) => Math.hypot(t.x - ship.x, t.y - ship.y) < t.r + reach;
  const meteor = asteroids.find((a) => !a.iron && !a.bounced && inReach(a));
  const shot = !meteor && power >= BLOCK_SHOTS_AT && shots.find(inReach);
  if (meteor) {
    launchMeteor(meteor);
  } else if (shot) {
    shots.splice(shots.indexOf(shot), 1);
    burst(shot.x, shot.y, shot.color);
  }
  if (meteor || shot) {
    sound.play("clang");
    spikeTimer = spikeRecharge();
  }
}

const BAT_BALL = "#80ed99";
const GHOST_BALL = "#4cc9f0";
const FLOWER_ATTACKS = [
  // bat balls: a wide fan
  (b) => {
    fan(b, 2 + b.phase, 0.3, BAT_BALL);
    sound.play("bat");
  },
  // ghost balls: they curve after you
  (b) => {
    const count = b.phase;
    for (let i = 0; i < count; i++) {
      const angle = Math.PI / 2 + (i - (count - 1) / 2) * 0.7;
      addShot(b, angle, 0.8, GHOST_BALL, { homing: 1.7 });
    }
    sound.play("ghost");
  },
  // both at once, in a ring from every petal
  (b) => {
    const count = 7 + b.phase;
    const start = rand(0, Math.PI * 2);
    for (let i = 0; i < count; i++) {
      addShot(b, start + (i / count) * Math.PI * 2, 0.75, i % 2 ? BAT_BALL : GHOST_BALL);
    }
    sound.play("bat");
  },
];

function updateFlower(b, dt, fury) {
  // floats in a lazy figure eight, slower while it sprays
  b.sway += dt * 0.6 * fury * (b.mode === "rest" ? 1 : 0.35);
  b.x = W / 2 + Math.sin(b.sway) * (W / 2 - b.r - 15);
  b.y += Math.sin(b.sway * 2) * 14 * dt;

  if (b.mode === "rest") {
    b.shotTimer -= dt;
    if (b.shotTimer <= 0) {
      FLOWER_ATTACKS[b.attack % FLOWER_ATTACKS.length](b);
      b.attack += 1;
      b.shotTimer = 1.3 / fury;
    }
    if (b.timer <= 0) {
      b.mode = "gather";
      b.timer = GATHER_SECONDS;
      sound.play("charge");
    }
  } else if (b.mode === "gather") {
    if (b.timer <= 0) {
      b.mode = "bloom";
      b.timer = BLOOM_SECONDS;
      b.shotTimer = 0;
      b.aim = rand(0, Math.PI * 2);
      shake(0.5);
    }
  } else {
    // spinning arms of laser balls, with gaps to slip through
    b.shotTimer -= dt;
    if (b.shotTimer <= 0) {
      const arms = 2 + b.phase;
      for (let i = 0; i < arms; i++) {
        addShot(b, b.aim + (i / arms) * Math.PI * 2, 0.7, i % 2 ? BAT_BALL : GHOST_BALL);
      }
      b.aim += 0.32;
      b.shotTimer = 0.28;
      sound.play("bat");
    }
    if (b.timer <= 0) {
      b.mode = "rest";
      b.timer = 4.2 / fury;
      b.shotTimer = 0.9;
    }
  }
}

// ---------- the space frog ----------
// rest: hops around, firing the sunflower's laser balls
// aim: mouth open, a dotted line shows where the tongue will go
// lick, back: the tongue shoots out and returns
// pull, chew, spit: it caught the ship, eats it (one heart) and spits it out

const mouthOf = (b) => ({ x: b.x, y: b.y + b.r * 0.2 });
const inFrog = () => Boolean(boss) && ["pull", "chew", "spit"].includes(boss.mode);

function tongueTip(b) {
  const mouth = mouthOf(b);
  return { x: mouth.x + Math.cos(b.aim) * b.tongue, y: mouth.y + Math.sin(b.aim) * b.tongue };
}

function aimTongue(b) {
  const mouth = mouthOf(b);
  b.aim = Math.atan2(ship.y - mouth.y, ship.x - mouth.x);
  // reaches a bit past the ship, so backing straight away isn't enough
  b.reach = Math.hypot(ship.x - mouth.x, ship.y - mouth.y) + 130;
}

function tongueTouchesShip(b) {
  const mouth = mouthOf(b);
  const dx = ship.x - mouth.x;
  const dy = ship.y - mouth.y;
  const along = dx * Math.cos(b.aim) + dy * Math.sin(b.aim);
  const across = Math.abs(dy * Math.cos(b.aim) - dx * Math.sin(b.aim));
  return along > 0 && along < b.tongue + SHIP_R && across < TONGUE_WIDTH / 2 + SHIP_R * 0.8;
}

function startAiming(b, seconds) {
  b.mode = "aim";
  b.timer = seconds;
  aimTongue(b);
  sound.play("ribbit");
}

function updateFrog(b, dt, fury) {
  // hopping
  if (b.hop) {
    b.hop.time += dt / 0.55;
    const t = Math.min(1, b.hop.time);
    b.x = lerp(b.hop.from, b.hop.to, t);
    b.leap = Math.sin(t * Math.PI) * b.r * 0.25;
    if (t === 1) b.hop = null;
  } else {
    b.leap = 0;
  }

  if (b.mode === "rest") {
    b.hopTimer = (b.hopTimer ?? 1.5) - dt;
    if (b.hopTimer <= 0) {
      const edge = b.r * 1.1;
      const to = clamp(b.x + rand(0.5, 1) * Math.min(330, W * 0.45) * (Math.random() < b.x / W ? -1 : 1), edge, W - edge);
      b.hop = { from: b.x, to, time: 0 };
      b.hopTimer = 1.5 / fury;
    }
    b.shotTimer -= dt;
    if (b.shotTimer <= 0) {
      FLOWER_ATTACKS[b.attack % FLOWER_ATTACKS.length](b);
      b.attack += 1;
      b.shotTimer = 1.5 / fury;
    }
    if (b.timer <= 0 && !b.hop) {
      b.licks = b.phase; // angrier: more licks in a row
      startAiming(b, TONGUE_AIM_SECONDS);
    }
  } else if (b.mode === "aim") {
    if (b.timer > TONGUE_LOCK_SECONDS) aimTongue(b);
    if (b.timer <= 0) {
      b.mode = "lick";
      b.timer = TONGUE_OUT_SECONDS;
      sound.play("lick");
    }
  } else if (b.mode === "lick" || b.mode === "back") {
    const left = Math.max(0, b.timer);
    b.tongue = b.reach * (b.mode === "lick" ? 1 - left / TONGUE_OUT_SECONDS : left / TONGUE_BACK_SECONDS);
    if (ship.safe === 0 && tongueTouchesShip(b)) {
      if (shielded) {
        // yuck, a shield
        hitShip();
        b.mode = "back";
        b.reach = b.tongue;
        b.timer = TONGUE_BACK_SECONDS;
      } else {
        const mouth = mouthOf(b);
        aimTongue(b);
        b.mode = "pull";
        b.timer = 0.45;
        b.tongue = Math.hypot(ship.x - mouth.x, ship.y - mouth.y);
        b.caught = { x: ship.x, y: ship.y };
        shots = [];
        sound.play("slurp");
      }
    } else if (b.timer <= 0) {
      if (b.mode === "lick") {
        b.mode = "back";
        b.timer = TONGUE_BACK_SECONDS;
      } else {
        endLick(b, fury);
      }
    }
  } else {
    updateEaten(b, fury);
  }
}

function endLick(b, fury) {
  b.tongue = 0;
  b.licks -= 1;
  if (b.licks > 0) {
    startAiming(b, TONGUE_AIM_SECONDS * 0.8);
    return;
  }
  b.mode = "rest";
  b.timer = 4 / fury;
  b.shotTimer = 0.8;
}

function updateEaten(b, fury) {
  const mouth = mouthOf(b);
  const left = Math.max(0, b.timer);
  ship.safe = 1; // nothing else can hurt it in here
  const carry = (t) => {
    ship.x = lerp(b.caught.x, mouth.x, t);
    ship.y = lerp(b.caught.y, mouth.y, t);
    b.shipScale = 1 - t * 0.75;
  };
  if (b.mode === "pull") {
    carry((1 - left / 0.45) ** 2);
    b.tongue = Math.hypot(ship.x - mouth.x, ship.y - mouth.y);
    if (left === 0) {
      b.mode = "chew";
      b.timer = CHEW_SECONDS;
      b.tongue = 0;
      popUps.push({ text: "GULP!", x: mouth.x, y: mouth.y + b.r + 40, life: 1.2 });
      sound.play("gulp");
      shake(0.4);
      hitShip();
    }
  } else if (b.mode === "chew") {
    if (left === 0) {
      b.mode = "spit";
      b.timer = 0.35;
      popUps.push({ text: "BLEH!", x: mouth.x, y: mouth.y + b.r + 40, life: 1 });
      burst(mouth.x, mouth.y, "#b5e48c");
      sound.play("spit");
    }
  } else {
    carry(left / 0.35);
    if (left === 0) {
      ship.safe = SAFE_SECONDS;
      b.licks = 0; // one meal is enough for now
      endLick(b, fury);
    }
  }
}

// ---------- the space kraken ----------
// rest: drifts and squirts ink balls. warn: bubbles rise where the tentacles are
// about to come up. grab: the tentacles burst up from the bottom of the board.
// Once it's angry it also squirts clouds of ink that are hard to see through.

const INK_BALL = "#c77dff";
const KRAKEN_ATTACKS = [
  (b) => fan(b, 2 + b.phase, 0.26, INK_BALL),
  (b) => {
    const count = 8 + b.phase;
    const start = rand(0, Math.PI * 2);
    for (let i = 0; i < count; i++) addShot(b, start + (i / count) * Math.PI * 2, 0.75, INK_BALL);
  },
];

// One comes up under the ship, the rest anywhere with room to fit between them.
function pickArms(b) {
  const count = Math.min(Math.floor(W / 190), b.phase + (W > 900 ? 2 : 1));
  b.arms = [clamp(ship.x, 30, W - 30)];
  for (let tries = 0; tries < 40 && b.arms.length < count; tries++) {
    const x = rand(30, W - 30);
    if (b.arms.every((other) => Math.abs(other - x) > 140)) b.arms.push(x);
  }
}

// how far up the tentacles are, 0 to 1
function armLift(b) {
  if (b.mode !== "grab") return 0;
  const up = (ARM_UP_SECONDS - b.timer) / 0.16;
  const down = b.timer / 0.3;
  return clamp(Math.min(up, down), 0, 1);
}
const armTop = (b) => H - (H - b.y - b.r * 1.9) * armLift(b);

function updateKraken(b, dt, fury) {
  b.sway += dt * 0.65 * fury * (b.mode === "rest" ? 1 : 0.3);
  b.x = W / 2 + Math.sin(b.sway) * (W / 2 - b.r * 1.2);
  b.ink = (b.ink || []).filter((blot) => (blot.life -= dt) > 0);

  if (b.mode === "rest") {
    b.shotTimer -= dt;
    if (b.shotTimer <= 0) {
      KRAKEN_ATTACKS[b.attack % KRAKEN_ATTACKS.length](b);
      b.attack += 1;
      b.shotTimer = 1.5 / fury;
      sound.play("ink");
    }
    if (b.timer <= 0) {
      b.grabs = b.phase === 1 ? 1 : 2;
      if (b.phase > 1) {
        for (let i = 0; i < (W < 600 ? 2 : b.phase); i++) {
          b.ink.push({ x: rand(0.1, 0.9) * W, y: rand(0.45, 0.85) * H, r: rand(70, 110) * (W < 600 ? 0.6 : 1), life: INK_SECONDS });
        }
      }
      b.mode = "warn";
      b.timer = ARM_WARN_SECONDS;
      pickArms(b);
      sound.play("bubbles");
    }
  } else if (b.mode === "warn") {
    if (b.timer <= 0) {
      b.mode = "grab";
      b.timer = ARM_UP_SECONDS;
      shake(0.4);
      sound.play("splash");
    }
  } else {
    const top = armTop(b);
    const caught = b.arms.some((x) => Math.abs(ship.x - x) < ARM_WIDTH / 2 + SHIP_R * 0.7);
    if (ship.safe === 0 && armLift(b) > 0.1 && ship.y + SHIP_R > top && caught) {
      hitShip();
      if (!running) return;
    }
    if (b.timer <= 0) {
      b.grabs -= 1;
      if (b.grabs > 0) {
        b.mode = "warn";
        b.timer = ARM_WARN_SECONDS * 0.85;
        pickArms(b);
        sound.play("bubbles");
      } else {
        b.mode = "rest";
        b.timer = 4 / fury;
        b.shotTimer = 0.7;
      }
    }
  }
}

// ---------- the ice dragon ----------
// rest: glides around throwing ice shards and dropping icicles. inhale: a frosty
// cone shows where its breath will go. breath: the cone hurts and slows the ship.

const ICE = "#caf0f8";
const INHALE_SECONDS = 1.1;
const BREATH_SECONDS = 1.6;
const BREATH_HALF = 0.2; // half the cone's angle
const SLOW_SECONDS = 2.2;

function slowShip(text) {
  if (slowTimer <= 0) popUps.push({ text, x: ship.x, y: ship.y - 60, life: 1.2 });
  slowTimer = SLOW_SECONDS;
}

const breathFrom = (b) => ({ x: b.x, y: b.y + b.r * 0.55 });

function breathHitsShip(b) {
  const from = breathFrom(b);
  const angle = Math.atan2(ship.y - from.y, ship.x - from.x);
  const reach = clamp((BREATH_SECONDS - b.timer) / 0.25, 0, 1) * 1700;
  const near = Math.hypot(ship.x - from.x, ship.y - from.y);
  return near < reach && Math.abs(angle - b.aim) < BREATH_HALF + (SHIP_R * 0.6) / Math.max(60, near);
}

function updateIceDragon(b, dt, fury) {
  b.sway += dt * 0.7 * fury * (b.mode === "rest" ? 1 : 0.1);
  b.x = W / 2 + Math.sin(b.sway) * Math.max(0, W / 2 - b.r * 1.5);
  // icicles shake at the top, then fall
  b.icicles = (b.icicles || []).filter((icicle) => {
    icicle.wait -= dt;
    if (icicle.wait > 0) return true;
    shots.push({ x: icicle.x, y: 12, r: 13, vx: 0, vy: 430, color: ICE, look: "icicle" });
    return false;
  });
  const from = breathFrom(b);
  const want = Math.atan2(ship.y - from.y, ship.x - from.x);

  if (b.mode === "rest") {
    b.shotTimer -= dt;
    if (b.shotTimer <= 0) {
      if (b.attack % 2) {
        const count = Math.min(Math.floor(W / 130), 2 + b.phase * 2);
        for (let i = 0; i < count; i++) {
          b.icicles.push({ x: i ? rand(20, W - 20) : clamp(ship.x, 20, W - 20), wait: 0.8 + i * 0.12 });
        }
      } else {
        fan(b, 3 + b.phase, 0.24, "#48cae4");
      }
      b.attack += 1;
      b.shotTimer = 1.4 / fury;
      sound.play("ice");
    }
    if (b.timer <= 0) {
      b.mode = "inhale";
      b.timer = INHALE_SECONDS;
      b.aim = want;
      sound.play("charge");
    }
  } else if (b.mode === "inhale") {
    if (b.timer > 0.45) b.aim += clamp(want - b.aim, -1.6 * dt, 1.6 * dt);
    if (b.timer <= 0) {
      b.mode = "breath";
      b.timer = BREATH_SECONDS;
      shake(0.8);
      sound.play("breath");
    }
  } else {
    b.aim += clamp(want - b.aim, -0.12 * b.phase * dt, 0.12 * b.phase * dt);
    if (ship.safe === 0 && breathHitsShip(b)) {
      if (!shielded) slowShip("BRRR!");
      hitShip();
      if (!running) return;
    }
    if (b.timer <= 0) {
      b.mode = "rest";
      b.timer = 4.4 / fury;
      b.shotTimer = 0.6;
    }
  }
}

// ---------- the space spider ----------
// rest: scuttles around spitting venom, and webs that slow the ship down. stalk: a
// column shows where it's going to drop. drop, bite, climb: down on its thread.

const STALK_SECONDS = 1.2;
const VENOM = "#9ef01a";

function updateSpider(b, dt, fury) {
  const home = b.r + 65;
  if (b.mode === "rest") {
    b.sway += dt * 0.9 * fury;
    const want = W / 2 + Math.sin(b.sway) * Math.max(0, W / 2 - b.r * 1.3);
    b.x += clamp(want - b.x, -420 * dt, 420 * dt);
    b.shotTimer -= dt;
    if (b.shotTimer <= 0) {
      if (b.attack % 2) {
        const aim = Math.atan2(ship.y - b.y, ship.x - b.x);
        for (let i = -b.phase; i <= b.phase; i += 2) addShot(b, aim + i * 0.17, 0.8, "#ffffff", { r: 15, look: "web" });
        sound.play("web");
      } else {
        fan(b, 3 + b.phase, 0.25, VENOM);
        sound.play("bat");
      }
      b.attack += 1;
      b.shotTimer = 1.25 / fury;
    }
    if (b.timer <= 0) {
      b.mode = "stalk";
      b.timer = STALK_SECONDS;
      b.drops = b.phase;
      sound.play("alarm");
    }
  } else if (b.mode === "stalk") {
    if (b.timer > 0.5) b.x += clamp(clamp(ship.x, b.r, W - b.r) - b.x, -900 * dt, 900 * dt);
    if (b.timer <= 0) {
      b.mode = "drop";
      b.floor = Math.min(H - b.r * 0.9, Math.max(H * 0.6, ship.y));
      sound.play("lick");
    }
  } else if (b.mode === "drop") {
    b.y = Math.min(b.floor, b.y + 1500 * dt);
    if (b.y === b.floor) {
      b.mode = "bite";
      b.timer = 0.45;
      shake(0.5);
      sound.play("splash");
      if (b.phase > 1) {
        const count = 5 + b.phase;
        for (let i = 0; i < count; i++) addShot(b, Math.PI * (1 + (i + 0.5) / count), 0.8, VENOM);
      }
    }
  } else if (b.mode === "bite") {
    if (b.timer <= 0) b.mode = "climb";
  } else {
    b.y = Math.max(home, b.y - 620 * dt);
    if (b.y === home) {
      b.drops -= 1;
      b.mode = b.drops > 0 ? "stalk" : "rest";
      b.timer = b.drops > 0 ? STALK_SECONDS * 0.8 : 4.6 / fury;
      b.shotTimer = 0.6;
    }
  }
  const down = b.mode === "drop" || b.mode === "bite" || b.mode === "climb";
  if (down && ship.safe === 0 && Math.hypot(ship.x - b.x, ship.y - b.y) < b.r * 0.85 + SHIP_R * 0.7) hitShip();
}

// ---------- the ghost pirate ship ----------
// rest: sails about firing its cannons. ready, rain: cannonballs rain down in rows,
// with a glowing lane to hide in. vanish: it can't be seen or hit, and sends ghosts.

const LANE = 210; // width of the way through each row
const ROW_FALL_SECONDS = 1.35; // until a row is past the ship, and the lane may move

function nextLane(b) {
  const from = b.lane === undefined ? ship.x : b.lane;
  const half = Math.min(LANE, W * 0.4) / 2;
  b.lane = clamp(from + rand(120, 230) * (Math.random() < 0.5 ? -1 : 1), half, W - half);
}

function updateGhostShip(b, dt, fury) {
  b.sway += dt * 0.55 * fury * (b.mode === "vanish" ? 2.4 : b.mode === "rest" ? 1 : 0.2);
  b.x = W / 2 + Math.sin(b.sway) * Math.max(0, W / 2 - b.r * 1.3);
  const faded = b.mode === "vanish" ? 0.07 : 1;
  b.fade = (b.fade ?? 1) + clamp(faded - (b.fade ?? 1), -2 * dt, 2 * dt);

  if (b.mode === "rest") {
    b.shotTimer -= dt;
    if (b.shotTimer <= 0) {
      const ports = [-0.6, 0, 0.6];
      for (const port of ports) {
        const from = { x: b.x + port * b.r, y: b.y + b.r * 0.4 };
        const aim = Math.atan2(ship.y - from.y, ship.x - from.x);
        addShot(from, aim + port * 0.35, 0.85, "#80ffdb", { r: 11, look: "cannonball" });
        if (b.phase === 3) addShot(from, aim + port * 0.35 + 0.3, 0.7, "#80ffdb", { r: 11, look: "cannonball" });
      }
      b.shotTimer = 1.3 / fury;
      sound.play("cannon");
    }
    if (b.timer <= 0) {
      b.attack += 1;
      if (b.attack % 2) {
        b.mode = "ready";
        b.timer = 1.3;
        b.lane = undefined;
        b.rows = 2 + b.phase;
        nextLane(b);
        sound.play("alarm");
      } else {
        b.mode = "vanish";
        b.timer = 3;
        b.shotTimer = 0.4;
        sound.play("ghost");
      }
    }
  } else if (b.mode === "ready") {
    if (b.falling) {
      if (b.timer > 0) return;
      b.falling = false;
      if (b.rows > 0) {
        b.timer = 0.75;
        nextLane(b);
      } else {
        b.mode = "rest";
        b.timer = 4.6 / fury;
        b.shotTimer = 0.6;
      }
    } else if (b.timer <= 0) {
      const half = Math.min(LANE, W * 0.4) / 2;
      for (let x = 14; x < W; x += 46) {
        if (Math.abs(x - b.lane) > half) shots.push({ x, y: -14, r: 11, vx: 0, vy: 530, color: "#80ffdb", look: "cannonball" });
      }
      shake(0.3);
      sound.play("cannon");
      b.rows -= 1;
      b.falling = true;
      b.timer = ROW_FALL_SECONDS;
    }
  } else {
    b.shotTimer -= dt;
    if (b.shotTimer <= 0) {
      addShot({ x: rand(60, W - 60), y: b.y }, Math.PI / 2, 0.6, "#e0fbfc", { r: 13, homing: 1.8, look: "ghost" });
      b.shotTimer = 0.75 / fury;
    }
    if (b.timer <= 0) {
      b.mode = "rest";
      b.timer = 4 / fury;
      b.shotTimer = 0.8;
    }
  }
}

const hidden = (b) => b.mode === "vanish";

// ---------- the space sea urchin ----------
// rest: bobs about shooting spines. puff, burst: swells up, then fires rings of
// spines. aim, bounce, float: hurls itself at the ship and bounces off the walls,
// then floats back up.

const PUFF_SECONDS = 1.1;
const SPINE = "#9d6bff";

function updateUrchin(b, dt, fury) {
  b.roll = (b.roll || 0) + dt * (b.mode === "bounce" ? 7 : 0.4);
  b.puff = (b.puff || 0) + ((b.mode === "puff" ? 1 : 0) - (b.puff || 0)) * Math.min(1, dt * 5);
  const spines = (count, turn, speed) => {
    for (let i = 0; i < count; i++) addShot(b, turn + (i / count) * Math.PI * 2, speed, SPINE, { r: 8, look: "spine" });
    sound.play("web");
  };

  if (b.mode === "rest") {
    b.sway += dt * 0.6 * fury;
    const want = W / 2 + Math.sin(b.sway) * Math.max(0, W / 2 - b.r * 1.4);
    b.x += clamp(want - b.x, -350 * dt, 350 * dt);
    b.shotTimer -= dt;
    if (b.shotTimer <= 0) {
      const aim = Math.atan2(ship.y - b.y, ship.x - b.x);
      const count = 2 + b.phase;
      for (let i = 0; i < count; i++) addShot(b, aim + (i - (count - 1) / 2) * 0.24, 0.95, SPINE, { r: 8, look: "spine" });
      b.shotTimer = 1.2 / fury;
      sound.play("web");
    }
    if (b.timer <= 0) {
      b.attack += 1;
      b.mode = b.attack % 2 ? "puff" : "aim";
      b.timer = PUFF_SECONDS;
      sound.play("charge");
    }
  } else if (b.mode === "puff") {
    if (b.timer <= 0) {
      b.mode = "burst";
      b.waves = 2 + b.phase;
      b.turn = rand(0, 1);
      b.timer = 0;
      shake(0.4);
    }
  } else if (b.mode === "burst") {
    if (b.timer <= 0) {
      const count = 13 + b.phase;
      spines(count, b.turn, 0.75);
      b.turn += Math.PI / count; // the next ring fills the last one's gaps
      b.waves -= 1;
      b.timer = 0.6;
      if (b.waves === 0) {
        b.mode = "rest";
        b.timer = 4 / fury;
        b.shotTimer = 1.2;
      }
    }
  } else if (b.mode === "aim") {
    if (b.timer > 0.4) b.aim = Math.atan2(ship.y - b.y, ship.x - b.x);
    if (b.timer <= 0) {
      const speed = 400 + b.phase * 45;
      b.vx = Math.cos(b.aim) * speed;
      b.vy = Math.sin(b.aim) * speed;
      b.mode = "bounce";
      b.timer = 3.4 + b.phase * 0.6;
      sound.play("splash");
    }
  } else if (b.mode === "bounce") {
    move(b, dt);
    const walls = [b.x < b.r && b.vx < 0, b.x > W - b.r && b.vx > 0, b.y < b.r + 45 && b.vy < 0, b.y > H - b.r * 0.9 && b.vy > 0];
    if (walls[0] || walls[1]) b.vx *= -1;
    if (walls[2] || walls[3]) b.vy *= -1;
    if (walls.some(Boolean)) {
      shake(0.15);
      sound.play("clang");
    }
    if (ship.safe === 0 && Math.hypot(ship.x - b.x, ship.y - b.y) < b.r + SHIP_R * 0.6) hitShip();
    if (b.timer <= 0) b.mode = "float";
  } else {
    const home = b.r + 65;
    b.y = Math.max(home, b.y - 380 * dt);
    if (b.y === home) {
      b.mode = "rest";
      b.timer = 4 / fury;
      b.shotTimer = 0.7;
    }
  }
}

// ---------- the mecha rex ----------
// rest: both guns fire bursts at the ship. spin: the barrels glow. storm: the guns
// sweep across the board, with gaps between the bursts to slip through. hot: the
// guns have overheated, the time to hit it. Its last phase adds homing missiles.

const BULLET = "#ffd60a";
const gunOf = (b, side) => ({ x: b.x + side * b.r * 1.12, y: b.y - b.r * 0.12 });

function fireGun(b, side, angle) {
  const gun = gunOf(b, side);
  const reach = b.r * 0.75;
  const from = { x: gun.x + Math.cos(angle) * reach, y: gun.y + Math.sin(angle) * reach - 12 };
  addShot(from, angle, 0.9, BULLET, { r: 5 });
  b.kick[side] = 1;
}

function updateRex(b, dt, fury) {
  b.guns = b.guns || { "-1": Math.PI / 2, 1: Math.PI / 2 };
  b.kick = b.kick || { "-1": 0, 1: 0 };
  b.barrels = (b.barrels || 0) + dt * (b.mode === "hot" ? 1 : b.mode === "rest" ? 14 : 30);
  b.clock = (b.clock || 0) + dt; // since the mode began
  for (const side of [-1, 1]) b.kick[side] = Math.max(0, b.kick[side] - dt * 12);
  const change = (mode, seconds) => {
    b.mode = mode;
    b.timer = seconds;
    b.clock = 0;
    b.shotTimer = 0;
  };
  // stomps from side to side, and stands its ground for the storm
  b.sway += dt * 0.6 * fury * (b.mode === "rest" ? 1 : 0.12);
  b.x = W / 2 + Math.sin(b.sway) * Math.max(0, W / 2 - b.r * 1.55);

  const shoot = (perSecond) => {
    b.shotTimer -= dt;
    if (b.shotTimer > 0) return;
    b.shotTimer = 1 / perSecond;
    for (const side of [-1, 1]) fireGun(b, side, b.guns[side] + rand(-0.035, 0.035));
    b.rounds = (b.rounds || 0) + 1;
    if (b.rounds % 3 === 1) sound.play("gun");
  };

  if (b.mode === "rest") {
    const bursting = b.clock > 0.8 && b.clock % 1.5 < 0.95;
    for (const side of [-1, 1]) {
      const gun = gunOf(b, side);
      const want = Math.atan2(ship.y - gun.y, ship.x - gun.x);
      // too heavy to keep up with a moving ship while firing
      const turn = (bursting ? 0.35 : 4) * dt;
      b.guns[side] += clamp(want - b.guns[side], -turn, turn);
    }
    if (bursting) shoot(13 + b.phase);
    if (b.timer <= 0 && !bursting) {
      change("spin", SPIN_UP_SECONDS);
      sound.play("spinUp");
    }
  } else if (b.mode === "spin") {
    for (const side of [-1, 1]) {
      const want = Math.PI / 2 - side * 0.75;
      b.guns[side] += clamp(want - b.guns[side], -3 * dt, 3 * dt);
    }
    if (b.timer <= 0) {
      change("storm", STORM_SECONDS);
      shake(0.6);
    }
  } else if (b.mode === "storm") {
    for (const side of [-1, 1]) b.guns[side] = Math.PI / 2 - side * 0.75 * Math.cos(b.clock * 1.5);
    if (b.clock % 0.62 < 0.36) shoot(20 + b.phase * 2);
    if (b.phase === 3 && Math.floor(b.clock / 1.2) !== Math.floor((b.clock - dt) / 1.2)) {
      for (const side of [-1, 1]) {
        addShot({ x: b.x + side * b.r * 0.6, y: b.y }, Math.PI / 2 + side * 0.9, 0.7, "#ff4d6d", { homing: 1.6, r: 9 });
      }
      sound.play("ghost");
    }
    if (b.timer <= 0) {
      change("hot", OVERHEAT_SECONDS);
      popUps.push({ text: "OVERHEATED!", x: b.x, y: b.y + b.r * 1.7, life: 1.6 });
      sound.play("steam");
    }
  } else {
    for (const side of [-1, 1]) {
      b.guns[side] += clamp(Math.PI / 2 - b.guns[side], -2 * dt, 2 * dt);
      if (Math.random() < dt * 16) {
        const gun = gunOf(b, side);
        sparks.push({ x: gun.x + rand(-12, 12), y: gun.y, vx: rand(-25, 25), vy: rand(-130, -60), life: rand(0.5, 1), color: "#dee2e6" });
      }
    }
    if (b.timer <= 0) change("rest", 4.6 / fury);
  }
}

function updateBoss(dt) {
  const b = boss;
  b.age += dt;
  b.flash = Math.max(0, b.flash - dt);
  // the spider and the urchin move themselves when they come down
  if (!["drop", "bite", "climb", "bounce", "float"].includes(b.mode)) b.y += (b.r + 65 - b.y) * Math.min(1, dt * 2);
  b.shownHealth = Math.max(b.health, b.shownHealth - b.maxHealth * 0.25 * dt);
  const fury = 1 + (b.phase - 1) * 0.2;
  b.timer -= dt;
  if (b.type === "flower") {
    updateFlower(b, dt, fury);
    return;
  }
  if (b.type === "frog") {
    updateFrog(b, dt, fury);
    return;
  }
  if (b.type === "kraken") {
    updateKraken(b, dt, fury);
    return;
  }
  if (b.type === "rex") {
    updateRex(b, dt, fury);
    return;
  }
  const update = { icedragon: updateIceDragon, spider: updateSpider, ghostship: updateGhostShip, urchin: updateUrchin }[b.type];
  if (update) {
    update(b, dt, fury);
    return;
  }

  if (b.mode === "rest") {
    // drifts side to side, and stands still to use its lasers
    b.sway += dt * 0.7 * fury;
    b.x = W / 2 + Math.sin(b.sway) * (W / 2 - b.r - 15);
    b.shotTimer -= dt;
    b.reload = b.shotTimer;
    if (b.shotTimer <= 0) {
      // each phase adds an attack to the rotation
      BOSS_ATTACKS[b.attack % b.phase](b);
      b.attack += 1;
      sound.play("cyclops");
      b.shotTimer = 1.4 / fury;
    }
    if (b.timer <= 0) {
      b.mode = "charge";
      b.timer = CHARGE_SECONDS;
      b.beams = beamCount(b);
      turnAim(b, Math.PI);
      sound.play("charge");
    }
  } else if (b.mode === "charge") {
    // follows the ship, then locks on for the last moment so it can be dodged
    if (b.timer > 0.45) turnAim(b, 2 * dt);
    if (b.timer <= 0) {
      b.mode = "beam";
      b.timer = BEAM_SECONDS;
      shake(BEAM_SECONDS);
      sound.play("beam");
    }
  } else {
    turnAim(b, Math.min(0.35, 0.08 + b.rank * 0.05) * dt);
    if (b.timer <= 0) {
      b.mode = "rest";
      b.timer = Math.max(2, 3.6 - b.rank * 0.2) / fury;
      b.shotTimer = 0.7;
    }
  }
}

// a breather for the player (shots cleared, ammo and a heart), then it fights harder
function angerBoss(phase) {
  boss.phase = phase;
  shots = [];
  healOne();
  addCrate(boss.x - 70, boss.y);
  addCrate(boss.x + 70, boss.y);
  burst(boss.x, boss.y, "#ff1744");
  burst(boss.x, boss.y, "#ffd60a");
  boss.shotTimer = 1.4;
  bannerTime = BANNER_SECONDS;
  bannerText = phase === 2 ? "Now it's angry!" : "IT'S FURIOUS!";
  shake(0.8);
  sound.play("roar");
  sound.setFury(phase);
}

function damageBoss(x, y, power) {
  boss.health -= boss.mode === "hot" ? power * 2 : power;
  boss.flash = 0.08;
  burst(x, y, "#fff");
  sound.play("crack");
  if (boss.health > 0) {
    const left = boss.health / boss.maxHealth;
    const phase = left > 0.66 ? 1 : left > 0.33 ? 2 : 3;
    if (phase > boss.phase) angerBoss(phase);
    return;
  }
  shake(1.2);
  for (let i = 0; i < 12; i++) {
    burst(
      boss.x + rand(-1, 1) * boss.r,
      boss.y + rand(-1, 1) * boss.r,
      i % 2 ? "#ffd60a" : boss.color
    );
  }
  addCrate(boss.x, boss.y);
  dropTokens(boss.x, boss.y, BOSS_TOKENS);
  const beaten = boss.type;
  boss = null;
  shots = [];
  healOne(); // one heart back for winning
  sound.play("boom");
  addScore(100);
  startWarp(beaten);
}

function addAsteroid(x, y, r, vx, vy, iron = false) {
  const points = Array.from({ length: 11 }, (_, i) => {
    const angle = (i / 11) * Math.PI * 2;
    const dist = r * rand(0.82, 1.12);
    return { x: Math.cos(angle) * dist, y: Math.sin(angle) * dist };
  });
  asteroids.push({
    x,
    y,
    r,
    vx,
    vy,
    angle: rand(0, Math.PI * 2),
    spin: rand(-1.8, 1.8),
    points,
    iron,
    armor: IRON_ARMOR,
  });
}

function spawnAsteroid() {
  const iron = Math.random() < ironChance();
  const r = iron ? rand(26, 40) : rand(16, 44);
  // some are aimed at the ship, so sitting still in a corner doesn't work
  const x = Math.random() < 0.3 ? ship.x : rand(0, W);
  const vy = rand(150, 240) * lerp(1, 1.6, difficulty()) * speedScale();
  addAsteroid(x, -r * 1.2, r, rand(-40, 40), vy, iron);
}

function fire() {
  reload = FIRE_SECONDS;
  if (ammo === 0) {
    sound.play("empty");
    return;
  }
  if (!developing) ammo -= 1;
  // one ammo fires every barrel at once
  const barrels = [[0], [-11, 11], [-18, 0, 18]][Math.min(2, owned.guns)];
  const power = owned.guns === 3 ? 2 : 1;
  for (const side of barrels) {
    const vx = barrels.length === 3 ? side * 4 : 0;
    lasers.push({ x: ship.x + side, y: ship.y - 40 + Math.abs(side), r: drag && drag.touch ? 9 : 6, vx, vy: -800, power });
  }
  sound.play("laser");
}

function addCrate(x, y) {
  crates.push({ x: clamp(x, 40, W - 40), y, r: 20, vx: 0, vy: 165, gold: Math.random() < GOLD_CRATE_CHANCE });
}

function dropTokens(x, y, count) {
  for (let i = 0; i < count; i++) {
    const spread = count > 1 ? 90 : 0;
    coins.push({
      x: clamp(x + rand(-spread, spread), 24, W - 24),
      y: y + rand(-spread, spread) * 0.6,
      r: 23,
      vx: 0,
      vy: rand(140, 180),
    });
  }
}

function saveTokens() {
  localStorage.setItem("spaceTokens", String(tokens));
}

function addHeart(x, y) {
  hearts.push({ x: clamp(x, 40, W - 40), y, r: 20, vx: 0, vy: 150, gold: Math.random() < GOLD_HEART_CHANCE });
}

// big asteroids split in two, small ones are gone
function breakAsteroid(a) {
  asteroids.splice(asteroids.indexOf(a), 1);
  if (a.iron) {
    burst(a.x, a.y, "#ff5400");
    sound.play("boom");
    addScore(10);
    dropTokens(a.x, a.y, 3);
    return;
  }
  burst(a.x, a.y, "#c9b8a8");
  sound.play("crack");
  addScore(2);
  if (Math.random() < TOKEN_CHANCE) dropTokens(a.x, a.y, 1);
  if (a.r < 28) return;
  for (const side of [-1, 1]) {
    addAsteroid(a.x + side * a.r * 0.5, a.y, a.r * 0.58, side * rand(70, 120), a.vy * 0.9);
  }
}

function shootAsteroid(a, power) {
  if (a.iron) {
    a.armor -= power;
    if (a.armor > 0) {
      burst(a.x, a.y + a.r, "#ff9e00");
      sound.play("clang");
      return;
    }
  }
  breakAsteroid(a);
}

// every evolution makes them tougher
function monsterHealth(m) {
  return 1 + monsterForm() + (m.kind === "dragon" ? 1 : 0) + owned.ship + Math.min(10, Math.floor(veteran() / 2));
}

// levels past the last form: monsters keep gaining health and firing faster
function veteran() {
  return Math.max(0, level - MAX_FORM);
}

const monsterEye = (m) => ({ x: m.x, y: m.y - m.r * 0.2 });

// returns true while the monster is busy with its laser
function updateEyeLaser(m, dt) {
  if (level < EYE_LASER_LEVEL) return false;
  const eye = monsterEye(m);
  const want = Math.atan2(ship.y - eye.y, ship.x - eye.x);
  if (!m.laser) {
    m.laserWait = (m.laserWait ?? rand(2, 4)) - dt;
    const atOnce = level < 13 ? 1 : 2;
    if (m.laserWait > 0 || monsters.filter((t) => t.laser).length >= atOnce) return false;
    m.laser = { aim: want, time: EYE_WARN_SECONDS, firing: false };
    sound.play("eyeCharge");
    return true;
  }
  const laser = m.laser;
  laser.time -= dt;
  if (!laser.firing) {
    if (laser.time > EYE_LOCK_SECONDS) laser.aim = want;
    if (laser.time <= 0) {
      laser.firing = true;
      laser.time = EYE_BEAM_SECONDS;
      sound.play("eyeBeam");
    }
    return true;
  }
  const dx = ship.x - eye.x;
  const dy = ship.y - eye.y;
  const along = dx * Math.cos(laser.aim) + dy * Math.sin(laser.aim);
  const across = Math.abs(dy * Math.cos(laser.aim) - dx * Math.sin(laser.aim));
  if (ship.safe === 0 && along > 0 && across < 7 + SHIP_R * 0.7) hitShip();
  if (laser.time <= 0) {
    m.laser = null;
    m.laserWait = rand(3.2, 5) / (1 + Math.min(0.5, veteran() * 0.03));
  }
  return true;
}

function damageMonster(m, power) {
  m.damage += power;
  burst(m.x, m.y, MONSTERS[m.kind].colors[monsterForm() - 1]);
  if (m.damage < monsterHealth(m)) {
    sound.play("crack");
    return;
  }
  monsters.splice(monsters.indexOf(m), 1);
  burst(m.x, m.y, "#ffd60a");
  sound.play("boom");
  addScore(10);
  addCrate(m.x, m.y);
  if (lives < maxLives() && Math.random() < MONSTER_HEART_CHANCE) addHeart(m.x - 50, m.y);
  dropTokens(clamp(m.x + 45, 24, W - 24), m.y, 1);
}

function spawnMonster() {
  const fromLeft = Math.random() < 0.5;
  // kinds not seen yet come first, then it's random
  const unlocked = Object.keys(MONSTERS).filter((k) => MONSTERS[k].level <= level);
  const kind = newKinds.shift() || unlocked[Math.floor(Math.random() * unlocked.length)];
  const { r, speed } = MONSTERS[kind];
  monsters.push({
    kind,
    x: fromLeft ? W * 0.25 : W * 0.75,
    y: -r * 2,
    r,
    homeY: rand(70, H * 0.23),
    vx: (fromLeft ? 1 : -1) * speed * rand(0.8, 1.2),
    age: 0,
    stay: rand(9, 13),
    damage: 0,
    reload: 1.8,
  });
}

function addShot(m, angle, kindSpeed, color, extra) {
  const speed = lerp(220, 320, difficulty()) * speedScale() * kindSpeed;
  shots.push({
    x: m.x,
    y: m.y + 12,
    r: SHOT_R,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    color,
    ...extra,
  });
}

function fan(m, count, gap, color) {
  const aim = Math.atan2(ship.y - m.y, ship.x - m.x);
  for (let i = 0; i < count; i++) addShot(m, aim + (i - (count - 1) / 2) * gap, 1, color);
}

// turn a homing shot toward the ship, at a limited rate so it can be dodged
function steer(shot, dt) {
  shot.homing -= dt;
  const speed = Math.hypot(shot.vx, shot.vy);
  const now = Math.atan2(shot.vy, shot.vx);
  const want = Math.atan2(ship.y - shot.y, ship.x - shot.x);
  const diff = Math.atan2(Math.sin(want - now), Math.cos(want - now));
  const angle = now + clamp(diff, -1.3 * dt, 1.3 * dt);
  shot.vx = Math.cos(angle) * speed;
  shot.vy = Math.sin(angle) * speed;
}

function burst(x, y, color) {
  for (let i = 0; i < 26; i++) {
    const angle = rand(0, Math.PI * 2);
    const speed = rand(40, 260);
    sparks.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: rand(0.3, 0.8),
      color,
    });
  }
}

function hitShip() {
  if (shielded) {
    // the shield takes this one
    shielded = false;
    ship.safe = 1;
    burst(ship.x, ship.y, "#48cae4");
    sound.play("shieldPop");
    return;
  }
  if (!developing) lives -= 1;
  ship.safe = SAFE_SECONDS;
  burst(ship.x, ship.y, "#ffb703");
  sound.play("hit");
  updateScoreboard();
  if (lives === 0) gameOver();
}

function move(thing, dt) {
  thing.x += thing.vx * dt;
  thing.y += thing.vy * dt;
}

function placeShip(x, y) {
  if (inFrog()) return; // stuck to its tongue
  ship.x = clamp(x, 32, W - 32);
  ship.y = clamp(y, shipTop(), H - 42);
}

function update(dt) {
  flashTime = Math.max(0, flashTime - dt);
  for (const p of popUps) {
    p.y -= 45 * dt;
    p.life -= dt;
  }
  popUps = popUps.filter((p) => p.life > 0);
  if (warp) {
    updateWarp(dt);
    return;
  }
  elapsed += dt;
  bannerTime = Math.max(0, bannerTime - dt);
  shakeTime = Math.max(0, shakeTime - dt);
  backdropFade = Math.max(0, backdropFade - dt);
  // a boss level lasts until the boss is beaten
  if (!boss && !warp) levelTime += dt;
  if (levelTime >= LEVEL_SECONDS) levelUp();
  const hard = difficulty();
  const form = monsterForm();

  // ship
  let dx = held.has("right") - held.has("left");
  let dy = held.has("down") - held.has("up");
  if (dx && dy) {
    dx *= Math.SQRT1_2;
    dy *= Math.SQRT1_2;
  }
  const speed = shipSpeed();
  placeShip(ship.x + dx * speed * dt, ship.y + dy * speed * dt);
  ship.safe = Math.max(0, ship.safe - dt);
  slowTimer = Math.max(0, slowTimer - dt);
  reload = Math.max(0, reload - dt);
  if (reload === 0 && held.has("fire") && !inFrog()) fire();

  updateTrail(dt);

  // a legendary skin leaves glitter behind
  if (SKINS[skins.wearing].legendary && Math.random() < dt * 40) {
    sparks.push({
      x: ship.x + rand(-14, 14),
      y: ship.y + 40,
      vx: rand(-25, 25),
      vy: rand(120, 220),
      life: rand(0.4, 0.9),
      color: ["#ffd60a", "#caf0f8", "#c77dff", "#ffffff"][Math.floor(rand(0, 4))],
    });
  }

  // new arrivals (the wider the board, the more there are)
  asteroidTimer -= dt;
  if (asteroidTimer <= 0) {
    spawnAsteroid();
    asteroidTimer = lerp(0.9, 0.45, hard) * rand(0.7, 1.3) * (800 / W) ** 0.8 * (boss ? 2 : 1) / meteorRate();
  }
  if (!boss) monsterTimer -= dt;
  if (monsterTimer <= 0) {
    const maxMonsters = Math.min(W < 600 ? 2 : W < 1100 ? 3 : 4, 1 + Math.floor(level / 2));
    if (monsters.length < maxMonsters) spawnMonster();
    monsterTimer = lerp(4, 2.5, hard) / tuning();
  }

  if (ammo <= (boss ? 20 : LOW_AMMO) && crates.length === 0) {
    crateTimer -= dt;
    if (crateTimer <= 0) {
      addCrate(rand(0, W), -20);
      crateTimer = 2.5;
    }
  }

  if (boss) {
    shieldTimer -= dt;
    if (shieldTimer <= 0) {
      shields.push({ x: rand(40, W - 40), y: -20, r: 20, vx: 0, vy: 150 });
      shieldTimer = SHIELD_SECONDS;
    }
  }

  // hearts float in too, but only while some are missing
  if (lives < maxLives() && hearts.length === 0) {
    heartTimer -= dt;
    if (heartTimer <= 0) {
      addHeart(rand(0, W), -20);
      heartTimer = boss ? BOSS_HEART_SECONDS : HEART_SECONDS;
    }
  }

  for (const a of asteroids) {
    move(a, dt);
    a.angle += a.spin * dt;
  }

  for (const m of monsters) {
    m.age += dt;
    m.r = MONSTERS[m.kind].r * (1 + 0.08 * (form - 1));
    if (m.age > m.stay) {
      m.laser = null;
      m.y -= 160 * dt; // gives up and flies off
      continue;
    }
    if (updateEyeLaser(m, dt)) continue; // hovers while it fires
    const swoop = m.kind === "bat" ? Math.sin(m.age * 3) * 45 : 0;
    m.y += (m.homeY + swoop - m.y) * Math.min(1, dt * 2.5);
    m.x += m.vx * dt;
    if (m.x < m.r + 10) m.vx = Math.abs(m.vx);
    if (m.x > W - m.r - 10) m.vx = -Math.abs(m.vx);
    m.reload -= dt;
    if (m.reload <= 0) {
      MONSTERS[m.kind].shoot(m, form);
      sound.play(m.kind);
      m.reload = lerp(1.9, 1.3, hard) * MONSTERS[m.kind].reload * rand(0.85, 1.2) / tuning() / (1 + owned.ship * 0.04 + Math.min(0.4, veteran() * 0.02));
    }
  }

  if (boss) updateBoss(dt);
  if (!running) return; // the boss took the last heart

  for (const s of shots) {
    if (s.homing > 0) steer(s, dt);
    move(s, dt);
  }
  for (const s of sparks) {
    move(s, dt);
    s.life -= dt;
  }
  sparks = sparks.filter((s) => s.life > 0);

  updateSpikes(dt);
  for (const a of asteroids.filter((t) => t.bounced)) updateLaunched(a, dt);

  // your shots
  for (const laser of lasers) {
    move(laser, dt);
    const m = monsters.find((t) => touching(t, laser));
    const hitBoss = !m && boss && !hidden(boss) && touching(boss, laser);
    const a = !m && !hitBoss && asteroids.find((t) => !t.bounced && touching(t, laser));
    if (m) damageMonster(m, laser.power);
    if (a) shootAsteroid(a, laser.power);
    if (hitBoss) damageBoss(laser.x, laser.y, laser.power);
    laser.used = Boolean(m || hitBoss || a);
  }
  lasers = lasers.filter((l) => !l.used && l.y > -20);

  // ammo crates
  for (const c of crates) {
    move(c, dt);
    // easier to grab than a hit is to take
    c.taken = Math.hypot(c.x - ship.x, c.y - ship.y) < c.r + 38;
    if (c.taken) {
      takeCrate(c);
    }
  }
  crates = crates.filter((c) => !c.taken && c.y < H + 30);

  for (const p of shields) {
    move(p, dt);
    p.taken = Math.hypot(p.x - ship.x, p.y - ship.y) < p.r + 38;
    if (p.taken) {
      shielded = true;
      sound.play("shield");
    }
  }
  shields = shields.filter((p) => !p.taken && p.y < H + 30);

  for (const h of hearts) {
    move(h, dt);
    h.taken = Math.hypot(h.x - ship.x, h.y - ship.y) < h.r + 38;
    if (h.taken) {
      takeHeart(h);
    }
  }
  hearts = hearts.filter((h) => !h.taken && h.y < H + 30);

  for (const c of coins) {
    move(c, dt);
    c.taken = Math.hypot(c.x - ship.x, c.y - ship.y) < c.r + 38;
    if (c.taken) {
      takeCoin();
    }
  }
  coins = coins.filter((c) => !c.taken && c.y < H + 20);

  // hits: whatever struck the ship is used up
  if (ship.safe === 0 && boss && boss.mode === "beam" && beamHitsShip(boss)) {
    hitShip();
    if (!running) return;
  }
  if (ship.safe === 0) {
    const hurts = (t) => !t.bounced && touching(t, ship);
    const list = [asteroids, shots].find((l) => l.some(hurts));
    if (list) {
      const [hit] = list.splice(list.findIndex(hurts), 1);
      if (hit.look === "web" && !shielded) slowShip("STUCK!");
      else hitShip();
      if (!running) return;
    }
  }

  // points for everything you got past
  const asteroidsLeft = asteroids.filter((a) => a.y < H + a.r * 1.2);
  const monstersLeft = monsters.filter((m) => m.age <= m.stay || m.y > -m.r * 2);
  const points =
    asteroids.length - asteroidsLeft.length + 5 * (monsters.length - monstersLeft.length);
  if (monstersLeft.length < monsters.length) sound.play("outlasted");
  asteroids = asteroidsLeft;
  monsters = monstersLeft;
  shots = shots.filter((s) => s.x > -20 && s.x < W + 20 && s.y > -20 && s.y < H + 20);
  if (points) addScore(points);
}

function gameOver() {
  running = false;
  boardArea.classList.remove("playing");
  sound.stopMusic();
  sound.play("gameOver");
  if (score > best && !practicing()) {
    best = score;
    localStorage.setItem("spaceBest", String(best));
    overlayTitle.textContent = username ? `New Best Score, ${username}! 🎉` : "New Best Score! 🎉";
  } else {
    overlayTitle.textContent = username ? `Nice flying, ${username}!` : "Game Over";
  }
  updateScoreboard();
  const seconds = Math.floor(elapsed);
  const eaten = inFrog() ? "The Space Frog ate you! " : "";
  overlayMsg.textContent = `${eaten}You reached ${levelName(level)}, scored ${score}, and survived ${seconds} second${seconds === 1 ? "" : "s"}. You found ${tokensFound} token${tokensFound === 1 ? "" : "s"}.`;
  showTokens();
  showContinue();
  overlay.classList.add("show");
}

function frame(now) {
  if (!running) return;
  // cap the step so returning from another tab doesn't jump the game ahead
  const dt = lastFrame === null ? 0 : Math.min(0.04, (now - lastFrame) / 1000);
  lastFrame = now;
  update(dt);
  draw();
  if (running) requestAnimationFrame(frame);
}

// ---------- drawing ----------

function drawStars() {
  ctx.fillStyle = STAR_COLORS[(galaxyOf(level || START_LEVEL) - 1) % STAR_COLORS.length];
  for (const s of stars) {
    ctx.globalAlpha = 0.25 + s.size * 0.25;
    const y = (s.y + (elapsed || 0) * s.size * 28) % H;
    ctx.fillRect(s.x * W, y, s.size, s.size);
  }
  ctx.globalAlpha = 1;
}

function drawAsteroid(a) {
  if (a.bounced) {
    // glowing trail
    for (let i = 3; i > 0; i--) {
      ctx.globalAlpha = 0.3 - i * 0.07;
      dot(a.x - a.vx * i * 0.03, a.y - a.vy * i * 0.03, a.r * (1.15 - i * 0.12), "#00e5ff");
    }
    ctx.globalAlpha = 1;
  }
  ctx.save();
  ctx.translate(a.x, a.y);
  ctx.rotate(a.angle);
  ctx.beginPath();
  for (const p of a.points) ctx.lineTo(p.x, p.y);
  ctx.closePath();
  ctx.fillStyle = a.iron ? "#2b2d42" : "#8d7b6c";
  ctx.fill();
  ctx.lineWidth = a.iron ? 4 : 3;
  ctx.strokeStyle = a.iron ? "#ff5400" : a.bounced ? "#00e5ff" : "#5c4f45";
  ctx.stroke();
  if (a.iron) {
    // molten cracks, brighter as the armor goes
    ctx.lineWidth = 2 + (1 - a.armor / IRON_ARMOR) * 4;
    ctx.strokeStyle = "#ff9e00";
    ctx.beginPath();
    for (const [x, y, x2, y2, x3, y3] of [
      [-0.7, -0.3, -0.15, -0.1, 0.1, -0.65],
      [-0.15, -0.1, 0.15, 0.35, 0.7, 0.25],
      [0.15, 0.35, -0.1, 0.5, -0.25, 0.8],
    ]) {
      ctx.moveTo(x * a.r, y * a.r);
      ctx.lineTo(x2 * a.r, y2 * a.r);
      ctx.lineTo(x3 * a.r, y3 * a.r);
    }
    ctx.stroke();
    ctx.restore();
    return;
  }
  ctx.fillStyle = "#6f6055";
  for (const [x, y, r] of [[-0.35, -0.25, 0.22], [0.35, 0.1, 0.17], [-0.1, 0.45, 0.13]]) {
    ctx.beginPath();
    ctx.arc(x * a.r, y * a.r, r * a.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function dot(x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function shape(color, ...points) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fill();
}

// an eye that watches the ship; from form 3 on it gets an angry brow
function drawEye(m, x, y, r, form) {
  dot(x, y, r, form >= MAX_FORM ? "#ffe066" : "#fff");
  const look = Math.atan2(ship.y - m.y, ship.x - m.x);
  dot(x + Math.cos(look) * r * 0.4, y + Math.sin(look) * r * 0.4, r * 0.48, "#1a1a2e");
  if (form >= 3) {
    const tilt = x === 0 ? 0 : Math.sign(x) * r * 0.45;
    ctx.strokeStyle = "#1a1a2e";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x - r, y - r * 0.75 + tilt);
    ctx.lineTo(x + r, y - r * 0.75 - tilt);
    ctx.stroke();
  }
}

// opens and glows just before it shoots; fangs from form 2 on
function drawMouth(m, y, w, form) {
  const aboutToShoot = m.reload < 0.45 && m.age <= m.stay;
  const h = w * (aboutToShoot ? 0.65 : 0.3);
  ctx.fillStyle = aboutToShoot ? "#ff4d6d" : "#1a1a2e";
  ctx.beginPath();
  ctx.ellipse(0, y, w, h, 0, 0, Math.PI * 2);
  ctx.fill();
  if (form >= 2) {
    for (const side of [-1, 1]) {
      const x = side * w * 0.5;
      shape("#fff", [x - 3, y - h * 0.7], [x + 3, y - h * 0.7], [x, y + w * 0.45]);
    }
  }
}

function drawHorns(r, size, color) {
  for (const side of [-1, 1]) {
    shape(
      color,
      [side * r * 0.8, -r * 0.5],
      [side * r * (0.8 + size * 0.25), -r * (0.7 + size * 0.6)],
      [side * r * 0.3, -r * 0.85]
    );
  }
}

function drawWings(r, flap, color) {
  for (const side of [-1, 1]) {
    shape(
      color,
      [side * r * 0.5, -r * 0.3],
      [side * r * 1.5, -r * (0.9 + flap)],
      [side * r * 2.2, r * (0.1 - flap)],
      [side * r * 1.6, r * 0.1],
      [side * r * 1.2, r * 0.6],
      [side * r * 0.9, r * 0.2],
      [side * r * 0.4, r * 0.5]
    );
  }
}

const DRAW_BODY = {
  cyclops(m, r, form, color) {
    drawHorns(r, 0.8 + form * 0.15, "#ffe8b0");
    dot(0, 0, r, color);
    ctx.strokeStyle = color;
    ctx.lineWidth = 9;
    ctx.lineCap = "round";
    const legs = form >= 3 ? [-1, -0.35, 0.35, 1] : [-1, 0, 1];
    for (const i of legs) {
      const wiggle = Math.sin(m.age * 6 + i) * 6;
      ctx.beginPath();
      ctx.moveTo(i * r * 0.6, r * 0.6);
      ctx.quadraticCurveTo(i * r * 0.6 - wiggle, r * 1.1, i * r * 0.7 + wiggle, r * 1.45);
      ctx.stroke();
    }
    drawEye(m, 0, -r * 0.2, r * 0.42, form);
    if (form >= 4) {
      // grows two more eyes
      drawEye(m, -r * 0.66, -r * 0.1, r * 0.2, 1);
      drawEye(m, r * 0.66, -r * 0.1, r * 0.2, 1);
    }
    drawMouth(m, r * 0.52, r * 0.36, form);
  },

  bat(m, r, form, color) {
    drawWings(r * (0.9 + form * 0.06), Math.sin(m.age * 14) * 0.45, color);
    for (const side of [-1, 1]) {
      shape(color, [side * r * 0.2, -r * 0.8], [side * r * 0.8, -r * 1.6], [side * r * 0.95, -r * 0.3]);
    }
    dot(0, 0, r, color);
    drawEye(m, -r * 0.4, -r * 0.2, r * 0.28, form);
    drawEye(m, r * 0.4, -r * 0.2, r * 0.28, form);
    drawMouth(m, r * 0.42, r * 0.32, Math.max(2, form));
  },

  ghost(m, r, form, color) {
    ctx.globalAlpha = 0.8 + Math.sin(m.age * 2) * 0.15;
    if (form >= 4) drawHorns(r, 1.2, "#ff4d6d");
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, -r * 0.1, r, Math.PI, 0);
    const wave = Math.sin(m.age * 5) * 4;
    ctx.lineTo(r, r * 1.2 + wave);
    ctx.lineTo(r * 0.5, r * 0.85);
    ctx.lineTo(0, r * 1.3 - wave);
    ctx.lineTo(-r * 0.5, r * 0.85);
    ctx.lineTo(-r, r * 1.2 + wave);
    ctx.closePath();
    ctx.fill();
    drawEye(m, -r * 0.4, -r * 0.2, r * 0.27, form);
    drawEye(m, r * 0.4, -r * 0.2, r * 0.27, form);
    drawMouth(m, r * 0.42, r * 0.28, form);
  },

  dragon(m, r, form, color) {
    drawWings(r, Math.sin(m.age * 6) * 0.3, form >= 4 ? "#7a1f1f" : "#344e41");
    drawHorns(r, 0.7 + form * 0.2, "#ffe8b0");
    dot(0, 0, r, color);
    // snout
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, r * 0.65, r * 0.68, r * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    dot(-r * 0.22, r * 0.38, r * 0.08, "#1a1a2e");
    dot(r * 0.22, r * 0.38, r * 0.08, "#1a1a2e");
    drawEye(m, -r * 0.42, -r * 0.25, r * 0.25, form);
    drawEye(m, r * 0.42, -r * 0.25, r * 0.25, form);
    drawMouth(m, r * 0.78, r * 0.4, form);
  },
};

// drawn from the monster's own center
function drawEyeLaser(m) {
  const { aim, time, firing } = m.laser;
  const y = -m.r * 0.2;
  const eyes = m.kind === "cyclops" ? [0] : [-m.r * 0.4, m.r * 0.4];
  // both eyes meet at one beam a little way out
  const meet = { x: Math.cos(aim) * m.r * 1.6, y: y + Math.sin(aim) * m.r * 1.6 };
  const beam = (width, color) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const x of eyes) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(meet.x, meet.y);
      ctx.lineTo(meet.x + Math.cos(aim) * 1800, meet.y + Math.sin(aim) * 1800);
      ctx.stroke();
    }
  };
  if (firing) {
    beam(24, "rgba(255, 0, 60, 0.25)");
    beam(13, "#ff1744");
    beam(5, "#fff");
  } else {
    beam(2.5, time <= EYE_LOCK_SECONDS ? "rgba(255, 23, 68, 0.9)" : "rgba(255, 23, 68, 0.4)");
  }
  for (const x of eyes) {
    dot(x, y, m.r * (firing ? 0.3 : 0.2), "#ff1744");
    dot(x, y, m.r * 0.11, "#fff");
  }
}

function drawMonster(m) {
  const form = m.form || monsterForm();
  const elite = !m.color && level >= EYE_LASER_LEVEL;
  const tier = Math.floor((level - EYE_LASER_LEVEL) / BOSS_EVERY) % ELITE_COLORS.length;
  const color = m.color || (elite ? ELITE_COLORS[tier] : MONSTERS[m.kind].colors[form - 1]);
  const r = m.r;
  ctx.save();
  ctx.translate(m.x, m.y);

  if (form >= MAX_FORM) {
    ctx.globalAlpha = 0.22 + Math.sin(m.age * 7) * 0.08;
    dot(0, 0, r * 1.75, "#ff4d00");
    ctx.globalAlpha = 1;
  }
  if (form >= 3) {
    // spikes
    const count = 12;
    for (let i = 0; i < count; i++) {
      ctx.save();
      ctx.rotate((i / count) * Math.PI * 2);
      shape(color, [-r * 0.2, -r * 0.9], [0, -r * 1.3], [r * 0.2, -r * 0.9]);
      ctx.restore();
    }
  }

  DRAW_BODY[m.kind](m, r, form, color);
  ctx.globalAlpha = 1;

  if (form >= MAX_FORM) {
    shape(
      "#ffd60a",
      [-r * 0.45, -r * 0.8],
      [-r * 0.55, -r * 1.4],
      [-r * 0.22, -r * 1.1],
      [0, -r * 1.5],
      [r * 0.22, -r * 1.1],
      [r * 0.55, -r * 1.4],
      [r * 0.45, -r * 0.8]
    );
  }
  if (m.laser) drawEyeLaser(m);
  if (m.damage > 0) {
    // health left
    const left = 1 - m.damage / monsterHealth(m);
    ctx.fillStyle = "#1a1a2e";
    ctx.fillRect(-r, -r * 1.75, r * 2, 7);
    ctx.fillStyle = "#80ed99";
    ctx.fillRect(-r + 1, -r * 1.75 + 1, (r * 2 - 2) * left, 5);
  }
  ctx.restore();
}

// ice, webs, cannonballs and ghosts instead of the usual glowing ball
function drawSpecialShot(s) {
  const { x, y, r } = s;
  if (s.look === "icicle") {
    shape("#0077b6", [x - r * 0.9, y - r * 1.8], [x + r * 0.9, y - r * 1.8], [x, y + r * 1.5]);
    shape(ICE, [x - r * 0.65, y - r * 1.6], [x + r * 0.65, y - r * 1.6], [x, y + r * 1.1]);
    shape("#fff", [x - r * 0.4, y - r * 1.5], [x - r * 0.05, y - r * 1.5], [x - r * 0.1, y + r * 0.3]);
  } else if (s.look === "spine") {
    const angle = Math.atan2(s.vy, s.vx);
    const at = (along, across) => [x + Math.cos(angle) * along - Math.sin(angle) * across, y + Math.sin(angle) * along + Math.cos(angle) * across];
    shape("#e6dcff", at(20, 0), at(-14, 6), at(-14, -6));
    shape(s.color, at(15, 0), at(-11, 3.6), at(-11, -3.6));
  } else if (s.look === "cannonball") {
    ctx.globalAlpha = 0.35;
    dot(x, y, r * 1.6, s.color);
    ctx.globalAlpha = 1;
    dot(x, y, r, "#0b525b");
    dot(x, y, r * 0.78, "#14746f");
    dot(x - r * 0.3, y - r * 0.3, r * 0.26, "#e0fbfc");
  } else if (s.look === "web") {
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const angle = elapsed * 3 + (i / 6) * Math.PI * 2;
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(angle) * r * 1.2, y + Math.sin(angle) * r * 1.2);
    }
    for (const ring of [0.5, 0.95]) {
      for (let i = 0; i <= 6; i++) {
        const angle = elapsed * 3 + (i / 6) * Math.PI * 2;
        ctx[i ? "lineTo" : "moveTo"](x + Math.cos(angle) * r * ring, y + Math.sin(angle) * r * ring);
      }
    }
    ctx.stroke();
  } else {
    // a little ghost
    ctx.globalAlpha = 0.85;
    dot(x, y - r * 0.2, r, s.color);
    for (const side of [-0.65, 0, 0.65]) dot(x + side * r, y + r * (0.75 + Math.sin(elapsed * 10 + side * 4) * 0.12), r * 0.36, s.color);
    ctx.fillStyle = s.color;
    ctx.fillRect(x - r, y - r * 0.2, r * 2, r * 0.95);
    ctx.globalAlpha = 1;
    for (const side of [-1, 1]) dot(x + side * r * 0.36, y - r * 0.2, r * 0.2, "#1a1a2e");
    dot(x, y + r * 0.28, r * 0.17, "#1a1a2e");
  }
}

function drawShot(s) {
  if (s.look) {
    drawSpecialShot(s);
    return;
  }
  ctx.globalAlpha = 0.35;
  dot(s.x, s.y, s.r * 2, s.color);
  ctx.globalAlpha = 1;
  dot(s.x, s.y, s.r, s.color);
  dot(s.x, s.y, s.r * 0.45, "#fff");
}

function drawFlower(b) {
  const r = b.r;
  const glow = b.mode === "gather" ? 1 - b.timer / GATHER_SECONDS : b.mode === "bloom" ? 1 : 0;
  const petals = 10;
  const spin = b.age * (0.35 + b.phase * 0.15) + (b.mode === "bloom" ? b.age * 1.2 : 0);
  const [petal, edge] = [["#ffd60a", "#f5a300"], ["#ff9e00", "#e85d04"], ["#f03a17", "#9d0208"]][b.phase - 1];
  ctx.save();
  ctx.translate(b.x, b.y);

  // aura
  ctx.globalAlpha = 0.14 + glow * 0.18 + Math.sin(b.age * 5) * 0.03;
  dot(0, 0, r * 1.3, petal);
  ctx.globalAlpha = 1;

  // thorny stem that sways, with two leaves
  const bend = Math.sin(b.age * 2) * r * 0.2;
  ctx.strokeStyle = "#2d6a4f";
  ctx.lineWidth = r * 0.15;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, r * 0.5);
  ctx.quadraticCurveTo(bend, r * 1.05, -bend, r * 1.5);
  ctx.stroke();
  for (const side of [-1, 1]) {
    ctx.fillStyle = "#40916c";
    ctx.beginPath();
    ctx.ellipse(side * r * 0.27, r * 1.24, r * 0.27, r * 0.1, side * -0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // a back row of petals peeking out between the front ones
  for (let i = 0; i < petals; i++) {
    ctx.save();
    ctx.rotate(spin + ((i + 0.5) / petals) * Math.PI * 2);
    ctx.fillStyle = edge;
    ctx.beginPath();
    ctx.moveTo(-r * 0.15, -r * 0.45);
    ctx.quadraticCurveTo(-r * 0.26, -r * 0.85, 0, -r * 1.12);
    ctx.quadraticCurveTo(r * 0.26, -r * 0.85, r * 0.15, -r * 0.45);
    ctx.fill();
    ctx.restore();
  }

  // the front petals, each holding a laser ball
  for (let i = 0; i < petals; i++) {
    ctx.save();
    ctx.rotate(spin + (i / petals) * Math.PI * 2);
    ctx.fillStyle = petal;
    ctx.strokeStyle = edge;
    ctx.lineWidth = r * 0.02;
    ctx.beginPath();
    ctx.moveTo(-r * 0.15, -r * 0.4);
    ctx.quadraticCurveTo(-r * 0.3, -r * 0.8, 0, -r * 1.1);
    ctx.quadraticCurveTo(r * 0.3, -r * 0.8, r * 0.15, -r * 0.4);
    ctx.fill();
    ctx.stroke();
    const ball = i % 2 ? BAT_BALL : GHOST_BALL;
    ctx.globalAlpha = 0.35;
    dot(0, -r * 0.84, r * (0.1 + glow * 0.1), ball);
    ctx.globalAlpha = 1;
    dot(0, -r * 0.84, r * (0.055 + glow * 0.045), ball);
    ctx.restore();
  }

  // face
  dot(0, 0, r * 0.52, "#4a2511");
  dot(0, 0, r * 0.47, "#7f4f24");
  // seeds, in the spiral real sunflowers have
  for (let i = 8; i < 90; i++) {
    const dist = r * 0.049 * Math.sqrt(i);
    dot(Math.cos(i * 2.39996) * dist, Math.sin(i * 2.39996) * dist, r * 0.017, i % 2 ? "#4a2511" : "#b08030");
  }
  for (const side of [-1, 1]) drawEye(b, side * r * 0.19, -r * 0.1, r * 0.13, MAX_FORM);
  ctx.fillStyle = "#1f0a03";
  ctx.beginPath();
  ctx.ellipse(0, r * 0.22, r * 0.23, r * (0.1 + glow * 0.07), 0, 0, Math.PI * 2);
  ctx.fill();
  for (const x of [-0.13, -0.04, 0.05, 0.14]) {
    shape("#fff", [(x - 0.04) * r, r * 0.13], [(x + 0.04) * r, r * 0.13], [x * r, r * 0.23]);
  }

  // astronaut helmet: a glass bubble, a white collar, ear pads and an antenna
  ctx.fillStyle = "rgba(173, 232, 244, 0.2)";
  ctx.strokeStyle = "#f8f9fa";
  ctx.lineWidth = r * 0.075;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  for (const side of [-1, 1]) {
    ctx.fillStyle = "#ced4da";
    ctx.beginPath();
    ctx.roundRect(side * r * 0.66 - r * 0.08, -r * 0.15, r * 0.16, r * 0.3, r * 0.05);
    ctx.fill();
  }
  ctx.fillStyle = "#f8f9fa";
  ctx.beginPath();
  ctx.roundRect(-r * 0.42, r * 0.5, r * 0.84, r * 0.17, r * 0.07);
  ctx.fill();
  dot(-r * 0.2, r * 0.585, r * 0.04, "#ff1744");
  dot(0, r * 0.585, r * 0.04, "#ffd60a");
  dot(r * 0.2, r * 0.585, r * 0.04, "#38b000");
  ctx.strokeStyle = "#f8f9fa";
  ctx.lineWidth = r * 0.04;
  ctx.beginPath();
  ctx.moveTo(r * 0.3, -r * 0.55);
  ctx.lineTo(r * 0.42, -r * 0.82);
  ctx.stroke();
  dot(r * 0.42, -r * 0.84, r * 0.06, Math.sin(b.age * 8) > 0 ? "#ff1744" : "#7a0016");
  // shine on the glass
  ctx.strokeStyle = "rgba(255, 255, 255, 0.75)";
  ctx.lineWidth = r * 0.05;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.5, Math.PI * 1.1, Math.PI * 1.38);
  ctx.stroke();

  if (b.flash > 0) {
    ctx.globalAlpha = 0.45;
    dot(0, 0, r, "#fff");
  }
  ctx.restore();
}

const FROG_DOTS = [
  // x, y, size, on the body
  [-0.72, 0.42, 0.1], [0.74, 0.4, 0.11], [-0.5, 0.72, 0.08], [0.48, 0.74, 0.09], [-0.86, 0.12, 0.07],
  [0.88, 0.1, 0.06], [-0.2, -0.42, 0.09], [0.14, -0.5, 0.07], [0.3, -0.3, 0.06], [-0.42, -0.22, 0.06],
  [0, -0.26, 0.05], [-0.68, -0.12, 0.08], [0.66, -0.14, 0.08],
];

function drawFrog(b) {
  const r = b.r;
  const leap = b.leap || 0;
  const chewing = b.mode === "chew";
  const open = ["aim", "lick", "back", "pull"].includes(b.mode) ? 1 : b.mode === "spit" ? 0.7 : 0;
  const [skin, dark, belly] = [
    ["#38b000", "#1e6b00", "#b5e48c"],
    ["#2b9348", "#0b5d2a", "#d9ed92"],
    ["#007f5f", "#004b3a", "#eeef20"],
  ][b.phase - 1];
  const oval = (color, x, y, rx, ry, turn = 0) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x * r, y * r, rx * r, ry * r, turn, 0, Math.PI * 2);
    ctx.fill();
  };
  ctx.save();
  ctx.translate(b.x, b.y);

  // a flying lily pad with landing lights
  ctx.globalAlpha = 0.25;
  oval("#48cae4", 0, 1.16, 1.15, 0.24);
  ctx.globalAlpha = 1;
  oval("#14532d", 0, 1.04, 1.12, 0.22);
  oval("#40916c", 0, 0.98, 1.12, 0.2);
  for (let i = 0; i < 7; i++) {
    const x = (i - 3) * 0.31;
    const lit = Math.floor(b.age * 6) % 7 === i;
    dot(x * r, (1.15 - x * x * 0.1) * r, r * 0.045, lit ? "#fff" : "#ffd60a");
  }

  ctx.translate(0, -leap);
  // back legs, stretched out in a hop
  const stretch = leap / (r * 0.25);
  for (const side of [-1, 1]) {
    oval(dark, side * 0.78, 0.62 + stretch * 0.18, 0.36, 0.42, side * (0.5 - stretch * 0.4));
    oval(skin, side * 0.76, 0.58 + stretch * 0.18, 0.31, 0.37, side * (0.5 - stretch * 0.4));
    for (const toe of [-0.16, 0, 0.16]) oval(dark, side * 0.8 + toe, 0.97 + stretch * 0.2, 0.09, 0.07);
    dot(side * r * 0.86, (0.52 + stretch * 0.18) * r, r * 0.09, "#ffd60a");
  }

  // body, with puffed-out cheeks while it chews
  const munch = chewing ? Math.sin(b.age * 22) * 0.04 : 0;
  oval(dark, 0, 0.2, 0.97, 0.82);
  oval(skin, 0, 0.17, 0.93, 0.78);
  oval(belly, 0, 0.62, 0.55, 0.32);
  if (chewing) for (const side of [-1, 1]) oval(skin, side * 0.72, 0.28, 0.36 + munch, 0.3 - munch);

  // yellow dots
  for (const [x, y, size] of FROG_DOTS) {
    dot(x * r * 0.92, (y + 0.02) * r, size * r * 1.15, "#e0a800");
    dot(x * r * 0.92, y * r, size * r, "#ffd60a");
  }

  // big eyes on top, slit like a real frog's, following the ship
  const look = Math.atan2(ship.y - b.y, ship.x - b.x);
  for (const side of [-1, 1]) {
    const x = side * 0.5;
    const y = -0.58;
    dot(x * r, y * r, r * 0.31, dark);
    dot(x * r, y * r, r * 0.28, skin);
    dot(x * r, y * r, r * 0.21, b.phase === 3 ? "#ff8fa3" : "#fff3b0");
    oval("#1a1a2e", x + Math.cos(look) * 0.07, y + Math.sin(look) * 0.07, 0.13, 0.075);
    dot((x + Math.cos(look) * 0.07 - 0.05) * r, (y + Math.sin(look) * 0.07 - 0.03) * r, r * 0.025, "#fff");
    // lids: shut happily while it eats, stern otherwise
    if (chewing) {
      dot(x * r, y * r, r * 0.23, skin);
      ctx.strokeStyle = dark;
      ctx.lineWidth = r * 0.05;
      ctx.beginPath();
      ctx.arc(x * r, (y + 0.06) * r, r * 0.16, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      continue;
    }
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.arc(x * r, y * r, r * 0.23, Math.PI + side * -0.3 + 0.15, Math.PI * 2 + side * -0.3 - 0.15);
    ctx.fill();
  }
  for (const side of [-1, 1]) dot(side * r * 0.09, -r * 0.08, r * 0.025, dark);

  // mouth
  if (open) {
    oval(dark, 0, 0.24, 0.5, 0.29 * open);
    oval("#6a040f", 0, 0.25, 0.45, 0.24 * open);
  } else {
    ctx.strokeStyle = dark;
    ctx.lineWidth = r * 0.06;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-r * 0.62, r * 0.12);
    ctx.quadraticCurveTo(0, r * (0.46 + munch * 2), r * 0.62, r * 0.12);
    ctx.stroke();
  }

  if (b.flash > 0) {
    ctx.globalAlpha = 0.4;
    oval("#fff", 0, 0.17, 0.95, 0.82);
  }
  ctx.restore();
  drawTongue(b);
}

function drawTongue(b) {
  const mouth = mouthOf(b);
  if (b.mode === "aim") {
    // where it's about to go, brighter once it has locked on
    const locked = b.timer <= TONGUE_LOCK_SECONDS;
    ctx.save();
    ctx.strokeStyle = locked ? "#ff4d8d" : "rgba(255, 143, 178, 0.6)";
    ctx.lineWidth = locked ? 7 : 4;
    ctx.lineCap = "round";
    ctx.setLineDash([4, 18]);
    ctx.lineDashOffset = -b.age * 80;
    ctx.beginPath();
    ctx.moveTo(mouth.x, mouth.y);
    ctx.lineTo(mouth.x + Math.cos(b.aim) * b.reach, mouth.y + Math.sin(b.aim) * b.reach);
    ctx.stroke();
    ctx.restore();
    dot(mouth.x, mouth.y + b.r * 0.08, b.r * 0.16, "#ff5d8f");
    return;
  }
  if (!(b.tongue > 0)) return;
  const tip = tongueTip(b);
  ctx.lineCap = "round";
  for (const [width, color] of [[TONGUE_WIDTH, "#c9184a"], [TONGUE_WIDTH - 8, "#ff5d8f"], [5, "#ffb3c6"]]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(mouth.x, mouth.y);
    ctx.lineTo(tip.x, tip.y);
    ctx.stroke();
  }
  dot(tip.x, tip.y, TONGUE_WIDTH * 0.85, "#c9184a");
  dot(tip.x, tip.y, TONGUE_WIDTH * 0.7, "#ff5d8f");
  dot(tip.x - 6, tip.y - 6, 5, "#ffccd5");
}

const krakenColors = (b) =>
  [
    ["#0096a7", "#00525c", "#80ffdb"],
    ["#7b2cbf", "#3c096c", "#ff9ef5"],
    ["#c9184a", "#640d2b", "#ffd60a"],
  ][b.phase - 1];

function drawKraken(b) {
  const r = b.r;
  const [skin, dark, glow] = krakenColors(b);
  const excited = b.mode !== "rest";
  ctx.save();
  ctx.translate(b.x, b.y);

  ctx.globalAlpha = 0.14 + Math.sin(b.age * 4) * 0.03;
  dot(0, 0, r * 1.45, glow);
  ctx.globalAlpha = 1;

  // eight curling tentacles, each a chain of shrinking circles
  const arm = (side, i, color, grow) => {
    const startX = side * (0.14 + i * 0.17);
    for (let t = 0; t <= 1; t += 0.05) {
      const wave = Math.sin(b.age * (excited ? 6 : 2.6) + i * 1.3 - t * 4) * 0.16 * t;
      const x = startX + side * t * (0.12 + i * 0.27) + wave;
      const y = 0.42 + Math.sin(t * Math.PI * 0.75) * (1 - i * 0.16);
      dot(x * r, y * r, r * (0.15 * (1 - t * 0.72) + grow), color);
      if (!grow && Math.round(t * 20) % 3 === 1) dot(x * r, y * r, r * 0.055 * (1 - t * 0.6), glow);
    }
  };
  for (let i = 3; i >= 0; i--) {
    for (const side of [-1, 1]) {
      arm(side, i, dark, 0.03);
      arm(side, i, skin, 0);
    }
  }

  // tall head
  for (const [color, grow] of [[dark, 0.045], [skin, 0]]) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.22, r * (0.74 + grow), r * (0.8 + grow), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, r * 0.32, r * (0.62 + grow), r * (0.32 + grow), 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // glowing spots that twinkle in turn
  [[-0.38, -0.62, 0.08], [-0.12, -0.8, 0.06], [0.2, -0.74, 0.09], [0.45, -0.5, 0.06], [-0.55, -0.32, 0.05], [0.02, -0.52, 0.05]].forEach(([x, y, size], i) => {
    ctx.globalAlpha = 0.55 + 0.45 * Math.sin(b.age * 4 + i);
    dot(x * r, y * r, size * r, glow);
  });
  ctx.globalAlpha = 1;

  for (const side of [-1, 1]) {
    dot(side * r * 0.31, -r * 0.08, r * 0.24, dark);
    drawEye(b, side * r * 0.31, -r * 0.08, r * 0.2, MAX_FORM);
  }
  // beak
  const open = excited ? 0.12 : 0.05;
  dot(0, r * 0.34, r * 0.17, "#1a0a1f");
  shape("#ffb703", [-r * 0.13, r * 0.3], [r * 0.13, r * 0.3], [0, r * (0.42 - open)]);
  shape("#e08e00", [-r * 0.1, r * (0.34 + open)], [r * 0.1, r * (0.34 + open)], [0, r * (0.42 + open)]);

  if (b.flash > 0) {
    ctx.globalAlpha = 0.45;
    dot(0, -r * 0.1, r * 0.85, "#fff");
  }
  ctx.restore();
  drawArms(b);
}

function drawArms(b) {
  const [skin, dark, glow] = krakenColors(b);
  if (b.mode === "warn") {
    const near = 1 - Math.max(0, b.timer) / ARM_WARN_SECONDS;
    for (const x of b.arms) {
      const half = ARM_WIDTH / 2 + 6;
      const fade = ctx.createLinearGradient(0, H, 0, H * 0.35);
      fade.addColorStop(0, `rgba(255, 77, 109, ${0.25 + near * 0.35})`);
      fade.addColorStop(1, "rgba(255, 77, 109, 0)");
      ctx.fillStyle = fade;
      ctx.fillRect(x - half, H * 0.35, half * 2, H * 0.65);
      for (let i = 0; i < 9; i++) {
        const rise = (b.age * 1.3 + i * 0.37) % 1;
        ctx.globalAlpha = 1 - rise;
        dot(x + Math.sin(i * 2.4 + b.age * 5) * half * 0.8, H - rise * 230, 4 + (i % 3) * 3, glow);
      }
      ctx.globalAlpha = 1;
    }
    return;
  }
  if (b.mode !== "grab") return;
  const top = armTop(b);
  for (const x of b.arms) {
    const bend = (y) => Math.sin(b.age * 9 + y * 0.012) * 7;
    const half = (y) => (ARM_WIDTH / 2) * clamp(0.35 + (y - top) / 260, 0.35, 1);
    for (const [color, grow] of [[dark, 5], [skin, 0]]) {
      for (let y = H + 20; y > top; y -= 9) dot(x + bend(y), y, half(y) + grow, color);
    }
    for (let y = H; y > top + 12; y -= 30) dot(x + bend(y), y, half(y) * 0.42, glow);
  }
}

function drawInk(b) {
  for (const blot of b.ink) {
    ctx.globalAlpha = 0.72 * Math.min(1, blot.life / 1.2, (INK_SECONDS - blot.life) * 4);
    for (let i = 0; i < 7; i++) {
      const angle = i * 0.9 + blot.x;
      const out = i === 0 ? 0 : blot.r * 0.55;
      dot(blot.x + Math.cos(angle) * out, blot.y + Math.sin(angle) * out, blot.r * (i === 0 ? 0.8 : 0.45), "#10002b");
    }
  }
  ctx.globalAlpha = 1;
}

// helpers for the bosses below: everything is in units of the boss's radius
function bossPens(r) {
  return {
    oval(color, x, y, rx, ry, turn = 0) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(x * r, y * r, rx * r, ry * r, turn, 0, Math.PI * 2);
      ctx.fill();
    },
    poly: (color, ...points) => shape(color, ...points.map(([x, y]) => [x * r, y * r])),
    // a smooth line through points
    line(color, width, ...points) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width * r;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(points[0][0] * r, points[0][1] * r);
      for (let i = 1; i < points.length - 1; i++) {
        const [x, y] = points[i];
        const next = points[i + 1];
        const last = i === points.length - 2;
        ctx.quadraticCurveTo(x * r, y * r, (last ? next[0] : (x + next[0]) / 2) * r, (last ? next[1] : (y + next[1]) / 2) * r);
      }
      if (points.length === 2) ctx.lineTo(points[1][0] * r, points[1][1] * r);
      ctx.stroke();
    },
  };
}

// a living T. rex riding an asteroid, with guns strapped to its shoulders
function drawRex(b) {
  const r = b.r;
  const { oval, poly, line } = bossPens(r);
  const [skin, dark, belly, stripe] = [
    ["#52b788", "#1b4332", "#f1e3b0", "#2d6a4f"],
    ["#e08e45", "#5c2c0c", "#ffe8b0", "#a44a12"],
    ["#c1121f", "#4a0408", "#ffcdb2", "#780000"],
  ][b.phase - 1];
  const hot = b.mode === "hot";
  const heat = hot ? Math.max(0, b.timer) / OVERHEAT_SECONDS : b.mode === "storm" ? 1 : b.mode === "spin" ? 1 - Math.max(0, b.timer) / SPIN_UP_SECONDS : 0;
  const breathe = Math.sin(b.age * 3) * 0.02;
  ctx.save();
  ctx.translate(b.x, b.y);

  // the asteroid it rides
  oval("#4a403a", 0, 1.14, 0.98, 0.24);
  oval("#7d6e63", 0, 1.1, 0.95, 0.21);
  oval("#5e5149", -0.5, 1.13, 0.14, 0.05);
  oval("#5e5149", 0.55, 1.17, 0.18, 0.05);

  // a thick tail that swishes
  const swing = Math.sin(b.age * 2.4) * 0.2;
  const tail = [[0.2, 0.7], [0.85, 0.85 + swing * 0.3], [1.15, 0.5 + swing], [1.4, 0.2 + swing]];
  line(dark, 0.32, ...tail.slice(0, 3));
  line(dark, 0.16, ...tail);
  line(skin, 0.25, ...tail.slice(0, 3));
  line(skin, 0.1, ...tail);

  // strong legs with big clawed feet
  for (const side of [-1, 1]) {
    oval(dark, side * 0.42, 0.68, 0.32, 0.4, side * -0.15);
    oval(skin, side * 0.42, 0.67, 0.28, 0.36, side * -0.15);
    line(stripe, 0.05, [side * 0.56, 0.5], [side * 0.68, 0.6]);
    line(stripe, 0.05, [side * 0.55, 0.65], [side * 0.68, 0.74]);
    oval(dark, side * 0.45, 1.02, 0.29, 0.12);
    oval(skin, side * 0.45, 1, 0.26, 0.1);
    for (const claw of [0.26, 0.45, 0.64]) poly("#fff8e7", [side * claw - 0.05, 1.02], [side * claw + 0.05, 1.02], [side * claw, 1.16]);
  }

  // body with a pale, ridged belly
  oval(dark, 0, 0.42, 0.56 + breathe, 0.54);
  oval(skin, 0, 0.42, 0.52 + breathe, 0.5);
  oval(belly, 0, 0.5, 0.32 + breathe, 0.4);
  for (const y of [0.32, 0.46, 0.6, 0.74]) line("rgba(92, 60, 20, 0.35)", 0.025, [-0.24, y], [0, y + 0.05], [0.24, y]);

  // tiny arms, always wiggling
  for (const side of [-1, 1]) {
    const wiggle = Math.sin(b.age * 9 + side) * 0.03;
    line(dark, 0.13, [side * 0.42, 0.28], [side * 0.36, 0.45 + wiggle], [side * 0.22, 0.4 + wiggle]);
    line(skin, 0.085, [side * 0.42, 0.28], [side * 0.36, 0.45 + wiggle], [side * 0.22, 0.4 + wiggle]);
    for (const claw of [-0.03, 0.04]) poly("#fff8e7", [side * 0.22, 0.37 + claw + wiggle], [side * 0.22, 0.42 + claw + wiggle], [side * 0.14, 0.41 + claw + wiggle]);
  }

  // leather straps that hold the guns on
  for (const side of [-1, 1]) line("#6f4518", 0.09, [side * -0.3, 0.62], [side * 0.5, 0.08]);
  oval("#ffd60a", 0, 0.38, 0.08, 0.08);

  // lower jaw, tongue and mouth
  const jaw = hot ? 0.22 : b.mode === "storm" ? 0.18 + Math.sin(b.age * 26) * 0.03 : 0.08 + breathe;
  oval(dark, 0, 0.0 + jaw, 0.42, 0.24);
  oval(skin, 0, -0.01 + jaw, 0.38, 0.2);
  oval("#6a040f", 0, -0.07 + jaw * 0.6, 0.36, 0.12 + jaw * 0.5);
  oval("#ff6b81", 0, 0.03 + jaw * 0.8, 0.2, 0.07);
  for (const x of [-0.26, -0.13, 0, 0.13, 0.26]) poly("#fff", [x - 0.045, 0.06 + jaw], [x + 0.045, 0.06 + jaw], [x, -0.04 + jaw]);

  // head: a wide brow and a big rounded snout
  for (const x of [-0.3, -0.1, 0.1, 0.3]) poly(stripe, [x - 0.1, -0.68], [x + 0.1, -0.68], [x * 1.2, -0.95 + Math.abs(x) * 0.4]);
  oval(dark, 0, -0.44, 0.56, 0.37);
  oval(dark, 0, -0.2, 0.5, 0.25);
  oval(skin, 0, -0.44, 0.52, 0.33);
  oval(skin, 0, -0.2, 0.46, 0.21);
  for (const x of [-0.32, -0.19, -0.06, 0.07, 0.2, 0.33]) poly("#fff", [x - 0.06, -0.06 + Math.abs(x) * -0.12], [x + 0.06, -0.06 + Math.abs(x) * -0.12], [x, 0.08]);
  for (const side of [-1, 1]) {
    for (const y of [-0.66, -0.55]) line(stripe, 0.05, [side * 0.12, y + 0.02], [side * 0.02, y + 0.06]);
    oval(dark, side * 0.12, -0.24, 0.045, 0.03, side * 0.5);
    // reptile eyes that watch the ship, or dizzy ones
    oval(dark, side * 0.33, -0.46, 0.17, 0.15);
    oval("#ffe066", side * 0.33, -0.45, 0.13, 0.12);
    if (hot) {
      for (const lean of [-1, 1]) line(dark, 0.04, [side * 0.33 - 0.07, -0.45 - lean * 0.07], [side * 0.33 + 0.07, -0.45 + lean * 0.07]);
    } else {
      const look = Math.atan2(ship.y - b.y, ship.x - b.x);
      oval("#1a1a2e", side * 0.33 + Math.cos(look) * 0.05, -0.45 + Math.sin(look) * 0.04, 0.035, 0.085);
      line(dark, 0.075, [side * 0.16, -0.5], [side * 0.5, -0.63]);
    }
  }
  if (b.flash > 0) {
    ctx.globalAlpha = 0.35;
    dot(0, r * 0.1, r * 0.95, "#fff");
    ctx.globalAlpha = 1;
  }

  // the guns: spinning barrels that glow as they heat up
  for (const side of [-1, 1]) {
    const aim = b.guns ? b.guns[side] : Math.PI / 2;
    const kick = b.kick ? b.kick[side] : 0;
    line("#6f4518", 0.15, [side * 0.5, 0.12], [side * 1.12, -0.12]);
    ctx.save();
    ctx.translate(side * r * 1.12, -r * 0.12);
    ctx.rotate(aim);
    ctx.translate(-kick * r * 0.06, 0);
    for (let i = 0; i < 3; i++) {
      const y = Math.sin((b.barrels || 0) + (i / 3) * Math.PI) * r * 0.13;
      ctx.fillStyle = i % 2 ? "#adb5bd" : "#6c757d";
      ctx.fillRect(r * 0.1, y - r * 0.04, r * 0.62, r * 0.08);
    }
    ctx.globalAlpha = heat * 0.75;
    ctx.fillStyle = "#ff5400";
    ctx.fillRect(r * 0.35, -r * 0.17, r * 0.37, r * 0.34);
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#343a40";
    ctx.fillRect(r * 0.56, -r * 0.19, r * 0.08, r * 0.38);
    dot(0, 0, r * 0.25, "#343a40");
    dot(0, 0, r * 0.19, "#8d99ae");
    dot(0, 0, r * 0.08, "#ffd60a");
    if (kick > 0.3) {
      shape("#ff9e00", [r * 0.72, -r * 0.16], [r * (0.95 + kick * 0.2), 0], [r * 0.72, r * 0.16]);
      dot(r * 0.78, 0, r * 0.1, "#fff3b0");
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawIceDragon(b) {
  const r = b.r;
  const { oval, poly, line } = bossPens(r);
  const [skin, dark, wing, crystal] = [
    ["#48b5e0", "#03496b", "#90e0ef", "#e0fbfc"],
    ["#4361ee", "#1d1a78", "#a0c4ff", "#caf0f8"],
    ["#5a189a", "#240046", "#c8b6ff", "#ff99c8"],
  ][b.phase - 1];
  const angry = b.mode !== "rest";
  const flap = Math.sin(b.age * (angry ? 9 : 4.5));
  ctx.save();
  ctx.translate(b.x, b.y);

  // wings, made of ribs and frosty skin
  for (const side of [-1, 1]) {
    const up = flap * 0.22;
    const tips = [[1.5, -0.62 - up], [1.62, -0.05 - up * 0.7], [1.3, 0.38 - up * 0.4], [0.8, 0.55]];
    const edge = [];
    tips.forEach((tip, i) => {
      edge.push(tip);
      if (tips[i + 1]) edge.push([(tip[0] + tips[i + 1][0]) / 2 - 0.18, (tip[1] + tips[i + 1][1]) / 2 - 0.05]);
    });
    ctx.globalAlpha = 0.88;
    poly(wing, [side * 0.25, 0], ...edge.map(([x, y]) => [side * x, y]), [side * 0.25, 0.4]);
    ctx.globalAlpha = 1;
    for (const [x, y] of tips) line(dark, 0.05, [side * 0.28, 0.08], [side * x, y]);
    poly(crystal, [side * 1.44, -0.58 - up], [side * 1.56, -0.56 - up], [side * 1.56, -0.86 - up]);
  }

  // tail curling below, with a crystal on the tip
  const swing = Math.sin(b.age * 2) * 0.25;
  line(dark, 0.27, [0, 0.6], [swing, 1.05], [swing * 2.2, 1.25]);
  line(skin, 0.19, [0, 0.6], [swing, 1.05], [swing * 2.2, 1.25]);
  poly(crystal, [swing * 2.2 - 0.14, 1.22], [swing * 2.2 + 0.14, 1.22], [swing * 2.4, 1.55]);

  // body and belly plates
  oval(dark, 0, 0.35, 0.47, 0.52);
  oval(skin, 0, 0.35, 0.42, 0.47);
  for (let i = 0; i < 4; i++) oval(crystal, 0, 0.3 + i * 0.13, 0.24 - i * 0.03, 0.05);
  for (const side of [-1, 1]) {
    oval(dark, side * 0.36, 0.72, 0.17, 0.13);
    oval(skin, side * 0.36, 0.7, 0.14, 0.1);
    for (const claw of [0.27, 0.36, 0.45]) poly("#fff", [side * claw - 0.03, 0.76], [side * claw + 0.03, 0.76], [side * claw, 0.88]);
  }

  // crown of ice crystals, then the head
  for (const [x, height] of [[-0.42, 0.42], [-0.22, 0.34], [0, 0.44], [0.22, 0.34], [0.42, 0.42]]) {
    poly(dark, [x - 0.1, -0.55], [x + 0.1, -0.55], [x * 1.5, -0.62 - height]);
    poly(crystal, [x - 0.06, -0.55], [x + 0.06, -0.55], [x * 1.45, -0.55 - height]);
  }
  oval(dark, 0, -0.32, 0.53, 0.4);
  oval(skin, 0, -0.32, 0.48, 0.35);
  oval(dark, 0, -0.02, 0.36, 0.25);
  oval(skin, 0, -0.04, 0.32, 0.21);
  for (const side of [-1, 1]) {
    poly(crystal, [side * 0.46, -0.3], [side * 0.48, -0.08], [side * 0.76, -0.1]);
    oval(dark, side * 0.11, -0.12, 0.04, 0.03);
    drawEye(b, side * r * 0.24, -r * 0.38, r * 0.13, MAX_FORM);
  }
  const open = b.mode === "breath" ? 0.13 : b.mode === "inhale" ? 0.09 : 0.03;
  oval("#03045e", 0, 0.06, 0.2, open);
  if (angry) oval("#e0fbfc", 0, 0.06, 0.13, open * 0.7);
  for (const x of [-0.13, 0.13]) poly("#fff", [x - 0.035, 0.03], [x + 0.035, 0.03], [x, 0.15]);
  if (b.flash > 0) {
    ctx.globalAlpha = 0.4;
    dot(0, 0, r * 0.9, "#fff");
  }
  ctx.restore();

  // where the breath goes, then the breath itself
  if (angry) {
    const from = breathFrom(b);
    const cone = (half, reach, color) =>
      shape(color, [from.x, from.y], [from.x + Math.cos(b.aim - half) * reach, from.y + Math.sin(b.aim - half) * reach], [from.x + Math.cos(b.aim + half) * reach, from.y + Math.sin(b.aim + half) * reach]);
    if (b.mode === "inhale") {
      cone(BREATH_HALF, 1700, `rgba(144, 224, 239, ${0.12 + (1 - b.timer / INHALE_SECONDS) * 0.2})`);
    } else {
      const reach = clamp((BREATH_SECONDS - b.timer) / 0.25, 0, 1) * 1700;
      cone(BREATH_HALF, reach, "rgba(72, 202, 228, 0.5)");
      cone(BREATH_HALF * 0.55, reach, "rgba(224, 251, 252, 0.6)");
      for (let i = 0; i < 34; i++) {
        const dist = ((b.age * 900 + i * 71) % 1000) * Math.min(1, reach / 1000);
        const angle = b.aim + Math.sin(i * 7.3) * BREATH_HALF * 0.9;
        dot(from.x + Math.cos(angle) * dist, from.y + Math.sin(angle) * dist, 3 + (i % 4) * 2, "#fff");
      }
    }
  }
  for (const icicle of b.icicles || []) {
    const x = icicle.x + Math.sin(b.age * 50) * 2;
    ctx.fillStyle = "rgba(202, 240, 248, 0.13)";
    ctx.fillRect(icicle.x - 13, 0, 26, H);
    drawSpecialShot({ x, y: 18, r: 13, look: "icicle" });
  }
}

function drawSpider(b) {
  const r = b.r;
  const { oval, poly, line } = bossPens(r);
  const [skin, dark, glow] = [
    ["#5a3d8a", "#20103c", "#9ef01a"],
    ["#8a2c5f", "#3a0a26", "#ffd60a"],
    ["#b3261e", "#3d0502", "#ff9e00"],
  ][b.phase - 1];
  const down = ["drop", "bite", "climb"].includes(b.mode);
  if (b.mode === "stalk") {
    // where it's about to drop
    const near = 1 - Math.max(0, b.timer) / STALK_SECONDS;
    ctx.fillStyle = `rgba(255, 77, 109, ${0.12 + near * 0.22})`;
    ctx.fillRect(b.x - r * 0.85, 0, r * 1.7, H);
  }
  // its thread
  ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(b.x, 0);
  ctx.lineTo(b.x, b.y - r * 0.6);
  ctx.stroke();

  ctx.save();
  ctx.translate(b.x, b.y);
  // eight jointed legs, spread wide when it drops
  const pace = b.mode === "rest" ? 9 : 3;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const step = Math.sin(b.age * pace + i * 1.7 + side) * 0.08;
      const spread = down ? 0.15 : 0;
      const knee = [side * (0.85 + spread), -0.62 + i * 0.36 + step];
      const foot = [side * (1.2 + spread * 1.4 - Math.abs(i - 1.5) * 0.08), -0.12 + i * 0.4 - step];
      const hip = [side * 0.35, -0.08 + i * 0.09];
      for (const [color, width] of [[dark, 0.15], [skin, 0.09]]) {
        ctx.strokeStyle = color;
        ctx.lineWidth = width * r;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        for (const [x, y] of [hip, knee, foot]) ctx.lineTo(x * r, y * r);
        ctx.stroke();
      }
      dot(knee[0] * r, knee[1] * r, r * 0.06, glow);
    }
  }
  // round back end with a glowing star on it, then the head
  oval(dark, 0, -0.42, 0.64, 0.56);
  oval(skin, 0, -0.42, 0.59, 0.51);
  ctx.globalAlpha = 0.75 + Math.sin(b.age * 5) * 0.25;
  const star = Array.from({ length: 10 }, (_, i) => {
    const angle = -Math.PI / 2 + (i / 10) * Math.PI * 2;
    const size = i % 2 ? 0.12 : 0.28;
    return [Math.cos(angle) * size, -0.52 + Math.sin(angle) * size];
  });
  poly(glow, ...star);
  ctx.globalAlpha = 1;
  oval(dark, 0, 0.16, 0.5, 0.41);
  oval(skin, 0, 0.15, 0.45, 0.36);
  for (const [x, y, size] of [[0.17, 0.12, 0.13], [0.35, 0.02, 0.075], [0.1, -0.09, 0.06], [0.26, -0.11, 0.05]]) {
    for (const side of [-1, 1]) {
      oval("#fff", side * x, y, size, size);
      const look = Math.atan2(ship.y - b.y, ship.x - b.x);
      oval("#d00000", side * x + Math.cos(look) * size * 0.35, y + Math.sin(look) * size * 0.35, size * 0.55, size * 0.55);
    }
  }
  const bite = b.mode === "bite" ? 0.08 : Math.sin(b.age * 6) * 0.02;
  for (const side of [-1, 1]) {
    line(dark, 0.04, [side * 0.04, 0.0], [side * 0.3, -0.05]);
    poly("#fff8e7", [side * 0.08, 0.36], [side * 0.24, 0.36], [side * (0.1 - bite), 0.66]);
    dot(side * (0.1 - bite) * r, 0.68 * r, r * 0.035, glow);
  }
  if (b.flash > 0) {
    ctx.globalAlpha = 0.4;
    dot(0, -r * 0.1, r * 0.8, "#fff");
  }
  ctx.restore();
}

function drawGhostShip(b) {
  const r = b.r;
  const { oval, poly, line } = bossPens(r);
  const [glow, wood, dark, sail] = [
    ["#80ffdb", "#1f6f68", "#073b3a", "#d8fff5"],
    ["#c77dff", "#5b3a8c", "#240046", "#f0dcff"],
    ["#ff5d73", "#8a2433", "#33050d", "#ffd9de"],
  ][b.phase - 1];
  if (b.mode === "ready") {
    // the lane that's safe
    const half = Math.min(LANE, W * 0.4) / 2;
    ctx.fillStyle = `rgba(158, 240, 26, ${0.16 + Math.sin(b.age * 9) * 0.05})`;
    ctx.fillRect(b.lane - half, 0, half * 2, H);
  }
  const alpha = b.fade ?? 1;
  ctx.save();
  ctx.translate(b.x, b.y + Math.sin(b.age * 2) * r * 0.05);
  ctx.rotate(Math.sin(b.age * 1.5) * 0.05);
  ctx.globalAlpha = 0.16 * alpha;
  dot(0, 0, r * 1.45, glow);
  ctx.globalAlpha = alpha;

  // masts, torn sails and flags
  for (const [x, top, half] of [[-0.62, -0.78, 0.27], [0.62, -0.78, 0.27], [0, -1.02, 0.42]]) {
    line(dark, 0.06, [x, 0.3], [x, top - 0.12]);
    const puff = Math.sin(b.age * 3 + x) * 0.03;
    const bottom = 0.02;
    poly(sail, [x - half * 0.8, top], [x + half * 0.8, top], [x + half + puff, bottom - 0.1], [x + half * 0.6, bottom - 0.02], [x + half * 0.35, bottom - 0.14], [x, bottom + 0.02], [x - half * 0.35, bottom - 0.12], [x - half * 0.7, bottom], [x - half - puff, bottom - 0.1]);
    line(dark, 0.045, [x - half * 0.95, top], [x + half * 0.95, top]);
  }
  // skull and crossed bones on the big sail
  for (const side of [-1, 1]) line(dark, 0.05, [side * -0.24, -0.28], [side * 0.24, -0.52]);
  oval(dark, 0, -0.55, 0.2, 0.18);
  oval(dark, 0, -0.4, 0.12, 0.09);
  for (const side of [-1, 1]) oval(glow, side * 0.08, -0.54, 0.055, 0.06);
  poly(glow, [-0.025, -0.44], [0.025, -0.44], [0, -0.49]);

  // the hull, with glowing cannon ports
  poly(dark, [-1.12, 0.05], [-0.85, 0.2], [0.85, 0.2], [1.12, 0.05], [0.84, 0.82], [-0.84, 0.82]);
  poly(wood, [-1.03, 0.15], [-0.83, 0.26], [0.83, 0.26], [1.03, 0.15], [0.79, 0.76], [-0.79, 0.76]);
  for (const y of [0.42, 0.6]) line(dark, 0.02, [-0.88 + (y - 0.4) * 0.3, y], [0.88 - (y - 0.4) * 0.3, y]);
  for (const x of [-0.6, 0, 0.6]) {
    oval(dark, x, 0.48, 0.15, 0.15);
    oval(b.mode === "ready" ? "#fff3b0" : glow, x, 0.48, 0.09 + Math.sin(b.age * 7 + x * 5) * 0.015, 0.09);
  }
  // ghostly mist it floats on
  for (let i = 0; i < 7; i++) {
    ctx.globalAlpha = 0.4 * alpha;
    oval(glow, -0.84 + i * 0.28 + Math.sin(b.age * 2 + i) * 0.05, 0.86 + Math.sin(b.age * 3 + i * 1.4) * 0.04, 0.22, 0.09);
  }
  if (b.flash > 0) {
    ctx.globalAlpha = 0.4;
    dot(0, 0, r * 0.95, "#fff");
  }
  ctx.restore();
}

function drawUrchin(b) {
  const r = b.r * (1 + (b.puff || 0) * 0.16);
  const { oval, poly } = bossPens(r);
  const [skin, dark, tip] = [
    ["#2b1747", "#0b0416", "#9d6bff"],
    ["#4a1030", "#14030c", "#ff5c8a"],
    ["#5a0a0a", "#170202", "#ff5400"],
  ][b.phase - 1];
  if (b.mode === "aim") {
    // where it's about to throw itself
    ctx.strokeStyle = b.timer <= 0.4 ? "rgba(255, 77, 109, 0.4)" : "rgba(255, 77, 109, 0.2)";
    ctx.lineWidth = b.r * 1.7;
    ctx.lineCap = "butt";
    ctx.beginPath();
    ctx.moveTo(b.x, b.y);
    ctx.lineTo(b.x + Math.cos(b.aim) * 1800, b.y + Math.sin(b.aim) * 1800);
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(b.x, b.y);
  // three rows of long, thin spines with glowing points
  const spines = 20;
  for (const row of [2, 1, 0]) {
    for (let i = 0; i < spines; i++) {
      const angle = (b.roll || 0) * (row === 1 ? -0.6 : 1) + ((i + row / 3) / spines) * Math.PI * 2;
      const length = 1.22 + ((i * 7 + row * 3) % 5) * 0.06 + Math.sin(b.age * 3 + i * 1.9) * 0.02 + (b.puff || 0) * 0.14;
      const at = (turn, dist) => [Math.cos(angle + turn) * dist, Math.sin(angle + turn) * dist];
      poly(dark, at(-0.1, 0.7), at(0, length), at(0.1, 0.7));
      poly(skin, at(-0.045, 0.75), at(0, length - 0.06), at(0.045, 0.75));
      poly(tip, at(-0.014, length - 0.2), at(0, length), at(0.014, length - 0.2));
    }
  }
  oval(dark, 0, 0, 0.84, 0.84);
  oval(skin, 0, 0, 0.78, 0.78);
  // little glowing bumps in five stripes, like a real urchin's shell
  for (let stripe = 0; stripe < 5; stripe++) {
    for (const dist of [0.5, 0.62, 0.72]) {
      const angle = (b.roll || 0) + (stripe / 5) * Math.PI * 2;
      oval(tip, Math.cos(angle) * dist, Math.sin(angle) * dist, 0.035, 0.035);
    }
  }
  // shadow over the top half, so the eyes glare out of the dark
  ctx.globalAlpha = 0.45;
  oval(dark, 0, -0.2, 0.66, 0.5);
  ctx.globalAlpha = 1;
  const glare = b.mode === "rest" ? 0 : 0.03;
  for (const side of [-1, 1]) {
    poly(tip, [side * 0.09, -0.02], [side * 0.5, -0.27], [side * 0.46, -0.04 + glare], [side * 0.22, 0.05 + glare]);
    poly("#fff", [side * 0.2, -0.02], [side * 0.38, -0.13], [side * 0.36, -0.03 + glare], [side * 0.25, 0.01 + glare]);
    poly(dark, [side * 0.27, -0.09], [side * 0.31, -0.11], [side * 0.31, 0.02 + glare], [side * 0.27, 0.03 + glare]);
  }
  // a shut, grim beak that only parts when it attacks
  const open = b.mode === "rest" ? 0 : 0.07;
  poly(dark, [-0.24, 0.36], [0, 0.24], [0.24, 0.36], [0.13, 0.5 + open], [0, 0.56 + open], [-0.13, 0.5 + open]);
  poly("#8d8a9b", [-0.18, 0.35], [0, 0.27], [0.18, 0.35], [0, 0.44]);
  poly("#5c5a6b", [-0.14, 0.41 + open], [0, 0.47 + open], [0.14, 0.41 + open], [0, 0.54 + open]);
  if (b.flash > 0) {
    ctx.globalAlpha = 0.4;
    dot(0, 0, r * 0.85, "#fff");
  }
  ctx.restore();
}

function drawBoss(b) {
  if (b.type === "flower") {
    drawFlower(b);
    return;
  }
  if (b.type === "frog") {
    drawFrog(b);
    return;
  }
  if (b.type === "kraken") {
    drawKraken(b);
    return;
  }
  const paint = { rex: drawRex, icedragon: drawIceDragon, spider: drawSpider, ghostship: drawGhostShip, urchin: drawUrchin }[b.type];
  if (paint) {
    paint(b);
    return;
  }
  // drawn as a normal monster, scaled up
  const small = 34;
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.scale(b.r / small, b.r / small);
  ctx.translate(-b.x, -b.y);
  drawMonster({ ...b, r: small });
  if (b.flash > 0) {
    ctx.globalAlpha = 0.5;
    dot(b.x, b.y, small, "#fff");
  }
  ctx.restore();
}

function drawBeams(b) {
  if (b.type !== "cyclops" || b.mode === "rest") return;
  const eye = eyeOf(b);
  const charged = b.mode === "beam" ? 1 : 1 - b.timer / CHARGE_SECONDS;
  ctx.lineCap = "round";
  for (const angle of beamAngles(b)) {
    const line = (width, color) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(eye.x, eye.y);
      ctx.lineTo(eye.x + Math.cos(angle) * 2000, eye.y + Math.sin(angle) * 2000);
      ctx.stroke();
    };
    if (b.mode === "beam") {
      const pulse = Math.sin(b.age * 45) * 4;
      line(BEAM_WIDTH * 1.8 + pulse, "rgba(255, 0, 60, 0.3)");
      line(BEAM_WIDTH + pulse, "#ff1744");
      line(BEAM_WIDTH * 0.4, "#fff");
    } else {
      line(3, `rgba(255, 23, 68, ${0.25 + charged * 0.6})`);
    }
  }
  // the eye heats up
  ctx.globalAlpha = 0.35 + charged * 0.5;
  dot(eye.x, eye.y, b.r * (0.15 + charged * 0.3), "#ff1744");
  ctx.globalAlpha = 1;
  dot(eye.x, eye.y, b.r * 0.16 * charged, "#fff");
}

function drawBossHealth(b) {
  // centered on wide boards, tucked beside the level and ammo on phones
  const wide = W > 700;
  const width = wide ? W * 0.55 : W - 145;
  const x = wide ? (W - width) / 2 : 130;
  const y = 34;
  ctx.textAlign = "center";
  ctx.fillStyle = b.phase === 3 ? "#ff4d6d" : "#fff";
  ctx.font = `${wide ? 20 : 15}px ${TITLE_FONT}`;
  ctx.fillText(BOSS_NAMES[b.type].toUpperCase(), x + width / 2, 25);
  ctx.fillStyle = "#fff";
  ctx.fillRect(x - 4, y - 4, width + 8, 28);
  ctx.fillStyle = "#1a1a2e";
  ctx.fillRect(x - 2, y - 2, width + 4, 24);
  ctx.fillStyle = "#ffd60a";
  ctx.fillRect(x, y, width * (b.shownHealth / b.maxHealth), 20);
  ctx.fillStyle = b.phase === 1 ? "#38b000" : b.phase === 2 ? "#fb8500" : "#ff1744";
  ctx.fillRect(x, y, width * Math.max(0, b.health / b.maxHealth), 20);
  // marks where it gets angrier
  ctx.fillStyle = "#1a1a2e";
  for (const mark of [0.33, 0.66]) ctx.fillRect(x + width * mark - 1.5, y, 3, 20);
}

function drawHeart(h) {
  ctx.globalAlpha = 0.3 + Math.sin(elapsed * 8) * 0.12;
  dot(h.x, h.y, h.r * (h.gold ? 2.2 : 1.7), h.gold ? "#ffd60a" : "#ff4d6d");
  ctx.globalAlpha = 1;
  ctx.save();
  ctx.translate(h.x, h.y);
  const beat = (h.gold ? 1.25 : 1) + Math.sin(elapsed * 8) * 0.08;
  ctx.scale(beat, beat);
  ctx.fillStyle = h.gold ? "#ffc300" : "#ff1744";
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 3;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(0, 18);
  ctx.bezierCurveTo(-26, 0, -18, -20, 0, -8);
  ctx.bezierCurveTo(18, -20, 26, 0, 0, 18);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function shieldShape(size, fill) {
  ctx.fillStyle = fill;
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 3;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.lineTo(size * 0.85, -size * 0.6);
  ctx.quadraticCurveTo(size * 0.85, size * 0.55, 0, size);
  ctx.quadraticCurveTo(-size * 0.85, size * 0.55, -size * 0.85, -size * 0.6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function drawShieldPickup(p) {
  ctx.globalAlpha = 0.3 + Math.sin(elapsed * 8) * 0.12;
  dot(p.x, p.y, p.r * 1.7, "#48cae4");
  ctx.globalAlpha = 1;
  ctx.save();
  ctx.translate(p.x, p.y);
  shieldShape(18, "#0096c7");
  ctx.restore();
}

// the bubble around a shielded ship
function drawBubble() {
  const r = Math.max(56, owned.ship > 0 ? spikeReach(owned.ship) + 8 : 0) * (1 + Math.sin(elapsed * 6) * 0.03);
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.globalAlpha = 0.22;
  dot(0, 0, r, "#48cae4");
  ctx.globalAlpha = 0.9;
  ctx.strokeStyle = "#ade8f4";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "#fff";
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(0, 0, r - 9, Math.PI * 1.12, Math.PI * 1.4);
  ctx.stroke();
  ctx.restore();
}

function drawLaser(l) {
  ctx.fillStyle = l.power > 1 ? "rgba(255, 77, 109, 0.6)" : "rgba(255, 214, 10, 0.35)";
  ctx.fillRect(l.x - 5, l.y - 16, 10, 32);
  ctx.fillStyle = "#fffbe0";
  ctx.fillRect(l.x - 2, l.y - 14, 4, 28);
}

function drawBolt(x, y, size, color) {
  shape(
    color,
    [x + size * 0.15, y - size],
    [x - size * 0.55, y + size * 0.15],
    [x - size * 0.05, y + size * 0.15],
    [x - size * 0.15, y + size],
    [x + size * 0.55, y - size * 0.2],
    [x + size * 0.05, y - size * 0.2]
  );
}

function drawCrate(c) {
  ctx.globalAlpha = 0.3 + Math.sin(elapsed * 8) * 0.12;
  dot(c.x, c.y, c.r * (c.gold ? 2.1 : 1.7), c.gold ? "#ffd60a" : "#80ed99");
  ctx.globalAlpha = 1;
  ctx.fillStyle = c.gold ? "#ffb703" : "#2d6a4f";
  ctx.strokeStyle = c.gold ? "#fff3b0" : "#80ed99";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(c.x - 18, c.y - 18, 36, 36, 6);
  ctx.fill();
  ctx.stroke();
  drawBolt(c.x, c.y, 13, c.gold ? "#7a4600" : "#ffd60a");
}

function drawCoin(x, y, r, turn) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(turn, 1);
  dot(0, 0, r, "#e09f00");
  dot(0, 0, r * 0.78, "#ffd60a");
  // G for Grayson
  ctx.fillStyle = "#7a4600";
  ctx.textAlign = "center";
  ctx.font = `${r * 1.3}px ${TITLE_FONT}`;
  ctx.fillText("G", 0, r * 0.48);
  ctx.restore();
}

function drawTokenCount() {
  drawCoin(22, 84, 11, 1);
  ctx.fillStyle = "#fff";
  ctx.textAlign = "left";
  ctx.font = `22px ${TEXT_FONT}`;
  ctx.fillText(tokens, 38, 92);
  ctx.font = `18px ${TEXT_FONT}`;
  ctx.fillStyle = "#e0aaff";
  ctx.fillText(`Galaxy ${galaxyOf(level)}`, 14, 119);
  if (username) {
    ctx.font = `18px ${TEXT_FONT}`;
    ctx.fillStyle = "#ffd60a";
    ctx.fillText(username, 14, 144);
  }
}

function drawAmmo() {
  if (developing) {
    drawBolt(22, 53, 11, "#ffd60a");
    ctx.fillStyle = "#fff";
    ctx.textAlign = "left";
    ctx.font = "bold 30px sans-serif";
    ctx.fillText("∞", 37, 64);
    return;
  }
  const low = ammo <= 3;
  drawBolt(22, 53, 11, low ? "#ff4d6d" : "#ffd60a");
  ctx.fillStyle = low ? "#ff4d6d" : "#fff";
  ctx.textAlign = "left";
  ctx.font = `22px ${TEXT_FONT}`;
  ctx.fillText(ammo === 0 ? "Out! Grab a green crate" : ammo, 38, 61);
}

function drawLevel() {
  ctx.fillStyle = "#fff";
  ctx.textAlign = "left";
  ctx.font = `22px ${TEXT_FONT}`;
  ctx.fillText(`Level ${levelInGalaxy(level)}`, 14, 30);
  if (bannerTime === 0) return;

  ctx.globalAlpha = Math.min(1, bannerTime * 2);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffb703";
  ctx.font = `60px ${TITLE_FONT}`;
  if (W < 600 && bannerTitle.length > 10) ctx.font = ctx.font.replace("60px", "32px");
  ctx.fillText(bannerTitle, W / 2, H * 0.45);
  if (bannerText) {
    ctx.fillStyle = "#fff";
    ctx.font = `26px ${TEXT_FONT}`;
    ctx.fillText(bannerText, W / 2, H * 0.45 + 42, W - 20); // squeezed to fit on phones
  }
  if (bannerNote) {
    ctx.fillStyle = "#80ed99";
    ctx.font = `24px ${TEXT_FONT}`;
    ctx.fillText(bannerNote, W / 2, H * 0.45 + 78);
  }
  ctx.globalAlpha = 1;
}

// `ready` is 0 to 1: spikes pull in after stopping something, then grow back
// Short and tidy by request: they only shoot out to their full reach when used.
function paintSpikes(g, version, ready) {
  const size = SHIPS[version].size;
  const out = Math.max(0, 1 - ready * 7);
  const reach = lerp(33 * size, spikeReach(version), out);
  const count = 8;
  const [color, edge] =
    version >= BLOCK_SHOTS_AT ? ["#e0fbff", "#00e5ff"] : version >= AIM_AT ? ["#fff3c4", "#ffb703"] : ["#ffffff", "#868e96"];
  g.save();
  g.rotate(Math.PI / 8);
  g.fillStyle = color;
  g.strokeStyle = edge;
  g.lineWidth = 1.5;
  g.lineJoin = "round";
  const base = 20 * SHIPS[version].size;
  const half = 0.2;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    g.beginPath();
    g.moveTo(Math.cos(angle - half) * base, Math.sin(angle - half) * base);
    g.lineTo(Math.cos(angle) * reach, Math.sin(angle) * reach);
    g.lineTo(Math.cos(angle + half) * base, Math.sin(angle + half) * base);
    g.closePath();
    g.fill();
    g.stroke();
  }
  g.restore();
}

// turning rays of gold light behind a legendary ship, and sparkles circling it
function paintLegend(g, version, time) {
  const reach = 58 * SHIPS[version].size;
  const alpha = g.globalAlpha;
  g.save();
  g.rotate(time * 0.5);
  g.fillStyle = "#ffd60a";
  g.globalAlpha = alpha * (0.2 + Math.sin(time * 4) * 0.05);
  for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * Math.PI * 2;
    g.beginPath();
    g.moveTo(0, 0);
    g.arc(0, 0, reach, angle, angle + 0.3);
    g.fill();
  }
  g.restore();

  g.globalAlpha = alpha;
  for (let i = 0; i < 5; i++) {
    const angle = time * 1.6 + (i / 5) * Math.PI * 2;
    const x = Math.cos(angle) * reach;
    const y = Math.sin(angle) * reach;
    const size = 5 + Math.sin(time * 7 + i * 2) * 2.5;
    g.fillStyle = ["#fff6c2", "#caf0f8", "#ffd60a", "#e0aaff", "#ffffff"][i];
    g.beginPath();
    for (let p = 0; p < 8; p++) {
      const dist = p % 2 ? size * 0.3 : size;
      g.lineTo(x + Math.cos((p * Math.PI) / 4) * dist, y + Math.sin((p * Math.PI) / 4) * dist);
    }
    g.fill();
  }
}

// draws a ship at 0, 0 on any canvas
function paintShip(g, version, guns, time, spikesReady = 1, skin = skins.wearing) {
  if (SKINS[skin].legendary) paintLegend(g, version, time);
  if (version > 0) paintSpikes(g, version, spikesReady);
  const { body, wings, size, stripe, engines } = SHIPS[version];
  const poly = (color, ...points) => {
    g.fillStyle = color;
    g.beginPath();
    for (const [x, y] of points) g.lineTo(x, y);
    g.closePath();
    g.fill();
  };
  const disc = (x, y, r, color) => {
    g.fillStyle = color;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  };
  g.save();
  g.scale(size, size);

  // flames
  const flame = 14 + Math.sin(time * 40) * 5;
  poly("#ff7b00", [-9, 28], [0, 30 + flame], [9, 28]);
  if (engines) {
    for (const side of [-1, 1]) {
      poly("#ff7b00", [side * 19, 27], [side * 23, 28 + flame * 0.8], [side * 27, 27]);
    }
  }

  const sleek = version > 0;
  // a wing or fin, covered by the skin if there is one
  const fin = (side, ...points) => {
    poly(wings, ...points);
    if (!SKINS[skin].paint) return;
    g.save();
    g.clip();
    g.translate(side * 26, 0);
    SKINS[skin].paint(g, time, body, stripe || wings);
    g.restore();
    // a touch darker than the body, so the two don't blend together
    poly("rgba(0, 0, 0, 0.16)", ...points);
  };
  for (const side of [-1, 1]) {
    if (sleek) {
      // swept-back jet wings with a colored edge, and a small tail fin
      const span = 36 + version * 0.6;
      fin(side, [side * 12, -8], [side * span, 16], [side * span, 25], [side * 14, 21]);
      poly("rgba(0, 0, 0, 0.25)", [side * 14, 14], [side * span, 21], [side * span, 25], [side * 14, 21]);
      fin(side, [side * 7, 20], [side * 17, 34], [side * 7, 31]);
    } else {
      fin(side, [side * 16, 2], [side * 32, 28], [side * 12, 24]);
    }
    if (engines) {
      g.fillStyle = "#6c757d";
      g.beginPath();
      g.roundRect(side * 23 - 5, 8, 10, 20, 4);
      g.fill();
    }
    // extra gun barrels
    if (guns > 0) {
      g.fillStyle = guns === 3 ? "#dee2e6" : "#adb5bd";
      g.fillRect(side * 22 - 2.5, -12, 5, 26);
    }
  }

  // the upgraded ships have a longer, sharper nose
  const nose = sleek ? -47 : -42;
  g.fillStyle = body;
  g.beginPath();
  g.moveTo(0, nose);
  if (sleek) {
    g.bezierCurveTo(9, -34, 20, -14, 19, 10);
    g.lineTo(13, 30);
    g.lineTo(-13, 30);
    g.lineTo(-19, 10);
    g.bezierCurveTo(-20, -14, -9, -34, 0, nose);
  } else {
    g.quadraticCurveTo(24, -16, 19, 18);
    g.lineTo(12, 30);
    g.lineTo(-12, 30);
    g.lineTo(-19, 18);
    g.quadraticCurveTo(-24, -16, 0, nose);
  }
  g.fill();
  // everything until restore stays inside the body
  g.save();
  g.clip();
  if (SKINS[skin].paint) SKINS[skin].paint(g, time, body, stripe || wings);
  if (sleek) {
    // metal shading down one side, and a band of trim at the back
    g.fillStyle = "rgba(0, 0, 0, 0.2)";
    g.fillRect(8, -50, 20, 90);
    g.fillStyle = "rgba(255, 255, 255, 0.3)";
    g.fillRect(-12, -50, 4, 90);
    g.fillStyle = stripe || wings;
    g.fillRect(-20, 21, 40, 4);
  }
  g.restore();

  // astronaut in the window
  disc(0, 0, 18.5, "#e85d04");
  disc(0, 0, 15.5, "#fff3b0");
  disc(0, 0, 13, "#fff");
  disc(0, 0, 9.5, "#ffd166");
  PILOTS[pilotFor(version)].draw(g);
  g.restore();
}

function drawShip() {
  ctx.save();
  ctx.translate(ship.x, ship.y);
  // see-through pulse while it can't be hit
  if (ship.safe > 0 && !warp) ctx.globalAlpha = 0.55 + 0.3 * Math.sin(ship.safe * 14);
  const ready = spikeTimer > 0 ? 1 - spikeTimer / spikeRecharge() : 1;
  if (warp) {
    ctx.rotate(warp.spin);
    ctx.scale(warp.scale, warp.scale);
  } else if (inFrog()) {
    ctx.globalAlpha = 1;
    ctx.scale(boss.shipScale, boss.shipScale);
  }
  paintShip(ctx, owned.ship, owned.guns, elapsed, ready);
  ctx.restore();
}

// a small canvas with a picture of a ship, `height` css pixels tall
function shipPicture(version, guns, height, skin) {
  const picture = document.createElement("canvas");
  picture.width = 240;
  picture.height = 300;
  picture.style.height = `${height}px`;
  const g = picture.getContext("2d");
  g.translate(120, 142);
  const legendary = SKINS[skin || skins.wearing].legendary;
  const scale = (legendary ? 1.8 : 2.2) / SHIPS[version].size ** 0.6;
  g.scale(scale, scale);
  paintShip(g, version, guns, 0, 1, skin);
  return picture;
}

function draw() {
  ctx.save();
  if (shakeTime > 0) {
    const strength = Math.min(1, shakeTime * 2) * 7;
    ctx.translate(rand(-strength, strength), rand(-strength, strength));
  }
  // drawn slightly oversize so shaking never shows an edge
  ctx.drawImage(backdrop, -8, -8, W + 16, H + 16);
  if (backdropFade > 0) {
    ctx.globalAlpha = backdropFade / BACKDROP_SECONDS;
    ctx.drawImage(oldBackdrop, -8, -8, W + 16, H + 16);
    ctx.globalAlpha = 1;
  }
  drawStars();
  if (!ship) {
    ctx.restore();
    return;
  }
  if (warp) drawWarp();
  asteroids.forEach(drawAsteroid);
  monsters.forEach(drawMonster);
  if (boss) {
    drawBoss(boss);
    drawBeams(boss);
  }
  crates.forEach(drawCrate);
  hearts.forEach(drawHeart);
  shields.forEach(drawShieldPickup);
  for (const c of coins) drawCoin(c.x, c.y, c.r, 0.5 + 0.5 * Math.abs(Math.cos(elapsed * 4 + c.x)));
  lasers.forEach(drawLaser);
  shots.forEach(drawShot);
  if (lives > 0 && !(boss && boss.mode === "chew")) {
    if (!inFrog()) paintTrail(ctx, TRAILS[trails.using], trailPoints, trailBits, elapsed);
    drawShip();
    if (shielded && !warp) drawBubble();
    if (slowTimer > 0 && !warp) {
      // frost or web, whichever slowed it
      ctx.globalAlpha = Math.min(0.6, slowTimer);
      ctx.strokeStyle = ICE;
      ctx.lineWidth = 3;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.ellipse(ship.x, ship.y, 36, 13, (i * Math.PI) / 3 + 0.4, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  }
  if (boss && boss.ink) drawInk(boss);
  for (const s of sparks) {
    ctx.globalAlpha = Math.min(1, s.life * 2);
    ctx.fillStyle = s.color;
    ctx.fillRect(s.x - 2, s.y - 2, 5, 5);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  // white-out while passing through, fading on the other side
  const through = warp ? clamp((warp.time - COLLECT_SECONDS - PULL_SECONDS + 0.45) / 0.45, 0, 1) : flashTime;
  if (through > 0) {
    ctx.fillStyle = `rgba(255, 255, 255, ${through * (calm.matches ? 0.5 : 1)})`;
    ctx.fillRect(0, 0, W, H);
  }
  if (boss) drawBossHealth(boss);
  popUps.forEach(drawPopUp);
  drawLevel();
  drawAmmo();
  drawTokenCount();
}

// ---------- upgrade shop ----------

function showTokens() {
  for (const el of document.querySelectorAll(".token-count")) el.textContent = tokens;
  // the start screen shows the ship you own
  startShip.replaceChildren(shipPicture(owned.ship, owned.guns, Math.min(innerWidth < 600 ? 110 : 170, innerHeight * 0.26)));
}

function showShop() {
  showTokens();
  shopRows.replaceChildren(
    ...Object.entries(UPGRADES).map(([id, upgrade]) => {
      const have = owned[id];
      const cost = upgrade.costs[have];
      const row = document.createElement("div");
      row.className = "shop-row";

      const text = document.createElement("div");
      const name = document.createElement("b");
      name.textContent = `${upgrade.name} `;
      const stars = document.createElement("span");
      stars.className = "stars";
      if (id === "ship") {
        stars.textContent = `Level ${have + 1} of ${SHIPS.length}`;
      } else {
        stars.textContent = "★".repeat(have) + "☆".repeat(upgrade.costs.length - have);
        stars.setAttribute("aria-label", `${have} of ${upgrade.costs.length} bought`);
        stars.setAttribute("role", "img");
      }
      const next = document.createElement("small");
      next.textContent = upgrade.next[have] || "Fully upgraded!";
      text.append(name, stars, next);

      const buy = document.createElement("button");
      if (cost === undefined) {
        buy.textContent = "Max";
        buy.disabled = true;
      } else {
        const coin = document.createElement("span");
        coin.className = "coin";
        buy.append(coin, ` ${cost}`);
        buy.setAttribute("aria-label", `Buy ${upgrade.name} upgrade for ${cost} tokens`);
        buy.disabled = tokens < cost;
        buy.addEventListener("click", () => buyUpgrade(id));
      }
      if (id === "ship") {
        // the ship you'd get next
        const picture = shipPicture(Math.min(have + 1, SHIPS.length - 1), owned.guns, 58);
        picture.className = "shop-ship";
        row.append(text, picture, buy);
      } else {
        row.append(text, buy);
      }
      return row;
    })
  );
}

// ---------- skin shop ----------

const shownPrices = {};

// keeps a sale countdown ticking while the shop is open, and the price honest
setInterval(() => {
  if (shop.hidden || shipSection.hidden) return;
  for (const [id, skin] of Object.entries(SKINS)) {
    if (!skin.sale || skins.owned.includes(id)) continue;
    if (shownPrices[id] !== priceOf(skin)) showSkins();
    else skinCards.querySelector(".legendary small").textContent = timeLeft(skin);
  }
}, 1000);

function showSkins() {
  showTokens();
  document.getElementById("skin-count").textContent = skinsCollected();
  skinCards.replaceChildren(...byPrice(SKINS).map(skinCard));
  if (!inventory.hidden) showInventory();
}

// shop order: cheapest first, by the usual price rather than any sale
const rankOf = (thing) => (thing.boss ? 1e9 : thing.cost || 0); // boss prizes go last
const byPrice = (things) => Object.keys(things).sort((a, b) => rankOf(things[a]) - rankOf(things[b]));
const skinsCollected = () => `${skins.owned.length} of ${Object.keys(SKINS).length}`;

// one skin with its picture and a buy or wear button, for the shop and the inventory
function skinCard(id) {
  const skin = SKINS[id];
  const have = skins.owned.includes(id);
  const price = priceOf(skin);
  shownPrices[id] = price;
  const wearing = skins.wearing === id;
  const card = document.createElement("div");
  card.className = "skin-card";
  card.classList.toggle("wearing", wearing);
  card.classList.toggle("legendary", Boolean(skin.legendary));

  const name = document.createElement("b");
  name.textContent = skin.name;
  const button = document.createElement("button");
  if (wearing) {
    button.textContent = "Wearing";
    button.disabled = true;
  } else if (have) {
    button.textContent = "Wear";
    button.setAttribute("aria-label", `Wear the ${skin.name} skin`);
  } else if (!onSale(skin)) {
    button.textContent = "Gone";
    button.disabled = true;
  } else {
    const coin = document.createElement("span");
    coin.className = "coin";
    button.append(coin, ` ${price.toLocaleString("en-US")}`);
    button.setAttribute("aria-label", `Buy the ${skin.name} skin for ${price} tokens`);
    button.disabled = tokens < price;
  }
  button.addEventListener("click", () => pickSkin(id));
  card.append(shipPicture(owned.ship, owned.guns, 84, id), name);
  if (skin.legendary) {
    const badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = "★ RAREST ★";
    const limit = document.createElement("small");
    limit.textContent = have ? "You have it!" : onSale(skin) ? timeLeft(skin) : "No longer available";
    card.prepend(badge);
    card.append(limit);
  }
  card.append(button);
  return card;
}

// ---------- trail shop ----------

function showTrails() {
  const all = Object.keys(TRAILS).filter((id) => id !== "none");
  const have = all.filter((id) => trails.owned.includes(id));
  document.getElementById("trail-count").textContent = `${have.length} of ${all.length}`;
  document.getElementById("trail-cards").replaceChildren(...byPrice(TRAILS).map(trailCard));
}

function trailCard(id) {
  const { name, cost } = TRAILS[id];
  const using = trails.using === id;
  const card = document.createElement("div");
  card.className = using ? "skin-card trail-card wearing" : "skin-card trail-card";
  const title = document.createElement("b");
  title.textContent = name;
  const button = document.createElement("button");
  if (using) {
    button.textContent = "Using";
    button.disabled = true;
  } else if (trails.owned.includes(id)) {
    button.textContent = "Use";
    button.setAttribute("aria-label", id === "none" ? "Use no trail" : `Use the ${name} trail`);
  } else {
    const coin = document.createElement("span");
    coin.className = "coin";
    button.append(coin, ` ${cost}`);
    button.setAttribute("aria-label", `Buy the ${name} trail for ${cost} tokens`);
    button.disabled = tokens < cost;
  }
  button.addEventListener("click", () => {
    if (!trails.owned.includes(id)) {
      if (tokens < cost) return;
      tokens -= cost;
      trails.owned.push(id);
      saveTokens();
      sound.play("buy");
    }
    trails.using = id;
    trailPoints = [];
    trailBits = [];
    localStorage.setItem("spaceTrails", JSON.stringify(trails));
    refreshShop();
  });
  card.append(trailPicture(id), title, button);
  return card;
}

// ---------- password lock ----------

// Keeps other people using this device out of the account. Everything lives on the
// device, so this is a lock on the door, not online security. Only a salted hash is
// stored. Forgotten password: open /space/?reset-password once to remove the lock.
const lockScreen = document.getElementById("lock-screen");
const lockNote = document.getElementById("lock-note");
const passwordNote = document.getElementById("password-note");
let lock = null;
try {
  const saved = JSON.parse(localStorage.getItem("spaceLock"));
  if (saved && Array.isArray(saved.salt) && typeof saved.hash === "string") lock = saved;
} catch {
  // unreadable save: no lock
}

async function hashPassword(password, salt) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: Uint8Array.from(salt), iterations: 100000 },
    key,
    256
  );
  return Array.from(new Uint8Array(bits), (b) => b.toString(16).padStart(2, "0")).join("");
}

const isPassword = async (password) => (await hashPassword(password, lock.salt)) === lock.hash;

function showLock() {
  document.getElementById("lock-name").textContent = username ? `${username}'s account is locked` : "This account is locked";
  lockNote.textContent = "";
  document.getElementById("lock-input").value = "";
  lockScreen.hidden = false;
  // nothing behind it can be reached with the keyboard either
  for (const panel of [startOverlay, overlay, inventory]) panel.inert = true;
  document.getElementById("lock-input").focus();
}

function hideLock() {
  lockScreen.hidden = true;
  for (const panel of [startOverlay, overlay, inventory]) panel.inert = false;
  showGifts();
}

function showPasswordForm() {
  document.getElementById("password-label").textContent = lock ? "🔒 Password is on:" : "Password:";
  const input = document.getElementById("password-input");
  input.value = "";
  input.placeholder = lock ? "Current password" : "Make one up";
  document.getElementById("password-button").textContent = lock ? "Turn off" : "Set";
  document.getElementById("lock-now").hidden = !lock;
}

document.getElementById("password-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const password = document.getElementById("password-input").value;
  if (lock) {
    if (!(await isPassword(password))) {
      passwordNote.textContent = "That's not the password.";
      return;
    }
    lock = null;
    localStorage.removeItem("spaceLock");
    passwordNote.textContent = "Password turned off.";
  } else {
    if (password.length < 4) {
      passwordNote.textContent = "Use at least 4 letters or numbers.";
      return;
    }
    const salt = Array.from(crypto.getRandomValues(new Uint8Array(16)));
    lock = { salt, hash: await hashPassword(password, salt) };
    localStorage.setItem("spaceLock", JSON.stringify(lock));
    sessionStorage.setItem("spaceUnlocked", "1");
    passwordNote.textContent = "Password set! Don't forget it.";
  }
  showPasswordForm();
});

document.getElementById("lock-now").addEventListener("click", () => {
  sessionStorage.removeItem("spaceUnlocked");
  inventory.hidden = true;
  showLock();
});

document.getElementById("lock-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (await isPassword(document.getElementById("lock-input").value)) {
    // stays open until the tab is closed or Lock now is pressed
    sessionStorage.setItem("spaceUnlocked", "1");
    hideLock();
  } else {
    lockNote.textContent = "Wrong password. Try again!";
    document.getElementById("lock-input").select();
  }
});

// ---------- developer mode ----------

// For testing the game while it's being made. The password is asked for once per
// tab; only its salted hash is here, since anyone can read this file.
const DEV_SALT = [72, 170, 248, 198, 11, 116, 117, 241, 70, 71, 254, 3, 233, 97, 172, 6];
const DEV_HASH = "8fd39f99272d6432566eff75792cda67601c6fa8acf187850b5311d815e8d0be";
const DEV_LEVELS = BOSS_EVERY * BOSS_ORDER.length; // as buttons; type a number for later ones
const devForm = document.getElementById("dev-form");
const devInput = document.getElementById("dev-input");
const devNote = document.getElementById("dev-note");
const devLevels = document.getElementById("dev-levels");
const devOther = document.getElementById("dev-other");

function showDevPanel() {
  const allowed = sessionStorage.getItem("spaceDeveloper") === "1";
  devForm.hidden = allowed;
  devLevels.hidden = !allowed;
  devOther.hidden = !allowed;
  document.getElementById("dev-help").textContent = allowed
    ? "Pick a level. Nothing hurts you, ammo never runs out, and nothing is saved."
    : "Type the password to get in.";
  devNote.textContent = "";
  devInput.value = "";
  devPanel.hidden = false;
  devPanel.scrollTop = 0;
  if (!allowed) devInput.focus();
}

function playAsDeveloper(at) {
  developing = true;
  devPanel.hidden = true;
  startOverlay.classList.add("hide");
  document.activeElement.blur(); // so Space shoots instead of pressing a button
  init({ level: at, score: 0 });
}

function stopDeveloping() {
  running = false;
  developing = false;
  boss = null;
  warp = null;
  held.clear();
  devStop.hidden = true;
  boardArea.classList.remove("playing");
  sound.stopMusic();
  updateScoreboard();
  startOverlay.classList.remove("hide");
  showDevPanel();
}

for (let n = 1; n <= DEV_LEVELS; n++) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = n;
  if (n % BOSS_EVERY === 0) {
    const name = document.createElement("small");
    name.textContent = BOSS_NAMES[BOSS_ORDER[(n / BOSS_EVERY - 1) % BOSS_ORDER.length]];
    button.append(name);
  } else {
    button.className = "secondary";
  }
  button.setAttribute("aria-label", `Level ${button.textContent.replace(/^\d+/, "$& ").trim()}`);
  button.addEventListener("click", () => playAsDeveloper(n));
  devLevels.append(button);
}

devForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  // phones like to add a capital or a space
  if ((await hashPassword(devInput.value.trim().toLowerCase(), DEV_SALT)) === DEV_HASH) {
    sessionStorage.setItem("spaceDeveloper", "1");
    showDevPanel();
  } else {
    devNote.textContent = "Wrong password. Try again!";
    devInput.select();
  }
});
devOther.addEventListener("submit", (e) => {
  e.preventDefault();
  playAsDeveloper(clamp(Math.floor(Number(document.getElementById("dev-level").value)) || 1, 1, 99));
});
for (const button of document.querySelectorAll(".open-dev")) button.addEventListener("click", showDevPanel);
document.getElementById("dev-done").addEventListener("click", () => {
  devPanel.hidden = true;
  showTokens();
});
devStop.addEventListener("click", stopDeveloping);

// ---------- pilots ----------

function pilotButton(id) {
  const chosen = pilotFor(owned.ship) === id;
  const button = document.createElement("button");
  button.type = "button";
  button.className = chosen ? "pilot chosen" : "pilot";
  button.setAttribute("aria-pressed", String(chosen));
  button.append(pilotPicture(id), PILOTS[id].name);
  button.addEventListener("click", () => {
    choosePilot(id);
    showInventory();
    document.querySelector(".pilot.chosen").focus();
  });
  return button;
}

function choosePilot(id) {
  pilot = id;
  localStorage.setItem("spacePilot", id);
}

function pilotPicture(id) {
  const face = document.createElement("canvas");
  face.width = 120;
  face.height = 120;
  const g = face.getContext("2d");
  g.translate(60, 60);
  g.scale(4.4, 4.4);
  // the inside of a helmet
  g.fillStyle = "#fff";
  g.beginPath();
  g.arc(0, 0, 13, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#ffd166";
  g.beginPath();
  g.arc(0, 0, 9.5, 0, Math.PI * 2);
  g.fill();
  PILOTS[id].draw(g);
  return face;
}

// ---------- pilot shop ----------

function showPilotShop() {
  showTokens();
  const all = byPrice(PILOTS);
  document.getElementById("pilot-count").textContent = `${all.filter(hasPilot).length} of ${all.length}`;
  const forSale = all.filter((id) => PILOTS[id].cost || PILOTS[id].boss);
  document.getElementById("pilot-cards").replaceChildren(...forSale.map(pilotCard));
}

function pilotCard(id) {
  const { name, cost, boss: prizeFor } = PILOTS[id];
  const flying = pilotFor(owned.ship) === id;
  const card = document.createElement("div");
  card.className = flying ? "skin-card wearing" : "skin-card";
  const title = document.createElement("b");
  title.textContent = name;
  const button = document.createElement("button");
  if (flying) {
    button.textContent = "Flying";
    button.disabled = true;
  } else if (hasPilot(id)) {
    button.textContent = "Pick";
    button.setAttribute("aria-label", `Pick the ${name} pilot`);
  } else if (prizeFor) {
    button.textContent = "Beat boss";
    button.setAttribute("aria-label", `Beat the ${BOSS_NAMES[prizeFor]} to win this pilot`);
    button.disabled = true;
  } else {
    const coin = document.createElement("span");
    coin.className = "coin";
    button.append(coin, ` ${cost}`);
    button.setAttribute("aria-label", `Buy the ${name} pilot for ${cost} tokens`);
    button.disabled = tokens < cost;
  }
  button.addEventListener("click", () => {
    if (!hasPilot(id)) {
      if (prizeFor || tokens < cost) return;
      tokens -= cost;
      boughtPilots.push(id);
      localStorage.setItem("spacePilots", JSON.stringify(boughtPilots));
      saveTokens();
      sound.play("buy");
    }
    choosePilot(id);
    refreshShop();
  });
  card.append(pilotPicture(id), title, button);
  return card;
}

// ---------- inventory ----------

// the name stays on this device, like the rest of the save
const NAME_LENGTH = 14;
const cleanName = (name) => name.replace(/\s+/g, " ").trim().slice(0, NAME_LENGTH);
let username = cleanName(localStorage.getItem("spaceName") || "");

// Presents for certain usernames (lowercase). Each is given once per device and
// kept; to give another, add an entry with a new id.
const GIFTS = {
  grayson: [
    { id: "cat", pilot: "cat" },
    { id: "tokens-100", tokens: 100 },
    { id: "cyclops", pilot: "cyclops" },
    { id: "flower", pilot: "flower" },
    { id: "alien", pilot: "alien" },
  ],
};
function savedList(key) {
  try {
    const list = JSON.parse(localStorage.getItem(key));
    return Array.isArray(list) ? list : [];
  } catch {
    return []; // unreadable save
  }
}

function giveGifts() {
  const name = username.toLowerCase();
  if (!Object.hasOwn(GIFTS, name)) return;
  const given = savedList("spaceGifts");
  // the first gift was recorded under an older name
  if (localStorage.getItem("spaceGiftSeen") === "cat" && !given.includes("cat")) given.push("cat");

  const presents = GIFTS[name].filter((gift) => !given.includes(gift.id));
  for (const gift of presents) {
    if (gift.tokens) {
      tokens += gift.tokens;
      saveTokens();
    } else if (!hasPilot(gift.pilot)) {
      boughtPilots.push(gift.pilot);
      localStorage.setItem("spacePilots", JSON.stringify(boughtPilots));
    }
  }
  if (presents.length) {
    localStorage.setItem("spaceGifts", JSON.stringify([...given, ...presents.map((gift) => gift.id)]));
    showTokens();
    if (!inventory.hidden) showInventory();
  }

  // Everything is unwrapped on screen once. Pilots given before this screen existed
  // get their turn too, but not tokens, which would look like getting them twice.
  const unwrapped = savedList("spaceGiftsUnwrapped");
  toUnwrap = GIFTS[name].filter(
    (gift) => !unwrapped.includes(gift.id) && (gift.pilot || presents.includes(gift))
  );
  showGifts();
}

let toUnwrap = [];

// a picture of one gift, for the pop-up and the inventory
function presentCard(gift) {
  const card = document.createElement("div");
  card.className = "present";
  let picture;
  if (gift.pilot) {
    picture = pilotPicture(gift.pilot);
  } else {
    picture = document.createElement("span");
    picture.className = "coin";
  }
  const label = document.createElement("b");
  label.textContent = gift.pilot ? `${PILOTS[gift.pilot].name} pilot` : `${gift.tokens} tokens`;
  card.append(picture, label);
  return card;
}

function showGifts() {
  // a locked account opens its presents after the password
  if (!toUnwrap.length || !lockScreen.hidden) return;
  document.getElementById("gift-for").textContent = `For ${username}`;
  document.getElementById("presents").replaceChildren(...toUnwrap.map(presentCard));
  localStorage.setItem(
    "spaceGiftsUnwrapped",
    JSON.stringify([...savedList("spaceGiftsUnwrapped"), ...toUnwrap.map((gift) => gift.id)])
  );
  toUnwrap = [];
  giftScreen.hidden = false;
  for (const el of document.querySelectorAll("header, #board-area")) el.inert = true;
  document.getElementById("gift-done").focus();
  sound.play("gold");
}

function closeGifts() {
  giftScreen.hidden = true;
  for (const el of document.querySelectorAll("header, #board-area")) el.inert = false;
}
document.getElementById("gift-done").addEventListener("click", closeGifts);
document.getElementById("gift-close").addEventListener("click", closeGifts);
giftScreen.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeGifts();
});

function showName() {
  document.getElementById("welcome").textContent =
    (username ? `Welcome, ${username}! ` : "") + `Account Level ${account}`;
  document.getElementById("inventory-title").textContent = username ? `${username}'s Inventory` : "Your Inventory";
}

function showInventory() {
  showTokens();
  showName();
  const stats = {
    "Account level": account,
    Ship: `Level ${owned.ship + 1} of ${SHIPS.length}`,
    Guns: `${owned.guns} of ${UPGRADES.guns.costs.length}`,
    "Ammo crates": `${owned.ammo} of ${UPGRADES.ammo.costs.length}`,
    Skins: skinsCollected(),
    "Best score": best,
  };
  document.getElementById("inventory-stats").replaceChildren(
    ...Object.entries(stats).map(([label, value]) => {
      const item = document.createElement("span");
      const strong = document.createElement("b");
      strong.textContent = value;
      item.append(`${label}: `, strong);
      return item;
    })
  );
  // every gift this device has been given
  const given = savedList("spaceGifts");
  const gifts = Object.values(GIFTS).flat().filter((gift) => given.includes(gift.id));
  document.getElementById("gifts-title").hidden = !gifts.length;
  document.getElementById("inventory-gifts").replaceChildren(...gifts.map(presentCard));
  document.getElementById("pilots").replaceChildren(
    ...byPrice(PILOTS).filter(hasPilot).map(pilotButton)
  );
  document.getElementById("inventory-trails").replaceChildren(
    ...byPrice(TRAILS).filter((id) => trails.owned.includes(id)).map(trailCard)
  );
  // in shop order, only what you own
  const mine = byPrice(SKINS).filter((id) => skins.owned.includes(id));
  document.getElementById("inventory-cards").replaceChildren(...mine.map(skinCard));
}

// limited skins can't be bought once their time is up
const onSale = (skin) => !skin.until || Date.now() < skin.until;

const saleLeft = (skin) => (skin.sale ? Math.max(0, skin.sale.ends - Date.now()) : 0);
const priceOf = (skin) => (saleLeft(skin) > 0 ? skin.sale.cost : skin.cost);

function timeLeft(skin) {
  const sale = saleLeft(skin);
  if (sale > 0) {
    const seconds = Math.ceil(sale / 1000);
    return `SALE! Ends in ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  }
  const days = Math.ceil((skin.until - Date.now()) / 86400000);
  return days > 1 ? `Limited time: ${days} days left` : "Limited time: LAST DAY!";
}

// buys the skin if needed, then puts it on
function pickSkin(id) {
  if (!skins.owned.includes(id)) {
    // the price may have changed since the shop was opened
    const price = priceOf(SKINS[id]);
    if (price !== shownPrices[id]) {
      showSkins();
      return;
    }
    if (tokens < price || !onSale(SKINS[id])) return;
    tokens -= price;
    skins.owned.push(id);
    saveTokens();
    sound.play("buy");
  }
  skins.wearing = id;
  localStorage.setItem("spaceSkins", JSON.stringify(skins));
  refreshShop();
}

// any purchase changes what you can afford everywhere, and how the ship looks
function refreshShop() {
  showShop();
  showSkins();
  showPilotShop();
  showTrails();
}

function buyUpgrade(id) {
  const cost = UPGRADES[id].costs[owned[id]];
  if (cost === undefined || tokens < cost) return;
  tokens -= cost;
  owned[id] += 1;
  saveTokens();
  localStorage.setItem("spaceUpgrades", JSON.stringify(owned));
  sound.play("buy");
  refreshShop();
}

// ---------- controls ----------

const keyDir = (e) => KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key];

window.addEventListener("keydown", (e) => {
  // Enter plays again. The button isn't focused for you, because a player still
  // hammering Space when the game ends would restart it by accident.
  if (e.key === "Enter" && !e.repeat && overlay.classList.contains("show") && upgradesPanel.hidden && shop.hidden && inventory.hidden && devPanel.hidden && e.target === document.body) {
    if (checkpoint) continueGame();
    else newGame();
    return;
  }
  const dir = keyDir(e);
  if (!dir || !running || e.metaKey || e.ctrlKey || e.altKey) return;
  e.preventDefault();
  held.add(dir);
});
window.addEventListener("keyup", (e) => held.delete(keyDir(e)));
window.addEventListener("blur", () => held.clear());

// Drag anywhere, even beside the board: the ship moves with the finger, not
// under it, and a bit further than the finger so small thumb moves are enough.
// A second finger anywhere shoots, the same as the FIRE button.
const TOUCH_SPEED = 1.7;
const MOUSE_SPEED = 1.25;
let drag = null;
let fireFinger = null;
boardArea.addEventListener("pointerdown", (e) => {
  if (!running || e.target.closest("button")) return;
  if (drag) {
    if (e.pointerType === "touch" && fireFinger === null) {
      fireFinger = e.pointerId;
      held.add("fire");
    }
    return;
  }
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, touch: e.pointerType === "touch" };
  boardArea.setPointerCapture(e.pointerId);
});
boardArea.addEventListener("pointermove", (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  if (running && !warp) {
    const scale = (W / canvas.clientWidth) * (drag.touch ? TOUCH_SPEED : MOUSE_SPEED) * (slowTimer > 0 ? 0.55 : 1);
    placeShip(ship.x + (e.clientX - drag.x) * scale, ship.y + (e.clientY - drag.y) * scale);
  }
  drag.x = e.clientX;
  drag.y = e.clientY;
});
const endDrag = (e) => {
  if (drag && e.pointerId === drag.id) drag = null;
  if (e.pointerId === fireFinger) {
    fireFinger = null;
    held.delete("fire");
  }
};
for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
  boardArea.addEventListener(type, endDrag);
}

function showMute() {
  muteBtn.textContent = sound.muted ? "🔇" : "🔊";
  muteBtn.setAttribute("aria-label", sound.muted ? "Turn sound on" : "Turn sound off");
}
muteBtn.addEventListener("click", () => {
  sound.toggleMute();
  showMute();
  muteBtn.blur(); // so Space or Enter mid-game doesn't press it again
});
showMute();

fireBtn.addEventListener("pointerdown", (e) => {
  fireBtn.setPointerCapture(e.pointerId);
  if (running) held.add("fire");
});
fireBtn.addEventListener("lostpointercapture", () => held.delete("fire"));
fireBtn.addEventListener("contextmenu", (e) => e.preventDefault());

for (const button of document.querySelectorAll(".open-upgrades")) {
  button.addEventListener("click", () => {
    refreshShop();
    upgradesPanel.hidden = false;
    upgradesPanel.scrollTop = 0;
  });
}
document.getElementById("upgrades-done").addEventListener("click", () => {
  upgradesPanel.hidden = true;
  showTokens(); // the start screen shows the ship as it is now
  draw();
});
for (const button of document.querySelectorAll(".open-shop")) {
  button.addEventListener("click", () => {
    refreshShop();
    shop.hidden = false;
    shop.scrollTop = 0;
  });
}
for (const button of document.querySelectorAll(".open-inventory")) {
  button.addEventListener("click", () => {
    nameInput.value = username;
    passwordNote.textContent = "";
    showPasswordForm();
    inventory.hidden = false;
    inventory.scrollTop = 0;
    showInventory();
  });
}
nameInput.maxLength = NAME_LENGTH;
nameInput.addEventListener("input", () => {
  username = cleanName(nameInput.value);
  localStorage.setItem("spaceName", username);
  showName();
  giveGifts();
});
document.getElementById("name-form").addEventListener("submit", (e) => {
  e.preventDefault();
  nameInput.blur();
});
document.getElementById("inventory-done").addEventListener("click", () => {
  inventory.hidden = true;
  showTokens();
  draw();
});
showName();
const shopTabs = document.querySelectorAll("#shop-tabs button");
for (const tab of shopTabs) {
  tab.addEventListener("click", () => {
    for (const other of shopTabs) {
      other.setAttribute("aria-pressed", String(other === tab));
      document.getElementById(other.dataset.section).hidden = other !== tab;
    }
    shop.scrollTop = 0;
  });
}
document.getElementById("shop-done").addEventListener("click", () => {
  shop.hidden = true;
  showTokens(); // the start screen shows the ship as it is now
  draw();
});
showTokens();

for (const button of document.querySelectorAll(".continue")) {
  button.addEventListener("click", () => {
    startOverlay.classList.add("hide");
    continueGame();
  });
}
showContinue();
restartBtn.addEventListener("click", newGame);
startBtn.addEventListener("click", () => {
  startOverlay.classList.add("hide");
  newGame();
});

if (lock && new URLSearchParams(location.search).has("reset-password")) {
  lock = null;
  localStorage.removeItem("spaceLock");
}
if (lock && !sessionStorage.getItem("spaceUnlocked")) showLock();
giveGifts();

window.addEventListener("resize", layout);

bestEl.textContent = best;
layout();
