export const {PI,sin,cos,abs,sqrt,pow,floor,atan2,hypot}=Math;
export const TAU=PI*2;
export const fract=x=>x-floor(x);
export const rnd=x=>fract(sin(x*12.984+18.12)*42311.493);
export function gradient(c,x,y,u,v,...colors){
 const g=c.createLinearGradient(x,y,u,v); colors.forEach((k,j)=>g.addColorStop(j/(colors.length-1),k));return g
}
export function dot(c,x,y,r,color,ry=r){
 if(r<=0||ry<=0)return;
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,ry,0,0,TAU);c.fill()
}
export function aura(c,x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
export function stroke(c,color,width=1){c.lineWidth=width;c.strokeStyle=color;c.stroke()}
export function line(c,x,y,u,v,color,width=1){
 c.beginPath();c.moveTo(x,y);c.lineTo(u,v);stroke(c,color,width)
}
export function ring(c,x,y,r,color,width=1){
 c.beginPath();c.arc(x,y,r,0,TAU);stroke(c,color,width)
}
export function curve(c,coords,color,width=1,fill=null){
 c.beginPath();c.moveTo(...coords[0]);
 for(let i=1;i<coords.length;i++){
  const p=coords[i];
  if(p.length===2)c.lineTo(...p);else if(p.length===4)c.quadraticCurveTo(...p);else c.bezierCurveTo(...p)
 }
 if(fill){c.fillStyle=fill;c.fill()}
 if(width)stroke(c,color,width)
}
export function sparks(c,t,count,hue,energy,drift=1){
 c.fillStyle=hue;
 for(let i=1;i<=count;i++){
  const z=rnd(i+33),x=fract(rnd(i)+t*.058*z*drift)*1950-975,y=450-930*fract(rnd(i+11)+t*(.036+.13*z));
  const d=.68+z*z*2.7;c.globalAlpha=(.4+.55*z)*(.57+.43*sin(i+t*4));
  c.fillRect(x+30*sin(t+i),y,d,d*(1+energy*z*5))
 }
 c.globalAlpha=1
}
export function sun(c,x,y,r,color,halo){
 aura(c,x,y,r*2.4,halo);dot(c,x,y,r,color);ring(c,x,y,r*1.06,halo,1.7)
}
