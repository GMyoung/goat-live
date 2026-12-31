import frag from './gold.frag';
import {Scroll} from './scroll.js';
import {Cast} from './objects.js';
import {Badge} from './badge.js';
import {Backdrop,surface,hear} from './patterns.js';
import {BANDS,ROWS} from './spectrum.mjs';
import {Arrangement,exit} from './arrange.mjs';

const fullscreen=`#version 300 es
void main(){
 vec2 xy=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 gl_Position=vec4(xy*2.-1.,0.,1.);
}`;
function program(gl,vs,fs){
 const pg=gl.createProgram();
 for(const [kind,source] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
   const sh=gl.createShader(kind);gl.shaderSource(sh,source);gl.compileShader(sh);
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
   gl.attachShader(pg,sh);gl.deleteShader(sh)
 }
 gl.linkProgram(pg);if(!gl.getProgramParameter(pg,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pg));
 return pg
}
export class GoldMixer{
 constructor(g){
   this.g=g;this.clock=new Arrangement();
   this.pg=program(g,fullscreen,frag);this.cast=new Cast(g,program);this.scroll=new Scroll(g,program);this.badge=new Badge(g,program);this.backdrop=new Backdrop(g);this.audio=surface(g,BANDS,ROWS);
   this.fb=g.createFramebuffer();this.depth=g.createRenderbuffer();this.relief=g.createTexture();
   this.blendVao=g.createVertexArray();
   this.u={};for(const name of ['lead','nextLayer','relief','screen','dynamic','moment','material','forms','scroll','level','world','impact','backdrop','veil','audio','emblem','heroAt','frozen','wipe'])
      this.u[name]=g.getUniformLocation(this.pg,name);
   this.exit={k:1,style:0,seed:0,beats:1};
   this.sampler=g.createSampler();
   g.samplerParameteri(this.sampler,g.TEXTURE_MAG_FILTER,g.LINEAR);
   g.samplerParameteri(this.sampler,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);
   for(const p of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.samplerParameteri(this.sampler,p,g.MIRRORED_REPEAT)
 }
 normals(w,h,q,m,f,a){
   const g=this.g;g.bindFramebuffer(g.FRAMEBUFFER,this.fb);
   if(this.w!==w||this.h!==h){
     this.w=w;this.h=h;
     g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,this.relief);
     g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null);
     g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);
     for(const axis of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,axis,g.CLAMP_TO_EDGE);
     g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,this.relief,0);
     g.bindRenderbuffer(g.RENDERBUFFER,this.depth);g.renderbufferStorage(g.RENDERBUFFER,g.DEPTH_COMPONENT16,w,h);
     g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,this.depth)
   }
   g.viewport(0,0,w,h);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
   if(q.badge>.007)this.badge.draw(w,h,q,m,f);
   else if(q.dragon>.007){
     if(q.kind==='statue'&&m.model)this.cast.meshPass(w,h,q,a,m.model);
     else this.scroll.draw(w,h,q,m)
   }else if(q.goat>.007)this.cast.goat(w,h,q,m,f);
   g.clearColor(0,0,0,1);g.bindFramebuffer(g.FRAMEBUFFER,null);
   g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,this.relief);g.generateMipmap(g.TEXTURE_2D)
 }
 draw(a,b,w,h,f,m){
   const g=this.g,shared=m.shared||{};
   const q=shared.cue??=this.clock.update(f,m);
   // In the locked world the goat and the idents take turns left, centre and right.
   const stands=['goat','ram','logo','club'].includes(q.kind)&&m.world;
   q.shift=stands?[0,-.24,.24,0,.24,-.24][(m.cue.look??0)%6]:0;
   // A new look starts an exit for the frame that was on screen until now.
   const look=m.cue.look??m.scene,leaving=this.exit;
   if(this.look!==undefined&&look!==this.look&&!m.refresh&&this.held){
     const way=exit(look,m.cue.mode,m.cue.hit);
     Object.assign(leaving,way,{k:way.style?0:1,seed:(look*.618034)%1});
   }else if(leaving.k<1)leaving.k=m.refresh?1:Math.min(1,leaving.k+m.dt*(m.bpm||128)/60/leaving.beats);
   this.look=look;
   g.disable(g.BLEND);this.normals(w,h,q,m,f,a);
   this.backdrop.warm();this.cast.warm();
   // The live spectrum feeds the pattern layers and the crown around an ident.
   if(m.spectrum){g.activeTexture(g.TEXTURE0);hear(g,this.audio,m.spectrum)}
   const force=m.force??1;
   const present=q.goat+(q.badge||0)+q.dragon>.05?1:0;
   const pattern=m.pattern>=0?this.backdrop.draw(w,h,m.pattern,{dt:m.dt,time:q.time,travel:q.travel,beat:m.beat||0,level:m.level??1,
     bass:q.low,air:q.air,strike:q.hit,kick:f.kick||0,snare:f.snap||0,hat:f.tick||0,figure:present},this.audio):null;
   g.bindVertexArray(this.blendVao);g.useProgram(this.pg);
   const u=this.u;
   for(const [i,name,tex] of [[0,'lead',a],[1,'nextLayer',b],[2,'relief',this.relief]]){
     g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,tex);
     g.bindSampler(i,i===2?null:this.sampler);g.uniform1i(u[name],i)
   }
   g.activeTexture(g.TEXTURE3);g.bindSampler(3,null);g.bindTexture(g.TEXTURE_2D,pattern||this.relief);
   g.uniform1i(u.backdrop,3);g.uniform1f(u.veil,pattern?1:0);
   g.activeTexture(g.TEXTURE5);g.bindSampler(5,null);g.bindTexture(g.TEXTURE_2D,this.audio);
   g.uniform1i(u.audio,5);g.uniform1f(u.emblem,q.badge||0);
   g.uniform2f(u.screen,w,h);
   g.uniform4f(u.dynamic,q.time,q.low,q.air,q.hit);
   g.uniform4f(u.moment,q.pre,q.wave,q.heat,q.mercury);
   g.uniform4f(u.material,q.flame,q.spill,q.goat,Math.max(q.dragon,q.badge||0));
   g.uniform1f(u.heroAt,(q.shift||0)*.5*w/Math.min(w,h));
   g.uniform4f(u.impact,(f.kick||0)*force,(f.snap||0)*force,(m.impact||0)*force,f.tick||0);
   g.uniform1f(u.scroll,q.kind==='scroll'?q.dragon:0);
   g.uniform2f(u.forms,m.signalMix,m.amount||0);
   g.uniform1f(u.level,m.level??1);
   g.uniform2f(u.world,m.world?1:0,q.ember??0);
   g.activeTexture(g.TEXTURE6);g.bindSampler(6,null);
   if(this.heldW!==w||this.heldH!==h){
     if(this.held)g.deleteTexture(this.held);
     this.held=g.createTexture();this.heldW=w;this.heldH=h;leaving.k=1;
     g.bindTexture(g.TEXTURE_2D,this.held);g.texStorage2D(g.TEXTURE_2D,1,g.RGB8,w,h); // the canvas has no alpha, so neither may the copy
     g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);
     for(const axis of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,axis,g.CLAMP_TO_EDGE)
   }else g.bindTexture(g.TEXTURE_2D,this.held);
   g.uniform1i(u.frozen,6);g.uniform3f(u.wipe,leaving.k,leaving.style,leaving.seed);
   g.drawArrays(g.TRIANGLES,0,3);
   // Keep the finished frame. It stays untouched while an exit is running.
   if(leaving.k>=1)g.copyTexSubImage2D(g.TEXTURE_2D,0,0,0,0,0,w,h);
   g.bindVertexArray(null);
   for(let i=0;i<3;i++)g.bindSampler(i,null);
   g.activeTexture(g.TEXTURE0);g.enable(g.BLEND)
 }
}
