import {cloud} from './mask.js';
import vertex from './original.vert';
import fragment from './original.frag';
import modelV from './scan.vert';
import modelF from './scan.frag';

function locations(g,pg,list){
 const u={};for(const k of list.split(' '))u[k]=g.getUniformLocation(pg,k);
 return u
}
export class Cast{
 constructor(g,compile){
   this.g=g;
   this.particles=compile(g,vertex,fragment);
   this.p=locations(g,this.particles,'size offset ink flame t bass air burst speed point kick gain bend');
   this.clouds={};this.frames=0;
   this.mesh=compile(g,modelV,modelF);this.m=locations(g,this.mesh,'scale time beat env');
   this.figure=g.createVertexArray();g.bindVertexArray(this.figure);
   this.vbo=g.createBuffer();this.ibo=g.createBuffer();
   g.bindBuffer(g.ARRAY_BUFFER,this.vbo);
   for(const [id,n,k] of [[0,3,0],[1,3,6],[2,1,12]]){
     g.enableVertexAttribArray(id);g.vertexAttribPointer(id,n,g.SHORT,true,14,k)
   }
   g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,this.ibo);
   g.bindVertexArray(null)
 }
 meshPass(w,h,q,env,model){
   const g=this.g,u=this.m;
   g.useProgram(this.mesh);g.bindVertexArray(this.figure);
   const data=model;
   if(this.current!==data){
     g.bindBuffer(g.ARRAY_BUFFER,this.vbo);g.bufferData(g.ARRAY_BUFFER,data.vertices,g.STATIC_DRAW);
     g.bufferData(g.ELEMENT_ARRAY_BUFFER,data.idx,g.STATIC_DRAW);
     this.current=data;this.count=data.idx.length
   }
   g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,env);g.uniform1i(u.env,0);
   const zoom=Math.min(w*.84,h*.84)*(1+.028*q.low+.04*q.hit+.018*q.breath);
   g.uniform2f(u.scale,zoom/w,zoom/h);
   g.uniform1f(u.time,q.time);g.uniform1f(u.beat,q.low);
   g.enable(g.DEPTH_TEST);g.drawElements(g.TRIANGLES,this.count,g.UNSIGNED_INT,0);g.disable(g.DEPTH_TEST)
 }
 // Each head keeps its own buffer, so a cut between them uploads nothing.
 head(form){
   const g=this.g;
   if(!this.clouds[form]){
     const points=cloud(form),vao=g.createVertexArray();
     g.bindVertexArray(vao);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,points,g.STATIC_DRAW);
     for(const [name,size,pos] of [['pos',3,0],['tangent',2,3],['seed',3,5]]){
       const id=g.getAttribLocation(this.particles,name);
       g.enableVertexAttribArray(id);g.vertexAttribPointer(id,size,g.FLOAT,false,32,pos*4)
     }
     this.clouds[form]={vao,n:points.length/8}
   }
   return this.clouds[form]
 }
 // Draw the ram ahead of its first look, so that cut does not wait for it.
 warm(){if(++this.frames===120){this.head('ram');this.g.bindVertexArray(null)}}
 goat(w,h,q,m,f){
   const g=this.g,u=this.p,form=q.form||m.form||'ritual',wild=form==='wild',chinese=form==='ram',ritual=form==='ritual'||chinese;
   g.useProgram(this.particles);
   const set=this.head(form);g.bindVertexArray(set.vao);this.n=set.n;
   // Each kick throws the head toward the viewer. A snare jolts it sideways and a cut lands oversized.
   const force=m.force??1,punch=(f.punch||0)*force,jolt=(f.snap||0)*force,landing=(m.impact||0)*force;
   const size=(ritual?Math.min(w*.551,h*.865):wild?Math.min(w*.57,h*.879):Math.min(w*.81,h*.94))*(1+.018*q.breath+.07*punch+.09*landing);
   g.uniform2f(u.size,2*size/w,2*size/h);
   g.uniform2f(u.offset,(q.shift||0)+.013*Math.sin(q.time)+.007*jolt*Math.sin(q.time*113.),(ritual?.003:wild?.007:-.025)+.005*jolt*Math.cos(q.time*89.));
   g.uniform3f(u.ink,1.,wild?.017:.052,.004);g.uniform3f(u.flame,1.,wild?.29:.54,wild?.025:.124);
   const values={t:q.time,bass:q.low,air:q.air,burst:q.hit*.15,speed:1,point:Math.max(1.25,size*(m.fine||1)/330),kick:f.kick,gain:.67*q.goat,bend:.025+.12*q.low};
   if(ritual){
     // Preserve the third artwork and shader. Advance the particle clock
     // continuously to avoid jumping to a different phase on each beat.
     g.uniform3f(u.ink,1,.014,.002);g.uniform3f(u.flame,1,.38,.032);
     // The ram is drawn in cinnabar and gold leaf.
     if(chinese){g.uniform3f(u.ink,1,.05,.004);g.uniform3f(u.flame,1,.62,.15)}
     values.t=q.travel;
     values.speed=1.17;
     values.kick=Math.max(f.kick*.72,punch);values.bass=q.low*.77;
     values.point=Math.max(1.18,size*(m.fine||1)/369);
     values.gain=1.07*Math.min(1,(size/445)**1.5)*(1+.24*punch+.3*landing);
     values.bend=.025+.12*values.bass;
     values.burst=.085*q.hit+.46*(1-q.goat)**2+.06*punch+.1*landing;
     values.air=q.air+.5*(f.tick||0);
     // The ram is line work: far more particles share each pixel, so each one is finer and dimmer.
     if(chinese){values.gain*=.62;values.point*=.8;values.burst*=.8}
   }
   if(wild){
     values.speed=.76;
     values.kick=Math.max(f.kick*.64,.9*punch);
     values.bass=q.low*.71;
     values.point=Math.max(1.15,size*(m.fine||1)/465);
     values.gain=.68*Math.min(1,(size/495)**1.5)*(.77+.23*q.goat);
     values.bend=.008+.022*q.low;
     values.burst=.08*q.hit+.48*(1-q.goat)**2
   }
   for(const [key,v] of Object.entries(values))g.uniform1f(u[key],v);
   g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);g.drawArrays(g.POINTS,0,this.n);
   g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);g.disable(g.BLEND)
 }
}
