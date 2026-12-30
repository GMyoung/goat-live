// Depth for the forty patterns. A shared library of layers, and for every
// pattern its own stack of five or more of them over the base drawing: fog,
// dust, light, drum accents, technical marks, and a trail of earlier frames.
export const library=`
// Fine particles drifting on two depth planes. Hi-hats make them glitter.
float dust(vec2 p,float density,float drift){
 float v=0.;
 for(int i=0;i<2;i++){
  float k=float(i);
  vec2 q=p*density*(1.+.9*k)+vec2(time*.03*(k+1.),-drift*travel*(.2+.15*k)+k*7.);
  vec2 cell=floor(q),f=fract(q)-.5;
  float h=hash2(cell+k*13.);
  vec2 o=(vec2(hash2(cell+1.7),hash2(cell+5.3))-.5)*.7;
  v+=glint(length(f-o),.02+.04*h*h)*step(.55,h)*(.4+.6*(.5+.5*sin(time*(2.+5.*h)+h*40.)))/(1.+k);
 }
 return v*(.7+.9*hatv);
}
// Slow fog.
float haze(vec2 p,float scale,float rise){
 vec2 q=vec2(p.x*scale,p.y*scale*1.4-time*rise);
 return fbm(q+vec2(fbm(q*.6+time*.04),0.));
}
// A ring thrown out by each kick. It grows as the hit dies away.
float shock(vec2 p,vec2 at,float reach){
 float age=1.-kick;
 return glint(length(p-at)-reach*age,.003+.012*age)*kick;
}
// Streaks thrown out by each snare or clap.
float burst(vec2 p,vec2 at,float n){
 vec2 q=p-at;float r=length(q),a=atan(q.y,q.x)/TAU+.5;
 float f=fract(a*n)-.5,h=hash(floor(a*n)*.73+floor(beat)*.31);
 float reach=(1.-snare)*(.2+.6*h);
 return glint(f/n*TAU*r,.0018)*step(.55,h)*smoothstep(reach-.14,reach,r)*(1.-smoothstep(reach,reach+.015,r))*snare;
}
// Shafts of light from a point.
float rays(vec2 p,vec2 at,float n){
 vec2 q=p-at;float a=atan(q.y,q.x);
 return noise(vec2(a*n+time*.1,time*.2))*noise(vec2(a*n*2.3-time*.07,3.))*exp(-length(q)*1.8)*(.7+.6*bass);
}
// Technical marks: corner brackets, a ruler and a level meter on the bass.
float hud(vec2 uv){
 vec2 e=vec2(.47,.45)-abs(uv-.5);
 float v=step(abs(e.x),.0012)*step(0.,e.y)*step(e.y,.06)+step(abs(e.y),.002)*step(0.,e.x)*step(e.x,.04);
 v+=step(fract(uv.x*60.),.08)*step(abs(uv.y-.045),.005+.006*step(fract(uv.x*12.),.1))*step(.14,uv.x)*step(uv.x,.86)*.6;
 v+=step(abs(uv.x-.03),.004)*step(.22,uv.y)*step(uv.y,.78)*step(fract(uv.y*26.),.6)*step(floor(uv.y*26.)/26.,.22+.56*bass)*.8;
 return v;
}
// A running strip of data marks.
float ticker(vec2 uv,float y,float speed){
 float x=uv.x*90.+travel*speed;
 return step(.5,hash(floor(x)))*step(fract(x),.7)*step(abs(uv.y-y),.005);
}
// Scan lines with a slow rolling bar. Multiply the picture by it.
float scan(vec2 uv){
 return .78+.22*step(.5,fract(gl_FragCoord.y/3.))+.5*glint(fract(uv.y-time*.11)-.5,.015);
}
// Light bars on both edges of the frame, struck by the kick.
float sides(vec2 uv,float n){
 float e=min(uv.x,1.-uv.x);
 return glint(e,.01)*step(.25,fract(uv.y*n))*(.15+step(.5,hash(floor(uv.y*n)+floor(beat)))*kick);
}
float dots(vec2 p,float n){return 1.-smoothstep(.03,.06,length(fract(p*n)-.5));}
// A broken ring that turns with the phrase clock.
float halo(vec2 p,float rad,float segs,float sp){
 return (1.-smoothstep(.0012,.003,abs(length(p)-rad)))*step(fract(atan(p.y,p.x)/TAU*segs+beat*.125*sp),.55);
}
// Streaks rushing out of the centre.
float warp(vec2 p,float n){
 float r=length(p)+.001,a=atan(p.y,p.x)/TAU+.5;
 float f=fract(a*n)-.5,h=hash(floor(a*n)*1.31);
 float z=fract(h*7.+travel*(.25+.5*h)),head=z*z*.9;
 return glint(f/n*TAU*r,.0015+.002*r)*step(.5,h)*smoothstep(head-.14*z,head,r)*(1.-smoothstep(head,head+.01,r));
}
// A column of small matrix signs that change every two beats.
float glyphs(vec2 uv,float x,float rows){
 vec2 g=vec2((uv.x-x)*res.x/res.y,uv.y)*rows;
 vec2 cell=floor(g),s=floor(fract(g)*4.);
 float on=step(.5,hash2(vec2(cell.y*3.1+s.x,s.y+floor(beat*.5+cell.y*.37))));
 return on*step(0.,g.x)*step(g.x,1.)*step(s.x,2.5)*step(s.y,2.5)*step(.2,uv.y)*step(uv.y,.8);
}
float disc(vec2 p,vec2 at,float r){float d=length(p-at);return (1.-smoothstep(r-.004,r,d))*.8+glint(d-r,.004);}
// A mountain ridge. x is 1 above it and 0 inside, y is its lit rim.
vec2 peaks(vec2 p,float y,float amp){
 float h=y+amp*(noise(vec2(p.x*2.3,4.))+.5*noise(vec2(p.x*6.1,9.))-.6);
 return vec2(smoothstep(0.,.004,p.y-h),glint(p.y-h,.0025));
}
// A carved seal, as stamped on a scroll.
float seal(vec2 uv,vec2 at,float size){
 vec2 g=(uv-at)*vec2(res.x/res.y,1.)/size+.5;
 vec2 s=floor(g*5.);
 float inside=step(0.,g.x)*step(g.x,1.)*step(0.,g.y)*step(g.y,1.);
 float border=step(s.x,.5)+step(3.5,s.x)+step(s.y,.5)+step(3.5,s.y);
 return inside*min(1.,border+step(.5,hash2(s*1.7+3.)));
}
float rain(vec2 uv,float n){
 float col=floor(uv.x*n);
 float y=fract(uv.y*(.6+.4*hash(col))+travel*(.6+hash(col*1.37))*.8+hash(col*3.1)*10.);
 return exp(-y*12.)*step(.55,hash(col*.77))*(1.-smoothstep(0.,.35,abs(fract(uv.x*n)-.5)));
}
// The live spectrum, its history, the falling peak marks and the waveform.
float spec(float x){return texture(audio,vec2(clamp(x,0.,1.)*.98+.01,.0625)).r;}
float specPast(float x,float k){return texture(audio,vec2(clamp(x,0.,1.)*.98+.01,(k+.5)/8.)).r;}
float crest(float x){return texture(audio,vec2(clamp(x,0.,1.)*.98+.01,.0625)).g;}
float wave(float x){float i=clamp(x,0.,.999)*2.;return texture(audio,vec2(fract(i)*.98+.01,(floor(i)+.5)/8.)).b*2.-1.;}
// A crown of spectrum around a circle: five fine lines, each a little later
// and a little taller than the one in front, mirrored left and right. The method of
// the Trap Nation style visualizers, as in js.nation.
vec3 crown(vec2 q,float R){
 float r=length(q),x=abs(atan(q.x,q.y))/PI;
 vec3 col=vec3(0.);
 for(int k=4;k>=0;k--){
  float fk=float(k);
  float h=(.012+.16*pow(specPast(x*.62,fk),1.-.1*fk))*(1.+.14*fk);
  col+=(k==0?IVORY:k==1?PALE:k==2?GOLD:k==3?RED:DEEP)*glint(r-R-h,.0022+.001*fk)*(1.-.1*fk);
 }
 return col;
}
// LED spectrum bars rising from a floor line, mirrored from the centre, with
// falling peak marks and a reflection. The method of audioMotion-analyzer.
vec3 ledbars(vec2 uv,float y0,float tall,float n){
 float x=abs(uv.x-.5)*2.,fx=fract(x*n),at=(floor(x*n)+.5)/n*.85;
 float v=spec(at),h=(uv.y-y0)/tall,m=(y0-uv.y)/tall;
 float led=step(.22,fract(h*14.)),below=step(.22,fract(m*14.));
 vec3 c=fire(.3+.7*h)*step(0.,h)*step(h,v)*led;
 c+=IVORY*step(abs(h-crest(at)),.035)*step(.03,crest(at));
 c+=fire(.25+.5*m)*step(0.,m)*step(m,v*.45)*below*.4*(1.-m/.45);
 return c*step(.14,fx)*step(fx,.86);
}
// The waveform drawn as a line, and wrapped around a circle.
float scopeline(vec2 p,vec2 uv,float y,float amp){return glint(p.y-y-amp*wave(uv.x),.0025);}
float scopering(vec2 p,float R,float amp){
 return glint(length(p)-R-amp*wave(abs(atan(p.y,p.x)/PI)),.003);
}
// A lit floor line with its glow falling below it.
float floorglow(vec2 p,float y){return glint(p.y-y,.002)+.6*exp(-abs(p.y-y)*26.)*step(p.y,y);}
// What happens around the edges while the main drawing holds its focus:
// spectrum fans in the corners, meters growing in from both sides, a pair of
// satellites that answer the snare, the waveform along the top and a light
// that runs the border. Each pattern takes its own selection.
vec3 surround(vec2 p,vec2 uv,float seed){
 vec3 c=vec3(0.);
 float a=hash(seed*3.7+.3),b=hash(seed*5.1+1.);
 vec2 half_=vec2(.5*res.x/res.y,.5),corner=half_-abs(p);
 if(a<.7)c+=crown(corner,.05+.02*kick)*.9;
 if(a>.3){
  float ex=min(uv.x,1.-uv.x),v=spec(floor(uv.y*36.)/36.*.9);
  c+=fire(.45+.5*v)*step(ex,.008+.075*v)*step(.25,fract(uv.y*36.))*step(.08,uv.y)*step(uv.y,.92)*.85;
 }
 if(b>.35){
  vec2 s=vec2(abs(p.x)-half_.x*.74,p.y-.24*sin(time*.4+seed));
  float r=length(s);
  c+=GOLD*glint(r-.028-.035*snare,.004)*(.7+snare)+IVORY*glint(r,.008+.012*kick)*.8;
  c+=RED*glint(r-.22*(1.-kick),.003)*kick+RED*scopering(s,.07,.02)*.7;
 }
 if(b<.65)c+=IVORY*(glint(uv.y-.94-.025*wave(uv.x),.0018)+glint(uv.y-.06-.025*wave(1.-uv.x),.0018))*.7;
 float edge=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
 float along=uv.y<uv.x?(uv.y<1.-uv.x?uv.x:1.+uv.y):(uv.y<1.-uv.x?4.-uv.y:3.-uv.x);
 c+=PALE*glint(edge,.004)*(pow(.5+.5*cos((along*.25-travel*.12-seed)*TAU),24.)*1.4+.5*kick);
 return c;
}
`;
// name: [trail, stack]. trail is [zoom, turn, persistence, slide x, slide y]
// per frame at 60 fps. The stack adds to c, the colour of the base drawing.
export const stacks={
'Laser Fan':[[1.004,0,.5],`
 c+=fire(haze(p,2.4,.05)*.5)*(1.-smoothstep(-.5,.45,p.y))*(.5+bass);
 c+=GOLD*dust(p,9.,.4)*.5;
 c+=RED*rays(p,vec2(0.,.62),6.)*1.2;
 c+=GOLD*floorglow(p,-.47)*(.35+.6*kick);
 c+=IVORY*shock(p,vec2(0.,-.6),.9)*.8;
 c+=IVORY*hud(uv)*.28;
 c+=ledbars(uv,.05,.26,40.)*.85;`],
'Tunnel':[[.985,0,.6],`
 c+=IVORY*warp(p,90.)*.8;
 c+=GOLD*halo(p,.09+.02*kick,3.,2.)+RED*halo(p,.16,5.,-1.5);
 c+=PALE*rays(p,vec2(0.),9.)*1.1;
 c+=RED*shock(p,vec2(0.),.8);
 c+=IVORY*(ticker(uv,.06,3.)+ticker(uv,.94,-3.))*.4;
 c+=crown(p,.05+.012*kick)*1.15;`],
'Horizon':[[1,0,.35],`
 float sky=step(-.06,p.y);
 c+=IVORY*dust(p-vec2(0.,.3),14.,0.)*.5*sky;
 vec2 m=peaks(p,-.02,.16);
 c=c*mix(1.,m.x,sky)+RED*m.y*.7*sky;
 c+=fire(haze(p,3.,.02)*.45)*exp(-abs(p.y+.06)*14.);
 c+=GOLD*shock(p,vec2(0.,.12),.7)*.7;
 c+=IVORY*ticker(uv,.95,2.)*.35;
 c*=scan(uv);
 c+=ledbars(uv,.44,.2,44.)*.85;`],
'Scan Bars':[[1,0,.45,.004,0],`
 c*=scan(uv);
 c+=RED*sides(uv,14.)*1.2;
 c+=GOLD*(glyphs(uv,.04,22.)+glyphs(uv,.93,22.))*.5;
 c+=IVORY*burst(p,vec2(0.),70.)*.9;
 c+=IVORY*dust(p,11.,.2)*.3;
 c+=RED*shock(p,vec2(0.),.9)*.6;
 c+=ledbars(uv,.04,.3,48.)*.85;`],
'Pillars':[[1,0,.5],`
 c+=fire(haze(p,2.2,.06)*.55)*(.4+bass)*(1.-smoothstep(-.5,.3,p.y));
 c+=GOLD*dust(p,10.,.5)*.45;
 c+=IVORY*(1.-smoothstep(.006,.012,length(vec2((fract(p.x/.155+.5)-.5)*.155,p.y-.44))))*(.4+kick);
 c+=GOLD*floorglow(p,-.44)*(.3+.5*kick);
 c+=RED*sides(uv,10.);
 c+=IVORY*shock(p,vec2(0.,-.44),.9)*.5;
 c+=ledbars(uv,.06,.2,33.)*.85;
 c+=IVORY*scopeline(p,uv,.4,.03)*1.2;`],
'Pulse Rings':[[1,.004,.6],`
 c+=RED*rays(p,vec2(0.),8.)*1.3;
 c+=GOLD*dust(p,10.,.2)*.4;
 c+=DEEP*dots(p,9.)*1.6*(.5+.5*sin(length(p)*9.-beat*PI));
 c+=IVORY*burst(p,vec2(0.),90.);
 c+=IVORY*hud(uv)*.25;
 c+=crown(p,.06+.015*kick)*1.15;`],
'Radar':[[1,0,.84],`
 c+=DEEP*dots(p,12.)*1.5;
 c+=IVORY*hud(uv)*.35;
 c+=GOLD*(ticker(uv,.07,2.)+ticker(uv,.93,-1.5))*.4;
 c+=RED*glyphs(uv,.9,20.)*.6;
 c+=IVORY*dust(p,8.,.1)*.3;
 c+=crown(p,.3)*1.15;
 c+=GOLD*scopeline(p,uv,-.42,.03)*1.2;
 c+=RED*shock(p,vec2(0.),.9)*.7+IVORY*burst(p,vec2(0.),80.)*.7;`],
'Block Strobe':[[1,0,.5],`
 c*=scan(uv);
 c+=RED*sides(uv,8.)*1.4;
 c+=IVORY*(ticker(uv,.03,4.)+ticker(uv,.97,-4.))*.5;
 c+=GOLD*burst(p,vec2(0.),60.);
 c+=fire(haze(p,2.,.03)*.4)*.5*bass;
 c+=ledbars(uv,.04,.34,28.)*.85;`],
'Diagonals':[[1,0,.5,.003,.002],`
 c+=GOLD*dust(p,10.,.3)*.45;
 c*=scan(uv);
 c+=RED*shock(p,vec2(0.),.9)*.8;
 c+=IVORY*hud(uv)*.3;
 c+=GOLD*ticker(uv,.05,3.)*.4;
 c+=ledbars(uv,.05,.26,40.)*.85;`],
'Moire':[[1,.008,.6],`
 c+=GOLD*halo(p,.3,6.,1.)+RED*halo(p,.36,9.,-1.);
 c+=IVORY*dust(p,9.,.1)*.35;
 c+=RED*rays(p,vec2(0.),7.)*.9;
 c+=PALE*shock(p,vec2(0.),.8)*.7;
 c+=IVORY*hud(uv)*.22;
 c+=crown(p,.12+.02*kick)*1.15;`],
'Hex Mesh':[[.995,0,.5],`
 c+=fire(haze(p,2.,.04)*.5)*.6*(.4+bass);
 c+=GOLD*dust(p,11.,.3)*.4;
 c+=PALE*shock(p,vec2(0.),.9);
 c+=RED*halo(p,.42,4.,1.)*1.5;
 c+=GOLD*glyphs(uv,.05,20.)*.5;
 c+=crown(p,.16+.02*kick)*1.15;`],
'Kaleido':[[1,.012,.68],`
 c+=PALE*rays(p,vec2(0.),10.)*1.1;
 c+=GOLD*halo(p,.12+.02*kick,5.,2.)+IVORY*halo(p,.47,12.,-.5)*.6;
 c+=GOLD*dust(p,10.,.2)*.35;
 c+=RED*shock(p,vec2(0.),.9);
 c+=IVORY*burst(p,vec2(0.),80.)*.8;
 c+=crown(p,.07+.015*kick)*1.15;
 c+=IVORY*scopering(p,.3,.03)*1.2;`],
'Spiral':[[1,.02,.72],`
 c+=IVORY*warp(p,70.)*.6;
 c+=GOLD*dust(p,9.,.2)*.4;
 c+=PALE*rays(p,vec2(0.),6.)*1.2;
 c+=RED*shock(p,vec2(0.),.9);
 c+=GOLD*halo(p,.5,16.,1.)*.7;
 c+=crown(p,.05+.012*kick)*1.15;
 c+=IVORY*scopering(p,.42,.03)*1.2;`],
'Starburst':[[.98,0,.6],`
 c+=GOLD*halo(p,.12,4.,2.)+RED*halo(p,.5,10.,-1.)*.8;
 c+=IVORY*dust(p,12.,.1)*.4;
 c+=RED*shock(p,vec2(0.),1.)*1.2;
 c+=fire(haze(p,1.8,.02)*.45)*.5;
 c+=IVORY*hud(uv)*.25;
 c+=crown(p,.075+.012*kick)*1.15;`],
'Orbits':[[1,0,.86],`
 c+=DEEP*dots(p,10.)*1.4;
 c+=IVORY*dust(p,13.,0.)*.4;
 c+=RED*rays(p,vec2(0.),5.)*1.1;
 c+=GOLD*shock(p,vec2(0.),.8)*.8;
 c+=IVORY*hud(uv)*.3;
 c+=crown(p,.035)*1.15;
 c+=RED*scopering(p,.46,.025)*1.2;`],
'Ridgelines':[[1,0,.4],`
 c+=IVORY*dust(p,15.,0.)*.5*step(.1,p.y);
 c+=PALE*disc(p,vec2(.38,.3),.07)*.8+GOLD*halo(p-vec2(.38,.3),.11,6.,1.)*.6;
 c+=fire(haze(p,2.2,.03)*.4)*.5*(1.-smoothstep(-.5,0.,p.y));
 c+=IVORY*ticker(uv,.95,1.5)*.3;
 c+=RED*shock(p,vec2(0.,-.1),.9)*.6;
 c+=GOLD*scopeline(p,uv,.3,.05)*1.2;
 c+=ledbars(uv,.03,.12,50.)*.85;`],
'Lissajous':[[1,0,.9],`
 c+=DEEP*dots(p,10.)*1.6;
 c+=IVORY*hud(uv)*.35;
 c+=GOLD*glyphs(uv,.05,20.)*.5+RED*glyphs(uv,.92,20.)*.5;
 c+=IVORY*shock(p,vec2(0.),.7)*.6;
 c+=IVORY*dust(p,12.,.1)*.3;
 c+=IVORY*scopeline(p,uv,-.4,.05)*1.2;
 c+=crown(p,.04)*1.15;`],
'Chevrons':[[1,0,.5,0,-.004],`
 c+=GOLD*dust(p,10.,.6)*.4;
 c+=RED*sides(uv,12.)*1.3;
 c*=scan(uv);
 c+=PALE*shock(p,vec2(0.,-.3),1.)*.8;
 c+=IVORY*ticker(uv,.04,5.)*.4;
 c+=ledbars(uv,.04,.3,36.)*.85;`],
'Checker Bulge':[[1.02,0,.5],`
 c+=GOLD*halo(p,.44,8.,1.)+RED*halo(p,.5,3.,-2.);
 c+=PALE*rays(p,vec2(0.),9.)*.9;
 c+=GOLD*dust(p,9.,.2)*.4;
 c+=IVORY*burst(p,vec2(0.),100.);
 c+=IVORY*hud(uv)*.28;
 c+=crown(p,.36+.05*kick)*1.15;`],
'Gold Rain':[[1,0,.7],`
 c+=fire(haze(p,2.4,.02)*.5)*(1.-smoothstep(-.5,-.1,p.y))*(.5+bass);
 c+=GOLD*floorglow(p,-.46)*(.4+.6*kick);
 c+=PALE*rays(p,vec2(0.,.6),8.)*.9;
 c+=IVORY*dust(p,12.,.8)*.35;
 c+=RED*shock(p,vec2(0.,-.46),.8)*.7;
 c+=ledbars(uv,.04,.22,46.)*.85;`],
'Ink Bloom':[[1,0,.5],`
 c+=GOLD*dust(p,12.,.1)*.5;
 c+=RED*seal(uv,vec2(.88,.16),.11)*.9;
 c+=PALE*halo(p,.45,3.,.5)*.5;
 c+=IVORY*shock(p,vec2(0.),.9)*.6;
 c*=.92+.08*noise(vec2(uv.x*400.,uv.y*9.));
 c+=GOLD*scopeline(p,uv,-.36,.05)*1.2;
 c+=RED*scopering(p,.3,.03)*1.2;`],
'Ember Storm':[[1,0,.8,0,.004],`
 c+=fire(haze(p,2.,.07)*.6)*(.5+bass)*(1.-smoothstep(-.5,.3,p.y));
 c+=RED*rays(p,vec2(0.,-.62),7.)*1.3;
 c+=GOLD*floorglow(p,-.47)*(.5+kick);
 c+=PALE*shock(p,vec2(0.,-.47),.9)*.8;
 c+=IVORY*burst(p,vec2(0.,-.3),70.)*.8;
 c+=ledbars(uv,.03,.24,40.)*.85;`],
'Smoke Columns':[[1,0,.6],`
 c+=PALE*dust(p,10.,.7)*.5;
 c+=GOLD*rays(p,vec2(0.,-.6),6.);
 c+=GOLD*floorglow(p,-.47)*(.4+.6*kick);
 c+=IVORY*shock(p,vec2(0.,-.47),.9)*.6;
 c+=RED*seal(uv,vec2(.1,.86),.09)*.8;
 c+=ledbars(uv,.03,.22,36.)*.85;`],
'Molten Cracks':[[1,0,.5],`
 c+=fire(haze(p,2.6,.05)*.5)*.5*(.4+bass);
 c+=PALE*dust(p,11.,.6)*.5;
 c+=PALE*shock(p,vec2(0.),1.)*1.1;
 c+=IVORY*burst(p,vec2(0.),90.);
 c+=GOLD*halo(p,.3+.03*kick,5.,1.)*.6;
 c+=crown(p,.1+.02*kick)*1.15;
 c+=PALE*scopering(p,.4,.03)*1.2;`],
'Kintsugi':[[1,0,.6],`
 c+=PALE*dust(p,13.,.1)*.5;
 c+=RED*seal(uv,vec2(.88,.84),.1)*.9;
 c+=GOLD*halo(p,.4,2.,.5)*.5;
 c+=DEEP*dots(p,14.)*1.2;
 c+=IVORY*shock(p,vec2(0.),.9)*.5;
 c+=PALE*scopeline(p,uv,0.,.07)*1.2;
 c+=GOLD*scopering(p,.33,.025)*1.2;`],
'Eclipse':[[.99,0,.7],`
 c+=IVORY*dust(p,15.,0.)*.5;
 c+=PALE*rays(p,vec2(0.),12.)*1.4;
 c+=GOLD*halo(p,.33,3.,1.)+RED*halo(p,.42,7.,-1.)*.8;
 c+=IVORY*warp(p,60.)*.45;
 c+=IVORY*hud(uv)*.25;
 c+=RED*shock(p,vec2(0.),.9)*.5;
 c+=crown(p,.2+.012*kick)*1.15;`],
'Aurora':[[1,0,.7],`
 c+=IVORY*dust(p,15.,0.)*.5*step(-.1,p.y);
 vec2 m=peaks(p,-.3,.2);
 c=c*m.x+RED*m.y*.6;
 c+=fire(haze(p,2.,.02)*.4)*.4*(1.-smoothstep(-.5,-.2,p.y));
 c+=GOLD*floorglow(p,-.46)*(.4+.4*kick);
 c+=IVORY*ticker(uv,.96,1.2)*.3;
 c+=ledbars(uv,.04,.14,52.)*.85;
 c+=RED*shock(p,vec2(0.),.9)*.7+IVORY*burst(p,vec2(0.),80.)*.7;`],
'Liquid Chrome':[[1,0,.4],`
 c+=GOLD*dust(p,10.,.2)*.45;
 c+=PALE*shock(p,vec2(0.),1.)*.9;
 c+=RED*halo(p,.46,6.,1.)*1.2;
 c*=scan(uv);
 c+=IVORY*hud(uv)*.3;
 c+=GOLD*scopeline(p,uv,0.,.09)*1.2;
 c+=crown(p,.07)*1.15;`],
'Silk Waves':[[1,0,.8],`
 c+=IVORY*dust(p,13.,.1)*.4;
 c+=fire(haze(p,1.8,.02)*.4)*.4;
 c+=PALE*disc(p,vec2(-.4,.28),.06)*.7+RED*rays(p,vec2(-.4,.28),6.);
 c+=GOLD*shock(p,vec2(0.),.9)*.6;
 c+=RED*seal(uv,vec2(.9,.14),.09)*.8;
 c+=GOLD*scopeline(p,uv,-.36,.06)*1.2;
 c+=ledbars(uv,.03,.1,54.)*.85;`],
'Lightning':[[1,0,.78],`
 float flare=exp(-5.*fract(beat))*max(kick,.35);
 c+=bone(haze(p,1.6,.02)*.9)*flare*(.3+.7*smoothstep(-.1,.5,p.y));
 c+=IVORY*rain(uv,90.)*.35;
 c+=GOLD*floorglow(p,-.47)*(.2+flare);
 c+=IVORY*dust(p,11.,.9)*.25;
 c+=PALE*burst(p,vec2(0.,-.45),60.);
 c+=ledbars(uv,.03,.2,40.)*.85;`],
'Ram Horns':[[1,.008,.7],`
 c+=RED*rays(p,vec2(0.,-.02),7.)*1.2;
 c+=GOLD*dust(p,10.,.2)*.4;
 c+=PALE*shock(p,vec2(0.,-.02),.9);
 c+=GOLD*halo(p-vec2(0.,-.02),.12+.02*kick,3.,2.);
 c+=DEEP*dots(p,11.)*1.3;
 c+=crown(p,.06+.012*kick)*1.15;
 c+=GOLD*scopeline(p,uv,-.4,.04)*1.2;`],
'Pentagram':[[1,.012,.7],`
 c+=GOLD*halo(p,.44,5.,1.)+IVORY*halo(p,.5,20.,-.5)*.5;
 c+=RED*rays(p,vec2(0.),10.)*1.4;
 c+=PALE*dust(p,10.,.5)*.5;
 c+=PALE*shock(p,vec2(0.),1.);
 c+=IVORY*burst(p,vec2(0.),100.);
 c+=crown(p,.325+.03*kick)*1.15;`],
'Seal Grid':[[1,0,.4],`
 c*=scan(uv);
 c+=GOLD*dust(p,11.,.2)*.4;
 c+=PALE*shock(p,vec2(0.),1.)*.8;
 c+=IVORY*(ticker(uv,.04,3.)+ticker(uv,.96,-2.))*.4;
 c+=RED*sides(uv,12.);
 c+=ledbars(uv,.04,.24,32.)*.85;`],
'Lantern Field':[[1,0,.6],`
 c+=fire(haze(p,2.,.03)*.45)*.5;
 c+=IVORY*dust(p,14.,.2)*.4;
 c+=GOLD*rays(p,vec2(0.,.6),5.)*.8;
 c+=GOLD*floorglow(p,-.46)*(.4+.4*kick);
 c+=RED*shock(p,vec2(0.,-.46),.8)*.5;
 c+=ledbars(uv,.04,.16,48.)*.85;`],
'Seigaiha':[[1,0,.4],`
 c+=fire(haze(p,2.2,.03)*.45)*.45;
 c+=GOLD*dust(p,11.,.2)*.4;
 c+=PALE*disc(p,vec2(0.,.32),.09)*.9*(.7+.3*kick)+RED*rays(p,vec2(0.,.32),8.);
 c+=IVORY*shock(p,vec2(0.,.32),.9)*.6;
 c+=RED*seal(uv,vec2(.9,.14),.1)*.9;
 c+=GOLD*scopeline(p,uv,-.36,.05)*1.2;
 c+=ledbars(uv,.03,.12,50.)*.85;`],
'Goat Eye':[[.99,0,.6],`
 c+=RED*rays(p,vec2(0.),12.)*1.5*step(.2,length(p));
 c+=GOLD*dust(p,11.,.2)*.4;
 c+=GOLD*halo(p,.4,4.,1.)+RED*halo(p,.47,9.,-1.)*.8;
 c+=PALE*shock(p,vec2(0.),1.)*.8;
 c+=IVORY*hud(uv)*.28;
 c+=GOLD*scopering(p,.26,.035)*1.2;
 c+=RED*scopering(p,.44,.03)*1.2;`],
'Red Gates':[[.985,0,.65],`
 c+=IVORY*warp(p,70.)*.55;
 c+=GOLD*dust(p,10.,.3)*.4;
 c+=GOLD*floorglow(p,-.44)*(.3+.5*kick);
 c+=fire(haze(p,2.,.03)*.45)*.5*(1.-smoothstep(-.5,0.,p.y));
 c+=PALE*shock(p,vec2(0.),.9)*.8;
 c+=ledbars(uv,.06,.18,40.)*.85;
 c+=crown(p,.03)*1.15;`],
'Halo Arcs':[[1,.015,.75],`
 c+=DEEP*dots(p,11.)*1.4;
 c+=IVORY*dust(p,12.,.1)*.35;
 c+=RED*rays(p,vec2(0.),8.)*1.1;
 c+=PALE*shock(p,vec2(0.),.9)*.8;
 c+=GOLD*glyphs(uv,.05,20.)*.5+IVORY*hud(uv)*.25;
 c+=crown(p,.045)*1.15;
 c+=IVORY*scopering(p,.5,.02)*1.2;`],
'Shard Field':[[.97,0,.6],`
 c+=IVORY*warp(p,80.)*.6;
 c+=GOLD*dust(p,10.,.2)*.4;
 c+=PALE*rays(p,vec2(0.),9.)*1.2;
 c+=PALE*shock(p,vec2(0.),1.);
 c+=IVORY*burst(p,vec2(0.),90.);
 c+=crown(p,.07+.02*kick)*1.15;`],
'Slits':[[1,0,.6],`
 c+=fire(haze(p,2.4,.04)*.5)*(.25+.9*kick);
 c+=IVORY*dust(p,12.,.2)*.4*(.3+kick);
 c+=RED*sides(uv,5.)*1.5;
 c+=GOLD*shock(p,vec2(0.),1.)*.6;
 c+=IVORY*(ticker(uv,.03,3.)+ticker(uv,.97,-3.))*.4;
 c+=ledbars(uv,.03,.3,30.)*.85;`]
};
