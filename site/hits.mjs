// Drum transients read straight from the waveform, not from the tempo grid.
// The frequency analysis needs a 43 ms window before it can see a kick. Here
// three filters run sample by sample and energy is compared in 2.7 ms blocks,
// so a kick, a snare or clap and a hi-hat each raise their own envelope within
// a few milliseconds of the sound. The tempo clock only counts phrases.
const BLOCK=128;
const pole=(hz,rate)=>1-Math.exp(-2*Math.PI*hz/rate);
class Band{
 constructor(ratio,refractory,decay){
   this.ratio=ratio;this.refractory=refractory;this.decay=decay;
   this.slow=0;this.last=0;this.peak=0;this.wait=0;this.env=0;this.hit=false
 }
 // One block of mean square energy. Returns the energy of a candidate onset, or 0.
 block(e,seconds){
   this.wait-=seconds;
   const rising=e>this.last*1.7,loud=e>this.slow*this.ratio+1e-6,strong=e>this.peak*.12;
   let onset=0;
   if(rising&&loud&&strong&&this.wait<=0){onset=e;this.wait=this.refractory}
   // The background follows quiet passages quickly and loud hits slowly.
   this.slow+=(e-this.slow)*(1-Math.exp(-seconds/(e>this.slow?.35:.12)));
   this.peak*=Math.exp(-seconds/6);
   this.last=e;
   return onset
 }
 // A confirmed hit sets the scale that later candidates are measured against.
 accept(e){
   const strength=Math.min(1,.55+.45*e/(this.peak+1e-12));
   this.peak=Math.max(e,this.peak);
   return strength
 }
}
export class Transients{
 constructor(rate=48000){
   this.rate=rate;
   this.a={low:pole(140,rate),body:pole(1200,rate),top:pole(4500,rate),air:pole(7500,rate)};
   this.f={l1:0,l2:0,b1:0,b2:0,t1:0,t2:0,h1:0,h2:0};this.blocks=0;
   this.sum=[0,0,0];this.n=0;
   this.kick=new Band(2.05,.13,.13);this.snare=new Band(2.4,.12,.1);this.hat=new Band(2,.055,.05);
   this.out={kick:false,snare:false,hat:false,punch:0,snap:0,tick:0};
   this.sinceKick=1;this.pending=[null,null,null];this.lows=[0,0,0,0]
 }
 // samples holds the newest audio at its end. fresh is how many are new.
 feed(samples,fresh,dt){
   const {a,f,sum,out}=this,seconds=BLOCK/this.rate;
   const bands=[this.kick,this.snare,this.hat],keys=['punch','snap','tick'],flags=['kick','snare','hat'];
   for(let k=0;k<3;k++){out[keys[k]]*=Math.exp(-dt/bands[k].decay);out[flags[k]]=false}
   const start=Math.max(0,samples.length-Math.min(fresh,samples.length));
   for(let i=start;i<samples.length;i++){
     const x=samples[i];
     f.l1+=a.low*(x-f.l1);f.l2+=a.low*(f.l1-f.l2);
     // Two poles on each edge keep the body of a kick out of the upper bands.
     f.t1+=a.top*(x-f.t1);f.t2+=a.top*(f.t1-f.t2);
     f.b1+=a.body*(f.t2-f.b1);const m1=f.t2-f.b1;
     f.b2+=a.body*(m1-f.b2);const mid=m1-f.b2;
     f.h1+=a.air*(x-f.h1);const h1=x-f.h1;
     f.h2+=a.air*(h1-f.h2);const high=h1-f.h2;
     sum[0]+=f.l2*f.l2;sum[1]+=mid*mid;sum[2]+=high*high;
     if(++this.n===BLOCK){
       // A held sub-bass note swings in energy twice per cycle. Four blocks span
       // half a cycle of the lowest notes, so their mean stays level under a
       // sustained tone and still jumps on the first block of a kick.
       const lows=this.lows;lows.shift();lows.push(sum[0]/BLOCK);
       const e=[(lows[0]+lows[1]+lows[2]+lows[3])/4,sum[1]/BLOCK,sum[2]/BLOCK],pending=this.pending;
       this.sinceKick+=seconds;this.blocks++;
       for(let k=0;k<3;k++){
         // The filters and backgrounds settle during the first quarter second.
         const onset=bands[k].block(e[k],seconds)*(this.blocks>90);
         let strength=0;
         if(k===0){
           if(onset){strength=bands[0].accept(onset);this.sinceKick=0}
         }else{
           // The beater click of a kick reaches every band for a few
           // milliseconds, and a snare reaches the hi-hat band. A snare or
           // hat is confirmed four blocks later, once the sound has proved
           // to last and its own band has proved to carry the most energy.
           if(onset&&!pending[k])pending[k]={e:onset,mid:e[1],high:e[2],left:4};
           const c=pending[k];
           if(c&&--c.left===0){
             pending[k]=null;
             const lasting=e[k]>c.e*.3,nearKick=this.sinceKick<.035;
             const own=k===1?c.mid>c.high*.9:c.high>c.mid*.6;
             const clear=k===1?!nearKick||c.e>bands[1].peak*.5:!nearKick;
             if(own&&clear&&(lasting||k===2))strength=bands[k].accept(c.e)
           }
         }
         if(strength){out[flags[k]]=true;out[keys[k]]=Math.max(out[keys[k]],strength)}
         sum[k]=0
       }
       this.n=0
     }
   }
   return out
 }
}
// The silent demo plays a house pattern: kick on every beat, clap on two and
// four, hats on the off-beats, a snare roll into the bar of silence.
export function demoHits(b,last,out,dt){
 out.punch*=Math.exp(-dt/.11);out.snap*=Math.exp(-dt/.085);out.tick*=Math.exp(-dt/.045);
 out.kick=out.snare=out.hat=false;
 const p=b%32,bridge=p>=16&&p<24,rest=p>=23&&p<24;
 const crossed=n=>Math.floor(b*n)!==Math.floor(last*n);
 if(crossed(1)&&!bridge){out.kick=true;out.punch=1}
 if(crossed(1)&&!bridge&&Math.floor(b)%2===1){out.snare=true;out.snap=.9}
 if(bridge&&!rest&&p>=19&&crossed(p>=21?4:2)){out.snare=true;out.snap=.6+.05*(p-19)}
 if(!rest&&crossed(p>=8&&p<16?4:2)&&Math.floor(b*2)%2===1){out.hat=true;out.tick=.8}
 return out
}
