// Forty original looks drawn in the fragment shader. Every one keeps to the
// palette of the locked world, leaves most of the frame dark and moves on the
// drums: kick, snare and hat are the detected hits, beat is the phrase clock.
export const prelude=`#version 300 es
precision highp float;
uniform vec2 res,origin;
uniform vec4 clock,sound,drum,echo;
uniform vec2 full,slide;
uniform sampler2D prev,audio;
uniform float fade;
out vec4 outColor;
#define time clock.x
#define travel clock.y
#define beat clock.z
#define level clock.w
#define bass sound.x
#define air sound.y
#define strike sound.z
#define lookId sound.w
#define figure drum.w
#define kick drum.x
#define snare drum.y
#define hatv drum.z
const float PI=3.14159265,TAU=6.2831853;
const vec3 RED=vec3(.92,.075,.035),DEEP=vec3(.34,.012,.014),GOLD=vec3(1.,.6,.15),PALE=vec3(1.,.87,.53),IVORY=vec3(.95,.91,.8);
float hash(float n){return fract(sin(n*127.1+.7)*43758.5453);}
float hash2(vec2 p){vec3 u=fract(p.xyx*vec3(.1031,.103,.0973));u+=dot(u,u.yzx+33.33);return fract((u.x+u.y)*u.z);}
float noise(vec2 p){
 vec2 f=fract(p);p=floor(p);f=f*f*(3.-2.*f);
 return mix(mix(hash2(p),hash2(p+vec2(1,0)),f.x),mix(hash2(p+vec2(0,1)),hash2(p+1.),f.x),f.y);
}
float fbm(vec2 p){
 mat2 m=mat2(1.64,-1.2,1.2,1.64);
 return .54*noise(p)+.27*noise(m*p+18.)+.13*noise(m*m*p)+.06*noise(m*m*m*p);
}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float glint(float d,float w){return w*w/(d*d+w*w);}
float seg(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.));}
vec3 fire(float v){
 vec3 c=mix(vec3(0.),DEEP,smoothstep(.02,.28,v));
 c=mix(c,RED,smoothstep(.2,.55,v));
 c=mix(c,GOLD,smoothstep(.55,.82,v));
 return mix(c,PALE,smoothstep(.8,1.,v));
}
vec3 bone(float v){
 vec3 c=mix(vec3(0.),vec3(.12,.117,.122),smoothstep(.02,.28,v));
 c=mix(c,vec3(.42,.4,.37),smoothstep(.22,.56,v));
 return mix(c,IVORY,smoothstep(.55,.95,v));
}
vec3 scene(vec2 p,vec2 uv);
vec3 layers(vec2 p,vec2 uv,vec3 c);
`;
export const epilogue=`
void main(){
 vec2 frag=gl_FragCoord.xy-origin,uv=frag/res;
 vec2 p=(frag-.5*res)/res.y;
 // The focus does not sit in the middle for long. Every two bars it moves:
 // centre, left, right, a mirrored pair, or a corner. With the goat or an
 // ident on stage the drawing always stands aside.
 float place=hash(lookId*7.31+floor(beat/8.)*1.7),wide=.5*res.x/res.y;
 if(figure>.5)place=.32+.68*place;
 vec2 q=p;
 if(place<.3)q=p;
 else if(place<.48)q.x+=wide*.5;
 else if(place<.66)q.x-=wide*.5;
 else if(place<.86)q.x=abs(q.x)-wide*.52;
 else q-=vec2(wide*.5*sign(hash(lookId+3.)-.5),.17*sign(hash(lookId+5.)-.5));
 vec3 c=max(layers(q,uv,max(scene(q,uv),0.)),0.);
 c+=surround(p,uv,lookId);
 // On the low rungs of the energy ladder only the brightest lines remain.
 float l=dot(c,vec3(.3,.55,.15));
 c*=mix(smoothstep(.3,.9,l),1.,smoothstep(.1,.66,level));
 // A snare lifts every lit line for an instant. Hats put a fine shimmer on them.
 c*=1.+.4*snare+.3*hatv*step(.6,hash2(floor(frag/2.)+floor(time*40.)));
 // A trail of earlier frames, pushed, turned or slid a little each frame.
 if(echo.z>0.){
  vec2 a=vec2(res.x/res.y,1.);
  vec2 e=(rot(echo.y)*((uv-.5)*a))*echo.x/a+.5+slide;
  c=max(c,texture(prev,(origin+clamp(e,vec2(.003),vec2(.997))*res)/full).rgb*echo.z);
 }
 outColor=vec4(c,fade);
}`;
const look=(name,modes,goat,bed,mark,glsl)=>({name,modes,goat,bed,mark,glsl});
export const patterns=[
look('Laser Fan',['bass','drop'],true,1,'rays',`
vec3 scene(vec2 p,vec2 uv){
 vec2 q=p-vec2(0.,-.6);float r=length(q),a=atan(q.x,q.y);
 float swing=.45*sin(beat*PI*.25),spread=.15+.07*sin(beat*PI*.125);
 vec3 c=vec3(0.);
 for(int i=0;i<9;i++){
  float k=float(i)-4.;
  float d=abs(a-k*spread-swing*(.6+.1*k))*r;
  float lit=.25+.75*step(.4,hash(k*3.1+floor(beat)));
  float core=glint(d,.0025+.004*kick),haze=glint(d,.035);
  c+=mix(RED,GOLD,.5+.5*sin(k*1.7+beat*.5))*(core*(.7+1.1*kick)+.1*haze)*lit;
 }
 c*=smoothstep(.02,.3,r);
 return c+DEEP*exp(-4.*r)*(.5+bass);
}`),
look('Tunnel',['groove','bass'],true,1,'grid',`
vec3 scene(vec2 p,vec2 uv){
 vec2 q=p*vec2(.7,1.),a=abs(q);
 float m=max(a.x,a.y)+.0005,z=.22/m+travel*.7;
 float side=a.x>a.y?q.y/m:q.x/m;
 float wz=min(fwidth(z)*1.4,.3),ws=min(fwidth(side*3.)*1.4,.3);
 float ring=smoothstep(.5-wz,.5,abs(fract(z)-.5)),rail=smoothstep(.5-ws,.5,abs(fract(side*3.)-.5));
 float flash=step(.72,hash(floor(z)*.37+floor(beat)*.13))*kick;
 vec3 c=RED*ring*(.55+.6*bass)+DEEP*rail*1.6+GOLD*ring*flash*1.4+IVORY*.12*ring*rail;
 return c*smoothstep(0.,.28,m)+DEEP*.25*exp(-9.*m)*(1.+2.*kick);
}`),
look('Horizon',['groove'],false,1,'grid',`
vec3 scene(vec2 p,vec2 uv){
 float h=-.06;vec3 c=vec3(0.);
 if(p.y<h){
  float d=h-p.y,z=.3/d,x=p.x*z;
  float wx=min(fwidth(x)*1.2,.4),wz=min(fwidth(z)*1.2,.4);
  float gx=smoothstep(.5-wx,.5,abs(fract(x*1.2)-.5));
  float gz=smoothstep(.5-wz,.5,abs(fract(z*.8+travel*.9)-.5));
  c=(RED*max(gx,gz)*(.7+.8*kick)+GOLD*gx*gz)*exp(-z*.11)+DEEP*.5*exp(-d*9.);
 }else{
  vec2 s=p-vec2(0.,.12);float r=length(s);
  float disc=1.-smoothstep(.196,.2,r);
  float slit=min(step(.5,fract(s.y*22.-travel*.4))+step(0.,s.y),1.);
  c=mix(RED,GOLD,smoothstep(-.2,.2,s.y))*disc*slit*(.8+.4*kick)+DEEP*glint(r,.3)*.8;
 }
 return c;
}`),
look('Scan Bars',['air','groove'],false,0,'bars',`
vec3 scene(vec2 p,vec2 uv){
 // Floor and ceiling of a corridor. Bars of light rush past in perspective
 // and the far end glows with the bass.
 float y=abs(p.y)+.025,z=.34/y,side=sign(p.y);
 float x=p.x*z*1.15+.5,lane=floor(x),fx=fract(x)-.5;
 float run=z*.9+travel*2.4*(1.+.35*hash(lane*1.9+side*9.));
 float cell=floor(run),fz=fract(run);
 float h=hash2(vec2(lane*3.1+side*17.,cell));
 float on=step(.56-.3*bass-.2*strike,h);
 float len=.5+.35*h;
 float bar=(1.-smoothstep(.3,.37,abs(fx)))*smoothstep(0.,.05,fz)*(1.-smoothstep(len,len+.05,fz));
 float fog=exp(-z*.15)*smoothstep(0.,.06,y-.025);
 vec3 c=(h>.9?IVORY:h>.72?GOLD:RED)*bar*on*(.7+1.1*kick);
 c+=DEEP*glint(abs(fx)-.5,.035)*1.4;
 c+=RED*bar*on*glint(fz-len,.08)*.8;
 return c*fog+fire(exp(-y*8.)*(.35+.5*bass+.3*kick));
}`),
look('Pillars',['bass','drop'],true,1,'bars',`
vec3 scene(vec2 p,vec2 uv){
 vec3 c=vec3(0.);float chase=mod(floor(beat*2.),11.);
 for(int i=0;i<11;i++){
  float k=float(i),d=abs(p.x-(k-5.)*.155);
  float on=max(exp(-1.2*abs(k-chase)),.9*kick*step(.5,hash(k+floor(beat))));
  float top=.1+.35*hash(k*1.9+floor(beat*.5));
  float body=(1.-smoothstep(top-.25,top+.12,p.y))*smoothstep(-.5,-.38,p.y);
  c+=(RED*glint(d,.022)+IVORY*glint(d,.004))*(.12+on)*body;
  c+=DEEP*glint(length(vec2(d,(p.y+.47)*2.5)),.06)*(.4+on);
 }
 return c;
}`),
look('Pulse Rings',['groove','bass'],true,0,'rings',`
vec3 scene(vec2 p,vec2 uv){
 float r=length(p),a=atan(p.y,p.x);vec3 c=vec3(0.);
 for(int i=0;i<7;i++){
  float age=fract(beat)+float(i);
  float rad=.11*age+.012*age*age;
  float dash=mod(floor(beat)-float(i),2.)<.5?1.:step(.5,fract(a/TAU*24.+age*.1));
  c+=mix(GOLD,RED,clamp(age/5.,0.,1.))*glint(r-rad,.0025+.0012*age)*dash*(1.-age/7.)*1.5;
 }
 return c+IVORY*glint(r,.012+.03*kick)*(.3+kick);
}`),
look('Radar',['air','break'],false,0,'rings',`
vec3 scene(vec2 p,vec2 uv){
 float r=length(p),a=atan(p.y,p.x),sw=beat*PI*.5;
 float trail=fract((sw-a)/TAU),inside=1.-smoothstep(.58,.6,r);
 vec3 c=RED*exp(-5.*trail)*(1.-smoothstep(0.,.62,r))*.9;
 c+=IVORY*glint(trail*r*TAU,.004+.006*kick)*inside*(1.+kick);
 c+=RED*glint(r-.6*fract(beat),.003)*kick*inside;
 for(int i=1;i<5;i++)c+=DEEP*glint(r-float(i)*.15,.002)*2.;
 c+=DEEP*(glint(p.x,.0015)+glint(p.y,.0015))*1.2*inside;
 for(int i=0;i<14;i++){
  float k=float(i);vec2 pos=vec2(hash(k*1.7+floor(beat/16.))-.5,hash(k*2.9+3.)-.5)*vec2(1.1,.85);
  float since=fract((sw-atan(pos.y,pos.x))/TAU);
  c+=mix(IVORY,GOLD,hash(k))*glint(length(p-pos),.007)*exp(-3.5*since)*1.6;
 }
 return c;
}`),
look('Block Strobe',['drop'],false,1,'grid',`
vec3 scene(vec2 p,vec2 uv){
 // A wall of lamps. A wave leaves the centre on every beat, a slow sweep
 // crosses it at an angle, and single lamps fire on their own.
 vec2 g=p*9.,cell=floor(g),f=fract(g)-.5;
 float d=length((cell+.5)/9.),ph=fract(beat)-d*.6;
 float ring=exp(-9.*abs(ph))+exp(-9.*abs(ph+1.));
 float sweep=pow(.5+.5*sin(dot(cell,vec2(.5,.9))-beat*PI*.5),6.);
 float h=hash2(cell+floor(beat*2.)*vec2(3.1,7.7));
 float v=clamp(ring*(.55+.7*kick)+.55*sweep+step(.94-.25*strike,h),0.,1.3);
 float size=.1+.34*min(1.,v),box=max(abs(f.x),abs(f.y));
 vec3 tone=mix(mix(RED,GOLD,smoothstep(.45,1.,v)),IVORY,smoothstep(.95,1.25,v));
 return tone*(1.-smoothstep(size-.025,size,box))*(.1+.95*v)+PALE*glint(box-size,.014)*v*.6;
}`),
look('Diagonals',['groove'],false,0,'bars',`
vec3 scene(vec2 p,vec2 uv){
 float s=(p.x+p.y*.7)*5.,row=floor(s),f=fract(s);
 float dir=mod(row,2.)*2.-1.;
 float along=(p.x*.7-p.y)*3.+dir*travel*.9+hash(row)*9.;
 float w=fwidth(s)*1.5;
 float band=smoothstep(.12,.12+w,f)*(1.-smoothstep(.88-w,.88,f));
 float dash=step(.3+.3*hash(row+floor(beat/4.)),fract(along*.5));
 float on=step(.5,hash(row*1.9+floor(beat)));
 return mix(DEEP*.6,(mod(row,3.)<.5?RED:IVORY)*(.7+.5*kick),on)*band*dash;
}`),
look('Moire',['air','break'],false,0,'rings',`
vec3 scene(vec2 p,vec2 uv){
 vec2 a=vec2(.22*sin(time*.21),.12*cos(time*.17)),b=-a+vec2(.05*kick,0.);
 float f=64.+10.*bass;
 float va=.5+.5*cos(length(p-a)*f-travel*2.),vb=.5+.5*cos(length(p-b)*f+travel*1.5);
 vec3 c=IVORY*pow(va*vb,3.)*.9+RED*pow(va*(1.-vb),2.)*.8*(.5+.5*kick);
 return c*(1.-smoothstep(.3,.95,length(p)));
}`),
look('Hex Mesh',['groove','air'],false,1,'grid',`
vec4 hexgrid(vec2 p){
 vec2 s=vec2(1.,1.7320508);
 vec4 hc=floor(vec4(p,p-vec2(.5,1.))/s.xyxy)+.5;
 vec4 h=vec4(p-hc.xy*s,p-(hc.zw+.5)*s);
 return dot(h.xy,h.xy)<dot(h.zw,h.zw)?vec4(h.xy,hc.xy):vec4(h.zw,hc.zw+.5);
}
vec3 scene(vec2 p,vec2 uv){
 vec4 h=hexgrid(p*7.);
 vec2 q=abs(h.xy);
 float edge=.5-max(dot(q,vec2(.5,.8660254)),q.x);
 float wave=.5+.5*sin(length(h.zw*vec2(1.,1.732))*1.1-beat*PI*.5);
 float pick=step(.86,hash2(h.zw+floor(beat)));
 vec3 c=RED*glint(edge,.018)*(.35+.9*pow(wave,4.));
 c+=GOLD*pick*smoothstep(.02,.1,edge)*(.25+.75*kick);
 return c+IVORY*glint(edge,.004)*pow(wave,8.);
}`),
look('Kaleido',['groove'],false,1,'star',`
vec3 scene(vec2 p,vec2 uv){
 float r=length(p),a=atan(p.y,p.x)+time*.07,sector=TAU/8.;
 a=abs(mod(a,sector)-sector*.5);
 vec2 g=(r*vec2(cos(a),sin(a))-vec2(travel*.12,0.))*vec2(9.,14.);
 float t1=abs(fract(g.x+g.y*.5)-.5),t2=abs(fract(g.x-g.y*.5)-.5),t3=abs(fract(g.y)-.5);
 float lines=max(max(1.-smoothstep(0.,.045,t1),1.-smoothstep(0.,.045,t2)),1.-smoothstep(0.,.045,t3));
 float tri=hash2(floor(vec2(g.x+g.y*.5,g.x-g.y*.5))+floor(beat*.5));
 vec3 c=RED*lines*(.4+.6*smoothstep(0.,.5,r));
 c+=mix(RED,GOLD,fract(tri*7.))*step(.8,tri)*(.45+.75*kick)*(1.-lines);
 return c*(1.-smoothstep(.55,1.,r));
}`),
look('Spiral',['groove','bass'],true,1,'spiral',`
vec3 scene(vec2 p,vec2 uv){
 float r=length(p)+.001,a=atan(p.y,p.x);
 float s=3.*a+(7.+2.*bass)*log(r)-travel*1.6;
 vec3 c=mix(GOLD,RED,smoothstep(.05,.5,r))*pow(.5+.5*cos(s),14.)*(.7+.6*kick);
 c+=IVORY*pow(.5+.5*cos(s*2.+PI),40.)*.5;
 c*=smoothstep(.015,.09,r)*(1.-smoothstep(.6,1.05,r));
 return c+DEEP*glint(r,.06)*(.4+kick);
}`),
look('Starburst',['air','drop'],true,0,'star',`
vec3 scene(vec2 p,vec2 uv){
 float r=length(p),a=atan(p.y,p.x)/TAU+.5,n=120.;
 float id=floor(a*n),f=fract(a*n)-.5;
 float len=.14+.5*pow(hash(id*.731+floor(beat*.5)*.17),2.)*(.5+.5*air+.5*kick);
 float spike=glint(abs(f)/n*TAU*r,.0012+.002*r)*step(.07,r)*(1.-smoothstep(len*.6,len,r));
 return mix(RED,IVORY,smoothstep(.1,.45,r))*spike*1.5+GOLD*glint(r-.07,.003)*(.6+kick);
}`),
look('Orbits',['break','air'],true,0,'rings',`
vec3 scene(vec2 p,vec2 uv){
 float r=length(p),a=atan(p.y,p.x);vec3 c=vec3(0.);
 for(int i=0;i<6;i++){
  float k=float(i),rad=.07+.075*k,sp=(mod(k,2.)*2.-1.)*(.9-.11*k);
  c+=DEEP*glint(r-rad,.0015)*step(.5,fract(a/TAU*(18.+8.*k)))*2.2;
  for(int j=0;j<3;j++){
   float ang=beat*PI*.25*sp+float(j)*TAU/3.+k;
   float d=length(p-rad*vec2(cos(ang),sin(ang)));
   c+=(j==0?IVORY:mix(RED,GOLD,k/5.))*glint(d,.007+.006*kick*step(float(j),.5))*1.3;
  }
 }
 return c+GOLD*glint(r,.012)*(.5+kick);
}`),
look('Ridgelines',['break','groove'],false,12,'waves',`
float ridge(float x,float k){
 vec2 q=vec2(x*3.+k*1.7,time*.25+k);
 return exp(-x*x*5.)*(.03+.11*bass+.05*kick)*(noise(q)+.5*noise(q*2.3)-.45)*1.5;
}
vec3 scene(vec2 p,vec2 uv){
 vec3 c=vec3(0.);float done=0.;
 for(int i=0;i<20;i++){
  float k=float(i),d=p.y-(-.4+k*.04+ridge(p.x,k));
  c+=(1.-done)*mix(IVORY,RED,k/20.)*glint(d,.0016)*(1.3-k/30.);
  done=max(done,step(d,0.));
 }
 return c;
}`),
look('Lissajous',['air','break'],false,12,'waves',`
vec3 scene(vec2 p,vec2 uv){
 vec3 c=vec3(0.);float ph=travel*.35;
 for(int i=0;i<110;i++){
  float t=float(i)/110.*TAU;
  c+=GOLD*glint(length(p-vec2(.55*sin(3.*t+ph),.34*sin(2.*t))),.006+.005*kick)*.8;
  c+=RED*glint(length(p-vec2(.5*sin(5.*t-ph*.7),.3*sin(4.*t+ph))),.005)*.7;
 }
 return c;
}`),
look('Chevrons',['bass','groove'],false,1,'bars',`
vec3 scene(vec2 p,vec2 uv){
 float y=p.y*8.+abs(p.x)*6.-travel*1.3,row=floor(y),f=fract(y),w=fwidth(y)*1.5;
 float band=smoothstep(0.,w,f)*(1.-smoothstep(.42,.42+w,f));
 float lit=step(.55,hash(row*.71+floor(beat)*.37));
 float lead=step(mod(row+floor(beat),8.),.5);
 vec3 c=RED*band*(.18+.5*lit)+IVORY*band*lead*(.6+.6*kick);
 return c*(1.-smoothstep(.5,.95,abs(p.x)));
}`),
look('Checker Bulge',['drop','bass'],false,0,'grid',`
vec3 scene(vec2 p,vec2 uv){
 float r=length(p);
 vec2 q=rot(time*.08)*(p*(1.-(.35+.3*bass+.35*kick)*exp(-r*r*7.)))*13.;
 float v=sin(q.x*PI)*sin(q.y*PI),w=fwidth(v)*1.2;
 float chk=smoothstep(-w,w,v);
 vec3 c=IVORY*chk*(.25+.6*exp(-r*r*5.));
 c=mix(c,RED*chk,smoothstep(.1,.5,r)*.8);
 return c+GOLD*glint(r-.36-.05*kick,.004)*.8;
}`),
look('Gold Rain',['air'],true,12,'bars',`
vec3 scene(vec2 p,vec2 uv){
 float cols=70.,col=floor(uv.x*cols),fx=fract(uv.x*cols)-.5;
 float sp=.25+.9*hash(col*1.37),run=uv.y+travel*sp*.35+hash(col*3.1)*10.;
 float y=fract(run);
 float on=step(.45-.3*air,hash(col*.77+floor(run)));
 float core=1.-smoothstep(0.,.3,abs(fx));
 vec3 c=mix(RED,GOLD,exp(-y*30.))*exp(-y*6.)*on*core*1.5;
 return (c+IVORY*exp(-y*60.)*on*core*(1.5+hatv))*(.8+.5*kick);
}`),
look('Ink Bloom',['break'],true,12,'noise',`
vec3 scene(vec2 p,vec2 uv){
 vec2 q=p*1.7;
 vec2 w=vec2(fbm(q+vec2(0.,time*.06)),fbm(q+vec2(5.2,-time*.05)));
 float n=fbm(q+1.9*w+vec2(travel*.03,0.));
 float thr=.5-.09*bass-.05*kick;
 vec3 c=bone(smoothstep(thr,thr+.16,n)*(.35+.75*w.x));
 return c+GOLD*glint(n-thr,.006)*.55+RED*smoothstep(thr+.14,thr+.3,n)*.5;
}`),
look('Ember Storm',['groove','bass'],true,1,'dots',`
vec3 scene(vec2 p,vec2 uv){
 vec3 c=vec3(0.);
 for(int l=0;l<4;l++){
  float k=float(l);
  vec2 q=p*(7.+6.*k)+vec2(sin(time*.3+k)*.6,-travel*(.5+.25*k));
  vec2 cell=floor(q),f=fract(q)-.5;
  float h=hash2(cell+k*17.);
  vec2 o=vec2(hash2(cell+3.)-.5,hash2(cell+9.)-.5)*.7;
  o.x+=.12*sin(time*2.+h*30.);
  float tw=.6+.4*sin(time*6.*h+h*40.);
  c+=fire(.45+.55*h)*glint(length((f-o)*vec2(1.,.45)),.012+.03*h*h)*step(.45,h)*tw*(.7+.6*kick)/(1.+.25*k);
 }
 return c+DEEP*fbm(vec2(p.x*2.,p.y*1.5-time*.2))*(1.-smoothstep(-.5,.1,p.y))*(.6+bass);
}`),
look('Smoke Columns',['break','groove'],true,1,'noise',`
vec3 scene(vec2 p,vec2 uv){
 vec2 q=vec2(p.x*2.6,p.y*1.3-time*.32);
 float n=fbm(q+vec2(fbm(q*1.7+time*.07)*1.5,0.));
 float colm=pow(.5+.5*cos(p.x*8.5+sin(p.y*2.+time*.2)),2.);
 float v=n*n*(1.9+1.2*bass)*(.3+.7*colm);
 return fire(clamp(v*(.8+.4*kick),0.,1.))*(1.-smoothstep(.1,.6,p.y)*.7);
}`),
look('Molten Cracks',['bass','drop'],false,1,'cracks',`
vec3 scene(vec2 p,vec2 uv){
 vec2 q=p*4.5+vec2(time*.03,0.),ip=floor(q),f=fract(q);
 float d1=9.,d2=9.;
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
  vec2 g=vec2(float(i),float(j)),c0=ip+g;
  vec2 o=.5+.38*sin(time*.25+TAU*vec2(hash2(c0),hash2(c0+17.3)));
  float d=length(g+o-f);
  if(d<d1){d2=d1;d1=d;}else if(d<d2)d2=d;
 }
 float crack=d2-d1;
 float heat=glint(crack,.03+.05*bass)*(.55+.9*kick);
 vec3 c=fire(clamp(heat,0.,1.))+IVORY*glint(crack,.004)*.7;
 return c+DEEP*.4*noise(q*6.)*smoothstep(.05,.3,crack);
}`),
look('Kintsugi',['break'],true,12,'cracks',`
vec3 scene(vec2 p,vec2 uv){
 vec2 q=p*2.2+vec2(time*.02,0.);
 float n=fbm(q+fbm(q*.7)*.8),vein=abs(n-.5);
 float flow=.5+.5*sin(n*60.-travel*2.5);
 vec3 c=GOLD*glint(vein,.006)*(.45+.9*flow*(.5+kick))+PALE*glint(vein,.0015)*flow;
 c+=DEEP*glint(abs(fbm(q*2.3+7.)-.5),.004)*1.5;
 return c+IVORY*step(.985,hash2(floor(uv*res/3.)))*.35*(.5+hatv);
}`),
look('Eclipse',['break','drop'],false,1,'rings',`
vec3 scene(vec2 p,vec2 uv){
 float r=length(p),a=atan(p.y,p.x),R=.2+.012*kick;
 float rays=fbm(vec2(a*2.5+sin(a*3.)*.5,r*3.-time*.35));
 float cor=pow(R/max(r,R),2.4)*(.35+.9*rays)*(.8+.6*bass);
 vec3 c=fire(clamp(cor,0.,1.))*step(R,r)+PALE*glint(r-R,.004)*(.8+kick);
 float age=fract(beat/2.);
 c+=RED*glint(r-R-.5*age,.004)*(1.-age);
 return c+IVORY*glint(length(p-R*vec2(cos(time*.2),sin(time*.2))),.012)*.9;
}`),
look('Aurora',['air','break'],true,1,'waves',`
vec3 scene(vec2 p,vec2 uv){
 float x=p.x*1.8+.35*sin(p.y*2.5+time*.3);
 float n=fbm(vec2(x*1.6,time*.12));
 float band=pow(.5+.5*sin(x*11.+n*9.),5.);
 float fall=exp(-abs(p.y-.12+.25*(n-.5))*3.2);
 float streak=.6+.4*noise(vec2(x*55.,p.y*3.-time*.8));
 float v=band*fall*streak*(.8+.7*bass+.4*kick);
 return fire(clamp(v,0.,1.))+IVORY*pow(v,4.)*.3;
}`),
look('Liquid Chrome',['groove'],false,0,'noise',`
vec3 scene(vec2 p,vec2 uv){
 vec2 q=p*1.5;
 for(int i=1;i<4;i++){float k=float(i);q+=.32/k*sin(q.yx*2.6*k+time*.35+vec2(k*1.3,travel*.2));}
 float v=.5+.5*sin(q.x*4.5+q.y*3.5);
 float bands=.5+.5*sin(v*22.+travel*.6);
 vec3 c=bone(pow(v,1.4)*(.45+.55*bands));
 return c+GOLD*glint(bands-.95,.06)*v*.5*(.5+kick)+RED*pow(1.-v,5.)*.6;
}`),
look('Silk Waves',['break','air'],true,12,'waves',`
vec3 scene(vec2 p,vec2 uv){
 vec3 c=vec3(0.);
 for(int i=0;i<18;i++){
  float k=float(i);
  float y=(k-8.5)*.034+(.07+.07*bass)*sin(p.x*2.6+travel*.5+k*.33)*sin(p.x*1.1-time*.3+k*.17);
  c+=mix(RED,IVORY,k/17.)*glint(p.y-y,.0015+.0015*kick)*(.6+.4*sin(k+beat*PI*.5));
 }
 return c;
}`),
look('Lightning',['drop'],true,0,'bolt',`
float bolt(vec2 p,float s){
 float x=0.,amp=.3,fq=1.7;
 for(int i=0;i<5;i++){x+=amp*(noise(vec2(p.y*fq+s*13.1,s*7.))-.5);amp*=.5;fq*=2.2;}
 return abs(p.x-(hash(s)-.5)*.9-x);
}
vec3 scene(vec2 p,vec2 uv){
 float flash=exp(-5.*fract(beat))*max(kick,.35);
 float d=bolt(p,floor(beat)),d2=bolt(p+vec2(.05,0.),floor(beat)+.5);
 vec3 c=IVORY*glint(d,.0025)*flash*2.+RED*glint(d,.03)*flash;
 return c+GOLD*glint(d2,.0015)*flash*step(p.y,.1)*.9+DEEP*flash*.35;
}`),
look('Ram Horns',['groove','bass'],false,1,'spiral',`
vec3 scene(vec2 p,vec2 uv){
 vec2 q=vec2(abs(p.x)-.36,p.y+.02);
 float r=length(q)+.0005,th=atan(q.y,q.x),b=.24;
 float s=(log(r/.02)/b-th+travel*.35)/TAU;
 float d=(.5-abs(fract(s)-.5))*TAU*b*r;
 float turns=1.-smoothstep(.42,.6,r);
 float run=.5+.5*sin(th*3.-beat*PI*.5);
 vec3 c=mix(GOLD,RED,smoothstep(.05,.4,r))*glint(d,.0035+.002*kick)*turns*(.5+.7*run);
 return c+IVORY*glint(d,.001)*turns*kick+DEEP*glint(abs(p.x),.02)*.3;
}`),
look('Pentagram',['drop','bass'],false,1,'star',`
vec3 scene(vec2 p,vec2 uv){
 float R=.3+.03*kick,turn=time*.15+strike;vec3 c=vec3(0.);
 for(int i=0;i<5;i++){
  float a0=turn+float(i)*TAU/5.-PI/2.,a1=a0+TAU*2./5.;
  float d=seg(p,R*vec2(cos(a0),sin(a0)),R*vec2(cos(a1),sin(a1)));
  c+=RED*glint(d,.004+.004*kick)*1.1+IVORY*glint(d,.001)*.6;
 }
 float r=length(p),age=fract(beat);
 c+=GOLD*glint(r-R*1.08,.003)+DEEP*glint(r-R*1.2,.002)*2.*step(.5,fract(atan(p.y,p.x)/TAU*40.+beat*.25));
 return c+RED*glint(r-R*1.08-age*.35,.004)*(1.-age)*kick;
}`),
look('Seal Grid',['groove'],false,1,'grid',`
float sealmark(vec2 f,vec2 id){
 // A block character, mirrored like a carved seal.
 vec2 s=floor(f*7.);s.x=min(s.x,6.-s.x);
 float inner=step(.5,s.y)*step(s.y,5.5)*step(.5,s.x);
 return step(.46,hash2(id*7.3+s))*inner;
}
vec3 scene(vec2 p,vec2 uv){
 // Three depths of seal characters fall in columns, each column led by a white head.
 vec3 c=vec3(0.);
 for(int i=0;i<3;i++){
  float fl=float(i),sc=6.+5.*fl;
  vec2 g=p*sc+vec2(fl*3.7,0.);
  float col=floor(g.x),sp=(1.+2.4*hash(col+fl*31.))*(1.-.22*fl);
  float y=g.y+travel*sp+hash(col*1.7+fl)*20.;
  vec2 cell=vec2(col,floor(y)),f=vec2(fract(g.x),fract(y));
  float tail=fract(cell.y/11.+hash(col*2.3+fl)*3.),head=step(.91,tail);
  float lit=pow(tail,3.)+head*(.7+kick)+.5*step(.97-.1*strike,hash2(cell+floor(beat*2.)));
  c+=mix(RED,IVORY,head)*(.1+lit)*sealmark(f,cell+fl*100.)/(1.+.9*fl);
 }
 return c*(.75+.45*bass);
}`),
look('Lantern Field',['break','air'],true,1,'dots',`
vec3 scene(vec2 p,vec2 uv){
 vec3 c=vec3(0.);
 for(int l=0;l<3;l++){
  float k=float(l);
  vec2 q=p*(3.+2.2*k)+vec2(time*.05*(k+1.),time*.07+k*3.);
  vec2 cell=floor(q),f=fract(q)-.5;
  float h=hash2(cell+k*31.);
  float d=length(f-vec2(.25*sin(time*.6+h*20.),.2*cos(time*.45+h*9.))),sz=.16+.1*h;
  float glowv=.65+.35*sin(time*3.*h+h*50.)+.4*kick*step(.6,h);
  c+=(mix(DEEP,RED,.6+.4*h)*(1.-smoothstep(sz*.75,sz,d))*.55+GOLD*glint(d-sz*.8,.012)*.6)*step(.4,h)*glowv/(1.+.7*k);
 }
 return c;
}`),
look('Seigaiha',['groove','air'],false,12,'rings',`
vec3 scene(vec2 p,vec2 uv){
 vec2 s=p*5.+vec2(0.,travel*.12);
 float row=floor(s.y/.25),done=0.;vec3 c=vec3(0.);
 for(int j=-2;j<=0;j++){
  float r=row+float(j),ox=mod(r,2.)*.5,cx=floor(s.x-ox+.5)+ox;
  float dist=length(s-vec2(cx,r*.25)),inside=step(dist,.5)*(1.-done);
  float wave=.5+.5*sin(cx*.9+r*.35-beat*PI*.5);
  c+=inside*(IVORY*(1.-smoothstep(0.,.12,abs(fract(dist*8.)-.5)))*(.25+.75*wave)+RED*(1.-smoothstep(.08,.14,dist))*(.6+.6*kick)+DEEP*.25);
  done=max(done,step(dist,.5));
 }
 return c;
}`),
look('Goat Eye',['break','drop'],false,1,'rings',`
vec3 scene(vec2 p,vec2 uv){
 float open=.15+.85*smoothstep(0.,.05,abs(fract(beat/8.)-.5));
 float lid=.24*open*(1.-pow(abs(p.x)/.52,2.));
 float inside=smoothstep(0.,.006,lid-abs(p.y));
 float r=length(p),a=atan(p.y,p.x),iris=1.-smoothstep(.2,.205,r);
 vec3 c=fire(.35+.6*fbm(vec2(a*7.,r*9.-time*.1))*smoothstep(.02,.2,r))*iris+GOLD*glint(r-.2,.004)*.9;
 vec2 pu=abs(p)-vec2(.085+.03*bass+.03*kick,.022);
 c*=smoothstep(0.,.006,length(max(pu,0.))-.018);
 c+=IVORY*glint(length(p-vec2(-.06,.07)),.012)*.8*iris;
 c*=inside;
 c+=RED*glint(lid-abs(p.y),.004)*step(abs(p.x),.52)*1.2;
 return c+DEEP*(1.-inside)*glint(abs(p.y)-lid,.05)*.6*step(abs(p.x),.6);
}`),
look('Red Gates',['groove','bass'],true,1,'frame',`
float boxd(vec2 p,vec2 b){vec2 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,d.y),0.);}
vec3 scene(vec2 p,vec2 uv){
 vec3 c=vec3(0.);
 for(int i=0;i<12;i++){
  float z=fract(float(i)/12.+travel*.06),s=.04+1.5*z*z;
  float d=abs(boxd(p-vec2(0.,.02*s),vec2(.62,.38)*s));
  float lit=step(.5,hash(float(i)+floor(beat)))*.6+.4;
  float vis=smoothstep(0.,.15,z)*(1.-smoothstep(.8,1.,z));
  c+=(RED*glint(d,.0015+.004*s)*(.8+.6*kick)+GOLD*glint(d,.0008)*.5)*vis*lit;
 }
 return c+DEEP*glint(length(p),.08)*(.5+bass);
}`),
look('Halo Arcs',['air','groove'],true,0,'rings',`
vec3 scene(vec2 p,vec2 uv){
 float r=length(p),a=atan(p.y,p.x)/TAU;vec3 c=vec3(0.);
 for(int i=0;i<8;i++){
  float k=float(i),rad=.09+.05*k,sp=(mod(k,2.)*2.-1.)*(.5+.3*hash(k));
  float arc=step(fract(a*(2.+floor(hash(k+5.)*4.))+beat*.125*sp+hash(k)),.35+.4*hash(k+9.));
  float w=.0015+.006*step(.6,hash(k+2.));
  vec3 tone=i==3?GOLD:(mod(k,3.)<.5?IVORY:RED);
  c+=tone*(1.-smoothstep(w,w+.002,abs(r-rad)))*arc*(.6+.5*kick*step(.5,hash(k+floor(beat))));
 }
 return c+DEEP*step(.5,fract(a*72.))*(1.-smoothstep(.002,.004,abs(abs(r-.5)-.008)))*3.;
}`),
look('Shard Field',['drop','bass'],true,0,'star',`
vec3 scene(vec2 p,vec2 uv){
 float r=length(p)+.0005,a=atan(p.y,p.x)/TAU+.5;vec3 c=vec3(0.);
 for(int l=0;l<2;l++){
  float k=float(l);
  vec2 g=vec2(a*(18.+10.*k)+k*.37,log(r)*(3.+k)-travel*(.9+.4*k)),cell=floor(g),f=fract(g);
  float h=hash2(cell+k*11.);
  float tri=mix(step(f.x+f.y,1.)*step(.12,f.x)*step(.12,f.y),step(1.,f.x+f.y)*step(f.x,.88)*step(f.y,.88),step(.5,h));
  c+=(h>.9?IVORY:RED)*tri*step(.62,h)*smoothstep(.03,.4,r)*(.55+.7*kick)/(1.+k);
 }
 return c;
}`),
look('Slits',['break','bass'],true,0,'bars',`
vec3 scene(vec2 p,vec2 uv){
 // Five slits in a dark wall. Light pours down through each one and a glare runs along it.
 vec3 c=vec3(0.);
 for(int i=0;i<5;i++){
  float k=float(i),y0=(k-2.)*.19+.03*sin(time*.7+k*2.),d=p.y-y0;
  float open=.002+(.004+.03*hash(k+floor(beat)))*max(kick,.15);
  float reach=.3+.6*hash(k*1.7+floor(beat*.5)),cx=.4*(hash(k+3.+floor(beat/4.))-.5);
  float xm=1.-smoothstep(reach,reach+.25,abs(p.x-cx));
  float core=1.-smoothstep(open,open+.003,abs(d));
  float spill=exp(d*7.)*step(d,0.)*(.45+.55*noise(vec2(p.x*38.+k*9.,time*.6)));
  float run=glint(p.x-cx-reach*sin(travel*1.3+k*2.),.05);
  c+=(IVORY*core*(1.+2.*run)+RED*glint(d,open+.02)*.9+fire(spill*(.2+.45*kick+.2*bass))*.6+PALE*run*glint(d,.012))*xm;
 }
 return c+DEEP*.2*bass;
}`)
];
import {library,stacks} from './layers.mjs';
export const trail=i=>stacks[patterns[i].name][0];
export const source=i=>prelude+library+patterns[i].glsl+'\nvec3 layers(vec2 p,vec2 uv,vec3 c){'+stacks[patterns[i].name][1]+'\n return c;\n}'+epilogue;
