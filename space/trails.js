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
  };
})();
