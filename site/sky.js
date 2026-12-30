import {PI,TAU,sin,cos,abs,sqrt,pow,floor,fract,rnd,gradient,dot,aura,line,ring,curve,stroke,sparks,sun} from './ink.js';
function ridge(c,m,j,y,color){
 c.beginPath();c.moveTo(-1400,700);
 for(let i=-1400;i<=1400;i+=4){
   const p=i+34*j*m.t;
   const h=86*sin(p*.006+j*12)+45*cos(p*.016)+21*sin(.025*p+cos(p*.012))+11*cos(.067*p)+5*sin(.17*p);
   c.lineTo(i,y+h)
 }
 c.lineTo(1400,700);c.fillStyle=color;c.fill()
}
function pagoda(c,x,y,s){
 c.save();c.translate(x,y);c.scale(s,s);
 line(c,0,-451,0,-275,'#140b19',5);
 for(let j=0;j<5;j++){
   const w=100+j*16,y=-306+68*j;
   c.fillStyle='#120918';c.fillRect(-w*.58,y,w*1.16,96);
   for(let k=-3;k<=3;k++){c.fillStyle=k%2?'#ffa229':'#ff5400';c.fillRect(k*w*.144-5,y+23,11,22)}
   curve(c,[[-w,y-32],[-w*.82,y-4,-w*.42,y-18,0,y-56],[w*.42,y-18,w*.82,y-4,w,y-32],[w*.92,y+7,w*.72,y+10],[0,y+24,-w*.72,y+10],[-w,y-32]],'#290c19',4,'#100717');
   curve(c,[[-w,y-28],[-w*.59,y+15,0,y-47],[w*.58,y+15,w,y-28]],'#ff8332',2)
 }
 c.restore()
}
export function temple(c,m){
 const {t,kick,air}=m,x=345+48*sin(t*.39);
 sun(c,x,-93,219+kick*24,'#fff3bc','#ffae42cc');
 for(let i=0;i<84;i++){
   const a=i*.0748;
   line(c,x+234*sin(a),-93+234*cos(a),x+1129*sin(a),-93+1129*cos(a),'#ffdb732f',1+15*air*rnd(i))
 }
 ridge(c,m,1,-35,'#bf3f26');ridge(c,m,2,68,'#671832');pagoda(c,304,131,.49);
 ridge(c,m,3,150,'#35102a');pagoda(c,-368+sin(.51*t)*61,289,1.41);
 ridge(c,m,5,289,'#0b0615');sparks(c,t,260,'#ffdf6c',air)
}
export function moon(c,m){
 const {t,kick,bass,air}=m,x=-317+44*sin(.37*t),y=-114+37*cos(.47*t),r=233+21*kick;
 aura(c,x,y,r*1.83,'#ff1a12');dot(c,x,y,r,'#ff3513');
 dot(c,x-r*(.14+.76*sin(t*.53)),y-18,r*.95,'#110614');
 ring(c,x,y,r,'#ffb994',1.5+kick*4);
 for(let i=0;i<15;i++){
   const p=fract(t*.24+i*.0667);
   ring(c,x,y,r*(1+p*.4),'rgba(255,53,29,'+(.56*(1-p)**3)+')',.96)
 }
 for(let j=0;j<4;j++)ridge(c,m,j+1,33+j*108,['#ae1733','#6a0d28','#300923','#100918'][j]);
 for(let i=1;i<39;i++){
   const u=fract(t*(.071+.06*rnd(i+23))+rnd(i)),x=1030-2060*u,y=-75-265*rnd(i+86)+73*sin(t*.7+i+3*u);
   const z=9+36*rnd(i)**3,flap=z*(.16+.92*sin(t*4.3+i));
   for(const side of [-1,1])curve(c,[[x,y],[x+side*z*.5,y-flap,x+side*z,y-flap*.72-z*.23],[x+side*z*.43,y-flap*.62,x,y+z*.22]],null,0,'#090313')
 }
 for(let j=0;j<246;j++){
   const x=j*8-960,l=rnd(j)*170+50,h=74*(.8+sin(t*2.1+x*.009))*(1+bass*.45);
   curve(c,[[x,490],[x+h*.23,490-l,x+h,472-l]],j%4?'#110219':'#c12137',1.7);
   line(c,x+h,472-l,x+h*1.36,455-l,j%3?'#f74541':'#7a192b',3)
 }
}
export function gates(c,m){
 const {t,kick,bass,air}=m;
 const x=175*sin(.61*t),y=61+32*cos(.47*t);
 aura(c,x,y,424,'#ff2708');dot(c,x,y,66+17*kick,'#ffe49e');
 for(let side of [-1,1]){
   for(let k=0;k<13;k++)line(c,x,y,x+side*(266+k*69),560,'#ff36158c',1+k*.33)
 }
 for(let j=0;j<20;j++){
   const u=(j+fract(t*.98))/20,z=.088/(1.002-u);
   c.save();c.translate(x+77*z*sin(t*.61-z*.93),y);c.scale(z,z);
   c.globalAlpha=Math.min(1,z*3);
   for(let s of [-1,1]){
     c.save();c.scale(s,1);
     const g=gradient(c,275,0,357,0,'#f8400b','#7a030e','#230012','#ff6813');
     curve(c,[[282,-362],[350,-362],[396,343],[310,343]],null,0,g);
     line(c,282,-361,310,343,'#ffd493',3+kick*8);
     for(let i=0;i<8;i++)line(c,301+i*2,-176+58*i,330+i*2,-176+58*i,'#ffb040',3);
     c.restore()
   }
   c.fillStyle='#cc1f08';c.fillRect(-410,-244,820,39);
   curve(c,[[-502,-441],[0,-328,502,-441],[448,-362],[0,-277,-448,-362],[-502,-441]],'#ff531c',7,'#120310');
   line(c,-455,-335,455,-335,'#ff280c',29);
   line(c,-410,-240,410,-240,'#ffcc65',4+5*air);
   c.fillStyle='#2d0110';c.fillRect(-42,-363,84,137);
   c.strokeStyle='#ffb42c';c.lineWidth=4;c.strokeRect(-36,-352,72,112);
   for(let i=0;i<5;i++)line(c,-336,277+i*19,336,277+i*19,'#fb2919',3);
   c.restore()
 }
 sparks(c,t,320,'#ff6436',air)
}
function lamp(c,x,y,s,k){
 c.save();c.translate(x,y);c.scale(s,s);
 aura(c,0,0,255,'#ff31085c');
 const g=gradient(c,-103,0,103,0,'#550510','#ff2911','#ffab39','#f4220a','#620514');
 dot(c,0,0,102,g,119);
 for(let j=-4;j<=4;j++)curve(c,[[j*10,-108],[j*30,-60,j*30,60,j*10,108]],'#68011698',2);
 for(let j=-7;j<=7;j++){
   const w=102*sqrt(1-(j*15/119)**2);
   curve(c,[[-w,j*15],[0,j*15+13,w,j*15]],'#7212177c',1.9)
 }
 for(let j of [-1,1]){c.fillStyle='#240515';c.fillRect(-50,j*111-9,100,18);line(c,-43,107*j,43,107*j,'#ffb237',4)}
 for(let i=-4;i<=4;i++)curve(c,[[0,118],[i*4,162,i*6+32*k,214]],'#ff5217',2);
 aura(c,0,4,90,'#ffe37397');c.restore()
}
export function lanterns(c,m){
 const {t,kick,bass,air}=m;
 sun(c,338,-204,152,'#ffdeb1','#ff3c3caa');
 for(let i=0;i<72;i++){
   const j=i/72,s=.046+j**4*1.55;
   const x=rnd(i)*2130-1070+88*j*sin(.84*t+i);
   const y=930-1720*fract(rnd(i+72)+t*(.034+.071*j));
   if(y> -620&&y<625)lamp(c,x,y,s*(1+.065*kick),sin(t*2+i))
 }
 lamp(c,-406+149*sin(t*.57),59+99*cos(.85*t)-48*bass,1.64+.11*kick,sin(2*t));
 sparks(c,t,950,'#ffbe53',air)
}
function bolt(c,x,y,u,v,n,s,hue,width){
 if(!n){line(c,x,y,u,v,hue,width);return}
 const a=x+(u-x)*.5+(rnd(s)-.5)*(v-y)*.66,b=y+(v-y)*.5;
 bolt(c,x,y,a,b,n-1,s*2,hue,width);
 bolt(c,a,b,u,v,n-1,2*s+1,hue,width);
 if(n===4&&rnd(s)>.23)bolt(c,a,b,a+(rnd(s+2)-.5)*520,b+213,3,s+23,hue,width*.45)
}
export function storm(c,m){
 const {t,beat,kick,air,burst}=m;
 const q=floor(beat*2),x=388*sin(q*4.2);
 aura(c,x,-57,684,'#9024f47f');
 c.globalCompositeOperation='lighter';
 for(let j=0;j<4;j++){
   c.globalAlpha=.49+.49*Math.min(1,kick+air*.57+burst);
   bolt(c,x+160*sin(j),-510,x-240+131*j,517,7,(q+1)*42+j,j<2?'#ffe1ff':'#b576ff',j?2.8:5.8+kick*5)
 }
 c.globalCompositeOperation='source-over';c.globalAlpha=1;
 ridge(c,m,2,273,'#190c36');ridge(c,m,4,373,'#0a011a');
 for(let i=0;i<480;i++){
   const x=rnd(i)*2060-1020,y=1020*fract(rnd(i+5)+t*(.81+.29*rnd(i)))-520;
   line(c,x,y,x-10,y+22,'#bbb1ff60',.9)
 }
}
