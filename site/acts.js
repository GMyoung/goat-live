import {mask} from './mask.js';
import {gates,moon,temple,storm,lanterns} from './sky.js';
import {bloom,tide,eye,abyss} from './organic.js';
import {wall,runes} from './letters.js';
import {sin,cos,fract,rnd,dot,curve,line,gradient,ring,sparks} from './ink.js';
function rain(c,m){
 sparks(c,m.t,1600,'#ffa12f',m.air*1.5,1.6);
 sparks(c,m.t*1.5,560,'#ff5b28',m.bass*2,-.36)
}
function silk(c,{t,bass,air}){
 for(let i=0;i<192;i++){
   const u=i/192,a=t*.61+u*3;
   curve(c,[[-1100,240*sin(a+2)],[-512,820*sin(a)+bass*80,-91,370*cos(a*2),220,120*sin(t*.8+u)],[480,-450*cos(a),750,560*sin(.68*t+u*2),1160,310*sin(a)]],
      i%13?'#e37c1d67':'#fff2cd',.45+1.2*air+.54*sin(i)**2)
 }
 sparks(c,t,300,'#ffce6b',air)
}
function forge(c,m){
 const {t,air,bass}=m;
 // Mirror-bright globules of molten metal ejected from the casting channel.
 for(let j=0;j<111;j++){
   const seed=rnd(j+11),p=fract(t*(.22+.25*rnd(j+9))+rnd(j));
   const x=318-p*(510+975*seed),y=116-p*(1-p)*(1310+1050*seed+360*bass)+p*488;
   const r=(2+seed**6*18)*sin(p*Math.PI);
   if(r<.1)continue;
   const g=c.createRadialGradient(x-r*.38,y-r*.4,0,x,y,r);
   ['#fff9c3','#ffbb3c','#641600','#0f0200','#ff970a','#fff198'].forEach((s,i)=>g.addColorStop(i/5,s));
   dot(c,x,y,r,g)
 }
 sparks(c,t,240,'#ffbe46',air)
}
const list=[
 ['Fire Goat','#ff3a18',mask],['Fire Rain','#ff4e16',rain],['Red Gates','#ff3012',gates],
 ['Liquid Gold','#ffbf59',forge],['Spider Lily','#f82d78',bloom],['Porcelain Sea','#66a8ff',tide],
 ['Lantern Sky','#ff592e',lanterns],['Viper','#64ef94',eye],['Sun Temple','#ffae3c',temple],
 ['Blood Moon','#ff2d37',moon],['Thunder Rift','#b475ff',storm],['Silk Current','#ffb32f',silk],
 ['Abyss','#39d3ff',abyss],['G.O.A.T. FM','#ff1633',wall],['Rune Gate','#77eaff',runes]
];
export const scenes=list.map(([name,color])=>[name,color]);
export function actor(c,w,h,id,m,flat=false){
 c.save();c.clearRect(0,0,w,h);
 const [name,hue,draw]=list[id];
 if(flat){
   c.fillStyle=gradient(c,0,0,w,h,'#030104',hue+'6a','#050008');c.fillRect(0,0,w,h);
   if(id===3||id===1){
     for(let j=0;j<112;j++){
       const a=j/111;
       curve(c,[[0,h*a],[w*.36,h*(1.4-a),w*.63,h*(-.64+a),w,h*(1-a)]],j%5?hue:'#fff1a3',.4+h*.005)
     }
   }
 }
 if(id===13){
   wall(c,w,h,m,m.kick,m.air,(ctx,i,x,y,width,height)=>{
     ctx.save();ctx.beginPath();ctx.rect(x,y,width,height);ctx.clip();ctx.translate(x,y);
     actor(ctx,width,height,[2,4,5,6,7,8,9,10][i%8],m,true);ctx.restore()
   })
 }else if(id===14)runes(c,w,h,m,m.kick,m.air);
 else{
   const unit=Math.max(w/1750,Math.min(w/960,h/900));
   c.translate(w*.5,h*.5);c.scale(unit,unit);
   c.lineJoin='round';c.lineCap='round';
   draw(c,m)
 }
 c.restore()
}
export function motion(f,m){
 const shot=m.cue.shot,velocity=m.speed;
 return {...m,bass:f.bass*velocity,air:f.high*velocity,kick:Math.max(f.kick,m.cue.attack||0)*velocity,
   zoom:m.camera?1+({eyes:.23,lunge:.16,track:.05,triptych:.1,dolly:.062}[shot]||0)*Math.min(velocity,1):1}
}
