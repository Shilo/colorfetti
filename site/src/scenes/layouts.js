// Where the line walks, in art pixels. `small` is the page's phone layout (under 900 px). A place with `on` lies on that piece of confetti; `via` are
// the two steps before the jump onto it.

// From guest to guest there are at least ROOM pixels, so that a kick never touches the next one.
const ROOM = 57;

// Wide: from left to right, and the piece fills the right half. Small: along the top, then a jump
// down onto a piece as wide as the screen, and back along it.
export function heroLayout(w, h, small) {
  if (!small) {
    const middle = Math.round(w / 2), half = Math.max(2, Math.floor(middle / ROOM)), step = middle / half, y = h - 22, places = [];
    for (let i = -half - 1; i <= half; i++) places.push({ x: Math.round(middle + step * (i + .5)), y, ...(i >= 0 && { on: 0 }) });
    places[half + 1].via = [{ x: Math.round(middle - step * .4), y }, { x: Math.round(middle - step * .28), y }];
    return { places, pieces: [{ x: middle, y: h - 56, w: w - middle + 4, h: 54 }] };
  }
  const step = Math.max(46, Math.min(80, Math.round(w * .4))), top = h - 72, low = top + 58; // the feet in the middle of a tile
  const first = Math.round(w * .17), turn = Math.max(first + step + 20, w - 26), places = [];
  for (let i = -1; first + step * i < turn - 20; i++) places.push({ x: first + step * i, y: top });
  const last = places.at(-1).x;
  places.push({ x: turn, y: low, on: 0, face: -1, via: [{ x: last + Math.round((turn - last) * .25), y: top }, { x: last + Math.round((turn - last) * .5), y: top }] });
  for (let x = turn - step; x > -step * 1.5; x -= step) places.push({ x, y: low, on: 0, face: -1 });
  return { places, pieces: [{ x: 0, y: top + 12, w: w + 2, h: h - top - 14 }] };
}

// The row that leads from one scene to the next.
export function rowLayout(w, h) {
  const count = Math.max(2, Math.floor(w / ROOM)), step = w / count, places = [];
  for (let i = -1; i <= count + 1; i++) places.push({ x: Math.round(step * (i + .5)), y: h - 3 });
  return { places, pieces: [] };
}

// The same way in the other direction.
export const mirror = layout => (w, h, small) => {
  const { places = [], pieces = [], ...rest } = layout(w, h, small), over = ({ x, y }) => ({ x: w - x, y });
  return {
    ...rest,
    places: places.map(place => ({ ...place, x: w - place.x, face: -(place.face ?? 1), ...(place.via && { via: place.via.map(over) }) })),
    pieces: pieces.map(piece => ({ ...piece, x: w - piece.x - piece.w })),
  };
};

// One dancer on a tall piece, and beside it (small: below it) all frames of the dance on a wide one.
export const framesLayout = member => (w, h, small) => {
  const wide = !small, cell = wide ? Math.min(56, Math.floor((w - 116) / 4)) : Math.floor(w / 4), tall = 48;
  const sheet = wide ? { x: 0, y: 2, w: w - 116, h: tall * 2 + 8 } : { x: 0, y: h - tall * 2 - 10, w: w + 2, h: tall * 2 + 8 };
  const bar = wide ? { x: sheet.w + 8, y: 2, w: w - sheet.w - 8, h: h - 4 } : { x: Math.round(w / 2) - 54, y: 0, w: 108, h: sheet.y - 4 };
  const left = sheet.x + Math.round((sheet.w - cell * 4) / 2);
  const solos = Array.from({ length: 8 }, (_, pose) => ({ member, pose, on: 1, x: Math.min(left + cell * (pose % 4) + Math.round(cell / 2) - 2, sheet.x + sheet.w - 36), y: sheet.y + tall * (1 + Math.floor(pose / 4)) }));
  solos.push({ member, zoom: 2, on: 0, x: bar.x + Math.round(bar.w / 2) - 10, y: bar.y + bar.h - 9 });
  return { pieces: [bar, sheet], solos };
};

// Rooms with two colors, cut from one strip: each has its own height and width.
export const roomsLayout = members => (w, h, small) => {
  const wide = !small, solos = [], pieces = [];
  const add = (i, x, y, width, height) => {
    pieces.push({ x, y, w: width, h: height });
    solos.push({ member: members[i], own: true, x: x + Math.round(width / 2) - 1, y: y + height - (wide ? 8 : 5) });
  };
  if (wide) {
    const parts = [.18, .235, .17, .235, .18], drop = [0, 14, 0, 22, 8];
    let x = 0;
    parts.forEach((part, i) => {
      const next = i === 4 ? w + 2 : Math.round(x + w * part);
      add(i, x, drop[i], next - x - (i === 4 ? 0 : 2), h - drop[i] - [10, 0, 18, 0, 6][i]);
      x = next;
    });
  } else {
    const half = Math.round(w / 2), one = Math.round(h * .37), two = one + Math.round(h * .33);
    add(0, 0, 0, half - 1, one - 2); add(1, half + 1, 0, w - half + 1, one - 2);
    add(2, 0, one, w - half - 9, two - one - 2); add(3, w - half - 7, one, half + 9, two - one - 2);
    add(4, 0, two, w + 2, h - two);
  }
  return { pieces, solos };
};

// A run along the edge of the button, then a dive into it.
export const finaleLayout = colors => (w, h, small) => {
  const hole = Math.round(w * (small ? .7 : .68)), step = small ? 52 : Math.max(ROOM, Math.round(w / 6.4)), y = h - 1, places = [];
  for (let x = hole - step; x > -step * 1.5; x -= step) places.unshift({ x, y });
  places.push({ x: hole, y: h + 70, dive: colors, splash: h - 2, via: [{ x: hole - step * .72, y }, { x: hole - step * .5, y }] });
  return { places: [...places, { x: hole + 1, y: h + 90 }], pieces: [] };
};
