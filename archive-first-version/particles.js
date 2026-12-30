// Each luminous point has a tangent on the engraved surface, depth, a phase and an individual lifespan.
// The source image is sampled once at startup. It is never rendered as a plane.
const vert = `#version 300 es
precision highp float;
in vec3 pos;
in vec2 tangent;
in vec3 seed;
uniform vec2 size,offset;
uniform vec3 ink, flame;
uniform float t, bass, air, burst, speed, point, kick, gain, bend;
out vec4 color;
void main(){
  vec3 p=pos;
  float r=seed.x;
  float s=fract(speed*t*(.34+r*.56)+seed.y);
  float life=sin(3.14159*s);
  float sweep=sin(p.y*20.+abs(p.x)*14.-t*2.8);
  float d=(s-.5)*(.007+r*r*.058+air*.023)*speed;
  p.xy+=tangent*d;
  float scatter=smoothstep(.81,1.,r)*life;
  float extent=burst*(r*r+.04)+scatter*(.105+.18*bass);
  float pulse=sin(length(pos.xy)*23.-t*3.1);
  p.xy+=tangent*pulse*(.003+.012*bass)*speed;
  p.xy+=pos.xy*(.004+.01*bass)*pulse*speed;
  float a=seed.y*6.283185+t*.82;
  vec3 v=vec3(sin(a),cos(a),sin(a*4.));
  p+=extent*(.72*p+.34*v+.5*vec3(tangent,0.));
  p.z+=.018*sweep*speed+.055*bass;
  // Separate horn and jaw motion, then transform the cloud in object space.
  float horn=smoothstep(.23,.62,abs(pos.x))*smoothstep(.04,.2,pos.y);
  p.y+=horn*(.046*sin(t*2.4+abs(pos.x)*4.)+.042*kick)*speed;
  p.x*=1.+horn*(.05*cos(t*2.8)+.07*bass);
  p.y-=(.043*bass+.022*kick)*smoothstep(.13,.29,-pos.y);
  p.x+=sin(pos.y*12.+t*2.5)*.016*smoothstep(.19,.44,-pos.y);
  p.z+=.085*kick*(1.-smoothstep(.0,.4,abs(pos.x)));
  vec2 muzzle=pos.xy-vec2(0.,-.13);
  p.xy+=muzzle*(.31*kick+.13*bass)*exp(-26.*dot(muzzle,muzzle));
  p.xy*=1./max(.56,1.-p.z*.47);
  p.x+=bend*sign(pos.x)*pow(abs(pos.x),2.);
  gl_Position=vec4(p.xy*size+offset,0.,1.);
  gl_PointSize=max(1.,point*(.65+seed.z*.4+scatter*1.65+air*.26+burst*1.3));
  float power=(.30+life*.92)*(.97+.27*sweep*speed+.37*bass)*(.88+.12*cos(seed.y*191.+t*3.));
  vec3 c=mix(ink,flame,clamp(seed.z*.68+air*.12+.08*sweep,0.,1.));
  color=vec4(c,gain*power*(.34+.39*seed.z)*(1.-.48*scatter));
}`;
const frag = `#version 300 es
precision highp float;
in vec4 color;
out vec4 outputColor;
void main(){
  vec2 a=gl_PointCoord-.5;
  float alpha=1.-smoothstep(.018,.25,dot(a,a));
  outputColor=vec4(color.rgb*alpha*color.a,1.);
}`;

function sample(image,limit){
  const c=document.createElement('canvas'),w=c.width=image.naturalWidth,h=c.height=image.naturalHeight;
  const ctx=c.getContext('2d');ctx.drawImage(image,0,0);
  const rgba=ctx.getImageData(0,0,w,h).data;
  const points=new Float32Array(limit*8);
  let n=0;
  const red=(x,y)=>rgba[(y*w+x)*4];
  for(let i=0;i<limit*23&&n<limit*8;i++){
    const u=3+Math.random()*(w-6),v=3+Math.random()*(h-6);
    const x=u|0,y=v|0,light=red(x,y),green=rgba[(y*w+x)*4+1];
    if(light<26||Math.random()>(light/255)**1.55)continue;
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
    points.set([px,py,z,tx,ty,Math.random(),Math.random(),Math.min(1.5,green/160)],n);n+=8;
  }
  return points.subarray(0,n)
}

