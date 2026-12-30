#version 300 es
precision highp float;
precision highp int;
uniform sampler2D ink;
uniform vec2 res;
uniform int scene,cut;
uniform float time,beat,kick,bass,air,pop,amount,blend,signalMix,zoom,atmosphere;
in vec2 uv;
out vec4 color;
const vec2 focus=vec2(.5);
float hash(vec2 p){
 vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
 q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
 vec2 cell=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(cell),hash(cell+vec2(1.,0.)),f.x),
            mix(hash(cell+vec2(0.,1.)),hash(cell+1.),f.x),f.y);
}
float cloud(vec2 p){
 float n=.5*noise(p);
 p=mat2(1.68,1.2,-1.2,1.68)*p+17.;
 n+=.25*noise(p);p=p*2.13+7.;
 n+=.136*noise(p);p=p*2.08+3.;
 return n+.074*noise(p);
}
vec3 source(vec2 p){return texture(ink,clamp(p,.001,.999)).rgb;}
float luma(vec3 c){return dot(c,vec3(.34,.5,.16));}
vec3 spectrum(float x){
 // Dye bands from violet to electric cyan, sulphur, vermilion and white.
 vec3 c=mix(vec3(.008,.001,.035),vec3(.46,.008,.57),smoothstep(.06,.24,x));
 c=mix(c,vec3(.0,.96,1.),smoothstep(.23,.39,x));
 c=mix(c,vec3(.03,.16,.15),smoothstep(.43,.52,x));
 c=mix(c,vec3(1.,.045,.005),smoothstep(.55,.66,x));
 c=mix(c,vec3(1.,.95,.01),smoothstep(.68,.78,x));
 return mix(c,vec3(1.,.97,.82),smoothstep(.86,.95,x));
}

