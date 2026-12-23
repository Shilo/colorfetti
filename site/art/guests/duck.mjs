import { drawGuest, ellipse, eye, ink, lamp, polygon, tube, union } from '../draw.mjs';

const gold = ['#b87547','#f4c340','#ffe37d','#fff2a7'];
const poses = [
  [19,19, 17,8, 17,28, 25,26],
  [19,21, 18,9, 15,29, 25,29],
  [19,19, 18,8, 16,26, 24,28],
  [20,21, 19,9, 18,29, 28,29],
  [18,18, 17,6, 14,26, 23,25],
  [20,23, 20,11, 14,29, 27,29],
  [17,20, 15,8, 17,29, 25,24],
  [16,19, 13,7, 14,29, 33,21],
];

export default () => drawGuest(40,33,[20,30],poses,(paint,p,frame) => {
  const [x,y,hx,hy,fx,fy,gx,gy] = p;
  const toe = (sx,ex,ey,color) => {
    paint(tube([[sx,y+3],[(sx+ex)/2,ey-3],[ex,ey]],.85),color);
    paint(polygon([[ex-1,ey-1],[ex+1,ey-2],[ex+5,ey],[ex+3,ey+1],[ex-1,ey+1]]),color);
  };
  toe(x-3,fx,fy,'#c76548');
  toe(x+3,gx,gy,'#f4853e');
  const farWing = polygon([[x-4,y],[hx-8,hy+5],[hx-9,hy+1],[hx-8,hy],[hx-6,hy+1],[hx-5,hy+4],[x-1,y]]);
  paint(farWing,'#d49848');
  paint(tube([[hx-8,hy+2],[hx-7,hy+5]],.75),'#ffe690',null);
  const tail = polygon([[x-5,y-1],[x-11,y-5],[x-10,y+1],[x-7,y+4]]);
  paint(union(ellipse(x,y,frame === 5 ? 9.8 : 8.3,frame === 5 ? 4.9 : 6.4),tail),lamp(x,y,9,7,gold));
  paint(ellipse(x+6,y-5,5.7,5.7),lamp(x+6,y-5,6,6,gold));
  paint(polygon([[x+10,y-6],[x+16,y-5],[x+15,y-3],[x+10,y-3]]),'#fa8a42');
  paint(tube([[x+12,y-4],[x+15,y-4]],.5),'#a24e46',null);
  eye(paint,x+7,y-6);
  const wing = polygon([[x-5,y+3],[x-7,y-1],[hx-5,hy+1],[hx-4,hy-1],[hx-2,hy],[hx-1,hy-1],
    [hx+1,hy+1],[x-1,y-6],[x+1,y],[x-1,y+3]]);
  paint(wing,lamp(x-4,y-4,4,9,['#bb7d43','#edb445','#ffda69','#fff2a7']),ink);
},poses.map(([, ,x,y]) => [x-5,y-3]));
