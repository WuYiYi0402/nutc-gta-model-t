// Perspective shop interiors are shared by storefronts of the same trade.
// The structural frames, counters and pavement displays remain separate meshes.
import { canvas, grain, pick, rand, withSeed, TAU } from './kit.js';
const panes = new Map();
export function shopWindow(kind, dusk) {
  if (panes.has(kind)) return panes.get(kind);
  const cafe = kind === 'food',
    shoes = kind === 'shoe',
    bags = kind === 'bag';
  const pane = withSeed(825 + kind.length, () =>
    dusk(
      canvas(864, 432, (c, w, h) => {
        const rect = (x, y, W, H, ink) => {
          c.fillStyle = ink;
          c.fillRect(x, y, W, H);
        };
        const poly = (ink, ...p) => {
          c.beginPath();
          for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
          c.closePath();
          c.fillStyle = ink;
          c.fill();
        };
        const amber = kind === 'cloth' || cafe;
        const colors = [
          '#443d35',
          '#ae7f59',
          '#ab9e97',
          '#e6d3bf',
          '#4c4e57',
          '#29252b',
          '#831c23',
          '#806552',
        ];
        const ceiling = c.createLinearGradient(0, 0, 0, 372);
        ceiling.addColorStop(0, amber ? '#31241f' : '#545257');
        ceiling.addColorStop(0.37, amber ? '#9f734f' : '#ada18c');
        ceiling.addColorStop(0.85, '#3b3632');
        ceiling.addColorStop(1, '#827667');
        rect(0, 0, w, h, ceiling);
        poly(amber ? '#a68a72' : '#898780', 0, h, 324, 302, 540, 302, w, h);
        for (let k = -4; k <= 4; k++) {
          const x = k * 128 + w * 0.5;
          poly('#30292230', x - 1, h, x + 1, h, w * 0.5 + k * 22, 302);
          for (let i = 0; i < 4; i++) {
            const m = 1 - i * 0.2;
            rect(w * 0.5 + (x - 452) * m, 145 - 119 * m, 24 * m, 6 * m, '#ffe5bd');
            rect(w * 0.5 + (x - 452) * m, 150 - 119 * m, 25 * m, 3 * m, '#fffdf5');
          }
        }
        rect(320, 132, 224, 177, '#3b3128');
        rect(329, 142, 206, 159, '#856449');
        const shelf = (x, y, size, style) => {
          c.save();
          c.translate(x, y);
          c.scale(size, size);
          rect(-117, -105, 234, 232, '#2f2925');
          for (let j = 0; j < 4; j++) {
            const v = 100 - j * 55;
            rect(-114, v - 52, 228, 52, amber ? '#8c5e3c' : '#807364');
            rect(-114, v - 52, 228, 3, '#ffd69b');
            for (let i = 0; i < 5; i++) {
              const a = -92 + 46 * i,
                col = pick(colors);
              if (style === 'bag') {
                c.strokeStyle = col;
                c.lineWidth = 2.7;
                c.beginPath();
                c.ellipse(a, v - 28, 8, 12, 0, 0, TAU);
                c.stroke();
                rect(a - 15, v - 27, 31, 27, col);
                rect(a - 11, v - 25, 23, 2, '#e8c087');
              } else if (style === 'shoe') {
                poly(
                  col,
                  a - 20,
                  v - 4,
                  a - 18,
                  v - 17,
                  a - 7,
                  v - 14,
                  a - 3,
                  v - 22,
                  a + 9,
                  v - 12,
                  a + 19,
                  v - 8,
                  a + 19,
                  v - 3
                );
                rect(a - 20, v - 4, 39, 4, '#e7d6bc');
              } else {
                for (let k = -1; k < 2; k++) {
                  let hh = rand(19, 39);
                  rect(a + k * 13 - 5, v - hh, 11, hh, pick(colors));
                  rect(a + k * 13 - 3, v - hh - 5, 7, 6, '#d0bda6');
                  rect(a + k * 13 - 4, v - hh + 5, 9, 9, '#ecdfcd');
                }
              }
            }
            rect(-114, v, 228, 5, '#453a33');
          }
          c.restore();
        };
        for (const side of [-1, 1]) {
          for (let i = 2; i >= 0; i--) {
            const m = 1 - i * 0.265,
              x = 432 + side * 330 * m;
            if (bags || shoes || kind === 'beauty') shelf(x, 232, m, kind);
            else if (!cafe) {
              rect(x - 111 * m, 146, 222 * m, 5, '#2e2925');
              for (let j = 0; j < 14; j++) {
                const u = x + (-104 + j * 15) * m,
                  y = 152,
                  l = rand(120, 181) * m;
                rect(u, y, 1.4, 18, '#ccc3b1');
                poly(
                  pick(colors),
                  u,
                  y + 9,
                  u + 16 * m,
                  y + 25,
                  u + 23 * m,
                  y + l,
                  u - 6 * m,
                  y + l,
                  u - 9 * m,
                  y + 36
                );
                rect(u + 5 * m, y + 21, 3, l - 23, '#16131449');
              }
            }
          }
        }
        if (cafe) {
          for (let i = 0; i < 5; i++) {
            let x = 174 + i * 127;
            rect(x - 60, 97, 119, 82, '#221d19');
            rect(x - 54, 103, 107, 7, '#d79c66');
            for (let j = 0; j < 6; j++) rect(x - 49, 119 + j * 9, rand(44, 92), 4, '#fae7bd');
            rect(x - 33, 196, 65, 85, '#554239');
            rect(x - 28, 203, 55, 37, '#1b211e');
          }
          rect(51, 277, 762, 79, '#815236');
          rect(43, 269, 779, 13, '#e4d4b9');
        } else shelf(432, 231, 0.54, shoes ? 'shoe' : 'bag');
        const glint = c.createLinearGradient(0, 0, w, h);
        glint.addColorStop(0, '#f0ffff1f');
        glint.addColorStop(0.45, '#3c343300');
        glint.addColorStop(0.65, '#fffade14');
        glint.addColorStop(1, '#1f35381f');
        rect(0, 0, w, h, glint);
        for (const x of [4, 218, 646, 856]) rect(x, 0, 6, h, '#393838');
        rect(0, 0, w, 15, '#272522');
        rect(0, h - 11, w, 11, '#292628');
        grain(c, w, h, 18);
      })
    )
  );
  panes.set(kind, pane);
  return pane;
}
