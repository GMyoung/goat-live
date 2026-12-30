// A wall of all forty patterns, running on a 128 BPM test beat with its own
// test spectrum. Click a tile to open that pattern on the stage.
import {patterns} from './patterns.mjs';
import {program,paint,surface,hear} from './patterns.js';
import {Spectrum,BANDS,ROWS} from './spectrum.mjs';
import {demoHits} from './hits.mjs';
const copy=`#version 300 es
precision highp float;
uniform sampler2D art;uniform vec2 size;out vec4 color;
void main(){color=vec4(texture(art,gl_FragCoord.xy/size).rgb,1.);}`;
const corner=`#version 300 es
void main(){vec2 xy=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(xy*2.-1.,0.,1.);}`;
let wall;
export function openWall(pick){
 if(wall){wall.hidden=false;return}
 wall=document.createElement('div');wall.id='wall';
 const canvas=document.createElement('canvas'),names=document.createElement('div');
 wall.append(canvas,names);document.body.append(wall);
 const cols=8,rows=5;
 const tiles=patterns.map((p,i)=>{
   const b=document.createElement('button');b.textContent=String(i+1).padStart(2,'0')+'  '+p.name;
   b.onclick=()=>{wall.hidden=true;pick(i)};names.append(b);return b
 });
 const g=canvas.getContext('webgl2',{alpha:false,antialias:false});
 if(!g){names.textContent='WebGL 2 is needed for the pattern wall.';return}
 const vao=g.createVertexArray(),looks=[],fb=g.createFramebuffer();
 const blit=g.createProgram();
 for(const [kind,code] of [[g.VERTEX_SHADER,corner],[g.FRAGMENT_SHADER,copy]]){
   const sh=g.createShader(kind);g.shaderSource(sh,code);g.compileShader(sh);g.attachShader(blit,sh)
 }
 g.linkProgram(blit);
 const ears=new Spectrum(),drums={kick:false,snare:false,hat:false,punch:0,snap:0,tick:0};
 const sound=surface(g,BANDS,ROWS);
 let next=0,frames=[],side=0,W=0,H=0,last=0,lastBeat=0,keep=false;
 function frame(now){
   requestAnimationFrame(frame);
   if(wall.hidden){last=0;return}
   const dt=last?Math.min(.1,(now-last)/1000):1/60;last=now;
   const scale=Math.min(1.5,devicePixelRatio||1),w0=Math.round(canvas.clientWidth*scale),h0=Math.round(canvas.clientHeight*scale);
   if(!w0||!h0)return;
   if(w0!==W||h0!==H){
     W=canvas.width=w0;H=canvas.height=h0;keep=false;
     for(const old of frames)g.deleteTexture(old);
     frames=[surface(g,W,H),surface(g,W,H)]
   }
   // Compile two shaders a frame. A failed one is marked on its tile.
   for(let k=0;k<2&&next<patterns.length;k++,next++){
     try{looks[next]=program(g,next)}catch(e){looks[next]=null;tiles[next].classList.add('failed');tiles[next].title=e.message;console.error(e.message)}
   }
   const t=now/1000,beat=t*128/60;
   demoHits(beat,lastBeat,drums,dt);lastBeat=beat;
   const bass=.35+.5*drums.punch;
   hear(g,sound,ears.fromDrums({bass,mid:.4},drums,t).step(dt));
   const values={dt,time:t,travel:t*1.15+.25*Math.floor(beat),beat,level:1,bass,air:.4,strike:0,kick:drums.punch,snare:drums.snap,hat:drums.tick};
   side^=1;
   g.bindFramebuffer(g.FRAMEBUFFER,fb);
   g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,frames[side],0);
   g.activeTexture(g.TEXTURE4);g.bindTexture(g.TEXTURE_2D,frames[side^1]);
   g.activeTexture(g.TEXTURE5);g.bindTexture(g.TEXTURE_2D,sound);
   g.bindVertexArray(vao);g.viewport(0,0,W,H);g.clearColor(0,0,0,1);g.clear(g.COLOR_BUFFER_BIT);
   g.enable(g.SCISSOR_TEST);
   const w=Math.floor(W/cols),h=Math.floor(H/rows);
   for(let i=0;i<looks.length;i++){
     if(!looks[i])continue;
     const x=(i%cols)*w,y=H-(Math.floor(i/cols)+1)*h;
     g.viewport(x,y,w-2,h-2);g.scissor(x,y,w-2,h-2);
     paint(g,looks[i],i,x,y,w-2,h-2,values,[W,H],keep)
   }
   g.disable(g.SCISSOR_TEST);keep=true;
   g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,W,H);
   g.useProgram(blit);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,frames[side]);
   g.uniform1i(g.getUniformLocation(blit,'art'),0);g.uniform2f(g.getUniformLocation(blit,'size'),W,H);
   g.drawArrays(g.TRIANGLES,0,3)
 }
 requestAnimationFrame(frame)
}
export function closeWall(){if(wall)wall.hidden=true}
export const wallOpen=()=>!!wall&&!wall.hidden;
