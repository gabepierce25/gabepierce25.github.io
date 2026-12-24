const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const isMobile = window.matchMedia("(pointer: coarse)").matches;
const W = isMobile ? 480 : 800;
const H = isMobile ? 720 : 800;
canvas.width = W;
canvas.height = H;

const SHIP_R = 22; // hit radius, a little smaller than the drawn ship
const SHIP_SPEED = 420; // px per second with the keyboard
const SHIP_TOP = H * 0.38; // the ship stays below the monsters
const START_LIVES = 3;
const SAFE_SECONDS = 2; // can't be hit again right after a hit
const RAMP_SECONDS = 90; // time to reach full difficulty
const MONSTER_R = 30;
const SHOT_R = 7;

const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");
const livesEl = document.getElementById("lives");
const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlay-title");
const overlayMsg = document.getElementById("overlay-msg");
const restartBtn = document.getElementById("restart-btn");
const startOverlay = document.getElementById("start-overlay");
const startBtn = document.getElementById("start-btn");

const KEYS = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  w: "up",
  s: "down",
  a: "left",
  d: "right",
};

const rand = (min, max) => min + Math.random() * (max - min);
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const lerp = (a, b, t) => a + (b - a) * t;
const touching = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) < a.r + b.r;

const stars = Array.from({ length: 90 }, () => ({
  x: rand(0, W),
  y: rand(0, H),
  size: rand(0.6, 2.4),
}));

const held = new Set();
let ship, asteroids, monsters, shots, sparks;
let score, lives, elapsed, asteroidTimer, monsterTimer, lastFrame;
let best = Number(localStorage.getItem("spaceBest") || 0);
let running = false;

function init() {
  ship = { x: W / 2, y: H * 0.8, r: SHIP_R, safe: SAFE_SECONDS };
  asteroids = [];
  monsters = [];
  shots = [];
  sparks = [];
  held.clear();
  score = 0;
  lives = START_LIVES;
  elapsed = 0;
  asteroidTimer = 0.6;
  monsterTimer = 6;
  updateScoreboard();
  overlay.classList.remove("show");
  running = true;
  lastFrame = null;
  requestAnimationFrame(frame);
}

function updateScoreboard() {
  scoreEl.textContent = score;
  bestEl.textContent = best;
  livesEl.textContent = "❤️".repeat(lives) + "🖤".repeat(START_LIVES - lives);
  livesEl.setAttribute("aria-label", `${lives} of ${START_LIVES} lives left`);
}

function addScore(points) {
  score += points;
  updateScoreboard();
}

// 0 at the start of a game, 1 once it is as hard as it gets
function difficulty() {
  return Math.min(1, elapsed / RAMP_SECONDS);
}

function spawnAsteroid() {
  const r = rand(16, 44);
  // some are aimed at the ship, so sitting still in a corner doesn't work
  const x = Math.random() < 0.3 ? ship.x : rand(0, W);
  const points = Array.from({ length: 11 }, (_, i) => {
    const angle = (i / 11) * Math.PI * 2;
    const dist = r * rand(0.82, 1.12);
    return { x: Math.cos(angle) * dist, y: Math.sin(angle) * dist };
  });
  asteroids.push({
    x,
    y: -r * 1.2,
    r,
    vx: rand(-40, 40),
    vy: rand(150, 240) * lerp(1, 1.8, difficulty()),
    angle: rand(0, Math.PI * 2),
    spin: rand(-1.8, 1.8),
    points,
  });
}

function spawnMonster() {
  const fromLeft = Math.random() < 0.5;
  monsters.push({
    x: fromLeft ? W * 0.25 : W * 0.75,
    y: -MONSTER_R * 2,
    r: MONSTER_R,
    homeY: rand(60, H * 0.24),
    vx: (fromLeft ? 1 : -1) * rand(70, 130),
    age: 0,
    stay: rand(9, 13),
    reload: 1.8,
    color: Math.random() < 0.5 ? "#9d4edd" : "#2a9d8f",
  });
}

function shootAtShip(m) {
  const angle = Math.atan2(ship.y - m.y, ship.x - m.x);
  const speed = lerp(230, 340, difficulty());
  shots.push({
    x: m.x,
    y: m.y + 12,
    r: SHOT_R,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
  });
}

function burst(x, y) {
  for (let i = 0; i < 26; i++) {
    const angle = rand(0, Math.PI * 2);
    const speed = rand(40, 260);
    sparks.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: rand(0.3, 0.8),
    });
  }
}

function hitShip() {
  lives -= 1;
  ship.safe = SAFE_SECONDS;
  burst(ship.x, ship.y);
  updateScoreboard();
  if (lives === 0) gameOver();
}

function move(thing, dt) {
  thing.x += thing.vx * dt;
  thing.y += thing.vy * dt;
}

function placeShip(x, y) {
  ship.x = clamp(x, 32, W - 32);
  ship.y = clamp(y, SHIP_TOP, H - 42);
}

