import {TAU,sin,cos,abs,rnd,fract,gradient,dot,aura,line,curve,stroke,sparks,atan2} from './ink.js';
const ink='#100416',bone='#ffebbe';
function head(c,m,gold){
 const {t,kick,bass,air}=m;
 const hi=gold?'#ffcb5e':'#ff4a1b',deep=gold?'#8a3809':'#990514',hot=gold?'#fff1ad':'#ffa33d';
 const enamel=gradient(c,0,-230,15,45,hot,deep,ink,deep,ink);
 // The muzzle opens to the left. The origin is the throat, shared with the flame emitter.
 for(let i=0;i<42;i++){
   const p=i/43,y=-260+p*530,end=500+rnd(i)*520,wind=sin(5*p+t*2)*80;
   curve(c,[[82,-140+p*200],[440,y*1.62+wind,455,y-200,end,y*1.74+wind+84*sin(i+t)],[530,y-115,351,y*1.8,89,-112+p*200]],i%4?hi:hot,i%3?1:3,i%3?ink:deep)
 }
 // Independent antlers, cheek plates and flame-shaped mane.
 for(let i=0;i<2;i++){
   c.save();c.translate(155+i*90,-150+i*32);c.scale(1-i*.16,1-i*.16);
   curve(c,[[0,0],[15,-128,241,-113,293,-294],[292,-236,244,-171,208,-151],[304,-177,364,-226,386,-267],[341,-147,191,-139,124,-78],[203,-91,266,-99,337,-70],[215,-87,116,-22,49,17],[0,0]],hot,3,enamel);
   curve(c,[[14,-10],[52,-110,164,-91,246,-191]],hot,2);c.restore()
 }
 const open=32+kick*57+bass*46+12*sin(t*2.1);
 c.save();c.translate(0,open);
 curve(c,[[69,-48-open],[17,22-open,-117,2,-243,2],[-225,48,-143,60,-96,62],[-120,124,-139,157,-178,181],[-19,161,41,91,104,13],[124,-59-open,69,-48-open]],hi,5,enamel);
 for(let j=0;j<10;j++){
   const x=-220+j*23,y=-open*(j/10)**2,size=j===1?78:24+23*rnd(j);
   curve(c,[[x,y+15],[x+2,y-size*.51,x+23,y-size],[x+16,y-17,x+20,y+10]],hot,1.5,bone)
 }
 for(let i=0;i<14;i++)curve(c,[[-42+i*6,45],[-42+i*6,148,-150+i*4+31*sin(t*3+i*.3),221+rnd(i)*65]],i%3?hi:hot,1.9);
 c.restore();
 for(let i=0;i<12;i++){
   const x=-295+i*24,y=-69+7*sin(i*.7),size=i===1?115:i===9?76:28+27*rnd(i);
   curve(c,[[x,y],[x+6,y+size*.84,x+38,y+size],[x+17,y+41,x+27,y]],hot,2,bone)
 }
 curve(c,[[-318,-69],[-362,-113,-323,-169,-287,-157],[-228,-138,-198,-94,-140,-135],[-72,-186,10,-252,202,-203],[286,-198,351,-82,383,-72],[302,-71,266,-38,225,-21],[339,-27,366,23,398,25],[225,27,154,93,102,163],[67,71,60,-35,0,-48],[-116,-73,-295,-41,-318,-69]],hi,5,enamel);
 for(let i=0;i<15;i++){
   let x=157+i*6,y=-170+i*17;
   curve(c,[[x-63,y],[x+43,y-96,x+157+9*i,y-84+sin(t+i*.22)*35],[x+5,y-61,x-10,y+19]],i%4?hi:hot,2,ink)
 }
 curve(c,[[-86,-140],[-50,-178,37,-177,113,-198],[38,-125,-25,-108,-86,-140]],hot,6,ink);
 aura(c,0,-153,87+40*kick,hi+'ba');
 curve(c,[[-75,-143],[-28,-164,33,-167,78,-177],[34,-139,-25,-115,-75,-143]],hot,1,bone);
 dot(c,-9,-149,5+kick*3,ink,17);
 curve(c,[[-165,-128],[-96,-173,-101,-226,5,-252],[-32,-220,-25,-210,-7,-205],[52,-262,127,-270,197,-266],[114,-244,111,-196,41,-192],[-88,-188,-69,-149,-165,-128]],hot,3,enamel);
 dot(c,-300,-115,19,ink,12);curve(c,[[-343,-106],[-322,-181,-260,-110,-240,-83]],hot,4);
 for(let i=0;i<5;i++)curve(c,[[-286,-73-i*3],[-127,-91-i*5,0,-20-i*9,144,-102-i*6]],i===0?bone:hi,1.8);
 for(let i=0;i<3;i++){
   const y=-116-i*7;
   curve(c,[[-302,y],[-445,-9,-494,-283+71*sin(t+i*.1),-654,-220+i*9],[-794,-145,-785,-49+104*cos(t),-996,-113+i*28]],i===0?hot:hi,4-i)
 }
}
export function dragon(c,m){
 const {t,kick,air,bass}=m;
 sparks(c,t,450,'#ff9a40',air,-1);
 c.save();c.translate(165+18*sin(t),-4+24*cos(1.3*t));c.scale(1+.03*bass,1+.03*bass);head(c,m,false);c.restore()
}
// A travelling bend propagates down the spine. Each rib is projected from the local tangent.
export function spine(c,m){
 const {t,kick,air,bass}=m;
 const path=u=>{
   const z=.57+.37*cos(u*10-t*.78);
   return [951-1617*u+132*sin(10*u-t*.95),83+273*sin(6.63*u-t*.78)-160*u,z]
 };
 const [hx,hy]=path(.84);
 aura(c,hx,hy,470,'#ff62067d');
 sparks(c,t,760,'#ffdf76',air,-1);
 for(let i=0;i<=158;i++){
   const u=i/188,[x,y,z]=path(u),[a,b]=path(u+.002),r=(46+102*z)*(1+.09*bass);
   c.save();c.translate(x,y);c.rotate(atan2(b-y,a-x)+Math.PI);
   const g=gradient(c,0,-r,0,r,'#fff3a3','#b86117','#321202','#ffbe34','#8d3205','#140708');
   dot(c,0,0,r*.45,g,r);
   for(let j=-4;j<=4;j++){
     const y=r*j*.205,xx=(i%2?-.17:0)*r;
     curve(c,[[xx,y-r*.23],[xx+r*.42,y,xx,y+r*.23]],j===-2||i%6===0?bone:'#f49717',1.9)
   }
   curve(c,[[0,-r*.88],[r*.18,-r*1.38,r*.47,-r*(1.66+.29*sin(i*.32+t*3))],[r*.28,-r,r*.16,-r*.76]],'#ffdc79',1.2,'#cb5a08');
   c.restore()
 }
 c.save();c.translate(hx,hy);c.scale(.51,.51);head(c,m,true);c.restore()
}
