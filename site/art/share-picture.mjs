// Render the /party/ share picture with ImageMagick 7 and librsvg.
// node site/art/share-picture.mjs
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { guest } from '../src/stage/cast.js';
import { FLOORS, paletteOf, recolor } from '../src/stage/colors.js';

const root = new URL('../../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const width = 1200, height = 630, canvas = '#fffdf9';
const output = new URL('site/public/og.png', root);
const square = (x, y, w, h, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;

function outlined(path, left, top, targetWidth, ink) {
  const source = read(path);
  const svg = ink ? source.replaceAll('fill="#FFFDF9"', 'fill="' + ink + '"') : source;
  const [x, y, w] = svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
  const scale = targetWidth / w;
  const paths = svg.replace(/^[\s\S]*?<\/title>/, '').replace(/<\/svg>\s*$/, '');
  return `<g transform="translate(${left - x * scale} ${top - y * scale}) scale(${scale})">${paths}</g>`;
}

function pixelArt({ width, height, data }, left, top, scale) {
  const rows = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; ) {
      const start = (y * width + x) * 4;
      const [r, g, b, a] = data.subarray(start, start + 4);
      if (!a) {
        x++;
        continue;
      }
      let end = x + 1;
      while (end < width) {
        const at = (y * width + end) * 4;
        if (data[at] !== r || data[at + 1] !== g || data[at + 2] !== b || !data[at + 3]) break;
        end++;
      }
      rows.push(square(left + x * scale, top + y * scale, (end - x) * scale, scale, `rgb(${r},${g},${b})`));
      x = end;
    }
  }
  return rows.join('');
}

const palette = paletteOf('icecreamgb').colors, floor = FLOORS.icecreamgb;
const tile = { x: 611, y: 328, w: 589, h: 302 };
const baseline = 563;
const artSize = 5;
const guests = [
  { name: 'flamingo', x: 150, pose: 7 },
  { name: 'boombox', x: 389, pose: 3 },
  { name: 'crab', x: 611, pose: 4, lift: 106 },
  { name: 'flamingo', x: 801, pose: 7, onTile: true },
  { name: 'boombox', x: 1060, pose: 3, onTile: true },
];

function shadow({ x, name, onTile, lift }) {
  const radius = lift ? 26 : (name === 'boombox' ? 47 : 38);
  const y = baseline - 7, color = onTile ? floor.shade : '#e9e4db';
  return square(x - radius, y, radius * 2, 7, color) + square(x - radius + 7, y - 5, radius * 2 - 14, 17, color);
}

function dancer({ name, x, lift = 0, pose, onTile }) {
  const { frames, foot } = guest(name);
  const original = frames[pose];
  return pixelArt(onTile ? recolor(original, palette) : original,
    x - foot[0] * artSize, baseline - lift - foot[1] * artSize, artSize);
}

const floorStrip = palette.map((color, i) => {
  const start = Math.round(i * tile.w / palette.length);
  const end = Math.round((i + 1) * tile.w / palette.length);
  return square(tile.x + start, height - 13, end - start, 13, color);
}).join('');

const markup = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  ${square(0, 0, width, height, canvas)}
  ${outlined('public/brand/horizontal-light.svg', 65, 52, 291)}
  ${outlined('build/brand/og-tagline.svg', 65, 141, 1070, '#202020')}
  <g shape-rendering="crispEdges">
    ${square(tile.x, tile.y, tile.w, tile.h, floor.day)}
    ${floorStrip}
    ${guests.map(shadow).join('')}
    ${guests.map(dancer).join('')}
  </g>
</svg>`;

mkdirSync(new URL('.', output), { recursive: true });
execFileSync('magick', [
  'RSVG:-', '-alpha', 'off', '-strip', '-define', 'png:color-type=2',
  '-define', 'png:compression-level=9', `PNG24:${fileURLToPath(output)}`,
], { input: markup });
const bytes = statSync(output).size;
if (bytes >= 300_000) throw new Error(`Share picture is too large: ${bytes} bytes.`);
console.log(`Wrote site/public/og.png, ${width} × ${height}, ${bytes} bytes.`);
