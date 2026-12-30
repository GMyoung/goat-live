import {ArtistPlayer} from './artists.js';
import vertex from './signal.vert';
import fragment from './signal.frag';
import {scenes,actor,motion} from './acts.js';
export {scenes};

function renderer(canvas){
 const g=canvas.getContext('webgl2',{antialias:false,alpha:false});
 if(!g)return null;
 const pg=g.createProgram();
 for(const [type,code] of [[g.VERTEX_SHADER,vertex],[g.FRAGMENT_SHADER,fragment]]){
   const sh=g.createShader(type);g.shaderSource(sh,code);g.compileShader(sh);
   if(!g.getShaderParameter(sh,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(sh));
   g.attachShader(pg,sh)
 }
 g.linkProgram(pg);g.useProgram(pg);
 if(!g.getProgramParameter(pg,g.LINK_STATUS))throw Error(g.getProgramInfoLog(pg));
 const u={};
 for(let i=0;i<g.getProgramParameter(pg,g.ACTIVE_UNIFORMS);i++){
   const name=g.getActiveUniform(pg,i).name;u[name]=g.getUniformLocation(pg,name)
 }
 const texture=g.createTexture();g.bindTexture(g.TEXTURE_2D,texture);
 g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);
 for(const a of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,a,g.CLAMP_TO_EDGE);
 const surface=document.createElement('canvas'),pen=surface.getContext('2d');
 return function(id,m,blend=1){
   const {width:w,height:h}=canvas;
   if(surface.width!==w||surface.height!==h){surface.width=w;surface.height=h}
   actor(pen,w,h,id,m);
   g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,surface);
   g.viewport(0,0,w,h);
   g.uniform1i(u.scene,id);g.uniform1i(u.ink,0);g.uniform1i(u.cut,m.cut);
   g.uniform2f(u.res,w,h);
   const {t:time,beat,kick,bass,air,burst:pop,amount,signalMix,zoom}=m;
   for(const [key,value] of Object.entries({time,beat,kick,bass,air,pop,amount,signalMix,blend,zoom,atmosphere:+m.shaders}))g.uniform1f(u[key],value);
   if(blend<1){g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA)}
   else g.disable(g.BLEND);
   g.drawArrays(g.TRIANGLES,0,3)
 }
}


export function swatch(canvas,i){
 const w=canvas.width=224,h=canvas.height=126,c=canvas.getContext('2d');
 const m={t:1.56,beat:2.5,distance:20,air:.22,kick:.26,bass:.34,form:'ritual',burst:0,fine:1.1,poster:false,zoom:1,signalMix:.4,amount:0,cut:0,shaders:true};
 const paint=()=>actor(c,w,h,i,m,true);
 paint();
 if(i===13)document.fonts.load('32px Anton').then(paint)
}

export class Stage {
 constructor(el){
   this.el=el;
   this.canvas=el.querySelector('#art');
   this.live=el.querySelector('#concert');
   this.title=el.querySelector('#title');this.headline=el.querySelector('h1');this.ticker=el.querySelector('#crawl')
 }
 draw(f,settings){
   const w=this.el.clientWidth,h=this.el.clientHeight;if(!w||!h)return;
   const scale=Math.min(1.5,Math.max(1,devicePixelRatio),1920/w,1350/h);
   const W=Math.round(w*scale),H=Math.round(h*scale);
   const isLive=settings.artist,level=settings.level??1;
   this.canvas.hidden=isLive;this.live.hidden=!isLive;
   this.el.classList.toggle('live',isLive);
   if(isLive){
     this.el.classList.add('immersive');
     this.title.hidden=this.ticker.hidden=true;
     // Gold fusion applies the energy ladder in its shader. A single layer has no such pass.
     this.live.style.opacity=settings.fusion!==false?'':level;
     this.show??=new ArtistPlayer(this.live,W,H);
     this.show.draw(f,settings,W,H);
     return
   }
   if(this.paint===undefined){
     this.paint=renderer(this.canvas);
     if(!this.paint)this.c=this.canvas.getContext('2d')
   }
   if(this.canvas.width!==W||this.canvas.height!==H){this.canvas.width=W;this.canvas.height=H}
   const m=motion(f,settings);
   const {hero,title,weights,kick,crawl,scene}=m;
   const poster=m.hasTitle&&(m.meme||scene===0&&(!m.camera||!['lunge','eyes','track'].includes(m.cue.shot)));
   m.poster=poster;
   const prev=weights.reduce((best,v,j)=>j!==scene&&(best<0||v>weights[best])?j:best,-1);
   if(this.paint){
     if(weights[scene]<.999)this.paint(prev,m);
     this.paint(scene,m,weights[scene])
   }else actor(this.c,W,H,weights[scene]<.5?prev:scene,m,true);
   this.el.style.setProperty('--hue',scenes[scene][1]);
   this.el.style.setProperty('--level',level);
   this.title.style.opacity=(m.meme?1:weights[0])*level;
    this.el.classList.toggle('immersive',!poster);
    if(this.headline.textContent!==title)this.headline.textContent=title;
    this.title.hidden=!poster;
    if(poster){
      const amt=Math.min(1,w*.81/Math.max(1,this.headline.offsetWidth));
      this.headline.style.transform='scale('+amt+','+(1-.026*kick)+')';
      this.headline.style.fontSize=title.length>18?'min(13cqh,'+(148/title.length)+'cqw)':'';
    }
    this.ticker.hidden=!crawl;
    if(crawl){
      const line=this.ticker.firstElementChild;
      const phrase='   ✦   '+hero.toUpperCase()+'   /   丁未年   /   G.O.A.T.   /   2027';
      if(this.phrase!==phrase){this.phrase=phrase;line.textContent=phrase.repeat(20)}
      line.style.transform='translateX(-'+(m.distance%(line.offsetWidth/20))+'px)'
    }
  }
}
