// The live spectrum and waveform, packed into a small texture for the shaders.
// Sixty-four log-spaced bands, eight rows of their recent history so that
// layers can trail one another, a falling peak mark per band and 128 samples
// of waveform. Red holds the bands, green the peaks, blue the waveform.
export const BANDS=64,ROWS=8;
const LOW=30,HIGH=14000,clamp=x=>Math.max(0,Math.min(1,x));
export const centre=i=>LOW*Math.pow(HIGH/LOW,(i+.5)/BANDS);
export class Spectrum{
 constructor(){
   this.v=new Float32Array(BANDS);this.peak=new Float32Array(BANDS);this.hold=new Float32Array(BANDS);
   this.target=new Float32Array(BANDS);this.wave=new Float32Array(BANDS*2);
   this.data=new Uint8Array(BANDS*ROWS*4);this.clock=0;this.top=.4
 }
 // Bands from the analyser, in decibels per bin.
 fromAudio(db,binHz,samples){
   const t=this.target;let loud=0;
   for(let i=0;i<BANDS;i++){
     const a=LOW*Math.pow(HIGH/LOW,i/BANDS)/binHz,b=LOW*Math.pow(HIGH/LOW,(i+1)/BANDS)/binHz;
     const lo=Math.floor(a),hi=Math.min(db.length-1,Math.ceil(b));
     let level=-200;
     // Low bands are narrower than one bin. Take the nearer of the two bins
     // around the band, each discounted by its distance, so a single strong
     // bin is not averaged away against an empty neighbour.
     if(hi-lo<=1){const k=(a+b)/2-lo;level=Math.max(db[lo]-12*k,db[Math.min(db.length-1,lo+1)]-12*(1-k))}
     else for(let k=lo;k<=hi;k++)level=Math.max(level,db[k]);
     // Music falls away toward the treble. Tilt it level so every band can move.
     level+=3.5*Math.log2(Math.max(1,centre(i)/100));
     t[i]=clamp((level+82)/56);loud=Math.max(loud,t[i])
   }
   // Follow the loudest band slowly so quiet and loud inputs fill the same height.
   this.top=Math.max(loud,this.top*.997,.18);
   for(let i=0;i<BANDS;i++)t[i]=clamp(t[i]/this.top*.95);
   if(samples){
     const n=this.wave.length,step=Math.max(1,Math.floor(samples.length/n/2)),start=samples.length-n*step;
     for(let i=0;i<n;i++)this.wave[i]=samples[start+i*step]
   }
   return this
 }
 // The silent demo: a kick in the bass, a clap in the middle, hats on top.
 fromDrums(f,drums,t){
   const out=this.target;
   for(let i=0;i<BANDS;i++){
     const mid=Math.exp(-(((i-34)/9)**2)),top=Math.exp(-(((i-56)/6)**2));
     out[i]=clamp(drums.punch*Math.exp(-i/7)+.55*(f.bass||0)*Math.exp(-i/13)+.8*drums.snap*mid+.7*drums.tick*top
       +(.1+.25*(f.mid||0))*(.5+.5*Math.sin(t*3.1+i*.7)*Math.sin(t*1.7+i*.31))*Math.exp(-(((i-26)/22)**2)))
   }
   for(let i=0;i<this.wave.length;i++){
     const x=i/this.wave.length;
     this.wave[i]=(.25+.6*drums.punch)*Math.sin(x*9+t*14)*Math.sin(x*3.1+t*2)+.25*drums.snap*Math.sin(x*71+t*40)+.12*drums.tick*Math.sin(x*190+t*90)
   }
   return this
 }
 // Smooth, age the history and write the texture.
 step(dt){
   const {v,peak,hold,target,data}=this,rise=1-Math.exp(-dt/.016),fall=1-Math.exp(-dt/.12);
   for(let i=0;i<BANDS;i++){
     // Three-point smoothing across neighbours keeps the ring from looking like a comb.
     const x=.25*target[Math.max(0,i-1)]+.5*target[i]+.25*target[Math.min(BANDS-1,i+1)];
     v[i]+=(x-v[i])*(x>v[i]?rise:fall);
     // Peak marks hold for a moment, then fall faster and faster.
     if(v[i]>=peak[i]){peak[i]=v[i];hold[i]=0}
     else{hold[i]+=dt;if(hold[i]>.35)peak[i]=Math.max(v[i],peak[i]-dt*1.6*(hold[i]-.35+.2))}
   }
   // One row of history every fortieth of a second, whatever the frame rate.
   this.clock+=dt;
   while(this.clock>=.025){
     this.clock-=.025;
     for(let row=ROWS-1;row>0;row--)for(let i=0;i<BANDS;i++)data[(row*BANDS+i)*4]=data[((row-1)*BANDS+i)*4]
   }
   for(let i=0;i<BANDS;i++){
     data[i*4]=Math.round(255*v[i]);data[i*4+1]=Math.round(255*peak[i]);
     for(let row=0;row<2;row++)data[(row*BANDS+i)*4+2]=Math.round(127.5+127.5*Math.max(-1,Math.min(1,this.wave[row*BANDS+i]*1.6)))
   }
   return data
 }
}
