#version 300 es
precision highp float;
in vec3 world,N,tint;
in vec2 st;
uniform sampler2D paint,bump;
uniform vec3 eye,factor,pulse;
uniform int part;
out vec4 frag;
void main(){
 vec3 V=normalize(eye-world),n=normalize(N);
 vec3 dx=dFdx(world),dy=dFdy(world),tx=cross(dy,n),ty=cross(n,dx);
 vec2 s=dFdx(st),t=dFdy(st);
 vec3 T=tx*s.x+ty*t.x,B=tx*s.y+ty*t.y;
 float inv=inversesqrt(max(1.e-16,max(dot(T,T),dot(B,B))));
 vec3 map=texture(bump,st).xyz*2.-1.;
 n=normalize(n*max(.1,map.z)+.78*inv*(map.x*T+map.y*B));
 vec3 albedo=pow(texture(paint,st).rgb,vec3(2.2))*factor*tint;
 vec3 sun=normalize(vec3(.42,.94,.55)),rim=normalize(vec3(-.92,.45,-.41));
 float gleam=pow(1.-clamp(dot(V,n),0.,1.),3.);
 float glint=pow(max(dot(n,normalize(V+sun)),0.),40.);
 float key=max(0.,dot(n,sun));
 float edge=max(0.,dot(n,rim));
 float gold=part==3||part==1?1.:.0;
 vec3 amber=vec3(1.,.46,.085);
 vec3 light=vec3(.064,.09,.15)+vec3(2.1,1.63,1.1)*key;
 light+=vec3(.14,.47,.55)*max(.0,dot(n,normalize(vec3(.72,.22,-1.))));
 light+=amber*edge*(2.1+pulse.x);
 vec3 color=albedo*light;
 color+=mix(vec3(.89,.95,1.),amber,gold)*glint*(.34+gold+.39*pulse.y);
 color+=amber*(.18+1.05*edge+.27*pulse.z)*gleam;
 color+=vec3(.02,.39,.52)*pow(max(0.,dot(n,normalize(vec3(.1,-.56,-1.)))),5.)*.42;
 color+=amber*pow(edge,4.)*(.52+.78*pulse.x);
 if(part==6)color+=albedo*(1.2+pulse.z*2.);
 color=pow(color*1.29/(1.+.51*color),vec3(.476));
 color=mix(color,vec3(.055,.072,.098),.58*smoothstep(1.4,5.1,-world.z));
 frag=vec4(color,1.);
}
