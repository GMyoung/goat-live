#version 300 es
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
}