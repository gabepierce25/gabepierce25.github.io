const $ = (id) => document.getElementById(id);
const canvas = $("game");
const ctx = canvas.getContext("2d");

const MAX_PULL = 170; // how far to drag for full power
const MIN_PULL = 12; // shorter drags cancel the shot

// The course is turned on its side when the window is wide, so it always fits.
const wide = matchMedia("(orientation: landscape)");

// /golf/?hole=7 starts at that hole, for testing. Best scores aren't saved in that mode.
const testHole = Number(new URLSearchParams(location.search).get("hole"));
const firstHole = testHole >= 1 && testHole <= HOLES.length ? Math.floor(testHole) - 1 : 0;

let index = 0;
let round = newRound(firstHole);
let strokes = 0;
let scores = [];
let playing = false;
let drag = null;
let sink = 0; // 0 to 1 while the ball drops into the cup

// ---------- sound ----------

let audio;
let muted = localStorage.getItem("golfMuted") === "1";

function beep(from, to, length, volume, type = "sine", delay = 0) {
  if (muted || !audio) return;
  const start = audio.currentTime + delay;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, start);
  osc.frequency.exponentialRampToValueAtTime(to, start + length);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + length);
  osc.connect(gain).connect(audio.destination);
  osc.start(start);
  osc.stop(start + length);
}

function showMute() {
  $("mute").textContent = muted ? "🔇" : "🔊";
  $("mute").setAttribute("aria-label", muted ? "Turn sound on" : "Turn sound off");
}

$("mute").addEventListener("click", () => {
  muted = !muted;
  localStorage.setItem("golfMuted", muted ? "1" : "0");
  showMute();
});

// ---------- game ----------

const sum = (list) => list.reduce((a, b) => a + b, 0);

function versusPar(diff) {
  return diff === 0 ? "even par" : `${Math.abs(diff)} ${diff > 0 ? "over" : "under"} par`;
}

function showScore() {
  $("hole").textContent = `${index + 1}/${HOLES.length}`;
  $("par").textContent = HOLES[index].par;
  $("strokes").textContent = strokes;
  $("total").textContent = sum(scores) + (round.done ? 0 : strokes);
}

