// The conga line. Guests stand on places. In every bar each of them dances to the next place:
// one, two, three, KICK. A place can lie on a piece of confetti, and a guest wears that piece's
// palette from the moment it lands there.
import { FLOORS, halo, paletteOf, sprite } from './colors.js';

export const HALF_BEAT = 265; // ms: a relaxed 113 beats per minute
const KICK = 7;
export const TILE = 12;
// The way to the next place: a small step, a small step, and a LEAP. All guests share it, so the
// distance between two of them never changes, and only the leap crosses an edge.
const STEPS = [.17, .36];
const mod = (a, b) => ((a % b) + b) % b;
const smooth = u => u * u * (3 - 2 * u);

export class Line {
  visible = false;
  beat = 0; // the page's clock, in half beats
  offset = 0; // how far this line is behind it: always whole hops, so everybody lands together
  bits = [];
  leap = null; // the jump that a thrown piece causes: { left, height, speed, after }
  shake = 0;

  // layout(width, height, small) returns, in art pixels: `pieces`, the `places` of the line, and `solos`,
  // who dance on one spot ({ member, x, y, on }) or stand still as one drawing ({ ..., pose }).
  constructor(canvas, { cast, layout, start = 0 }) {
    this.canvas = canvas; this.pen = canvas.getContext('2d');
    this.cast = cast; this.layout = layout; this.palettes = []; this.bar0 = start;
  }

  resize(width, height, dark, small) {
    if (this.canvas.width !== width) this.canvas.width = width;
    if (this.canvas.height !== height) this.canvas.height = height;
    this.dark = dark;
    Object.assign(this, { places: [], solos: [] }, this.layout(width, height, small));
    this.draw();
  }

  get time() { return this.beat - this.offset; }
  set time(time) { this.offset = this.beat - time; }
  // Back on the screen: in step with the others.
  join(beat) { this.beat = beat; this.offset = Math.round(this.offset / 8) * 8; }

  colorsOf(piece) { return piece == null ? null : paletteOf(this.palettes[piece]).colors; }

  tick(step, beat = this.beat + step / HALF_BEAT) {
    for (const bit of this.bits) { bit.left -= step; bit.vy += step * .00035; bit.x += bit.vx * step; bit.y += bit.vy * step; }
    this.bits = this.bits.filter(bit => bit.left > 0);
    this.shake = Math.max(0, this.shake - step);
    const before = this.time;
    this.beat = beat;
    if (this.leap) { this.time = before; this.fall(step); } else {
      if (Math.floor(before) !== Math.floor(this.time) && Math.floor(this.time) % 8 === 5) this.landed();
    }
    this.draw();
  }

  // Nothing in the air: everybody is on the floor, on the beat at which the page rests.
  calm(beat) {
    this.leap = null; this.shake = 0; this.bits = []; 
    this.beat = beat; this.offset = Math.round(this.offset / 2) * 2;
  }

  // A piece is on its way and lands in `ms`: everybody jumps, and comes down on it.
  jump(ms) {
    const from = this.leap?.height ?? 0, gravity = 2 * 26 / (ms / 2) ** 2;
    this.leap = { height: from, speed: gravity * ms / 2 - from / ms, gravity, left: ms, after: 0 };
  }
  fall(step) {
    const leap = this.leap;
    if (leap.left > 0) {
      leap.height = Math.max(0, leap.height + leap.speed * step - leap.gravity * step * step / 2);
      leap.speed -= leap.gravity * step; leap.left -= step;
      if (leap.left <= 0) leap.height = 0;
    } else if ((leap.after += step) > 520 && mod(this.offset, 2) < step / HALF_BEAT + .001) {
      this.leap = null; this.offset = Math.floor(this.offset / 2) * 2; // on with the dance, on the beat
    }
  }