export class Emitter {
  constructor(stage){
    this.c=document.createElement('canvas');this.c.id='embers';
    stage.querySelector('#art').after(this.c);
    const g=this.gl=this.c.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:true});
    this.c.style.mixBlendMode='screen';
    if(!g){this.ctx=this.c.getContext('2d');return}
    const program=this.program=g.createProgram();
    for(const [type,src] of [[g.VERTEX_SHADER,vert],[g.FRAGMENT_SHADER,frag]]){
      const sh=g.createShader(type);g.shaderSource(sh,src);g.compileShader(sh);
      if(!g.getShaderParameter(sh,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(sh));
      g.attachShader(program,sh);
    }
    g.linkProgram(program);g.useProgram(program);
    if(!g.getProgramParameter(program,g.LINK_STATUS))throw Error(g.getProgramInfoLog(program));
    g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);
    this.u={};
    for(let i=0;i<g.getProgramParameter(program,g.ACTIVE_UNIFORMS);i++){
      const {name}=g.getActiveUniform(program,i);
      this.u[name]=g.getUniformLocation(program,name)
    }
  }
  async load(url){
    this.lastUrl=url;
    const img=new Image();img.src=url;await img.decode();
    const g=this.gl;
    this.ratio=img.width/img.height;
    if(this.lastUrl!==url)return;
    const p=sample(img,g?190000:52000);
    this.count=p.length/8;
    if(!g){this.cpu=p;return}
    if(!this.buf)this.buf=g.createBuffer();
    g.bindBuffer(g.ARRAY_BUFFER,this.buf);g.bufferData(g.ARRAY_BUFFER,p,g.STATIC_DRAW);
    for(const [key,n,offset] of [['pos',3,0],['tangent',2,3],['seed',3,5]]){
      const i=g.getAttribLocation(this.program,key);
      g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,g.FLOAT,false,32,4*offset)
    }
  }
  draw(f){
    if(!this.count)return;
    const {w,h,cx,cy,scale,t,bass,air,burst,ink,flame,speed,kick,copies}=f;
    const g=this.gl,c=this.c,u=this.u;
    const dpr=Math.min(1.55,Math.max(1,devicePixelRatio,Math.min(1.55,820/h)),1920/w);
    const width=Math.round(w*dpr),height=Math.round(h*dpr);
    if(c.width!==width||c.height!==height){c.width=width;c.height=height}
    if(g){
      g.viewport(0,0,width,height);
      g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);
      g.uniform2f(u.size,2*scale/w,2*scale/h);
      g.uniform3fv(u.ink,ink);g.uniform3fv(u.flame,flame);
      const paint=(x,y,k,strength,bend)=>{
        g.uniform2f(u.offset,2*x/w-1,1-2*y/h);
        g.uniform2f(u.size,2*k/w,2*k/h);
        for(const [name,val] of Object.entries({t,bass,air,burst,speed,point:k*dpr*f.fine/369,kick,gain:strength,bend}))g.uniform1f(u[name],val);
        g.drawArrays(g.POINTS,0,this.count);
      };
      if(copies>.04)for(const sign of [-1,1])paint(w*(.5+sign*.335),cy+h*.05,Math.min(h*.63,w*.245),.74*copies,0.);
      paint(cx,cy,scale,1.07,.025+.12*bass);
    }else{
      const ctx=this.ctx,p=this.cpu;ctx.setTransform(dpr,0,0,dpr,0,0);
      ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation='lighter';
      ctx.fillStyle='rgb('+ink.map(v=>Math.floor(v*255)).join(',')+')';
      const sz=f.fine*Math.max(.78,scale/341);
      for(let i=0;i<p.length;i+=8){
        const s=(t*speed*(.38+p[i+5]*.53)+p[i+6])%1;
        const d=(s-.5)*(.007+.03*p[i+5]+burst)*speed;
        ctx.globalAlpha=Math.min(1,(.4+.45*Math.sin(s*Math.PI)+p[i+7]*.5)*(1+bass*.3));
        ctx.fillRect(cx+scale*(p[i]+p[i+3]*d),cy-scale*(p[i+1]+p[i+4]*d),sz,sz);
      }
    }
  }
}