let toastTimer;
function toast(text) {
  $("toast").textContent = text;
  $("toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("toast").classList.remove("show"), 1600);
}

function startHole(i) {
  index = i;
  round = newRound(i);
  strokes = 0;
  sink = 0;
  drag = null;
  playing = true;
  $("overlay").classList.remove("show");
  showScore();
  toast(`Hole ${i + 1}: ${HOLES[i].name}`);
}

function startGame() {
  audio = audio || new (window.AudioContext || window.webkitAudioContext)();
  audio.resume();
  scores = [];
  startHole(firstHole);
}

function showOverlay(title, message, button, action) {
  $("overlay-title").textContent = title;
  $("overlay-msg").textContent = message;
  $("overlay-btn").textContent = button;
  $("overlay-btn").onclick = action;
  $("overlay").classList.add("show");
  $("overlay-btn").focus({ preventScroll: true });
}

function resultName(diff) {
  if (strokes === 1) return "Hole in one! 🎉";
  if (diff <= -2) return "Eagle!";
  return { "-1": "Birdie!", 0: "Par!", 1: "Bogey", 2: "Double bogey" }[diff] || "In the hole!";
}

function finishHole() {
  playing = false;
  $("card").hidden = true;
  if (index + 1 < HOLES.length) {
    const count = `${strokes} ${strokes === 1 ? "stroke" : "strokes"}`;
    showOverlay(resultName(strokes - HOLES[index].par), `${count} on a par ${HOLES[index].par}`, "Next Hole", () => startHole(index + 1));
    return;
  }

  const total = sum(scores);
  const pars = HOLES.slice(firstHole).map((h) => h.par);
  let message = `${total} strokes, ${versusPar(total - sum(pars))}.`;
  if (firstHole === 0) {
    const best = Number(localStorage.getItem("golfBest"));
    if (!best || total < best) {
      localStorage.setItem("golfBest", total);
      message += " New best!";
    } else {
      message += ` Best: ${best}.`;
    }
  }
  const row = (label, cells) => `<tr><th scope="row">${label}</th>${cells.map((c) => `<td>${c}</td>`).join("")}</tr>`;
  $("card").innerHTML = row("Hole", pars.map((_, i) => firstHole + i + 1)) + row("Par", pars) + row("You", scores);
  $("card").hidden = false;
  showOverlay("Course complete! ⛳", message, "Play Again", startGame);
}

function onEvent(event, speed) {
  if (event === "bounce" && speed > 40) beep(320, 180, 0.07, Math.min(0.25, speed / 2500), "triangle");
  if (event === "water") {
    strokes++;
    showScore();
    toast("Splash! 1 extra stroke");
    beep(500, 90, 0.4, 0.25);
  }
  if (event === "cup") {
    scores.push(strokes);
    showScore();
    beep(300, 140, 0.15, 0.3);
    [523, 659, 784].forEach((f, i) => beep(f, f, 0.22, 0.15, "triangle", 0.2 + i * 0.11));
    setTimeout(finishHole, 900);
  }
}

// ---------- aiming: drag back anywhere on the board, let go to putt ----------

const canAim = () => playing && !round.done && !isMoving(round);

function aim() {
  const scale = canvas.clientWidth / (wide.matches ? WORLD.h : WORLD.w);
  const sx = (drag.x - drag.startX) / scale;
  const sy = (drag.y - drag.startY) / scale;
  // screen direction to course direction
  const [dx, dy] = wide.matches ? [sy, -sx] : [sx, sy];
  const pull = Math.hypot(dx, dy);
  return { angle: Math.atan2(-dy, -dx), power: pull < MIN_PULL ? 0 : Math.min(1, pull / MAX_PULL) };
}

canvas.addEventListener("pointerdown", (e) => {
  if (!canAim() || drag || e.button !== 0) return;
  canvas.setPointerCapture(e.pointerId);
  drag = { id: e.pointerId, startX: e.clientX, startY: e.clientY, x: e.clientX, y: e.clientY };
});

canvas.addEventListener("pointermove", (e) => {
  if (drag && e.pointerId === drag.id) Object.assign(drag, { x: e.clientX, y: e.clientY });
});

canvas.addEventListener("pointerup", (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  Object.assign(drag, { x: e.clientX, y: e.clientY });
  const { angle, power } = aim();
  drag = null;
  if (!power || !canAim()) return;
  hit(round, angle, power);
  strokes++;
  showScore();
  beep(700, 300, 0.06, 0.1 + power * 0.2, "triangle");
});

canvas.addEventListener("pointercancel", () => (drag = null));

// ---------- drawing ----------

function shape(points) {
  ctx.beginPath();
  points.forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.closePath();
}

function circle(x, y, r, color) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function patch(s, fill, edge) {
  ctx.beginPath();
  ctx.roundRect(s.x, s.y, s.w, s.h, s.r);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = edge;
  ctx.stroke();
}

const WOOD = "#b5733c";
const WOOD_DARK = "#7f4a1f";

function solid(points, fill = WOOD, edge = WOOD_DARK) {
  ctx.save();
  shape(points);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.clip(); // keep the edge inside, so it matches where the ball bounces
  ctx.lineWidth = 6;
  ctx.strokeStyle = edge;
  ctx.stroke();
  ctx.restore();
}

function draw() {
  const turned = wide.matches;
  const width = Math.round(canvas.clientWidth * devicePixelRatio);
  const height = Math.round(canvas.clientHeight * devicePixelRatio);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const s = width / (turned ? WORLD.h : WORLD.w);
  if (turned) ctx.setTransform(0, s, -s, 0, WORLD.h * s, 0);
  else ctx.setTransform(s, 0, 0, s, 0, 0);

  const { hole, ball, time } = round;
  ctx.fillStyle = "#1f5138";
  ctx.fillRect(0, 0, WORLD.w, WORLD.h);

  // wooden border, then the green on top, so the inner edge is where the ball bounces
  ctx.lineJoin = "round";
  shape(hole.outline);
  ctx.lineWidth = 32;
  ctx.strokeStyle = WOOD_DARK;
  ctx.stroke();
  ctx.lineWidth = 24;
  ctx.strokeStyle = WOOD;
  ctx.stroke();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = "#4fae6a";
  ctx.fillRect(0, 0, WORLD.w, WORLD.h);
  ctx.fillStyle = "#58b973";
  for (let y = 0; y < WORLD.h; y += 80) ctx.fillRect(0, y, WORLD.w, 40);
  for (const p of hole.sand || []) patch(p, "#f0d89a", "#d9bd77");
  for (const p of hole.water || []) patch(p, "#3a9bdc", "#bfe6ff");
  ctx.restore();

  const [tx, ty] = hole.tee;
  circle(tx, ty, 14, "rgba(255, 255, 255, 0.25)");
  const [cx, cy] = hole.cup;
  circle(cx, cy, CUP_R + 2, "#e8f5e9");
  circle(cx, cy, CUP_R, "#14281d");

  for (const b of hole.blocks || []) solid(b);
  for (const [x, y, r] of hole.bumpers || []) {
    circle(x, y, r, "#e63946");
    circle(x, y, r - 7, "#fff");
    circle(x, y, r - 14, "#e63946");
  }
  if (hole.slider) {
    const { y, w, h } = hole.slider;
    const x = sliderX(hole.slider, time);
    solid(box(x - w / 2, y - h / 2, x + w / 2, y + h / 2), "#ffb703", "#c98a00");
  }

  if (drag && canAim()) {
    const { angle, power } = aim();
    if (power) {
      const color = `hsl(${55 - 55 * power}, 100%, 60%)`;
      const reach = 30 + power * 150;
      for (let d = 20; d <= reach; d += 14) {
        circle(ball.x + Math.cos(angle) * d, ball.y + Math.sin(angle) * d, 4, color);
      }
    }
  }

  if (sink < 1) {
    const r = BALL_R * (1 - 0.6 * sink);
    const x = ball.x + (cx - ball.x) * sink;
    const y = ball.y + (cy - ball.y) * sink;
    circle(x, y, r + 1.5, "rgba(0, 0, 0, 0.3)");
    circle(x, y, r, "#fff");
  }

  if (hole.mill) {
    const m = hole.mill;
    ctx.lineCap = "round";
    for (const [color, w] of [["#9b1c28", 10], ["#e63946", 6]]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = w;
      for (const [x, y] of millArms(m, time)) {
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(x, y);
        ctx.stroke();
      }
    }
    circle(m.x, m.y, 11, "#ffb703");
  }

  // the flag always stands upright on screen, and fades when the ball is close
  ctx.save();
  ctx.translate(cx, cy);
  if (turned) ctx.rotate(-Math.PI / 2);
  ctx.globalAlpha = Math.hypot(ball.x - cx, ball.y - cy) < 70 ? 0.3 : 1;
  ctx.fillStyle = "#fff";
  ctx.fillRect(-1.5, -58, 3, 58);
  shape([[1.5, -58], [32, -47], [1.5, -36]]);
  ctx.fillStyle = "#e63946";
  ctx.fill();
  ctx.restore();
}

let before = 0;
let behind = 0;
function frame(now) {
  const passed = Math.min(0.1, (now - before) / 1000);
  before = now;
  behind += passed;
  while (behind >= STEP) {
    stepRound(round, onEvent);
    behind -= STEP;
  }
  if (round.done) sink = Math.min(1, sink + passed * 5);
  draw();
  requestAnimationFrame(frame);
}

$("start-btn").addEventListener("click", () => {
  $("start-overlay").classList.add("hide");
  startGame();
});

const best = Number(localStorage.getItem("golfBest"));
if (best) $("start-best").textContent = `Your best: ${best} strokes`;
showMute();
showScore();
requestAnimationFrame(frame);
