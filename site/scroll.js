import vert from './scroll.vert';
import frag from './scroll.frag';
import {relief,motion,camera,width,height} from './scroll.mjs';
let geometry,ink;
export class Scroll{
 constructor(g,compile){
   this.g=g;this.pg=compile(g,vert,frag);
   const {data,idx}=geometry??=relief();this.n=idx.length;
   this.vao=g.createVertexArray();g.bindVertexArray(this.vao);
   g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,data,g.STATIC_DRAW);
   for(let i=0;i<3;i++){
     g.vertexAttribPointer(i,4,g.FLOAT,false,48,16*i);g.enableVertexAttribArray(i)
   }
   g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,idx,g.STATIC_DRAW);
   g.bindVertexArray(null);
   ink??=Uint8Array.fromBase64?Uint8Array.fromBase64(window.CHEN):Uint8Array.from(atob(window.CHEN),c=>c.charCodeAt(0));
   this.tex=g.createTexture();g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,this.tex);
   g.pixelStorei(g.UNPACK_ALIGNMENT,1);
   g.texImage2D(g.TEXTURE_2D,0,g.R8,width,height,0,g.RED,g.UNSIGNED_BYTE,ink);
   g.pixelStorei(g.UNPACK_ALIGNMENT,4);g.generateMipmap(g.TEXTURE_2D);
   this.u={};for(const k of ['offsets[0]','view','ratio','phase','pigment'])this.u[k]=g.getUniformLocation(this.pg,k);
 }
 draw(w,h,q,m){
   const {g,pg,u}=this,t=q.inkTime;
   g.useProgram(pg);g.bindVertexArray(this.vao);g.enable(g.DEPTH_TEST);
   g.activeTexture(g.TEXTURE0);g.bindSampler(0,null);g.bindTexture(g.TEXTURE_2D,this.tex);
   g.uniform1i(u.pigment,0);g.uniform1f(u.phase,t);g.uniform1f(u.ratio,w/h);
   g.uniform3fv(u['offsets[0]'],motion(t,q.hit));
   g.uniform4fv(u.view,camera(t,w/h,m.camera!==false,q.hit));
   g.drawElements(g.TRIANGLES,this.n,g.UNSIGNED_SHORT,0);
   g.bindVertexArray(null);g.disable(g.DEPTH_TEST)
 }
}
