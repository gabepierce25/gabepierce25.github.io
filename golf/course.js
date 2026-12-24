// The nine holes and the ball physics. No drawing in here, so it can be tested on its own.
// Holes are laid out upright on a 480 x 720 board: tee at the bottom, cup near the top.
const WORLD = { w: 480, h: 720 };
const BALL_R = 9;
const CUP_R = 15;
const MAX_SPEED = 900;
const STEP = 1 / 240;

const box = (x1, y1, x2, y2) => [[x1, y1], [x2, y1], [x2, y2], [x1, y2]];

// outline: the edge of the green. blocks: solid shapes. bumpers: bouncy circles.
// sand and water: rounded boxes. slider: a block that moves side to side. mill: spinning blades.
const HOLES = [
  {
    name: "The Warm-Up", par: 2, tee: [240, 600], cup: [240, 130],
    outline: box(150, 60, 330, 660),
  },
  {
    name: "The Corner", par: 2, tee: [140, 600], cup: [350, 140],
    outline: [[60, 220], [220, 60], [420, 60], [420, 220], [220, 220], [220, 660], [60, 660]],
  },
  {
    name: "The Brick", par: 2, tee: [240, 600], cup: [240, 140],
    outline: box(100, 60, 380, 660),
    blocks: [box(180, 330, 300, 370)],
  },
  {
    name: "The Beach", par: 3, tee: [150, 600], cup: [320, 130],
    outline: box(80, 60, 400, 660),
    sand: [{ x: 80, y: 330, w: 190, h: 130, r: 45 }, { x: 230, y: 185, w: 170, h: 100, r: 45 }],
  },
  {
    name: "The Pond", par: 3, tee: [240, 600], cup: [240, 140],
    outline: box(60, 60, 420, 660),
    water: [{ x: 145, y: 270, w: 190, h: 190, r: 60 }],
  },
  {
    name: "Pinball", par: 3, tee: [240, 610], cup: [240, 130],
    outline: [[60, 130], [130, 60], [350, 60], [420, 130], [420, 660], [60, 660]],
    bumpers: [[240, 440, 28], [145, 340, 28], [335, 340, 28], [240, 240, 28]],
  },
  {
    name: "The Gate", par: 3, tee: [240, 600], cup: [240, 140],
    outline: box(60, 60, 420, 660),
    blocks: [box(60, 320, 180, 350), box(300, 320, 420, 350)],
    slider: { x: 240, y: 280, w: 80, h: 24, range: 100, speed: 1.3 },
  },
  {
    name: "The Zigzag", par: 3, tee: [130, 600], cup: [340, 130],
    outline: box(60, 60, 420, 660),
    blocks: [box(60, 450, 290, 474), box(190, 260, 420, 284)],
  },
  {
    name: "The Windmill", par: 4, tee: [240, 610], cup: [240, 120],
    outline: [[60, 60], [420, 60], [420, 230], [350, 290], [350, 490], [420, 550], [420, 660], [60, 660], [60, 550], [130, 490], [130, 290], [60, 230]],
    mill: { x: 240, y: 390, len: 74, arms: 4, speed: 1.1 },
    sand: [{ x: 290, y: 75, w: 100, h: 100, r: 45 }, { x: 90, y: 75, w: 100, h: 100, r: 45 }],
  },
];

const edges = (points) => points.map((p, i) => [p, points[(i + 1) % points.length]]);

function inShape(s, x, y) {
  const dx = x - Math.min(Math.max(x, s.x + s.r), s.x + s.w - s.r);
  const dy = y - Math.min(Math.max(y, s.y + s.r), s.y + s.h - s.r);
  return Math.hypot(dx, dy) <= s.r;
}

function inPolygon(points, x, y) {
  let inside = false;
  for (const [[x1, y1], [x2, y2]] of edges(points)) {
    if (y1 > y !== y2 > y && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1) inside = !inside;
  }
  return inside;
}

function newRound(index) {
  const hole = HOLES[index];
  const [x, y] = hole.tee;
  return {
    hole,
    walls: [hole.outline, ...(hole.blocks || [])].flatMap(edges),
    ball: { x, y, vx: 0, vy: 0 },
    last: { x, y },
    time: 0,
    done: false,
  };
}

