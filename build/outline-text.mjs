// Outline brand lettering once, so the logo and social preview need no installed font.
// npm install --no-save fontkit@2.0.4
// node build/outline-text.mjs "Colorfetti" --weight 500 --tracking -0.048 --fill "#202020" > public/brand/wordmark-light.svg
// Paths use a 100-unit font size with the baseline at y=0. The viewBox is the drawn ink.
import { readFileSync } from 'node:fs';

const args = process.argv.slice(2), text = args[0];
const option = (name, fallback) => { const at = args.indexOf(`--${name}`); return at < 0 ? fallback : args[at + 1]; };
const weight = Number(option('weight', 500)), tracking = Number(option('tracking', 0)), fill = option('fill', '#202020');
const fontPath = new URL('../video/assets/schibsted-grotesk.ttf', import.meta.url);
if (!text) throw new Error('Usage: node build/outline-text.mjs "text" [--weight 500] [--tracking -0.048] [--fill #202020]');

const fontkit = await import('fontkit').catch(() => { throw new Error('Run npm install --no-save fontkit@2.0.4 first'); });
const font = fontkit.create(readFileSync(fontPath)).getVariation({ wght: weight });
const scale = 100 / font.unitsPerEm, run = font.layout(text), round = n => +n.toFixed(2) || 0;
const letters = { moveTo: 'M', lineTo: 'L', quadraticCurveTo: 'Q', bezierCurveTo: 'C', closePath: 'Z' };
let pen = 0, d = '', box = [Infinity, Infinity, -Infinity, -Infinity];
run.glyphs.forEach((glyph, i) => {
  const position = run.positions[i];
  for (const { command, args: values } of glyph.path.commands) {
    const points = [];
    for (let k = 0; k < values.length; k += 2) {
      const x = round((pen + position.xOffset + values[k]) * scale), y = round(-(position.yOffset + values[k + 1]) * scale);
      points.push(x, y);
      box = [Math.min(box[0], x), Math.min(box[1], y), Math.max(box[2], x), Math.max(box[3], y)];
    }
    d += letters[command] + points.join(' ');
  }
  pen += position.xAdvance + (i < run.glyphs.length - 1 ? tracking * font.unitsPerEm : 0);
});
// Control points can overshoot the curve slightly; that only adds a hair of clear space.
const [x, y, right, bottom] = box.map(round);
console.log(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${round(right - x)} ${round(bottom - y)}" data-cap-height="${round(font.capHeight * scale)}">
  <title>${text}</title>
  <!-- Schibsted Grotesk ${weight}, tracking ${tracking} em, outlined at a 100-unit size; baseline y=0. -->
  <path fill="${fill}" d="${d}"/>
</svg>`);
