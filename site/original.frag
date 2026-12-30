#version 300 es
precision highp float;
in vec4 color;
out vec4 outputColor;
void main(){
  vec2 a=gl_PointCoord-.5;
  float alpha=1.-smoothstep(.018,.25,dot(a,a));
  outputColor=vec4(color.rgb*alpha*color.a,1.);
}