// Animated metal: nested capillary waves change the tangent plane and therefore the reflected strip lights.
float heightField(vec2 p){
 float t=time*.71;
 float crest=p.y+.27*sin(4.*p.x+t+.4*sin(2.*t))+.15*cos(6.*p.y-3.*p.x-t);
 float u=.15*sin(8.*crest-3.*t)+.25*crest;
 return u+.016*cos(28.*crest+5.*p.x-t*3.)+.006*sin(51.*crest+11.*p.x-t*2.)
      +.031*sin(7.*p.x-6.*p.y+t*1.6)*sin(5.*p.y+t)+.008*noise(p*18.+vec2(t,0.));
}
vec3 metal(vec2 p){
 p+=.042*bass*sin(p.yx*6.+time);
 float h=heightField(p);
 float e=.003;
 vec3 N=normalize(vec3(h-heightField(p+vec2(e,0)),h-heightField(p+vec2(0,e)),e*.84));
 vec3 eye=normalize(vec3(p*.43,-1.));
 vec3 R=reflect(eye,N);
 float seam=R.y+.13*sin(time+R.x*4.)+.22*R.x;
 float a=abs(seam+.27);
 float b=abs(seam-.62);
 float key=.86*exp(-8.*a)+1.42*exp(-56.*a)+1.48*exp(-26.*b);
 float rim=pow(1.-abs(dot(N,eye)),3.);
 float hot=.093+.19*max(0.,R.x)+key*(.56+.44*cos(4.*R.x+time))+rim*.65;
 hot*=.81+.26*bass+.3*air;
 return vec3(1.65*hot,1.2*pow(hot,1.66),.55*pow(hot,2.5))+vec3(.042,.006,.004);
}
vec3 fire(vec2 p){
 // Feed the jet at the articulated jaw hinge in world coordinates.
 vec2 delta=p-vec2(165.+18.*sin(time),-4.+24.*cos(1.3*time))/900.;
 float a=-delta.x,t=time*1.81;
 float reach=.58+.39*bass+.27*kick+.15*sin(t);
 float fuel=smoothstep(-.008,.06,a)*(1.-smoothstep(.65,1.24,a/reach));
 if(fuel<.001)return vec3(0.);
 float y=delta.y-.026+.19*a*sin(a*8.-t*2.)-.07*a;
 vec2 q=vec2(a*4.6-t*2.4,y*11.);
 float n=cloud(q);
 float sw=cloud(q*1.65+vec2(n*3.,n*2.7));
 float wisps=cloud(q*3.4+sw*3.);
 float f=(1.-abs(y+(n-.49)*(.11+a*.74))/(.077+.4*a))*.87+1.38*(sw-.48)+.69*(wisps-.48);
 float jet=clamp(f,0.,1.)*fuel;
 return vec3(2.2*jet,1.3*jet*jet,.47*pow(jet,4.))+.16*jet*spectrum(f);
}
vec3 backdrop(vec2 p){
 if(scene==3)return metal(p);
 if(scene==13||scene==14)return vec3(0.);
 float t=time*.44;
 vec3 base=vec3(.011,.002,.023);
 if(scene==1)base+=fire(p);
 if(atmosphere<.5)return base;
 vec2 q=p*3.+vec2(-t*.4,t*.27);
 float n=cloud(q);
 float g=cloud(q*2.34+vec2(n*3.8,n*4.9-t*1.7));
 float vapor=pow(clamp(g*1.25,0.,1.),3.);
 if(scene==0||scene==1){
   float edge=smoothstep(.19,.85,length(p*vec2(1.,1.15)));
   float live=pow(clamp(g*1.49,0.,1.),4.);
   float filament=pow(1.-abs(sin(13.*n+5.*g-p.y*7.+t)),5.);
   base+=vec3(.84,.063,.003)*(live+.31*filament)*edge*(.7+.45*bass);
 }else if(scene==2)base+=vec3(.76,.044,.019)*vapor;
 else if(scene==4)base+=vec3(.54,.017,.19)*vapor;
 else if(scene==5)base+=mix(vec3(.058,.17,.5),vec3(.93,.89,.79),clamp(n*.71+p.y+.33,0.,1.));
 else if(scene==6)base+=vec3(.48,.05,.171)*vapor;
 else if(scene==8)base+=mix(vec3(.35,.023,.19),vec3(1.,.54,.08),clamp(.41+p.y+.52*n,0.,1.));
 else if(scene==9){
   float h=cloud(vec2(p.x*3.+t*.3,p.y*6.-g*2.)+n*4.);
   base+=spectrum(clamp((h-.27)*1.92,0.,1.))*(.78+.31*bass);
 }else if(scene==10)base+=vec3(.41,.088,.96)*pow(g*1.4,3.)*(.7+kick);
 else if(scene==11)base+=vec3(.45,.1,.01)*vapor;
 else if(scene==12)base+=vec3(.019,.21,.45)*(vapor+.2+.14*sin(p.x*9.+n*4.-t));
 return base;
}
void main(){
 vec2 screen=gl_FragCoord.xy/res;screen.y=1.-screen.y;
 float t=time;
 float trans=signalMix*amount;
 float burst=clamp(trans+signalMix*(pop*.32+.042*air),0.,1.);
 float stripe=floor(screen.y*82.);
 float seed=floor(beat*5.);
 float h=hash(vec2(stripe,seed));
 float line=hash(vec2(floor(stripe*.13),seed));
 float shift=(h-.5)*step(.76,h)*.16+(line-.5)*.28;
 vec2 p=uv;
 if(cut==1)p.y+=burst*(hash(vec2(floor(p.x*70.),seed))-.5)*.28;
 else p.x+=burst*shift*(cut==2?.23:1.);
 if(cut==2)p=focus+(p-focus)*(1.-.39*trans)+vec2(0.,.064*trans*sin(18.*uv.x+t*6.));
 float scale=max(res.x/1750.,min(res.x/960.,res.y/900.));
 float lens=zoom+.016*kick+.028*pop;
 p=(p-.5)/lens+.5;
 vec2 world=(p-.5)*res/(900.*scale);
 vec4 actor=texture(ink,clamp(p,0.,1.));
 vec3 c=actor.rgb*actor.a+backdrop(world)*(1.-actor.a);
 // Different bands progressively lose sync, split channels, then lock into the next source.
 if(burst>.012){
   float slip=burst*(.019+.034*line)*(cut==2?.15:1.);
   c.rb=mix(c.rb,vec2(source(p+vec2(slip,0.)).r,source(p-vec2(slip,0.)).b),min(.93,burst*1.4));
 }
 vec2 px=floor(gl_FragCoord.xy/max(1.,res.y/540.));
 float dots=fract(.5*px.x+.5*px.y+.25*mod(px.y,2.));
 float grain=hash(px+seed)-.5;
 float dither=(dots-.375)*.27+grain*.13;
 float strength=signalMix*(scene==9?.72:scene==10?.46:scene==2?.29:scene==3?.025:scene>12?.06:.19);
 float level=clamp(strength+trans*.96,0.,1.);
 float l=luma(c);
 vec3 digital=floor(clamp(c+dither,0.,1.)*5.+.5)*.2;
 vec3 dyed=spectrum(clamp(l*.95+dither+.092*sin(t*3.+p.y*15.),0.,1.));
 if(trans>.002&&cut==1){
   vec2 dotPos=fract(gl_FragCoord.xy/max(res.y/144.,3.))-.5;
   float ink=smoothstep(.12,.25,l*.92-dot(dotPos,dotPos)*1.3+.12);
   dyed=mix(vec3(.01,.004,.03),vec3(.92,1.,.91),ink);
   if(h>.891)dyed*=vec3(1.,.09,.36);
 }else if(trans>.002&&cut==2){
   float melt=cloud(p*8.+vec2(t*.4,-t*2.));
   float heat=l*.67+.72*melt;
   dyed=mix(vec3(.022,.002,.006),vec3(1.,.038,.004),smoothstep(.32,.53,heat));
   dyed=mix(dyed,vec3(1.,.72,.074),smoothstep(.52,.72,heat));
   dyed+=smoothstep(.77,.96,heat)*.91;
 }
 digital=mix(digital,dyed,clamp(trans+.18*strength,0.,1.));
 c=mix(c,digital,level);
 c+=vec3(.21,.79,1.)*burst*(cut==0?1.:.1)*step(.948,h)*(.16+.8*l);
 c*=1.-level*(.075+.075*cos(gl_FragCoord.y*3.14159));
 float opacity=blend;
 if(blend<1.&&blend>0.&&cut!=3){
   float gate=cut==0?screen.y*.58+.28*line+.14*h:cut==1?screen.x*.67+.33*hash(vec2(floor(screen.x*52.),seed)):clamp(1.14*length(p-.5)+.26*noise(screen*8.),0.,1.);
   opacity=mix(blend,smoothstep(gate-.24,gate+.24,blend*1.48-.24),signalMix);
 }
 color=vec4(max(c,vec3(0.)),opacity);
}
