// Phrase clock and hysteretic gates for live input. Time values below are in beats.
const clamp = x=>Math.max(0,Math.min(1,x));
const ease = x=>clamp(x)**2*(3-2*clamp(x));
// A look holds for one bar and a drop cuts on every beat. Heroes change with
// the four-bar phrase, so the figure stays while the picture behind it cuts.
const hold = {air:2,bass:4,groove:4,break:8,drop:1};
export const DROP=16,PHRASE=16;
// Energy ladder, 0 black to 1 full. Each musical state has its own rung.
const rung = {groove:.8,air:.76,bass:.9,break:.8,drop:1};
const choose = {
  bass:[1,14,7,3,0,11,2,10],air:[4,2,13,5,14,10,6,12],groove:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14],
  break:[9,12,8,6,5,7],drop:[11,0,1,10,3,14,4,13]
};
// Indices correspond to the artist deck. Prefer sparks and fissures at the drop,
// suspended sheets during a breakdown, and fine thread work over treble.
const artistOrder={
 groove:choose.groove,bass:[1,3,8,9,7,0,13],air:[4,2,6,10,14,7,12],
 break:[12,5,13,0,2,3],drop:[12,1,0,3,9,7,8,14,4,5,6,2,13,10,11]
};
const cuts = {
  bass:['lunge','portrait','eyes','triptych','lunge','wide'],
  air:['triptych','wide','track','eyes','dolly','triptych'],
  groove:['dolly','lunge','track','eyes','wide','triptych'],
  break:['dolly','wide','track'],drop:['eyes','triptych','lunge']
};
export class Conductor {
 constructor(){
  this.since=0;this.shotAge=0;this.shot='portrait';this.last=-1;this.low=0;this.high=0;
  this.silence=0;this.withoutBass=0;this.cool=0;this.shots=0;
  this.mode='groove';this.pending='';this.hold=0;this.established=false;this.liveBeats=0;
  this.drop=0;this.edge=0;this.recent=[0];this.played=new Set([0]);this.floor=.22;this.lastLow=0;this.serial=0;
  this.energy=.8;this.origin=0;this.breakAt=0;this.looks=0;this.phrase=0;this.phraseAge=0;
 }
 resetShot(kind='portrait'){this.since=0;this.shot=kind;this.shotAge=0}
 step({dt,bpm,signal:f,beat=0,scene,auto,bars,threshold,artist=false,blackout=true,roster=null,strike=false}){
   const step=dt*bpm/60;
   // Number the looks. A scene chosen by hand counts as a new one.
   if(this.seen===undefined)this.seen=scene;
   else if(scene!==this.seen){this.seen=scene;this.looks++;this.phrase++;this.phraseAge=0}
   const quiet=Math.max(f.level,f.midDb??-180,f.highDb??-180,f.subDb??-180,f.lowDb??-180)< -69 && (f.peakDb??-180)<-58;
   this.silence=quiet?this.silence+step:0;
   this.cool=Math.max(0,this.cool-step);
   this.drop=Math.max(0,this.drop-step);
   this.edge*=Math.exp(-dt*9);
   if(this.silence>3){
     this.established=false;this.liveBeats=0;this.withoutBass=0;
     this.mode='idle';this.low=this.high=0;
     // Standby glow between tracks instead of a dead or a fully lit screen.
     this.energy+=(.3-this.energy)*(1-Math.exp(-step/4));
     return {mode:'idle',shot:'portrait',power:0,energy:this.energy,look:this.looks,phrase:this.phrase};
   }
   this.since+=step;this.shotAge+=step;this.phraseAge+=step;
   if(!quiet)this.liveBeats+=step;
   const bass=quiet?0:Math.max(f.sub,f.low*.62);
   const air=quiet?0:f.high;
   // DRIFT already tracks a six-second peak for each band. Reject faint bleed
   // from laptops and floor noise before comparing the normalized envelopes.
   const gate=threshold/100;
   const lowPass=f.lowDb===undefined||Math.max(f.lowDb,f.subDb)>Math.max(-69,f.level-14);
   const highPass=f.highDb===undefined||f.highDb>Math.max(-74,f.level-26);
   const low=lowPass?bass:0,high=highPass?air:0;
   const attack=low>Math.max(gate,.16+this.floor*1.28)&&(f.onset||this.lastLow<gate*.6);
   this.floor+=(low-this.floor)*(1-Math.exp(-dt/3.2));
   this.low+=(low-this.low)*(1-Math.exp(-dt/.43));
   this.high+=(high-this.high)*(1-Math.exp(-dt/.31));
   this.lastLow=low;
   const hit=attack&&this.withoutBass>=4&&this.cool<=0&&this.established;
   if(low>gate*.68&&(this.withoutBass<4||attack||low>gate)){
     // The beat after the last bass frame is where a break begins on the grid.
     this.established=true;this.withoutBass=0;this.breakAt=Math.ceil(beat-.1)
   }
   else this.withoutBass+=step;
   if(attack)this.edge=1;
   if(hit){this.drop=DROP;this.cool=DROP+8;this.mode='drop';this.origin=Math.round(beat)}
   const next=this.drop>0?'drop':
     this.high>Math.max(gate*.49,this.low*1.18)?'air':
     this.withoutBass>3?'break':
     this.low>Math.max(gate*.5,this.high*1.35)?'bass':'groove';
   if(next!==this.pending){this.hold=0;this.pending=next}
   else this.hold+=step;
   if(this.hold>.65||this.mode==='idle')this.mode=next;
   const mode=this.mode;
   const boundary=Math.floor(beat+.015);
   const tick=boundary>this.last;this.last=boundary;
   let change,cut=false;
   // Energy ladder. Losing the bass strips the image back within a bar.
   // Silence, or the last beat of each four-bar block of a break, goes to
   // black so that the returning kick lands on an empty screen.
   const away=this.withoutBass,lift=ease((away-1.5)/2.5);
   const stale=clamp((away-64)/64); // a long passage without bass is not a break
   const sparse=(.14+.2*this.high)*(1-stale)+.62*stale;
   let target=(rung[mode]||.8)*(1-lift)+sparse*lift;
   if(blackout&&this.established&&away>=4&&away<64){
     const tail=(beat-this.breakAt)%16;
     if(tail>=15)target*=1-ease((tail-15)*2);
   }
   if(quiet)target=0;
   if(hit)this.energy=1;
   const rate=target>this.energy?(target-this.energy>.3?.08:.6):target<.02?.12:1.2;
   this.energy+=(target-this.energy)*(1-Math.exp(-step/rate));
   // Looks change on four-bar boundaries counted from the last drop.
   const length=bars*4||hold[mode];
   const quantum=Math.min(16,length);
   // The cut lands on a real kick within a quarter beat of the boundary.
   // Without one, as in a break, it follows a quarter beat late.
   const pos=((beat-this.origin)%quantum+quantum)%quantum;
   const onKick=strike&&(pos<.25||pos>quantum-.25),late=pos>=.25&&pos<.75;
   if(auto&&(hit||this.since>=length-Math.min(.45,length*.2)&&(onKick||late))){
     // Use the strongest musical fit that hasn't already played this round.
     // A roster limits the rotation to the looks of the locked world.
     this.played.add(scene);
     // The phrase the next look belongs to decides which hero it has to suit.
     const turn=hit||this.phraseAge>=PHRASE-.5;
     if(turn){this.phrase++;this.phraseAge=0}
     // It is either a list, or a function that ranks the candidates for the next look.
     const pool=typeof roster==='function'?roster(mode,this.looks+1):
       (artist?artistOrder:choose)[mode].concat(choose.groove).filter(id=>!roster||roster.includes(id));
     if(pool.every(id=>this.played.has(id)))for(const id of new Set(pool))this.played.delete(id);
     const memory=this.recent.slice(0,Math.max(1,Math.min(4,new Set(pool).size-1)));
     const fresh=id=>id!==scene&&!memory.includes(id);
     change=pool.find(id=>fresh(id)&&!this.played.has(id));
     if(change===undefined)change=pool.find(fresh);
     if(change!==undefined){
       this.seen=change;this.looks++;
       this.played.add(change);
       this.recent=[change,...this.recent.slice(0,3)];
     }
     this.since=0;
   }
   const spacing=mode==='air'?4:mode==='break'?16:8;
   if(hit||change!==undefined||tick&&boundary%spacing===0&&this.shotAge>spacing-.5){
     const list=cuts[mode];
     let newShot=hit?'eyes':list[this.shots++%list.length];
     if(newShot===this.shot)newShot=list[this.shots++%list.length];
     this.shot=newShot;this.shotAge=0;cut=true;this.serial++;
   }
   return {change,cut,mode,hit,shot:this.shot,shotAge:this.shotAge,serial:this.serial,
    power:clamp((this.low+this.high)*1.5),attack:this.edge,drop:this.drop,energy:this.energy,look:this.looks,phrase:this.phrase}
 }
}
// A silent 32-beat DJ test phrase: kick, hats, bass cut, one beat of
// silence, return.
export function demoMix(b,f){
 const p=b%32,ph=b%1,rest=p>=23&&p<24;
 const high=p>=8&&p<16;
 const bridge=p>=16&&p<24;
 const kick=bridge?0:f.onset?1:Math.exp(-ph*7);
 return Object.assign(f,{
  sub:bridge?.015:.14+kick*.86,low:bridge?.03:.14+kick*.64,
  onset:!bridge&&f.onset,
  high:high?.45+.55*Math.exp(-(b*4%1)*3):rest?0:bridge?.08+.15*ph:.12+.34*Math.exp(-((b+.5)%1)*8),
  energy:rest?0:bridge?.23+.04*(p-16):.82,
  level:rest?-120:bridge?-39:-19
 })
}
