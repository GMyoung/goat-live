// The bank of the locked world: three fluids and forty original patterns.
import {patterns} from './patterns.mjs';
import {world,heroes} from './arrange.mjs';
export const first=15; // patterns are numbered after the fifteen fluids
export const total=first+patterns.length;
export const isPattern=id=>id>=first;
// The fluid that runs under a pattern and colours the goat's wake.
export const bed=id=>id<first?id:patterns[id-first].bed;
export const strip=[...world,...patterns.map((_,i)=>first+i)];
const fluidFit={bass:[1,0,12],air:[12,0,1],break:[12,0,1],drop:[12,1,0],groove:[0,1,12]};
// Candidates for the look with this serial number, the best fit for the
// music first. The handscroll of the ink dragon covers the frame, so its
// looks run on the fluids. The goat takes the patterns that keep the centre
// calm first and the others only once those have all played. An ident dims
// the centre itself, so it can open any pattern. One fluid joins after every
// third pattern.
export function roster(mode,look,cycle=heroes){
 // The number is that of the look, which is what a hero holds.
 const hero=cycle[look%cycle.length],fluids=fluidFit[mode]||fluidFit.groove;
 if(hero==='dragon')return fluids;
 const all=patterns.map((_,i)=>i),open=all.filter(i=>!['goat','ram'].includes(hero)||patterns[i].goat);
 const fits=i=>patterns[i].modes.includes(mode);
 const fit=open.filter(fits),turn=fit.length?look*5%fit.length:0;
 const order=[...fit.slice(turn),...fit.slice(0,turn),...open.filter(i=>!fits(i)),...all.filter(i=>!open.includes(i))].map(i=>i+first);
 const out=[];
 order.forEach((id,i)=>{out.push(id);if(i%3===0&&fluids[(i/3)|0]!==undefined)out.push(fluids[(i/3)|0])});
 return out
}
