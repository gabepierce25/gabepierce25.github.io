// Ship skins, bought with tokens in the skin shop. Each `paint` fills an area
// 60 wide and 90 tall around 0, 0. It's used for the body and again for each wing,
// already clipped to shape. `body` and `trim` are the colors of the ship being
// worn, so every skin changes color as the ship levels up.
const SKINS = (() => {
  const fill = (g, color) => {
    g.fillStyle = color;
    g.fillRect(-30, -50, 60, 90);
  };
  const dot = (g, x, y, r, color) => {
    g.fillStyle = color;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  };
  const poly = (g, color, points) => {
    g.fillStyle = color;
    g.beginPath();
    for (const [x, y] of points) g.lineTo(x, y);
    g.closePath();
    g.fill();
  };

  // black, or white on a ship that is already dark
  const contrast = (body) => (body === "#343a40" ? "#ffffff" : "#1a1a1a");

  return {
    classic: { name: "Classic", cost: 0 },
    checkered: {
      name: "Checkered",
      cost: 15,
      paint(g, time, body, trim) {
        fill(g, body);
        g.fillStyle = contrast(body);
        for (let row = 0; row < 12; row++) {
          for (let col = row % 2; col < 8; col += 2) g.fillRect(-32 + col * 8, -48 + row * 8, 8, 8);
        }
      },
    },
    stripes: {
      name: "Candy stripes",
      cost: 15,
      paint(g, time, body, trim) {
        fill(g, body);
        for (let i = -4; i < 10; i++) {
          const y = -50 + i * 14;
          poly(g, trim, [[-30, y + 24], [30, y], [30, y + 7], [-30, y + 31]]);
        }
      },
    },
    polka: {
      name: "Polka dots",
      cost: 20,
      paint(g, time, body, trim) {
        fill(g, body);
        for (let row = 0; row < 9; row++) {
          for (let col = 0; col < 6; col++) {
            dot(g, -30 + col * 12 + (row % 2) * 6, -44 + row * 10, 3.2, trim);
          }
        }
      },
    },
    camo: {
      name: "Camo",
      cost: 25,
      paint(g, time, body, trim) {
        fill(g, body);
        const blobs = [
          [-14, -30, 9], [8, -34, 7], [14, -14, 10], [-16, -8, 8], [-6, 14, 9], [16, 12, 8], [2, 30, 8], [-18, 26, 7],
        ];
        blobs.forEach(([x, y, r], i) => {
          const color = ["rgba(0, 0, 0, 0.55)", trim, "rgba(0, 0, 0, 0.35)"][i % 3];
          dot(g, x, y, r, color);
          dot(g, x + r * 0.7, y + 3, r * 0.7, color);
        });
      },
    },
    tiger: {
      name: "Tiger",
      cost: 35,
      paint(g, time, body, trim) {
        fill(g, body);
        for (let i = 0; i < 8; i++) {
          const y = -40 + i * 10;
          for (const side of [-1, 1]) {
            const from = 30 - (i % 2) * 6;
            poly(g, contrast(body), [[side * from, y - 5], [side * from, y + 4], [side * (i % 2) * 3, y + 6]]);
          }
        }
      },
    },
    flames: {
      name: "Hot flames",
      cost: 50,
      paint(g, time, body, trim) {
        // a dark version of the ship's color, with fire coming up from the back
        fill(g, body);
        fill(g, "rgba(0, 0, 0, 0.45)");
        const layers = [["#d00000", 0], ["#ff7b00", 13], ["#ffd60a", 25]];
        layers.forEach(([color, drop], layer) => {
          const points = [[-30, 40]];
          for (let i = 0; i <= 10; i++) {
            const flicker = Math.sin(time * 9 + i * 2 + layer) * 3;
            points.push([-30 + i * 6, (i % 2 ? -26 : -4) + drop + flicker]);
          }
          points.push([30, 40]);
          poly(g, color, points);
        });
      },
    },
    lightning: {
      name: "Lightning",
      cost: 60,
      paint(g, time, body, trim) {
        fill(g, body);
        const color = Math.sin(time * 6) > 0 ? trim : "#ffffff";
        for (const [x, y] of [[-12, -22], [12, -12], [0, 13], [-13, 14], [13, 22]]) {
          poly(g, color, [
            [x + 2, y - 13], [x - 6, y + 2], [x - 1, y + 2], [x - 3, y + 13], [x + 6, y - 3], [x + 1, y - 3],
          ]);
        }
      },
    },
    galaxy: {
      name: "Galaxy",
      cost: 80,
      paint(g, time, body, trim) {
        const sky = g.createLinearGradient(-24, -42, 24, 32);
        sky.addColorStop(0, "#10002b");
        sky.addColorStop(0.4, body);
        sky.addColorStop(0.75, trim);
        sky.addColorStop(1, "#240046");
        fill(g, sky);
        for (let i = 0; i < 26; i++) {
          const twinkle = 0.7 + Math.sin(time * 4 + i * 1.7) * 0.5;
          dot(g, ((i * 37) % 48) - 24, ((i * 53) % 74) - 42, Math.max(0.3, twinkle), "#fff");
        }
      },
    },
    rainbow: {
      name: "Rainbow",
      cost: 120,
      paint(g, time, body, trim) {
        // every color at once, on every ship
        for (let i = 0; i < 16; i++) {
          g.fillStyle = `hsl(${(i * 24 + time * 90) % 360}, 95%, 60%)`;
          g.fillRect(-30, -50 + i * 6, 60, 6.5);
        }
      },
    },
    diamond: {
      name: "Diamond",
      cost: 200,
      paint(g, time, body, trim) {
        fill(g, "#9bf6ff");
        const shades = ["#caf0f8", "#ffffff", "#48cae4", "#ade8f4", "#90e0ef"];
        for (let row = 0; row < 7; row++) {
          for (let col = 0; col < 5; col++) {
            const x = -30 + col * 12;
            const y = -48 + row * 12;
            const sparkle = Math.floor(time * 3);
            poly(g, shades[(row * 2 + col + sparkle) % 5], [[x, y], [x + 12, y], [x, y + 12]]);
            poly(g, shades[(row + col * 3) % 5], [[x + 12, y], [x + 12, y + 12], [x, y + 12]]);
          }
        }
        // tinted like a colored gem
        g.save();
        g.globalAlpha *= 0.45;
        fill(g, body);
        g.restore();
      },
    },
    racing: {
      name: "Racing stripes",
      cost: 20,
      paint(g, time, body, trim) {
        fill(g, body);
        for (const [x, w] of [[-8, 5], [3, 5]]) {
          g.fillStyle = "#ffffff";
          g.fillRect(x - 1.2, -50, w + 2.4, 90);
          g.fillStyle = trim === "#f8f9fa" ? contrast(body) : trim;
          g.fillRect(x, -50, w, 90);
        }
      },
    },
    honeycomb: {
      name: "Honeycomb",
      cost: 30,
      paint(g, time, body, trim) {
        fill(g, body);
        g.strokeStyle = contrast(body);
        g.lineWidth = 1.5;
        for (let row = 0; row < 12; row++) {
          for (let col = 0; col < 7; col++) {
            const x = -30 + col * 10.4 + (row % 2) * 5.2;
            const y = -50 + row * 9;
            const cell = Array.from({ length: 6 }, (_, i) => {
              const angle = (i / 6) * Math.PI * 2 + Math.PI / 6;
              return [x + Math.cos(angle) * 6, y + Math.sin(angle) * 6];
            });
            if ((row * 5 + col * 3) % 7 < 2) poly(g, trim, cell);
            g.beginPath();
            for (const [cx, cy] of cell) g.lineTo(cx, cy);
            g.closePath();
            g.stroke();
          }
        }
      },
    },
    arcade: {
      name: "Arcade pixels",
      cost: 40,
      paint(g, time, body, trim) {
        fill(g, contrast(body));
        const shades = [body, body, trim, "rgba(0, 0, 0, 0)", body];
        const shift = Math.floor(time * 4);
        for (let row = 0; row < 15; row++) {
          for (let col = 0; col < 10; col++) {
            g.fillStyle = shades[(row * 7 + col * 13 + ((row + shift) % 5 === 0 ? 2 : 0)) % 5];
            g.fillRect(-30 + col * 6, -50 + row * 6, 5.4, 5.4);
          }
        }
      },
    },
    circuit: {
      name: "Circuit board",
      cost: 55,
      paint(g, time, body, trim) {
        fill(g, body);
        fill(g, "rgba(0, 0, 0, 0.5)");
        g.lineWidth = 1.6;
        const paths = [
          [[-16, -50], [-16, -26], [-9, -19], [-9, 40]],
          [[-3, -50], [-3, -34], [-14, -22], [-22, -22]],
          [[4, -50], [4, -30], [13, -21], [13, 6], [22, 14]],
          [[-24, 4], [-15, 12], [-15, 40]],
          [[24, -6], [17, 1], [17, 22], [6, 32], [6, 40]],
          [[-30, 26], [-4, 26], [4, 18], [30, 18]],
        ];
        paths.forEach((path, i) => {
          const lit = Math.sin(time * 5 + i * 1.8) > 0;
          g.strokeStyle = lit ? "#ffffff" : trim;
          g.beginPath();
          for (const [x, y] of path) g.lineTo(x, y);
          g.stroke();
          const [x, y] = path[2];
          dot(g, x, y, 2.4, lit ? "#ffffff" : trim);
        });
      },
    },
    lava: {
      name: "Lava",
      cost: 70,
      paint(g, time, body) {
        // glowing cracks between dark rocks, with a hint of the ship's color
        const heat = 0.5 + Math.sin(time * 3) * 0.5;
        fill(g, heat > 0.5 ? "#ff7b00" : "#ff5400");
        const rocks = [
          [-14, -40, 11], [8, -38, 11], [-22, -20, 10], [0, -22, 9], [20, -20, 11], [-10, -5, 9],
          [11, -4, 9], [-22, 8, 10], [0, 12, 9], [21, 12, 10], [-11, 25, 9], [10, 27, 9], [-26, 32, 8], [26, 32, 8],
        ];
        rocks.forEach(([x, y, r], i) => {
          const rock = Array.from({ length: 7 }, (_, k) => {
            const angle = (k / 7) * Math.PI * 2 + i;
            const dist = r * (0.82 + ((i * 3 + k * 5) % 4) * 0.08);
            return [x + Math.cos(angle) * dist, y + Math.sin(angle) * dist];
          });
          poly(g, body, rock);
          poly(g, "rgba(20, 5, 5, 0.72)", rock);
        });
      },
    },
    neon: {
      name: "Neon grid",
      cost: 100,
      paint(g, time, body, trim) {
        fill(g, "#0b0221");
        const glow = (color, width) => {
          g.strokeStyle = color;
          g.lineWidth = width;
          g.beginPath();
          for (let x = -28; x <= 28; x += 8) {
            g.moveTo(x, -50);
            g.lineTo(x, 40);
          }
          const slide = (time * 14) % 9;
          for (let y = -58; y <= 40; y += 9) {
            g.moveTo(-30, y + slide);
            g.lineTo(30, y + slide);
          }
          g.stroke();
        };
        const color = body === "#343a40" ? trim : body;
        g.save();
        g.globalAlpha *= 0.4;
        glow(color, 4);
        g.restore();
        glow(color, 1.3);
      },
    },
    gold: {
      name: "Solid gold",
      cost: 150,
      paint(g, time, body) {
        const shine = ((time * 0.45) % 1) * 1.6 - 0.3;
        const metal = g.createLinearGradient(-30, -30, 30, 30);
        const stop = (at, color) => metal.addColorStop(Math.min(1, Math.max(0, at)), color);
        stop(0, "#c98a00");
        stop(shine - 0.18, "#f5b000");
        stop(shine, "#fffbe0");
        stop(shine + 0.18, "#f5b000");
        stop(1, "#c98a00");
        fill(g, metal);
        // panel lines, with rivets in the ship's color
        g.fillStyle = "rgba(122, 70, 0, 0.55)";
        for (const y of [-26, 15]) g.fillRect(-30, y, 60, 1.6);
        for (const y of [-29.5, 11.5]) for (let x = -26; x <= 26; x += 6.5) dot(g, x, y, 1.3, body);
      },
    },
    // the top prize: galaxy in the middle, a diamond nose, gold, and a bit of checkered
    grayson: {
      name: "Grayson",
      cost: 1000,
      // a flash sale: this price until the moment in `ends`, then `cost` again
      sale: { cost: 15, ends: 1798136350000 },
      legendary: true, // gets a gold aura, orbiting sparkles and a glitter trail
      // can't be bought after this moment (local time); anyone who has it keeps it
      until: new Date(2027, 0, 31, 23, 59, 59),
      paint(g, time, body) {
        const sky = g.createLinearGradient(-20, -28, 20, 14);
        sky.addColorStop(0, "#10002b");
        sky.addColorStop(0.35, "#7b2cbf");
        sky.addColorStop(0.65, body);
        sky.addColorStop(1, "#240046");
        fill(g, sky);
        for (let i = 0; i < 30; i++) {
          const twinkle = 0.8 + Math.sin(time * 5 + i * 1.7) * 0.6;
          dot(g, ((i * 37) % 48) - 24, ((i * 53) % 44) - 30, Math.max(0.3, twinkle), "#fff");
        }

        // diamond facets
        const ice = ["#caf0f8", "#ffffff", "#48cae4", "#ade8f4"];
        const sparkle = Math.floor(time * 3);
        for (let row = 0; row < 2; row++) {
          for (let col = 0; col < 8; col++) {
            const x = -28 + col * 7;
            const y = -39 + row * 7;
            poly(g, ice[(row + col + sparkle) % 4], [[x, y], [x + 7, y], [x, y + 7]]);
            poly(g, ice[(row * 3 + col) % 4], [[x + 7, y], [x + 7, y + 7], [x, y + 7]]);
          }
        }

        // gold tip, seam and tail, with a shine that sweeps across
        const shine = ((time * 0.5) % 1) * 1.6 - 0.3;
        const gold = g.createLinearGradient(-30, 0, 30, 0);
        const stop = (at, color) => gold.addColorStop(Math.min(1, Math.max(0, at)), color);
        stop(0, "#f5b000");
        stop(shine - 0.12, "#f5b000");
        stop(shine, "#fff3b0");
        stop(shine + 0.12, "#f5b000");
        stop(1, "#f5b000");
        g.fillStyle = gold;
        g.fillRect(-30, -50, 60, 11);
        g.fillRect(-30, -25, 60, 2.5);
        g.fillRect(-30, 16, 60, 26);

        // two rows of checkers above the gold
        for (let row = 0; row < 2; row++) {
          for (let col = 0; col < 15; col++) {
            g.fillStyle = (row + col) % 2 ? "#1a1a1a" : "#ffffff";
            g.fillRect(-30 + col * 4, 8 + row * 4, 4, 4);
          }
        }
      },
    },
  };
})();
