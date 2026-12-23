import { deflateSync } from 'node:zlib';

export const ink = '#2b1f33';
export const gleam = '#fff4d2';

export const ellipse = (x, y, rx, ry) => (px, py) =>
  ((px - x) / rx) ** 2 + ((py - y) / ry) ** 2 <= 1;

export const polygon = points => (x, y) => {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [ax, ay] = points[i], [bx, by] = points[j];
    if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
  }
  return inside;
};

export const rounded = (x, y, w, h, r) => (px, py) => {
  const cx = Math.max(x + r, Math.min(px, x + w - r));
  const cy = Math.max(y + r, Math.min(py, y + h - r));
  return (px - cx) ** 2 + (py - cy) ** 2 <= r * r;
};

export function tube(points, radius) {
  const lengths = points.slice(1).map(([x, y], i) => {
    const [ax, ay] = points[i];
    return (x - ax) ** 2 + (y - ay) ** 2;
  });
  return (x, y) => lengths.some((length, i) => {
    const [ax, ay] = points[i], [bx, by] = points[i + 1];
    const t = length ? Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / length)) : 0;
    return (x - ax - (bx - ax) * t) ** 2 + (y - ay - (by - ay) * t) ** 2 <= radius ** 2;
  });
}

export function curve([ax, ay], [bx, by], [cx, cy], radius) {
  return tube(Array.from({ length: 13 }, (_, i) => {
    const t = i / 12, u = 1 - t;
    return [u * u * ax + 2 * u * t * bx + t * t * cx, u * u * ay + 2 * u * t * by + t * t * cy];
  }), radius);
}

export const union = (...shapes) => (x, y) => shapes.some(shape => shape(x, y));
export const cut = (shape, hole) => (x, y) => shape(x, y) && !hole(x, y);

export function lamp(x, y, rx, ry, ramp) {
  const [shadow, mid, light, highlight] = ramp;
  return (px, py) => {
    const u = (px - x) / rx, v = (py - y) / ry;
    if ((u + .33) ** 2 + (v + .52) ** 2 < .12 && highlight) return highlight;
    const level = u * .55 + v * .77;
    return level < -.25 ? light : level > .45 ? shadow : mid;
  };
}

export function drawGuest(w, h, foot, poses, draw, hold = null) {
  const colors = [];
  const indices = new Map();
  const index = color => {
    if (!indices.has(color)) indices.set(color, colors.push(color));
    return indices.get(color);
  };
  const frames = poses.map((pose, frame) => {
    const bytes = Buffer.alloc(w * h);
    const paint = (shape, fill, edge = ink) => {
      const color = typeof fill === 'function' ? fill : () => fill;
      const contains = new Uint8Array(w * h);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) contains[y * w + x] = Number(shape(x, y));
      }
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const n = y * w + x;
          if (contains[n]) bytes[n] = index(color(x, y));
          else if (edge && (contains[n - 1] || contains[n + 1] || contains[n - w] || contains[n + w])) {
            bytes[n] = index(typeof edge === 'function' ? edge(x, y) : edge);
          }
        }
      }
    };
    draw(paint, pose, frame);
    return bytes.toString('base64');
  });
  return { w, h, foot, hold, colors, frames };
}

export function eye(paint, x, y, { small = false } = {}) {
  paint(ellipse(x, y, small ? 1.65 : 2.35, small ? 2 : 2.55), gleam, null);
  paint(ellipse(x + .6, y + .2, small ? .85 : 1.2, small ? 1.15 : 1.6), ink, null);
  if (!small) paint(ellipse(x + .5, y - .8, .65, .55), '#ffffff', null);
}

export const rgb = hex => [1, 3, 5].map(start => parseInt(hex.slice(start, start + 2), 16));

export function png(width, height, pixels) {
  const rows = Buffer.alloc(height * (width * 4 + 1));
  const rgba = Buffer.from(pixels);
  for (let y = 0; y < height; y++) {
    rgba.copy(rows, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4);
  }
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    let crc = 0xffffffff;
    for (const byte of body) {
      crc ^= byte;
      for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
    const size = Buffer.alloc(4), checksum = Buffer.alloc(4);
    size.writeUInt32BE(data.length);
    checksum.writeUInt32BE((crc ^ 0xffffffff) >>> 0);
    return Buffer.concat([size, body, checksum]);
  };
  const info = Buffer.alloc(13);
  info.writeUInt32BE(width);
  info.writeUInt32BE(height, 4);
  info[8] = 8;
  info[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', info), chunk('IDAT', deflateSync(rows)), chunk('IEND', Buffer.alloc(0)),
  ]);
}
