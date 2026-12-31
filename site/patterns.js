import {patterns,source,trail} from './patterns.mjs';
import {BANDS,ROWS} from './spectrum.mjs';
const vertex=`#version 300 es
void main(){
 vec2 xy=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 gl_Position=vec4(xy*2.-1.,0.,1.);
}`;
const names=['res','origin','clock','sound','drum','fade','prev','audio','full','echo','slide'];
export function program(g,i){
 const pg=g.createProgram();
 for(const [kind,code] of [[g.VERTEX_SHADER,vertex],[g.FRAGMENT_SHADER,source(i)]]){
   const sh=g.createShader(kind);g.shaderSource(sh,code);g.compileShader(sh);
   if(!g.getShaderParameter(sh,g.COMPILE_STATUS))throw Error(patterns[i].name+': '+g.getShaderInfoLog(sh));
   g.attachShader(pg,sh);g.deleteShader(sh)
 }
 g.linkProgram(pg);
 if(!g.getProgramParameter(pg,g.LINK_STATUS))throw Error(patterns[i].name+': '+g.getProgramInfoLog(pg));
 const u={};for(const name of names)u[name]=g.getUniformLocation(pg,name);
 return {pg,u}
}
// A texture for the frame trail or for the spectrum.
export function surface(g,w,h,data=null){
 const tex=g.createTexture();
 g.bindTexture(g.TEXTURE_2D,tex);
 g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,w,h,0,g.RGBA,g.UNSIGNED_BYTE,data);
 g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);
 for(const axis of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,axis,g.CLAMP_TO_EDGE);
 return tex
}
export function hear(g,tex,data){
 g.bindTexture(g.TEXTURE_2D,tex);
 g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,BANDS,ROWS,0,g.RGBA,g.UNSIGNED_BYTE,data)
}
// One pattern into the bound target. The earlier frame is on unit 4, the spectrum on unit 5.
// keep is false on the first frame of a look, so a hard cut leaves no smear of the old one.
export function paint(g,look,i,x,y,w,h,v,full,keep){
 const {pg,u}=look,[zoom=1,turn=0,stay=0,sx=0,sy=0]=trail(i),n=Math.min(4,(v.dt||1/60)*60);
 g.useProgram(pg);
 g.uniform2f(u.res,w,h);g.uniform2f(u.origin,x,y);g.uniform2f(u.full,full[0],full[1]);
 g.uniform4f(u.clock,v.time,v.travel,v.beat,v.level);
 g.uniform4f(u.sound,v.bass,v.air,v.strike,i);
 g.uniform4f(u.drum,v.kick,v.snare,v.hat,v.figure||0);
 g.uniform4f(u.echo,Math.pow(zoom,n),turn*n,keep?Math.pow(stay,n):0,0);
 g.uniform2f(u.slide,sx*n,sy*n);
 g.uniform1i(u.prev,4);g.uniform1i(u.audio,5);g.uniform1f(u.fade,1);
 g.drawArrays(g.TRIANGLES,0,3)
}
// The pattern of the current look, drawn into a texture that the composite
// places under the goat, the dragon and the idents. Two textures take turns
// so that each frame can read the one before it.
export class Backdrop{
 constructor(g){
   this.g=g;this.cache=new Map();this.queue=patterns.map((_,i)=>i);this.frames=0;
   this.fb=g.createFramebuffer();this.tex=[];this.side=0;this.vao=g.createVertexArray()
 }
 look(i){
   if(!this.cache.has(i)){
     let made=null;
     try{made=program(this.g,i)}catch(e){console.error(e.message)}
     this.cache.set(i,made)
   }
   return this.cache.get(i)
 }
 // Compile ahead, one shader every few frames, so a cut never waits for the compiler.
 warm(){
   if(this.queue.length&&++this.frames%10===0)this.look(this.queue.shift())
 }
 draw(w,h,i,values,audio){
   const g=this.g,look=this.look(i);
   if(!look)return null;
   g.activeTexture(g.TEXTURE0);
   const sized=this.w===w&&this.h===h;
   if(!sized){
     for(const old of this.tex)g.deleteTexture(old);
     this.tex=[surface(g,w,h),surface(g,w,h)];this.w=w;this.h=h;
     // Both keep a full chain of smaller copies, which the composite reads as bloom.
     for(const t of this.tex){g.bindTexture(g.TEXTURE_2D,t);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR)}
   }
   const keep=sized&&this.current===i;this.current=i;
   this.side^=1;
   const to=this.tex[this.side],from=this.tex[this.side^1];
   g.bindFramebuffer(g.FRAMEBUFFER,this.fb);
   g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,to,0);
   g.activeTexture(g.TEXTURE4);g.bindSampler(4,null);g.bindTexture(g.TEXTURE_2D,from);
   g.activeTexture(g.TEXTURE5);g.bindSampler(5,null);g.bindTexture(g.TEXTURE_2D,audio);
   g.viewport(0,0,w,h);g.disable(g.BLEND);g.bindVertexArray(this.vao);
   paint(g,look,i,0,0,w,h,values,[w,h],keep);
   g.bindVertexArray(null);g.bindFramebuffer(g.FRAMEBUFFER,null);
   g.activeTexture(g.TEXTURE4);g.bindTexture(g.TEXTURE_2D,null);
   g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,to);g.generateMipmap(g.TEXTURE_2D);
   return to
 }
}
