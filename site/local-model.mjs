// Local, untextured Wavefront geometry. Materials, links and image names are
// deliberately ignored. Accumulate area-weighted normals after triangulation.
export function readOBJ(text){
 const xyz=[],elements=[],lo=[Infinity,Infinity,Infinity],hi=lo.map(v=>-v);
 for(const line of text.split(/\r?\n/)){
   const [kind,...args]=line.split('#',1)[0].trim().split(/\s+/);
   if(kind==='v'){
     for(let i=0;i<3;i++){
       const v=Number(args[i]);if(!Number.isFinite(v))throw Error('Invalid vertex');
       xyz.push(v);lo[i]=Math.min(lo[i],v);hi[i]=Math.max(hi[i],v)
     }
   }
   if(kind==='f'){
     const polygon=args.map(part=>{
       const v=Number(part.split('/')[0]),p=v<0?xyz.length/3+v:v-1;
       if(!Number.isInteger(p)||p<0||p>=xyz.length/3)throw Error('Invalid index');
       return p
     });
     for(let i=2;i<polygon.length;i++)elements.push(polygon[0],polygon[i-1],polygon[i])
   }
   if(elements.length>3000000||xyz.length>3000000)throw Error('Use a model under 1M triangles')
 }
 const n=xyz.length/3,scale=Math.max(...hi.map((v,i)=>v-lo[i]));
 if(!elements.length||!(scale>0&&Number.isFinite(scale)))throw Error('No mesh in this OBJ');
 const norm=new Float32Array(xyz.length),vertices=new Int16Array(n*7);
 for(let i=0;i<elements.length;i+=3){
   const a=elements[i]*3,b=elements[i+1]*3,c=elements[i+2]*3;
   for(let j=0;j<3;j++){
     const u=(j+1)%3,v=(j+2)%3;
     const value=(xyz[b+u]-xyz[a+u])*(xyz[c+v]-xyz[a+v])-(xyz[b+v]-xyz[a+v])*(xyz[c+u]-xyz[a+u]);
     norm[a+j]+=value;norm[b+j]+=value;norm[c+j]+=value
   }
 }
 for(let i=0;i<n;i++){
   const size=Math.hypot(norm[3*i],norm[3*i+1],norm[3*i+2])||1;
   for(let a=0;a<3;a++){
     vertices[i*7+a]=Math.round((xyz[3*i+a]-(lo[a]+hi[a])/2)/scale*65532);
     vertices[i*7+3+a]=Math.round(norm[i*3+a]/size*32766)
   }
   vertices[i*7+6]=30400
 }
 return {vertices,idx:new Uint32Array(elements)}
}
