// A painted background for each level. Each is drawn once onto its own canvas,
// so it costs almost nothing per frame. Each set repeats after its last one.
// Colors stay dark and scenery stays dim so shots and asteroids stand out.
const paintBackground = (() => {
  // x and y are 0 to 1 across the board, sizes are in board units (720 tall)
  const LEVELS = [
    // calm deep space, just stars
    { sky: ["#16213e", "#16213e"], clouds: [] },
    // purple nebula
    {
      sky: ["#1b1035", "#2d1457"],
      clouds: [["#7b2cbf", 0.25, 0.35, 420], ["#c9184a", 0.8, 0.7, 380], ["#5a189a", 0.6, 0.15, 300]],
    },
    // over a green planet
    {
      sky: ["#061a1f", "#0b3027"],
      clouds: [["#2d6a4f", 0.7, 0.3, 360]],
      scene: (p) => {
        p.planet(0.5, 1.75, 620, "#40916c", "#1b4332");
        p.planet(0.15, 0.3, 34, "#b7e4c7", "#74a78a");
      },
    },
    // ringed planet at dusk
    {
      sky: ["#2b1330", "#4a2125"],
      clouds: [["#e85d04", 0.2, 0.9, 420]],
      scene: (p) => p.planet(0.8, 0.36, 105, "#e09f5a", "#9c5a2c", "#f2cc8f"),
    },
    // ice moons
    {
      sky: ["#062436", "#0d4a5c"],
      clouds: [["#48cae4", 0.75, 0.2, 360]],
      scene: (p) => {
        p.planet(0.14, 0.72, 120, "#ade8f4", "#4895a8");
        p.planet(0.84, 0.3, 48, "#e0fbfc", "#8fb8c4");
      },
    },
    // spiral galaxy
    {
      sky: ["#120a2a", "#1d0f3d"],
      clouds: [["#3a0ca3", 0.5, 0.5, 520]],
      scene: (p) => p.galaxy(0.62, 0.45, 300, "#f72585", "#ffc8dd"),
    },
    // northern lights over the hills
    {
      sky: ["#04121f", "#06281f"],
      clouds: [],
      scene: (p) => {
        p.aurora(["#38b000", "#00b4a0", "#9d4edd"]);
        p.mountains("#020b10", 70);
      },
    },
  ];

  // boss levels have their own set
  const BOSS_LEVELS = [
    // lava world
    {
      sky: ["#1a0508", "#4a0d0d"],
      clouds: [["#d00000", 0.5, 1, 560], ["#ff5400", 0.15, 0.95, 280], ["#ff5400", 0.88, 0.98, 300]],
      scene: (p) => p.mountains("#12030a", 90),
    },
    // black hole
    {
      sky: ["#050308", "#0d0614"],
      clouds: [["#7b2cbf", 0.5, 0.5, 480]],
      scene: (p) => p.blackHole(0.5, 0.52, 115),
    },
    // near a sun
    {
      sky: ["#2e1503", "#402008"],
      clouds: [["#ffb703", 1, 0.1, 620], ["#fb8500", 0.9, 0.2, 420]],
      scene: (p) => p.glow(1, 0.05, 170, "#ffd166"),
    },
    // a deep sea of stars
    {
      sky: ["#01161e", "#023047"],
      clouds: [["#00b4d8", 0.2, 0.25, 460], ["#48bfe3", 0.85, 0.6, 420], ["#5e60ce", 0.5, 1, 520]],
      scene: (p) => p.aurora(["#64dfdf", "#4ea8de"]),
    },
    // robot city
    {
      sky: ["#0d0221", "#3a0d4d"],
      clouds: [["#ff006e", 0.5, 1, 560], ["#3a86ff", 0.1, 0.4, 380], ["#8338ec", 0.9, 0.3, 380]],
      scene: (p) => p.city("#0a0118", ["#ff006e", "#00f5d4", "#ffbe0b"]),
    },
    // frozen world
    {
      sky: ["#03132b", "#0a3a5c"],
      clouds: [["#caf0f8", 0.5, 1, 520], ["#48cae4", 0.9, 0.3, 380]],
      scene: (p) => {
        p.aurora(["#80ffdb", "#90e0ef"]);
        p.mountains("#ade8f4", 95);
      },
    },
    // the spider's lair
    {
      sky: ["#0a0612", "#1c0b2e"],
      clouds: [["#70e000", 0.1, 0.9, 420], ["#7b2cbf", 0.8, 0.3, 480]],
      scene: (p) => p.webs("#cdb4db"),
    },
    // ghostly seas
    {
      sky: ["#02110f", "#06302b"],
      clouds: [["#2ec4b6", 0.3, 0.8, 520], ["#80ffdb", 0.85, 0.2, 360]],
      scene: (p) => {
        p.galaxy(0.5, 0.45, 330, "#80ffdb", "#e0fbfc");
        p.mountains("#021a17", 70);
      },
    },
    // a coral reef in space
    {
      sky: ["#10002b", "#240046"],
      clouds: [["#ff5d8f", 0.2, 1, 460], ["#48bfe3", 0.8, 0.5, 440], ["#c77dff", 0.4, 0.2, 380]],
      scene: (p) => {
        p.mountains("#5a1846", 150);
        p.mountains("#2a0a33", 80);
      },
    },
  ];

  function painter(ctx, W, H) {
    const circle = (x, y, r, fill) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    };
    // a soft round patch of color
    const cloud = (color, x, y, r, strength = 0.35) => {
      const fade = ctx.createRadialGradient(x * W, y * H, 0, x * W, y * H, r);
      fade.addColorStop(0, color);
      fade.addColorStop(1, `${color}00`);
      ctx.globalAlpha = strength;
      ctx.fillStyle = fade;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
    };
    // things shrink on narrow phone boards
    const fit = (size) => size * Math.min(1, 0.45 + W / 1600);

    return {
      cloud,
      planet(x, y, size, light, dark, ring) {
        // giant planets are horizons, so they keep their size
        const r = size > 400 ? size : fit(size);
        const cx = x * W;
        const cy = y * H;
        const drawRing = (from, to) => {
          if (!ring) return;
          ctx.strokeStyle = ring;
          ctx.lineWidth = r * 0.16;
          ctx.beginPath();
          ctx.ellipse(cx, cy, r * 1.75, r * 0.45, -0.3, from, to);
          ctx.stroke();
        };
        ctx.globalAlpha = 0.55;
        drawRing(Math.PI, Math.PI * 2);
        const shade = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
        shade.addColorStop(0.15, light);
        shade.addColorStop(0.85, dark);
        ctx.globalAlpha = 0.7;
        circle(cx, cy, r, shade);
        ctx.globalAlpha = 0.55;
        drawRing(0, Math.PI);
        ctx.globalAlpha = 1;
      },
      glow(x, y, size, color) {
        const r = fit(size);
        ctx.globalAlpha = 0.25;
        circle(x * W, y * H, r * 1.35, color);
        ctx.globalAlpha = 0.6;
        circle(x * W, y * H, r, color);
        ctx.globalAlpha = 1;
      },
      mountains(color, height) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(0, H);
        for (let x = 0; x <= W + 60; x += 60) {
          const bump = Math.abs(Math.sin(x * 0.013) + Math.sin(x * 0.031) * 0.6) / 1.6;
          ctx.lineTo(x, H - 15 - bump * height);
        }
        ctx.lineTo(W, H);
        ctx.fill();
      },
      // big cobwebs in the top corners
      webs(color) {
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.28;
        ctx.lineWidth = 2;
        const size = fit(420);
        for (const [cx, side] of [[0, 1], [W, -1]]) {
          const at = (i, dist) => [cx + side * Math.cos((i / 5) * (Math.PI / 2)) * dist, Math.sin((i / 5) * (Math.PI / 2)) * dist];
          ctx.beginPath();
          for (let i = 0; i <= 5; i++) {
            ctx.moveTo(cx, 0);
            ctx.lineTo(...at(i, size));
          }
          for (let ring = 1; ring <= 6; ring++) {
            ctx.moveTo(...at(0, (size * ring) / 6.4));
            for (let i = 1; i <= 5; i++) ctx.quadraticCurveTo(...at(i - 0.5, (size * ring) / 7.4), ...at(i, (size * ring) / 6.4));
          }
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      },
      // towers with lit windows
      city(color, lights) {
        for (let x = 0, i = 0; x < W; i++) {
          const width = 46 + ((i * 37) % 40);
          const height = 70 + ((i * 83) % 130);
          ctx.fillStyle = color;
          ctx.fillRect(x, H - height, width, height);
          ctx.fillRect(x + width / 2 - 2, H - height - 22, 4, 22);
          ctx.fillStyle = lights[i % lights.length];
          ctx.globalAlpha = 0.45;
          for (let wx = x + 9; wx < x + width - 10; wx += 13) {
            for (let wy = H - height + 12; wy < H - 8; wy += 17) if (Math.random() < 0.55) ctx.fillRect(wx, wy, 6, 8);
          }
          ctx.globalAlpha = 1;
          x += width + 5;
        }
      },
      galaxy(x, y, size, color, center) {
        const r = fit(size);
        ctx.save();
        ctx.translate(x * W, y * H);
        ctx.rotate(-0.4);
        ctx.scale(1, 0.5);
        for (let i = 0; i < 700; i++) {
          const t = Math.random();
          const arm = (i % 2) * Math.PI;
          const angle = arm + t * 7 + (Math.random() - 0.5) * 0.7;
          ctx.globalAlpha = 0.55 * (1 - t) + 0.08;
          circle(
            Math.cos(angle) * t * r,
            Math.sin(angle) * t * r,
            1 + Math.random() * 2.2,
            i % 5 ? color : center
          );
        }
        for (let i = 6; i > 0; i--) {
          ctx.globalAlpha = 0.1;
          circle(0, 0, r * 0.05 * i, center);
        }
        ctx.restore();
      },
      aurora(colors) {
        colors.forEach((color, i) => {
          for (let x = 0; x < W; x += 6) {
            const wave = Math.sin(x * 0.006 + i * 2) * 50 + Math.sin(x * 0.017 + i) * 18;
            const top = H * (0.16 + i * 0.13) + wave;
            const fade = ctx.createLinearGradient(0, top, 0, top + 190);
            fade.addColorStop(0, `${color}00`);
            fade.addColorStop(0.3, `${color}55`);
            fade.addColorStop(1, `${color}00`);
            ctx.fillStyle = fade;
            ctx.fillRect(x, top, 6, 190);
          }
        });
      },
      blackHole(x, y, size) {
        const r = fit(size);
        ctx.save();
        ctx.translate(x * W, y * H);
        ctx.rotate(-0.25);
        const rings = [["#ff9e00", 2.3], ["#ff5400", 2.0], ["#ffd166", 1.7]];
        for (const [color, reach] of rings) {
          ctx.globalAlpha = 0.3;
          ctx.strokeStyle = color;
          ctx.lineWidth = r * 0.22;
          ctx.beginPath();
          ctx.ellipse(0, 0, r * reach, r * reach * 0.28, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.globalAlpha = 0.45;
        circle(0, 0, r * 1.1, "#ff9e00");
        ctx.globalAlpha = 1;
        circle(0, 0, r, "#000");
        ctx.restore();
      },
    };
  }

  return (level, W, H, bossEvery) => {
    const bossesSoFar = Math.floor(level / bossEvery);
    const { sky, clouds, scene } =
      level % bossEvery === 0
        ? BOSS_LEVELS[(bossesSoFar - 1) % BOSS_LEVELS.length]
        : LEVELS[(level - bossesSoFar - 1) % LEVELS.length];
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    const fade = ctx.createLinearGradient(0, 0, 0, H);
    fade.addColorStop(0, sky[0]);
    fade.addColorStop(1, sky[1]);
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, W, H);
    const paint = painter(ctx, W, H);
    for (const [color, x, y, r] of clouds) paint.cloud(color, x, y, r);
    if (scene) scene(paint);
    return canvas;
  };
})();
