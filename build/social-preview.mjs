// Social preview for link cards and GitHub: public/og.png, 1280 × 640, opaque.
// Needs ImageMagick 7 with librsvg on the path. node build/social-preview.mjs
// The logo comes from public/brand/horizontal.svg and the two lines of copy from the
// outlined SVGs in build/brand/, so no font has to be installed.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8').replaceAll('\r\n', '\n');
const width = 1280, height = 640, night = '#17181D';
const confetti = { orange: '#F47A34', violet: '#7952C7', pink: '#E63E82', yellow: '#F4C340', teal: '#0EAAA5' };

// Place an SVG's drawing at a given width, centered horizontally, with its top at y.
function place(svg, targetWidth, top) {
  const [x, y, w, h] = svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
  const k = targetWidth / w, body = svg.replace(/^[\s\S]*?<\/title>/, '').replace(/<\/svg>\s*$/, '');
  return { markup: `<g transform="translate(${(width - targetWidth) / 2 - x * k} ${top - y * k}) scale(${k})">${body}</g>`, height: h * k };
}

// Confetti in the logo's own shapes (6 × 6 squares, 14 × 6 and 6 × 14 bars) on an
// 8 px grid. They sit in the outer band, so a crop to the central 90% loses only confetti.
const g = 8;
const pieces = [
  [2, 3, 6, 6, 'orange'], [11, 7, 14, 6, 'pink'], [-3, 18, 6, 14, 'teal'], [6, 30, 6, 6, 'yellow'],
  [1, 52, 14, 6, 'violet'], [17, 62, 6, 6, 'teal'], [28, -2, 6, 6, 'yellow'], [40, 72, 14, 6, 'orange'],
  [61, 2, 14, 6, 'teal'], [80, 70, 6, 6, 'pink'], [100, -3, 6, 14, 'violet'], [118, 6, 6, 6, 'pink'],
  [131, 10, 14, 6, 'yellow'], [150, 26, 6, 14, 'orange'], [140, 46, 6, 6, 'teal'], [126, 62, 14, 6, 'violet'],
  [107, 70, 6, 6, 'yellow'], [148, 70, 6, 6, 'pink'],
].map(([x, y, w, h, color]) => `<rect x="${x * g}" y="${y * g}" width="${w * g}" height="${h * g}" fill="${confetti[color]}"/>`);

const logo = place(read('public/brand/horizontal.svg'), 720, 176);
const tagline = place(read('build/brand/og-tagline.svg'), 640, 176 + logo.height + 64);
const purpose = place(read('build/brand/og-purpose.svg'), 420, 176 + logo.height + 64 + tagline.height + 26);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
<rect width="${width}" height="${height}" fill="${night}"/>
<g shape-rendering="crispEdges">${pieces.join('')}</g>
${logo.markup}
${tagline.markup}
${purpose.markup}
</svg>`;

const temporary = mkdtempSync(join(tmpdir(), 'colorfetti-og-'));
try {
  const source = join(temporary, 'og.svg'), output = new URL('public/og.png', root);
  writeFileSync(source, svg);
  // Opaque 8-bit RGB, no metadata or timestamps, maximum zlib effort.
  execFileSync('magick', ['-background', night, `RSVG:${source}`, '-resize', `${width}x${height}!`, '-alpha', 'off',
    '-strip', '-define', 'png:color-type=2', '-define', 'png:bit-depth=8', '-define', 'png:compression-level=9',
    '-define', 'png:exclude-chunks=date,time', `PNG24:${output.pathname.replace(/^\/([A-Za-z]:)/, '$1')}`]);
  const bytes = statSync(output).size;
  if (bytes >= 1024 * 1024) throw new Error(`og.png is ${bytes} bytes; it must stay under 1 MB`);
  console.log(`Wrote public/og.png, ${width} × ${height}, ${(bytes / 1024).toFixed(1)} KB.`);
} finally {
  rmSync(temporary, { recursive: true, force: true });
}
