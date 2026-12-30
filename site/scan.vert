#version 300 es
layout(location=0)in vec3 position;
layout(location=1)in vec3 normal;
layout(location=2)in float occlusion;
uniform vec2 scale;
uniform float time;
out vec3 N,P;
out float ao;
void main(){
 float a=.18+.11*sin(time*.52);
 mat3 view=mat3(cos(a),0.,-sin(a),0.,1.,0.,sin(a),0.,cos(a));
 vec3 p=view*position;
 P=p;N=view*normal;ao=occlusion;
 gl_Position=vec4(p.xy*scale,-p.z*.78,1.-p.z*.12);
}
