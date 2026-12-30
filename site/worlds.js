// Full-field stages rendered by the DRIFT compositor.
export const worlds=[
 ['inferno',`
  vec2 q=cuv(); q.y-=.075;
  
  float t=uTime*.48;
  vec2 p=vec2(abs(q.x)*1.18,q.y);
  float r=length(p),a=atan(p.y,p.x);
  vec2 f=vec2(log(r+.05)*2.-t*1.8,3.5*a+.5*sin(t+r*4.));
  float m=fbm(f+vec2(0.,t*.4));
  float n=fbm(f*2.5+vec2(m*3.2,m*1.6-t));
  float blaze=pow(n,3.)*(1.6+2.3*m);
  float curl=.08/(.035+abs(n-.54+sin(a*4.-t)*.08));
  float rib=pow(.5+.5*cos(a*13.+r*10.+m*5.-t*3.),8.);
  vec3 col=uC1*(blaze+.23*curl)*(1.15+.85*BASS)+uC2*(pow(n,7.)*2.8+.12*rib*curl);
  col*=smoothstep(.13,.62,r)*(.62+.62*r);
 `],
 ['jade',`
  vec2 p=cuv();float t=uTime*.55;
  float a=atan(p.y,p.x),r=length(p);
  vec2 uv=vec2(1./(.18+r)+t,abs(sin(a*3.+r*1.8-t*.5)));
  vec3 col=vec3(0.);
  for(int i=0;i<4;i++){
    uv=abs(fract(uv*.91)-.5)*1.78;
    uv*=rot(.48+float(i)*.35);
    float l=length(uv)-.45-.14*sin(t+float(i));
    col+=mix(vec3(.02,.32,.52),uC1,.5+.5*sin(float(i)+t))*.011/(.024+abs(l));
    col+=uC2*.0015/(.021+abs(l))*(.5+BASS);
  }col*=smoothstep(.08,.54,r);
 `],
 ['temple',`
  vec2 p=cuv();float t=uTime*.63;
  float r=length(p),a=atan(p.y,p.x);
  float petals=abs(cos(a*8.+sin(t+r*8.)*.88));
  vec3 col=vec3(.035,.01,.0);
  for(int i=0;i<5;i++){
    float d=fract(log(r+.05)*.84-t*.36+float(i)/5.+.175*petals);
    float q=abs(d-.5)*(.4+r);
    col+=mix(uC1,vec3(1.,.24,.01),petals)*(.0028/(q+.006)+.11*exp(-q*45.));
    col+=uC2*band(q,.002)*.9;
  }
  col*=.25+1.1*petals*petals+.38*KICK;
 `],
 ['prism',`
  vec2 p=cuv();float t=uTime*.37;
  p=abs(p);
  float r=length(p),a=atan(p.y,p.x);
  float z=1./(.12+r);
  vec2 uv=vec2(a*8.+sin(z+t)*1.4,z*2.+t*5.);
  vec3 col=vec3(0.);
  for(int i=0;i<3;i++){
    vec2 k=abs(fract(uv)-.5);
    float edge=abs(max(k.x,k.y)-.38);
    float on=.5+.5*sin(floor(uv.x)*2.+floor(uv.y)+t*5.);
    col+=mix(vec3(.18,.03,1.),uC1,on)*(.014/(.014+edge)+.25*on)*(.5+.3*KICK);
    uv=uv*1.28+vec2(t,-t);
  }
  col*=smoothstep(.1,.55,r);
 `],
 ['tide',`
  vec2 p=cuv();float t=uTime*.45;
  float r=length(p);
  vec2 q=vec2(abs(p.x),abs(p.y))+.29*vec2(sin(r*6.-t),cos(r*4.+t));
  vec3 col=vec3(0.);
  for(int i=0;i<6;i++){
    q=rot(.66)*q;
    q+=.17*sin(q.yx*4.1+vec2(t,t*1.24));
    float v=abs(sin(6.*q.y+t+float(i)));
    col+=mix(uC1,vec3(.02,.88,1.),float(i)*.14)*(.016/(.028+v)+.043);
    col+=uC2*.32*band(v,.018);
  }
  col*=.48+.94*smoothstep(.14,.54,r);
 `]
].map(([id,code])=>({id,name:id,layer:'back',mood:'both',frag:'void main(){'+code+'fragColor=vec4(col,1.);}'}));
