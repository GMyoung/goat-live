// Two graphic acts. Letter columns and the tiles between them advance on the beat.
const {sin,cos,PI,abs,floor,pow}=Math;
const fract=x=>x-floor(x);
const rand=x=>fract(sin(x*52.878+3.14)*45787);
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>clamp(x)**2*(3-2*clamp(x));
export function wall(c,w,h,m,kick,air,crop){
 const flip=floor(m.beat/8)%2,red='#ff1434',dark='#15030a';
 const fg=flip?dark:red;
 c.fillStyle=flip?red:dark;c.fillRect(0,0,w,h);
 c.fillStyle=fg;c.globalAlpha=.24;
 const gap=Math.max(15,h*.039);
 for(let y=0;y<h;y+=gap)for(let x=0;x<w;x+=gap)c.fillRect(x,y,1.5,1.5);
 c.globalAlpha=1;c.textAlign='center';c.textBaseline='middle';
 const phase=m.beat/2+m.distance*.0015;
 const scroll=phase*.43+.57*floor(phase)+.57*ease(fract(phase)*2.25);
 const card=(idx,x,y,width)=>{
   const height=width*.56,pad=width*.014,base=width*.06;
   c.fillStyle=dark;c.fillRect(x-pad,y-pad,width+pad*2,height+pad*2+base);
   crop(c,idx,x,y,width,height);c.textAlign='left';
   c.fillStyle=red;c.font=base*.73+'px Mono';
   c.fillText('G.O.A.T.    /    '+String(idx).padStart(2,'0')+'   —   2027',x+pad,y+height+base*.65);
   c.textAlign='center'
 };
 const width=Math.min(.54*w,h*.71)*(1+kick*.075);
 for(let row=0;row<4;row++){
   const ch='GOAT'[row],advance=h*(row===3?.168:.183);
   const split=1+.12*kick+.14*m.burst,unit=advance*split;
   const offset=(row%2?1:-1)*fract(scroll*(.65+.13*row))*unit;
   c.font=(h*.218)+'px Anton';
   c.fillStyle=fg;
   const n=Math.ceil(w/unit/2)+2;
   for(let j=-n;j<=n;j++){
     const x=w*.5+j*unit+offset,p=(x/w-.5)*2;
     const height=.82+.25*p*p+.09*cos(phase*2+j*.43)+.1*kick;
     const y=h*(.5+(row-1.5)*.249*height+.036*sin(phase*1.4+j*.57+row*.8));
     c.save();c.translate(x,y);c.scale(1+.09*air,height);
     c.fillText(ch,0,0);c.restore()
   }
   if(row===1||row===3){
     const a=scroll/3+row*.26;
     card(1+((floor(a)+row*4)%12+12)%12,w*(row===1?.064:.62)+.055*w*sin(a*3),h*(1.12-1.65*fract(a)),width)
   }
 }
}
// Each entry is an open stroke. Motion is parameterized by distance down the strokes.
const sigils=[
 [[0,-1],[-.64,-.38],[0,.21],[.64,-.38],[0,-1],[0,1],[-.52,.49],[.52,.49],[0,1]],
 [[-.75,-1],[-.5,-.4],[0,0],[.5,-.4],[.75,-1],[.34,-.72],[0,-.1],[-.34,-.72],[-.75,-1]],
 [[0,-1],[.67,-.3],[-.47,.39],[0,1],[.47,.39],[-.67,-.3],[0,-1],[0,1]],
 [[-.68,-.94],[0,-.4],[.68,-.94],[.51,.22],[0,.97],[-.51,.22],[-.68,-.94],[0,.22],[.68,-.94]]
];
const paths=sigils.map(pts=>{
 let sum=0;const segments=[];
 for(let i=1;i<pts.length;i++){
   const [x,y]=pts[i-1],dx=pts[i][0]-x,dy=pts[i][1]-y,l=Math.hypot(dx,dy);
   segments.push({x,y,dx,dy,start:sum,l});sum+=l
 }
 return Array.from({length:1800},(_,i)=>{
   const d=i*sum/1800,s=segments.find(s=>s.start+s.l>d);
   const a=(d-s.start)/s.l;
   return [s.x+s.dx*a,s.y+s.dy*a,s.dx/s.l,s.dy/s.l]
 })
});
export function runes(c,w,h,m,kick,air){
 const t=m.t,b=m.beat,sz=m.fine*Math.max(.7,h/650);
 const side=Math.min(h*.47,w*.455),cx=w*(.5+.048*sin(t*.61)),cy=h*.49;
 const g=c.createRadialGradient(cx,cy,0,cx,cy,w*.7);
 g.addColorStop(0,'#081631');g.addColorStop(.48,'#070419');g.addColorStop(1,'#010108');
 c.fillStyle=g;c.fillRect(0,0,w,h);
 c.globalCompositeOperation='lighter';
 for(let j=0;j<4800;j++){
   let u=fract(rand(j)+t*.19),z=.048/(1.026-u),a=(rand(j+9)-.5)*2;
   const sign=j%2?1:-1;
   const dx=(j%4<2?a:sign),dy=(j%4<2?sign:a);
   c.fillStyle=j%8<5?'#1597ec':'#9b309e';c.globalAlpha=clamp(z*(1+kick));
   c.fillRect(cx+dx*w*z,cy+dy*h*z,sz,sz)
 }
 for(let k=-2;k<=2;k++){
   const phase=b/4+abs(k)*.16;
   const path=paths[(floor(phase)+k+8)%4];
   const a=fract(phase),radius=side*(k===0?.9:.6)*(1+.07*kick);
   const x0=cx+k*side*.996;
   if(x0+radius<0||x0-radius>w)continue;
   const total=k===0?15800:5400;
   const head=ease(a*1.65),release=ease((a-.74)*3.86);
   c.fillStyle=k===0?'#73edff':'#8442ff';
   for(let j=0;j<total;j++){
     const u=fract(j*.618034+t*.096),r=rand(j+138);
     const [x,y,tx,ty]=path[floor(u*path.length)];
     const inlet=ease((u-head+.015)*4.8),out=release*(.51+.71*r)+m.burst*r;
     const width=(r-.5)*(.031+.013*air)*(1+r*2);
     const ox=x+ty*width-inlet*(tx+sin(19*r+t))*.56+out*(x+.49*sin(35*r));
     const oy=y-tx*width-inlet*(ty+.65*cos(26*r+t))*.63+out*(y+.45*cos(29*r));
     c.globalAlpha=clamp((.19+.52*r+.31*kick)*(1-inlet*.945)*(1-release*.85)*(k===0?1:.54));
     const dot=sz*(.52+.85*r);
     c.fillRect(x0+radius*ox,cy+radius*oy,dot,dot)
   }
 }
}
