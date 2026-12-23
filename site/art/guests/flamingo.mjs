import { curve, drawGuest, ellipse, eye, gleam, ink, lamp, polygon, tube, union } from '../draw.mjs';

const rose = ['#9c3977', '#e63e82', '#ff85a2', '#ffb6aa'];
const neck = ['#ad417f', '#ec6094', '#ff92ab'];
const wing = ['#92336c', '#d13f80', '#fa739c', '#ffa6ad'];

// Body, neck bend, head, far knee/foot, near knee/foot, wing tip.
const poses = [
  [20,20, 28,14, 30,6, 17,29, 22,32, 27,31, 23,40, 9,16],
  [21,21, 30,16, 32,7, 17,31, 14,43, 27,31, 30,43, 12,17],
  [20,20, 28,14, 30,6, 22,30, 18,40, 28,28, 23,31, 9,16],
  [21,21, 30,16, 33,7, 28,31, 33,43, 19,31, 15,43, 12,17],
  [19,19, 24,13, 28,5, 17,28, 21,39, 29,25, 24,28, 12,10],
  [22,25, 33,21, 35,12, 16,32, 11,43, 31,33, 36,43, 10,21],
  [17,21, 22,15, 26,7, 18,31, 19,43, 27,25, 24,33, 11,12],
  [17,20, 20,13, 22,6, 16,31, 17,43, 30,23, 44,20, 11,10],
];

export default () => drawGuest(50, 47, [21, 44], poses, (paint, p, frame) => {
  const [x,y, ox,oy, hx,hy, kx,ky, fx,fy, jx,jy, gx,gy, wx,wy] = p;
  const leg = (start, knee, foot, color) => {
    paint(union(tube([start, knee, foot], .85),ellipse(...knee,1.25,1.1)), color);
    paint(tube([foot, [foot[0] + (frame === 7 && foot[0] > 40 ? 3 : 3.5), foot[1] - .5]], .7), color);
  };
  leg([x-1,y+3], [kx,ky], [fx,fy], '#9e426f');
  leg([x+3,y+3], [jx,jy], [gx,gy], '#ff91a7');

  const bentNeck = union(
    curve([x+5,y-1], [ox+7,oy+5], [ox,oy], 2.05),
    curve([ox,oy], [hx-8,hy+1], [hx,hy], 1.95),
  );
  paint(bentNeck, lamp(ox, oy, 9, 12, neck));
  const tail = polygon([[x-7,y-2], [x-14,y-5], [x-11,y+2], [x-6,y+4]]);
  paint(union(ellipse(x,y,frame === 5 ? 8.8 : 7.7,frame === 5 ? 4.5 : 4.7), tail), lamp(x,y,10,6,rose));
  const feathers = polygon([[x+5,y-1], [wx+3,wy+1], [wx,wy], [wx+1,wy+3], [wx-2,wy+2], [wx+1,wy+6], [x-6,y+3], [x,y+4]]);
  paint(feathers, lamp(x-4,y-1,9,6,wing));
  paint(tube([[x+1,y+1],[x-3,y+2],[wx+2,wy+4]], .55), '#f96998', null);
  paint(tube([[x-1,y+2],[x-5,y+3],[wx+3,wy+5]], .55), '#ae3372', null);
  paint(ellipse(hx,hy,4.6,3.7), lamp(hx,hy,5,4,rose));
  const beak = polygon([[hx+3,hy-1],[hx+9,hy-.5],[hx+12,hy+2],[hx+10,hy+5],[hx+8,hy+6],[hx+8,hy+3],[hx+3,hy+2]]);
  paint(beak, gleam);
  paint(polygon([[hx+8,hy+1],[hx+11,hy+1],[hx+12,hy+3],[hx+9,hy+6],[hx+8,hy+6],[hx+9,hy+3]]), ink, null);
  eye(paint,hx,hy-1.25);
  paint(tube([[hx-2,hy+2],[hx,hy+3]],.54),'#fa8ca5',null);
});
