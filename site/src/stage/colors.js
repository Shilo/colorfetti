// The page's palettes are the app's palettes, and the recoloring is the app's own code.
import { FULL_PRESETS } from '../../../src/lib/palette-library.js';
import { colorize, preparePalette, quantize } from '../../../src/lib/quantize.js';

export const PALETTES = FULL_PRESETS;
const added = new Map(); // palettes from pictures on this page
export const paletteOf = id => added.get(id) ?? PALETTES.find(palette => palette.id === 'preset-' + id);

// How a piece of confetti looks in each palette, always in that palette's own colors.
// day: the paper. night: the lit panel, and the tile under a foot. With only two colors the floor
// takes the dark one and stays unlit, so that no guest disappears in it.
export const FLOORS = {
  icecreamgb: { day: '#f9a875', night: '#eb6b6f', foot: '#fff6d3' },
  gameboy: { day: '#9bbc0f', night: '#8bac0f', foot: '#9bbc0f' },
  pico8: { day: '#ffec27', night: '#29adff', foot: '#ffec27' },
  mulfok32: { day: '#ffc3f2', night: '#6d80fa', foot: '#aee2ff' },
  edg8: { day: '#e6da29', night: '#7b53ad', foot: '#e6da29' },
  mono: { day: '#000000', night: '#000000', foot: '#000000' },
  res64: { day: '#8ff8e2', night: '#0b8a8f', foot: '#30e1b9' },
  db16: { day: '#6dc2ca', night: '#597dce', foot: '#dad45e' },
  paper: { day: '#382b26', night: '#382b26', foot: '#382b26' },
  edg32: { day: '#feae34', night: '#3e8948', foot: '#63c74d' },
  gray8: { day: '#dbdbdb', night: '#6d6d6d', foot: '#dbdbdb' },
  glow: { day: '#222323', night: '#222323', foot: '#222323' },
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

// A shadow on a piece is one of the palette's own colors too: the nearest to the darker floor.
const pixel = rgb => ({ width: 1, height: 1, data: new Uint8ClampedArray([...rgb, 255]) });
const channels = hex => [1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16));
const light = hex => { const [r, g, b] = channels(hex); return r * 2 + g * 5 + b; };
function shade(id, floor) {
  const { colors } = paletteOf(id);
  // For small marks: the darkest color, or on a dark floor of a two-color palette the other one.
  floor.mark = [...colors].sort((a, b) => light(a) - light(b)).find(color => light(color) !== light(floor.day));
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
