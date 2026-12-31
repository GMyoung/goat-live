#version 300 es
precision highp float;
uniform sampler2D lead,nextLayer,relief,backdrop,audio,frozen;
uniform vec3 wipe; // progress of the exit, its style, a seed
uniform float scroll,level,veil,emblem,heroAt;
uniform vec2 screen,forms,world;
uniform vec4 dynamic,moment,material,impact;
out vec4 outColor;
#define T dynamic.x
#define kick dynamic.y
#define hats dynamic.z
#define strike dynamic.w
#define pre moment.x
#define wave moment.y
#define heat moment.z
#define mercury moment.w
#define fire material.x
#define spill material.y
#define goat material.z
#define dragon material.w
#define punch impact.x
#define snap impact.y
#define landing impact.z
#define hat impact.w
const vec3 honey=vec3(1.,.54,.105),pale=vec3(1.,.87,.53),ash=vec3(.008,.004,.012);
float lum(vec3 v){return dot(v,vec3(.29,.55,.16));}
float hash(vec2 p){
 vec3 u=fract(p.xyx*vec3(.1031,.103,.0973));u+=dot(u,u.yzx+33.33);
 return fract((u.x+u.y)*u.z);
}
float noise(vec2 p){
 vec2 f=fract(p);p=floor(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(p),hash(p+vec2(1,0)),f.x),mix(hash(p+vec2(0,1)),hash(p+1.),f.x),f.y);
}
float fBm(vec2 p){
 mat2 a=mat2(1.64,-1.2,1.2,1.64);
 return .54*noise(p)+.27*noise(a*p+18.)+.13*noise(a*a*p)+.06*noise(a*a*a*p);
}
float glint(float d,float w){return w*w/(d*d+w*w);}
vec3 au(float v){
 vec3 c=mix(ash,vec3(.19,.042,.009),smoothstep(.015,.32,v));
 c=mix(c,vec3(.8,.32,.034),smoothstep(.26,.62,v));
 c=mix(c,vec3(1.,.74,.27),smoothstep(.58,.82,v));
 return mix(c,vec3(1.,.97,.78),smoothstep(.8,1.,v));
}
// One palette for the locked world: black, red, gold and the white of ink
// on paper. Fire takes the red ramp. Metal and paint take the ink ramp.
vec3 crimson(float v){
 vec3 c=mix(vec3(.012,.004,.006),vec3(.36,.014,.014),smoothstep(.02,.28,v));
 c=mix(c,vec3(.86,.09,.03),smoothstep(.2,.55,v));
 c=mix(c,vec3(1.,.56,.14),smoothstep(.55,.82,v));
 return mix(c,vec3(1.,.9,.66),smoothstep(.8,1.,v));
}
vec3 sumi(float v){
 vec3 c=mix(vec3(.01,.01,.013),vec3(.12,.117,.122),smoothstep(.02,.28,v));
 c=mix(c,vec3(.42,.4,.37),smoothstep(.22,.56,v));
 c=mix(c,vec3(.8,.765,.68),smoothstep(.55,.85,v));
 return mix(c,vec3(.95,.91,.8),smoothstep(.82,1.,v));
}
vec3 lock(vec3 c,float warm){
 // Saturated source colours are dark in luminance. Reading the strongest
 // channel as well keeps their body, so the fluid still fills the frame.
 float peak=max(c.r,max(c.g,c.b));
 float tone=clamp(1.06*pow(.42*lum(c)+.58*peak,.78),0.,1.);
 return mix(sumi(tone),crimson(tone),warm);
}
// A crown of live spectrum around the ident: five layers, each a little later
// and a little taller than the one in front, mirrored left and right. The
// method of the Trap Nation style visualizers, as in js.nation.
vec4 crown(vec2 q,float R){
 float r=length(q),x=abs(atan(q.x,q.y))/3.14159265,a=0.;
 vec3 col=vec3(0.);
 for(int k=4;k>=0;k--){
  float fk=float(k);
  float v=texture(audio,vec2(.01+x*.6,(fk+.5)/8.)).r;
  float h=(.012+.15*pow(v,1.-.1*fk))*(1.+.14*fk);
  float m=1.-smoothstep(R+h-.004,R+h,r);
  col=mix(col,k==0?vec3(.95,.91,.8):k==1?pale:k==2?honey:k==3?vec3(.92,.075,.035):vec3(.34,.012,.014),m);a=max(a,m);
 }
 return vec4(col,a);
}
// Mountain ridgelines travel at three different depths. Each wash pools
// at the crest and becomes translucent in the low clouds.
float crag(vec2 p,float t,float base,float size){
 float x=p.x-t;
 float peak=fBm(vec2(4.7*x,base*13.));
 float rock=fBm(vec2(15.*x+peak,base*22.));
 float fiber=fBm(vec2(95.*x+rock*3.+p.y*3.,p.y*8.));
 float h=base+size*(peak-.52+.36*(rock-.5)+.21*(fiber-.5));
 float d=h-p.y;
 return smoothstep(-.009,.012,d)*(.35+.75*fiber)*(1.-smoothstep(0.,.29,d));
}
float flecks(vec2 q){
 vec2 cell=floor(q);
 float r=hash(cell);
 vec2 c=fract(q)-.16-.66*vec2(hash(cell+18.),hash(cell-3.));
 return smoothstep(.72,.97,r)*(1.-smoothstep(.015,.05+.14*pow(r,14.),length(c)));
}
vec3 handscroll(vec2 p,vec2 uv,vec2 aspect,float flow,float eddy,float k){
 float grain=hash(gl_FragCoord.xy);
 float paper=noise(p*147.)+.48*noise(p*vec2(21.,431.));
 vec2 wind=p-vec2(T*.086,-.024*T);
 float storm=fBm(wind*vec2(2.8,5.1)+.32*flow);
 vec2 w=wind+vec2(.82,.18)*storm;
 float vapor=fBm(w*vec2(3.3,8.3)+.33*eddy);
 float fog=fBm(2.3*w+2.7*vapor);
 float fray=noise(p*187.+fog*18.);
 float silk=(paper-.68)*.05+(grain-.5)*.056;
 vec3 stock=vec3(.922,.862,.722)+silk+.076*(storm-.41);
 vec3 soot=vec3(.025,.026,.029);
 float m1=crag(p,T*.012,.012,.55),m2=crag(p,T*.024,-.196,.76);
 float m3=crag(p,T*.043,-.374+.24*abs(p.x),.42);
 float cloud=clamp(.44*fog+.38*vapor+.18*storm+.08*(fray-.5),.0,1.);
 vec2 sun=(uv-vec2(.721+.017*sin(T*.26),.744))*aspect;
 float halo=length(sun)+.003*(fray-.5);
 float seal=1.-smoothstep(.124,.128,halo);
 vec3 vermilion=mix(vec3(.59,.042,.012),vec3(.93,.245,.078),clamp(.3+sun.y*3.+.37*vapor,0.,1.));
 vec3 sky=mix(stock,vermilion+silk,seal*(1.-.6*smoothstep(.52,.77,cloud)));
 sky=mix(sky,vec3(.11,.14,.146),clamp(.26*m1+.49*m2+.93*m3,0.,1.));
 sky=mix(sky,stock,.58*smoothstep(.38,.78,cloud));
 // Raise the dark strokes out of the clouds. Pigment runs along paper fibres.
 vec2 runoff=(vec2(fog,vapor)-.5)*vec2(.009,.005)+(grain-.5)*.0022;
 vec2 loc=uv+runoff/aspect;
 vec4 stamp=textureLod(relief,loc,0.);
 vec4 wet=textureLod(relief,loc+.48*runoff/aspect,2.45);
 vec4 smoke=textureLod(relief,uv+runoff*6./aspect,4.95);
 float density=stamp.a;
 float dry=.28*paper+.32*vapor+.28*fray+.12*grain;
 float curl=clamp(.43*cloud+.33*fog+.24*dry,.0,1.);
 float drift=smoothstep(.27,.72,curl+.12*(1.-stamp.b));
 float veil=smoothstep(.52,.84,cloud+.18*(.38-uv.y)+.11*(1.-stamp.b));
 float wash=smoke.a*smoke.r*(.51+drift*.63);
 float spray=flecks(wind*vec2(24.,31.)+fog*.45)+.69*flecks(wind*65.+storm);
 float mist=smoothstep(.1,.74,smoke.a)*(.22+.76*drift);
 sky=mix(sky,soot,clamp(.62*wash+.14*mist+.62*spray*mist,0.,1.));
 float ink=clamp(1.18*stamp.r+.095*(grain-.5)+.105*(fray-.5)-.065,0.,1.);
 vec3 black=mix(soot,vec3(.176,.162,.133),.57*dry+.14*flow);
 vec3 paint=mix(stock,black,ink);
 paint+=vec3(.069,.034,.006)*wet.r*stamp.g;
 paint=mix(paint,vec3(1.,.65,.13)+.27*strike,stamp.g*(.69+.24*hats));
 float alpha=clamp(density*(1.+.26*stamp.b)-veil*(.78-.55*stamp.b),0.,1.);
 vec3 art=mix(sky,paint,alpha);
 art=mix(art,stock,(.21+.58*(1.-stamp.b))*veil);
 float spread=clamp(.48*cloud+.2*flow+.18*fray+.14*eddy,0.,1.);
 float wetEdge=1.-smoothstep(0.,.075,abs(k*1.7-.35-spread));
 return art*(1.-.62*wetEdge);
}
// The frame before a cut is held and thrown out in one of twelve ways while
// the new look already runs underneath. It never just slides: it is burnt,
// torn, smeared, shattered or blown through, with its colours pulled apart.
vec3 was(vec2 q,float split){
 q=clamp(q,0.,1.);
 return vec3(texture(frozen,clamp(q+vec2(split,0.),0.,1.)).r,texture(frozen,q).g,texture(frozen,clamp(q-vec2(split,0.),0.,1.)).b);
}
vec3 leave(vec3 fresh,vec2 uv){
 float k=wipe.x,s=wipe.y,seed=wipe.z,e=k*k*(3.-2.*k),arc=sin(3.1416*k),tk=floor(T*24.);
 vec2 asp=screen/min(screen.x,screen.y),c=(uv-.5)*asp,q=uv,blur=vec2(0.);
 bool flip=seed>.5,turn=fract(seed*2.)>.5;
 // Flash: the new look arrives overexposed and settles.
 if(s<1.5)return fresh*(1.+1.5*pow(1.-k,3.))+pale*.45*pow(1.-k,4.);
 float keep=0.,rim=0.,split=.004*arc,gain=1.,dark=0.;vec3 tint=honey;
 if(s<2.5){
   // Punch: the old frame is blown through the viewer in streaks of light.
   q=.5+(uv-.5)/(1.+4.5*e*e);blur=(uv-.5)*.07*e;keep=pow(1.-e,1.3);gain=1.+1.6*e;split=.012*e;
 }else if(s<3.5){
   // Glitch: rows jump sideways with their colours apart and drop out in bursts.
   float row=floor(uv.y*(7.+17.*hash(vec2(tk,seed)))),h=hash(vec2(row,tk+seed*7.));
   q.x=uv.x+(h-.5)*.6*e*step(.3,h);split=.03*arc*h;
   vec2 cell=floor(uv*vec2(9.,5.));
   keep=step(e*1.14,.55*hash(vec2(row*1.3,floor(T*12.)+seed))+.45*hash(cell+floor(T*12.)+seed*3.));
   gain=1.+.5*step(.8,h);
 }else if(s<4.5){
   // Smear: a ragged front crosses the frame and drags every column into a streak.
   float y=flip?1.-uv.y:uv.y,front=e*1.5-.42*hash(vec2(floor(uv.x*120.),seed*31.));
   if(y>front)keep=1.;
   else{q.y=flip?1.-front:front;keep=exp(-(front-y)*4.5)*(1.-e*e);gain=1.5;}
   rim=.6*glint(y-front,.004);tint=pale;
 }else if(s<5.5){
   // Burn: the frame catches along its dark parts and goes up from there.
   float L=lum(texture(frozen,uv).rgb),grain=fBm(c*3.2+seed*9.);
   float d=.5*L+.5*grain-e*1.22+.12;keep=step(0.,d);
   q=uv+(grain-.5)*.05*e;rim=glint(d,.03);gain=1.+2.2*glint(d,.09);
   tint=mix(vec3(.92,.075,.035),pale,glint(d,.01));
 }else if(s<6.5){
   // Whip: a pan too fast to follow.
   float way=flip?1.:-1.,v=e*e*1.25;
   if(turn){q.y=uv.y+way*v;blur=vec2(0.,.045*arc);}else{q.x=uv.x+way*v;blur=vec2(.045*arc,0.);}
   keep=step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.);
 }else if(s<7.5){
   // Shatter: the frame breaks into tiles that spin, shrink and go out one after another.
   vec2 grid=vec2(8.,4.5),cell=floor(uv*grid),l=fract(uv*grid)-.5;
   float h=hash(cell+seed*37.),t=clamp(e*1.7-.7*h,0.,.999),a=t*5.*(h-.5),sc=1.-t;
   l=mat2(cos(a),-sin(a),sin(a),cos(a))*l/sc;
   float box=max(abs(l.x),abs(l.y));
   keep=step(box,.5);q=(cell+.5+l)/grid;rim=glint(box-.5,.04)*step(.02,t)*step(box,.5);tint=pale;gain=1.+t;
 }else if(s<8.5){
   // Tear: the frame rips along a ragged diagonal and the halves pull apart.
   vec2 n=normalize(vec2(flip?.42:-.42,1.));
   float jag=.07*(noise(vec2(dot(c,vec2(n.y,-n.x))*11.,seed*5.))-.5);
   float side=sign(dot(c,n)+jag);
   q=uv-side*n*e*e*.8/asp;
   float after=(dot((q-.5)*asp,n)+jag)*side;
   keep=step(0.,after);rim=glint(after,.005);tint=pale;
 }else if(s<9.5){
   // Roll: the picture loses its hold, rolls and tears along scan lines.
   q.y=fract(uv.y+e*e*3.);q.x=uv.x+.08*e*(hash(vec2(floor(uv.y*46.),tk))-.5);
   split=.02*arc;keep=1.-smoothstep(.5,1.,k);gain=.82+.3*sin(uv.y*screen.y*1.6);
 }else if(s<10.5){
   // Ink: the new look soaks through from many places behind a black edge.
   float field=.6*fBm(c*2.2+seed*13.)+.4*fBm(c*7.+seed*3.);
   float d=field-e*1.3+.16;keep=step(0.,d);dark=glint(d,.035);
 }else if(s<11.5){
   // Shock: a ring bursts from one point and bends the old frame ahead of it.
   vec2 o=vec2(seed-.5,fract(seed*7.)-.5)*vec2(.9,.5),v=c-o;
   float d=length(v)-e*2.3;keep=step(0.,d);
   q=uv+normalize(v+1e-4)*.1*glint(d,.1)/asp;rim=glint(d,.012);tint=pale;gain=1.+1.2*glint(d,.12);
 }else{
   // Strips: columns are thrown up and down, each a moment after its neighbour.
   float n=floor(uv.x*14.),h=hash(vec2(n,seed*53.)),way=mod(n,2.)*2.-1.,t=clamp(e*1.5-.5*h,0.,1.);
   q.y=uv.y+way*t*t*1.1;blur=vec2(0.,.07*t*(1.-t));
   keep=step(0.,q.y)*step(q.y,1.);
 }
 vec3 old=vec3(0.);
 for(int i=0;i<5;i++)old+=was(q+blur*(float(i)-2.),split);
 return mix(fresh,old*.2*gain,keep)*(1.-.94*dark)+tint*rim*arc;
}
void main(){
 // Drum hits move the camera. A kick pushes the whole frame at the viewer,
 // a snare jolts thin slices sideways, a cut lands oversized and settles.
 vec2 raw=gl_FragCoord.xy/screen;
 float slice=floor(raw.y*26.+T*2.);
 float jolt=snap*snap*(hash(vec2(slice,floor(T*31.)))-.5)*step(.7,hash(vec2(slice*1.7,floor(T*13.))));
 vec2 uv=.5+(raw-.5)*(1.-.085*punch-.1*landing)+vec2(.03*jolt,0.)+vec2(sin(T*83.),cos(T*71.))*(.013*punch+.007*snap);
 vec2 aspect=screen/min(screen.x,screen.y),p=(uv-.5)*aspect;
 vec2 origin=vec2(.18*sin(T*.64),.1*cos(T*.87));
 vec2 pc=p-origin;
 float r=length(pc),speed=T*.21;
 float ring=glint(r-wave,.075)*strike;
 vec2 st=.5+(uv-.5)*(.946-.037*kick-.09*strike+.023*pre);
 st-=pc*(.082*ring)/aspect;
 vec3 smoothA=textureLod(lead,st,4.3).rgb;
 vec3 smoothB=textureLod(nextLayer,st,4.).rgb;
 vec2 advection=vec2(smoothA.r-smoothA.b,smoothB.g-smoothB.r);
 vec2 w=p*vec2(1.61,2.04)+advection*.56;
 float flow=fBm(w+vec2(speed,-speed*.68));
 float eddy=fBm(w*1.67+flow*2.3-vec2(speed*.8,speed));
 float pool=(.64*flow+.36*eddy-.5)+.28*(lum(smoothA)-lum(smoothB));
 float aperture=r-.27-.09*sin(T*1.12)-strike*.34+.14*pre;
 float seam=pool+.1*sin(T+2.*p.x-p.y)+.06*kick+.13*forms.y;
 seam=mix(seam,pool*.85-aperture+.14*fire+.23*smoothA.r*fire,.19+.56*fire);
 seam=mix(seam,flow*.42+.57*eddy+lum(smoothA)*.31-.64+strike*.19,spill);
 // Extreme Heat is a narrow layer of embers inside the other fluid.
 seam=mix(seam,.048-abs(pool+.07*sin(6.*p.y+T)),heat);
 float edge=max(.001,fwidth(seam));
 vec2 slope=vec2(dFdx(seam),dFdy(seam))*min(screen.x,screen.y);
 vec2 bend=(slope/(1.+length(slope)))*(.005+.032*glint(seam,.03))*(.4+.6*forms.x);
 vec2 a=st-bend/aspect;
 vec2 b=st+(bend+advection*.04)/aspect;
 vec3 A=texture(lead,a).rgb,B=texture(nextLayer,b).rgb;
 A=mix(A,lock(A,max(fire,heat)),world.x);
 B=mix(B,lock(B,world.y),world.x);
 float va=lum(A),vb=lum(B);
 float cutoff=smoothstep(-.064-edge,.066+edge,seam+.04*mercury+.078*spill);
 cutoff*=1.-.38*heat;
 float gleam=.5+.5*sin(6.*eddy+5.*flow+5.*va+2.*vb+.78*T);
 float spec=glint(gleam-.85,.072)*smoothstep(.08,.4,va+vb);
 vec3 leadColor=mix(A,au(.82*va+.21*gleam+.13*spec),.5-.29*mercury-.34*spill);
 vec3 fireColor=au(.08*flow+.96*A.r+.12*B.r)*vec3(.8,.44,.17)+A*vec3(.7,.26,.64);
 leadColor=mix(leadColor,fireColor,fire);
 // Gold is an accent in the locked world, so the supporting layer keeps its own ramp.
 vec3 counter=mix(B,au(.94*vb+.28*gleam+.15*spec),(.67-.24*fire)*(1.-.55*world.x));
 vec3 color=mix(counter,leadColor,cutoff);
 color*=1.-.24*heat;
 color=mix(color,color*vec3(1.,.42,.34)+A*vec3(.53,.1,.2),fire*(1.-heat)*.73);
 color+=honey*.11*glint(eddy-.66,.12)*pre;
 float lip=glint(seam,.009+edge*.45);
 float ridge=glint(seam+.021,.015);
 color*=1.-.48*ridge;
 color+=mix(honey,pale,gleam)*(.16+.46*gleam)*lip;
 color+=honey*(.26*glint(seam,.051)+.13*ring+.11*spec);
 color*=.82+.2*gleam+.12*kick;
 // Keep the original paint visible. The figures only displace light locally.
 color=mix(mix(A,B,(1.-cutoff)*.8),color,.52+.33*heat);
 // Energy ladder. The low rungs strip both fluids back to their gold seam,
 // so a break leaves one thread of light on a dark screen.
 float open=smoothstep(.1,.66,level);
 vec3 thread=mix(honey,pale,gleam)*(.2+.5*gleam)*lip+honey*(.2*glint(seam,.051)+.1*ring);
 color=mix(thread,color,open);
 // A pattern look replaces the fluids. The figures still stand in front of it.
 if(veil>.001){
   // Seen through a lens: colours part toward the corners, more on a kick.
   vec2 fringe=(uv-.5)*(.006+.012*punch+.02*landing);
   vec3 pat=vec3(texture(backdrop,uv+fringe).r,texture(backdrop,uv).g,texture(backdrop,uv-fringe).b);
   // Bloom at three sizes, and a streak sideways from the brightest lines.
   vec3 glow=.34*textureLod(backdrop,uv,2.5).rgb+.4*textureLod(backdrop,uv,4.5).rgb+.36*textureLod(backdrop,uv,6.5).rgb;
   vec3 streak=textureLod(backdrop,uv+vec2(.035,0.),4.).rgb+textureLod(backdrop,uv-vec2(.035,0.),4.).rgb+textureLod(backdrop,uv+vec2(.09,0.),5.).rgb+textureLod(backdrop,uv-vec2(.09,0.),5.).rgb;
   // A picture that is already full gets less of it, so the blacks stay black.
   float full=lum(textureLod(backdrop,uv,6.5).rgb);
   pat+=(max(glow-.05,0.)*(.3+.4*punch)+streak*streak*vec3(1.,.5,.3)*.1)/(1.+5.*full);
   // A red ghost of the pattern slips sideways on every kick.
   pat+=vec3(.92,.075,.035)*lum(texture(backdrop,uv+vec2(.014*punch,0.)).rgb)*.5*punch;
   color=mix(color,pat,veil);
 }
 vec3 fluid=color;
 if(max(goat,dragon)>.001){
   vec4 sculpture=textureLod(relief,uv,0.);
   float strength=clamp(max(goat,dragon),0.,1.);
   float surround=smoothstep(.21,.88,length((p-vec2(heroAt,0.))*vec2(.82,1.)));
   float shade=mix(.055,.54,surround);
   vec3 bg=mix(color,color*shade+vec3(.006,.002,.006),strength);
   if(emblem>.001){
     // The ident sits on a black disc that swells with the kick, inside its crown.
     vec2 q=p-vec2(heroAt,.01);float R=.3*(1.+.07*punch+.1*landing),r=length(q);
     vec4 cr=crown(q,R);
     bg=mix(bg,cr.rgb,cr.a*emblem);
     bg=mix(bg,vec3(.004,.003,.005),(1.-smoothstep(R-.004,R,r))*emblem);
     bg+=pale*glint(r-R,.003)*emblem*(.5+punch);
   }
   color=mix(bg,sculpture.rgb,clamp(strength*sculpture.a,0.,1.));
   if(scroll>.001){
     vec3 work=handscroll(p,uv,aspect,flow,eddy,scroll);
     float spread=.28*eddy+.28*flow+.21*pool+.23*uv.x+.11*noise(p*29.);
     float opening=smoothstep(-.19,.14,scroll*1.75-.41-spread);
     color=mix(fluid,work,opening);
   }
   if(goat>.005){
     // The real particle density drives both the warm halo and the wake
     // pushed through the surrounding pigments as the emitter disperses.
     float fall=1.-goat;
     vec2 wake=(bend+.048*advection)/aspect;
     vec3 closeLight=textureLod(relief,uv,1.85).rgb;
     vec3 aura=textureLod(relief,uv+.23*wake,4.2).rgb;
     float trail=textureLod(relief,uv-wake*(.8+fall),5.25).r;
     float emerge=smoothstep(-.085,.22,goat*1.52-.32*length(p-vec2(heroAt,0.))-.49*eddy-.14);
     float flameLight=clamp(.28*lum(A)+.75*trail+.32*flow,0.,1.);
     vec3 pigment=mix(vec3(.014,.001,.005),vec3(.56,.039,.009),pow(lum(color),1.48));
     vec3 haze=mix(pigment,color,.1)*(.17+.43*surround)+vec3(.24,.017,.002)*trail*(.35+gleam);
     vec3 ember=sculpture.rgb*(.84+.34*flameLight)+closeLight*vec3(.36,.21,.085);
     ember+=aura*vec3(.37,.12,.055)+pale*max(0.,sculpture.g-.59)*.8;
     // Draw heat from particle concentrations and advect its colour into
     // the same background field that drove the silhouette on the last beat.
     vec3 smoke=textureLod(relief,uv+(.06+.1*kick)*advection/aspect,6.).rgb;
     vec3 pulled=textureLod(relief,uv-wake*1.65,3.7).rgb;
     float plume=smoothstep(.21,.81,.62*eddy+.38*flow+.24*smoke.r);
     vec3 coal=vec3(.4,.036,.003)*plume*(.25+.7*smoke.r+.45*strike);
     haze+=coal+pulled*vec3(.22,.16,.07)*plume;
     // A pattern keeps running around the head instead of sinking into the haze.
     if(veil>.001)haze+=veil*texture(backdrop,uv).rgb*(.22+.7*surround);
     color=mix(color,haze+ember,emerge*min(1.,goat*2.1));
   }
 }
 float vignette=1.-.47*dot(uv-.5,uv-.5)*1.45;
 color*=mix(vignette*(1.-.22*pre+.11*strike),.7+.39*vignette,scroll);
 color*=1.+.12*punch+.3*landing;
 color+=honey*.05*hat*smoothstep(.3,.9,lum(color));
 // The paper of the handscroll fills the frame, so it follows the ladder directly.
 color*=mix(smoothstep(0.,.2,level)*(.35+.65*level),level,scroll);
 color=1.12*color/(1.+.21*color);
 color+=(hash(gl_FragCoord.xy+floor(T*20.))-.5)*.024*min(1.,level*5.);
 color=max(color,vec3(0.));
 if(wipe.x<1.&&wipe.y>.5)color=leave(color,raw);
 outColor=vec4(color,1.);
}