function update(dt) {
  elapsed += dt;
  const hard = difficulty();

  // ship
  let dx = held.has("right") - held.has("left");
  let dy = held.has("down") - held.has("up");
  if (dx && dy) {
    dx *= Math.SQRT1_2;
    dy *= Math.SQRT1_2;
  }
  placeShip(ship.x + dx * SHIP_SPEED * dt, ship.y + dy * SHIP_SPEED * dt);
  ship.safe = Math.max(0, ship.safe - dt);

  // new arrivals (fewer on the narrower mobile board)
  asteroidTimer -= dt;
  if (asteroidTimer <= 0) {
    spawnAsteroid();
    asteroidTimer = lerp(0.85, 0.34, hard) * rand(0.7, 1.3) * (isMobile ? 1.45 : 1);
  }
  monsterTimer -= dt;
  if (monsterTimer <= 0) {
    const maxMonsters = isMobile ? 2 : 3;
    if (monsters.length < 1 + Math.floor(hard * (maxMonsters - 1))) spawnMonster();
    monsterTimer = lerp(5, 2.5, hard);
  }

  for (const a of asteroids) {
    move(a, dt);
    a.angle += a.spin * dt;
  }

  for (const m of monsters) {
    m.age += dt;
    if (m.age > m.stay) {
      m.y -= 160 * dt; // gives up and flies off
      continue;
    }
    m.y += (m.homeY - m.y) * Math.min(1, dt * 2.5);
    m.x += m.vx * dt;
    if (m.x < m.r + 10) m.vx = Math.abs(m.vx);
    if (m.x > W - m.r - 10) m.vx = -Math.abs(m.vx);
    m.reload -= dt;
    if (m.reload <= 0) {
      shootAtShip(m);
      m.reload = lerp(1.9, 1.1, hard) * rand(0.85, 1.2);
    }
  }

  for (const s of shots) move(s, dt);
  for (const s of sparks) {
    move(s, dt);
    s.life -= dt;
  }
  sparks = sparks.filter((s) => s.life > 0);

  // hits: whatever struck the ship is used up
  if (ship.safe === 0) {
    const list = [asteroids, shots].find((l) => l.some((t) => touching(t, ship)));
    if (list) {
      list.splice(list.findIndex((t) => touching(t, ship)), 1);
      hitShip();
      if (!running) return;
    }
  }

  // points for everything you got past
  const asteroidsLeft = asteroids.filter((a) => a.y < H + a.r * 1.2);
  const monstersLeft = monsters.filter((m) => m.age <= m.stay || m.y > -m.r * 2);
  const points =
    asteroids.length - asteroidsLeft.length + 5 * (monsters.length - monstersLeft.length);
  asteroids = asteroidsLeft;
  monsters = monstersLeft;
  shots = shots.filter((s) => s.x > -20 && s.x < W + 20 && s.y > -20 && s.y < H + 20);
  if (points) addScore(points);
}

function gameOver() {
  running = false;
  if (score > best) {
    best = score;
    localStorage.setItem("spaceBest", String(best));
    overlayTitle.textContent = "New Best Score! 🎉";
  } else {
    overlayTitle.textContent = "Game Over";
  }
  updateScoreboard();
  const seconds = Math.floor(elapsed);
  overlayMsg.textContent = `You scored ${score} and survived ${seconds} second${seconds === 1 ? "" : "s"}.`;
  overlay.classList.add("show");
  restartBtn.focus({ preventScroll: true });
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
  ctx.fillStyle = "#fff";
  for (const s of stars) {
    ctx.globalAlpha = 0.25 + s.size * 0.25;
    const y = (s.y + (elapsed || 0) * s.size * 28) % H;
    ctx.fillRect(s.x, y, s.size, s.size);
  }
  ctx.globalAlpha = 1;
}

