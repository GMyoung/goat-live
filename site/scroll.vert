#version 300 es
precision highp float;
layout(location=0) in vec4 rest;
layout(location=1) in vec4 joint;
layout(location=2) in vec4 influence;
uniform vec3 offsets[22];
uniform vec4 view;
uniform float ratio;
out vec2 uv;
out float depth,body;
void main(){
 ivec4 k=ivec4(joint);
 vec3 m=offsets[k.x]*influence.x+offsets[k.y]*influence.y+offsets[k.z]*influence.z+offsets[k.w]*influence.w;
 vec3 v=rest.xyz+m*smoothstep(0.,.19,rest.w);
 uv=rest.xy/vec2(1510.,960.);
 body=rest.w;
 v.xy-=view.xy;
 float co=cos(view.w),si=sin(view.w);
 v.xz=mat2(co,-si,si,co)*v.xz;
 depth=v.z;
 float d=1.-v.z/1850.;
 gl_Position=vec4(v.xy*vec2(2./ratio,-2.)/view.z,-v.z/1100.,d);
}
