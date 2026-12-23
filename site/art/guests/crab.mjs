import { drawGuest, ellipse, eye, lamp, polygon, tube, union } from '../draw.mjs';

const shell = ['#a94043','#f47a34','#ffa348','#ffcf79'];
const claw = ['#b54c43','#ee662e','#fb9840','#ffd284'];
const poses = [
  [20,17, 10,13, 32,11, -2,0, 1],
  [20,20, 9,15, 33,13, 0,0, 0],
  [20,17, 12,10, 31,13, 2,-1, 1],
  [21,20, 10,16, 34,15, 0,0, 0],
  [20,16, 11,8, 32,7, 0,-2, 1],
  [21,21, 9,18, 35,17, 0,0, 0],
  [18,18, 8,13, 27,10, 0,-1, 1],
  [17,19, 10,8, 39,13, 0,0, 0],
];

const grip = [[23,5],[22,8],[24,5],[23,8],[24,4],[24,10],[22,5],[27,6]];

function draw(carrying) {
  return drawGuest(50, 33, [21, 30], poses, (paint, p, frame) => {
    const [x,y,lx,ly,rx,ry,step,lift,open] = p;
    for (const [dx,dy,gain] of [[-9,0,-5],[-6,1,-3],[-3,2,1],[3,2,1],[6,1,3],[9,0,5]]) {
      const px = x+dx, toe = dx < 0 ? step : -step;
      paint(tube([[px,y+dy],[px+gain,y+5],[px+gain+toe,28+lift+(Math.abs(dx) === 9 ? -2 : 0)]], .85),
        dx > 0 ? '#fa8438' : '#b94b4c');
    }
    const pincers = (cx, cy, side, far) => {
      paint(tube([[x+side*7,y],[cx-side*4,cy+4],[cx,cy+1]], far ? 1.5 : 2.1), far ? '#d85837' : '#fa8b37');
      const direction = frame === 7 && !far ? 1 : side;
      const pivot = cx + direction*2, reach = far ? 5 : 7;
      const jaw = polygon([[pivot-direction*2,cy-2],[pivot+direction*(reach-1),cy-(open?5:3)],
        [pivot+direction*reach,cy-(open?4:1)],[pivot+direction*3,cy+.6],[pivot,cy+2]]);
      const lower = polygon([[pivot-direction*2,cy+1],[pivot+direction*3,cy+1.6],
        [pivot+direction*reach,cy+(open?4:1.5)],[pivot+direction*(reach-1),cy+(open?5:2.7)],[pivot,cy+4]]);
      paint(union(ellipse(cx,cy,far?4.1:5.3,far?3.6:4.3),jaw,lower),lamp(cx,cy,6,5,claw));
    };
    function gripClaw(side) {
      const [hx,hy] = grip[frame];
      const cx = hx + side * 12, cy = hy + 3;
      const base = [x + side * 7, y];
      const wrist = [cx + side * 4, cy + 4];
      paint(tube([base, wrist, [cx,cy]], side < 0 ? 1.5 : 2.1), side < 0 ? '#d85837' : '#fa8b37');
      const palm = ellipse(cx,cy,3.3,3.8);
      const thumb = tube([[cx,cy+1],[cx-side*3,hy+2],[cx-side*5,hy+2]],1.05);
      const finger = tube([[cx+side,cy],[cx+side,hy-3],[cx-side*2,hy-2]],1.1);
      paint(union(palm,thumb,finger),lamp(cx,cy,4,4,claw));
    }
    if (!carrying) pincers(lx,ly,-1,true);
    const eyeY = y - (frame === 5 ? 7 : 9);
    paint(tube([[x+1,y-2],[x+1,eyeY]], .8), '#e95c40');
    paint(tube([[x+6,y-2],[x+8,eyeY-1]], 1.05), '#fa9345');
    paint(ellipse(x+1,eyeY,2.25,2.9),'#f68543');
    paint(ellipse(x+8,eyeY-1,2.8,3),'#ffae55');
    eye(paint,x+1,eyeY-.4,{ small:true });
    eye(paint,x+8,eyeY-1.4,{ small:true });
    paint(ellipse(x,y,frame === 5 ? 11.8 : 10.3,frame === 5 ? 4.4 : 5.3),lamp(x,y,11,5,shell));
    paint(tube([[x+2,y+1],[x+4,y+2],[x+6,y+1]], .5),'#743a49',null);
    if (carrying) {
      gripClaw(-1);
      gripClaw(1);
    } else pincers(rx,ry+1,1,false);
  }, carrying ? grip : null);
}

export default () => draw(false);
export const crabWaiter = () => draw(true);
