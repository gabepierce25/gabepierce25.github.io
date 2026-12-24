// Trails the ship leaves behind, bought with tokens in the shop. Two kinds:
//   particles: `rate` a second, made by `spawn` and drawn by `draw`. `left` goes
//     from 1 (new) to 0 (gone).
//   ribbons: `ribbon` draws along `points`, the ship's recent path, newest first.
const TRAILS = (() => {
  const rand = (min, max) => min + Math.random() * (max - min);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const disc = (g, r, color) => {
    g.fillStyle = color;
    g.beginPath();
    g.arc(0, 0, Math.max(0, r), 0, Math.PI * 2);
    g.fill();
  };
  // a line along the path, shifted sideways, tapering and fading to nothing
  const band = (g, points, width, color, shift = () => 0) => {
    const alpha = g.globalAlpha;
    g.strokeStyle = color;
    g.lineCap = "round";
    const step = Math.max(1, Math.floor(points.length / 14));
    for (let i = 0; i + step < points.length; i += step) {
      const left = 1 - i / points.length;
      const a = points[i];
      const b = points[i + step];
      g.globalAlpha = alpha * left;
      g.lineWidth = width * (0.35 + left * 0.65);
      g.beginPath();
      g.moveTo(a.x + shift(i, a), a.y);
      g.lineTo(b.x + shift(i + step, b), b.y);
      g.stroke();
    }
    g.globalAlpha = alpha;
  };

  return {
    none: { name: "No trail", cost: 0 },
    smoke: {
      name: "Smoke",
      cost: 15,
      rate: 26,
      spawn: () => ({ vx: rand(-22, 22), vy: rand(110, 170), life: 1.1, size: rand(7, 11), color: pick(["#adb5bd", "#868e96", "#ced4da"]) }),
      draw(g, p, left) {
        g.globalAlpha *= left * 0.55;
        disc(g, p.size * (2 - left), p.color);
      },
    },
    bubbles: {
      name: "Bubbles",
      cost: 20,
      rate: 20,
      spawn: () => ({ vx: rand(-35, 35), vy: rand(90, 170), life: 1.3, size: rand(4, 10), color: pick(["#90e0ef", "#caf0f8", "#80ffdb"]) }),
      draw(g, p, left) {
        g.globalAlpha *= Math.min(1, left * 2);
        g.strokeStyle = p.color;
        g.lineWidth = 2;
        g.beginPath();
        g.arc(0, 0, p.size, 0, Math.PI * 2);
        g.stroke();
        g.translate(-p.size * 0.35, -p.size * 0.35);
        disc(g, p.size * 0.22, "#fff");
      },
    },
    fire: {
      name: "Fire",
      cost: 30,
      rate: 60,
      spawn: () => ({ vx: rand(-28, 28), vy: rand(170, 280), life: 0.7, size: rand(8, 14) }),
      draw(g, p, left) {
        g.globalAlpha *= 0.85;
        disc(g, p.size * left, left > 0.7 ? "#fff3b0" : left > 0.45 ? "#ffb703" : left > 0.2 ? "#fb5607" : "#9d0208");
      },
    },
    stars: {
      name: "Shooting stars",
      cost: 40,
      rate: 22,
      spawn: () => ({ vx: rand(-45, 45), vy: rand(130, 230), life: 1.1, size: rand(6, 11), spin: rand(-5, 5), color: pick(["#ffd60a", "#fff3b0", "#ffb703"]) }),
      draw(g, p, left) {
        g.globalAlpha *= Math.min(1, left * 1.6);
        g.rotate(left * p.spin);
        g.fillStyle = p.color;
        g.beginPath();
        for (let i = 0; i < 10; i++) {
          const angle = (i / 10) * Math.PI * 2 - Math.PI / 2;
          const dist = i % 2 ? p.size * 0.45 : p.size;
          g.lineTo(Math.cos(angle) * dist, Math.sin(angle) * dist);
        }
        g.fill();
      },
    },
    ice: {
      name: "Ice",
      cost: 50,
      rate: 24,
      spawn: () => ({ vx: rand(-40, 40), vy: rand(100, 190), life: 1.2, size: rand(5, 10), spin: rand(-3, 3), color: pick(["#ffffff", "#ade8f4", "#48cae4"]) }),
      draw(g, p, left) {
        g.globalAlpha *= Math.min(1, left * 1.6);
        g.rotate(left * p.spin);
        g.strokeStyle = p.color;
        g.lineWidth = 1.8;
        g.lineCap = "round";
        g.beginPath();
        for (let i = 0; i < 6; i++) {
          const angle = (i / 6) * Math.PI * 2;
          const at = (dist, turn) => [Math.cos(angle + turn) * p.size * dist, Math.sin(angle + turn) * p.size * dist];
          g.moveTo(0, 0);
          g.lineTo(...at(1, 0));
          g.moveTo(...at(0.9, 0.4));
          g.lineTo(...at(0.55, 0));
          g.lineTo(...at(0.9, -0.4));
        }
        g.stroke();
      },
    },
    lightning: {
      name: "Lightning",
      cost: 75,
      ribbon(g, points, time) {
        // jumps to a new zigzag many times a second
        const flicker = Math.floor(time * 18);
        const zigzag = (seed) => (i) => (i === 0 ? 0 : Math.sin(i * 12.9 + flicker * 7.3 + seed) * 17);
        band(g, points, 14, "rgba(0, 229, 255, 0.35)", zigzag(0));
        band(g, points, 5, "#00e5ff", zigzag(0));
        band(g, points, 2, "#ffffff", zigzag(0));
        band(g, points, 2.5, "#b388ff", zigzag(2.6));
      },
    },
    rainbow: {
      name: "Rainbow",
      cost: 100,
      ribbon(g, points, time) {
        ["#ff1744", "#ff9100", "#ffea00", "#00e676", "#2979ff", "#d500f9"].forEach((color, i) => {
          band(g, points, 7.5, color, (at) => (i - 2.5) * 6.5 + Math.sin(at * 0.35 - time * 9) * 4);
        });
      },
    },
    galaxy: {
      name: "Galaxy",
      cost: 150,
      rate: 26,
      spawn: () => ({ vx: rand(-40, 40), vy: rand(150, 250), life: 1.1, size: rand(1.5, 4), color: pick(["#ffffff", "#ffc8dd", "#caf0f8", "#ffd60a"]) }),
      draw(g, p, left) {
        g.globalAlpha *= Math.min(1, left * 2);
        disc(g, p.size * (0.7 + Math.sin(left * 25) * 0.4), p.color);
      },
      ribbon(g, points, time) {
        const swirl = (turn) => (at) => Math.sin(at * 0.45 - time * 7 + turn) * 13;
        band(g, points, 38, "rgba(123, 44, 191, 0.45)");
        band(g, points, 9, "#f72585", swirl(0));
        band(g, points, 9, "#4361ee", swirl(Math.PI));
      },
    },
    sparks: {
      name: "Sparks",
      cost: 10,
      rate: 55,
      spawn: () => ({ vx: rand(-75, 75), vy: rand(150, 330), life: 0.55, size: rand(6, 13), color: pick(["#ffd60a", "#ffb703", "#ffffff"]) }),
      draw(g, p, left) {
        g.globalAlpha *= Math.min(1, left * 2);
        g.strokeStyle = p.color;
        g.lineWidth = 2;
        g.lineCap = "round";
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(-p.vx * 0.045, -p.size * left);
        g.stroke();
      },
    },
    confetti: {
      name: "Confetti",
      cost: 25,
      rate: 38,
      spawn: () => ({ vx: rand(-60, 60), vy: rand(110, 210), life: 1.2, size: rand(5, 9), spin: rand(-9, 9), color: pick(["#ff1744", "#ffd60a", "#00e676", "#2979ff", "#d500f9", "#ff9100"]) }),
      draw(g, p, left) {
        g.globalAlpha *= Math.min(1, left * 2);
        g.rotate(left * p.spin);
        g.scale(1, 0.4 + Math.abs(Math.sin(left * 14)) * 0.6);
        g.fillStyle = p.color;
        g.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
      },
    },
    pixels: {
      name: "Pixels",
      cost: 35,
      rate: 34,
      spawn: () => ({ vx: rand(-20, 20), vy: rand(140, 210), life: 1, size: pick([6, 9, 12]), color: pick(["#00e676", "#76ff03", "#00bfa5", "#b2ff59"]) }),
      draw(g, p, left) {
        // blocks that shrink a step at a time, like an old arcade game
        const size = p.size * (Math.ceil(left * 4) / 4);
        g.fillStyle = p.color;
        g.fillRect(-size / 2, -size / 2, size, size);
      },
    },
    music: {
      name: "Music notes",
      cost: 45,
      rate: 13,
      spawn: () => ({ vx: rand(-40, 40), vy: rand(100, 170), life: 1.4, size: rand(6, 9), spin: rand(-0.7, 0.7), double: Math.random() < 0.4, color: pick(["#ff4d9d", "#48cae4", "#ffd60a", "#b388ff"]) }),
      draw(g, p, left) {
        g.globalAlpha *= Math.min(1, left * 2);
        g.rotate(Math.sin(left * 9) * 0.35 + p.spin * 0.3);
        const s = p.size;
        g.strokeStyle = p.color;
        g.fillStyle = p.color;
        g.lineWidth = 2.4;
        const heads = p.double ? [-s * 0.7, s * 0.7] : [0];
        for (const x of heads) {
          g.beginPath();
          g.ellipse(x, s, s * 0.52, s * 0.38, -0.4, 0, Math.PI * 2);
          g.fill();
          g.beginPath();
          g.moveTo(x + s * 0.45, s * 0.9);
          g.lineTo(x + s * 0.45, -s);
          g.stroke();
        }
        g.lineWidth = 3.4;
        g.beginPath();
        g.moveTo(heads[0] + s * 0.45, -s);
        g.lineTo(p.double ? heads[1] + s * 0.45 : s * 1.15, p.double ? -s : -s * 0.35);
        g.stroke();
      },
    },
    coins: {
      name: "Gold coins",
      cost: 60,
      rate: 16,
      spawn: () => ({ vx: rand(-45, 45), vy: rand(130, 220), life: 1.1, size: rand(7, 10), spin: rand(8, 14) }),
      draw(g, p, left) {
        g.globalAlpha *= Math.min(1, left * 2);
        g.scale(0.25 + Math.abs(Math.cos(left * p.spin)) * 0.75, 1);
        disc(g, p.size, "#e09f00");
        disc(g, p.size * 0.78, "#ffd60a");
        disc(g, p.size * 0.34, "#fff3b0");
      },
    },
    neon: {
      name: "Neon beams",
      cost: 90,
      ribbon(g, points) {
        for (const [x, color, soft] of [[-13, "#ff2bd6", "rgba(255, 43, 214, 0.3)"], [13, "#00f0ff", "rgba(0, 240, 255, 0.3)"]]) {
          band(g, points, 15, soft, () => x);
          band(g, points, 6, color, () => x);
          band(g, points, 2, "#ffffff", () => x);
        }
      },
    },
    phoenix: {
      name: "Phoenix",
      cost: 125,
      rate: 30,
      spawn: () => ({ vx: rand(-70, 70), vy: rand(150, 260), life: 0.8, size: rand(2, 5), color: pick(["#ffd60a", "#ff7b00", "#fff3b0"]) }),
      draw(g, p, left) {
        g.globalAlpha *= left;
        disc(g, p.size * left, p.color);
      },
      ribbon(g, points, time) {
        // three burning tail feathers
        const wave = (turn, reach) => (at) => turn * Math.min(1, at / 14) * reach + Math.sin(at * 0.4 - time * 10 + turn) * 4;
        for (const turn of [-1, 1, 0]) {
          band(g, points, 17, "rgba(208, 0, 0, 0.55)", wave(turn, 21));
          band(g, points, 10, "#ff7b00", wave(turn, 21));
          band(g, points, 4, "#ffe94e", wave(turn, 21));
        }
      },
    },
  };
})();