function drawAsteroid(a) {
  ctx.save();
  ctx.translate(a.x, a.y);
  ctx.rotate(a.angle);
  ctx.beginPath();
  for (const p of a.points) ctx.lineTo(p.x, p.y);
  ctx.closePath();
  ctx.fillStyle = "#8d7b6c";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#5c4f45";
  ctx.stroke();
  ctx.fillStyle = "#6f6055";
  for (const [x, y, r] of [[-0.35, -0.25, 0.22], [0.35, 0.1, 0.17], [-0.1, 0.45, 0.13]]) {
    ctx.beginPath();
    ctx.arc(x * a.r, y * a.r, r * a.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawMonster(m) {
  const r = m.r;
  ctx.save();
  ctx.translate(m.x, m.y);

  // horns
  ctx.fillStyle = "#ffe8b0";
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * r * 0.75, -r * 0.55);
    ctx.lineTo(side * r * 0.95, -r * 1.35);
    ctx.lineTo(side * r * 0.3, -r * 0.85);
    ctx.fill();
  }

  // head and wiggling tentacles
  ctx.fillStyle = m.color;
  ctx.strokeStyle = m.color;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  for (let i = -1; i <= 1; i++) {
    const wiggle = Math.sin(m.age * 6 + i) * 6;
    ctx.beginPath();
    ctx.moveTo(i * r * 0.6, r * 0.6);
    ctx.quadraticCurveTo(i * r * 0.6 - wiggle, r * 1.1, i * r * 0.7 + wiggle, r * 1.45);
    ctx.stroke();
  }

  // eye, watching the ship
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(0, -r * 0.2, r * 0.45, 0, Math.PI * 2);
  ctx.fill();
  const look = Math.atan2(ship.y - m.y, ship.x - m.x);
  ctx.fillStyle = "#1a1a2e";
  ctx.beginPath();
  ctx.arc(Math.cos(look) * r * 0.2, -r * 0.2 + Math.sin(look) * r * 0.2, r * 0.2, 0, Math.PI * 2);
  ctx.fill();

  // mouth glows just before it shoots
  const aboutToShoot = m.reload < 0.45 && m.age <= m.stay;
  ctx.fillStyle = aboutToShoot ? "#ff4d6d" : "#1a1a2e";
  ctx.beginPath();
  ctx.ellipse(0, r * 0.52, r * 0.38, r * (aboutToShoot ? 0.26 : 0.12), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawShot(s) {
  ctx.fillStyle = "rgba(255, 77, 109, 0.35)";
  ctx.beginPath();
  ctx.arc(s.x, s.y, s.r * 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ff4d6d";
  ctx.beginPath();
  ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(s.x, s.y, s.r * 0.45, 0, Math.PI * 2);
  ctx.fill();
}

function drawShip() {
  ctx.save();
  ctx.translate(ship.x, ship.y);
  // see-through pulse while it can't be hit
  if (ship.safe > 0) ctx.globalAlpha = 0.55 + 0.3 * Math.sin(ship.safe * 14);

  // flame
  const flame = 14 + Math.sin(elapsed * 40) * 5;
  ctx.fillStyle = "#ff7b00";
  ctx.beginPath();
  ctx.moveTo(-9, 28);
  ctx.lineTo(0, 30 + flame);
  ctx.lineTo(9, 28);
  ctx.fill();

  // wings
  ctx.fillStyle = "#e63946";
  ctx.beginPath();
  ctx.moveTo(-16, 2);
  ctx.lineTo(-32, 28);
  ctx.lineTo(-12, 24);
  ctx.moveTo(16, 2);
  ctx.lineTo(32, 28);
  ctx.lineTo(12, 24);
  ctx.fill();

  // body
  ctx.fillStyle = "#dfe6f0";
  ctx.beginPath();
  ctx.moveTo(0, -42);
  ctx.quadraticCurveTo(24, -16, 19, 18);
  ctx.lineTo(12, 30);
  ctx.lineTo(-12, 30);
  ctx.lineTo(-19, 18);
  ctx.quadraticCurveTo(-24, -16, 0, -42);
  ctx.fill();

  // astronaut in the window
  ctx.fillStyle = "#48cae4";
  ctx.strokeStyle = "#ffb703";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(0, 0, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffd166";
  ctx.beginPath();
  ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1a1a2e";
  for (const x of [-3.5, 3.5]) {
    ctx.beginPath();
    ctx.arc(x, -2, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = "#1a1a2e";
  ctx.lineWidth = 1.6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(0, 0, 5, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  ctx.restore();
}

function draw() {
  ctx.clearRect(0, 0, W, H);
  drawStars();
  if (!ship) return;
  asteroids.forEach(drawAsteroid);
  monsters.forEach(drawMonster);
  shots.forEach(drawShot);
  if (lives > 0) drawShip();
  for (const s of sparks) {
    ctx.globalAlpha = Math.min(1, s.life * 2);
    ctx.fillStyle = "#ffb703";
    ctx.fillRect(s.x - 2, s.y - 2, 5, 5);
  }
  ctx.globalAlpha = 1;
}

// ---------- controls ----------

const keyDir = (e) => KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key];

window.addEventListener("keydown", (e) => {
  const dir = keyDir(e);
  if (!dir || !running || e.metaKey || e.ctrlKey || e.altKey) return;
  e.preventDefault();
  held.add(dir);
});
window.addEventListener("keyup", (e) => held.delete(keyDir(e)));
window.addEventListener("blur", () => held.clear());

// drag anywhere on the board: the ship moves with the finger, not under it
let drag = null;
canvas.addEventListener("pointerdown", (e) => {
  if (drag) return;
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener("pointermove", (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  if (running) {
    const scale = (W / canvas.clientWidth) * 1.25;
    placeShip(ship.x + (e.clientX - drag.x) * scale, ship.y + (e.clientY - drag.y) * scale);
  }
  drag.x = e.clientX;
  drag.y = e.clientY;
});
const endDrag = (e) => {
  if (drag && e.pointerId === drag.id) drag = null;
};
canvas.addEventListener("pointerup", endDrag);
canvas.addEventListener("pointercancel", endDrag);

restartBtn.addEventListener("click", init);
startBtn.addEventListener("click", () => {
  startOverlay.classList.add("hide");
  init();
});

bestEl.textContent = best;
draw();
