import { curve, drawGuest, ellipse, eye, lamp, tube, union } from '../draw.mjs';

const purple = ['#50338c','#7952c7','#a681ef','#dba7ee'];
const poses = [
  [21,13, 9,24, 18,32, 29,29, 36,21],
  [22,17, 7,32, 17,34, 29,34, 39,31],
  [21,13, 8,20, 16,29, 30,32, 36,24],
  [22,17, 8,31, 16,34, 30,34, 40,28],
  [20,12, 8,16, 18,30, 31,30, 37,14],
  [21,19, 5,31, 15,34, 31,34, 40,32],
  [17,15, 8,22, 13,34, 27,33, 31,19],
  [16,13, 5,11, 11,34, 43,28, 43,10],
];

const headHeight = frame => frame === 5 ? 7.4 : frame === 4 ? 11.3 : 9.6;

export default () => drawGuest(50,39,[22,36],poses,(paint,p,frame) => {
  const [x,y,...ends] = p;
  for (const i of [0,3,1,2]) {
    const [ex,ey] = ends.slice(2*i,2*i+2);
    const start = [x+(i-1.5)*5,y+6];
    const outward = i < 2 ? -1 : 1;
    const curl = [ex-outward*3,ey-(i === 0 || i === 3 ? 4 : 3)];
    const body = curve(start, [ex+outward*4,Math.min(36,Math.max(y+9,ey+4))], [ex,ey], i === 1 || i === 2 ? 2.25 : 1.95);
    const tip = curve([ex,ey],[ex-outward*3,ey],[curl[0],curl[1]],1.45);
    const arm = union(body, tip);
    paint(arm, (_px,py) => py > ey ? '#623ea7' : i === 1 || i === 2 ? '#9a68da' : '#7650bd');
    if (i === 2) {
      const suckers = union(ellipse(ex-1,ey,1.35,.8), ellipse(ex-4,ey,1,.65));
      paint((px,py) => arm(px,py) && suckers(px,py),'#e6a9ec',null);
    }
  }
  const wide = frame === 5 ? 12.3 : frame === 1 || frame === 3 ? 11.3 : 10;
  const high = headHeight(frame);
  paint(ellipse(x,y,wide,high),lamp(x,y,wide,high,purple),(px,py) => py < y-5 && px < x ? '#513978' : '#2b1f33');
  paint(ellipse(x-4,y-5,2.4,1), '#dba7ee',null);
  eye(paint,x+1,y-1);
  eye(paint,x+7,y-2,{ small:true });
  paint(tube([[x+3,y+3],[x+5,y+4],[x+7,y+2]],.65),'#442760',null);
  paint(ellipse(x-2,y+3,1.8,.75),'#ee84bb',null);
}, poses.map(([x,y], frame) => [x, Math.max(1, y - Math.floor(headHeight(frame)) - 1)]));
