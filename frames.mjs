import {createCanvas, GlobalFonts} from '@napi-rs/canvas';
import ritual from './ritual-build.cjs';
globalThis.RITUAL_POINTS=ritual.originalGoat();
import {actor} from './site/acts.js';
import {createInterface} from 'node:readline';
import {once} from 'node:events';
GlobalFonts.registerFromPath('site/assets/anton.woff2','Anton');
GlobalFonts.registerFromPath('site/assets/mono.woff2','Mono');
const [W,H]=process.argv.slice(2).map(Number);
const frame=createCanvas(W,H),ctx=frame.getContext('2d');
const reader=createInterface({input:process.stdin});
for await(const row of reader){
 const [id,t,beat,kick,bass,air,burst]=JSON.parse(row);
 actor(ctx,W,H,id,{t,beat,kick,bass,air,burst,distance:beat*26,form:'ritual',fine:1,poster:false});
 if(!process.stdout.write(ctx.getImageData(0,0,W,H).data))await once(process.stdout,'drain')
}
