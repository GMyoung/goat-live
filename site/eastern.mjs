// The embedded vinish.dev Eastern Dragon uses one skin. Keep each action's
// original keyframes, including jaw, toes and tail. Blend local rotations
// before evaluating the hierarchy. No deformation is inferred from a picture.
import {mat4,quat,vec3} from 'gl-matrix';
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=x=>x*x*(3-2*x);
export function unpack(bytes){
 const dv=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 const end=20+dv.getUint32(12,true);
 const doc=JSON.parse(new TextDecoder().decode(bytes.subarray(20,end)));
 const base=end+8;
 const view=i=>{
   const b=doc.bufferViews[i],start=base+(b.byteOffset||0);
   return bytes.subarray(start,start+b.byteLength)
 };
 const floats=i=>{
   const a=doc.accessors[i],v=view(a.bufferView);
   return new Float32Array(v.buffer,v.byteOffset+(a.byteOffset||0),a.count*({SCALAR:1,VEC3:3,VEC4:4,MAT4:16}[a.type]))
 };
 return {doc,view,floats}
}
export class Rig{
 constructor(asset){
   const {doc,floats}=asset;
   this.asset=asset;this.nodes=doc.nodes;this.joints=doc.skins[0].joints;
   this.inverse=floats(doc.skins[0].inverseBindMatrices);
   this.world=doc.nodes.map(()=>mat4.create());
   this.matrices=new Float32Array(16*this.joints.length);
   this.parent=doc.nodes.map((_,i)=>doc.nodes.findIndex(n=>n.children?.includes(i)));
   this.clips={};
   for(const anim of doc.animations){
     const tracks=anim.channels.map(c=>{
       const s=anim.samplers[c.sampler],q=c.target.path==='rotation';
       return {node:c.target.node,q,n:q?4:3,t:floats(s.input),v:floats(s.output)}
     });
     this.clips[anim.name]={tracks,length:Math.max(...tracks.map(t=>t.t.at(-1)))}
   }
   this.buffers=[0,1].map(()=>doc.nodes.map(n=>({p:vec3.clone(n.translation||[0,0,0]),r:quat.clone(n.rotation||[0,0,0,1])})));
   this.phase=0;this.name='Fly';this.time=0;this.mix=1;this.showAge=0
 }
 sample(name,seconds,pose){
   const clip=this.clips[name],t=seconds%clip.length;
   for(const ch of clip.tracks){
     const {n,v,q,node}=ch,k=pose[node];
     let i=0;
     while(i+2<ch.t.length&&t>ch.t[i+1])i++;
     const f=(t-ch.t[i])/(ch.t[i+1]-ch.t[i]||1);
     if(q)quat.slerp(k.r,v.subarray(i*n,i*n+4),v.subarray(i*n+4,i*n+8),f);
     else for(let j=0;j<3;j++)k.p[j]=lerp(v[i*n+j],v[(i+1)*n+j],f)
   }
 }
 pose(name,time,previous=name,prevTime=time,mix=1){
   const [cur,old]=this.buffers;
   this.sample(name,time,cur);
   if(mix<1)this.sample(previous,prevTime,old);
   for(let i=0;i<this.joints.length;i++){
     const j=this.joints[i],{p,r}=cur[j],mat=this.world[j];
     if(mix<1){
        quat.slerp(r,old[j].r,r,mix);vec3.lerp(p,old[j].p,p,mix)
     }
     mat4.fromRotationTranslation(mat,r,p);
     const parent=this.parent[j];
     if(parent>=0)mat4.multiply(mat,this.world[parent],mat);
     mat4.multiply(this.matrices.subarray(i*16,i*16+16),mat,this.inverse.subarray(i*16,i*16+16))
   }
   return this.matrices
 }
 advance(q,m){
   const dt=m.refresh?0:Math.min(.14,m.dt)*(.27+.73*m.speed);
   this.phase+=dt;this.time+=dt*(.91+.23*q.low+.12*q.air);this.showAge+=dt;
   this.mix=Math.min(1,this.mix+dt/.4);
   this.prevTime=(this.prevTime||0)+dt;
   const requested=m.action||'Auto';
   let next=this.name;
   if(requested!=='Auto')next=requested;
   else if(m.cue.hit||q.drop&&q.drop!==this.lastDrop)next='Attack';
   else if(this.name==='Attack'&&this.time<1.18||this.name==='Roar'&&this.time<2.34)next=this.name;
   else if(m.cue.mode==='break')next='Idle';
   else if(this.showAge>6.5&&this.name==='Fly')next='Roar';
   else next='Fly';
   if(q.drop)this.lastDrop=q.drop;
   if(next!==this.name){
     this.previous=this.name;this.prevTime=this.time;this.name=next;
     this.time=0;this.mix=m.refresh?1:0;this.showAge=0
   }
   return this.pose(this.name,this.time,this.previous,this.prevTime,smooth(this.mix))
 }
}
