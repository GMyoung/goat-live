#version 300 es
precision highp float;
in vec3 N,P;
in float ao;
uniform sampler2D env;
uniform float time,beat;
out vec4 color;
const vec3 gold=vec3(1.,.53,.104);
const vec3 hot=vec3(1.,.88,.54);
void main(){
 vec3 n=normalize(N);
 vec3 v=normalize(vec3(0.,0.,4.)-P);
 if(dot(n,v)<0.)n=-n;
 vec3 r=reflect(-v,n);
 float t=time*.68;
 vec3 key=normalize(vec3(-.63+.25*sin(t),.68,.55));
 float soft=max(0.,dot(n,key));
 float grazing=pow(1.-max(0.,dot(n,v)),3.);
 float sky=smoothstep(-.13,.83,r.y);
 float strip=exp(-8.*abs(r.x+.71+.14*sin(t)))*smoothstep(-.5,.0,r.y);
 float rim=pow(max(0.,dot(r,normalize(vec3(.76,.42,-.58)))),8.);
 float spec=pow(max(0.,dot(key,r)),21.);
 vec3 flowing=textureLod(env,r.xy*.37+.5+P.xy*.12,3.3).rgb;
 float glint=exp(-16.*abs(P.x-.9*sin(t*.91)+P.y*.23));
 float cavity=.05+.95*pow(max(ao,.0),1.4);
 // Large soft boxes and narrow light strips reflected in polished brass.
 float horizon=r.y+.18*r.x+.06*sin(t);
 float box=smoothstep(.18,.42,horizon)*(1.-smoothstep(.74,.81,horizon));
 float strip2=exp(-23.*abs(horizon+.43+.16*sin(t+r.x*3.)));
 float strip3=exp(-28.*abs(r.x-.57+.18*cos(t*1.3)))*smoothstep(-.52,.5,r.y);
 float cool=pow(max(0.,dot(r,normalize(vec3(-.72,-.15,-.67)))),6.);
 vec3 c=vec3(.008,.003,.002)+gold*(.11*soft+.075*sky+.78*box+.055*glint);
 c+=hot*(2.2*strip+2.7*spec+1.58*rim+.86*strip2+.94*strip3);
 c+=gold*flowing*flowing*(.42+.41*beat)+vec3(.29,.39,.56)*cool;
 c+=hot*(.48+.22*beat)*grazing;
 c+=glint*gold*(.18+.25*beat)*(.22+soft);
 c*=cavity;
 c=pow(c/(.67+c),vec3(.81,1.,1.16));
 color=vec4(c*1.12,1.);
}
