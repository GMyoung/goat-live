import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Analysis,Clock,Demo} from './site/drift/audio.js';
import {Conductor,demoMix} from './site/mix.mjs';
import FFT from 'fft.js';
import fs from 'node:fs';
test('real WAV with a narrow midrange bridge, 120 BPM',()=>{
 const wav=fs.readFileSync('signal-check.wav');
 const n=2048,fft=new FFT(n),output=fft.createComplexArray(),block=new Float64Array(n),db=new Float32Array(n/2);
 const win=block.map((_,i)=>.42-.5*Math.cos(2*Math.PI*i/n)+.08*Math.cos(4*Math.PI*i/n));
 for(const fps of [15,30,60]){
   const a=new Analysis();
   const result=simulate((b,i)=>{
     const end=Math.floor(48000*i/fps);
     for(let k=0;k<n;k++)block[k]=end+k<n?0:win[k]*wav.readInt16LE(44+(end-n+k)*2)/32768;
     fft.realTransform(output,block);
     for(let k=0;k<n/2;k++)db[k]=20*Math.log10(Math.hypot(output[2*k],output[2*k+1])/n+1e-9);
     return a.update(db,48000/n,1/fps,i/fps)
   },32,fps);
   console.log(fps,'fps', [...result.modes],result.hits);
   assert.ok(!result.modes.has('idle'));
   for(const name of ['bass','air','break','drop'])assert.ok(result.modes.has(name),name);
   assert.equal(result.hits.length,1);
   assert.ok(Math.abs(result.hits[0]-24)<.33)
 }
});
function simulate(fn,beats=64,fps=60,opt={}){
 const detector=new Conductor(),dt=1/fps;
 let scene=0,last;
 const cuts=[],changes=[],hits=[],modes=new Set();
 for(let i=0;i<=beats*fps/2;i++){
   const b=i*2/fps;
   const s=fn(b,i);
   const result=detector.step({dt,bpm:120,beat:b,signal:s,auto:true,scene,bars:0,threshold:52,...opt});
   const {change,cut,mode,hit}=result;
   modes.add(mode);
   if(hit)hits.push(b);
   if(change!==undefined){assert.notEqual(scene,change);scene=change;changes.push(scene)}
   if(cut)cuts.push(result.shot);
   last=result
 }
 return {hits,cuts,changes,modes,last}
}
const low={level:-25,sub:.9,low:.71,high:.03},high={level:-25,sub:.02,low:.02,high:.86};
const gap={level:-40,sub:0,low:0,high:.08};
test('treble and bass follow different routes at different rates',()=>{
 const a=simulate(()=>low),b=simulate(()=>high);
 console.log('64 beats: bass',a.cuts.length,a.changes,'highs',b.cuts.length,b.changes);
 assert.equal(a.last.mode,'bass');assert.equal(b.last.mode,'air');
 assert.ok(b.changes.length>a.changes.length);assert.ok(b.cuts.length>a.cuts.length);
 assert.notDeepEqual(a.changes,b.changes);
});
test('a look holds for a bar, half a bar over highs, and a drop cuts on every beat for four bars',()=>{
 const at=(fn,beats,phrases)=>{
   const c=new Conductor(),list=[];let scene=0;
   for(let i=0;i<=beats*30;i++){
     const b=i/30,r=c.step({dt:1/60,bpm:120,beat:b,signal:fn(b),auto:true,scene,bars:0,threshold:52});
     if(r.change!==undefined){scene=r.change;list.push(phrases?r.phrase:Math.round(b))}
   }
   return list
 };
 // Without a detected kick the cut follows the bar line by a quarter beat.
 assert.deepEqual(at(()=>low,33),[4,8,12,16,20,24,28,32]);
 assert.deepEqual(at(()=>high,9),[2,4,6,8]);
 // The hero's phrase moves on every four bars, not with every cut.
 assert.deepEqual(at(()=>low,33,true),[0,0,0,1,1,1,1,2]);
 // A break holds each look for two bars. The returning kick cuts at once,
 // then every beat for four bars, then the show settles back to one bar.
 const beats=[...Array(16)].map((_,i)=>73+i);
 assert.deepEqual(at(b=>b<40||b>=72?low:gap,97).filter(b=>b>40),[48,56,64,72,...beats,92,96]);
 // The drop starts a new phrase of its own.
 const turns=at(b=>b<40||b>=72?low:gap,75,true);
 assert.equal(turns.at(-1),turns.at(-4)+1);assert.equal(turns.at(-1),turns.at(-2));
 // A real kick near the bar line takes the cut, even a little early.
 const c=new Conductor();let cutAt=0,scene=0;
 for(let i=0;i<=8*30&&!cutAt;i++){
   const b=i/30,strike=Math.abs(b-3.9)<.02;
   if(c.step({dt:1/60,bpm:120,beat:b,signal:low,auto:true,scene,bars:0,threshold:52,strike}).change!==undefined)cutAt=b
 }
 assert.ok(Math.abs(cutAt-3.9)<.04);
});
test('exits cover twelve styles, a drop starts on a bare cut and stays quick, and the logo is a flash',()=>{
 assert.equal(exits.length,13);assert.ok(LOGO_SECONDS<1);
 assert.deepEqual(exit(7,'bass',true),{style:0,beats:0});
 const used=new Set();let last=-1;
 for(let look=0;look<40;look++){
   const way=exit(look,'groove',false);used.add(way.style);
   assert.ok(way.style>=0&&way.style<exits.length);assert.ok(way.beats<=.5);
   // No style twice in a row, and a plain cut never takes time.
   assert.notEqual(way.style,last);last=way.style;
   if(!way.style)assert.equal(way.beats,0);
   // On every beat of a drop the exit is over well before the next kick.
   const quick=exit(look,'drop',false);used.add(quick.style);
   assert.ok(quick.beats<=.3)
 }
 assert.equal(used.size,13);
 assert.ok(exit(1,'break',false).beats>exit(1,'groove',false).beats);
 // Every style has its branch in the composite, and the old sliding wipes are gone.
 const frag=fs.readFileSync('site/gold.frag','utf8');
 for(const name of exits.slice(1))assert.match(frag,new RegExp('// '+name[0].toUpperCase()+name.slice(1)+':'),name);
 assert.doesNotMatch(frag,/Blinds|Doors|Shutters/);
});
test('energy ladder strips a break, blacks out before the return and opens fully on the drop',()=>{
 const run=(fn,opt={})=>{
   const c=new Conductor(),trace=[];
   for(let i=0;i<=80*30;i++){
     const b=i/30;trace.push(c.step({dt:1/60,bpm:120,beat:b,signal:fn(b),auto:true,scene:0,bars:0,threshold:52,...opt}))
   }
   return b=>trace[Math.round(b*30)]
 };
 const song=b=>b<32||b>=64?low:gap;
 const e=run(song);
 assert.ok(Math.abs(e(30).energy-.9)<.02);
 assert.ok(e(33).energy>.85,'one missing kick is not a break');
 assert.ok(e(46).energy<.2&&e(46).energy>.1,'stripped back, not black');
 assert.ok(e(47.9).energy<.03&&e(63.9).energy<.03,'last beat of each four-bar block');
 assert.ok(e(52).energy>.1);
 assert.equal(e(64).hit,true);assert.equal(e(64).energy,1);
 assert.ok(e(72).energy>.88);
 assert.ok(run(song,{blackout:false})(63.9).energy>.1);
 // Silence inside a break is black at once. A long silence settles on a standby glow.
 const hush=run(b=>b<32?low:b<40?gap:{...gap,level:-120});
 assert.ok(hush(41).energy<.01);
 assert.equal(hush(79).mode,'idle');assert.ok(Math.abs(hush(79).energy-.3)<.02);
 // A long passage without bass is a section of its own and regains light.
 const ambient=new Conductor();let last;
 for(let i=0;i<=200*30;i++)last=ambient.step({dt:1/60,bpm:120,beat:i/30,signal:i<240?low:gap,auto:true,scene:0,bars:0,threshold:52});
 assert.ok(last.energy>.55);
});
test('only a sustained break triggers a drop, once on first kick',()=>{
 const r=simulate(b=>b<4||b>=10&&b<12||b>=18?low:gap,26);
 assert.deepEqual(r.hits,[10]);
 assert.equal(simulate(b=>b<4||b>=6?low:gap,12).hits.length,0)
});
test('threshold rejects a weak bass return and passes a strong one',()=>{
 const f=b=>b<5?low:b<12?gap:{...gap,sub:.55};
 assert.equal(simulate(f,16,60,{threshold:80}).hits.length,0);
 assert.equal(simulate(f,16,60,{threshold:44}).hits.length,1)
});
test('no change during silence or manual scene hold',()=>{
 const silent=simulate(()=>({...gap,level:-120}));assert.equal(silent.last.mode,'idle');assert.equal(silent.changes.length,0);
 assert.equal(simulate(()=>high,64,60,{auto:false}).changes.length,0);
});
test('frequency analysis through control signals at 48 kHz',()=>{
 const analyzer=new Analysis(),spectrum=new Float32Array(1024);
 const result=simulate((beat,i)=>{
   spectrum.fill(-130);
   if(beat<8||beat>=22)spectrum.fill(-30,2,5);
   if(beat>=8&&beat<16)spectrum.fill(-43,300,460);
   spectrum.fill(-54,24,42);
   return analyzer.update(spectrum,48000/2048,1/60,i/60)
 },32);
 console.log('FFT modes:',[...result.modes], 'drops',result.hits);
 for(const m of ['air','bass','break','drop'])assert.ok(result.modes.has(m));
 assert.deepEqual(result.hits,[22])
});
test('tempo lock and demo drop under variable frame rates',()=>{
 const clk=new Clock();
 for(let i=0;i<40;i++){clk.advance(.5);clk.onset(i*.5,true)}
 assert.ok(Math.abs(clk.bpm-120)<.15);
 for(const fps of [15,30,60]){
 const s=new Demo();s.bpm=120;
 const r=simulate(()=>{const f=s.update(1/fps);return demoMix(s.b,f)},64,fps);
 assert.equal(r.hits.length,2);assert.ok(Math.abs(r.hits[0]-24)<.2)
 }
});
test('all fifteen looks play before a repeat, including the silent demo',()=>{
 const demo=new Demo();demo.bpm=120;
 for(const input of [()=>low,()=>high,()=>demoMix(demo.b+1/30,demo.update(1/60))]){
   const r=simulate(input,1024);
   const seq=[0,...r.changes];
   assert.equal(new Set(seq.slice(0,15)).size,15);
   for(let j=1;j<seq.length;j++)assert.ok(!seq.slice(Math.max(0,j-4),j).includes(seq[j]));
 }
});
import {AudioIn} from './site/drift/audio.js';
test('system audio keeps only the shared sound and rejects a share without it',async()=>{
 const node=()=>({connect(){},disconnect(){},gain:{value:1,setTargetAtTime(){}},frequencyBinCount:1024});
 let source=null;
 globalThis.AudioContext=class{
   constructor(){this.state='running';this.currentTime=0;this.destination=node()}
   createAnalyser(){return node()}createGain(){return node()}createChannelSplitter(){return node()}
   createMediaStreamSource(stream){source=stream;return node()}
 };
 const track=kind=>({kind,stopped:false,stop(){this.stopped=true}});
 const share=tracks=>({tracks,
   getTracks(){return this.tracks},getAudioTracks(){return this.tracks.filter(t=>t.kind==='audio')},
   getVideoTracks(){return this.tracks.filter(t=>t.kind==='video')},removeTrack(t){this.tracks=this.tracks.filter(x=>x!==t)}});
 let next,asked;
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{mediaDevices:{getDisplayMedia:async o=>{asked=o;return next}}}});
 const input=new AudioIn(),sound=track('audio'),picture=track('video');
 next=share([picture,sound]);
 await input.useSystem();
 assert.equal(asked.systemAudio,'include');
 for(const k of ['echoCancellation','noiseSuppression','autoGainControl'])assert.equal(asked.audio[k],false);
 assert.equal(input.kind,'system');assert.equal(source,next);
 assert.ok(picture.stopped);assert.ok(!sound.stopped);assert.deepEqual(next.getTracks(),[sound]);
 // A screen shared without its sound must not replace the working source.
 const silent=track('video');next=share([silent]);
 await assert.rejects(input.useSystem(),/no-audio/);
 assert.ok(silent.stopped);assert.ok(!sound.stopped);assert.equal(input.kind,'system');
 input.stop();assert.ok(sound.stopped);assert.equal(input.kind,'none');
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{mediaDevices:{}}});
 await assert.rejects(new AudioIn().useSystem(),/unsupported/)
});
import {actor,scenes} from './site/acts.js';
import {createCanvas} from '@napi-rs/canvas';
test('actors draw and animate independently without reading image data',()=>{
 const canvas=createCanvas(480,270),ctx=canvas.getContext('2d');
 const noImages=new Proxy(ctx,{
   get(target,k){
     if(['getImageData','drawImage','putImageData','createPattern'].includes(k))
       throw Error('unexpected image access from an actor');
     const v=target[k];return typeof v==='function'?v.bind(target):v
   },
   set(target,k,v){target[k]=v;return true}
 });
 const render=(scene,t,beat,kick,bass,air)=>{
   actor(noImages,480,270,scene,{t,beat,kick,bass,air,burst:0,fine:1,poster:false,distance:t*41,form:'ritual'});
   const frame=ctx.getImageData(0,0,480,270).data;
   assert.ok(frame.some((v,i)=>i%4===3&&v>0),'empty scene '+scene);
   return Buffer.from(frame)
 };
 assert.equal(scenes.length,15);
 assert.ok(!scenes.some(([name])=>/express/i.test(name)));
 for(let id=0;id<scenes.length;id++){
   const still=render(id,1.61,2.2,.05,.27,.16);
   assert.ok(!still.equals(render(id,1.81,2.48,.05,.27,.16)),scenes[id][0]+' missing motion');
   assert.ok(!still.equals(render(id,1.61,2.2,.95,.74,.66)),scenes[id][0]+' missing reaction');
 }
});
test('distribution contains no image plates or file references',()=>{
 const html=fs.readFileSync('index.html','utf8');
 assert.doesNotMatch(html,/data:image\/(png|jpe?g|webp|gif|avif)|atlas\d\.png|Jade Express/i);
 assert.doesNotMatch(fs.readFileSync('render.py','utf8'),/\.png|\.jpg|atlas\.js/);
})
import {Membrane} from './site/flow.mjs';
import vm from 'node:vm';
test('standalone artist bank boots with embedded materials and no frame capture APIs',()=>{
 const html=fs.readFileSync('index.html','utf8');
 assert.match(html,/img-src 'none'/);
 assert.doesNotMatch(html,/data:image|<img\b|<video\b|new Image\(|(?:drawImage|createImageBitmap|putImageData|getImageData|readPixels)\s*\(/i);
 const scope={window:{}};
 vm.runInNewContext(html.match(/<script>([\s\S]*?)<\/script>/)[1],scope);
 const list=scope.window.GOAT_ARTISTS;
 assert.equal(new Set(list.map(item=>item.title)).size,15);
 for(const {preset} of list)assert.ok(preset.comp||preset.warp||preset.frame_eqs_str);
});
test('kick travels, high bands excite a separate field, silence dissipates and zero depth bypasses displacement',()=>{
 const quiet={kick:0,bass:0,mid:0,high:0},settings={cue:{},signalMix:1,speed:1};
 const frame=(wave,f=quiet,m=settings)=>{
   wave.step(1/60,f,m,[.5,.5,1,1.3]);
   const uv=new Float32Array(wave.p.length*2);
   wave.apply(uv);assert.ok(uv.every(Number.isFinite));
   return uv.reduce((sum,x)=>sum+Math.abs(x),0)
 };
 const wave=new Membrane(42,26),high=new Membrane(42,26);
 assert.equal(frame(wave),0);
 assert.ok(frame(wave,{...quiet,kick:1})>0);
 assert.ok(frame(high,{...quiet,high:1})>0);
 assert.notDeepEqual(high.p,wave.p);
 const soon=frame(wave);
 for(let j=0;j<12;j++)frame(wave);
 assert.ok(frame(wave)>soon);
 assert.equal(frame(wave,quiet,{...settings,signalMix:0}),0);
 for(let j=0;j<360;j++)frame(wave);
 assert.ok(frame(wave)<soon*.01)
});
test('artist routing separates bass and treble and uses every artist before repeating',()=>{
 for(const [band,initial] of [[low,1],[high,4]]){
   const r=simulate(()=>band,1024,60,{artist:true});
   assert.equal(r.changes[0],initial);
   assert.equal(new Set([0,...r.changes.slice(0,14)]).size,15)
 }
})
import {partner,Pairing,Arrangement,world,heroes,heads,exit,exits,LOGO_SECONDS,rotation} from './site/arrange.mjs';
import {ram,strokes} from './site/ram.mjs';
test('the locked world rotates only its three fluids and never repeats one before the others',()=>{
 assert.deepEqual(world,[0,1,12]);
 const demo=new Demo();demo.bpm=120;
 for(const input of [()=>low,()=>high,()=>demoMix(demo.b+1/30,demo.update(1/60))]){
   const r=simulate(input,640,60,{artist:true,roster:world});
   const seq=[0,...r.changes];
   assert.ok(seq.length>=9);
   assert.ok(seq.every(id=>world.includes(id)));
   for(let j=2;j<seq.length;j++)assert.equal(new Set(seq.slice(j-2,j+1)).size,3);
 }
 // A look chosen by hand from outside the roster hands back to it at the next change.
 const c=new Conductor();let scene=5,first;
 for(let i=0;i<=80*30&&first===undefined;i++)first=c.step({dt:1/60,bpm:120,beat:i/30,signal:low,auto:true,scene,bars:0,threshold:52,artist:true,roster:world}).change;
 assert.ok(world.includes(first));
});
test('Jade Dragon settings keep the Harvey flash and the scheduled subjects in sync',()=>{
 for(const invalid of [null,undefined,-5,3,45,'20',NaN])assert.deepEqual(rotation(invalid),rotation(20));
 for(let percent=0;percent<=40;percent+=5){
   const cycle=rotation(percent),show=new Arrangement();
   assert.equal(cycle.length,20);
   assert.equal(cycle.filter(h=>h==='club').length,percent/5);
   assert.equal(cycle.filter(h=>h==='logo').length,1);
   for(let look=0;look<40;look++){
     const lead=cycle[look%20],next=cycle[(look+1)%20];
     assert.notEqual(lead,next);
     if(['club','logo'].includes(lead))assert.ok(!['club','logo'].includes(next));
     const q=show.update({high:0,bass:0,kick:0},{cue:{look},dt:1/60,bpm:120,scene:0,speed:1,world:true,heroes:cycle});
     assert.equal(q.kind,lead==='dragon'?'scroll':lead);
     assert.equal(roster('groove',look,cycle).some(id=>id>=first),lead!=='dragon');
   }
 }
});
test('changing frequency waits for the cut and zero still allows a Jade Dragon solo',()=>{
 const show=new Arrangement(),off=rotation(0);
 const frame=(look,cycle,subject='auto')=>show.update({high:0,bass:0,kick:0},
   {cue:{look},dt:1/30,bpm:120,scene:0,speed:1,world:true,heroes:cycle,subject});
 assert.equal(frame(1,rotation(40)).kind,'club');
 for(let i=0;i<60;i++)assert.equal(frame(1,off).kind,'club');
 assert.equal(frame(2,off).kind,'fluid');
 assert.equal(frame(3,off).kind,'ram');
 assert.equal(frame(4,off,'club').kind,'club');
});
test('every cut changes the subject, the idents keep their share and the logo leaves within a second',()=>{
 assert.equal(heroes.length,20);
 const share=name=>heroes.filter(h=>h===name).length/heroes.length;
 assert.equal(share('club'),.2);assert.equal(share('logo'),.05);
 assert.equal(share('goat'),.15);assert.equal(share('ram'),.15);assert.equal(share('dragon'),.15);
 assert.equal(share('fluid'),.3);
 assert.equal(heroes[0],'goat');
 // No look has the hero of the one before it: a goat never cuts to a goat.
 heroes.forEach((h,i)=>assert.notEqual(h,heroes[(i+1)%20]));
 // An ident never follows another one directly.
 heroes.forEach((h,i)=>assert.ok(!(['club','logo'].includes(h)&&['club','logo'].includes(heroes[(i+1)%20]))));
 for(const fps of [15,60]){
   const a=new Arrangement();let hit=false;
   const frame=look=>{
     const q=a.update({high:.1,kick:.6,bass:.6},{cue:{hit,look},dt:1/fps,bpm:120,scene:[0,1,12][look%3],speed:1,subject:'auto',world:true,counterpoint:1});
     hit=false;assert.equal(q.goat*q.dragon,0);assert.equal(q.badge*(q.goat+q.dragon),0);return q
   };
   for(let look=0;look<22;look++){
     const lead=heroes[look%20];
     let flash=0;
     // A look of four beats. The subject is swapped on the frame of the cut.
     for(let i=0;i<2*fps;i++){
       const q=frame(look),seconds=i/fps;
       if(lead==='goat'){assert.equal(q.kind,'goat');assert.ok(q.goat>.99);assert.equal(q.form,undefined)}
       if(lead==='ram'){assert.equal(q.kind,'ram');assert.ok(q.goat>.99);assert.equal(q.form,'ram')}
       if(lead==='dragon')assert.ok(q.dragon>.99);
       if(lead==='fluid')assert.equal(q.goat+q.dragon+q.badge,0);
       if(lead==='club'){assert.equal(q.kind,lead);assert.ok(q.badge>.99)}
       if(lead==='logo'){
         flash+=q.badge>0?1/fps:0;
         if(seconds<.7){assert.equal(q.kind,'logo');assert.ok(q.badge>.9)}
         if(seconds>1)assert.equal(q.goat+q.dragon+q.badge,0,'the logo is gone within a second');
         if(i===2*fps-1)assert.ok(flash>.5&&flash<=1,'on screen for '+flash+' s')
       }
     }
   }
   // A drop that lands on a pure look brings a head, which leaves at the next cut.
   assert.equal(heroes[22%20],'fluid');
   hit=true;
   for(let i=0;i<fps;i++){const q=frame(22);assert.ok(heads.includes(q.kind));assert.ok(q.goat>.99)}
   assert.equal(frame(23).kind,'ram');
   assert.ok(a.state.ember>.9);
 }
 // The ram is built from curves alone: the same drawing every time, mirrored, with no pentagram.
 const cloud=ram(),again=ram(20000);
 assert.equal(cloud.length,150000*8);assert.equal(again.length,20000*8);
 let left=0,finite=true,far=0;
 for(let i=0;i<cloud.length;i+=8){
   if(cloud[i]<0)left++;
   for(let k=0;k<8;k++)finite&&=Number.isFinite(cloud[i+k]);
   far=Math.max(far,Math.abs(cloud[i]),Math.abs(cloud[i+1]));
   assert.ok(Math.abs(Math.hypot(cloud[i+3],cloud[i+4])-1)<.01)
 }
 assert.ok(finite);assert.ok(Math.abs(left/150000-.5)<.01);assert.ok(far<.6);
 assert.ok(strokes().length>300);
 // The open bank keeps the earlier schedule: scene 4 prefers the dragon,
 // and the goat still takes the first two bars of every eight.
 const open=new Arrangement();let q;
 for(let i=0;i<60*14;i++)q=open.update({high:.1,kick:.6,bass:.6},{cue:{},dt:1/60,bpm:120,scene:3,speed:1,subject:'auto'});
 assert.ok(q.dragon>.9);
 for(let i=0;i<60*4;i++)q=open.update({high:.1,kick:.6,bass:.6},{cue:{},dt:1/60,bpm:120,scene:3,speed:1,subject:'auto'});
 assert.ok(q.goat>.9);
});
import {readOBJ} from './site/local-model.mjs';
test('fusion never doubles its lead and waits before changing a supporting layer',()=>{
 for(const mode of ['air','bass','break','drop','groove','idle'])for(let i=0;i<15;i++){
   assert.notEqual(partner(i,mode),i);
   assert.ok([0,1,12].includes(partner(i,mode)));
   if(i===11)assert.equal(partner(i,mode),0)
 }
 const pairs=new Pairing(),step=(mode,dt,auto=true,hit=false)=>pairs.update(4,{mode,hit},auto,dt,120);
 assert.equal(step('groove',0),0);
 assert.equal(step('air',14),0);
 assert.equal(step('air',1.5),0);
 assert.equal(step('air',.5),12);
 assert.equal(step('bass',14,false),12);
 assert.equal(step('bass',2,false),12);
 assert.equal(step('bass',.01),1);
 assert.equal(step('drop',.01,true,true),12);
});
test('a real musical drop opens the dragon, recedes, then reveals the original goat without an instant flash',()=>{
 for(const fps of [15,24,60]){
  const a=new Arrangement();
  const render=hit=>a.update({high:.1,kick:+hit,bass:.6},{cue:{hit},dt:1/fps,bpm:120,scene:12,speed:1});
  let q=render(true);
  assert.equal(q.hit,0);
  for(let i=0;i<fps;i++)q=render(false);
  assert.ok(q.dragon>.94);assert.equal(q.goat,0);
  for(let i=0;i<fps*4;i++)q=render(false);
  assert.ok(q.dragon<.01);assert.equal(q.hit,0);
  render(true);for(let i=0;i<fps;i++)q=render(false);
  assert.ok(q.goat>.94);assert.ok(q.dragon<.01)
 }
});

test('local OBJ loads polygons without referencing external materials',()=>{
 const result=readOBJ('mtllib not-loaded.mtl\nv 0 0 0\nv 1 0 0\nv 1 1 0\nv 0 1 0\nf -4 -3 -2 -1');
 assert.deepEqual([...result.idx],[0,1,2,0,2,3]);
 assert.equal(result.vertices[5],32766);
 assert.throws(()=>readOBJ('v 0 0 0\nf 1 2 3'))
});
test('original goat GLSL programs preserved with the scroll as the only live dragon',()=>{
 const old=fs.readFileSync('archive-first-version/particles.js','utf8').split(String.fromCharCode(96));
 for(const [i,ext] of [[1,'vert'],[3,'frag']])assert.equal(fs.readFileSync('site/original.'+ext,'utf8').trim(),old[i].trim());
 const html=fs.readFileSync('index.html','utf8');
 assert.match(html,/window.CHEN=/);
 assert.doesNotMatch(html,/window\.(SCAN|EASTERN)=|Dragonfire|Golden Spine|Jade dragon|Gold sculpture/);
 assert.match(html,/Original goat/);
 assert.doesNotMatch(html,/function iris\(|class Wyrm/)
});
import ritualBuild from './ritual-build.cjs';
import {cloud} from './site/mask.js';
test('V3 ships the 190k original samples, not substitute geometry',()=>{
 assert.ok(fs.readFileSync('archive-first-version/ritual.png').equals(fs.readFileSync('site/assets/ritual.png')));
 const html=fs.readFileSync('index.html','utf8');
 const start=html.indexOf('window.RITUAL_POINTS="')+'window.RITUAL_POINTS="'.length;
 globalThis.RITUAL_POINTS=html.slice(start,html.indexOf('"',start));
 const a=cloud('ritual'),b=ritualBuild.originalGoat();
 assert.equal(a.length,190000*8);
 assert.ok(a.every(Number.isFinite));
 assert.ok(Buffer.from(a.buffer).equals(Buffer.from(b.buffer)));
 assert.match(html,/value="ritual" selected>Baphomet/);
 assert.doesNotMatch(html,/\.sacred\(/);
});
test('the V3 clock accelerates continuously with the mix',()=>{
 const clock=new Arrangement();
 const frame=(bass,high,kick)=>clock.update({bass,high,kick},{dt:1/60,scene:0,speed:1,cue:{mode:'groove'}});
 const slow=frame(0,0,0).travel;
 for(let i=0;i<30;i++)frame(1,1,1);
 const last=clock.travel;
 assert.ok(frame(1,1,1).travel-last>2*slow);
 assert.ok(frame(0,0,0).travel>last)
});
import {motion as scrollPose,relief} from './site/scroll.mjs';
test('ink relief indices and bone weights are valid, its loop closes and the jaw moves independently',()=>{
 const {data,idx}=relief(),a=scrollPose(0),b=scrollPose(.5),end=scrollPose(8);
 assert.equal(a.length,22*3);
 assert.ok(idx.every(i=>i<data.length/12));
 assert.ok(data.every(Number.isFinite));
 assert.ok(a.every((v,i)=>Math.abs(v-end[i])<1e-4));
 assert.notEqual(a[25]-a[19],b[25]-b[19]);
 for(let i=0;i<data.length;i+=12){
   if(data[i+3]>.19)assert.ok(Math.abs(data[i+8]+data[i+9]+data[i+10]+data[i+11]-1)<.00001)
 }
});
test('automatic and manual changes use a fluid bridge with no overlapping subjects',()=>{
 for(const fps of [15,24,60]){
   const a=new Arrangement();
   let last='',gap=0,changes=0;
   for(let i=0;i<fps*54;i++){
     const second=Math.floor(i/fps);
     const subject=second<32?'auto':['goat','scroll','fluid','scroll'][second%4];
     const q=a.update({high:.1,kick:.8,bass:.7},{cue:{hit:i%(fps*9)===fps*3},dt:1/fps,bpm:128,scene:second%15,speed:1,subject});
     assert.equal(q.goat*q.dragon,0);
     if(q.dragon)assert.equal(q.kind,'scroll');
     if(!q.goat&&!q.dragon){gap++;continue}
     if(last&&last!==q.kind){assert.ok(gap>=1);changes++}
     last=q.kind;gap=0
   }
   assert.ok(changes>8)
 }
});
import {Transients,demoHits} from './site/hits.mjs';
test('drum transients are heard from the waveform within one frame, each on its own channel',()=>{
 const rate=48000,seconds=16,beat=.5,x=new Float32Array(rate*seconds);
 let seed=7;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/2**32-.5};
 const truth={kick:[],snare:[],hat:[]};
 for(let b=0;b<seconds/beat;b++){
   const t0=b*beat,at=Math.floor(t0*rate);
   if(b<16||b>=24){
     // A swept sine with a short beater click, as a kick drum.
     truth.kick.push(t0);
     for(let i=0;i<rate*.2;i++){const t=i/rate;x[at+i]+=.8*Math.exp(-t*18)*Math.sin(2*Math.PI*(50*t+70/30*(1-Math.exp(-t*30))))+(i<96?.25*rnd():0)}
   }
   if(b%2===1){
     truth.snare.push(t0);let a=0,c=0;
     for(let i=0;i<rate*.09;i++){const n=rnd();a+=.5*(n-a);c+=.08*(n-c);x[at+i]+=.9*Math.exp(-i/rate*35)*(a-c)}
   }
   const off=Math.floor((t0+beat/2)*rate);truth.hat.push(t0+beat/2);let prev=0;
   for(let i=0;i<rate*.03;i++){const n=rnd();x[off+i]+=.3*Math.exp(-i/rate*120)*(n-prev);prev=n}
 }
 // A bass line, a pad and noise run underneath.
 for(let i=0;i<x.length;i++)x[i]+=.12*Math.sin(2*Math.PI*55*i/rate)+.06*Math.sin(2*Math.PI*440*i/rate)+.01*rnd();
 for(const fps of [30,60]){
   const ears=new Transients(rate),hop=rate/fps,found={kick:[],snare:[],hat:[]};
   let peak=0;
   for(let end=hop;end<=x.length;end+=hop){
     const out=ears.feed(x.subarray(Math.max(0,end-2048),end),hop,1/fps);
     for(const k in found)if(out[k])found[k].push(end/rate);
     if(out.kick){assert.ok(out.punch>.5);peak=out.punch}
     else if(peak){assert.ok(out.punch<peak);peak=out.punch}
   }
   for(const k in truth){
     const frame=1/fps+.012,heard=truth[k].filter(t=>found[k].some(v=>v>=t&&v<t+frame));
     const extra=found[k].filter(v=>!truth[k].some(t=>v>=t&&v<t+frame));
     // Only the hit during the first quarter second of warm-up may be missed.
     assert.ok(heard.length>=truth[k].length-1,k+' heard '+heard.length+' of '+truth[k].length);
     assert.equal(extra.length,0,k+' false hits at '+extra.join(' '));
   }
 }
 // Silence and steady tones raise nothing.
 const quiet=new Transients(rate),tone=Float32Array.from({length:rate},(_,i)=>.5*Math.sin(2*Math.PI*60*i/rate));
 let any=false;
 for(let end=800;end<=rate;end+=800){
   const out=quiet.feed(tone.subarray(Math.max(0,end-2048),end),800,1/60);
   if(end>rate/2)any||=out.kick||out.snare||out.hat
 }
 assert.equal(any,false);
});
test('the demo beat plays kick, clap, hats and a roll into the bar of silence',()=>{
 const out={kick:false,snare:false,hat:false,punch:0,snap:0,tick:0},n={kick:0,snare:0,hat:0},roll=[];
 let last=0;
 for(let i=1;i<=32*60;i++){
   const b=i/60;demoHits(b,last,out,1/128);last=b;
   for(const k in n)if(out[k])n[k]++;
   if(out.snare&&b>=16&&b<24)roll.push(b);
   if(out.kick)assert.ok(b<16.02||b>=24);
   if(b>23.05&&b<23.95)assert.ok(!out.kick&&!out.snare&&!out.hat);
 }
 assert.equal(n.kick,24);assert.ok(roll.length>=8);assert.ok(roll.every(b=>b>=19&&b<23.01));
 assert.ok(n.hat>20);
});
import {patterns,prelude,epilogue,source,trail} from './site/patterns.mjs';
import {library,stacks} from './site/layers.mjs';
import {Spectrum,BANDS,ROWS,centre} from './site/spectrum.mjs';
import {roster,first,total,bed,strip} from './site/looks.mjs';
test('forty original patterns keep to the palette and to the drum inputs',()=>{
 assert.equal(patterns.length,40);assert.equal(total,55);
 assert.equal(new Set(patterns.map(p=>p.name)).size,40);
 const count={bass:0,air:0,groove:0,break:0,drop:0};
 const layerNames=[...library.matchAll(/\n(?:float|vec2|vec3|vec4) (\w+)\(/g)].map(m=>m[1]);
 assert.ok(layerNames.length>=20);assert.equal(Object.keys(stacks).length,40);
 patterns.forEach((p,i)=>{
   assert.match(p.glsl,/vec3 scene\(vec2 p,vec2 uv\)\{/,p.name);
   for(const [open,shut] of ['{}','()'])assert.equal(p.glsl.split(open).length,p.glsl.split(shut).length,p.name+' is unbalanced');
   // Colour comes only from the shared palette. The one literal allowed is black.
   for(const literal of p.glsl.match(/vec3\([^)]*\)/g)||[])assert.equal(literal,'vec3(0.)',p.name+' uses '+literal);
   assert.match(p.glsl,/\b(RED|GOLD|IVORY|fire\(|bone\()/,p.name);
   // Every look answers the kick, and none reads a texture.
   assert.match(p.glsl,/\bkick\b/,p.name+' ignores the kick');
   assert.doesNotMatch(p.glsl,/texture|sampler/);
   assert.ok([0,1,12].includes(p.bed));assert.ok(p.modes.length>=1);
   for(const m of p.modes)count[m]++;
   // Over its base drawing every pattern stacks five or more library layers,
   // one of them driven by the live spectrum or waveform, and keeps a frame trail.
   const [tail,stack]=stacks[p.name];
   const used=new Set([...stack.matchAll(/\b(\w+)\(/g)].map(m=>m[1]).filter(f=>layerNames.includes(f)));
   assert.ok(used.size>=5,p.name+' stacks only '+used.size+' layers');
   assert.ok(['crown','ledbars','scopeline','scopering'].some(f=>used.has(f)),p.name+' has no spectrum layer');
   assert.ok(['shock','burst','sides'].some(f=>used.has(f)),p.name+' has no drum accent');
   for(const literal of stack.match(/vec3\([^)]*\)/g)||[])assert.equal(literal,'vec3(0.)',p.name+' stack uses '+literal);
   assert.ok(tail[2]>0&&tail[2]<1);assert.deepEqual(trail(i),tail);
   const text=source(i);
   assert.ok(text.startsWith(prelude)&&text.endsWith(epilogue)&&text.includes(p.glsl)&&text.includes(stack)&&text.includes(library));
   for(const [open,shut] of ['{}','()'])assert.equal(text.split(open).length,text.split(shut).length,p.name+' source is unbalanced');
 });
 for(const m in count)assert.ok(count[m]>=10,m+' has '+count[m]);
 assert.ok(patterns.filter(p=>p.goat).length>=16);
 const html=fs.readFileSync('index.html','utf8');
 assert.match(html,/Laser Fan/);assert.match(html,/Seigaiha/);
 assert.match(html,/window\.LOGO=\{"w":\d+,"h":640,"data":"/);
});
test('the automatic show runs through every pattern before one returns, each under a fitting hero',()=>{
 for(const mode of ['bass','air','groove','break','drop'])for(let look=0;look<20;look++){
   const list=roster(mode,look),hero=heroes[look];
   assert.equal(new Set(list).size,list.length);
   if(hero==='dragon')assert.deepEqual([...list].sort((a,b)=>a-b),[0,1,12]);
   else{
     for(const id of [0,1,12])assert.ok(list.includes(id));
     assert.equal(list.length,43);
     // Under the goat the patterns that keep the centre calm come before all others.
     const calm=list.filter(id=>id>=first).map(id=>!!patterns[id-first].goat);
     if(heads.includes(hero))assert.ok(calm.lastIndexOf(true)<calm.indexOf(false));
     // Patterns made for this kind of passage come first.
     if(patterns[list[0]-first])assert.ok(patterns[list[0]-first].modes.includes(mode));
   }
 }
 assert.deepEqual(strip.slice(0,3),[0,1,12]);assert.equal(strip.length,43);
 assert.equal(bed(3),3);assert.equal(bed(first),patterns[0].bed);
 const demo=new Demo();demo.bpm=128;
 const c=new Conductor(),seq=[];let scene=0,serial;
 for(let i=0;i<60*60*22;i++){
   const cue=c.step({dt:1/60,bpm:128,beat:demo.b,signal:demoMix(demo.b,demo.update(1/60)),auto:true,scene,bars:0,threshold:52,artist:true,roster});
   if(cue.change!==undefined){scene=cue.change;seq.push([cue.look,scene]);if(serial!==undefined)assert.equal(cue.look,serial+1);serial=cue.look}
 }
 const shown=seq.map(s=>s[1]).filter(id=>id>=first);
 assert.equal(new Set(shown.slice(0,40)).size,40);
 for(const [look,id] of seq){
   const hero=heroes[look%20];
   if(hero==='dragon')assert.ok(id<first);
 }
 // A look chosen by hand is numbered too.
 const manual=new Conductor(),at=k=>manual.step({dt:1/60,bpm:120,beat:k/30,signal:low,auto:false,scene:k<30?0:20,bars:0,threshold:52}).look;
 let n=0;for(let k=0;k<60;k++)n=at(k);
 assert.equal(n,1);
});
test('the spectrum texture carries bands, their history, falling peaks and the waveform',()=>{
 const ears=new Spectrum(),binHz=48000/2048,db=new Float32Array(1024).fill(-120);
 // One strong tone at 100 Hz and a weaker one at 4 kHz.
 db[Math.round(100/binHz)]=-20;db[Math.round(4000/binHz)]=-45;
 const wave=Float32Array.from({length:2048},(_,i)=>.5*Math.sin(i/9));
 let data;
 for(let i=0;i<12;i++)data=ears.fromAudio(db,binHz,wave).step(1/60);
 assert.equal(data.length,BANDS*ROWS*4);
 const band=hz=>{let best=0;for(let i=0;i<BANDS;i++)if(Math.abs(centre(i)-hz)<Math.abs(centre(best)-hz))best=i;return best};
 const low=band(100),high=band(4000),empty=band(900);
 assert.ok(data[low*4]>200);assert.ok(data[high*4]>40);assert.ok(data[empty*4]<12);
 // Earlier rows hold what the first row held before.
 assert.ok(data[(3*BANDS+low)*4]>100);
 assert.ok(new Set(Array.from({length:2*BANDS},(_,i)=>data[i*4+2])).size>20,'the waveform is written');
 // After the tone stops the band falls at once. Its peak mark holds, then falls.
 db.fill(-120);
 for(let i=0;i<6;i++)data=ears.fromAudio(db,binHz,wave).step(1/60);
 assert.ok(data[low*4]<120);assert.ok(data[low*4+1]>200);
 for(let i=0;i<70;i++)data=ears.fromAudio(db,binHz,wave).step(1/60);
 assert.ok(data[low*4+1]<60);
 // The silent demo puts the kick in the bass, the clap in the middle and the hats on top.
 const demo=new Spectrum(),hit=(punch,snap,tick)=>demo.fromDrums({bass:.4,mid:.3},{punch,snap,tick},1.3).step(1/30);
 let d=hit(1,0,0);assert.ok(d[2*4]>d[40*4]+60);
 d=new Spectrum().fromDrums({bass:0,mid:0},{punch:0,snap:1,tick:0},1.3).step(1/30);assert.ok(d[34*4]>d[4*4]+40);
 d=new Spectrum().fromDrums({bass:0,mid:0},{punch:0,snap:0,tick:1},1.3).step(1/30);assert.ok(d[56*4]>d[20*4]+40);
});
