// Idents share the hero slot, so they never meet the goat or the dragon.
// The Harvey logo comes from pixels embedded at build time. The JDragon
// Social Club wordmark is set in the show's own typefaces and palette.
const vertex=`#version 300 es
uniform vec4 box;
out vec2 st;
void main(){
 vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1);
 st=vec2(c.x,1.-c.y);
 gl_Position=vec4(box.xy+(c*2.-1.)*box.zw,0.,1.);
}`;
const fragment=`#version 300 es
precision highp float;
uniform sampler2D art;
uniform float gain;
in vec2 st;
out vec4 color;
void main(){
 vec4 c=texture(art,st);
 color=vec4(c.rgb/max(c.a,.002)*gain,c.a);
}`;
// JADE over DRAGON, both set to one width, so the mark fits inside its disc.
function wordmark(){
 const c=document.createElement('canvas'),w=c.width=1000,h=c.height=1000,x=c.getContext('2d');
 x.textAlign='center';
 const line=(text,baseline,wide)=>{
   x.font='400 300px Anton, Impact, sans-serif';
   const size=Math.round(300*wide/x.measureText(text).width);
   x.font='400 '+size+'px Anton, Impact, sans-serif';
   x.fillStyle='#d8140a';x.fillText(text,w/2+9,baseline+10);
   x.fillStyle='#f3e9cf';x.fillText(text,w/2,baseline)
 };
 line('JADE',470,640);line('DRAGON',730,640);
 x.font='500 50px Mono, Consolas, monospace';
 if('letterSpacing' in x)x.letterSpacing='22px';
 x.fillStyle='#ffab2e';x.fillText('SOCIAL CLUB',w/2+11,835);
 // A gold rule with a red stud above the name.
 x.fillRect(w/2-150,170,300,5);
 x.fillStyle='#d8140a';x.beginPath();x.arc(w/2,172,14,0,7);x.fill();
 return c
}
export class Badge{
 constructor(g,compile){
   this.g=g;this.pg=compile(g,vertex,fragment);this.vao=g.createVertexArray();
   this.u={box:g.getUniformLocation(this.pg,'box'),art:g.getUniformLocation(this.pg,'art'),gain:g.getUniformLocation(this.pg,'gain')};
   this.art={};
   // Redraw the wordmark once the stage typefaces have arrived.
   document.fonts?.load('300px Anton').then(()=>document.fonts.load('50px Mono')).finally(()=>this.art.club=null)
 }
 texture(kind){
   const g=this.g;
   if(this.art[kind])return this.art[kind];
   const tex=g.createTexture();let w,h;
   g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,tex);
   if(kind==='club'){
     const c=wordmark();w=c.width;h=c.height;
     g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
     g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,c);
     g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)
   }else{
     const logo=window.LOGO;
     if(!logo)return null;
     const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(logo.data):Uint8Array.from(atob(logo.data),c=>c.charCodeAt(0));
     w=logo.w;h=logo.h;
     g.texImage2D(g.TEXTURE_2D,0,g.RGBA,w,h,0,g.RGBA,g.UNSIGNED_BYTE,bytes)
   }
   g.generateMipmap(g.TEXTURE_2D);
   g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);
   for(const axis of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,axis,g.CLAMP_TO_EDGE);
   return this.art[kind]={tex,ratio:w/h}
 }
 draw(w,h,q,m,f){
   const g=this.g,kind=q.kind==='club'?'club':'logo',art=this.texture(kind);
   if(!art)return;
   // The ident lands oversized on the cut and then rides every kick.
   const beat=1+.012*q.breath+.055*(f.punch||0)+.09*(m.impact||0);
   let tall=(kind==='club'?.44:.46)*beat,wide=tall*art.ratio*h/w;
   if(wide>.88){tall*=.88/wide;wide=.88}
   g.useProgram(this.pg);g.bindVertexArray(this.vao);
   g.activeTexture(g.TEXTURE0);g.bindSampler(0,null);g.bindTexture(g.TEXTURE_2D,art.tex);
   g.uniform1i(this.u.art,0);g.uniform1f(this.u.gain,1);
   g.uniform4f(this.u.box,(q.shift||0)+.004*(f.snap||0)*Math.sin(q.time*97),.02+.006*Math.sin(q.time*.9),wide,tall);
   g.drawArrays(g.TRIANGLE_STRIP,0,4);g.bindVertexArray(null)
 }
}
