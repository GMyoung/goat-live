import {feral} from './feral.js';
import {ram} from './ram.mjs';
import {PI,TAU,sin,cos,abs,fract,rnd,hypot,dot,ring,aura,stroke,line,curve,sparks} from './ink.js';

// Each fiber owns a cubic path. Particles advance by arc length instead of flickering at sampled pixels.
function track(points){
 const table=[],d=[0];let length=0;
 for(let i=0;i<=100;i++){
  const a=i/100,b=1-a;
  const p=[0,1].map(j=>points[0][j]*b*b*b+3*points[1][j]*a*b*b+3*points[2][j]*a*a*b+points[3][j]*a*a*a);
  if(i){length+=hypot(p[0]-table[i-1][0],p[1]-table[i-1][1]);d.push(length)}
  table.push(p)
 }
 let i=1;
 return Array.from({length:900},(_,k)=>{
   const u=length*k/900;
   while(d[i]<u)i++;
   const [x,y]=table[i-1],dx=table[i][0]-x,dy=table[i][1]-y,L=d[i]-d[i-1]||1;
   return [x+dx*(u-d[i-1])/L,y+dy*(u-d[i-1])/L,-dy/L,dx/L]
 })
}
const anatomy=[
 ['brow',[[7,-53],[68,0],[97,-126],[178,-67]],19],
 ['ear',[[102,-31],[174,-91],[263,-37],[326,-113]],30],
 ['ear',[[112,0],[228,28],[280,-48],[326,-113]],12],
 ['ridge',[[10,-31],[27,45],[27,76],[44,137]],11],
 ['ridge',[[129,-29],[147,64],[80,68],[57,168]],20],
 ['cheek',[[151,-55],[139,73],[145,105],[88,154]],11],
 ['cheek',[[61,9],[107,-8],[81,110],[36,133]],17],
 ['forehead',[[115,-147],[56,-133],[93,-93],[0,-58]],17],
 ['temple',[[0,-174],[55,-149],[84,-159],[107,-118]],10],
 ['nostril',[[0,145],[83,119],[58,195],[0,165]],7],
 ['lip',[[0,165],[3,195],[24,176],[52,178]],5],
 ['jaw',[[70,119],[71,219],[34,197],[0,205]],9],
 ['beard',[[50,189],[59,226],[2,268],[0,331]],18],
 ['beard',[[34,185],[-11,228],[24,247],[0,312]],13],
 ['beard',[[75,145],[91,189],[63,224],[50,242]],6]
].map(([part,path,size])=>({part,path:track(path),size}));
const horns={
 ritual:[[77,-94],[122,-276],[386,-160],[416,-374]],
 wild:[[78,-89],[122,-382],[413,-381],[325,-87]],
 goat:[[67,-88],[163,-185],[133,-324],[262,-396]]
};
const forms=Object.fromEntries(Object.entries(horns).map(([name,path])=>[name,track(path)]));
const seeds=Array.from({length:6500},(_,i)=>[rnd(i),rnd(i+569),rnd(i+11691)]);
function fibers(c,part,path,size,m){
 const {t,bass,kick,air,burst,fine}=m,horn=part==='horn',beard=part==='beard';
 const count=horn?6300:part==='ear'?1450:part==='nostril'?500:950;
 for(let i=0;i<count;i++){
   const [s,q,r]=seeds[i];
   const a=fract(s+t*(horn?.095:.19)*(.72+.64*r));
   let [x,y,nx,ny]=path[Math.floor(a*900)];
   const u=q*TAU,wave=sin(14*a-t*3.6+r);
   const radius=horn?size*(1-a)**.62*(1+.084*sin(a*153-t*3)):size*(.23+.77*sin(PI*a))*(beard?1-a*.83:1);
   const spread=radius*cos(u)+wave*(1.3+air*1.8);
   const z=sin(u)*radius;
   x+=nx*spread;y+=ny*spread;
   if(horn){x+=a*(13*wave+15*bass);y-=a*(23*kick+12*sin(t*1.31+a*4))}
   if(beard){y+=a*24*bass;x+=a*14*sin(t*3-a*6)}
   const fly=burst*r**5+(r>.968?.078:0);
   const project=(1+.0009*z)*(1+fly*.59);
   x=(x+fly*94*nx)*project;y=(y+fly*94*ny)*project;
   const lit=horn?.45+.24*sin(a*154-t*3)+.28*cos(u):.55+.35*cos(u+wave);
   c.globalAlpha=Math.min(1,(.27+.72*lit+.1*bass)*(.5+.5*sin(PI*a)));
   const width=(.81+r*1.64+air*.19)*fine;
   c.fillRect(x,y,width,width)
 }
}
let original;
export function ritualPoints(){
 if(original)return original;
 const encoded=globalThis.RITUAL_POINTS;
 if(!encoded)return null;
 if(encoded instanceof Float32Array)return original=encoded;
 const raw=atob(encoded),bytes=new Uint8Array(raw.length);
 for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
 original=new Float32Array(bytes.buffer);
 return original
}
// Lightweight projection of the same V3 emitter for the Lunar canvas and CPU preview.
function ritualCanvas(c,m,points){
 const {t,kick,bass,air,burst,fine}=m;
 const k=m.poster?648:790;
 c.save();c.translate(0,m.poster?-85:0);c.globalCompositeOperation='lighter';
 const small=c.canvas.width<280,skip=small?37:6;
 let group=-1;
 for(let i=0;i<points.length;i+=8*skip){
   let x=points[i],y=points[i+1],z=points[i+2];
   const r=points[i+5],phase=fract(t*(.55+r*.74)+points[i+6]),hot=points[i+7];
   const travel=(phase-.5)*(.007+.058*r*r+.023*air)*1.17;
   const h=Math.max(0,Math.min(1,(abs(x)-.22)*2.5))*Math.max(0,Math.min(1,y*6));
   x+=points[i+3]*travel;y+=points[i+4]*travel;
   y+=h*(.037*sin(t*2.4+abs(x)*4)+.035*kick);
   x+=sin(y*12+t*2.5)*.019*Math.min(1,Math.max(0,(-y-.19)*4));
   const scale=k*(1+burst*.33*r*r)/(1-.47*z);
   const g=hot>.76?2:hot>.22?1:0;
   if(g!==group){c.fillStyle=['#ec1703','#ff4205','#ffb01d'][g];group=g}
   c.globalAlpha=Math.min(1,(.26+.61*sin(PI*phase))*(.6+hot*.46+bass*.19));
   const radius=(small?3.5:1.54)*fine*(1+.28*hot+.35*air);
   c.fillRect(x*scale,-y*scale,radius,radius)
 }
 c.restore()
}
export function mask(c,m){
 if(m.form==='ritual'&&ritualPoints())return ritualCanvas(c,m,original);
 const {t,kick,bass,air,burst}=m;
 sparks(c,t,540,'#ff6529',air);
 c.save();c.translate(0,m.poster?-65:18);c.scale(m.poster?.78:.96,m.poster?.78:.96);
 const r=310+kick*15;
 aura(c,0,0,495,'#000000ef');ring(c,0,0,r,'#ff5227a3',1.25);ring(c,0,0,r+12,'#ff522757',1);
 c.beginPath();
 for(let j=0;j<144;j++){
   const a=TAU*j/144,R=r+16+(j%12===0?28:3+air*10*(1+sin(t*4+j)));
   c.moveTo((r+14)*sin(a),(r+14)*cos(a));c.lineTo(R*sin(a),R*cos(a))
 }stroke(c,'#ff6537a1',1.4);
 c.scale(1+.042*bass,1+.028*kick);
 for(const side of [-1,1]){
   c.save();c.scale(side,1);c.globalCompositeOperation='lighter';
   c.fillStyle='#ff5623';
   fibers(c,'horn',forms[m.form]||forms.ritual,57,m);
   for(const {part,path,size} of anatomy){
     c.fillStyle=['brow','lip','nostril'].includes(part)?'#ff9f42':'#ff3f19';
     fibers(c,part,path,size,m)
   }
   c.globalAlpha=1;
   aura(c,83,-20,67+20*kick,'#ff1d00ce');
   curve(c,[[40,-17],[75,-21,92,-37,129,-39],[101,-16,77,-4,40,-17]],'#ff6e13',3,'#ffcd58');
   line(c,63,-17,105,-28,'#fff9ba',3+kick*5);
   c.restore()
 }
 c.beginPath();for(let j=0;j<=5;j++)c.lineTo(39*sin(j*2*TAU/5),-113+39*cos(j*2*TAU/5));
 stroke(c,'#ffae64',1.8+air*2);ring(c,0,-113,41,'#ff3d1e',1.3);c.restore()
}
// The V3 path uses the restored emitter. Other forms use procedural fibers.
export function cloud(form='ritual'){
 if(form==='ritual'&&ritualPoints())return original;
 if(form==='wild')return feral();
 if(form==='ram')return ram();
 const values=[];
 for(const side of [-1,1]){
   const fiber=(part,path,size,count,energy)=>{
     for(let i=0;i<count;i++){
       const q=rnd(i+117),a=rnd(i+221),r=rnd(i+30);
       const [x,y,nx,ny]=path[Math.floor(a*900)];
       const horn=part==='horn';
       const radius=horn?size*(1-a)**.64*(1+.095*cos(a*148)):size*(.2+.8*sin(PI*a))*(part==='beard'?1-a*.84:1);
       const theta=TAU*(Math.floor(q*26)+.18*r)/26+.45*sin(7*a);
       const dx=radius*cos(theta);
       const px=x+nx*dx,py=y+ny*dx;
       const depth=(radius*sin(theta)+58*Math.exp(-px*px/13000-py*py/68000)-abs(px)*.1)/850;
       const light=energy*(.55+.38*sin(theta)+.2*r+(horn?.21*cos(148*a):0));
       values.push(side*px/850,-py/850,depth,side*ny,nx,r,rnd(i+853),light)
     }
   };
   fiber('horn',forms[form]||forms.ritual,59,18000,1.2);
   for(const {path,part,size} of anatomy)fiber(part,path,size,part==='ear'?3000:1750,1);
   fiber('eyes',track([[44,-16],[75,-33],[92,-24],[132,-43]]),7,1800,2.25);
   if(form==='ritual'){
     for(let j=0;j<5;j++){
       const a=j*TAU*.4,b=a+TAU*.4;
       for(let i=0;i<235;i++){
         const u=rnd(i);
         const x=36*((1-u)*sin(a)+u*sin(b));
         const y=-112+36*((1-u)*cos(a)+u*cos(b));
         if(x>=0)values.push(x*side/850,-y/850,.085,side*sin(a),cos(a),rnd(i+2),rnd(i+5),1.4)
       }
     }
   }
 }
 return new Float32Array(values)
}
