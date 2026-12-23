import { cut, drawGuest, ellipse, gleam, ink, lamp, polygon, rounded, tube } from '../draw.mjs';

const teal = ['#196077','#0eaaa5','#53d2b2','#a2e8b9'];
const speaker = ['#a05943','#f4c340','#ffdc6d','#fff0a0'];
const poses = [
  [12,10, 0, 12,32, 27,30, 0],
  [12,14, 0, 10,35, 31,35, 1],
  [12,10, 1, 15,30, 31,32, 0],
  [12,14, 0, 12,35, 33,35, 1],
  [11,8, -1, 9,30, 34,29, 0],
  [11,16, 0, 6,35, 36,35, 2],
  [10,11, 2, 12,35, 25,31, 0],
  [9,10, -1, 13,35, 43,24, 0],
];

export default () => drawGuest(50,39,[24,36],poses,(paint,p) => {
  const [x,y,lean,fx,fy,gx,gy,thump] = p;
  const leg = (sx,ex,ey,front) => {
    paint(tube([[sx,y+15],[ex > 38 ? ex-8 : (sx+ex)/2-1,ex > 38 ? y+19 : (y+15+ey)/2],[ex,ey-1]],1.3),front ? '#44c6ac' : '#227486');
    paint(tube([[ex,ey-1],[ex+3,ey]],1),front ? '#efbb4c' : '#a8754b');
  };
  leg(x+7,fx,fy,false);
  leg(x+16,gx,gy,true);
  const tilt = shape => (px,py) => shape(px-(py-y-8)*lean/8,py);
  const panel = (shape,fill,edge) => paint(tilt(shape),fill,edge);
  const caseWidth = 29 + thump;
  const caseHeight = 17 - thump * 1.25;
  panel(cut(rounded(x+6,y-6,17,9,2),rounded(x+9,y-3,11,5,1)),'#36bda8');
  panel(rounded(x,y,caseWidth,caseHeight,2),lamp(x+14,y+8,15,9,teal));
  panel(polygon([[x+1,y+2],[x+6,y+2],[x+6,y+caseHeight-1],[x+1,y+caseHeight-2]]),'#1b7180',null);
  panel(tube([[x+5,y+1],[x+25,y+1]],.5),'#a2e8b9',null);
  panel(rounded(x+13,y+3,8,3,1),'#22586c',null);
  panel(tube([[x+15,y+4],[x+18,y+4]],.5),'#ffde69',null);
  for (const cx of [x+10,x+23]) {
    const cy = y+10-thump*.62, radius = 3.5+thump*.55;
    panel(ellipse(cx,cy,radius,radius),lamp(cx,cy,radius,radius,speaker));
    panel(ellipse(cx+.45,cy+.4,1.85+thump*.21,1.85+thump*.15),ink,null);
    panel(ellipse(cx+.1,cy-.85,.75,.6),gleam,null);
  }
  if (thump) {
    panel(rounded(x+14.5,y+12-thump*.3,4.8,2.1+thump*.45,.9),ink,null);
    panel(tube([[x+16,y+12.25-thump*.3],[x+18,y+12.25-thump*.3]],.51),gleam,null);
  } else {
    panel(rounded(x+15,y+13,4,1.5,.5),'#155b70',null);
  }
});
