// The page's palettes are the app's palettes, and the recoloring is the app's own code.
import { FULL_PRESETS } from '../../../src/lib/palette-library.js';
import { colorize, preparePalette, quantize } from '../../../src/lib/quantize.js';

export const PALETTES = FULL_PRESETS;
const added = new Map(); // palettes from pictures on this page
export const paletteOf = id => added.get(id) ?? PALETTES.find(palette => palette.id === 'preset-' + id);

// How a piece of confetti looks in each palette, always in that palette's own colors.
// day: the paper. night: the lit panel, and the tile under a foot. Chosen so that no guest sinks into
// the floor (site/art/floor-check.mjs measures it); with two colors that is always the light one.
export const FLOORS = {
  icecreamgb: { day: '#fff6d3', night: '#fff6d3', foot: '#f9a875' },
  edg8: { day: '#28c641', night: '#2d93dd', foot: '#e6da29' },
  gameboy: { day: '#9bbc0f', night: '#8bac0f', foot: '#9bbc0f' },
  mulfok32: { day: '#ffc3f2', night: '#6d80fa', foot: '#aee2ff' },
  mono: { day: '#ffffff', night: '#ffffff', foot: '#ffffff' },
  pico8: { day: '#29adff', night: '#7e2553', foot: '#ff77a8' },
  res64: { day: '#8ff8e2', night: '#eaaded', foot: '#8ff8e2' },
  paper: { day: '#b8c2b9', night: '#b8c2b9', foot: '#b8c2b9' },
  edg32: { day: '#fee761', night: '#3e8948', foot: '#63c74d' },
  gray8: { day: '#ffffff', night: '#ffffff', foot: '#dbdbdb' },
  db16: { day: '#6dc2ca', night: '#6daa2c', foot: '#dad45e' },
  glow: { day: '#f0f6f0', night: '#f0f6f0', foot: '#f0f6f0' },
};
// Each throw looks very different from the one before it.
export const THROWS = Object.keys(FLOORS);

const prepared = new Map();
const prepare = colors => {
  const key = colors.join();
  if (!prepared.has(key)) prepared.set(key, preparePalette(colors));
  return prepared.get(key);
};

// The app's nearest-color matching (Oklab), with its default settings.
export function recolor(image, colors) {
  const palette = prepare(colors);
  return colorize(quantize(image, palette), palette);
}

const drawn = new WeakMap();
// The image as something a canvas can draw, once for each palette. Without colors: the original.
export function sprite(image, colors) {
  let versions = drawn.get(image);
  if (!versions) drawn.set(image, versions = new Map());
  const key = colors ? colors.join() : '';
  let canvas = versions.get(key);
  if (!canvas) {
    const { data, width, height } = colors ? recolor(image, colors) : image;
    canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = height;
    canvas.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(data), width, height), 0, 0);
    versions.set(key, canvas);
  }
  return canvas;
}

const rims = new WeakMap();
// The shape of an image, one pixel larger on every side, in one color.
export function halo(image, color) {
  let colors = rims.get(image);
  if (!colors) rims.set(image, colors = new Map());
  let canvas = colors.get(color);
  if (!canvas) {
    const { data, width, height } = image;
    canvas = document.createElement('canvas');
    canvas.width = width + 2; canvas.height = height + 2;
    const pen = canvas.getContext('2d');
    pen.fillStyle = color;
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) if (data[(y * width + x) * 4 + 3]) pen.fillRect(x, y, 3, 3);
    colors.set(color, canvas);
  }
  return canvas;
}

// A shadow on a piece is one of the palette's own colors too: the nearest to the darker floor.
const pixel = rgb => ({ width: 1, height: 1, data: new Uint8ClampedArray([...rgb, 255]) });
const channels = hex => [1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16));
const light = hex => { const [r, g, b] = channels(hex); return r * 2 + g * 5 + b; };
function shade(id, floor) {
  const { colors } = paletteOf(id);
  floor.mark = [...colors].sort((a, b) => light(a) - light(b))[0]; // the darkest color, for small marks
  if (colors.length === 2) return; // no third color for a shadow
  const [r, g, b] = recolor(pixel(channels(floor.day).map(v => v * .72)), colors.filter(color => color !== floor.day)).data;
  floor.shade = '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
}
for (const [id, floor] of Object.entries(FLOORS)) shade(id, floor);

// A palette that comes from a picture. `floor` is { day, night, foot }, all three from its colors.
export function addPalette(id, name, colors, floor) {
  added.set(id, { id, name, colors, source: {} });
  FLOORS[id] = { ...floor };
  shade(id, FLOORS[id]);
}
