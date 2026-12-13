// Brand exports from the two SVG masters in public/brand/. No image-processing dependency.
// mark-light.svg holds the symbol geometry; wordmark-light.svg holds the outlined name.
// node build/brand-assets.mjs [--check]
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const root = new URL('../', import.meta.url);
// Git may check out SVG text with CRLF on Windows. Line endings are not artwork.
const svgText = text => text.replaceAll('\r\n', '\n');
const source = svgText(readFileSync(new URL('public/brand/mark-light.svg', root), 'utf8'));
const wordmark = svgText(readFileSync(new URL('public/brand/wordmark-light.svg', root), 'utf8'));
const check = process.argv.includes('--check');
const rects = [...source.matchAll(/<rect\b([^>]+)\/>/g)].map(([, text]) => {
  const attrs = Object.fromEntries([...text.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, key, value]) => [key, value]));
  return { x: Number(attrs.x ?? 0), y: Number(attrs.y ?? 0), width: Number(attrs.width),
    height: Number(attrs.height), fill: attrs.fill, background: attrs.id === 'backplate' };
});
const background = '#FFFDF9', frameDark = '#FFFDF9';
const mark = rects;
assert.equal(mark.length, 8);
assert.equal(Math.min(...mark.map(r => r.x)), 0);
assert.equal(Math.min(...mark.map(r => r.y)), 0);
assert.equal(Math.max(...mark.map(r => r.x + r.width)), 30);
assert.equal(Math.max(...mark.map(r => r.y + r.height)), 30);
const rgb = hex => Buffer.from(hex.slice(1), 'hex');

// Each edge snaps once to the output grid. No interpolated or blended colors.
function raster(size, { installed = false, maskable = false, dark = false, monochrome = false } = {}) {
  const grid = maskable ? 56 : installed ? 38 : 30, inset = maskable ? 13 : installed ? 4 : 0;
  const pixels = Buffer.alloc(size * size * 4);
  const backplate = rgb(background);
  if (installed || maskable) for (let i = 0; i < pixels.length; i += 4) { backplate.copy(pixels, i); pixels[i + 3] = 255; }
  for (const rect of mark) {
    const left = Math.round((rect.x + inset) * size / grid);
    const top = Math.round((rect.y + inset) * size / grid);
    const right = Math.round((rect.x + rect.width + inset) * size / grid);
    const bottom = Math.round((rect.y + rect.height + inset) * size / grid);
    const color = rgb(monochrome ? '#202020' : dark && rect.fill === '#202020' ? frameDark : rect.fill);
    assert(right > left && bottom > top, 'Every logo piece must survive export');
    for (let y = top; y < bottom; y++) for (let x = left; x < right; x++) {
      if (maskable) {
        // Check the furthest corner of each foreground pixel, not just its center.
        const dx = Math.max(Math.abs(x - size / 2), Math.abs(x + 1 - size / 2));
        const dy = Math.max(Math.abs(y - size / 2), Math.abs(y + 1 - size / 2));
        assert(Math.hypot(dx, dy) <= size * 0.4, 'Mark exceeds maskable safe circle');
      }
      const at = (y * size + x) * 4;
      color.copy(pixels, at); pixels[at + 3] = 255;
    }
  }
  return pixels;
}

