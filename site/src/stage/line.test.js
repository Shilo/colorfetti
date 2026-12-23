import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { FULL_PRESETS } from '../../../src/lib/palette-library.js';
import { factsFile, generate, gifFile, outputFile } from '../../art/app-output.mjs';
import postcards from '../art/postcards/palettes.js';
import { finaleLayout, framesLayout, heroLayout, roomsLayout, rowLayout } from '../scenes/layouts.js';
import { postcardLayout } from '../scenes/postcard-floor.js';
import { FLOORS, THROWS, paletteOf } from './colors.js';
import { HALF_BEAT, Line } from './line.js';

const pen = new Proxy({}, { get: () => () => {}, set: () => true });
vi.stubGlobal('document', { createElement: () => ({ getContext: () => pen }) });
vi.stubGlobal('ImageData', class {});

const guest = () => ({ guest: { foot: [0, 0], hold: null, frames: Array(8).fill({ data: new Uint8ClampedArray(4), width: 1, height: 1 }) } });
const floor = (layout, width = 360, height = 90, small = false) => {
  const line = new Line({ getContext: () => pen }, { cast: [guest(), guest(), guest()], layout });
  line.palettes = ['pico8', 'pico8'];
  line.resize(width, height, false, small);
  return line;
};

describe('the dancing line', () => {
  it.each([['desktop', heroLayout, 360, 96], ['phone', heroLayout, 130, 132, true], ['postcards', postcardLayout, 360, 96], ['postcards on a phone', postcardLayout, 130, 136, true]])('changes a whole guest at the moment it lands (%s)', (_, layout, width, height, small) => {
    const line = floor(layout, width, height, small), on = i => line.dancers(false).find(dancer => dancer.i === i).on ?? null;
    const step = line.places.findIndex((place, i) => i && place.on === 0 && line.places[i - 1].on == null) - 1;
    for (const time of [0, 2.5, 4.5, 4.99]) { line.time = time; expect(on(step)).toBeNull(); }
    for (const time of [5, 6, 7.9]) { line.time = time; expect(on(step)).toBe(0); }
    line.time = 8; // the next bar: the same guest, one place further
    expect(on(step + 1)).toBe(0);
  });

  it.each([['desktop', heroLayout, 300], ['desktop', heroLayout, 360], ['desktop', heroLayout, 512], ['row', rowLayout, 360], ['row on a phone', rowLayout, 130], ['postcards', postcardLayout, 360], ['postcards on a phone', postcardLayout, 107], ['finale', finaleLayout([]), 360]])('keeps the guests apart through the whole bar (%s)', (_, layout, width) => {
    const line = floor(layout, width);
    for (let time = 0; time < 8; time += .05) {
      line.time = time;
      const x = line.dancers(false).sort((a, b) => a.i - b.i).map(dancer => dancer.x);
      for (let i = 1; i < x.length - (line.places.at(-2).dive ? 1 : 0); i++) expect(x[i] - x[i - 1]).toBeGreaterThan(53);
    }
  });

  it('lands on a thrown piece again and again, also while the last one is still landing', () => {
    const line = floor(heroLayout);
    for (let n = 0; n < 10; n++) {
      const id = THROWS[(n + 1) % THROWS.length];
      line.jump(460);
      for (let ms = 0; ms < 430; ms += 16) line.tick(16);
      line.impact(0, id);
      expect(line.colorsOf(0)).toBe(paletteOf(id).colors);
      for (let ms = 0; ms < n * 60; ms += 16) line.tick(16); // the next throw comes sooner or later
    }
    for (let ms = 0; ms < 2000; ms += 16) line.tick(16);
    expect(line.leap).toBeNull();
    expect(line.bits.length).toBeLessThan(30); // only what the last steps kicked up
    expect(line.dancers(false).every(dancer => dancer.lift < 20)).toBe(true);
  });

  it('stops with everybody on the floor and nothing in the air', () => {
    const line = floor(heroLayout);
    line.tick(50); line.impact(0, 'mono'); line.jump(460); line.tick(50);
    line.calm(3);
    expect([line.leap, line.shake, line.bits]).toEqual([null, 0, []]);
    expect(line.dancers(false).every(dancer => dancer.lift === 0)).toBe(true);
  });

  it('keeps time in half beats and stands in the last pose without motion', () => {
    const line = floor(heroLayout);
    line.tick(HALF_BEAT * 3);
    expect(line.time).toBeCloseTo(3);
    expect(line.dancers(true).every(dancer => dancer.pose === 7 && dancer.lift === 0)).toBe(true);
  });

  it.each([[107, true], [120, true], [130, true], [160, true], [195, true], [299, true], [449, true], [295, false], [300, false], [360, false], [425, false], [512, false]])('puts every piece and frame inside a floor of %i art pixels (phone: %s)', (width, small) => {
    const layouts = small
      ? [heroLayout(width, 126, true), framesLayout(guest())(width, 212, true), roomsLayout(Array(5).fill(guest()))(width, 170, true), postcardLayout(width, 136), finaleLayout([])(width, 100, true)]
      : [heroLayout(width, 96), framesLayout(guest())(width, 106), roomsLayout(Array(5).fill(guest()))(width, 82), postcardLayout(width, 96), finaleLayout([])(width, 105)];
    for (const { pieces, solos = [] } of layouts) {
      for (const { x, y, w, h } of pieces) { expect(w).toBeGreaterThan(20); expect(h).toBeGreaterThan(20); expect(x).toBeGreaterThanOrEqual(0); expect(y).toBeGreaterThanOrEqual(0); expect(x).toBeLessThan(width); }
      for (const { x, y, on } of solos) if (on != null) { expect(x).toBeGreaterThan(pieces[on].x); expect(x).toBeLessThan(width); expect(y).toBeLessThanOrEqual(pieces[on].y + pieces[on].h); }
    }
  });
});

describe('the colors of the page', () => {
  it('shows every preset of the app, each on a floor in its own colors', () => {
    expect([...THROWS].sort()).toEqual(FULL_PRESETS.map(preset => preset.id.slice('preset-'.length)).sort());
    for (const id of THROWS) for (const color of Object.values(FLOORS[id])) expect(paletteOf(id).colors.map(c => c.toLowerCase())).toContain(color.toLowerCase());
    for (const { colors, floor: own } of postcards) for (const color of Object.values(own)) expect(colors).toContain(color);
  });

  it('ships the 1-bit guests, the GIF and the counts that the app\'s code makes today', async () => {
    const made = await generate(), text = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
    expect(text(outputFile)).toBe(made.rooms);
    expect(text(factsFile)).toBe(made.facts);
    expect(Buffer.compare(readFileSync(gifFile), Buffer.from(made.bytes))).toBe(0);
  });
});