const sliderX = (s, time) => s.x + s.range * Math.sin(time * s.speed);

function millArms(m, time) {
  return Array.from({ length: m.arms }, (_, i) => {
    const a = time * m.speed + (i * 2 * Math.PI) / m.arms;
    return [m.x + m.len * Math.cos(a), m.y + m.len * Math.sin(a)];
  });
}

const isMoving = (round) => round.ball.vx !== 0 || round.ball.vy !== 0;

// power is 0 to 1
function hit(round, angle, power) {
  const { ball } = round;
  round.last = { x: ball.x, y: ball.y };
  ball.vx = Math.cos(angle) * power * MAX_SPEED;
  ball.vy = Math.sin(angle) * power * MAX_SPEED;
}

function backToLast(round) {
  Object.assign(round.ball, round.last, { vx: 0, vy: 0 });
}

// Moves everything by one STEP. Calls on(event, speed) for "bounce", "cup" and "water".
function stepRound(round, on) {
  const { hole, ball } = round;
  round.time += STEP;
  if (round.done) return;

  ball.x += ball.vx * STEP;
  ball.y += ball.vy * STEP;

  // push the ball out of a solid point and bounce it; (wx, wy) is how fast the wall itself moves
  function collide(px, py, reach, bounce, wx = 0, wy = 0) {
    const dx = ball.x - px;
    const dy = ball.y - py;
    const dist = Math.hypot(dx, dy);
    if (dist >= reach || dist === 0) return;
    const nx = dx / dist;
    const ny = dy / dist;
    ball.x = px + nx * reach;
    ball.y = py + ny * reach;
    const into = (ball.vx - wx) * nx + (ball.vy - wy) * ny;
    if (into >= 0) return;
    ball.vx -= (1 + bounce) * into * nx;
    ball.vy -= (1 + bounce) * into * ny;
    on("bounce", -into);
  }

  function collideLine([[x1, y1], [x2, y2]], reach, velocityAt) {
    const ex = x2 - x1;
    const ey = y2 - y1;
    const t = Math.min(1, Math.max(0, ((ball.x - x1) * ex + (ball.y - y1) * ey) / (ex * ex + ey * ey)));
    const px = x1 + ex * t;
    const py = y1 + ey * t;
    collide(px, py, reach, 0.75, ...(velocityAt ? velocityAt(px, py) : []));
  }

  if (hole.slider) {
    const s = hole.slider;
    const x = sliderX(s, round.time);
    const speed = s.range * s.speed * Math.cos(round.time * s.speed);
    for (const line of edges(box(x - s.w / 2, s.y - s.h / 2, x + s.w / 2, s.y + s.h / 2))) {
      collideLine(line, BALL_R, () => [speed, 0]);
    }
  }
  if (hole.mill) {
    const m = hole.mill;
    for (const tip of millArms(m, round.time)) {
      collideLine([[m.x, m.y], tip], BALL_R + 5, (px, py) => [-(py - m.y) * m.speed, (px - m.x) * m.speed]);
    }
  }
  for (const [x, y, r] of hole.bumpers || []) collide(x, y, r + BALL_R, 1);
  for (const wall of round.walls) collideLine(wall, BALL_R);

  // safety net: never leave the ball off the course
  if (!inPolygon(hole.outline, ball.x, ball.y)) return backToLast(round);

  if (!isMoving(round)) return;

  if ((hole.water || []).some((w) => inShape(w, ball.x, ball.y))) {
    backToLast(round);
    on("water");
    return;
  }

  const speed = Math.hypot(ball.vx, ball.vy);
  if (Math.hypot(ball.x - hole.cup[0], ball.y - hole.cup[1]) < CUP_R && speed < 450) {
    round.done = true;
    ball.vx = ball.vy = 0;
    on("cup");
    return;
  }

  const inSand = (hole.sand || []).some((s) => inShape(s, ball.x, ball.y));
  const slowing = (130 + 0.6 * speed) * (inSand ? 4 : 1) * STEP;
  const keep = Math.max(0, 1 - slowing / speed);
  ball.vx *= keep;
  ball.vy *= keep;
}
