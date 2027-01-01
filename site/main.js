import {catalog} from './sources.js';
import {readOBJ} from './local-model.mjs';
import {partner,Pairing,world,clubPercent,rotation} from './arrange.mjs';
import {Director} from './drift/director.js';
import {Conductor,demoMix} from './mix.mjs';
import {Transients,demoHits} from './hits.mjs';
import {Spectrum} from './spectrum.mjs';
import {artists,score,sketch,credits,waveform} from './artists.js';
import {patterns} from './patterns.mjs';
import {first,bed,strip,roster,isPattern} from './looks.mjs';
import {openWall,closeWall,wallOpen} from './wall.js';
import {Stage,scenes as lunar,swatch} from './visuals.js';
import QRCode from 'qrcode/lib/core/qrcode.js';
const $=id=>document.getElementById(id);
const icons={
  library:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  full:'M4 9V4h5 M15 4h5v5 M20 15v5h-5 M9 20H4v-5',
  restore:'M9 4v5H4 M20 9h-5V4 M15 20v-5h5 M4 15h5v5',
  settings:'M3 6h3m4 0h11M3 12h10m4 0h4M3 18h5m4 0h9M10 6a2 2 0 1 0-4 0 2 2 0 1 0 4 0M17 12a2 2 0 1 0-4 0 2 2 0 1 0 4 0M12 18a2 2 0 1 0-4 0 2 2 0 1 0 4 0',
  down:'M5 9l7 7 7-7',prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',
  wave:'M3 10v4M7.5 6v12M12 3v18M16.5 8v8M21 10v4',
  mic:'M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0zM5 10v1a7 7 0 0 0 14 0v-1M12 18v4',
  speaker:'M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11',
  file:'M10 16V5l10-2v12M10 17a3.4 2.8 0 1 1-6.8 0 3.4 2.8 0 1 1 6.8 0M20 15a3.4 2.8 0 1 1-6.8 0 3.4 2.8 0 1 1 6.8 0',
  pause:'M7 5h3v14H7z M14 5h3v14h-3z',play:'M7 4l13 8-13 8z',
  spark:'M9 4q0 8 8 9-8 1-8 9-1-8-8-9 7-1 8-9ZM19 2v6M16 5h6',
  close:'M6 6l12 12M18 6 6 18'
};
function icon(el,k){el.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="'+(['play','pause'].includes(k)?'currentColor':'none')+'"><path d="'+icons[k]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(el=>icon(el,el.dataset.icon));
let noticeTimer;
function note(msg){$('notice').textContent=msg;$('notice').hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').hidden=true,3000)}
function close(){
  document.querySelectorAll('aside').forEach(a=>a.hidden=true);
  document.querySelectorAll('[aria-expanded]').forEach(b=>b.setAttribute('aria-expanded','false'))
}
document.querySelectorAll('[aria-controls]').forEach(b=>{
 const panel=$(b.getAttribute('aria-controls'));
 const x=document.createElement('button');x.className='close';x.ariaLabel='Close';icon(x,'close');x.onclick=close;panel.querySelector('h2').append(x);
 b.onclick=()=>{const open=panel.hidden;close();if(open){panel.hidden=false;b.setAttribute('aria-expanded','true');wake()}}
});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('aside,[aria-controls]'))close()});
const stageTemplate=$('stage').cloneNode(true);
const stage=new Stage($('stage'));
let out=null,projector=null,activeQr='';
const targets=()=>projector&&!out.closed?[stage,projector]:[stage];
const d=new Director();
Object.assign(d.s,{autopilot:false,hiRes:false,bpmAuto:false,backSpeed:1,backReact:1,fxaa:false});
d.bk.cur=d.slot('inferno');d.dp.cur=d.slot('tunnel');
let conductor=new Conductor(),cue={mode:'groove',shot:'portrait'};
const simulate=d.demo.update.bind(d.demo);
d.demo.update=dt=>{const f=simulate(dt);return demoMix(d.demo.b,f)};
let cut=0;
let running=true,auto=true,scene=0,burst=0,memeTime=0;
let t=0,beats=0,distance=0,quiet=0,dropCount=0;
// Drum hits come from the waveform. impact marks the instant of a cut.
let transients=null,lastDemoBeat=0,impact=0;
const ears=new Spectrum();
const drums={kick:false,snare:false,hat:false,punch:0,snap:0,tick:0};
function listen(dt){
 if(d.source==='demo'){demoHits(d.demo.b,lastDemoBeat,drums,dt);lastDemoBeat=d.demo.b;return drums}
 const wave=d.audio.wave();
 if(!wave)return demoHits(0,0,drums,dt);
 if(!transients||transients.rate!==wave.rate)transients=new Transients(wave.rate);
 return transients.feed(wave.samples,wave.fresh,dt)
}
const pairing=new Pairing();let counterpoint=partner(0);
const deck=$('deck');
if(!$('concert').getContext('webgl2',{alpha:false,antialias:false})){
 deck.options[0].disabled=true;deck.value='lunar';note('Artist set needs WebGL 2. Using Lunar set.')
}
// The Artist set holds the fifteen fluids followed by the forty original patterns.
const bank=artists.concat(patterns.map(p=>[p.name,p.bed===1?'#ff3a24':p.bed===12?'#e9e2cf':'#ffb347']));
let artist=deck.value==='artist',scenes=artist?bank:lunar;
// Locked world: the automatic show stays on three fluids and one shared palette.
const locked=()=>artist&&$('world').value==='locked';
const frequency=$('clubFrequency');
frequency.value=clubPercent(d.s.clubFrequency);
let cycle=rotation(+frequency.value);
const showRoster=(mode,look)=>roster(mode,look,cycle);
function frequencyLabel(){
 const percent=+frequency.value;
 $('clubValue').textContent=percent+'%';
 $('clubHint').textContent=percent?percent/5+' of 20 scenes in Auto mix':'Off in Auto mix';
 $('clubAuto').hidden=locked()&&auto&&$('fusion').checked&&$('subject').value==='auto'
}
frequency.oninput=()=>{
 cycle=rotation(+frequency.value);
 d.set('clubFrequency',+frequency.value);
 frequencyLabel()
};
$('clubAuto').onclick=()=>{
 $('world').value='locked';
 if(location.hash==='#auto')deepLink();
 else location.hash='#auto'
};
frequencyLabel();
for(const key of ['shaders','meme','scroll','showTitle','name'])$(key).closest('label').classList.add('lunar-only');
let weights=scenes.map((_,i)=>+(i===0)),start=weights,transition=1,duration=1;
const pad=i=>String(i+1).padStart(2,'0');
let gallery,buttons;
function buildTiles(){
 document.body.classList.toggle('artist',artist);
 $('signalLabel').textContent=artist?'Flow depth':'Signal glitch';
 $('scenes').replaceChildren();$('gallery').replaceChildren();
 const paint=artist?(c,i)=>isPattern(i)?sketch(c,i-first):score(c,i):swatch;
 gallery=scenes.map(([name,color],i)=>{
 const b=document.createElement('button'),c=document.createElement('canvas');
 b.style.setProperty('--tint',color);b.ariaLabel='Open '+name;
 paint(c,i);b.append(c,pad(i)+'  '+name);b.onclick=()=>{change(i);close();wake()};
 if(artist){
   b.title=credits(i);const author=document.createElement('small');
   author.textContent=b.title.split(' - ')[0];b.append(author)
 }
 $('gallery').append(b);return b
});
buttons=scenes.map(([name,color],i)=>{
 const b=document.createElement('button');b.className='tile';b.dataset.name=name;b.ariaLabel=name;
 b.style.setProperty('--tint',color);const c=document.createElement('canvas');paint(c,i);b.append(c);
 $('scenes').append(b);b.onclick=()=>change(i);return b
});
}
buildTiles();
deck.onchange=()=>{
 artist=deck.value==='artist';scenes=artist?bank:lunar;
 conductor=new Conductor();cue={mode:'groove',shot:'portrait'};
 scene=0;memeTime=0;transition=1;burst=0;
 weights=start=scenes.map((_,i)=>+(i===0));
 buildTiles();label();frequencyLabel();deck.blur();
 if(!running)render(performance.now(),true)
};
$('fusion').onchange=()=>{label();frequencyLabel();$('subject').disabled=!$('fusion').checked};
$('subject').onchange=()=>{frequencyLabel();$('subject').blur();if(!running)render(performance.now(),true)};
function pairLabel(){
 const fusion=artist&&$('fusion').checked;
 const fluid=artist&&!isPattern(scene);
 $('scene').title=$('credit').textContent=artist?credits(scene)+(fusion&&fluid?'  ×  '+credits(counterpoint):''):'';
 $('pair').textContent=fusion?(fluid?'× '+artists[counterpoint][0]:'Original pattern'):'';
 $('pair').hidden=!fusion;
}
function label(){
 if(artist&&!isPattern(scene))counterpoint=pairing.update(bed(scene),cue,auto,0,d.clock.bpm);
 // The strip shows one page of five. The locked world lists its three fluids, then the patterns.
 const list=locked()?strip:scenes.map((_,i)=>i),page=Math.floor(Math.max(0,list.indexOf(scene))/5);
 pairLabel();
 buttons.forEach((b,j)=>{
   const at=list.indexOf(j);
   b.hidden=at<0?j!==scene:Math.floor(at/5)!==page;
   gallery[j].classList.toggle('out',at<0);
   for(const tile of [b,gallery[j]])tile.setAttribute('aria-pressed',String(scene===j))
 });
 $('number').textContent=pad(scene)+' / '+scenes.length;$('scene').textContent=scenes[scene][0]
}
label();
function change(i,n=.1,manual=true){
 i=(i+scenes.length)%scenes.length;
 if(manual){conductor.since=0;memeTime=0}
 if(i===scene)return;
 cut=cue.hit?2:cue.mode==='air'?0:(cut+1)%3;
 start=weights.slice();scene=i;transition=0;duration=n;impact=1;
 if(manual){conductor.resetShot();cue.shot='portrait'}
 label();
 if(!running){transition=1;weights=weights.map((_,k)=>+(k===scene));d.bk.prev=null;d.bk.p=1;d.frame=null;render(performance.now(),true)}
}
function stepScene(n){
 if(!locked())return change(scene+n);
 const i=strip.indexOf(scene);
 change(strip[(Math.max(i,n>0?-1:0)+n+strip.length)%strip.length])
}
$('prev').onclick=()=>stepScene(-1);$('next').onclick=()=>stepScene(1);
$('world').onchange=()=>{label();frequencyLabel();$('world').blur()};
$('auto').onclick=()=>{auto=!auto;$('auto').setAttribute('aria-checked',String(auto));conductor.since=0;frequencyLabel()};
function meme(){if(artist)return;memeTime=7;burst=.7}
d.onBar=()=>{};
// DRIFT handles tempo lock. The live mixer detects the first returning kick independently.
function conduct(f,dt){
 const signal=d.source==='demo'?d.demo.out:d.an.out;
 cue=conductor.step({dt,bpm:d.clock.bpm,beat:f.beats,signal,auto,scene,artist,
   bars:+$('length').value,threshold:+$('threshold').value,blackout:$('blackout').checked,roster:locked()?showRoster:null,strike:f.drum.kick});
 if(cue.hit){
   burst=1;
   if(!artist&&auto&&$('meme').checked&&++dropCount%3===0)meme()
 }
 if(cue.change!==undefined)change(cue.change,.1,false);

}
function run(on){
 running=on;
 if(d.audio.el){
   if(on)d.audio.el.play().catch(()=>{if(d.source==='file')note('Cannot play this file. Choose another audio track.')});
   else d.audio.el.pause()
 }
 d.last=0;d.lastKickT=performance.now()/1000;d.clock.on=[];
 icon($('play'),on?'pause':'play');$('play').ariaLabel=on?'Pause':'Play';
 $('play').title=(on?'Pause':'Play')+' (Space)'
}
$('play').onclick=()=>run(!running);
function sourceChanged(){
 const demo=d.source==='demo',dev=d.source==='input',sys=d.source==='system';
 $('sourceName').textContent=demo?'Demo beat':dev?'Line / Mic':d.audio.label;
 $('source').title=d.audio.label||'Select audio source';
 ['demo','mic','system','file'].forEach((id,i)=>$(id).classList.toggle('selected',[demo,dev,sys,d.source==='file'][i]));
 $('deviceRow').hidden=!dev;
 $('audioHint').textContent=demo?'Silent tempo preview. Choose System audio to follow this computer, connect a mixer or drop an audio file.':dev?'Listening locally · '+d.audio.label:sys?'Following the sound of this computer. Only analysed here, never recorded or played back.':'Looping · '+d.audio.label;
 d.clock.beats=d.demo.b=0;d.clock.on=[];d.state='groove';d.pendingDrop=0;d.lastBar=0;
 d.s.bpmAuto=!demo&&$('detect').checked;
 if($('detect').checked)d.clock.bpm=d.demo.bpm=128;
 $('rate').value=Math.round(d.clock.bpm);
 conductor=new Conductor();transients=null;quiet=0;run(true);close()
}
$('demo').onclick=()=>{d.useDemo();sourceChanged()};
async function connect(id){
 $('mic').disabled=true;
 try{
  if(!navigator.mediaDevices?.getUserMedia)throw Error('unsupported');
  await d.useInput(id);sourceChanged();
  const stream=d.audio.stream;
  stream.getAudioTracks()[0].onended=()=>{if(stream===d.audio.stream){$('demo').click();note('Input disconnected. Using demo beat.')}};
  const list=await d.audio.devices();$('device').replaceChildren();
  list.forEach((dev,i)=>$('device').add(new Option(dev.label||'Input '+(i+1),dev.deviceId)));
  $('device').value=id||stream.getAudioTracks()[0].getSettings().deviceId||'default';
 }catch(e){note(e.name==='NotAllowedError'?'Microphone blocked. Allow audio input in browser settings.':'No audio input available. Try a file or another device.')}
 finally{$('mic').disabled=false}
}
$('mic').onclick=()=>connect();$('device').onchange=e=>connect(e.target.value);
// System audio: the browser's share dialog supplies the sound of the whole computer.
async function followSystem(){
 $('system').disabled=true;
 try{
  await d.useSystem();sourceChanged();
  const stream=d.audio.stream;
  stream.getAudioTracks()[0].onended=()=>{if(stream===d.audio.stream){$('demo').click();note('System audio sharing stopped. Using demo beat.')}};
 }catch(e){
  note(e.message==='no-audio'?'No sound was shared. Pick Entire screen and switch on Also share system audio.':
   e.name==='NotAllowedError'?'System audio was not shared. Still using '+$('sourceName').textContent+'.':
   'System audio is not available here. Use Chrome or Edge on this computer.')
 }
 finally{$('system').disabled=false}
}
$('system').onclick=followSystem;
let customModel=null;
async function loadModel(file){
 try{
   if(!file)return;
   if(file.size>64000000)throw Error('Choose an OBJ smaller than 64 MB');
   customModel=readOBJ(await file.text());
   $('subject').querySelector('[value=statue]').hidden=false;
   $('fusion').checked=true;$('fusion').onchange();$('subject').value='statue';
   $('modelName').textContent=file.name+' · '+customModel.idx.length/3+' triangles';
   $('resetModel').hidden=false;close();$('subject').onchange();note('Model ready · Auto mix includes this model')
 }catch(e){note(e.message)}
}
$('modelButton').onclick=()=>$('modelFile').click();
$('modelFile').onchange=e=>{loadModel(e.target.files[0]);e.target.value=''};
$('resetModel').onclick=()=>{
 customModel=null;$('modelName').textContent='Optional local mesh';
 $('resetModel').hidden=true;$('subject').querySelector('[value=statue]').hidden=true;if($('subject').value==='statue')$('subject').value='scroll';$('subject').onchange()
};
function file(f){
 if(!f)return;
 if(/\.obj$/i.test(f.name)&&artist)return loadModel(f);
 try{d.useFile(f);const el=d.audio.el;
 el.onerror=()=>{if(d.audio.el===el){$('demo').click();note('Unable to decode audio. Try a WAV or MP3 file.')}};
 sourceChanged()
 }catch{note('Could not open this audio file.')}
}
$('file').onclick=()=>$('track').click();$('track').onchange=e=>{file(e.target.files[0]);e.target.value=''};
$('monitor').onchange=()=>{
 d.audio.monitor=$('monitor').checked;
 if(d.source==='file'){
   const audio=d.audio;
   if(audio.monitor)audio.src.connect(audio.ctx.destination);
   else audio.src.disconnect(audio.ctx.destination)
 }
}
window.ondragover=e=>e.preventDefault();window.ondrop=e=>{e.preventDefault();file(e.dataTransfer.files[0])};
$('gain').value=d.s.inputGain;
$('gain').oninput=()=>{const gain=+$('gain').value;d.audio.setGainDb(gain);d.set('inputGain',gain);$('gainValue').textContent=gain+' dB'};
$('gain').oninput();
$('detect').onchange=()=>{d.s.bpmAuto=$('detect').checked&&d.source!=='demo'};
$('rate').onchange=()=>{d.setBpm(+$('rate').value||128);$('rate').value=d.clock.bpm;$('detect').checked=false;updateTempo()};
$('tap').onclick=()=>{d.s.bpmAuto=$('detect').checked=false;d.tap();$('rate').value=Math.round(d.clock.bpm);updateTempo()};
$('sync').onclick=()=>{d.syncPhrase();d.demo.b=d.clock.beats;conductor.since=0;note('Downbeat aligned')};
function updateTempo(){$('bpm').textContent=Math.round(d.clock.bpm);if(document.activeElement!==$('rate'))$('rate').value=Math.round(d.clock.bpm)}
$('signal').oninput=()=>$('signalValue').textContent=$('signal').value+'%';$('signal').oninput();
$('pointSize').oninput=()=>$('pointValue').textContent=$('pointSize').value+'%';$('pointSize').oninput();
$('intensity').oninput=()=>$('intensityValue').textContent=$('intensity').value+'%';$('intensity').oninput();
$('threshold').oninput=()=>$('gateValue').textContent=$('threshold').value+'%';$('threshold').oninput();
$('dynamics').oninput=()=>$('dynamicsValue').textContent=$('dynamics').value+'%';$('dynamics').oninput();
$('impact').oninput=()=>$('impactValue').textContent=$('impact').value+'%';$('impact').oninput();
function brand(){
 for(const target of targets()){
   const qr=target.el.querySelector('#qr');
   qr.hidden=!activeQr;
   if(activeQr)try{
     const grid=QRCode.create(activeQr,{errorCorrectionLevel:'M'}).modules;
     const n=grid.size+8;qr.width=qr.height=4*n;
     const c=qr.getContext('2d');c.scale(4,4);c.fillStyle='white';c.fillRect(0,0,n,n);c.fillStyle='black';
     for(let y=0;y<grid.size;y++)for(let x=0;x<grid.size;x++)if(grid.get(y,x))c.fillRect(x+4,y+4,1,1)
   }catch{qr.hidden=true;note('Please enter a shorter URL.')}
 }
}
$('url').onchange=()=>{
 const url=$('url').value.trim();
 if(url&&!/^https?:\/\//i.test(url)){note('Start the QR link with https://');return}
 activeQr=url;brand()
};
$('output').onclick=()=>{
 if(out&&!out.closed){out.focus();return}
 out=window.open('','goat-stage','popup,width=1200,height=750');
 if(!out){note('Allow pop-ups for the stage window.');return}
 const doc=out.document;
 doc.head.replaceChildren(...[...document.head.querySelectorAll('link,style')].map(el=>el.cloneNode(true)));
 doc.title='G.O.A.T. — Stage output';doc.body.className='clean';
 const el=stageTemplate.cloneNode(true);doc.body.replaceChildren(el);
 projector=new Stage(el);brand();close();
 doc.ondblclick=()=>doc.fullscreenElement?doc.exitFullscreen():doc.documentElement.requestFullscreen();
 out.onpagehide=()=>{projector=null;out=null;moveLoop()};note('Stage open. Double-click its image for fullscreen.')
};
window.addEventListener('pagehide',()=>{d.audio.stop();if(out&&!out.closed)out.close()});
let hideTimer;
const clean=()=>document.body.classList.contains('clean');
function wake(e){
 if(!clean())return;
 // On the output view a mouse never brings the controls back. Esc or H does.
 if(e instanceof Event&&e.pointerType!=='touch'&&!document.body.classList.contains('awake'))return;
 document.body.classList.add('awake');clearTimeout(hideTimer);
 hideTimer=setTimeout(()=>{if(!document.querySelector('aside:not([hidden])'))document.body.classList.remove('awake')},2400)
}
function setClean(on){
 close();document.body.classList.remove('awake');document.body.classList.toggle('clean',on);
 const whole=!!document.fullscreenElement;
 icon($('full'),whole?'restore':'full');$('full').ariaLabel=whole?'Exit fullscreen':'Fullscreen';
 $('full').title=whole?'Exit fullscreen (F)':'Fullscreen (F)';
}
$('full').onclick=async()=>{
 if(document.fullscreenElement){await document.exitFullscreen();return}
 setClean(true);
 try{await document.documentElement.requestFullscreen()}catch{note('Stage view · Press H to return')}
};
document.onfullscreenchange=()=>setClean(!!document.fullscreenElement);
$('stage').ondblclick=()=>$('full').click();
document.addEventListener('pointermove',wake);
$('stage').addEventListener('pointerdown',wake);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(wallOpen())closeWall();else if(document.querySelector('aside:not([hidden])')){close();wake()}else if(clean())setClean(false);return}
 if(e.target.matches('input,select,textarea')||e.ctrlKey||e.metaKey||e.altKey)return;
 const k=e.key.toLowerCase();
 const action={' ':'play',a:'auto',arrowleft:'prev',arrowright:'next',s:'tune',r:'references',g:'library',f:'full'}[k];
 if(action){e.preventDefault();if(!e.repeat)$(action).click()}
 if(e.shiftKey&&/^Digit[1-5]$/.test(e.code))change(9+Number(e.code.slice(-1)));
 else if(/^[0-9]$/.test(k))change((+k||10)-1);
 if(k==='m')meme();
 if(k==='h')document.fullscreenElement?document.exitFullscreen():setClean(!clean())
});
let last=0,lastUI=0;
const meter=[...document.querySelectorAll('.meter b')];
function render(now,refresh=false){
 const dt=last?Math.min(.5,Math.max(0,(now-last)/1000)):.016;last=now;
 const frame=refresh&&d.frame?d.frame:d.tick(now);
 const drum=refresh?drums:listen(dt);
 // The kick envelope follows the waveform detector, which hears the drum sooner than the spectrum.
 const f={...frame,kick:Math.max(frame.kick,drum.punch),punch:drum.punch,snap:drum.snap,tick:drum.tick,drum};
 // The spectrum and waveform go to the shaders as a small texture.
 if(!refresh){
   const live=d.source!=='demo'&&d.audio.kind!=='none'&&d.audio.freq;
   (live?ears.fromAudio(d.audio.freq,d.audio.binHz,d.audio.time):ears.fromDrums(f,drum,now/1000)).step(dt)
 }
 const silent=d.source!=='demo'&&cue.mode==='idle';
 quiet=silent?quiet+dt:0;
 const sp=+$('intensity').value/100;
 if(!refresh){
   const step=dt*d.clock.bpm/60;
   beats+=step;conduct(f,dt);
   transition=Math.min(1,transition+step/duration);
   const u=transition*transition*(3-2*transition);
   weights=start.map((v,i)=>v*(1-u)+u*+(i===scene));
   t+=dt*(.52+sp*(.64*f.energy+1.03*f.bass+1.75*f.kick+f.high))*(quiet>2?.25:1);
   distance+=step*(17+f.bass*23)*sp;
   burst*=Math.exp(-dt*2.65);memeTime-=step;impact*=Math.exp(-step*4.5)
 }
 const hero=$('name').value.trim()||'YEAR OF THE GOAT';
 const title=memeTime>0?(memeTime>4?"THAT’S WHY HE’S":'THE G.O.A.T.'):hero;
 if(artist&&!refresh&&!isPattern(scene)){
   const partnerId=pairing.update(bed(scene),cue,auto,dt,d.clock.bpm);
   if(counterpoint!==partnerId){counterpoint=partnerId;pairLabel()}
 }
 // Dynamics at 0% keeps the picture fully lit. At 100% it follows the energy ladder.
 const level=1-(+$('dynamics').value/100)*(1-(cue.energy??1));
 const m={shared:{},t,level,impact,spectrum:ears.data,force:+$('impact').value/100,world:locked(),heroes:cycle,artist,dt,refresh,model:customModel,subject:$('subject').value,counterpoint,bpm:d.clock.bpm,fusion:$('fusion').checked,segue:duration*60/d.clock.bpm,
   audioLevels:artist?waveform(d.source==='demo'?null:d.audio,f,t):null,form:$('form').value,weights,scene,cut,amount:Math.sin(Math.PI*transition)**2,signalMix:+$('signal').value/100,fine:+$('pointSize').value/100,speed:sp,burst:sp*(burst+.3*Math.sin(transition*Math.PI)+.008*f.kick),hero,title,
   cue,meme:memeTime>0,beat:f.beats,camera:$('camera').checked&&memeTime<=0,
   hasTitle:$('showTitle').checked,shaders:$('shaders').checked,
   crawl:$('scroll').checked&&(transition<1||memeTime>0||weights[13]>.65||beats%64>48),distance};
 for(const target of targets())target.draw(f,m);
 if(now-lastUI>65){
   updateTempo();lastUI=now;
   $('number').textContent=pad(scene)+' / '+({bass:'BASS',air:'HIGHS',groove:'GROOVE',break:'BREAK',drop:'DROP',idle:'IDLE'})[cue.mode];
   [f.mid,f.bass,f.kick+.22,f.high+.28,f.mid*.7].forEach((v,i)=>meter[i].style.transform='scaleY('+Math.min(1,.13+v)+')');
   $('db').textContent=d.level< -99?'—':Math.round(d.level)+' dB';
   $('levels').lastElementChild.firstElementChild.style.width=Math.min(100,Math.max(0,(d.level+80)*1.25))+'%';
   if(d.source==='input'||d.source==='system')$('sourceName').textContent=quiet>2?'No signal':d.source==='input'?'Line / Mic':'System audio'
 }
}
// Use one monotonic time origin even if a secondary display takes over the frame pump.
let raf=0,host=window;
function loop(){
 if(running)render(performance.now());
 raf=host.requestAnimationFrame(loop)
}
function moveLoop(){
 if(!host.closed)host.cancelAnimationFrame(raf);
 host=out&&!out.closed&&document.hidden?out:window;
 raf=host.requestAnimationFrame(loop)
}
document.addEventListener('visibilitychange',moveLoop);
new ResizeObserver(()=>{if(!running)render(performance.now(),true)}).observe(stage.el);
$('settings').addEventListener('input',()=>{if(!running)render(performance.now(),true)});
catalog($('sourceList'));
function deepLink(){
 const key=location.hash.slice(1);
 if(key==='sources'){
   close();$('sources').hidden=false;$('references').setAttribute('aria-expanded','true');wake();return
 }
 // #patterns opens the wall of all forty. #pattern-7 puts one of them on the stage.
 if(key==='patterns'){close();openWall(i=>{location.hash='#pattern-'+(i+1)});return}
 closeWall();
 const solo=/^pattern-(\d{1,2})$/.exec(key),own=solo&&+solo[1]>=1&&+solo[1]<=patterns.length;
 const pick=/^(artist|lunar)-(1[0-5]|[1-9])$/.exec(key);
 if(!pick&&!own&&!['goat','ram','ink','auto','show','logo','club'].includes(key))return;
 const show=key==='show';
 close();
 // #show opens straight into the output view with no controls on screen.
 if(show)setClean(true);
 else{if(clean()&&!document.fullscreenElement)setClean(false);wake()}
 const bank=pick?.[1]||'artist';
 if(deck.value!==bank){deck.value=bank;deck.onchange()}
 if(auto!==(key==='auto'||show))$('auto').click();
 $('fusion').checked=!pick;$('fusion').onchange();
 $('subject').value=own?'fluid':({ink:'scroll',goat:'goat',ram:'ram',logo:'logo',club:'club'})[key]||'auto';
 if(own){$('world').value='locked';change(first+Number(solo[1])-1)}
 if(key==='goat')$('form').value='ritual';
 if(pick)change(Number(pick[2])-1);
 if(key==='auto'||show)change(0);
 $('subject').onchange()
}
window.addEventListener('hashchange',deepLink);
$('sourceList').addEventListener('click',e=>{
 if(e.target.hash&&e.target.hash===location.hash)deepLink()
});
deepLink();
moveLoop()
