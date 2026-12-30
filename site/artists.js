import {GoldMixer} from './fusion.js';
import {partner} from './arrange.mjs';
import {Membrane} from './flow.mjs';
import {patterns} from './patterns.mjs';
import {first,bed,isPattern} from './looks.mjs';
// Name, two control-surface inks, pressure origin, anisotropy, treble rate.
export const artists=[
 ['Quicksilver','#65fdea','#ef497c',.48,.54,.85,1.4],
 ['Liquid Fire','#ff3220','#6359ff',.38,.31,.78,1.5],
 ['Jelly Parade','#c899ff','#1de9ed',.51,.62,1.48,1.1],
 ['Magellan','#ffa549','#fc1132',.55,.52,1,.72],
 ['Witchery','#71ff8b','#f458be',.68,.49,1.3,2.2],
 ['Sky Study','#a9eeff','#565df3',.34,.64,.6,.63],
 ['Thumbdrum','#ff4876','#53f8ff',.49,.45,1.2,2.4],
 ['Mindblob','#d7ff41','#36a6fc',.65,.41,.83,1.8],
 ['Diamond Cut','#efefff','#8a71ff',.49,.52,1.5,.8],
 ['Cauldron','#ff225b','#ffae44',.45,.29,.89,.9],
 ['Acid Etching','#cbff33','#3aeab5',.52,.63,.8,2.2],
 ['Extreme Heat','#ff9524','#ff2c22',.42,.52,1.6,1.2],
 ['Paint Spill','#ff638c','#8a6dff',.62,.64,1.1,.6],
 ['Astral','#90baff','#d460ff',.48,.42,1,.8],
 ['Piercing','#ffbf69','#ff4f98',.48,.32,1.7,2.8]
];
export const credits=i=>isPattern(i)?'G.O.A.T. original - '+patterns[i-first].name:window.GOAT_ARTISTS[i].title;
// Control surface marks for the original patterns, one drawing per family.
export function sketch(canvas,i){
 const w=canvas.width=224,h=canvas.height=126,c=canvas.getContext('2d'),{mark,bed:tone}=patterns[i];
 const red='#ea1a0d',gold='#ffa126',ivory='#f2e8cc',main=tone===1?red:tone===12?ivory:gold;
 c.fillStyle='#070506';c.fillRect(0,0,w,h);c.lineWidth=2;c.strokeStyle=main;c.fillStyle=main;
 const line=(x0,y0,x1,y1)=>{c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke()};
 const spin=n=>(i*37+n*53)%100/100;
 if(mark==='rays')for(let k=-4;k<=4;k++){c.strokeStyle=k%2?red:gold;line(w/2,h+8,w/2+k*34,-6)}
 else if(mark==='grid'){for(let x=12;x<w;x+=25)line(x,0,x,h);c.strokeStyle=gold;for(let y=13;y<h;y+=25)line(0,y,w,y)}
 else if(mark==='bars')for(let y=10;y<h;y+=15){c.fillStyle=spin(y)>.6?red:ivory;c.fillRect(w*spin(y+1)*.5,y,w*(.25+.5*spin(y+2)),7)}
 else if(mark==='rings')for(let r=10;r<70;r+=13){c.strokeStyle=r%26?red:gold;c.beginPath();c.arc(w/2,h/2,r,0,7);c.stroke()}
 else if(mark==='star')for(let k=0;k<24;k++){const a=k*Math.PI/12,r=22+38*spin(k);c.strokeStyle=k%3?red:ivory;line(w/2+9*Math.cos(a),h/2+9*Math.sin(a),w/2+r*Math.cos(a),h/2+r*Math.sin(a))}
 else if(mark==='spiral'){c.beginPath();for(let a=0;a<22;a+=.1){const r=2.6*a;c.lineTo(w/2+r*Math.cos(a),h/2+r*Math.sin(a))}c.stroke()}
 else if(mark==='waves')for(let y=18;y<h;y+=13){c.strokeStyle=y%26?ivory:red;c.beginPath();for(let x=0;x<=w;x+=6)c.lineTo(x,y+9*Math.sin(x*.045+y)*Math.exp(-(((x-w/2)/70)**2)));c.stroke()}
 else if(mark==='dots')for(let k=0;k<38;k++){c.fillStyle=k%4?red:gold;c.beginPath();c.arc(w*spin(k),h*spin(k+7),1.5+3*spin(k+3),0,7);c.fill()}
 else if(mark==='noise')for(let k=0;k<9;k++){const blot=c.createRadialGradient(w*spin(k),h*spin(k+5),2,w*spin(k),h*spin(k+5),42);blot.addColorStop(0,main+'aa');blot.addColorStop(1,main+'00');c.fillStyle=blot;c.fillRect(0,0,w,h)}
 else if(mark==='cracks')for(let k=0;k<11;k++){c.strokeStyle=k%2?gold:red;let x=w*spin(k),y=h*spin(k+3);c.beginPath();c.moveTo(x,y);for(let n=0;n<4;n++){x+=60*(spin(k*5+n)-.5);y+=40*(spin(k*7+n)-.5);c.lineTo(x,y)}c.stroke()}
 else if(mark==='bolt'){c.strokeStyle=ivory;c.lineWidth=3;c.beginPath();let x=w*.55;c.moveTo(x,0);for(let y=14;y<=h;y+=14){x+=34*(spin(y)-.5);c.lineTo(x,y)}c.stroke()}
 else for(let k=1;k<7;k++){c.strokeStyle=k%2?red:gold;c.strokeRect(w/2-15*k,h/2-9*k,30*k,18*k)}
}
export function score(canvas,i){
 const w=canvas.width=224,h=canvas.height=126,c=canvas.getContext('2d');
 const [,a,b,x,y,s,r]=artists[i];
 const ink=c.createLinearGradient(w*.23,h,w*.7,0);
 for(const [n,tint] of [[0,'#160a11'],[.24,b],[.42,'#220d08'],[.7,a],[1,'#050409']])ink.addColorStop(n,tint);
 c.fillStyle=ink;c.fillRect(0,0,w,h);
 for(let j=0;j<6;j++){
   const cx=w*(.5+.63*Math.cos(i*2.7+j*4.65)),cy=h*(.5+.63*Math.sin(i*.72+j*9.14));
   const radius=(27+26*x+10*j)*s;
   const glaze=c.createRadialGradient(cx-14,cy-9,0,cx,cy,radius);
   for(const [n,tint] of [[0,'#070512'],[.38,j%2?a:b],[.64,'#120809'],[.81,'#ad5012'],[.84,'#ffe3a4'],[.92,'#301607'],[1,'#180a0300']])glaze.addColorStop(n,tint);
   c.fillStyle=glaze;c.fillRect(0,0,w,h)
 }
}
const mono=new Uint8Array(1024),left=mono.slice(),right=mono.slice();
const levels={timeByteArray:mono,timeByteArrayL:left,timeByteArrayR:right};
export function waveform(audio,f,t){
 if(audio){
   audio.analyser.getByteTimeDomainData(mono);
   audio.channels[0].getByteTimeDomainData(left);
   audio.channels[1].getByteTimeDomainData(right);
   if(right.every(v=>v===128))right.set(left);
   return levels
 }
 // Silent test samples, never routed to speakers.
 for(let i=0;i<mono.length;i++){
   const v=128+(18+f.kick*44+f.bass*12)*Math.sin(.014*i+t*18)
     +(12+f.mid*24)*Math.sin(.062*i+t*12);
   const hiss=(Math.random()-.5)*(9+f.high*41);
   mono[i]=Math.max(0,Math.min(255,v+hiss));left[i]=mono[i];right[i]=Math.max(0,Math.min(255,v-hiss))
 }
 return levels
}
export class ArtistPlayer{
 constructor(canvas,width,height){
   this.canvas=canvas;canvas.width=width;canvas.height=height;
   const core=window.butterchurn.default||window.butterchurn;
   const meshWidth=42,meshHeight=26;
   this.core=core;
   this.player=core.createVisualizer(null,canvas,{width,height,pixelRatio:1,meshWidth,meshHeight,outputFXAA:true});
   const renderer=this.player.renderer,run=renderer.runPixelEquations.bind(renderer);
   const output=renderer.outputShader,original=output.renderQuadTexture.bind(output);
   output.renderQuadTexture=texture=>{
     if(!this.mixing||!this.params)return original(texture);
     this.mixer.draw(texture,this.second.renderer.compTexture,canvas.width,canvas.height,...this.params)
   };
   this.wave=new Membrane(meshWidth,meshHeight);
   renderer.runPixelEquations=(preset,frame,vertex,previous)=>{
     run(preset,frame,vertex,previous);
     if(!renderer.blending||previous)this.wave.apply(renderer.warpUVs)
   };
 }
 draw(f,m,w,h){
   this.params=null;
   if(this.canvas.width!==w||this.canvas.height!==h){
     this.canvas.width=w;this.canvas.height=h;
     this.player.setRendererSize(w,h,{pixelRatio:1})
   }
   // A pattern look draws over the fluid of its bed and always needs the composite.
   const pattern=isPattern(m.scene);
   this.mixing=m.fusion!==false||pattern;
   if(this.mixing&&!this.second){
      this.mixer=new GoldMixer(this.player.renderer.gl);
      this.second=this.core.createVisualizer(null,this.canvas,{width:Math.round(.64*w),height:Math.round(.64*h),pixelRatio:1,meshWidth:32,meshHeight:20,outputFXAA:true});
      this.second.renderer.outputShader.renderQuadTexture=()=>{};
   }
   // Patterns cut as often as every beat, and they cover the fluid. Loading a
   // preset costs a frame or two, so the fluid under them stays as it is.
   const dt=Math.min(.083,Math.max(.005,m.dt)),id=pattern&&this.id!==undefined?this.id:bed(m.scene);
   const fresh=this.id===undefined,change=this.id!==id;
   if(change){
     this.id=id;
     const preset=structuredClone(window.GOAT_ARTISTS[id].preset);
     // Looks change with a hard cut on the beat.
     this.player.loadPreset(preset,(fresh||m.refresh) ? .001 : Math.max(.001,m.segue))
   }
   this.wave.step(dt,f,m,artists[id].slice(3));
   const opts={elapsedTime:dt*(.36+.64*m.speed),audioLevels:m.audioLevels};
   if(this.mixing){
     const second=this.second,idx=m.counterpoint??partner(id,m.cue.mode);
     const sw=Math.round(.64*w),sh=Math.round(.64*h);
     if(second.renderer.width!==sw||second.renderer.height!==sh)second.setRendererSize(sw,sh,{pixelRatio:1});
     const init=this.partner===undefined;
     if(this.partner!==idx){
       this.partner=idx;
       second.loadPreset(structuredClone(window.GOAT_ARTISTS[idx].preset),(init||m.refresh||change) ? .001 : 1.45)
     }
     if(init)for(let i=0;i<6;i++)second.render({...opts,elapsedTime:.034});
     // The supporting fluid is hidden behind a pattern and can rest.
     if(!pattern||init)second.render(opts);
   }
   if(fresh||change&&m.refresh)for(let j=0;j<7;j++)this.player.render({...opts,elapsedTime:.034});
   this.params=[f,pattern?{...m,scene:id,pattern:m.scene-first}:m];
   this.player.render(opts)
 }
}
