import { drawGuest, ellipse, ink, lamp, polygon, tube, union } from '../draw.mjs';

const ivory = ['#a491ae','#e2c7c9','#fff0d8','#fff8e5'];
const poses = [
  [20,9, 20,25, 15,30, 15,36, 26,28, 29,34, 10,21, 9,14, 27,17, 35,14],
  [21,12, 20,27, 16,32, 13,37, 26,33, 30,37, 12,22, 9,18, 28,23, 32,18],
  [20,9, 20,25, 15,28, 13,34, 25,31, 26,36, 9,17, 10,13, 28,20, 34,18],
  [22,12, 21,27, 15,33, 11,37, 27,32, 32,37, 12,25, 7,21, 30,22, 34,17],
  [21,8, 19,24, 12,29, 14,34, 29,26, 25,33, 12,16, 9,8, 30,15, 33,7],
  [22,15, 21,29, 13,33, 10,37, 30,33, 35,37, 10,27, 10,23, 32,26, 34,21],
  [17,11, 20,25, 16,31, 15,37, 29,25, 27,31, 9,20, 12,14, 25,16, 26,12],
  [14,10, 20,25, 16,31, 15,37, 32,22, 43,18, 8,17, 8,10, 26,16, 28,9],
];

export default () => drawGuest(50,42,[21,38],poses,(paint,p) => {
  const [hx,hy,x,y,kx,ky,fx,fy,jx,jy,gx,gy,ax,ay,bx,by,cx,cy,dx,dy] = p;
  const shoulder = [hx+1,hy+8];
  paint(tube([[hx+1,hy+3],shoulder],1.05),'#c5aab9');
  function limb(start,joint,end,far,foot) {
    const [ex,ey] = end;
    const main = far ? '#c5aab9' : '#fff0d8';
    paint(union(tube([start,joint,end],.85),ellipse(...joint,1.25,1.25)),main);
    if (foot) paint(tube([[ex-1,ey],[ex+3,ey]],.9),main);
    else paint(ellipse(ex,ey,1.2,1.05),main);
    paint(ellipse(...joint,.55,.55),'#af91a9',null);
  }
  limb([x-3,y],[kx,ky],[fx,fy],true,true);
  limb([shoulder[0]-3,shoulder[1]],[ax,ay],[bx,by],true,false);
  limb([x+2,y],[jx,jy],[gx,gy],false,true);
  paint(tube([shoulder,[x,y]],1.2),'#c5aab9');
  const [sx,sy] = shoulder;
  for (const [a,b] of [[1,4],[3,3.5],[5,2.55]]) {
    const rx = sx+(x-sx)*a/8;
    paint(tube([[rx-b,sy+a],[rx-1,sy+a+1],[rx+b,sy+a+.2]],.7),a === 1 ? '#fff0d8' : '#ead3cc');
  }
  paint(polygon([[x-4,y-2],[x-2,y-2],[x,y],[x+2,y-1],[x+4,y-2],[x+4,y+1],[x+2,y+3],[x,y+2],[x-2,y+3],[x-4,y+1]]),'#e5c9c8');
  paint(ellipse(x,y+1,1.3,.75),'#825b80',null);
  limb([sx+3,sy+1],[cx,cy],[dx,dy],false,false);
  const skull = union(ellipse(hx,hy,5.6,5),polygon([[hx-2,hy+2],[hx+6,hy+2],[hx+6,hy+5],[hx+1,hy+6],[hx-2,hy+4]]));
  paint(skull,lamp(hx,hy,6,6,ivory));
  paint(ellipse(hx+.5,hy-.1,1.7,1.65),ink,null);
  paint(ellipse(hx+4.4,hy-.3,1.1,1.5),ink,null);
  paint(ellipse(hx+.65,hy-.55,.5,.55),'#fff8e5',null);
  paint(tube([[hx+1,hy+3],[hx+3,hy+4],[hx+5,hy+3]],.68),'#72566f',null);
  paint(tube([[hx+2,hy+4.8],[hx+5,hy+4.8]],.54),'#fff0d8',null);
  const hat = polygon([[hx-6,hy-6],[hx-3,hy-7],[hx+1,hy-4],[hx-4,hy-2]]);
  paint(hat,(px,py) => (px+py)%4 < 2 ? '#e63e82' : '#f4c340');
});
