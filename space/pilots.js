// The pilots who can fly the ship. Each `draw` adds a face to a yellow head of
// radius 9.5 centered on 0, 0, and may reach out to 13. Pilots with a `cost` are
// sold in the pilot shop, ones with a `boss` are won by beating that boss, and the
// rest are free.
const PILOTS = (() => {
  const INK = "#1a1a2e";
  const dot = (g, x, y, r, color = INK) => {
    g.fillStyle = color;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  };
  // part of a circle, as a line: smiles, frowns and closed eyes
  const curve = (g, x, y, r, from, to) => {
    g.strokeStyle = INK;
    g.lineWidth = 1.6;
    g.lineCap = "round";
    g.beginPath();
    g.arc(x, y, r, Math.PI * from, Math.PI * to);
    g.stroke();
  };
  const poly = (g, color, ...points) => {
    g.fillStyle = color;
    g.beginPath();
    for (const [x, y] of points) g.lineTo(x, y);
    g.closePath();
    g.fill();
  };
  const box = (g, color, x, y, w, h, r) => {
    g.fillStyle = color;
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    g.fill();
  };
  const oval = (g, color, x, y, rx, ry, turn = 0) => {
    g.fillStyle = color;
    g.beginPath();
    g.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2);
    g.fill();
  };
  const line = (g, color, width, ...points) => {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.lineCap = "round";
    g.beginPath();
    for (const [x, y] of points) g.lineTo(x, y);
    g.stroke();
  };
  const eyes = (g) => {
    dot(g, -3.5, -2, 1.6);
    dot(g, 3.5, -2, 1.6);
  };
  const smile = (g) => curve(g, 0, 0, 5, 0.15, 0.85);
  const grin = (g) => {
    g.fillStyle = INK;
    g.beginPath();
    g.arc(0, 0.8, 5.6, 0, Math.PI);
    g.closePath();
    g.fill();
  };

  return {
    smiley: {
      name: "Smiley",
      draw(g) {
        eyes(g);
        smile(g);
      },
    },
    cool: {
      name: "Cool",
      draw(g) {
        smile(g);
        g.fillStyle = INK;
        g.beginPath();
        g.roundRect(-7.4, -4.6, 6.6, 4.8, 1.6);
        g.roundRect(0.8, -4.6, 6.6, 4.8, 1.6);
        g.fill();
        g.fillRect(-8.5, -4.6, 17, 1.5);
      },
    },
    happy: {
      name: "Happy",
      draw(g) {
        // eyes squeezed shut with joy
        curve(g, -3.7, -1.6, 2, 1.1, 1.9);
        curve(g, 3.7, -1.6, 2, 1.1, 1.9);
        grin(g);
        g.fillStyle = "#fff";
        g.fillRect(-4.6, 0.8, 9.2, 1.7);
      },
    },
    sad: {
      name: "Sad",
      draw(g) {
        eyes(g);
        curve(g, 0, 7.2, 4.4, 1.2, 1.8);
        // a tear
        g.fillStyle = "#3a86ff";
        g.beginPath();
        g.moveTo(4.6, 0);
        g.quadraticCurveTo(7.6, 4.6, 4.6, 5);
        g.quadraticCurveTo(1.8, 4.6, 4.6, 0);
        g.fill();
      },
    },
    silly: {
      name: "Silly",
      draw(g) {
        // a wink and a tongue
        dot(g, -3.5, -2, 1.9);
        curve(g, 3.7, -1.4, 2, 1.1, 1.9);
        grin(g);
        g.fillStyle = "#ff4d6d";
        g.beginPath();
        g.roundRect(-0.6, 3.2, 4.2, 5, 2);
        g.fill();
      },
    },
    angry: {
      name: "Angry",
      draw(g) {
        eyes(g);
        curve(g, 0, 7, 4, 1.2, 1.8);
        g.lineWidth = 2;
        for (const side of [-1, 1]) {
          g.beginPath();
          g.moveTo(side * 1.4, -3.6);
          g.lineTo(side * 6.6, -6.4);
          g.stroke();
        }
      },
    },
    disgusted: {
      name: "Disgusted",
      draw(g) {
        // green in the face
        dot(g, 0, 0, 9.5, "#a7c957");
        // eyes squeezed shut
        g.strokeStyle = INK;
        g.lineWidth = 1.7;
        g.lineCap = "round";
        g.lineJoin = "round";
        for (const side of [-1, 1]) {
          g.beginPath();
          g.moveTo(side * 5.6, -4);
          g.lineTo(side * 2, -2.2);
          g.lineTo(side * 5.6, -0.8);
          g.stroke();
        }
        // wobbly mouth with the tongue out: bleh!
        g.fillStyle = "#ff4d6d";
        g.beginPath();
        g.roundRect(-0.2, 3.6, 4, 4.6, 1.9);
        g.fill();
        g.beginPath();
        g.moveTo(-5, 4.6);
        g.quadraticCurveTo(-3.2, 2.2, -1.4, 3.8);
        g.quadraticCurveTo(0.6, 5.4, 2.4, 3.6);
        g.quadraticCurveTo(3.8, 2.4, 5.2, 4.4);
        g.stroke();
      },
    },

    // ---------- from the pilot shop ----------
    robot: {
      name: "Robot",
      cost: 10,
      draw(g) {
        dot(g, 0, 0, 9.6, "#fff");
        line(g, "#6c757d", 1.4, [0, -8], [0, -11]);
        dot(g, 0, -11.2, 1.6, "#ff4d6d");
        box(g, "#adb5bd", -8.5, -8, 17, 16, 3);
        box(g, INK, -6.5, -5, 13, 5.6, 2);
        dot(g, -3.2, -2.2, 1.7, "#00e5ff");
        dot(g, 3.2, -2.2, 1.7, "#00e5ff");
        box(g, INK, -4.5, 3, 9, 2.8, 1);
        for (const x of [-2, 0.2, 2.4]) box(g, "#adb5bd", x - 0.4, 3, 0.8, 2.8, 0);
      },
    },
    cat: {
      name: "Cat",
      cost: 20,
      draw(g) {
        for (const side of [-1, 1]) {
          poly(g, "#fb8500", [side * 9, -2], [side * 9.2, -12], [side * 1.5, -8]);
          poly(g, "#ffafcc", [side * 7.8, -5], [side * 7.8, -9.6], [side * 4, -7.6]);
        }
        dot(g, 0, 0, 9.5, "#fb8500");
        line(g, "#bc5000", 1.3, [0, -9], [0, -6]);
        line(g, "#bc5000", 1.3, [-2.6, -8.6], [-2.2, -6.2]);
        line(g, "#bc5000", 1.3, [2.6, -8.6], [2.2, -6.2]);
        oval(g, "#d8f3dc", -3.7, -1.5, 2.2, 2.5);
        oval(g, "#d8f3dc", 3.7, -1.5, 2.2, 2.5);
        oval(g, INK, -3.7, -1.5, 0.8, 2.2);
        oval(g, INK, 3.7, -1.5, 0.8, 2.2);
        poly(g, "#ff4d6d", [-1.4, 2], [1.4, 2], [0, 3.6]);
        curve(g, -1.7, 3.8, 1.7, 0.05, 0.9);
        curve(g, 1.7, 3.8, 1.7, 0.1, 0.95);
        for (const side of [-1, 1]) {
          line(g, "#fff", 0.8, [side * 4.6, 3], [side * 10.5, 2]);
          line(g, "#fff", 0.8, [side * 4.6, 4.4], [side * 10.2, 5.4]);
        }
      },
    },
    alien: {
      name: "Alien",
      cost: 25,
      draw(g) {
        dot(g, 0, 0, 9.6, "#fff");
        for (const side of [-1, 1]) {
          line(g, "#38b000", 1.4, [side * 3, -8], [side * 5.5, -11]);
          dot(g, side * 5.7, -11.2, 1.5, "#ccff33");
        }
        g.fillStyle = "#70e000";
        g.beginPath();
        g.moveTo(0, 10);
        g.bezierCurveTo(-7, 7, -11, -1, -8.6, -5.5);
        g.bezierCurveTo(-6, -10.5, 6, -10.5, 8.6, -5.5);
        g.bezierCurveTo(11, -1, 7, 7, 0, 10);
        g.fill();
        for (const side of [-1, 1]) {
          oval(g, INK, side * 4, -1.2, 2.5, 4, side * 0.5);
          dot(g, side * 3.4, -2.8, 0.9, "#fff");
        }
        curve(g, 0, 4, 2.2, 0.15, 0.85);
      },
    },
    pirate: {
      name: "Pirate",
      cost: 30,
      draw(g) {
        // bandana with a knot
        poly(g, "#d00000", [8, -5], [12.5, -7.5], [11.5, -2.5]);
        g.fillStyle = "#d00000";
        g.beginPath();
        g.arc(0, 0, 9.8, Math.PI * 1.1, Math.PI * 1.9);
        g.closePath();
        g.fill();
        for (const x of [-4.5, 0, 4.5]) dot(g, x, -5.6 - (x === 0 ? 1.4 : 0), 0.9, "#fff");
        // eye patch
        line(g, INK, 1.2, [-9, -2.8], [8.6, 0.6]);
        oval(g, INK, 3.7, -0.6, 2.7, 2.5);
        dot(g, -3.6, -0.6, 1.6);
        curve(g, 0.5, 1.6, 4.4, 0.1, 0.75);
        // gold tooth and stubble
        box(g, "#ffb703", 1.2, 5, 1.7, 1.8, 0.4);
        for (const x of [-4, -2, 0, 2, 4]) dot(g, x, 8 - Math.abs(x) * 0.15, 0.4, "#7a4600");
      },
    },
    ninja: {
      name: "Ninja",
      cost: 45,
      draw(g) {
        // headband tails flying behind
        line(g, "#d00000", 2, [8, -5], [12, -8]);
        line(g, "#d00000", 2, [8, -5], [12.4, -4]);
        dot(g, 0, 0, 9.6, "#212529");
        box(g, "#ffd166", -7.4, -3.4, 14.8, 5.2, 2.4);
        g.fillStyle = "#d00000";
        g.beginPath();
        g.arc(0, 0, 9.6, Math.PI * 1.13, Math.PI * 1.87);
        g.arc(0, 2.6, 9.6, Math.PI * 1.8, Math.PI * 1.2, true);
        g.fill();
        for (const side of [-1, 1]) {
          dot(g, side * 3.5, -0.6, 1.5);
          line(g, INK, 1.4, [side * 1.4, -1.8], [side * 5.8, -3.2]);
        }
      },
    },
    king: {
      name: "King",
      cost: 100,
      draw(g) {
        // beard
        g.fillStyle = "#f8f9fa";
        g.beginPath();
        g.arc(0, 0, 9.6, Math.PI * 0.02, Math.PI * 0.98);
        g.quadraticCurveTo(0, 4, 9.6, 0.6);
        g.fill();
        dot(g, -3.5, -1, 1.5);
        dot(g, 3.5, -1, 1.5);
        oval(g, "#dee2e6", -2.3, 3.1, 3, 1.4, -0.3);
        oval(g, "#dee2e6", 2.3, 3.1, 3, 1.4, 0.3);
        curve(g, 0, 4, 2.4, 0.15, 0.85);
        // crown with jewels
        poly(g, "#ffc300", [-8.4, -4.4], [-9.4, -11.6], [-4.4, -8.4], [0, -13], [4.4, -8.4], [9.4, -11.6], [8.4, -4.4]);
        box(g, "#e09f00", -8.5, -5.6, 17, 2, 0.6);
        dot(g, 0, -7.6, 1.4, "#d00000");
        dot(g, -5, -7, 1, "#3a86ff");
        dot(g, 5, -7, 1, "#38b000");
      },
    },
    dragon: {
      name: "Dragon",
      cost: 200,
      draw(g) {
        for (const side of [-1, 1]) {
          poly(g, "#ffe8b0", [side * 3.5, -7.5], [side * 7.6, -12.6], [side * 8, -4.5]);
          poly(g, "#9d0208", [side * 8, -2], [side * 12.6, -3.6], [side * 9.4, 3.4]);
        }
        dot(g, 0, 0, 9.5, "#d00000");
        for (const y of [-8.6, -5.8]) poly(g, "#ffb703", [-1.6, y + 2.2], [0, y - 0.8], [1.6, y + 2.2]);
        for (const side of [-1, 1]) {
          oval(g, "#ffe94e", side * 4, -1.8, 2.5, 2, side * -0.35);
          oval(g, INK, side * 4, -1.8, 0.7, 1.9);
          line(g, INK, 1.5, [side * 1.4, -3.4], [side * 6.6, -5.2]);
        }
        oval(g, "#ef3b3b", 0, 4.4, 6, 4);
        dot(g, -2, 2.8, 0.8);
        dot(g, 2, 2.8, 0.8);
        line(g, INK, 1.3, [-4.4, 5.4], [4.4, 5.4]);
        for (const x of [-3, 0, 3]) poly(g, "#fff", [x - 1.1, 5.5], [x + 1.1, 5.5], [x, 7.6]);
      },
    },
    flower: {
      name: "Space Sunflower",
      boss: "flower",
      draw(g) {
        // two rows of pointed petals around a brown, seedy face
        for (const [color, count, turn, reach] of [["#e08e00", 12, 0.5, 13], ["#ffd60a", 12, 0, 12.6]]) {
          for (let i = 0; i < count; i++) {
            const angle = ((i + turn) / count) * Math.PI * 2;
            const at = (offset, dist) => [Math.cos(angle + offset) * dist, Math.sin(angle + offset) * dist];
            poly(g, color, at(-0.26, 6), at(-0.2, 9.6), at(0, reach), at(0.2, 9.6), at(0.26, 6));
          }
        }
        dot(g, 0, 0, 7.6, "#4a2511");
        dot(g, 0, 0, 6.9, "#7f4f24");
        for (let i = 6; i < 44; i++) {
          const dist = 1.02 * Math.sqrt(i);
          dot(g, Math.cos(i * 2.39996) * dist, Math.sin(i * 2.39996) * dist, 0.32, i % 2 ? "#4a2511" : "#b08030");
        }
        for (const side of [-1, 1]) {
          dot(g, side * 2.8, -1, 1.8, "#fff");
          dot(g, side * 2.6, -0.8, 0.9);
          line(g, INK, 1.2, [side * 1, -2.4], [side * 4.8, -3.8]);
        }
        g.fillStyle = "#1f0a03";
        g.beginPath();
        g.arc(0, 2, 3.4, 0, Math.PI);
        g.closePath();
        g.fill();
        for (const x of [-1.9, 0, 1.9]) poly(g, "#fff", [x - 0.8, 2], [x + 0.8, 2], [x, 3.7]);
        // astronaut helmet
        g.strokeStyle = "#dee2e6";
        g.lineWidth = 1.3;
        g.beginPath();
        g.arc(0, 0, 8, 0, Math.PI * 2);
        g.stroke();
        g.strokeStyle = "#fff";
        g.lineWidth = 1;
        g.beginPath();
        g.arc(0, 0, 6.2, Math.PI * 1.1, Math.PI * 1.35);
        g.stroke();
      },
    },
    frog: {
      name: "Space Frog",
      boss: "frog",
      draw(g) {
        for (const side of [-1, 1]) dot(g, side * 5.2, -7.6, 4.3, "#1e6b00");
        dot(g, 0, 0, 9.6, "#1e6b00");
        dot(g, 0, 0, 9, "#38b000");
        for (const [x, y, r] of [[-7, -1, 1.1], [7, 0, 1.2], [0, -5.4, 1.2], [-2.4, -2.6, 0.8], [2.8, -2.4, 0.9], [-5.6, 5, 1], [5.4, 5.6, 0.9]]) {
          dot(g, x, y, r, "#ffd60a");
        }
        for (const side of [-1, 1]) {
          dot(g, side * 5.2, -7.6, 3.7, "#38b000");
          dot(g, side * 5.2, -7.6, 2.8, "#fff3b0");
          oval(g, INK, side * 5, -7.3, 1.8, 1.1);
        }
        // tongue out
        g.fillStyle = "#6a040f";
        g.beginPath();
        g.arc(0, 1, 5.4, 0, Math.PI);
        g.closePath();
        g.fill();
        line(g, "#c9184a", 3.8, [0, 3.4], [2, 7], [6.6, 9.4]);
        line(g, "#ff5d8f", 2.6, [0, 3.4], [2, 7], [6.6, 9.4]);
        dot(g, 7.4, 9.4, 2.4, "#ff5d8f");
      },
    },
    kraken: {
      name: "Space Kraken",
      boss: "kraken",
      draw(g) {
        // curling tentacles, a tall teal head and a beak
        for (const side of [-1, 1]) {
          for (const [x, tipX, tipY] of [[1.6, 2.6, 12.4], [4.4, 7.6, 11.6], [6.6, 12, 7.6]]) {
            line(g, "#00525c", 4.4, [side * x, 4], [side * (x + 1), 8], [side * tipX, tipY]);
            line(g, "#0096a7", 3, [side * x, 4], [side * (x + 1), 8], [side * tipX, tipY]);
            dot(g, side * (x + 1), 8, 0.8, "#80ffdb");
          }
        }
        oval(g, "#00525c", 0, -2, 9, 10.6);
        oval(g, "#0096a7", 0, -2, 8.3, 9.9);
        for (const [x, y, r] of [[-4, -8.4, 1], [0.4, -9.8, 0.9], [4.2, -7.6, 1.2], [-1.2, -6.4, 0.6]]) dot(g, x, y, r, "#80ffdb");
        for (const side of [-1, 1]) {
          dot(g, side * 3.6, -1.6, 2.7, "#ffe066");
          dot(g, side * 3.3, -1.3, 1.3);
          line(g, INK, 1.5, [side * 1, -3.4], [side * 6.2, -5]);
        }
        dot(g, 0, 4, 2.3, "#1a0a1f");
        poly(g, "#ffb703", [-1.8, 3.2], [1.8, 3.2], [0, 5.6]);
      },
    },
    rex: {
      name: "Mecha Rex",
      boss: "rex",
      draw(g) {
        // a scaly green T. rex with a big toothy snout
        for (const x of [-5, -1.7, 1.7, 5]) poly(g, "#2d6a4f", [x - 1.8, -8], [x + 1.8, -8], [x * 1.15, -12.8 + Math.abs(x) * 0.35]);
        oval(g, "#1b4332", 0, 6.4, 7.2, 5);
        oval(g, "#52b788", 0, 6.2, 6.4, 4.2);
        oval(g, "#6a040f", 0, 4.4, 6, 3);
        oval(g, "#ff6b81", 0, 6, 3.2, 1.3);
        oval(g, "#1b4332", 0, -3.4, 10, 6.8);
        oval(g, "#1b4332", 0, 0.8, 8.8, 4.6);
        oval(g, "#52b788", 0, -3.4, 9.2, 6);
        oval(g, "#52b788", 0, 0.6, 8, 3.9);
        for (const x of [-5.4, -2.7, 0, 2.7, 5.4]) poly(g, "#fff", [x - 1.2, 3.4 - Math.abs(x) * 0.12], [x + 1.2, 3.4 - Math.abs(x) * 0.12], [x, 5.8]);
        for (const side of [-1, 1]) {
          oval(g, "#ffe066", side * 5.2, -3.8, 2.5, 2.2);
          oval(g, INK, side * 5, -3.6, 0.7, 1.7);
          line(g, "#1b4332", 1.6, [side * 2.4, -5.2], [side * 8, -7]);
          oval(g, "#1b4332", side * 2, -0.4, 0.9, 0.6);
        }
      },
    },
    icedragon: {
      name: "Ice Dragon",
      boss: "icedragon",
      draw(g) {
        for (const x of [-7.4, -3.8, 0, 3.8, 7.4]) {
          poly(g, "#03496b", [x - 2, -5], [x + 2, -5], [x * 1.25, -13]);
          poly(g, "#e0fbfc", [x - 1.1, -5], [x + 1.1, -5], [x * 1.22, -11.8]);
        }
        for (const side of [-1, 1]) poly(g, "#90e0ef", [side * 8, -3], [side * 8, 3], [side * 12.8, 0]);
        dot(g, 0, 0, 9.6, "#03496b");
        dot(g, 0, 0, 8.9, "#48b5e0");
        oval(g, "#90e0ef", 0, 4, 6, 4);
        for (const side of [-1, 1]) {
          oval(g, "#fff", side * 3.8, -2, 2.4, 2.1);
          oval(g, "#0077b6", side * 3.6, -1.8, 0.9, 1.8);
          line(g, "#03496b", 1.5, [side * 1.2, -3.9], [side * 6.6, -5.4]);
          dot(g, side * 1.6, 2.4, 0.7, "#03496b");
        }
        curve(g, 0, 3.2, 3.6, 0.12, 0.88);
        for (const side of [-1, 1]) poly(g, "#fff", [side * 1.8, 6], [side * 3, 5.5], [side * 2.5, 8.2]);
      },
    },
    spider: {
      name: "Space Spider",
      boss: "spider",
      draw(g) {
        for (const side of [-1, 1]) {
          for (const [kneeY, footY] of [[-8, -2.4], [-3.4, 3], [1.4, 8], [6, 11.6]]) {
            line(g, "#20103c", 1.9, [side * 6, kneeY * 0.4 + 1], [side * 10.4, kneeY], [side * 12.4, footY]);
          }
        }
        dot(g, 0, 0, 9, "#20103c");
        dot(g, 0, 0, 8.3, "#5a3d8a");
        poly(g, "#9ef01a", [0, -7.8], [0.9, -5.9], [2.8, -5.7], [1.3, -4.4], [0, -5], [-1.3, -4.4], [-2.8, -5.7], [-0.9, -5.9]);
        for (const [x, y, r] of [[2.8, 0.4, 2.3], [6, -1.8, 1.3], [1.7, -3, 1]]) {
          for (const side of [-1, 1]) {
            dot(g, side * x, y, r, "#fff");
            dot(g, side * x * 0.96, y + r * 0.1, r * 0.55, "#d00000");
          }
        }
        for (const side of [-1, 1]) poly(g, "#fff8e7", [side * 1, 4.4], [side * 3.2, 4.4], [side * 1.4, 8.6]);
      },
    },
    ghostship: {
      name: "Ghost Captain",
      boss: "ghostship",
      draw(g) {
        // a glowing skeleton under a captain's hat
        dot(g, 0, 1, 9.4, "rgba(128, 255, 219, 0.45)");
        oval(g, "#d8fff5", 0, 0.4, 7.8, 7.4);
        oval(g, "#d8fff5", 0, 7, 5, 3.6);
        for (const side of [-1, 1]) {
          oval(g, "#073b3a", side * 3.2, 0.6, 2.4, 2.6);
          dot(g, side * 3.2, 0.8, 1.1, "#80ffdb");
        }
        poly(g, "#073b3a", [-1, 5], [1, 5], [0, 3.2]);
        for (const x of [-2.4, -0.8, 0.8, 2.4]) line(g, "#073b3a", 0.6, [x, 7], [x, 9.4]);
        poly(g, "#073b3a", [-12.4, -3.6], [-8, -10.4], [0, -13], [8, -10.4], [12.4, -3.6], [0, -5.6]);
        line(g, "#ffd60a", 1, [-11.4, -4], [0, -6.2], [11.4, -4]);
        dot(g, 0, -9, 1.7, "#d8fff5");
        for (const side of [-1, 1]) line(g, "#d8fff5", 0.8, [side * -2.6, -7.4], [side * 2.6, -10.6]);
      },
    },
    urchin: {
      name: "Space Sea Urchin",
      boss: "urchin",
      draw(g) {
        for (let i = 0; i < 26; i++) {
          const angle = (i / 26) * Math.PI * 2;
          const reach = 11.6 + ((i * 7) % 4) * 0.45;
          const at = (turn, dist) => [Math.cos(angle + turn) * dist, Math.sin(angle + turn) * dist];
          poly(g, "#0b0416", at(-0.12, 7.4), at(0, reach), at(0.12, 7.4));
          poly(g, "#9d6bff", at(-0.03, 9), at(0, reach - 0.3), at(0.03, 9));
        }
        dot(g, 0, 0, 8.6, "#0b0416");
        dot(g, 0, 0, 8, "#2b1747");
        for (const [x, y] of [[0, -6.4], [-3, -5.8], [3, -5.8], [-6.6, 2.4], [6.6, 2.4], [-5, 5], [5, 5]]) dot(g, x, y, 0.45, "#9d6bff");
        // narrow glaring eyes and a shut beak
        for (const side of [-1, 1]) {
          poly(g, "#9d6bff", [side * 0.9, -0.4], [side * 5.8, -3.6], [side * 5.4, -0.6], [side * 2.6, 0.6]);
          poly(g, "#fff", [side * 2.2, -0.4], [side * 4.6, -1.9], [side * 4.3, -0.5], [side * 2.9, 0.1]);
          poly(g, INK, [side * 3.1, -1], [side * 3.7, -1.4], [side * 3.7, -0.1], [side * 3.1, 0.1]);
        }
        poly(g, "#0b0416", [-2.8, 3.6], [0, 2.2], [2.8, 3.6], [0, 6.2]);
        poly(g, "#8d8a9b", [-2, 3.5], [0, 2.7], [2, 3.5], [0, 4.4]);
        poly(g, "#5c5a6b", [-1.5, 4.2], [0, 4.9], [1.5, 4.2], [0, 5.6]);
      },
    },
    panda: {
      name: "Panda",
      cost: 15,
      draw(g) {
        for (const side of [-1, 1]) dot(g, side * 7.4, -7.6, 3.6);
        dot(g, 0, 0, 9.6, "#dee2e6");
        dot(g, 0, 0, 9.2, "#fff");
        for (const side of [-1, 1]) {
          oval(g, INK, side * 3.9, -1.2, 2.7, 3.4, side * 0.5);
          dot(g, side * 3.6, -1.6, 1.3, "#fff");
          dot(g, side * 3.6, -1.4, 0.7);
        }
        oval(g, INK, 0, 3, 1.7, 1.1);
        curve(g, 0, 3.8, 2.4, 0.15, 0.85);
      },
    },
    wizard: {
      name: "Wizard",
      cost: 35,
      draw(g) {
        poly(g, "#e9ecef", [-7.4, 2.4], [7.4, 2.4], [3, 10], [0, 12.4], [-3, 10]);
        dot(g, -3.2, 0, 1.4);
        dot(g, 3.2, 0, 1.4);
        curve(g, 0, 3, 2.3, 0.15, 0.85);
        poly(g, "#5a189a", [-7, -3.4], [1.6, -13], [7, -3.4]);
        oval(g, "#7b2cbf", 0, -3.2, 11, 2.2);
        dot(g, -1.6, -6, 0.9, "#ffd60a");
        dot(g, 1.8, -8.4, 0.8, "#ffd60a");
        dot(g, 2.8, -5.6, 0.7, "#ffd60a");
      },
    },
    zombie: {
      name: "Zombie",
      cost: 40,
      draw(g) {
        dot(g, 0, 0, 9.5, "#80b918");
        poly(g, "#31572c", [-9, -3.4], [-7, -8.4], [-3.4, -6.6], [-1, -10], [2, -6.8], [5.4, -9], [9, -3.4], [0, -5]);
        dot(g, -3.7, -0.8, 2.8, "#fff");
        dot(g, 3.7, -0.8, 2, "#fff");
        dot(g, -3.2, -0.4, 1);
        dot(g, 4, -0.8, 0.8);
        line(g, INK, 1.5, [-4.4, 5], [4.4, 4.4]);
        for (const x of [-3, 0, 3]) line(g, INK, 0.9, [x, 3.4], [x, 6]);
        line(g, "#31572c", 1, [5.4, 2.2], [8, 3.6]);
      },
    },
    skeleton: {
      name: "Skeleton",
      cost: 60,
      draw(g) {
        dot(g, 0, 0, 13, "#343a40");
        dot(g, 0, -1.8, 8.6, "#f8f9fa");
        box(g, "#f8f9fa", -5, 3, 10, 7, 2);
        oval(g, INK, -3.4, -1.8, 2.5, 2.8);
        oval(g, INK, 3.4, -1.8, 2.5, 2.8);
        dot(g, -3.2, -1.6, 0.9, "#00e5ff");
        dot(g, 3.6, -1.6, 0.9, "#00e5ff");
        poly(g, INK, [0, 1.2], [-1.2, 3.4], [1.2, 3.4]);
        for (const x of [-2.6, 0, 2.6]) line(g, INK, 0.9, [x, 5.6], [x, 9]);
      },
    },
    hero: {
      name: "Superhero",
      cost: 75,
      draw(g) {
        poly(g, "#3d2614", [-9, -2], [-7.6, -8], [0, -10.6], [7.6, -8], [9, -2], [5, -5.6], [1.6, -4.8], [-5, -5.6]);
        // mask
        g.fillStyle = "#d00000";
        g.beginPath();
        g.moveTo(-9.3, -3);
        g.quadraticCurveTo(0, -4.8, 9.3, -3);
        g.quadraticCurveTo(8.4, 3, 3.6, 2.2);
        g.quadraticCurveTo(0, 0.4, -3.6, 2.2);
        g.quadraticCurveTo(-8.4, 3, -9.3, -3);
        g.fill();
        oval(g, "#fff", -3.8, -0.9, 2.1, 1.6, 0.2);
        oval(g, "#fff", 3.8, -0.9, 2.1, 1.6, -0.2);
        dot(g, -3.4, -0.8, 0.9);
        dot(g, 4, -0.8, 0.9);
        curve(g, 0.6, 2, 4, 0.12, 0.75);
      },
    },
    shark: {
      name: "Shark",
      cost: 120,
      draw(g) {
        poly(g, "#457b9d", [-3.4, -7.4], [1.6, -13], [4, -7]);
        dot(g, 0, 0, 9.7, "#457b9d");
        g.fillStyle = "#e9ecef";
        g.beginPath();
        g.arc(0, 0, 9.7, Math.PI * 0.06, Math.PI * 0.94);
        g.quadraticCurveTo(0, -1.4, 9.5, 1.8);
        g.fill();
        dot(g, -5, -2.2, 1.5);
        dot(g, 5, -2.2, 1.5);
        dot(g, -4.6, -2.6, 0.5, "#fff");
        dot(g, 5.4, -2.6, 0.5, "#fff");
        // big toothy grin
        g.fillStyle = "#9d0208";
        g.beginPath();
        g.arc(0, 2.6, 5.4, 0, Math.PI);
        g.closePath();
        g.fill();
        for (let x = -4.4; x < 4.5; x += 2.2) poly(g, "#fff", [x - 1, 2.6], [x + 1.1, 2.6], [x, 4.8]);
      },
    },
    cyclops: {
      name: "Laser Cyclops",
      boss: "cyclops",
      draw(g) {
        // spiky purple head with horns and a crown, like the boss
        for (let i = 0; i < 12; i++) {
          const at = (turn, dist) => [Math.cos(turn) * dist, Math.sin(turn) * dist];
          const angle = (i / 12) * Math.PI * 2;
          poly(g, "#5a0891", at(angle - 0.2, 8.6), at(angle, 12), at(angle + 0.2, 8.6));
        }
        for (const side of [-1, 1]) poly(g, "#ffe8b0", [side * 8.2, -4], [side * 10.8, -11.4], [side * 4, -8.2]);
        dot(g, 0, 0, 9.4, "#7209b7");
        poly(g, "#ffd60a", [-4.6, -7], [-5.4, -12], [-2.2, -9.4], [0, -13], [2.2, -9.4], [5.4, -12], [4.6, -7]);
        curve(g, -1.6, 3.2, 3.6, 0.15, 0.8);
        for (const x of [-3.4, -0.6]) poly(g, "#fff", [x - 0.9, 5.6], [x + 0.9, 5.6], [x, 7.8]);
        // the laser, straight out of the eye
        line(g, "rgba(255, 23, 68, 0.4)", 5.6, [0, -1.6], [10.6, 6.6]);
        line(g, "#ff1744", 3.2, [0, -1.6], [10.8, 6.8]);
        line(g, "#fff", 1.2, [0, -1.6], [10.8, 6.8]);
        dot(g, 0, -1.6, 4.6, "#fff");
        dot(g, 0, -1.6, 3.6, "#ff1744");
        dot(g, 0, -1.6, 1.7, "#fff");
        line(g, INK, 1.5, [-4.4, -6], [4.4, -6]);
      },
    },
  };
})();
