// Audio displaces the feedback mesh, before the artist's warp and composite shaders.
// A damped wave equation carries impulses across adjoining vertices. Its gradient
// advects the previous frame. The height grid survives preset changes.
export class Membrane {
 constructor(w,h){
   this.w=w;this.h=h;
   this.p=new Float32Array((w+1)*(h+1));
   this.v=this.p.slice();this.time=0;this.refractory=0;this.last=0;this.phase=0
 }
 step(dt,f,m,profile){
   const {w,h,p,v}=this,row=w+1;
   const [x,y,stretch,rate]=profile;
   const attack=Math.max(m.cue.attack||0,f.kick);
   const fire=m.cue.hit||attack>.42&&this.last<=.42&&this.refractory<=0;
   this.last=attack;this.refractory-=dt;
   if(fire){
     this.refractory=.16;this.phase+=2.4;
     const cx=w*(x+.13*Math.sin(this.phase)),cy=h*(y+.13*Math.cos(this.phase));
     for(let j=1;j<h;j++)for(let i=1;i<w;i++){
       const r=((i-cx)*stretch)**2+((j-cy)/stretch)**2;
       v[j*row+i]+=(m.cue.hit?4.8:1.1*attack)*Math.exp(-r/(m.cue.hit?40:14))
     }
   }
   const n=Math.ceil(dt*90),step=dt*54/n;
   for(let k=0;k<n;k++){
     this.time+=step/54;
     const damp=Math.exp(-.075*step);
     const line=h*(.5+.26*Math.sin(this.time*rate));
     for(let j=1;j<h;j++)for(let i=1;i<w;i++){
       const l=j*row+i;
       const treble=Math.sin(i*.65+this.time*9)*Math.max(0,1-Math.abs(j-line-3*Math.sin(i*.21+this.time*2))*.42);
       v[l]=damp*(v[l]+step*(.39*(p[l-1]+p[l+1]+p[l-row]+p[l+row]-4*p[l])+treble*f.high*.15))
     }
     for(let i=row;i<p.length-row;i++)p[i]+=step*v[i]
   }
   this.strength=m.signalMix*m.speed*Math.min(1.9,60*dt)*.003;
   this.lift=f.bass*.36+.13*f.mid
 }
 apply(uv){
   const {w,h,p,time,strength,lift}=this,row=w+1;
   if(!strength)return;
   for(let j=1;j<h;j++)for(let i=1;i<w;i++){
     const k=j*row+i,dx=p[k+1]-p[k-1],dy=p[k+row]-p[k-row];
     const drift=Math.sin(time*1.23+i*.17+Math.cos(time+j*.27));
     const a=strength/Math.sqrt(1+.13*(dx*dx+dy*dy));
     uv[2*k]+=a*(dx+lift*Math.cos(time*.93+j*.24+drift));
     uv[2*k+1]+=a*(dy+lift*drift)*w/h
   }
 }
}
