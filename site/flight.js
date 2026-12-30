import {Rig,unpack} from './eastern.mjs';
import {mat4} from 'gl-matrix';
import vert from './flight.vert';
import frag from './flight.frag';

// Decode the original material maps once, shared by stage and projector.
// Only submit texture uploads on a render tick, never in the middle of a deck.
let source;
function load(){
 if(source)return source;
 const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(window.EASTERN):
   Uint8Array.from(atob(window.EASTERN),c=>c.charCodeAt(0));
 const asset=unpack(bytes);
 Promise.all(asset.doc.images.map(img=>createImageBitmap(
    new Blob([asset.view(img.bufferView)],{type:img.mimeType}),{colorSpaceConversion:'none'}
 ))).then(images=>asset.images=images).catch(err=>console.error('Dragon material maps',err));
 return source=asset
}
export class Flight{
 constructor(g,compile){
   this.g=g;this.pg=compile(g,vert,frag);
   this.u={};
   for(const name of ['bones[0]','vp','eye','factor','part','pulse','paint','bump'])
     this.u[name]=g.getUniformLocation(this.pg,name);
   const asset=load(),{doc}=asset;
   this.rig=new Rig(asset);
   const buffers=new Map();
   const bind=(i,target)=>{
     const acc=doc.accessors[i],b=acc.bufferView;
     if(!buffers.has(b)){
       buffers.set(b,g.createBuffer());g.bindBuffer(target,buffers.get(b));
       g.bufferData(target,asset.view(b),g.STATIC_DRAW)
     }else g.bindBuffer(target,buffers.get(b));
     return acc
   };
   this.parts=doc.meshes[0].primitives.map(p=>{
     const vao=g.createVertexArray();g.bindVertexArray(vao);
     const names=['POSITION','NORMAL','JOINTS_0','WEIGHTS_0','TEXCOORD_0','COLOR_0'];
     names.forEach((name,i)=>{
       if(p.attributes[name]===undefined)return;
       const a=bind(p.attributes[name],g.ARRAY_BUFFER);
       g.enableVertexAttribArray(i);
       g.vertexAttribPointer(i,+a.type.at(-1),a.componentType,!!a.normalized,doc.bufferViews[a.bufferView].byteStride||0,a.byteOffset||0)
     });
     const mat=doc.materials[p.material],base=mat.pbrMetallicRoughness;
     return {vao,index:bind(p.indices,g.ELEMENT_ARRAY_BUFFER),part:p.material,
       color:base.baseColorTexture?.index,bump:mat.normalTexture?.index,
       factor:(base.baseColorFactor||[1,1,1]).slice(0,3)}
   });
   g.bindVertexArray(null);
   this.projection=mat4.create();this.view=mat4.create();
 }
 texture(image){
   const g=this.g,tex=g.createTexture();
   g.bindTexture(g.TEXTURE_2D,tex);
   if(Array.isArray(image))g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(image));
   else g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,image);
   g.generateMipmap(g.TEXTURE_2D);
   return tex
 }
 draw(w,h,q,m){
   const {g,u,projection,view}=this;
   const shared=m.shared||{};
   const rig=shared.rig??=this.rig;
   const skin=shared.skin??=rig.advance(q,m);
   if(!rig.asset.images)return;
   g.activeTexture(g.TEXTURE0);
   if(!this.maps){
     this.white=this.texture([255,255,255,255]);this.flat=this.texture([128,128,255,255]);
     this.maps=rig.asset.doc.textures.map(t=>this.texture(rig.asset.images[t.source]))
   }
   const aspect=w/h,head=rig.world[12],hips=rig.world[1];
   const dynamic=m.camera!==false;
   const push=dynamic ? .5+.5*Math.sin(rig.phase*.71-.86):.3;
   const narrow=Math.max(0,Math.min(1,(1.78-aspect)*.95));
   const angle=1.19-.59*push-.23*narrow;
   const zoom=dynamic ? .34*q.low+.42*q.hit:0;
   const dist=8.9-3.08*push-zoom;
   const behind=(2.9-1.79*push)*(1-.92*narrow);
   const follow=.46+.32*push;
   const aim=[head[12]*(.64+.25*push),hips[13]+(head[13]-hips[13])*follow+.08,head[14]-behind];
   const eye=[aim[0]+dist*Math.sin(angle),aim[1]+dist*(.17-.27*push),aim[2]+dist*Math.cos(angle)];
   mat4.perspective(projection,.61,aspect,.18,35);
   mat4.lookAt(view,eye,aim,[0,1,0]);mat4.multiply(projection,projection,view);
   g.enable(g.DEPTH_TEST);g.disable(g.CULL_FACE);g.useProgram(this.pg);
   g.uniformMatrix4fv(u.vp,false,projection);
   g.uniformMatrix4fv(u['bones[0]'],false,skin);
   g.uniform3fv(u.eye,eye);g.uniform3f(u.pulse,q.low,q.air,q.hit);
   g.uniform1i(u.paint,0);g.uniform1i(u.bump,1);
   g.bindSampler(0,null);g.bindSampler(1,null);g.vertexAttrib4f(5,1,1,1,1);
   for(const p of this.parts){
     g.bindVertexArray(p.vao);
     g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,this.maps[p.color]||this.white);
     g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,this.maps[p.bump]||this.flat);
     g.uniform3fv(u.factor,p.factor);g.uniform1i(u.part,p.part);
     g.drawElements(g.TRIANGLES,p.index.count,p.index.componentType,p.index.byteOffset||0)
   }
   g.bindVertexArray(null);g.disable(g.DEPTH_TEST);g.activeTexture(g.TEXTURE0)
 }
}
