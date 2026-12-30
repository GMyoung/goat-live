#version 300 es
precision highp float;
in vec2 uv;
in float depth,body;
uniform sampler2D pigment;
uniform float phase;
out vec4 frag;
void main(){
 vec2 pos=uv*vec2(1510.,960.);
 float v=texture(pigment,uv).r;
 float local=textureLod(pigment,uv,3.).r;
 float relief=smoothstep(-100.,160.,depth);
 float smoke=smoothstep(.01,.61,body);
 float ink=1.-smoothstep(.106,.686,v+.58*(v-local));
 float edge=smoothstep(0.,.12,min(uv.x,1.-uv.x))*smoothstep(0.,.156,min(uv.y,1.-uv.y));
 float pearl=1.-smoothstep(19.,30.,length(pos-vec2(859.,481.)));
 float eye=1.-smoothstep(3.,9.,length(pos-vec2(640.,502.)));
 float glint=pow(max(0.,cos(pos.x*.016+pos.y*.004-phase*2.65)),13.);
 float gilt=glint*smoothstep(.036,.17,v-local)*smoke;
 frag=vec4(ink,gilt+pearl*.8+eye,relief,edge*clamp(.72*smoke+.37*relief+.49*ink,0.,1.));
}
