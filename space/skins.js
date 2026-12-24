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
