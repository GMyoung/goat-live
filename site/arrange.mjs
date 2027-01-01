// Material, counterpoint, and solo feature. The second deck keeps flowing
// through a change of lead. The role of a scene can also change at the drop.
const partners=[12,0,12,1,0,12,1,0,12,0,1,0,1,0,12];
// The locked world: Quicksilver, Liquid Fire and Paint Spill carry the whole
// show. Each new look takes the next hero state, so the goat, a passage of
// pure fluid and the ink dragon follow one another and never share a look.
export const world=[0,1,12];
// The Harvey logo opens one look per round and leaves within a second.
export const LOGO_SECONDS=.8;
// Ways for the outgoing frame to leave. 0 is a plain hard cut. In all the
// others the old frame is torn, burnt, thrown or smeared while it goes.
export const exits=['cut','flash','punch','glitch','smear','burn','whip','shatter','tear','roll','ink','shock','strips'];
const order=[3,2,0,11,6,5,0,7,4,10,0,12,8,9,0,2,11,3,0,6];
// The exit for the look with this number, and how long it takes in beats.
// The first kick of a drop is a bare cut. While the drop cuts on every beat
// only the quickest exits are used, so each one is over before the next kick.
export function exit(look,mode,hit){
 if(hit)return {style:0,beats:0};
 if(mode==='drop'){const style=[0,3,0,2,0,6,1,3][look%8];return {style,beats:style?.3:0}}
 const style=order[look%order.length];
 return {style,beats:style?(mode==='break'?.9:.5):0}
}
// These slots restore the original show at 40%. Spread the wordmarks out
// at lower settings and never place one next to Harvey, even across rounds.
const clubSlots=[
 [],[5],[1,11],[5,11,18],[1,5,11,16],[3,7,11,16,18],
 [1,5,7,11,13,16],[1,3,5,7,11,13,16],[1,3,5,7,11,13,16,18]
];
export function clubPercent(value){
 return Number.isInteger(value)&&value>=0&&value<=40&&value%5===0?value:20
}
export function rotation(percent){
 const cycle=['goat','dragon','fluid','ram','dragon','goat','ram','dragon','fluid','logo',
   'goat','ram','dragon','fluid','ram','fluid','dragon','fluid','goat','fluid'];
 for(const slot of clubSlots[clubPercent(percent)/5])cycle[slot]='club';
 return cycle
}
export const heroes=rotation();
export const heads=['goat','ram'];
const features=['alloy','flame','spill','dragon','spill','alloy','flame','goat','alloy','dragon','spill','flame','spill','goat','dragon'];
export function partner(id,mode){
 if(id===11)return 0;
 if(mode==='drop')return id===12?0:12;
 if(mode==='break')return id===0?12:0;
 if(mode==='air')return id===12?1:12;
 if(mode==='bass')return id===1?0:1;
 return partners[id]
}
// Hysteresis keeps the counterpoint from restarting whenever a hi-hat opens.
// The supporting layer stays for at least eight bars unless the lead changes.
export class Pairing{
 update(scene,cue,auto,dt,bpm){
   this.age=(this.age||0)+dt*bpm/60;
   const mode=cue.mode||'groove';
   this.hold=this.mode===mode?this.hold+dt*bpm/60:0;this.mode=mode;
   const candidate=partner(scene,mode);
   const stable=mode!=='idle'&&this.hold>=4&&this.age>=32;
   if(scene!==this.scene||auto&&(cue.hit||stable)){
     this.scene=scene;
     if(this.id!==candidate){this.id=candidate;this.age=0}
   }
   return this.id
 }
}
export function feature(id){return features[id]}
const clamp=x=>Math.min(1,Math.max(0,x));
const ease=x=>clamp(x)**2*(3-2*clamp(x));
export class Arrangement{
 constructor(){this.time=0;this.travel=0;this.age=100;this.count=0;this.low=0;this.air=0;this.pre=0;this.state={}}
 update(f,m){
   const dt=Math.min(.16,m.dt),step=dt*(m.bpm||128)/60;
   const {cue,scene}=m;
   this.time+=dt*m.speed;
   this.inkTime=(this.inkTime||0)+dt*(.7+.34*m.speed+.27*this.low+.13*this.air);
   this.low+=(Math.min(1,.68*f.bass+.55*f.kick)-this.low)*(1-Math.exp(-12*dt));
   this.air+=(f.high-this.air)*(1-Math.exp(-7*dt));
   this.travel+=dt*m.speed*(.86+.92*this.low+.56*this.air+.48*f.kick);
   this.pre+=((cue.mode==='break'?1:0)-this.pre)*(1-Math.exp(-dt*(cue.hit?16:2)));
   if(cue.hit&&!m.refresh){this.age=0;this.count++}
   else this.age+=step;
   const phase=this.age;
   const hit=ease(phase/.42)*(1-ease((phase-.5)/2.8));
   const style=feature(scene);
   const target={
     flame:style==='flame'?1:0,spill:style==='spill'?1:0,
     heat:scene===11?1:0,mercury:scene===0?1:0,
     // Palette family of the supporting layer: Liquid Fire is red, the others ink.
     ember:m.counterpoint===1?1:0
   };
   for(const k in target){
     const last=this.state[k]??target[k];
     this.state[k]=m.refresh?target[k]:last+(target[k]-last)*(1-Math.exp(-dt*3.1))
   }
   const state=this.state;
   // One slot for both figures. Keep the decks running through the gap.
   this.beats=(this.beats||0)+step;
   const mode=m.subject||'auto';
   const phrase=this.beats%32;
   if(scene!==this.look){this.look=scene;this.looks=this.looks===undefined?0:this.looks+1}
   // The conductor numbers the looks. Without one, count scene changes here.
   const serial=cue.look??this.looks,cutting=serial!==this.serial;
   if(cutting){this.serial=serial;this.lookAge=0;this.lookTime=0;this.quick=true;this.struck=!!cue.hit}
   else{this.lookAge+=step;this.lookTime+=dt}
   if(cue.hit)this.quick=true;
   // A live slider adjustment applies at the next cut, never mid-look.
   if(cutting||!this.cycle)this.cycle=m.heroes??heroes;
   const lead=m.world?this.cycle[serial%this.cycle.length]:null;
   let wanted='fluid';
   if(mode!=='auto')wanted=mode;
   // The Harvey logo is a flash: it is gone again within a second.
   else if(lead==='logo'){
     wanted=this.lookTime<LOGO_SECONDS?lead:'fluid';
     if(wanted==='fluid'&&this.kind==='logo')this.quick=true
   }
   // Locked world: one hero state per look. A drop that lands on a pure look
   // brings a head, and not the one of the look before or after it.
   else if(lead==='fluid'&&this.struck){
     if(cutting)this.guest=heads.find(k=>k!==this.kind&&k!==this.cycle[(serial+1)%this.cycle.length])||'fluid';
     wanted=this.guest
   }
   else if(lead)wanted=lead;
   else if(phase<7)wanted=this.count%2?'dragon':'goat';
   else if(phrase<8&&(this.beats>=32||scene===0&&this.count===0))wanted='goat';
   else if(style==='dragon'||style==='goat')wanted=style;
   if(wanted==='dragon')wanted=mode==='auto'&&m.model?'statue':'scroll';
   if(wanted==='statue'&&!m.model)wanted='scroll';
   if(cutting&&m.world&&mode==='auto'&&this.kind!==undefined&&!m.refresh){
     // A cut in the locked world swaps the subject on the same frame.
     this.kind=wanted;this.level=wanted==='fluid'?0:1;this.gap=0;this.quick=false
   }else if(this.kind===undefined||m.refresh){
     this.kind=wanted;this.level=wanted==='fluid'||cue.hit?0:1;this.gap=0
   }else if(this.kind!==wanted&&this.kind!=='fluid'){
     // A new look or a drop is a hard cut: the figure leaves and the next one
     // lands within a fraction of a beat. Other changes keep the slow bridge.
     this.level=Math.max(0,this.level-step/(this.quick?.07:.48));
     if(!this.level){this.kind='fluid';this.gap=this.quick?.04:.35}
   }else if(this.gap>0)this.gap=Math.max(0,this.gap-step);
   else{
     this.kind=wanted;
     this.level=wanted==='fluid'?0:Math.min(1,this.level+step/(this.quick?.14:.76));
     if(wanted==='fluid'||this.level>=1)this.quick=false
   }
   const opacity=ease(this.level);
   return {...state,kind:this.kind,badge:['logo','club'].includes(this.kind)?opacity:0,inkTime:this.inkTime,drop:phase<2?this.count:0,dragon:['scroll','statue'].includes(this.kind)?opacity:0,
     goat:heads.includes(this.kind)?opacity:0,form:this.kind==='ram'?'ram':undefined,time:this.time,travel:this.travel,hit,low:this.low,air:this.air,pre:this.pre,
     wave:Math.min(2,phase*.52),breath:Math.sin(this.time*.86)}
 }
}
