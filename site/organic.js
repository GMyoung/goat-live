import {PI,TAU,sin,cos,abs,sqrt,pow,floor,fract,rnd,gradient,dot,aura,line,ring,curve,stroke,sparks,sun} from './ink.js';
export function bloom(c,m){
 const {t,bass,air,kick,beat}=m;
 const rose=(x,y,S,seed)=>{
   c.save();c.translate(x,y);c.scale(S,S);
   curve(c,[[0,0],[74,268,-188,453,80,960]],'#ed2363',7);
   aura(c,0,0,420,'#ff034a55');
   for(let j=0;j<36;j++){
     const a=j*2.4,r=(303-j*5)*(1+.13*bass+.09*sin(t*2+j)),h=(sin(t*1.5+j*.1)+kick*.54)*r*.17;
     c.save();c.transform(cos(a),sin(a),-sin(a),cos(a),0,0);
     curve(c,[[0,0],[.33*r,-.4*r,.78*r,-.46*r,r,h],[r*.64,-r*.29,r*.7,r*.45,0,0]],'#ff6594',1.6,gradient(c,0,0,r,h,'#270327','#b30440','#fa0f50','#ffbea7'));
     for(let z=1;z<=3;z++)curve(c,[[0,0],[r*.4,-r*.09*z,r*.68,-r*.36,r,h]],'#ffccab70',1);
     c.restore()
   }
   for(let j=0;j<118;j++){
     const a=j*2.4,r=(140+rnd(j)*265)*(1+air*.21),x=r*cos(a),y=r*sin(a);
     curve(c,[[0,0],[x*.8+60*sin(t+j),y*.61-72,x,y]],'#ff8e7277',1.3);
     dot(c,x,y,2.6+kick*2,'#fffbb2',5)
   }
   c.restore()
 };
 rose(-698,231,.79,1);rose(705,-237,.53,2);rose(149*sin(t*.45)-74,19*cos(t),1.29,3);
 sparks(c,t,690,'#ff627c',air)
}
export function tide(c,m){
 const {t,kick,bass,air}=m;
 sun(c,387,-180,134+18*kick,'#fe4c38','#ff775b80');
 // Bundles of water follow a rolling crest. Foam leaves the lip on ballistic paths.
 for(let j=0;j<3;j++){
   c.save();c.translate(-253+453*j+72*sin(t+j),-40+215*j);c.scale(1-j*.12,1-j*.12);
   let rise=1+.09*sin(t*1.7+j)+.08*bass;
   c.scale(1,rise);
   const trough=gradient(c,0,-348,0,345,'#effdff','#77bcff','#1451b9','#001851','#021030');
   curve(c,[[-2100,134],[-520,658,-569,-504,-35,-293],[119,-228,169,-112,140,-26],[107,-123,-74,-148,-62,-17],[-18,348,924,-27,2000,326],[2000,1090],[-2200,1090]],'#f1f8ff',4,trough);
   for(let i=0;i<97;i++){
     const p=i/97,w=sin(11*p-t*2)*16;
     curve(c,[[-1700,172+p*730],[-484+p*199+w,630+p*117,-514+296*p,-519+239*p,-35+56*p,-294+p*182],[93+p*49,-244+p*166,151-31*p,-135+58*p,140-p*21,-32]],i%6===0?'#f8feff':'#a7d6ff7f',i%7?1.15:3);
     curve(c,[[-72,-17+p*40],[-17,358+p*542,779,-57+p*321+w,1977,333+p*277]],'#bfe7ffc9',1.5)
   }
   c.fillStyle='#f6ffff';
   for(let i=1;i<650;i++){
     const u=fract(rnd(i)+t*.57),r=rnd(i+34),x=-40+(144+292*r)*u;
     const y=-280+u*(u-.54-bass*.22)*429+u*119*sin(i*.23);
     const sz=(1-u)*(2+8*r);c.fillRect(x,y,sz,sz)
   }
   c.restore()
 }
}
export function eye(c,m){
 const {t,kick,bass,air}=m;
 const cx=189+43*sin(t*.64),cy=-48+43*sin(t*.7);
 // Staggered plates flex like a travelling wave.
 for(let j=-6;j<=6;j++)for(let i=-9;i<=9;i++){
   const x=i*117+58*(j%2)+18*sin(j*.63+t),y=j*88+17*sin(i*.58+t*1.8)+15*kick;
   const sheen=.5+.5*cos(i*.5-j*.3-t*2.4);
   curve(c,[[x-61,y],[x-58,y-67,x+54,y-67,x+61,y],[x+67,y+48,x,y+87],[x-65,y+48,x-61,y]],'#075953',2,gradient(c,x,y-63,x+30,y+85,'#00070d','#022621',sheen>.75?'#1bbe80':'#0d7353','#010414'));
   curve(c,[[x-44,y+25],[x-40,y+48,x-2,y+76]],'#65dfac95',1+sheen*3)
 }
 c.save();c.translate(cx,cy);
 const blink=1-.94*Math.exp(-(((m.beat%8)-7.65)**2)/.026);
 c.scale(1,blink);
 const rim=[[ -588,85],[-190,-426,236,-421,551,-169],[267,297,-137,357,-588,85]];
 curve(c,rim,'#020908',48,'#050407');curve(c,rim,'#aeffc3',3);c.clip();
 const R=343+18*kick;
 const g=c.createRadialGradient(0,0,20,0,0,R);
 ['#fff570','#ffb624','#8a4301','#181106'].forEach((s,i)=>g.addColorStop(i/3,s));
 dot(c,0,0,R,g);
 for(let j=0;j<630;j++){
   const a=j*TAU/630,r=R*(.69+.3*rnd(j)),start=41+rnd(2*j)*111;
   line(c,start*sin(a),start*cos(a),r*sin(a),r*cos(a),j%4?'#340d0180':'#fff88ca0',.9+rnd(j+11)*2.2)
 }
 const w=69+100*bass+14*kick;
 curve(c,[[59,-281],[w,0,-58,263],[-w,0,59,-281]],'#ffe349',6,'#050209');
 aura(c,-98,-111,123,'#fffbda75');dot(c,-108,-135,41,'#ffffebba',16);
 c.restore()
}
function jelly(c,x,y,s,phase,m){
 const {air,kick,t}=m;
 c.save();c.translate(x,y);c.scale(s,s);
 const k=sin(t*2+phase),r=214-23*k-20*kick;
 aura(c,0,0,r*1.8,'#087cdb57');
 for(let i=0;i<80;i++){
   let a=(i/79-.5)*r*1.69,L=410+605*rnd(i+12);
   c.beginPath();
   for(let j=0;j<=65;j++){
     const u=j/65,Y=L*u;
     const X=a*(1-u*.55)+Y*.39*sin(t*.73+phase)-160*u+u*71*sin(Y*.019-t*2+phase+i*.21);
     c.lineTo(X,Y)
   }stroke(c,i%6?'#6acbff66':'#fff6ffbb',i%7?1.26:4.8)
 }
 const H=251+28*k+26*kick;
 curve(c,[[-r,0],[-r,-H,r,-H,r,0],[r*.3,41,-r*.67,40,-r,0]],'#8affff',4,gradient(c,0,-H*.78,0,16,'#dbffff','#2580eb','#051450b2','#61cfff66'));
 for(let j=-30;j<=30;j++){
   const p=j/30;
   curve(c,[[0,-H*.75],[p*r,-H*.74,r*p,-H*.36,r*p,22*cos(1.8*p)]],j%4?'#b4ecff88':'#f6ffff',j%4?.85:2.66)
 }
 for(let j=0;j<66;j++)dot(c,r*cos(j*TAU/66),23*sin(j*TAU/66),2.2+air*3,'#aaffff');
 c.restore()
}
export function abyss(c,m){
 c.globalCompositeOperation='lighter';
 for(let j=0;j<10;j++)jelly(c,1770*rnd(j)-862,617-1240*fract(rnd(j*2)+m.t*.044),.13+.28*rnd(j+3),j,m);
 jelly(c,342+138*cos(m.t*.5),-105+61*sin(m.t*1.7),1.56,2,m);
 jelly(c,-498+67*sin(m.t),61+80*cos(m.t*1.61),.82,0,m);
 sparks(c,m.t,660,'#65dfff',m.air)
}
