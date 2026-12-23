// How well does each guest stand out from each floor? For every preset, or the palettes in a file:
// node site/art/floor-check.mjs [all]
// Prints, for each floor, the guest that suffers most: the share of its pixels that nearly have the
// floor's color, and the share of its outer edge that does. With `all`, every color as a floor.
import cast from '../src/art/cast.js';
import { harborPicture, musicIcon } from '../src/art/pictures.js';
import postcards from '../src/art/postcards/palettes.js';
import { FLOORS, paletteOf, recolor } from '../src/stage/colors.js';
import { picture } from './app-output.mjs';

const linear = v => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
export function oklab(r, g, b) {
  [r, g, b] = [r, g, b].map(v => linear(v / 255));
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s];
}
const channels = hex => [1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16));
const NEAR = .13; // Oklab distance under which a flat color sinks into the floor at a glance

const guests = [...Object.entries(cast).map(([name, guest]) => [name, picture(guest, 2)]), ['harbor', harborPicture(44, 33)], ['icon', musicIcon(28)]];

// body: share of all pixels that sink into the floor. edge: the same for the outermost pixels.
export function sinks(image, colors, floor) {
  const { data, width, height } = recolor(image, colors), to = oklab(...channels(floor));
  const solid = (x, y) => x >= 0 && y >= 0 && x < width && y < height && data[(y * width + x) * 4 + 3] > 0;
  let all = 0, body = 0, rim = 0, edge = 0;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    if (!solid(x, y)) continue;
    const at = (y * width + x) * 4, near = Math.hypot(...oklab(data[at], data[at + 1], data[at + 2]).map((v, i) => v - to[i])) < NEAR;
    const out = !solid(x - 1, y) || !solid(x + 1, y) || !solid(x, y - 1) || !solid(x, y + 1);
    all++; body += near; if (out) { rim++; edge += near; }
  }
  return { body: body / all, edge: edge / rim };
}
export function judge(colors, floor) {
  const list = guests.map(([name, image]) => ({ name, ...sinks(image, colors, floor) }));
  const worst = key => list.reduce((a, b) => (b[key] > a[key] ? b : a));
  return { body: worst('body'), edge: worst('edge') };
}

if (process.argv[1]?.endsWith('floor-check.mjs')) {
  const say = ({ body, edge }) => `body ${(body.body * 100).toFixed(0).padStart(3)} % ${body.name.padEnd(9)} edge ${(edge.edge * 100).toFixed(0).padStart(3)} % ${edge.name}`;
  const list = [...Object.entries(FLOORS).map(([id, floor]) => [id, paletteOf(id).colors, floor]), ...postcards.map(({ id, colors, floor }) => [id, colors, floor])];
  for (const [id, colors, floor] of list) {
    for (const when of ['day', 'night']) console.log(`${id.padEnd(11)} ${when.padEnd(5)} ${floor[when]} ${say(judge(colors, floor[when]))}`);
    if (process.argv[2] === 'all') for (const color of colors) { const r = judge(colors, color); if (r.body.body < .4 && r.edge.edge < .35) console.log(`   ${color} L ${oklab(...channels(color))[0].toFixed(2)} ${say(r)}`); }
  }
}