const crcTable = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n;
});
function chunk(type, data) {
  const bytes = Buffer.alloc(data.length + 12);
  bytes.writeUInt32BE(data.length); bytes.write(type, 4, 4, 'ascii'); data.copy(bytes, 8);
  let crc = 0xffffffff;
  for (const byte of bytes.subarray(4, -4)) crc = crcTable[(crc ^ byte) & 255] ^ (crc >>> 8);
  bytes.writeUInt32BE((crc ^ 0xffffffff) >>> 0, bytes.length - 4);
  return bytes;
}
function png(size, options) {
  const pixels = raster(size, options), header = Buffer.alloc(13);
  header.writeUInt32BE(size); header.writeUInt32BE(size, 4); header[8] = 8; header[9] = 6;
  const rows = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) pixels.copy(rows, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  return Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', header),
    chunk('sRGB', Buffer.from([0])), chunk('IDAT', deflateSync(rows, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
function ico(sizes, options) {
  const entries = sizes.map(size => {
    const rgba = raster(size, options), maskStride = Math.ceil(size / 32) * 4, maskBytes = maskStride * size;
    const dib = Buffer.alloc(40 + rgba.length + maskBytes);
    dib.writeUInt32LE(40); dib.writeInt32LE(size, 4); dib.writeInt32LE(size * 2, 8);
    dib.writeUInt16LE(1, 12); dib.writeUInt16LE(32, 14); dib.writeUInt32LE(rgba.length + maskBytes, 20);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const from = (y * size + x) * 4, to = 40 + ((size - 1 - y) * size + x) * 4;
      dib[to] = rgba[from + 2]; dib[to + 1] = rgba[from + 1]; dib[to + 2] = rgba[from]; dib[to + 3] = rgba[from + 3];
      if (!rgba[from + 3]) dib[40 + rgba.length + (size - 1 - y) * maskStride + (x >> 3)] |= 1 << (7 - (x & 7));
    }
    return { size, dib };
  });
  const header = Buffer.alloc(6 + entries.length * 16);
  header.writeUInt16LE(1, 2); header.writeUInt16LE(entries.length, 4);
  let offset = header.length;
  entries.forEach(({ size, dib }, i) => {
    const at = 6 + i * 16;
    header[at] = size; header[at + 1] = size;
    header.writeUInt16LE(1, at + 4); header.writeUInt16LE(32, at + 6);
    header.writeUInt32LE(dib.length, at + 8); header.writeUInt32LE(offset, at + 12); offset += dib.length;
  });
  return Buffer.concat([header, ...entries.map(e => e.dib)]);
}

const darkSource = source.replaceAll('fill="#202020"', `fill="${frameDark}"`);
const adaptiveSource = source.replace('<title>Colorfetti</title>', '<title>Colorfetti</title>\n  <style>.frame{fill:#202020}@media(prefers-color-scheme:dark){.frame{fill:#FFFDF9}}</style>')
  .replaceAll('fill="#202020"', 'class="frame" fill="#202020"');
const monochromeSource = source.replace(/fill="#[\da-f]{6}"/gi, 'fill="#202020"');
// Lockups. The name sits beside or below the symbol, both in the C's ink.
const [wordX, wordY, wordWidth, wordHeight] = wordmark.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
const capHeight = Number(wordmark.match(/data-cap-height="([^"]+)"/)[1]);
const wordPath = wordmark.match(/<path fill="#202020" d="([^"]+)"\/>/)[1];
const markRects = source.match(/<rect\b[^>]+\/>/g);
const unit = n => +n.toFixed(2);
function lockup(layout, ink) {
  // Horizontal: 32-unit lettering whose cap height centers on the 30-unit symbol, 7 units away.
  // Stacked: 22-unit lettering whose capitals start 8 units below the symbol.
  const size = layout === 'horizontal' ? 32 : 22, k = size / 100, width = wordWidth * k;
  const baseline = layout === 'horizontal' ? 15 + capHeight * k / 2 : 38 + capHeight * k;
  const wordLeft = layout === 'horizontal' ? 37 : 0, markLeft = layout === 'horizontal' ? 0 : unit((width - 30) / 2);
  const viewWidth = unit(layout === 'horizontal' ? 37 + width : width);
  const viewHeight = unit(layout === 'horizontal' ? 30 : baseline + (wordY + wordHeight) * k);
  const mark = markRects.map(rect => '    ' + rect.replace('fill="#202020"', `fill="${ink}"`)).join('\n');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${viewWidth} ${viewHeight}">
  <title>Colorfetti</title>
  <g transform="translate(${markLeft} 0)" shape-rendering="crispEdges">
${mark}
  </g>
  <path transform="translate(${unit(wordLeft - wordX * k)} ${unit(baseline)}) scale(${k})" fill="${ink}" d="${wordPath}"/>
</svg>
`;
}
// The icon carries its own off-white tile, with the installed-icon padding (4 of 38 units).
const iconSource = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 38 38" shape-rendering="crispEdges">
  <title>Colorfetti</title>
  <rect width="38" height="38" fill="${background}"/>
  <g transform="translate(4 4)">
${markRects.map(rect => '    ' + rect).join('\n')}
  </g>
</svg>
`;
const outputs = new Map([
  ['src/assets/logo.svg', Buffer.from(source)],
  ['src/assets/logo-dark.svg', Buffer.from(darkSource)],
  ['public/brand/mark.svg', Buffer.from(darkSource)],
  ['public/brand/horizontal.svg', Buffer.from(lockup('horizontal', frameDark))],
  ['public/brand/horizontal-light.svg', Buffer.from(lockup('horizontal', '#202020'))],
  ['public/brand/stacked.svg', Buffer.from(lockup('stacked', frameDark))],
  ['public/brand/stacked-light.svg', Buffer.from(lockup('stacked', '#202020'))],
  ['public/brand/icon.svg', Buffer.from(iconSource)],
  ['public/brand/icon.png', png(1024, { installed: true })],
  ['public/favicon.svg', Buffer.from(adaptiveSource)],
  ['public/favicon-light.svg', Buffer.from(source)],
  ['public/favicon-dark.svg', Buffer.from(darkSource)],
  ['public/favicon.ico', ico([16, 32, 48])],
  ['public/favicon-dark.ico', ico([16, 32, 48], { dark: true })],
  ['public/safari-pinned-tab.svg', Buffer.from(monochromeSource)],
  ['public/monochrome-192x192.png', png(192, { monochrome: true })],
  ['src/assets/logo.png', png(60)],
  ['src/assets/logo-dark.png', png(60, { dark: true })],
]);
for (const size of [16, 32, 48]) {
  outputs.set(`public/favicon-${size}x${size}.png`, png(size));
  outputs.set(`public/favicon-dark-${size}x${size}.png`, png(size, { dark: true }));
}
for (const size of [192, 512]) {
  outputs.set(`public/pwa-${size}x${size}.png`, png(size, { installed: true }));
  outputs.set(`public/maskable-icon-${size}x${size}.png`, png(size, { maskable: true }));
}
for (const size of [152, 167, 180]) outputs.set(`public/apple-touch-icon-${size}x${size}.png`, png(size, { installed: true }));
for (const [path, bytes] of outputs) {
  const url = new URL(path, root);
  if (check) {
    const actual = readFileSync(url);
    assert.deepEqual(path.endsWith('.svg') ? Buffer.from(svgText(actual.toString('utf8'))) : actual,
      bytes, `${path} is out of date: run npm run icons`);
  }
  else writeFileSync(url, bytes);
}
console.log(`${check ? 'Verified' : 'Generated'} ${outputs.size} exports; every piece survives and maskable foreground fits the safe circle.`);
