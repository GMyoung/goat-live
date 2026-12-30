// V3 emitter from archive-first-version/particles.js. Decode original RGBA
// at build time. Seed its original random sampler for repeatable shows.
const {PNG}=require('pngjs');
const fs=require('node:fs');
function originalGoat(limit=190000){
  const {width:w,height:h,data:rgba}=PNG.sync.read(fs.readFileSync(__dirname+'/site/assets/ritual.png'));
  let prng=0x73ca11;
  const random=()=>((prng=(Math.imul(prng,1664525)+1013904223)>>>0)/4294967296);
  const points=new Float32Array(limit*8);
  let n=0;
  const red=(x,y)=>rgba[(y*w+x)*4];
  for(let i=0;i<limit*23&&n<limit*8;i++){
    const u=3+random()*(w-6),v=3+random()*(h-6);
    const x=u|0,y=v|0,light=red(x,y),green=rgba[(y*w+x)*4+1];
    if(light<26||random()>(light/255)**1.55)continue;
    // Short-range structure tensor keeps velocities parallel to individual fur strands.
    let xx=0,yy=0,xy=0;
    for(let j=y-1;j<=y+1;j++)for(let k=x-1;k<=x+1;k++){
      const gx=red(k+1,j)-red(k-1,j),gy=red(k,j-1)-red(k,j+1);
      xx+=gx*gx;yy+=gy*gy;xy+=gx*gy;
    }
    const a=.5*Math.atan2(2*xy,xx-yy)+Math.PI/2;
    const px=(u-w/2)/h,py=.5-v/h;
    let tx=Math.cos(a),ty=Math.sin(a);
    if((Math.abs(px)>.25&&py>.01)?tx*px<0:ty>0){tx=-tx;ty=-ty}
    const z=.24*Math.exp(-18*px*px-10*(py+.06)**2)+.08*Math.exp(-70*px*px-50*(py+.14)**2)-.14+.025*light/255;
    points.set([px,py,z,tx,ty,random(),random(),Math.min(1.5,green/160)],n);n+=8;
  }
  return points.subarray(0,n)
}

module.exports={originalGoat};
