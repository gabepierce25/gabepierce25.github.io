// The pilots who can fly the ship. Each `draw` adds a face to a yellow head of
// radius 9.5 centered on 0, 0.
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
  };
})();
