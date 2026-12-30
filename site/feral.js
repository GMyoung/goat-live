// Feral, second form. A volume between two Catmull-Rom rails produces a
// family of hairs. Point tangents are the derivatives of the individual
// hairs, so a point on the curl travels back towards the face.
const {cos,sin,PI,hypot}=Math;
const mix=(a,b,t)=>a+(b-a)*t;
export function at(rail,t){
 const n=rail.length/2-1,x=t*n,i=Math.min(n-1,Math.floor(x)),f=x-i;
 const sample=j=>{
   const a=rail[2*Math.max(0,i-1)+j],b=rail[2*i+j],c=rail[2*i+2+j],d=rail[2*Math.min(n,i+2)+j];
   return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))
 };
 return [sample(0),sample(1)]
}
let cache;
export function feral(){
 if(cache)return cache;
 let state=21473;
 const rand=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
 const verts=[];
 function strand(fn,brightness,density=1,speed=1){
   let [x,y,z]=fn(0);
   for(let j=1;j<=72;j++){
     const [a,b,c]=fn(j/72),dx=a-x,dy=b-y,L=hypot(dx,dy);
     const count=Math.floor(L*density+rand());
     for(let k=0;k<count;k++){
       const u=(k+rand())/count;
       const xx=mix(x,a,u),yy=mix(y,b,u);
       for(const side of [-1,1]){
         const energy=brightness*(.84+.32*rand()),r=rand();
         verts.push((side*xx+rand()-.5)/1024,(500-yy+rand()-.5)/1024,mix(z,c,u)/1024,
           side*dx/L*speed,-dy/L*speed,r<.026?.83+rand()*.17:r*.74,rand(),energy)
       }
     }
     x=a;y=b;z=c
   }
 }
 function coat(A,B,lines,depth,light=.62,density=1.02,wave=3,speed=.85){
   for(let l=0;l<lines;l++){
     const v=l===0?0:l===lines-1?1:(l+rand()*.58)/(lines-1);
     const phase=rand()*6.28,power=light*((l===0||l===lines-1)?1.44:.38+.64*rand());
     strand(t=>{
       const a=at(A,t),b=at(B,t),w=wave*sin(PI*t)*sin(15*t+5*v+phase*.46);
       return [mix(a[0],b[0],v)+w,mix(a[1],b[1],v)+w*.48,depth+12*sin(PI*v)*sin(PI*t)]
     },power,density,speed)
   }
 }
 // Spiral horns. Raised rings run across the growth direction, thinning
 // to almost nothing where the horn turns back in on itself.
 const outer=[0,268,119,114,311,26,454,29,619,101,724,221,748,349,709,462,632,512,569,494,565,455,593,423];
 const inner=[122,402,207,298,304,244,443,225,556,252,646,317,678,386,672,457,637,496,589,490,574,454,593,423];
 function shell(t,v){
   const a=at(outer,t),b=at(inner,t);
   const arch=sin(PI*v)*sin(PI*t);
   const x=mix(a[0],b[0],v)+arch*31*cos(t*5);
   const y=mix(a[1],b[1],v)-arch*(28+13*cos(t*16))-(1-v)*(1-t)*5*sin(t*116);
   return [x,y,28*sin(v*PI)-47*sin(PI*t)]
 }
 for(let j=0;j<43;j++){
   const v=j/42;
   strand(t=>shell(t,v+.009*sin(t*94+j*.27)*sin(v*PI)),j<2||j===42?1.08:.22+rand()*.28,.95)
 }
 for(let j=0;j<182;j++){
   const t=(j+rand()*.47)/183;
   strand(v=>shell(Math.min(.999,t+.022*sin(v*PI)*sin(PI*t)),v),j%7===0?.95:.34+rand()*.28,j%7===0?1.5:.88,.55)
 }
 // Ears, inner folds, crown and swept brows.
 coat([185,379,292,318,404,291,482,266],[242,457,315,424,388,391,482,266],24,-46,.6);
 coat([232,432,310,371,397,337,482,266],[236,450,326,411,401,351,482,266],9,-38,.67);
 coat([0,246,26,218,28,284,8,357,1,488],[0,264,84,191,141,264,185,358,49,444],34,5,.57,1.09,5);
 coat([47,446,90,404,157,369,219,348],[46,446,121,415,173,385,219,348],12,34,1.01);
 coat([49,440,73,419,126,394,218,355],[52,443,117,405,174,378,218,355],5,34,1.24,1.42);
 // The two halves of the iris leave an unlit vertical pupil.
 for(const [left,right] of [[94,108],[113,127]]){
   for(let j=0;j<13;j++){
     const x=mix(left,right,j/12),v=(x-110)/17,y=423-.52*(x-110);
     strand(t=>[x+.8*sin(PI*t),y+t*(3+19*(1-v*v)),32],1.98,2.5,.067)
   }
 }
 coat([56,450,98,462,144,455,174,409],[40,509,84,484,143,474,183,399],12,16,.55);
 // Muzzle, nose leather, nostrils and fangs.
 coat([1,431,1,522,4,566,0,599],[74,439,68,500,99,562,118,623],28,42,.59,1.14,3);
 coat([1,582,55,551,71,585,28,632],[0,615,47,579,57,587,25,630],12,58,.92,1.14,1,.37);
 coat([48,517,85,531,105,584,81,620,4,646],[85,476,101,544,132,592,92,640,3,653],18,39,.69);
 coat([4,655,43,671,98,645],[0,677,47,678,105,637],8,33,.69);
 coat([59,648,61,663,62,682],[75,645,69,661,62,682],8,40,1.25,1.65,0,.22);
 // A separate root for every cheek tuft and a tapered, winding beard.
 coat([146,467,208,453,249,476,288,517],[98,484,162,488,218,470,288,517],11,5,.9);
 for(let i=0;i<8;i++){
   const s=i/7,x=258-143*s,y=579+245*s;
   coat([214-105*s,445+s*131,x-25,492+s*161,x+11,y-65,x,y],
     [141-72*s,480+s*136,x-98,519+s*168,x-28,y-45,x,y],12,-7-17*s,.52,.88,6)
 }
 coat([0,677,12,746,1,829,10,915,0,1000],[134,634,127,738,91,826,38,905,0,1000],46,7,.62,1.1,7);
 cache=new Float32Array(verts);return cache
}
