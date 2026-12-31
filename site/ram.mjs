// The auspicious ram: a second head for the show, drawn in the manner of
// Chinese bronze and cloud-scroll ornament. Coiled horns, calm almond eyes,
// wool that curls like ruyi clouds, and a flaming pearl above the brow. Every
// particle lies on a brush stroke and travels along it. Built from curves
// alone, with a fixed seed, so each show starts from the same drawing.
const TAU=Math.PI*2;
function rng(seed){let s=seed>>>0;return()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)}
// A smooth line through the given points.
function through(pts,steps=24){
 const out=[],p=i=>pts[Math.max(0,Math.min(pts.length-1,i))];
 for(let i=0;i<pts.length-1;i++)for(let k=0;k<steps;k++){
   const t=k/steps,a=p(i-1),b=p(i),c=p(i+1),d=p(i+2);
   out.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)))
 }
 out.push(pts[pts.length-1]);return out
}
// A coil around a centre: the angle runs from a0 by `turn` radians while the radius goes from r0 to r1.
function coil(cx,cy,r0,r1,a0,turn,n=160){
 return Array.from({length:n+1},(_,i)=>{const u=i/n,r=r0*(r1/r0)**u,a=a0+turn*u;return [cx+r*Math.cos(a),cy+r*Math.sin(a)]})
}
const offset=(line,d)=>line.map((p,i)=>{
 const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
 const w=typeof d==='function'?d(i/(line.length-1)):d;
 return [p[0]-(b[1]-a[1])/L*w,p[1]+(b[0]-a[0])/L*w]
});
// The strokes of the right half. Each has a line, a brush width, a weight for
// its share of particles, and a heat that picks its place between red and gold.
export function strokes(){
 const list=[],add=(line,width,weight,heat,taper=0)=>list.push({line,width,weight,heat,taper});
 // Horn: a tapering coil of one and a half turns with ribs across it.
 const horn=coil(.305,.085,.262,.04,2.62,-9.9,260),girth=u=>.058*(1-u)**.8+.005;
 add(offset(horn,girth),.0035,2.3,.78);add(offset(horn,u=>-girth(u)),.0035,2.3,.7);
 add(horn,.004,.8,.5);
 add(offset(horn,u=>.5*girth(u)),.012,.55,.3);add(offset(horn,u=>-.5*girth(u)),.012,.55,.3);
 let along=0;
 for(let i=1;i<horn.length;i++){
   const u=i/(horn.length-1),step=Math.hypot(horn[i][0]-horn[i-1][0],horn[i][1]-horn[i-1][1]);
   along+=step;
   if(along>.0125+.012*(1-u)&&u<.93){
     along=0;const g=girth(u),a=horn[i-1],b=horn[i],L=step||1,nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L,tx=(b[0]-a[0])/L,ty=(b[1]-a[1])/L;
     // Each rib bows toward the tip of the horn.
     add(Array.from({length:9},(_,k)=>{const v=k/4-1,bow=.35*g*(1-v*v);return [b[0]+nx*g*v+tx*bow,b[1]+ny*g*v+ty*bow]}),.0022,1.5,.95)
   }
 }
 // Face.
 add(through([[0,.222],[.05,.216],[.092,.186],[.118,.12],[.128,.04],[.112,-.05],[.085,-.12],[.066,-.185],[.05,-.222],[0,-.243]]),.0042,2.6,.75);
 add(through([[.004,.2],[.026,.15],[.03,.05],[.027,-.06],[.03,-.115],[.046,-.15]]),.003,1.3,.55);
 add(through([[.1,.15],[.094,.06],[.088,-.02],[.07,-.1],[.058,-.16]]),.006,.6,.3);
 add(through([[.05,.17],[.06,.1],[.058,.0],[.05,-.09]]),.007,.45,.25);
 // Nose, a small smile and the nostril.
 add(through([[0,-.146],[.018,-.15],[.036,-.166],[.046,-.184],[.036,-.196],[.022,-.188]]),.003,1.6,1.);
 add(through([[0,-.158],[0,-.2]]),.0026,1.2,.9);
 add(through([[0,-.2],[.02,-.212],[.042,-.21],[.056,-.196]]),.0028,1.5,.95);
 // Eye: two lids meeting in points, and the level pupil of a goat in gold.
 const eye=[.072,.052],tilt=.16,lid=(sign,h)=>Array.from({length:25},(_,k)=>{
   const v=k/12-1,x=v*.043,y=sign*h*(1-v*v)**.8;
   return [eye[0]+x*Math.cos(tilt)-y*Math.sin(tilt),eye[1]+x*Math.sin(tilt)+y*Math.cos(tilt)]});
 add(lid(1,.019),.0028,2.6,1.25);add(lid(-1,.013),.0026,2.2,1.1);
 add(lid(1,.004).slice(6,19),.0052,2.4,1.5);
 add(through([[.02,.092],[.05,.104],[.09,.1],[.122,.082]]),.0034,1.6,.85);
 add(through([[.118,.058],[.136,.062],[.15,.072]]),.0026,1.,.8);
 // Ear: a leaf under the coil of the horn.
 add(through([[.122,.022],[.16,.004],[.2,-.03],[.226,-.07]]),.0032,1.5,.7);
 add(through([[.118,-.012],[.15,-.05],[.19,-.07],[.226,-.07]]),.0032,1.5,.65);
 add(through([[.13,.004],[.17,-.03],[.21,-.062]]),.007,.5,.3);
 // Wool on the brow: three curls, and a row of cloud curls down the neck.
 for(const [x,y,r,a] of [[.05,.168,.021,2.2],[.086,.136,.017,2.6]])add(coil(x,y,r,.004,a,5.6,60),.0026,1.7,.85);
 for(const [x,y,r,a,t] of [[.15,-.118,.044,2.4,-6.8],[.122,-.2,.04,2.,-6.6],[.19,-.196,.034,.6,6.4],[.088,-.268,.034,2.2,-6.6],[.228,-.128,.028,.2,6.2],[.158,-.272,.03,1.,6.4]])
   add(coil(x,y,r,.0045,a,t,70),.0028,1.7,.8);
 // A ruyi cloud trailing away from the neck.
 add(through([[.19,-.24],[.25,-.25],[.31,-.235],[.37,-.25],[.43,-.29]]),.0036,1.3,.7,1);
 add(through([[.2,-.275],[.26,-.292],[.33,-.285],[.39,-.31]]),.003,1.1,.6,1);
 add(coil(.27,-.2,.042,.005,-1.2,6.2,70),.003,1.7,.85);add(coil(.345,-.2,.032,.004,-1.,6.,60),.0028,1.6,.8);add(coil(.405,-.238,.022,.004,-.8,5.6,50),.0026,1.5,.8);
 // Beard: long strokes that end in curls.
 for(const [x0,bend,len,curl] of [[.004,.01,.2,.02],[.02,.03,.18,.024],[.038,.055,.15,.02],[.012,-.012,.13,.014]]){
   const tip=[x0+bend,-.243-len];
   add(through([[x0,-.24],[x0+bend*.2,-.24-len*.35],[x0+bend*.9,-.24-len*.7],tip]),.0034,1.5,.75,1);
   add(coil(tip[0]+curl,tip[1],curl,.003,Math.PI,-5.4,50),.0026,1.5,.9)
 }
 // Fine hair fills the face. Each strand runs down and away from the nose.
 const face=through([[0,.222],[.05,.216],[.092,.186],[.118,.12],[.128,.04],[.112,-.05],[.085,-.12],[.066,-.185],[.05,-.222],[0,-.243]]);
 const inside=(x,y)=>{let hit=false;for(let i=0,j=face.length-1;i<face.length;j=i++){const a=face[i],b=face[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])hit=!hit}return hit};
 const pick=rng(77);
 for(let i=0;i<420;i++){
   const x=pick()*.13,y=.22-pick()*.46,len=.03+.05*pick(),lean=.9*x+.03*(pick()-.5);
   if(!inside(x,y)||!inside(x+lean*len,y-len)||Math.hypot(x-.072,y-.052)<.03)continue;
   add(through([[x,y],[x+lean*len*.4+.004*(pick()-.5),y-len*.5],[x+lean*len,y-len]],6),.0016,.42,.18+.3*pick(),1)
 }
 // The pearl between the horns, with three tongues of flame.
 add(coil(0,.312,.03,.03,0,Math.PI,40),.003,2.,1.5);add(coil(0,.312,.014,.003,1.,4.8,40),.003,1.6,1.4);
 for(const [x,h,lean] of [[.0,.1,.0],[.03,.07,.022],[.052,.045,.036]])
   add(through([[x,.338],[x+lean*.3+.012,.338+h*.4],[x+lean-.006,.338+h*.75],[x+lean+.004,.338+h]]),.0036,1.3,1.3,1);
 return list
}
let made;
export function ram(limit=150000){
 if(made&&made.length===limit*8)return made;
 const random=rng(0x2027e),all=strokes(),gauss=()=>(random()+random()+random()-1.5)*.82;
 // Arc length tables decide how many particles each stroke receives.
 const tables=all.map(s=>{const d=[0];for(let i=1;i<s.line.length;i++)d.push(d[i-1]+Math.hypot(s.line[i][0]-s.line[i-1][0],s.line[i][1]-s.line[i-1][1]));return d});
 const share=all.map((s,i)=>(tables[i].at(-1)+.004)*s.weight*(s.width/.003)**.5),total=share.reduce((a,b)=>a+b,0);
 const out=new Float32Array(limit*8);let n=0;
 all.forEach((s,k)=>{
   const d=tables[k],L=d.at(-1),count=k===all.length-1?limit-n:Math.min(limit-n,Math.round(limit*share[k]/total));
   for(let i=0;i<count;i++){
     // Brush pressure: full in the body of a stroke, lighter where it lifts off.
     let u=random();if(s.taper&&random()<u*u*.85)u=random()*u;
     const at=u*L;let j=1;while(j<d.length-1&&d[j]<at)j++;
     const a=s.line[j-1],b=s.line[j],seg=d[j]-d[j-1]||1,f=(at-d[j-1])/seg;
     let tx=(b[0]-a[0])/seg,ty=(b[1]-a[1])/seg;
     const spread=gauss()*s.width*(s.taper?1-.6*u:1);
     const side=i&1?1:-1;
     let x=a[0]+(b[0]-a[0])*f-ty*spread,y=a[1]+(b[1]-a[1])*f+tx*spread;
     if(x<0){x=-x;tx=-tx}
     const z=.22*Math.exp(-18*x*x-10*(y+.04)**2)+.07*Math.exp(-70*x*x-50*(y+.15)**2)-.13+.03*s.heat+(x>.15&&y>-.08?.05*Math.sin(at*150):0);
     out.set([side*x,y,z,side*tx,ty,random(),random(),Math.min(1.5,s.heat*(.8+.4*random()))],n*8);n++
   }
 });
 return made=out
}
