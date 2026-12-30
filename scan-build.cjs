// Stanford 3D Scanning Repository. The only data distributed are triangle
// indices, positions, normals, and ambient visibility computed on vertices.
const fs=require('node:fs'),z=require('node:zlib');
function buildScan(){
 const src=z.gunzipSync(fs.readFileSync('site/assets/dragon_vrip_res2.ply.gz')).toString();
 const n=+src.match(/element vertex (\d+)/)[1],m=+src.match(/element face (\d+)/)[1];
 const lines=src.split('end_header')[1].trim().split('\n');
 const p=new Float32Array(3*n),normal=p.slice(),idx=new Uint32Array(m*3);
 const lo=[1,1,1],hi=[-1,-1,-1];
 for(let i=0;i<n;i++){
   const a=lines[i].trim().split(/\s+/).map(Number);
   a.forEach((v,j)=>{lo[j]=Math.min(lo[j],v);hi[j]=Math.max(hi[j],v);p[i*3+j]=v})
 }
 const scale=1/Math.max(...hi.map((h,i)=>h-lo[i]));
 for(let i=0;i<p.length;i++)p[i]=(p[i]-(lo[i%3]+hi[i%3])*.5)*scale;
 for(let i=0;i<m;i++){
   const [,a,b,c]=lines[i+n].trim().split(/\s+/).map(Number);
   if(!(a<n&&b<n&&c<n))throw Error('bad PLY');
   idx.set([a,b,c],3*i);
   const u=3*a,v=3*b,w=3*c;
   for(let j=0;j<3;j++){
     const s=(j+1)%3,t=(j+2)%3;
     const cross=(p[v+s]-p[u+s])*(p[w+t]-p[u+t])-(p[v+t]-p[u+t])*(p[w+s]-p[u+s]);
     normal[u+j]+=cross;normal[v+j]+=cross;normal[w+j]+=cross
   }
 }
 for(let i=0;i<normal.length;i+=3){
   const k=Math.hypot(normal[i],normal[i+1],normal[i+2])||1;
   for(let j=0;j<3;j++)normal[i+j]/=k
 }
 // Cosine-weighted self-shadowing sampled along a Fibonacci sphere.
 const ao=new Float32Array(n),S=384,grid=new Float32Array(S*S),offset=new Int32Array(n),dep=new Float32Array(n);
 const count=42;
 for(let j=0;j<count;j++){
   const a=2.399963*j,y=(j+.5)*2/count-1,r=Math.sqrt(1-y*y),u=Math.sin(a),v=Math.cos(a);
   grid.fill(-2);
   for(let i=0;i<n;i++){
     const x=p[i*3],h=p[i*3+1],z=p[i*3+2];
     const X=Math.floor((.5+(v*x-u*z)*.74)*S),Y=Math.floor((.5+(h*r-y*(u*x+v*z))*.74)*S);
     const l=offset[i]=Y*S+X;
     const d=dep[i]=r*(u*x+v*z)+y*h;
     for(const k of [l,l-1,l+1,l-S,l+S])if(grid[k]<d)grid[k]=d
   }
   for(let i=0;i<n;i++)if(grid[offset[i]]<dep[i]+.009)
      ao[i]+=Math.max(0,r*(u*normal[3*i]+v*normal[3*i+2])+y*normal[3*i+1])*4/count;
 }
 const data=new Int16Array(n*7);
 for(let i=0;i<n;i++){
   for(let j=0;j<3;j++){
     data[i*7+j]=Math.round(p[i*3+j]*65532);
     data[i*7+3+j]=Math.round(normal[i*3+j]*32766)
   }
   data[i*7+6]=Math.round(Math.min(1,ao[i])*32766)
 }
 const bytes=[];let last=0;
 for(const vertex of idx){
   const d=vertex-last;last=vertex;let k=(d<<1)^(d>>31);
   while(k>=128){bytes.push((k&127)|128);k>>>=7}bytes.push(k)
 }
 return {vertices:Buffer.from(data.buffer).toString('base64'),faces:Buffer.from(bytes).toString('base64'),count:idx.length}
}
module.exports={buildScan};