  // The thrown piece has landed: new colors, all at once.
  impact(piece, id) {
    this.palettes[piece] = id;
    const { x, y, w, h } = this.pieces[piece], colors = paletteOf(id).colors;
    this.shake = 140;
    this.bits.splice(0, this.bits.length - 110); // ten quick throws are not ten times the work
    for (let i = 0; i < 44; i++) {
      const top = i % 3 > 0, side = Math.random();
      this.bit(x + side * w, top ? y + 2 : y + h - 4, colors, (side - .5) * .1, top ? -.09 - Math.random() * .09 : -.05 - Math.random() * .05);
    }
  }
  bit(x, y, colors, vx, vy) {
    if (x < -4 || x > this.canvas.width + 4) return;
    this.bits.push({ x, y, vx: vx + (Math.random() - .5) * .04, vy, w: 1 + Math.floor(Math.random() * 3), h: 1 + Math.floor(Math.random() * 2), left: 420 + Math.random() * 380, color: colors[Math.floor(Math.random() * colors.length)] });
  }
  // Somebody just stepped onto a piece.
  landed() {
    this.places.forEach((place, i) => {
      if (place.dive) { // straight into the confetti
        for (let n = 0; n < 34; n++) this.bit(place.x + (n - 17) * .7, place.splash, place.dive, (n - 17) * .0042, -.11 - Math.random() * .12);
      } else if (i && place.on != null && this.places[i - 1].on !== place.on) {
        for (let n = 0; n < 9; n++) this.bit(place.x + (n - 4) * 2, place.y, this.colorsOf(place.on), (n - 4) * .009, -.05 - Math.random() * .05);
      }
    });
  }

  // Where everybody is, for this moment.
  dancers(quiet) {
    const bar = Math.floor(this.time / 8), phase = quiet ? 0 : this.time - bar * 8, list = [];
    for (const solo of this.solos) {
      const still = solo.pose ?? (quiet ? KICK : null), u = phase % 2;
      const hop = still == null && phase < 6 && u < 1 ? (phase < 4 ? 4 : 7) * 4 * u * (1 - u) : 0;
      list.push({ face: 1, i: 0, ...solo, fixed: solo.pose != null, lift: hop, pose: still ?? Math.floor(phase), lit: solo.pose == null || solo.pose === (quiet ? KICK : Math.floor(phase)) });
    }
    for (let i = 0; i + 1 < this.places.length; i++) {
      const here = this.places[i], next = this.places[i + 1];
      const member = this.cast[mod(this.bar0 + bar - i, this.cast.length)];
      const steps = [here, ...STEPS.map(u => ({ x: here.x + (next.x - here.x) * u, y: here.y })), next];
      let x = here.x, y = here.y, lift = 0, pose = Math.floor(phase), on = here.on, face = here.face ?? 1;
      if (!quiet) {
        const hop = Math.min(3, Math.floor(phase / 2)), inHop = phase - hop * 2;
        if (hop < 3) {
          const u = Math.min(1, inHop), a = steps[hop], b = steps[hop + 1], high = hop < 2 ? 4 : next.dive ? 40 : next.on === here.on ? 8 : 15;
          x = a.x + (b.x - a.x) * smooth(u);
          y = a.y + (b.y - a.y) * u ** 3; // down is a fall, not a slide
          lift = high * 4 * u * (1 - u);
          if (hop === 2 && u === 1) { on = next.on; }
          if (hop === 2 && u > .5) face = next.face ?? 1;
        } else { x = next.x; y = next.y; on = next.on; face = next.face ?? 1; }
      } else pose = KICK;
      list.push({ member, x, y, lift, pose, on, face, i });
    }
    if (this.leap) {
      const { left, height, after } = this.leap;
      for (const dancer of list) {
        dancer.lift = Math.max(height, left > 0 ? dancer.lift * .5 : 0);
        if (dancer.fixed) continue; // a frame of an animation stays that frame
        dancer.pose = left > 0 ? 4 : after < 170 ? 5 : after < 330 ? 6 : KICK;
      }
    }
    return list.sort((a, b) => a.y - b.y || b.i - a.i);
  }

