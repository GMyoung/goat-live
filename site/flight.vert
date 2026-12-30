#version 300 es
precision highp float;
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
layout(location=2) in vec4 joints;
layout(location=3) in vec4 weights;
layout(location=4) in vec2 uv;
layout(location=5) in vec4 pigment;
uniform mat4 vp,bones[37];
out vec3 world,N,tint;
out vec2 st;
void main(){
 ivec4 j=ivec4(joints);
 mat4 skin=weights.x*bones[j.x]+weights.y*bones[j.y]+weights.z*bones[j.z]+weights.w*bones[j.w];
 world=(skin*vec4(pos,1.)).xyz;
 N=mat3(skin)*normal;
 tint=pigment.rgb;
 st=uv;
 gl_Position=vp*vec4(world,1.);
}