  draw(quiet = this.quiet) {
    const { pen, canvas } = this;
    if (!this.places) return;
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.imageSmoothingEnabled = false;
    pen.clearRect(0, 0, canvas.width, canvas.height);
    if (this.shake) pen.translate(0, Math.round(Math.sin(this.shake / 16) * 1.4));
    const dancers = this.dancers(quiet);
    for (const d of dancers) this.floor(d);
    if (this.dark) this.halos(dancers);
    for (const d of dancers) this.dancer(d);
    for (const bit of this.bits) { pen.fillStyle = bit.color; pen.fillRect(Math.round(bit.x), Math.round(bit.y), bit.w, bit.h); }
  }

  // The seams between the lit tiles stop one pixel before a guest, so that they never cut its legs.
  halos(dancers) {
    const { pen } = this;
    this.pieces.forEach((piece, at) => {
      pen.save(); pen.beginPath(); pen.rect(piece.x, piece.y, piece.w, piece.h - 2); pen.clip();
      for (const { member: { guest, carry }, x, y, lift, pose, face, zoom = 1 } of dancers) {
        const left = Math.round(x), top = Math.round(y - lift) - guest.foot[1] * zoom, color = FLOORS[this.palettes[at]].night;
        if (left + 60 * zoom < piece.x || left - 60 * zoom > piece.x + piece.w) continue;
        if (carry) this.carried(halo(carry, color), guest, pose, face, left, top, 1);
        pen.save(); pen.translate(left, top); pen.scale(face * zoom, zoom);
        pen.drawImage(halo(guest.frames[pose], color), -guest.foot[0] - 1, -1);
        pen.restore();
      }
      pen.restore();
    });
  }

  // The picture that a guest carries is never mirrored: the app does not do that either.
  carried(image, guest, pose, face, left, top, rim = 0) {
    const [x, y] = guest.hold[pose], width = image.width - rim * 2, height = image.height - rim * 2;
    this.pen.drawImage(image, Math.round(left + (x - guest.foot[0]) * face - width / 2) - rim, top + y - height + 2 - rim);
  }

  floor({ x, y, lift, member, lit = true, fixed, zoom = 1 }) {
    const { pen } = this, at = this.pieces.findIndex(p => x >= p.x && x < p.x + p.w && y > p.y && y <= p.y + p.h);
    const piece = this.pieces[at], floor = piece && FLOORS[this.palettes[at]];
    if (fixed && lit && piece) { // the frame that plays right now
      pen.fillStyle = this.dark && floor.foot !== floor.night ? floor.foot : floor.mark;
      pen.fillRect(Math.round(x) - 20, Math.round(y) + 3, 40, 2);
    }
    const left = Math.round(x), top = Math.round(y), wide = Math.max(3, Math.round((member.wide ?? 9) * zoom - lift / 3));
    if (piece && this.dark) { // A lit panel: the tile under a foot lights up.
      if (fixed || lift > 1 || floor.foot === floor.night) return;
      const tx = piece.x + Math.floor((x - piece.x) / TILE) * TILE, ty = piece.y + Math.floor((y - 1 - piece.y) / TILE) * TILE;
      pen.fillStyle = floor.foot;
      pen.fillRect(tx, ty, TILE - 1, TILE - 1);
    } else if (!piece || floor.shade) {
      pen.fillStyle = piece ? floor.shade : this.dark ? '#0d0e11' : '#e9e4db';
      pen.fillRect(left - wide, top - 1, wide * 2, 2); pen.fillRect(left - wide + 2, top - 2, wide * 2 - 4, 4);
    }
  }

  dancer({ member, x, y, lift, pose, on, face, zoom = 1 }) {
    const { pen } = this, { guest, carry } = member, colors = this.colorsOf(on);
    const left = Math.round(x), top = Math.round(y - lift) - guest.foot[1] * zoom;
    if (carry) this.carried(sprite(carry, colors), guest, pose, face, left, top);
    pen.save();
    pen.translate(left, top); pen.scale(face * zoom, zoom);
    pen.drawImage(sprite(guest.frames[pose], colors), -guest.foot[0], 0);
    pen.restore();
  }
}
